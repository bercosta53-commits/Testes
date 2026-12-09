#!/usr/bin/env python3
"""Look-alike de empresas: a partir dos melhores clientes, acha empresas brasileiras parecidas com eles.

uso:
  python3 -I lookalike/lookalike.py --base PASTA_DA_BASE --clientes clientes.csv --saida resultado.xlsx
         [--quantidade 100] [--todos-estados] [--excluir lista.csv] [--sem-teste]

clientes.csv: uma linha por cliente, com cabeçalho. Colunas aceitas (basta uma por linha): cnpj, site, nome.
  - com CNPJ é exato;
  - só com site, o script procura o domínio na base da Receita e, se não achar, o CNPJ publicado no site;
  - só com nome, sugere a empresa mais provável e marca "a confirmar".
--excluir: CSV com uma coluna cnpj (clientes antigos, concorrentes, quem já está em negociação).

PASTA_DA_BASE é a saída de preparar_receita.py (empresas.parquet, cnaes.parquet, municipios.parquet).

Como a nota é calculada (0 a 100), comparando cada candidata com cada cliente:
  35%  atividade principal (CNAE): mesma subclasse 1; mesma classe 0,85; mesmo grupo 0,65; mesma divisão 0,4
  15%  conjunto de atividades (principal + secundárias): proporção de atividades em comum
  15%  porte pelo capital social: quanto mais perto, maior
  10%  idade da empresa
  15%  localização: mesmo município 1; mesmo estado 0,8; mesma região 0,5
   5%  natureza jurídica (Ltda, S.A....)
   5%  porte declarado à Receita
A nota da candidata é a média das 3 maiores semelhanças com os clientes, e o cliente mais parecido vira o
"parecida com" da planilha.

Teste de precisão: esconde 20% dos clientes, roda com o resto e verifica em que posição os escondidos
aparecem. Repete 5 vezes. Se eles aparecem entre os primeiros, a lista merece confiança.
"""
from __future__ import annotations

import argparse
import csv
import math
import random
import re
import sys
import urllib.parse
import urllib.request
from datetime import date
from pathlib import Path

import duckdb
import numpy as np
import pandas as pd
from scipy import sparse

PESOS = {'cnae': .35, 'conjunto': .15, 'capital': .15, 'idade': .10, 'local': .15, 'natureza': .05, 'porte': .05}
REGIAO = {**dict.fromkeys(['SP', 'RJ', 'MG', 'ES'], 'Sudeste'), **dict.fromkeys(['PR', 'SC', 'RS'], 'Sul'),
          **dict.fromkeys(['DF', 'GO', 'MT', 'MS'], 'Centro-Oeste'),
          **dict.fromkeys(['BA', 'SE', 'AL', 'PE', 'PB', 'RN', 'CE', 'PI', 'MA'], 'Nordeste'),
          **dict.fromkeys(['AM', 'PA', 'AC', 'RO', 'RR', 'AP', 'TO'], 'Norte')}
PORTE = {'00': 'Não informado', '01': 'Micro', '03': 'Pequena', '05': 'Média ou grande'}
NATUREZA = {'2062': 'Ltda', '2054': 'S.A. fechada', '2046': 'S.A. aberta', '2305': 'Eireli', '2135': 'Empresário individual',
            '2240': 'Sociedade simples', '2232': 'Sociedade simples pura', '2143': 'Cooperativa'}
UA = 'Mozilla/5.0 (compatible; lookalike-research/1.0)'
K_VIZINHOS = 3


# ---------------------------------------------------------------- leitura dos clientes
def so_digitos(s: str | None) -> str:
    return re.sub(r'\D', '', s or '')


def cnpj_valido(c: str) -> bool:
    if len(c) != 14 or len(set(c)) == 1:
        return False
    def dv(base, pesos):
        r = sum(int(a) * b for a, b in zip(base, pesos)) % 11
        return '0' if r < 2 else str(11 - r)
    p1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]
    return c[12] == dv(c[:12], p1) and c[13] == dv(c[:13], [6] + p1)


def dominio(site: str) -> str:
    s = (site or '').strip().lower()
    if not s:
        return ''
    if '://' not in s:
        s = 'http://' + s
    host = urllib.parse.urlparse(s).hostname or ''
    return host[4:] if host.startswith('www.') else host


