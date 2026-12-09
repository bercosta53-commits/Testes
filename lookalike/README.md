# Look-alike de empresas (Velora Radar)

Encontra empresas brasileiras parecidas com os melhores clientes, usando os dados abertos de CNPJ da
Receita Federal. O resultado é uma planilha com a nota de semelhança (0 a 100), o motivo e o cliente
mais parecido com cada empresa.

## Como usar

1. **Prepare a base da Receita** (uma vez por mês, cerca de 30 min). Baixe os arquivos `Empresas*.zip`,
   `Estabelecimentos*.zip`, `Cnaes.zip` e `Municipios.zip` do mês mais recente em
   <https://arquivos.receitafederal.gov.br/index.php/s/YggdBLfdninEJX9> e rode:

   ```sh
   python3 -I lookalike/preparar_receita.py PASTA_DOS_ZIPS PASTA_DA_BASE
   ```

   Sai uma base compacta (`empresas.parquet`) só com as matrizes ativas e só com os dados que o
   look-alike usa. Telefone, endereço, sócios e e-mails não são guardados.

2. **Monte a lista de clientes** no formato de `clientes.modelo.csv`: uma linha por cliente, com o CNPJ,
   o site ou, em último caso, o nome. Os 15 a 50 melhores clientes bastam.

3. **Rode o look-alike:**

   ```sh
   python3 -I lookalike/lookalike.py --base PASTA_DA_BASE --clientes clientes.csv --saida resultado.xlsx
   ```

   Opções: `--quantidade 200` (tamanho da lista), `--todos-estados` (não limitar aos estados dos
   clientes), `--excluir lista.csv` (CNPJs a deixar de fora: clientes antigos, concorrentes, negociações
   abertas), `--sem-teste` (pula o teste de precisão).

## O que vem na planilha

| Aba | Conteúdo |
| --- | --- |
| Empresas parecidas | A lista, da mais parecida para a menos, com nota, motivo e o cliente mais parecido |
| DNA dos clientes | O que os clientes têm em comum: atividades, estados, porte, capital, idade |
| Teste de precisão | Quantos clientes escondidos o motor reencontrou entre os primeiros |
| Teste em detalhe | Posição de cada cliente escondido em cada rodada |
| Clientes lidos | Como cada linha da lista foi encontrada na Receita, e quais não foram |

## Como a nota é calculada

Cada candidata é comparada com cada cliente em sete critérios, todos vindos da ficha da Receita:
atividade principal (35%), conjunto de atividades (15%), porte pelo capital social (15%), idade (10%),
localização (15%), natureza jurídica (5%) e porte declarado (5%). A nota final é a média das três
maiores semelhanças. Os pesos ficam no topo de `lookalike.py` e podem ser ajustados com base no teste
de precisão.

## Próximas etapas

- **Texto do site:** comparar o que cada empresa diz que faz, para separar, por exemplo, uma software
  house de uma revenda de software com o mesmo CNAE.
- **Revisão por IA:** descartar concorrentes e fornecedores e escrever um motivo mais rico.
- **Momento:** cruzar com os sinais e o score VSCS do Radar.
