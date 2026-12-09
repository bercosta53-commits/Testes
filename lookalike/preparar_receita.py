#!/usr/bin/env python3
"""Transforma os dados abertos de CNPJ da Receita Federal numa base compacta para o look-alike.

uso: python3 -I lookalike/preparar_receita.py PASTA_DOS_ZIPS PASTA_DE_SAIDA

A Receita publica todo mês, de graça, a ficha de todas as empresas do Brasil
(https://arquivos.receitafederal.gov.br/index.php/s/YggdBLfdninEJX9). São cerca de 7 GB compactados.
Este script lê os arquivos Empresas*.zip, Estabelecimentos*.zip, Cnaes.zip e Municipios.zip e grava:

  empresas.parquet   uma linha por empresa ATIVA (só a matriz), com o que o look-alike usa:
                     atividade principal e secundárias (CNAE), estado, município, porte, capital social,
                     natureza jurídica, data de abertura e o domínio do e-mail cadastrado (sem o e-mail).
  cnaes.parquet      código e descrição de cada atividade
  municipios.parquet código e nome de cada município

Minimização (LGPD): o e-mail cadastrado vira só o domínio, e domínios de e-mail gratuito (gmail, hotmail…)
são descartados. Telefones, endereço e nomes de sócios não são guardados.
"""
from __future__ import annotations

import sys
import zipfile
from pathlib import Path

import duckdb

EMAIL_GRATUITO = [
    'gmail.com', 'hotmail.com', 'outlook.com', 'yahoo.com', 'yahoo.com.br', 'bol.com.br', 'uol.com.br',
    'terra.com.br', 'live.com', 'icloud.com', 'ig.com.br', 'globo.com', 'msn.com', 'hotmail.com.br',
    'outlook.com.br', 'r7.com', 'zipmail.com.br', 'oi.com.br', 'gmail.com.br', 'me.com',
]

COLS_ESTAB = [
    'cnpj_basico', 'cnpj_ordem', 'cnpj_dv', 'matriz_filial', 'nome_fantasia', 'situacao', 'data_situacao',
    'motivo_situacao', 'cidade_exterior', 'pais', 'data_inicio', 'cnae_principal', 'cnae_secundaria',
    'tipo_logradouro', 'logradouro', 'numero', 'complemento', 'bairro', 'cep', 'uf', 'municipio', 'ddd1',
    'tel1', 'ddd2', 'tel2', 'ddd_fax', 'fax', 'email', 'situacao_especial', 'data_situacao_especial',
]
COLS_EMP = ['cnpj_basico', 'razao_social', 'natureza_juridica', 'qualificacao_responsavel', 'capital_social',
            'porte', 'ente_federativo']


def extrair(zip_path: Path, destino: Path) -> Path:
    with zipfile.ZipFile(zip_path) as z:
        nome = z.namelist()[0]
        alvo = destino / (zip_path.stem + '.csv')
        with z.open(nome) as src, open(alvo, 'wb') as dst:
            while bloco := src.read(1 << 24):
                dst.write(bloco)
    return alvo


def ler_csv(con, caminho: Path, colunas: list[str]) -> str:
    cols = '{' + ', '.join(f"'{c}': 'VARCHAR'" for c in colunas) + '}'
    return (f"read_csv('{caminho}', delim=';', quote='\"', header=false, encoding='latin-1', "
            f"columns={cols}, ignore_errors=true, parallel=false)")


def main() -> None:
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    origem, saida = Path(sys.argv[1]), Path(sys.argv[2])
    saida.mkdir(parents=True, exist_ok=True)
    tmp = saida / '_tmp'
    tmp.mkdir(exist_ok=True)
    con = duckdb.connect(str(tmp / 'trabalho.duckdb'))
    con.execute("SET preserve_insertion_order=false")

    # Tabelas pequenas
    for nome, colunas in (('Cnaes', ['codigo', 'descricao']), ('Municipios', ['codigo', 'nome'])):
        csv = extrair(origem / f'{nome}.zip', tmp)
        con.execute(f"COPY (SELECT * FROM {ler_csv(con, csv, colunas)}) TO '{saida / (nome.lower() + '.parquet')}' (FORMAT parquet)")
        csv.unlink()

    # Empresas: capital, porte, natureza
    con.execute("CREATE OR REPLACE TABLE emp (cnpj_basico VARCHAR, razao_social VARCHAR, natureza_juridica VARCHAR, "
                "capital_social DOUBLE, porte VARCHAR)")
    for z in sorted(origem.glob('Empresas*.zip')):
        csv = extrair(z, tmp)
        con.execute(f"""INSERT INTO emp SELECT cnpj_basico, razao_social, natureza_juridica,
            TRY_CAST(replace(capital_social, ',', '.') AS DOUBLE), porte FROM {ler_csv(con, csv, COLS_EMP)}""")
        csv.unlink()
        print('ok', z.name, flush=True)

    # Estabelecimentos: só matrizes ativas (situação 02)
    gratis = ', '.join(f"'{d}'" for d in EMAIL_GRATUITO)
    con.execute("""CREATE OR REPLACE TABLE est (cnpj_basico VARCHAR, cnpj VARCHAR, nome_fantasia VARCHAR,
        data_inicio DATE, cnae_principal VARCHAR, cnae_secundaria VARCHAR, uf VARCHAR, municipio VARCHAR,
        dominio VARCHAR)""")
    for z in sorted(origem.glob('Estabelecimentos*.zip')):
        csv = extrair(z, tmp)
        con.execute(f"""INSERT INTO est SELECT cnpj_basico, cnpj_basico || cnpj_ordem || cnpj_dv, nome_fantasia,
            TRY_STRPTIME(data_inicio, '%Y%m%d')::DATE, cnae_principal, cnae_secundaria, uf, municipio,
            CASE WHEN d IS NULL OR d = '' OR d IN ({gratis}) THEN NULL ELSE d END
            FROM (SELECT *, lower(trim(split_part(email, '@', 2))) AS d FROM {ler_csv(con, csv, COLS_ESTAB)})
            WHERE situacao = '02' AND matriz_filial = '1'""")
        csv.unlink()
        print('ok', z.name, flush=True)

    con.execute(f"""COPY (
        SELECT e.cnpj, e.cnpj_basico, m.razao_social, e.nome_fantasia, e.data_inicio, e.cnae_principal,
               e.cnae_secundaria, e.uf, e.municipio, e.dominio, m.natureza_juridica, m.capital_social, m.porte
        FROM est e JOIN emp m USING (cnpj_basico)
    ) TO '{saida / 'empresas.parquet'}' (FORMAT parquet, COMPRESSION zstd)""")
    total = con.execute(f"SELECT count(*) FROM '{saida / 'empresas.parquet'}'").fetchone()[0]
    con.close()
    for f in tmp.iterdir():
        f.unlink()
    tmp.rmdir()
    print(f'empresas ativas (matrizes): {total:,}'.replace(',', '.'))


if __name__ == '__main__':
    main()