def cnpj_no_site(dom: str) -> str:
    """Procura um CNPJ válido na home e em até 3 páginas de termos, privacidade ou contato."""
    vistos, fila = set(), [f'https://{dom}', f'https://www.{dom}']
    achados: list[str] = []
    while fila and len(vistos) < 5:
        url = fila.pop(0)
        if url in vistos:
            continue
        vistos.add(url)
        try:
            req = urllib.request.Request(url, headers={'User-Agent': UA})
            html = urllib.request.urlopen(req, timeout=12).read(800_000).decode('utf-8', 'ignore')
        except Exception:
            continue
        for m in re.findall(r'\d{2}\.?\d{3}\.?\d{3}/?\d{4}-?\d{2}', html):
            c = so_digitos(m)
            if cnpj_valido(c):
                achados.append(c)
        if achados:
            break
        for href in re.findall(r'href=["\']([^"\']+)["\']', html, re.I):
            if re.search(r'privacidade|privacy|termos|terms|lgpd|contato|contact|sobre|about', href, re.I):
                fila.append(urllib.parse.urljoin(url, href))
    return max(set(achados), key=achados.count) if achados else ''


def resolver_clientes(con, caminho: Path) -> pd.DataFrame:
    with open(caminho, newline='', encoding='utf-8-sig') as f:
        amostra = f.read(4096)
        f.seek(0)
        dialeto = csv.Sniffer().sniff(amostra, delimiters=',;\t')
        linhas = [{(k or '').strip().lower(): (v or '').strip() for k, v in r.items()} for r in csv.DictReader(f, dialect=dialeto)]
    saida = []
    for r in linhas:
        nome, site, cnpj = r.get('nome', ''), r.get('site', ''), so_digitos(r.get('cnpj', ''))
        dom, status, basico = dominio(site), '', ''
        if len(cnpj) == 14 and cnpj_valido(cnpj):
            basico, status = cnpj[:8], 'CNPJ informado'
        elif len(cnpj) == 8:
            basico, status = cnpj, 'CNPJ raiz informado'
        if not basico and dom:
            achou = con.execute("SELECT cnpj_basico FROM emp WHERE dominio = ? ORDER BY capital_social DESC NULLS LAST LIMIT 1", [dom]).fetchone()
            if achou:
                basico, status = achou[0], 'achado pelo domínio na Receita'
            else:
                c = cnpj_no_site(dom)
                if c:
                    basico, status = c[:8], 'achado no site'
        if not basico and nome:
            achou = con.execute("""SELECT cnpj_basico FROM emp
                WHERE razao_social ILIKE ? OR nome_fantasia ILIKE ?
                ORDER BY capital_social DESC NULLS LAST LIMIT 1""", [f'%{nome}%', f'%{nome}%']).fetchone()
            if achou:
                basico, status = achou[0], 'achado pelo nome (a confirmar)'
        if basico and not con.execute("SELECT 1 FROM emp WHERE cnpj_basico = ?", [basico]).fetchone():
            status, basico = 'CNPJ não está ativo na base da Receita', ''
        saida.append({'nome informado': nome, 'site informado': site, 'cnpj informado': r.get('cnpj', ''),
                      'cnpj_basico': basico, 'situação': status or 'não encontrado'})
    return pd.DataFrame(saida)


# ---------------------------------------------------------------- atributos
def preparar(df: pd.DataFrame, vocab: dict[str, int]) -> dict:
    hoje = pd.Timestamp(date.today())
    cp = df['cnae_principal'].fillna('').str.zfill(7)
    conj = [set([p] + [s for s in (sec or '').split(',') if s]) for p, sec in zip(cp, df['cnae_secundaria'])]
    linhas, cols = [], []
    for i, s in enumerate(conj):
        for c in s:
            j = vocab.get(c)
            if j is not None:
                linhas.append(i)
                cols.append(j)
    m = sparse.csr_matrix((np.ones(len(linhas), dtype=np.float32), (linhas, cols)), shape=(len(df), len(vocab)))
    cap = df['capital_social'].astype(float)
    idade = ((hoje - pd.to_datetime(df['data_inicio'], errors='coerce')).dt.days / 365.25).clip(lower=0)
    return {
        'sub': cp.to_numpy(), 'classe': cp.str[:5].to_numpy(), 'grupo': cp.str[:3].to_numpy(), 'div': cp.str[:2].to_numpy(),
        'conj': m, 'n': np.asarray(m.sum(axis=1)).ravel(),
        'cap': np.where(cap > 0, np.log10(cap.clip(lower=1)), np.nan),
        'idade': np.log1p(idade.to_numpy()),
        'uf': df['uf'].fillna('').to_numpy(), 'mun': df['municipio'].fillna('').to_numpy(),
        'reg': df['uf'].map(REGIAO).fillna('').to_numpy(),
        'nat': df['natureza_juridica'].fillna('').to_numpy(), 'porte': df['porte'].fillna('').to_numpy(),
    }


def semelhanca(c: dict, s: dict, j: int) -> dict[str, np.ndarray]:
    """Semelhança de todas as candidatas com o cliente j, por critério (0 a 1)."""
    cnae = np.select([c['sub'] == s['sub'][j], c['classe'] == s['classe'][j], c['grupo'] == s['grupo'][j],
                      c['div'] == s['div'][j]], [1.0, .85, .65, .4], 0.0)
    inter = np.asarray(c['conj'] @ s['conj'][j].T.toarray()).ravel()
    uniao = c['n'] + s['n'][j] - inter
    conjunto = np.divide(inter, uniao, out=np.zeros_like(inter), where=uniao > 0)
    capital = np.exp(-np.abs(c['cap'] - s['cap'][j]))
    capital = np.where(np.isnan(capital), .4, capital)
    idade = np.exp(-np.abs(c['idade'] - s['idade'][j]))
    idade = np.where(np.isnan(idade), .5, idade)
    local = np.select([c['mun'] == s['mun'][j], c['uf'] == s['uf'][j], (c['reg'] == s['reg'][j]) & (c['reg'] != '')],
                      [1.0, .8, .5], 0.0)
    natureza = np.where(c['nat'] == s['nat'][j], 1.0, .3)
    porte = np.where(c['porte'] == s['porte'][j], 1.0, .4)
    return {'cnae': cnae, 'conjunto': conjunto, 'capital': capital, 'idade': idade, 'local': local,
            'natureza': natureza, 'porte': porte}


def pontuar(cand: dict, sem: dict, n_cand: int):
    n_s = len(sem['sub'])
    total = np.zeros((n_cand, n_s), dtype=np.float32)
    partes = []
    for j in range(n_s):
        p = semelhanca(cand, sem, j)
        partes.append(p)
        total[:, j] = sum(PESOS[k] * v for k, v in p.items())
    k = min(K_VIZINHOS, n_s)
    topk = -np.sort(-total, axis=1)[:, :k]
    nota = topk.mean(axis=1) * 100
    melhor = total.argmax(axis=1)
    return nota, melhor, partes


# ---------------------------------------------------------------- universo de candidatas
def candidatas(con, sementes: pd.DataFrame, todos_estados: bool, excluir: set[str]) -> pd.DataFrame:
    divs = sorted(set(sementes['cnae_principal'].str.zfill(7).str[:2]))
    secs = sorted({s for v in sementes['cnae_secundaria'].fillna('') for s in v.split(',') if s}
                  | set(sementes['cnae_principal'].str.zfill(7)))
    ufs = sorted(set(sementes['uf']))
    so_micro = (sementes['porte'] == '01').mean() > .5
    cap_min = float(np.nanmin(sementes['capital_social'].replace(0, np.nan))) / 20 if sementes['capital_social'].gt(0).any() else 0
    filtros = [f"substr(lpad(cnae_principal, 7, '0'), 1, 2) IN ({','.join('?' * len(divs))})"]
    params: list = list(divs)
    if not todos_estados:
        filtros.append(f"uf IN ({','.join('?' * len(ufs))})")
        params += ufs
    if not so_micro:
        filtros.append("porte <> '01' AND coalesce(capital_social, 0) >= ?")
        params.append(cap_min)
    filtros.append(f"cnpj_basico NOT IN ({','.join('?' * len(excluir))})" if excluir else 'true')
    params += sorted(excluir)
    df = con.execute(f"SELECT * FROM emp WHERE {' AND '.join(filtros)}", params).df()
    # quem tem como principal uma atividade que algum cliente exerce, mesmo de outra divisão, também entra
    extra = con.execute(f"""SELECT * FROM emp WHERE lpad(cnae_principal, 7, '0') IN ({','.join('?' * len(secs))})
        AND {' AND '.join(filtros[1:])}""", secs + params[len(divs):]).df()
    return pd.concat([df, extra]).drop_duplicates('cnpj_basico').reset_index(drop=True)


def motivo(partes, i: int, j: int, cand: pd.Series, sem: pd.Series, cnaes: dict) -> str:
    p = {k: v[i] for k, v in partes[j].items()}
    frases = []
    if p['cnae'] == 1:
        frases.append(f"mesma atividade ({cnaes.get(cand.cnae_principal.zfill(7), cand.cnae_principal)})")
    elif p['cnae'] >= .65:
        frases.append(f"atividade vizinha ({cnaes.get(cand.cnae_principal.zfill(7), cand.cnae_principal)})")
    if p['conjunto'] >= .3:
        frases.append('várias atividades secundárias em comum')
    if p['capital'] >= .7:
        frases.append('porte parecido pelo capital social')
    if p['local'] == 1:
        frases.append('mesma cidade')
    elif p['local'] >= .8:
        frases.append(f'mesmo estado ({cand.uf})')
    if p['idade'] >= .8:
        frases.append('idade parecida')
    return '; '.join(frases) or 'semelhança geral de perfil'


# ---------------------------------------------------------------- execução
def rodar(con, sementes: pd.DataFrame, cand_df: pd.DataFrame):
    vocab = {c: i for i, c in enumerate(sorted({x for v in pd.concat([cand_df, sementes])['cnae_secundaria'].fillna('')
                                                 for x in v.split(',') if x}
                                                | set(pd.concat([cand_df, sementes])['cnae_principal'].fillna('').str.zfill(7))))}
    cand, sem = preparar(cand_df, vocab), preparar(sementes, vocab)
    return pontuar(cand, sem, len(cand_df))


def teste_precisao(con, sementes: pd.DataFrame, args, excluir: set[str], rodadas=5) -> pd.DataFrame:
    if len(sementes) < 8:
        return pd.DataFrame([{'resultado': 'teste não feito: são precisos pelo menos 8 clientes encontrados'}])
    rng = random.Random(42)
    linhas = []
    for r in range(rodadas):
        idx = list(range(len(sementes)))
        rng.shuffle(idx)
        n_h = max(1, round(len(idx) * .2))
        esc, fica = sementes.iloc[idx[:n_h]], sementes.iloc[idx[n_h:]].reset_index(drop=True)
        cand_df = candidatas(con, fica, args.todos_estados, excluir | set(fica['cnpj_basico']))
        nota, _, _ = rodar(con, fica, cand_df)
        ordem = pd.Series(nota).rank(ascending=False, method='min').to_numpy()
        pos = dict(zip(cand_df['cnpj_basico'], ordem))
        for _, e in esc.iterrows():
            linhas.append({'rodada': r + 1, 'cliente escondido': e['razao_social'], 'candidatas na rodada': len(cand_df),
                           'posição em que reapareceu': int(pos[e['cnpj_basico']]) if e['cnpj_basico'] in pos else None})
    return pd.DataFrame(linhas)


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--base', required=True, type=Path)
    ap.add_argument('--clientes', required=True, type=Path)
    ap.add_argument('--saida', required=True, type=Path)
    ap.add_argument('--quantidade', type=int, default=100)
    ap.add_argument('--todos-estados', action='store_true', help='não limitar aos estados onde os clientes estão')
    ap.add_argument('--excluir', type=Path)
    ap.add_argument('--sem-teste', action='store_true')
    args = ap.parse_args()

    con = duckdb.connect()
    con.execute(f"CREATE VIEW emp AS SELECT * FROM '{args.base / 'empresas.parquet'}'")
    cnaes = dict(con.execute(f"SELECT lpad(codigo, 7, '0'), descricao FROM '{args.base / 'cnaes.parquet'}'").fetchall())
    munis = dict(con.execute(f"SELECT codigo, nome FROM '{args.base / 'municipios.parquet'}'").fetchall())

    print('1/4 lendo clientes...', flush=True)
    lidos = resolver_clientes(con, args.clientes)
    basicos = sorted(set(lidos['cnpj_basico']) - {''})
    if not basicos:
        sys.exit('Nenhum cliente encontrado na base da Receita. Confira os CNPJs ou sites.')
    sementes = con.execute(f"SELECT * FROM emp WHERE cnpj_basico IN ({','.join('?' * len(basicos))})", basicos).df()
    excluir = set(basicos)
    if args.excluir:
        with open(args.excluir, newline='', encoding='utf-8-sig') as f:
            excluir |= {so_digitos(r.get('cnpj', ''))[:8] for r in csv.DictReader(f)} - {''}
    print(f'   {len(sementes)} de {len(lidos)} clientes encontrados', flush=True)

    print('2/4 buscando candidatas...', flush=True)
    cand_df = candidatas(con, sementes, args.todos_estados, excluir)
    print(f'   {len(cand_df):,} empresas ativas no universo filtrado'.replace(',', '.'), flush=True)

    print('3/4 calculando semelhança...', flush=True)
    nota, melhor, partes = rodar(con, sementes, cand_df)
    top = np.argsort(-nota)[:args.quantidade]
    linhas = []
    for pos, i in enumerate(top, 1):
        c, s = cand_df.iloc[i], sementes.iloc[melhor[i]]
        linhas.append({
            'posição': pos, 'nota de semelhança': round(float(nota[i]), 1),
            'razão social': c.razao_social, 'nome fantasia': c.nome_fantasia if pd.notna(c.nome_fantasia) else '',
            'CNPJ': f"{c.cnpj[:2]}.{c.cnpj[2:5]}.{c.cnpj[5:8]}/{c.cnpj[8:12]}-{c.cnpj[12:]}",
            'cidade': munis.get(c.municipio, ''), 'UF': c.uf,
            'atividade principal': cnaes.get(str(c.cnae_principal).zfill(7), c.cnae_principal),
            'porte': PORTE.get(c.porte, ''), 'capital social (R$)': c.capital_social,
            'abertura': c.data_inicio, 'site provável': c.dominio if pd.notna(c.dominio) else '',
            'mais parecida com': s.razao_social, 'motivo': motivo(partes, i, melhor[i], c, s, cnaes),
        })
    resultado = pd.DataFrame(linhas)

    dna = pd.DataFrame({
        'característica': ['Clientes analisados', 'Atividades mais comuns', 'Estados', 'Porte (Receita)',
                           'Capital social mediano (R$)', 'Idade mediana (anos)', 'Natureza jurídica mais comum'],
        'o que os clientes têm em comum': [
            len(sementes),
            '; '.join(f"{cnaes.get(k, k)} ({v})" for k, v in sementes['cnae_principal'].str.zfill(7).value_counts().head(5).items()),
            ', '.join(f'{k} ({v})' for k, v in sementes['uf'].value_counts().items()),
            ', '.join(f'{PORTE.get(k, k)} ({v})' for k, v in sementes['porte'].value_counts().items()),
            f"{sementes['capital_social'].median():,.0f}".replace(',', '.'),
            round(float(((pd.Timestamp(date.today()) - pd.to_datetime(sementes['data_inicio'])).dt.days / 365.25).median()), 1),
            NATUREZA.get(sementes['natureza_juridica'].mode().iat[0], sementes['natureza_juridica'].mode().iat[0]),
        ]})

    print('4/4 teste de precisão...', flush=True)
    teste = pd.DataFrame([{'resultado': 'teste não pedido'}]) if args.sem_teste else teste_precisao(con, sementes, args, excluir - set(basicos))
    if 'posição em que reapareceu' in teste:
        p = teste['posição em que reapareceu']
        resumo = pd.DataFrame({'medida': ['clientes escondidos (5 rodadas)', 'reapareceram entre as 100 primeiras',
                                          'reapareceram entre as 500 primeiras', 'posição mediana',
                                          'candidatas por rodada (média)', 'posição mediana se a ordem fosse por sorteio'],
                               'valor': [len(p), f'{(p <= 100).mean():.0%}', f'{(p <= 500).mean():.0%}', int(p.median()),
                                         int(teste['candidatas na rodada'].mean()), int(teste['candidatas na rodada'].mean() / 2)]})
        print(resumo.to_string(index=False))
    else:
        resumo = teste

    with pd.ExcelWriter(args.saida, engine='openpyxl') as xw:
        resultado.to_excel(xw, sheet_name='Empresas parecidas', index=False)
        dna.to_excel(xw, sheet_name='DNA dos clientes', index=False)
        resumo.to_excel(xw, sheet_name='Teste de precisão', index=False)
        if 'rodada' in teste:
            teste.to_excel(xw, sheet_name='Teste em detalhe', index=False)
        lidos.drop(columns='cnpj_basico').to_excel(xw, sheet_name='Clientes lidos', index=False)
        for ws in xw.book.worksheets:
            for col in ws.columns:
                ws.column_dimensions[col[0].column_letter].width = min(60, max(10, *(len(str(c.value or '')) for c in col[:50])) + 2)
            ws.freeze_panes = 'A2'
    print(f'pronto: {args.saida}')


if __name__ == '__main__':
    main()
