const pptxgen = require('pptxgenjs');
const path = require('path');
const A = path.join(__dirname, 'assets') + '/';
const SKILL = '/root/.claude/skills/synced/b825a142-41f5-4869-8700-37cba0c177af_fffcb2f9-eb6f-4c49-8157-eab903b7e049/pptx/scripts/apply_theme.js';
const { applyTheme } = require(SKILL);

const H = 'Space Grotesk', B = 'Manrope', M = 'JetBrains Mono';
const INK = '0B0B0C', OFF = 'F7F1ED', LIME = 'CCFF00', G1 = '605E5D', G2 = '7C7978', G3 = 'B5B1AE',
  LINE = 'DBD5D2', DG = 'A7A7A8', DL = '2E2E30', CARD = '161617', TINT = 'ECE7E1';
const X0 = 1.0, XR = 12.43, CW = XR - X0;

const THEME = {
  name: 'Velora', headFontFace: H, bodyFontFace: B,
  colors: { dk1: INK, lt1: 'FFFFFF', dk2: '282829', lt2: OFF, accent1: LIME, accent2: G1, accent3: G3,
    accent4: LINE, accent5: '59595A', accent6: '1E2600', hlink: INK, folHlink: G1 }
};

// ---------- helpers ----------
function T(s, text, o) {
  const nb = t => t.replace(/R\$ /g, 'R$\u00A0');
  text = typeof text === 'string' ? nb(text) : text.map(r => Object.assign({}, r, { text: nb(r.text) }));
  const opt = { isTextBox: true, margin: 0, fontFace: o.f || B, fontSize: o.s || 12, color: o.c || INK,
    bold: !!o.b, x: o.x, y: o.y, w: o.w, h: o.h || 0.3, align: o.a || 'left', valign: o.v || 'top',
    lineSpacingMultiple: o.ls || 1.12, fit: 'none' };
  if (o.cs !== undefined) opt.charSpacing = o.cs;
  if (o.hl) opt.highlight = o.hl;
  if (o.psa) opt.paraSpaceAfter = o.psa;
  if (o.italic) opt.italic = true;
  s.addText(text, opt);
}
const mono = (s, text, x, y, w, c, sz, cs) => T(s, text, { f: M, s: sz || 8, c: c || G1, x, y, w, h: 0.2, cs: cs === undefined ? 1.3 : cs });
const line = (s, x, y, w, h, c, pt) => s.addShape('line', { x, y, w, h, line: { color: c || LINE, width: pt || 0.75 } });
const rect = (s, x, y, w, h, fill, lineC, pt) => s.addShape('rect', { x, y, w, h, fill: fill ? { color: fill } : { type: 'none' }, line: lineC ? { color: lineC, width: pt || 0.75 } : { type: 'none' } });
const run = (text, o = {}) => ({ text, options: o });

function chrome(s, ctx, dark) {
  line(s, 0.72, 0, 0, 7.5, dark ? DL : LINE, 0.75);
  T(s, [run('Velora', { fontFace: H, fontSize: 15, bold: true, color: dark ? 'FFFFFF' : INK, charSpacing: -0.3 }),
        run('  GROWTH & BEYOND', { fontFace: H, fontSize: 7, color: dark ? DG : G1, charSpacing: 1.6 })],
    { x: X0, y: 0.34, w: 3, h: 0.28, v: 'bottom' });
  s.addText(ctx.header, { isTextBox: true, margin: 0, x: 7.43, y: 0.43, w: 5.0, h: 0.2, fontFace: M, fontSize: 7.5, color: dark ? DG : G1, charSpacing: 1.2, align: 'right' });
  // footer nav
  let x = X0;
  ctx.nav.forEach((n, i) => {
    const on = i === ctx.chapter;
    rect(s, x, 7.115, 0.055, 0.055, on ? (dark ? 'FFFFFF' : INK) : null, on ? null : (dark ? '59595A' : G3), 0.5);
    const w = 0.12 + n.length * 0.072;
    mono(s, n, x + 0.11, 7.06, w, on ? (dark ? 'FFFFFF' : INK) : (dark ? '59595A' : G3), 7, 0.9);
    x += w + 0.2;
  });
  s.addText([run(ctx.page, { color: dark ? 'FFFFFF' : INK }), run(ctx.page[0] === 'A' ? '' : ' / ' + ctx.total, { color: dark ? '59595A' : G3 })],
    { isTextBox: true, margin: 0, x: 11.33, y: 7.06, w: 1.1, h: 0.2, fontFace: M, fontSize: 7, charSpacing: 0.9, align: 'right' });
}
function crumb(s, a, b, dark) {
  line(s, 0.72, 1.12, 0.18, 0, dark ? 'FFFFFF' : INK, 0.75);
  T(s, [run(a, { color: dark ? 'FFFFFF' : INK }), run(b ? '  /  ' + b : '', { color: dark ? DG : G1 })],
    { f: M, s: 8.5, x: X0, y: 1.03, w: 8, h: 0.2, cs: 1.4 });
}
function chip(s, a, b, dark, y) {
  const w = 0.45 + (a.length + b.length + 1) * 0.071;
  const x = XR - w; y = y || 0.98;
  rect(s, x, y, w, 0.27, null, dark ? 'FFFFFF' : INK, 0.75);
  T(s, [run('↗  ', {}), run(a + ' ', { bold: true, color: dark ? 'FFFFFF' : INK }), run(b, { color: dark ? DG : G1 })],
    { f: M, s: 7, x: x + 0.12, y: y + 0.075, w: w - 0.15, h: 0.15, cs: 0.8 });
}
function title(s, text, dark, w) {
  T(s, text, { f: H, s: 30, b: true, c: dark ? 'FFFFFF' : INK, x: X0, y: 1.4, w: w || 11.0, h: 1.05, ls: 0.95, cs: -0.8 });
}
function bg(s, kind) {
  if (kind === 'light') s.background = { color: OFF };
  else if (kind === 'dark') s.background = { color: INK };
  else s.background = { path: A + 'grad.jpg' };
}

// ---------- slide builders ----------
const S = {};

S.cover = (s, ctx) => {
  bg(s, 'dark');
  s.addImage({ path: A + 'cover.jpg', x: 6.65, y: 0, w: 6.68, h: 7.5 });
  chrome(s, ctx, true);
  rect(s, X0, 1.74, ctx.exec ? 3.75 : 3.95, 0.26, LIME);
  mono(s, ctx.exec ? 'VERSÃO EXECUTIVA · DEZEMBRO 2026' : 'PROPOSTA DE CONTINUIDADE · DEZEMBRO 2026', X0 + 0.1, 1.8, 4, INK, 7.5, 1.2);
  T(s, [run('Velora ', {}), run('× ', { color: LIME }), run('Lefosse', {})], { f: H, s: 27, b: true, c: 'FFFFFF', x: X0, y: 2.3, w: 5, h: 0.45, cs: -0.7 });
  T(s, [run('Do diagnóstico', { color: '8E8C8B', breakLine: true }), run('à execução.', { color: 'FFFFFF' })],
    { f: H, s: 54, b: true, x: X0, y: 2.9, w: 7.2, h: 1.75, ls: 0.92, cs: -1.6 });
  T(s, 'A parceria de 2027 em Comercial, Growth e Projetos: transformar o que aprendemos em 2026 em resultado mensurável.',
    { s: 15, c: DG, x: X0, y: 4.85, w: 5.6, h: 0.85, ls: 1.2 });
  line(s, X0, 6.42, CW, 0, '3A3A3C', 0.75);
  T(s, [run('2026  ', { color: '8E8C8B' }), run('CONSTRUIR INTELIGÊNCIA', { color: DG })], { f: M, s: 8, x: X0, y: 6.56, w: 4, h: 0.18, cs: 1.3 });
  T(s, [run('2027  ', { color: LIME }), run('OPERAR, MEDIR E DECIDIR', { color: 'FFFFFF' })], { f: M, s: 8, x: 4.4, y: 6.56, w: 4, h: 0.18, cs: 1.3 });
  s.addText('COMERCIAL · GROWTH · PROJETOS', { isTextBox: true, margin: 0, x: 8.4, y: 6.56, w: 4.03, h: 0.18, fontFace: M, fontSize: 8, color: DG, charSpacing: 1.3, align: 'right' });
};

S.resumo = (s, ctx) => {
  bg(s, 'light'); chrome(s, ctx);
  crumb(s, 'RESUMO EXECUTIVO');
  chip(s, ctx.exec ? 'COMPLETA' : 'DETALHES', ctx.exec ? 'APRESENTAÇÃO DE 35 SLIDES E APÊNDICE' : 'CAPÍTULOS 02 A 07 E APÊNDICE');
  title(s, 'A proposta em uma página.');
  const rows = [
    ['PONTO DE PARTIDA', '2026 construiu a inteligência.', ' O diagnóstico mostrou onde a Lefosse gera valor e onde ainda há espaço para crescer.'],
    ['O QUE MUDA', 'Três frentes passam a operar juntas.', ' Comercial com funil e Analista de Pipeline, Growth convertendo e medindo os canais, Projetos implantando o que o diagnóstico recomendou.'],
    ['INVESTIMENTO', 'R$ 32 mil por mês, o mesmo valor de 2026.', ' 50 horas mensais de equipe sênior, com escopo ampliado e a POC do Radar ABM incluída.'],
    ['RETORNO', '[N] clientes que passam a uma segunda prática pagam o ano.', ' Em mediana, a segunda prática multiplica por 3,4 as horas do cliente.'],
    ['DEZEMBRO DE 2027', 'A diretoria responde com dados às cinco perguntas que abriram o projeto.', ''],
  ];
  let y = 2.42;
  rows.forEach((r, i) => {
    line(s, X0, y, CW, 0, LINE);
    mono(s, r[0], X0, y + 0.3, 1.9, G1, 8, 1.1);
    T(s, [run(r[1], { bold: true, color: INK, highlight: i === 3 ? LIME : undefined }), run(r[2], { color: G1, bold: true })],
      { f: H, s: 14.5, x: 3.08, y: y + 0.22, w: 9.35, h: 0.62, ls: 1.15, cs: -0.2 });
    y += 0.86;
  });
  line(s, X0, y, CW, 0, LINE);
};

S.ambicao = (s, ctx) => {
  bg(s, 'dark'); chrome(s, ctx, true);
  mono(s, 'AMBIÇÃO 2027', X0, 1.55, 4, LIME, 8.5, 1.4);
  T(s, 'Transformar a Lefosse em uma operação que conecta autoridade de marca, inteligência comercial e tecnologia para crescer de forma mensurável.',
    { f: H, s: 34, b: true, c: 'FFFFFF', x: X0, y: 1.95, w: 11.2, h: 2.4, ls: 1.0, cs: -1.0 });
  mono(s, 'METAS PARA DEZEMBRO DE 2027', X0, 4.85, 5, DG, 8, 1.3);
  line(s, X0, 5.15, CW, 0, '3A3A3C');
  const m = [['90%', 'das propostas comerciais registradas no CRM'], ['100%', 'das etapas do funil com dono, critério e registro'],
    ['8', 'projetos do diagnóstico em implantação ou piloto'], ['1', 'painel de contribuição do marketing para a diretoria']];
  m.forEach((k, i) => {
    const x = X0 + i * (CW / 4);
    T(s, k[0], { f: H, s: 40, b: true, c: LIME, x, y: 5.35, w: 2.6, h: 0.7, cs: -1.2 });
    T(s, k[1], { s: 12, c: DG, x, y: 6.1, w: 2.55, h: 0.55, ls: 1.15 });
  });
};

function divider(s, ctx, num, name, sub, list, active) {
  bg(s, 'grad'); chrome(s, ctx, true);
  mono(s, '', 0, 0, 0.1);
  T(s, [run('PARTE ' + num, { color: 'FFFFFF' }), run('  /  DE 0' + list.length, { color: DG })], { f: M, s: 8.5, x: X0, y: 1.03, w: 4, h: 0.2, cs: 1.4 });
  line(s, 0.72, 1.12, 0.18, 0, 'FFFFFF');
  T(s, num, { f: H, s: 150, b: true, c: 'FFFFFF', x: X0 - 0.08, y: 1.35, w: 5, h: 2.3, cs: -8, ls: 0.85 });
  T(s, name, { f: H, s: 46, b: true, c: 'FFFFFF', x: X0, y: 3.85, w: 6.6, h: 1.6, cs: -1.4, ls: 0.95 });
  T(s, sub, { s: 15, c: DG, x: X0, y: 5.55, w: 6.2, h: 0.8, ls: 1.2 });
  const top = 1.95, rh = 0.56;
  list.forEach((n, i) => {
    const y = top + i * rh, on = i === active;
    line(s, 8.2, y, 4.23, 0, on ? LIME : DL, on ? 1 : 0.75);
    mono(s, '0' + (i + 1), 8.2, y + 0.2, 0.4, on ? 'FFFFFF' : '59595A', 7.5, 0.8);
    T(s, n, { f: H, s: 16, b: true, c: on ? 'FFFFFF' : '59595A', x: 8.65, y: y + 0.14, w: 3.8, h: 0.32, cs: -0.3 });
  });
  line(s, 8.2, top + list.length * rh, 4.23, 0, DL);
}
const CHAPS = ['2026 em retrospecto', 'Estratégia e arquitetura', 'Comercial e inteligência', 'Growth e marketing digital', 'Projetos estruturantes', 'Execução', 'Investimento e retorno'];
S.div1 = (s, c) => divider(s, c, '01', '2026 em retrospecto', 'A parceria, o desafio da diretoria e o que o diagnóstico revelou.', CHAPS, 0);
S.div2 = (s, c) => divider(s, c, '02', 'Estratégia e arquitetura', 'Como as três frentes se organizam e como as horas acompanham a demanda.', CHAPS, 1);
S.div3 = (s, c) => divider(s, c, '03', 'Comercial e inteligência', 'Funil, Analista de Pipeline, carteira e Radar ABM: quatro capacidades na rotina comercial.', CHAPS, 2);
S.div4 = (s, c) => divider(s, c, '04', 'Growth e marketing digital', 'Em 2027, o marketing converte a atenção que já conquistou e mede a sua contribuição.', CHAPS, 3);
S.div5 = (s, c) => divider(s, c, '05', 'Projetos estruturantes', 'As recomendações de 2026 viram implantação em 2027, com os mesmos códigos do diagnóstico.', CHAPS, 4);
S.div6 = (s, c) => divider(s, c, '06', 'Execução', 'Cronograma, equipe e ritos para transformar o plano em rotina de entregas.', CHAPS, 5);
S.div7 = (s, c) => divider(s, c, '07', 'Investimento e retorno', 'O que a diretoria terá em dezembro de 2027 e a conta que sustenta a decisão.', CHAPS, 6);

S.desafio = (s, ctx) => {
  bg(s, 'light'); chrome(s, ctx);
  crumb(s, '01', 'O DESAFIO DA DIRETORIA');
  if (ctx.exec) chip(s, 'COMPLETA', '· SLIDE 05');
  title(s, 'Uma pergunta da diretoria abriu o trabalho e se desdobrou em cinco.');
  rect(s, X0, 2.62, 4.1, 3.95, INK);
  mono(s, 'QUESTÃO ESTRATÉGICA', X0 + 0.35, 2.95, 3.5, LIME, 8, 1.3);
  T(s, 'Como ampliar o valor do Marketing para o negócio?', { f: H, s: 27, b: true, c: 'FFFFFF', x: X0 + 0.35, y: 3.35, w: 3.45, h: 1.9, ls: 1.0, cs: -0.7 });
  T(s, 'A resposta envolve Marketing, BD, práticas e TI. Cada um com o seu papel.', { s: 12.5, c: DG, x: X0 + 0.35, y: 5.55, w: 3.4, h: 0.8, ls: 1.2 });
  const q = [['Marketing como ativo de negócios', 'Contribuição identificável no resultado do escritório.'],
    ['O retorno de cada canal', 'Investimento, contribuição e retorno econômico relacionados.'],
    ['100% do funil mapeado', 'Do primeiro contato ao mandato, com registro em cada etapa.'],
    ['Canais que geram oportunidades', 'Site, Radar e redes integrados à jornada de aquisição.'],
    ['Uma cultura de growth', 'Time, processo e ferramentas orientados a teste e dado.']];
  q.forEach((r, i) => {
    const y = 2.62 + i * 0.79;
    line(s, 5.55, y, 6.88, 0, i === 0 ? INK : LINE);
    mono(s, '0' + (i + 1), 5.55, y + 0.2, 0.4, G1, 8, 0.8);
    T(s, r[0], { f: H, s: 15.5, b: true, x: 6.05, y: y + 0.13, w: 6.3, h: 0.3, cs: -0.2 });
    T(s, r[1], { s: 11.5, c: G1, x: 6.05, y: y + 0.44, w: 6.3, h: 0.28 });
  });
  line(s, 5.55, 2.62 + 5 * 0.79, 6.88, 0, LINE);
};

S.retro = (s, ctx) => {
  bg(s, 'light'); chrome(s, ctx);
  crumb(s, '01', 'RETROSPECTIVA 2026');
  title(s, '2026: uma parceria que virou agenda da diretoria.');
  s.addImage({ path: A + 'retro.jpg', x: X0, y: 2.62, w: 4.6, h: 2.35 });
  rect(s, X0, 5.12, 4.6, 1.5, INK);
  mono(s, 'ALÉM DO ESCOPO', X0 + 0.3, 5.32, 3, LIME, 7.5, 1.2);
  T(s, 'Inteligência comercial', { f: H, s: 17, b: true, c: 'FFFFFF', x: X0 + 0.3, y: 5.55, w: 4, h: 0.32, cs: -0.3 });
  T(s, 'A análise de carteira, cross-sell e funil abriu uma nova frente de valor para Negócios.', { s: 11.5, c: DG, x: X0 + 0.3, y: 5.92, w: 4.05, h: 0.6, ls: 1.15 });
  const it = [['Integração sem atrito', 'Marketing, BD, Dados e Velora trabalhando como uma equipe, sob a coordenação de Marketing.'],
    ['Percepções materializadas', 'O que o time já sentia virou número, causa e recomendação.'],
    ['Soluções reconhecidas', 'Recomendações práticas, validadas pela diretoria.'],
    ['Agenda de transformação', 'Uma visão clara dos projetos e do impacto de cada um no escritório.']];
  it.forEach((r, i) => {
    const cx = 6.0 + (i % 2) * 3.25, cy = 2.62 + Math.floor(i / 2) * 2.05;
    line(s, cx, cy, 3.0, 0, INK);
    T(s, '0' + (i + 1), { f: H, s: 40, b: true, c: G3, x: cx, y: cy + 0.15, w: 1.2, h: 0.65, cs: -1.5 });
    T(s, r[0], { f: H, s: 16, b: true, x: cx, y: cy + 0.85, w: 3.0, h: 0.3, cs: -0.2 });
    T(s, r[1], { s: 11.5, c: G1, x: cx, y: cy + 1.18, w: 2.95, h: 0.75, ls: 1.15 });
  });
};

S.achados = (s, ctx) => {
  bg(s, 'dark');
  s.addImage({ path: A + 'achados.jpg', x: 8.75, y: 0, w: 4.58, h: 7.5 });
  chrome(s, ctx, true);
  crumb(s, '01', 'ACHADOS EM NÚMEROS', true);
  title(s, 'Quatro números que mudaram a conversa.', true, 7.4);
  const n = [['0 de 7.298', 'casos com origem registrada no CRM antes do contrato.'],
    ['13,7%', 'dos clientes concentram 68,9% das horas.'],
    ['3,4×', 'mais horas quando o cliente passa de uma para duas práticas.'],
    ['R$ 527 mil', 'por ano em mídia equivalente já gerados pelo Google, com potencial de R$ 1 milhão.']];
  n.forEach((k, i) => {
    const x = X0 + (i % 2) * 3.75, y = 2.75 + Math.floor(i / 2) * 1.95;
    line(s, x, y, 3.45, 0, DL);
    T(s, k[0], { f: H, s: 38, b: true, c: LIME, x, y: y + 0.2, w: 3.5, h: 0.7, cs: -1.2 });
    T(s, k[1], { s: 12.5, c: 'E4E1DE', x, y: y + 0.98, w: 3.3, h: 0.8, ls: 1.18 });
  });
};

S.frentes = (s, ctx) => {
  bg(s, 'light'); chrome(s, ctx);
  crumb(s, '01', 'DIAGNÓSTICO POR FRENTE');
  title(s, 'Seis frentes diagnosticadas, cada uma com um caminho definido.');
  const hdr = ['FRENTE', 'ANTES', 'TRABALHO VELORA EM 2026', 'RESULTADO ESPERADO'];
  const rows = [
    ['Perfil de cliente ideal', 'Visão inicial, sem base estruturada sobre o cliente ideal.', 'ICP definido a partir da base: quem gera mais valor e por quê.', 'Aquisição direcionada ao perfil certo, com menos dispersão comercial.'],
    ['Comercial', 'Oportunidades sem visibilidade; o funil terminava no encaminhamento ao sócio.', 'Fluxo comercial mapeado e papel desenhado para orquestrar as oportunidades.', 'Funil rastreável, SLA definido e dados para priorizar e decidir.'],
    ['Canais proprietários', 'Site estruturado, com baixa conversão e pouca rastreabilidade.', 'Elementos-chave do site otimizados e experimentos de newsletter desenhados.', 'Mais conversão do tráfego orgânico e leads com origem identificada.'],
    ['SEO e busca com IA', 'Presença forte nas buscas, com CTR baixo em resultados-chave.', 'Plano para elevar cliques e otimizar a presença em respostas de IA.', 'Mais tráfego qualificado e mais citações da firma pela IA.'],
    ['CRM e relacionamento', 'Automação incipiente e pouca leitura da base.', 'Estratégia de relacionamento, automações e lead scoring.', 'Base qualificada, leads priorizados e régua mensurável.'],
    ['Dados', 'Camada de dados com lacunas de estrutura e configuração.', 'Direcionamento claro para estruturar a camada de dados.', 'Atribuição confiável entre canais para decidir com dados.']];
  const bH = { type: 'solid', pt: 0.75, color: INK }, bL = { type: 'solid', pt: 0.5, color: LINE }, bN = { type: 'none' };
  const data = [hdr.map(h => ({ text: h, options: { fontFace: M, fontSize: 7.5, color: G1, charSpacing: 1, border: [bN, bN, bH, bN], margin: [0, 0.08, 0.08, 0], valign: 'bottom' } }))];
  rows.forEach(r => data.push(r.map((c, j) => ({ text: c, options: { fontFace: j === 0 ? H : B, bold: j === 0 || j === 2, fontSize: j === 0 ? 12.5 : 10.5, color: j === 0 || j === 2 ? INK : G1, border: [bN, bN, bL, bN], margin: [0.07, 0.12, 0.07, 0], valign: 'middle', fill: j === 2 ? { color: TINT } : undefined } }))));
  s.addTable(data, { x: X0, y: 2.5, w: CW, colW: [2.2, 3.0, 3.13, 3.1], rowH: [0.32, 0.62, 0.62, 0.62, 0.62, 0.62, 0.62] });
};

S.interdep = (s, ctx) => {
  bg(s, 'light'); chrome(s, ctx);
  crumb(s, '02', 'O DESAFIO DE 2027');
  title(s, 'Desafios interdependentes pedem um modelo de atuação integrado.');
  const items = [['Desenvolvimento comercial', 'Oportunidades com dono, critério e registro.'], ['Marketing e canais', 'Atenção convertida em contato e contribuição.'], ['Transformação da operação', 'Projetos que tiram o diagnóstico do papel.']];
  items.forEach((r, i) => {
    const y = 2.72 + i * 1.0;
    mono(s, '0' + (i + 1), X0, y + 0.06, 0.4, G1, 8, 0.8);
    T(s, r[0], { f: H, s: 16, b: true, x: X0 + 0.45, y, w: 3.4, h: 0.3, cs: -0.2 });
    T(s, r[1], { s: 11.5, c: G1, x: X0 + 0.45, y: y + 0.33, w: 3.4, h: 0.3 });
  });
  s.addImage({ path: A + 'converge.png', x: 4.55, y: 2.6, w: 4.6, h: 1.93 });
  s.addShape('ellipse', { x: 9.05, y: 3.31, w: 0.5, h: 0.5, fill: { color: LIME }, line: { color: INK, width: 1 } });
  line(s, 9.55, 3.56, 1.25, 0, INK, 1);
  s.addShape('ellipse', { x: 10.8, y: 3.31, w: 0.5, h: 0.5, fill: { color: INK }, line: { type: 'none' } });
  mono(s, 'INTEGRAÇÃO', 8.75, 4.0, 1.2, INK, 8, 1.1);
  mono(s, 'CRESCIMENTO', 10.55, 4.0, 1.4, INK, 8, 1.1);
  line(s, X0, 5.95, CW, 0, INK);
  T(s, [run('Uma estratégia, várias competências ', { color: INK, bold: true }), run('e uma agenda contínua de evolução, sob a mesma visão da diretoria.', { color: G1 })],
    { s: 15, x: X0, y: 6.15, w: CW, h: 0.35 });
};

S.arquitetura = (s, ctx) => {
  bg(s, 'dark'); chrome(s, ctx, true);
  crumb(s, '02', 'ARQUITETURA 2027', true);
  if (ctx.exec) chip(s, 'COMPLETA', '· SLIDES 11 A 13', true);
  title(s, 'Três frentes, 12 meses e 50 horas mensais de equipe sênior.', true);
  const card = (x, y, w, h, tag, name, obj, items) => {
    rect(s, x, y, w, h, CARD, DL);
    mono(s, tag, x + 0.3, y + 0.28, 3, LIME, 7.5, 1.2);
    T(s, name, { f: H, s: 21, b: true, c: 'FFFFFF', x: x + 0.3, y: y + 0.55, w: w - 0.6, h: 0.4, cs: -0.5 });
    T(s, obj, { s: 12, b: true, c: 'FFFFFF', x: x + 0.3, y: y + 1.05, w: w - 0.6, h: 0.28 });
    T(s, items, { s: 11.5, c: DG, x: x + 0.3, y: y + 1.38, w: w - 0.6, h: 0.5, ls: 1.15 });
  };
  card(X0, 2.6, 5.45, 2.0, 'FRENTE A', 'Comercial e inteligência', 'Objeto: contas e oportunidades', 'Funil e RevOps · Analista de Pipeline · gestão de carteira · Radar ABM');
  card(6.98, 2.6, 5.45, 2.0, 'FRENTE B', 'Growth e marketing digital', 'Objeto: canais, jornadas e mensuração', 'SEO e busca com IA · conversão · relacionamento · data layer');
  T(s, '⇄', { f: B, s: 22, c: LIME, x: 6.47, y: 3.35, w: 0.5, h: 0.45, a: 'center' });
  rect(s, X0, 4.8, CW, 1.05, CARD, DL);
  mono(s, 'FRENTE C  ·  TRANSVERSAL', X0 + 0.3, 5.05, 3.5, LIME, 7.5, 1.2);
  T(s, 'Projetos estruturantes', { f: H, s: 19, b: true, c: 'FFFFFF', x: X0 + 0.3, y: 5.27, w: 4, h: 0.4, cs: -0.4 });
  T(s, 'Os oito projetos do diagnóstico, em fluxo contínuo, com 15 horas mensais protegidas.', { s: 12, c: DG, x: 5.6, y: 5.18, w: 6.6, h: 0.5, v: 'middle' });
  T(s, 'A Frente A cria o dado que permite ao Marketing provar a sua contribuição.', { f: H, s: 16, b: true, c: INK, hl: LIME, x: X0, y: 6.22, w: CW, h: 0.35, cs: -0.2 });
};

S.horas = (s, ctx) => {
  bg(s, 'light'); chrome(s, ctx);
  crumb(s, '02', 'CAPACIDADE');
  title(s, 'As 50 horas se movem com a demanda do mês.');
  const C = { P: INK, R: LIME, F: '59595A', G: G3, D: 'FFFFFF' };
  const ex = [['EXEMPLO 01', 'Um mês com a POC em curso', { P: 15, R: 10, F: 15, G: 7, D: 3 }],
    ['EXEMPLO 02', 'Um mês de testes nos canais', { P: 15, R: 0, F: 9, G: 19, D: 7 }],
    ['EXEMPLO 03', 'Um mês de preparo para o comitê', { P: 15, R: 0, F: 11, G: 9, D: 15 }]];
  ex.forEach((e, k) => {
    const x0 = X0 + k * 3.92, y0 = 2.6;
    mono(s, e[0], x0, y0, 2, G1, 7.5, 1.2);
    T(s, e[1], { f: H, s: 15, b: true, x: x0, y: y0 + 0.22, w: 3.6, h: 0.3, cs: -0.2 });
    const seq = []; ['P', 'R', 'F', 'G', 'D'].forEach(kk => { for (let i = 0; i < e[2][kk]; i++) seq.push(kk); });
    seq.forEach((kk, i) => {
      const col = i % 10, row = Math.floor(i / 10);
      s.addShape('rect', { x: x0 + col * 0.28, y: y0 + 0.68 + row * 0.28, w: 0.22, h: 0.22, fill: { color: C[kk] }, line: kk === 'D' ? { color: G2, width: 0.75 } : { type: 'none' } });
    });
  });
  const leg = [['P', 'Projetos · 15h protegidas'], ['R', 'POC Radar · 10h enquanto durar'], ['F', 'Funil e oportunidades'], ['G', 'Canais e conversão'], ['D', 'Mensuração e dados']];
  let lx = X0;
  leg.forEach(l => {
    s.addShape('rect', { x: lx, y: 4.88, w: 0.14, h: 0.14, fill: { color: C[l[0]] }, line: l[0] === 'D' ? { color: G2, width: 0.75 } : { type: 'none' } });
    const w = 0.3 + l[1].length * 0.075;
    T(s, l[1], { s: 10.5, c: G1, x: lx + 0.22, y: 4.85, w, h: 0.22 });
    lx += w + 0.35;
  });
  line(s, X0, 5.32, CW, 0, INK);
  mono(s, 'O QUE MOVE AS HORAS', X0, 5.55, 3, G1, 7.5, 1.2);
  const g = [['Demandas', 'A prioridade que a diretoria define no mês.'], ['Achados', 'O que os dados e os testes mostram.'], ['Entregas', 'O que cada gate e cada projeto pedem.']];
  g.forEach((r, i) => {
    const x = 3.08 + i * 3.12;
    T(s, r[0], { f: H, s: 15, b: true, x, y: 5.5, w: 2.9, h: 0.3 });
    T(s, r[1], { s: 11.5, c: G1, x, y: 5.83, w: 2.85, h: 0.3 });
  });
  T(s, 'Exemplos ilustrativos. Duas regras são fixas: 15 horas por mês para projetos e 10 horas por mês para a POC enquanto ela durar. O restante é decidido na reunião semanal.',
    { s: 10.5, c: G1, italic: true, x: X0, y: 6.45, w: CW, h: 0.4 });
};

S.h180 = (s, ctx) => {
  bg(s, 'light'); chrome(s, ctx);
  crumb(s, '02', 'IMPLEMENTAÇÃO');
  title(s, '180 horas por ano protegidas para tirar os projetos do papel.');
  T(s, '180h', { f: H, s: 120, b: true, x: X0 - 0.05, y: 2.75, w: 6, h: 1.9, cs: -6, ls: 0.85 });
  T(s, 'de reserva anual para projetos, 15 horas por mês, sem renegociar a cada iniciativa o trabalho consultivo incluído.',
    { s: 15, c: G1, x: X0, y: 4.8, w: 5.2, h: 1.0, ls: 1.2 });
  T(s, '8 projetos mapeados e priorizados. A execução técnica externa é aprovada à parte.', { s: 11, c: G1, italic: true, x: X0, y: 6.05, w: 5.2, h: 0.5 });
  const rx = 7.55, ry = 2.45, rw = 4.1;
  s.addImage({ path: A + 'ring.png', x: rx, y: ry, w: rw, h: rw });
  const c = { x: rx + rw / 2, y: ry + rw / 2 }, r = rw * 0.36;
  const steps = [['01 PRIORIZAR', 'impacto, esforço e dependências', c.x - 1.4, c.y - r - 0.62, 'center'],
    ['02 ESPECIFICAR', 'escopo, custo e critério de aceite', c.x + r + 0.2, c.y - 0.22, 'left'],
    ['03 COORDENAR', 'atividades e checkpoints', c.x - 1.4, c.y + r + 0.15, 'center'],
    ['04 VALIDAR', 'aceite, indicadores e próximos passos', c.x - r - 2.3, c.y - 0.22, 'right']];
  steps.forEach(st => {
    const w = st[4] === 'center' ? 2.8 : 2.1;
    T(s, st[0], { f: M, s: 8.5, b: true, x: st[2], y: st[3], w, h: 0.2, a: st[4], cs: 1.1 });
    T(s, st[1], { s: 11, c: G1, x: st[2], y: st[3] + 0.22, w, h: 0.4, a: st[4] });
  });
  T(s, 'ciclo por projeto', { f: M, s: 8, c: G2, x: c.x - 1, y: c.y - 0.1, w: 2, h: 0.2, a: 'center', cs: 1 });
};

S.bdv = (s, ctx) => {
  bg(s, 'light'); chrome(s, ctx);
  crumb(s, 'FRENTE A', 'AMBIÇÃO E CAPACIDADES');
  title(s, 'Uma operação comercial previsível, com o cross-selling como motor.');
  const cols = [['Inteligência de mercado', 'Mercado mapeado', 'Clientes, contas-alvo e espaços de expansão por prática.', 'Antecipação de demanda', 'Sinais e movimentos dos clientes que indicam oportunidade.'],
    ['Disciplina comercial', 'Movimentação no CRM', 'Negociações, propostas e interações em uma base única.', 'Dinâmica estruturada', 'Rotinas, responsabilidades, playbooks e boas práticas.'],
    ['Gestão de performance', 'Funil 100% mapeado', 'Etapas, critérios de passagem e indicadores do lead ao mandato.', 'Pipeline e conversão', 'Evolução e taxas de conversão por prática.'],
    ['Expansão de carteira', 'Relacionamento distribuído', 'Relações e oportunidades distribuídas entre sócios e práticas.', 'Cross-selling', 'Oportunidades entre práticas, com estudos e inteligência de carteira.']];
  const w = CW / 4;
  cols.forEach((c, i) => {
    const x = X0 + i * w;
    if (i === 3) rect(s, x - 0.02, 2.55, w - 0.12, 3.6, TINT);
    line(s, x, 2.55, w - 0.25, 0, INK, 1);
    mono(s, '0' + (i + 1), x + (i === 3 ? 0.15 : 0), 2.75, 0.4, G1, 8, 0.8);
    const px = x + (i === 3 ? 0.15 : 0), pw = w - 0.45;
    T(s, c[0], { f: H, s: 16, b: true, x: px, y: 3.0, w: pw, h: 0.55, ls: 1.0, cs: -0.3 });
    T(s, c[1], { s: 12, b: true, x: px, y: 3.7, w: pw, h: 0.3 });
    T(s, c[2], { s: 11, c: G1, x: px, y: 4.0, w: pw, h: 0.7, ls: 1.15 });
    T(s, c[3], { s: 12, b: true, x: px, y: 4.85, w: pw, h: 0.3 });
    T(s, c[4], { s: 11, c: G1, x: px, y: 5.15, w: pw, h: 0.7, ls: 1.15 });
  });
  line(s, X0, 6.32, CW, 0, INK);
  mono(s, 'RESULTADO ESPERADO', X0, 6.55, 2.2, G1, 7.5, 1.2);
  T(s, 'Uma operação comercial mais previsível, com o cross-selling como motor central de crescimento.', { s: 14, x: 3.08, y: 6.5, w: 9.35, h: 0.3 });
};

S.funil = (s, ctx) => {
  bg(s, 'light'); chrome(s, ctx);
  crumb(s, 'FRENTE A', 'FUNIL E REVOPS');
  title(s, 'Da entrada ao mandato, cada etapa tem dono, critério e registro.');
  const st = [['LEAD', 'Contato e origem'], ['MQL', 'Aderência'], ['SQL', 'Qualificado'], ['REUNIÃO', 'Realizada'], ['PROPOSTA', 'Enviada'], ['NEGOCIAÇÃO', 'Status e prazo'], ['DESFECHO', 'Ganho ou perda']];
  const w = CW / 7;
  mono(s, 'MARKETING E BD', X0, 2.58, 4, G1, 7.5, 1.2);
  mono(s, 'PRÁTICA, COM REGISTRO DO ANALISTA', X0 + 3 * w, 2.58, 5, G1, 7.5, 1.2);
  st.forEach((k, i) => {
    const dark = i >= 3;
    s.addShape(i === 0 ? 'homePlate' : 'chevron', { x: X0 + i * w, y: 2.85, w: w + 0.12, h: 0.95, fill: { color: dark ? INK : 'E4DED8' }, line: { color: OFF, width: 2 } });
    T(s, k[0], { f: M, s: 8.5, b: true, c: dark ? 'FFFFFF' : INK, x: X0 + i * w + 0.25, y: 3.08, w: w - 0.3, h: 0.2, a: 'center', cs: 0.8 });
    T(s, k[1], { s: 10, c: dark ? DG : G1, x: X0 + i * w + 0.25, y: 3.35, w: w - 0.3, h: 0.25, a: 'center' });
  });
  const b = [['Qualificação de entrada', 'Score ABC comercial: aderência, caso e urgência. Define a prioridade do atendimento.'],
    ['Responsabilidades', 'Marketing origina; BD e Analista qualificam e registram; a prática decide.'],
    ['Visibilidade', 'Dono, origem, etapa, datas e desfecho. Conversão e tempo por etapa.']];
  b.forEach((r, i) => {
    const x = X0 + i * (CW / 3);
    line(s, x, 4.2, CW / 3 - 0.35, 0, INK);
    T(s, r[0], { f: H, s: 17, b: true, x, y: 4.4, w: 3.5, h: 0.32, cs: -0.3 });
    T(s, r[1], { s: 12, c: G1, x, y: 4.82, w: 3.45, h: 0.85, ls: 1.18 });
  });
  line(s, X0, 6.12, CW, 0, LINE);
  mono(s, 'ENTREGAS', X0, 6.38, 2, G1, 7.5, 1.2);
  T(s, 'Funil pactuado · regras de passagem · playbook · indicadores do pipeline', { f: H, s: 14, b: true, x: 3.08, y: 6.32, w: 9.3, h: 0.3 });
};

S.analista = (s, ctx) => {
  bg(s, 'light'); chrome(s, ctx);
  s.addImage({ path: A + 'analista.jpg', x: 9.2, y: 0.83, w: 4.13, h: 6.0 });
  crumb(s, 'FRENTE A', 'ANALISTA DE PIPELINE');
  title(s, 'O sócio não abre o CRM, e o CRM não fica vazio.', false, 7.9);
  T(s, 'Um papel interno que opera a pré-venda e libera a hora mais cara da firma. Contratação pela Lefosse; desenho, onboarding e ramp-up com a Velora.',
    { s: 13, c: G1, x: X0, y: 2.45, w: 7.7, h: 0.65, ls: 1.18 });
  const bN = { type: 'none' }, bH = { type: 'solid', pt: 0.75, color: INK }, bL = { type: 'solid', pt: 0.5, color: LINE };
  const hdr = ['ATIVIDADE', 'VELORA', 'LEFOSSE · ANALISTA', 'PRÁTICA'];
  const rows = [['Perfil e playbook', 'Desenha', 'Contrata e valida', 'Contribui'], ['Onboarding e rotina', 'Apoia', 'Opera', 'Valida a passagem'],
    ['Registro e follow-up', 'Orienta e revisa', 'Executa', 'Valida o essencial'], ['Reunião e negociação', 'Orienta', 'Acompanha', 'Decide'], ['Revisão aos 90 dias', 'Avalia', 'Avalia', 'Valida o piloto']];
  const data = [hdr.map(h => ({ text: h, options: { fontFace: M, fontSize: 7.5, color: G1, charSpacing: 1, border: [bN, bN, bH, bN], margin: [0, 0.05, 0.06, 0] } }))];
  rows.forEach(r => data.push(r.map((c, j) => ({ text: c, options: { fontFace: j === 0 ? H : B, bold: j === 0, fontSize: j === 0 ? 12 : 11, color: j === 0 ? INK : G1, border: [bN, bN, bL, bN], margin: [0.05, 0.05, 0.05, 0], valign: 'middle' } }))));
  s.addTable(data, { x: X0, y: 3.3, w: 7.7, colW: [2.3, 1.7, 1.95, 1.75], rowH: [0.3, 0.4, 0.4, 0.4, 0.4, 0.4] });
  mono(s, 'PERFIL', X0, 5.85, 2, G1, 7.5, 1.2);
  T(s, [run('Um tradutor entre BD, RevOps e as práticas. ', { bold: true, color: INK }), run('Concierge, nunca controle.', { color: G1, bold: true })],
    { f: H, s: 16, x: X0, y: 6.1, w: 7.8, h: 0.35, cs: -0.2 });
};

S.carteira = (s, ctx) => {
  bg(s, 'light'); chrome(s, ctx);
  crumb(s, 'FRENTE A', 'GESTÃO DE CARTEIRA');
  chip(s, ctx.exec ? 'COMPLETA' : 'DIAGNÓSTICO 2026', ctx.exec ? '· SLIDE 18' : '· P. 8 E 10');
  title(s, 'Mais Lefosse dentro de quem já escolheu a Lefosse.');
  mono(s, 'MEDIANA DE HORAS POR CLIENTE, POR NÚMERO DE PRÁTICAS CONTRATADAS', X0, 2.55, 7.5, G1, 7.5, 1.1);
  s.addChart('bar', [{ name: 'Horas', labels: ['1 prática', '2', '3', '4', '5', '6'], values: [119, 401, 517, 898, 2532, 3651] }], {
    x: X0 - 0.1, y: 2.8, w: 7.4, h: 3.0, barDir: 'col', barGapWidthPct: 55,
    chartColors: ['B5B1AE', '0B0B0C', 'B5B1AE', 'B5B1AE', 'B5B1AE', 'B5B1AE'],
    showValue: true, dataLabelPosition: 'outEnd', dataLabelColor: '0B0B0C', dataLabelFontFace: '+mn-lt', dataLabelFontSize: 11, dataLabelFontBold: true, dataLabelFormatCode: '[>=1000]#"."000;0',
    catAxisLabelColor: '605E5D', catAxisLabelFontFace: '+mn-lt', catAxisLabelFontSize: 10, catAxisLineShow: true, catAxisLineColor: 'B5B1AE',
    valAxisHidden: true, valGridLine: { style: 'none' }, catGridLine: { style: 'none' }, showLegend: false, valAxisMaxVal: 4200
  });
  T(s, [run('3,4× ', { bold: true, color: INK }), run('da primeira para a segunda prática: de 119 para 401 horas por ano. Hoje, 72,4% dos clientes atendem com uma única prática.', { color: G1 })],
    { s: 12, x: X0, y: 5.95, w: 7.2, h: 0.6, ls: 1.18 });
  rect(s, 8.75, 2.55, 3.68, 4.05, INK);
  mono(s, 'CONCENTRAÇÃO', 9.05, 2.85, 3, LIME, 7.5, 1.2);
  T(s, '68,9%', { f: H, s: 46, b: true, c: 'FFFFFF', x: 9.05, y: 3.1, w: 3.2, h: 0.8, cs: -1.5 });
  T(s, 'das horas concentram-se em 212 clientes.', { f: H, s: 15, b: true, c: 'FFFFFF', x: 9.05, y: 3.95, w: 3.1, h: 0.55, ls: 1.05 });
  T(s, 'Velora e BD segmentam a carteira, os sócios pactuam as hipóteses de expansão e o Analista acompanha cada encaminhamento.',
    { s: 11.5, c: DG, x: 9.05, y: 4.75, w: 3.1, h: 1.4, ls: 1.18 });
};

S.radar = (s, ctx) => {
  bg(s, 'dark'); chrome(s, ctx, true);
  crumb(s, 'FRENTE A', 'RADAR ABM', true);
  title(s, 'Sinais públicos viram hipóteses para os sócios decidirem.', true);
  const mx = 6.3, my = 2.35, mw = 6.13, mh = 3.75;
  rect(s, mx, my, mw, mh, CARD, '3A3A3C');
  mono(s, 'MAQUETE CONCEITUAL  ·  VISÃO DE CONTA', mx + 0.35, my + 0.3, 4.5, LIME, 7.5, 1.2);
  rect(s, mx + mw - 1.45, my + 0.25, 1.1, 0.27, null, LIME, 0.75);
  mono(s, 'EM REVISÃO', mx + mw - 1.35, my + 0.31, 1.0, LIME, 7, 1.0);
  T(s, 'Empresa ilustrativa S.A.', { f: H, s: 22, b: true, c: 'FFFFFF', x: mx + 0.35, y: my + 0.72, w: 5.4, h: 0.4, cs: -0.5 });
  const rows = [['CONTEXTO', 'Setor regulado · cliente de Societário · duas práticas adjacentes'], ['SINAL', 'Nova interpretação fiscal publicada · fonte e data registradas'], ['HIPÓTESE', 'Possível impacto tributário · aguardando avaliação do sócio']];
  rows.forEach((r, i) => {
    const y = my + 1.42 + i * 0.75;
    line(s, mx + 0.35, y, mw - 0.7, 0, '3A3A3C');
    mono(s, r[0], mx + 0.35, y + 0.13, 2, DG, 7, 1.0);
    T(s, r[1], { s: 12.5, c: 'FFFFFF', x: mx + 0.35, y: y + 0.36, w: mw - 0.7, h: 0.3 });
  });
  const ann = [['Visão de contas', 'Carteira priorizada com contexto de empresa, setor e práticas.'], ['Sinais rastreáveis', 'Eventos relevantes com fonte, data e evidência.'], ['Hipóteses revisáveis', 'Possíveis implicações jurídicas para avaliação dos especialistas.']];
  ann.forEach((a, i) => {
    const y = my + 1.42 + i * 0.75;
    T(s, a[0], { f: H, s: 15, b: true, c: 'FFFFFF', x: X0, y: y + 0.02, w: 4.6, h: 0.3, cs: -0.2 });
    T(s, a[1], { s: 11, c: DG, x: X0, y: y + 0.32, w: 4.5, h: 0.35 });
    line(s, 5.65, y + 0.48, 0.65, 0, '59595A', 0.75);
  });
  mono(s, 'O QUE A PRÁTICA RECEBE', X0, my + 1.05, 4, LIME, 7.5, 1.2);
  T(s, 'Nenhuma abordagem automática. A prática valida e decide.', { s: 12, c: DG, italic: true, x: X0, y: 6.45, w: 8, h: 0.3 });
};

S.poc = (s, ctx) => {
  bg(s, 'light'); chrome(s, ctx);
  crumb(s, 'FRENTE A', 'PROVA DE CONCEITO');
  title(s, 'Três práticas, sócios patrocinadores e uma decisão no mês 4.');
  const g = [['Configurar', 'Práticas, sócios patrocinadores, teses, contas e fontes permitidas.', 'Mapa de teses e critérios'],
    ['Experimentar', 'Amostras de dossiês e hipóteses submetidas à revisão dos especialistas.', 'Dossiês avaliáveis'],
    ['Avaliar', 'Utilidade, verificabilidade, antecedência e esforço. Expansão decidida em conjunto.', 'Relatório e decisão']];
  g.forEach((r, i) => {
    const x = X0 + i * 3.85;
    T(s, '0' + (i + 1), { f: H, s: 52, b: true, c: G3, x, y: 2.45, w: 1.5, h: 0.85, cs: -2.2 });
    if (i < 2) { line(s, x + 1.45, 2.9, 2.1, 0, G3, 0.75); T(s, '→', { s: 12, c: G2, x: x + 3.42, y: 2.79, w: 0.3, h: 0.22 }); }
    T(s, r[0], { f: H, s: 19, b: true, x, y: 3.35, w: 3.5, h: 0.35, cs: -0.4 });
    T(s, r[1], { s: 12, c: G1, x, y: 3.78, w: 3.4, h: 0.85, ls: 1.18 });
    mono(s, '→ ' + r[2].toUpperCase(), x, 4.72, 3.5, INK, 7.5, 1.0);
  });
  mono(s, 'PRÁTICAS CANDIDATAS  ·  ESCOLHER 3 DE 5', X0, 5.35, 5, G1, 7.5, 1.2);
  let px = X0;
  ['Tributário', 'M&A e Societário', 'Mercado de Capitais', 'Energia e Infraestrutura', 'Trabalhista'].forEach(p => {
    const w = 0.3 + p.length * 0.07;
    s.addShape('roundRect', { x: px, y: 5.65, w, h: 0.38, rectRadius: 0.19, fill: { type: 'none' }, line: { color: INK, width: 0.75 } });
    T(s, p, { s: 10.5, b: true, x: px, y: 5.73, w, h: 0.24, a: 'center' });
    px += w + 0.1;
  });
  rect(s, 9.15, 5.35, 3.28, 1.2, INK);
  T(s, '10 horas por mês dentro das 50.', { f: H, s: 12.5, b: true, c: 'FFFFFF', x: 9.4, y: 5.52, w: 2.95, h: 0.3 });
  T(s, 'Sem custo de tecnologia durante a POC. A continuidade é uma decisão à parte.', { s: 11, c: DG, x: 9.4, y: 5.85, w: 2.9, h: 0.55, ls: 1.15 });
};

S.growth = (s, ctx) => {
  bg(s, 'light'); chrome(s, ctx);
  crumb(s, 'FRENTE B', 'GROWTH COMO SISTEMA');
  title(s, 'Quatro capacidades de growth, operando em ciclos contínuos de teste.');
  s.addImage({ path: A + 'growth.jpg', x: X0, y: 2.55, w: 3.6, h: 3.4 });
  const r = [['Descoberta', 'SEO, busca com IA, Radar e redes levando ao site.', '1,3%', 'CTR orgânico hoje'],
    ['Conversão', 'Experimentos em páginas de sócios, artigos e newsletter.', '4,2%', 'conversão da newsletter hoje'],
    ['Relacionamento', 'Lead scoring, NPS e automações na jornada.', '20 mil', 'assinantes no LinkedIn fora do CRM'],
    ['Mensuração', 'Data layer e painel de contribuição por canal.', '41%', 'dos acessos sem origem hoje']];
  r.forEach((k, i) => {
    const y = 2.55 + i * 0.85;
    line(s, 4.95, y, 7.48, 0, i === 0 ? INK : LINE);
    mono(s, '0' + (i + 1), 4.95, y + 0.24, 0.4, G1, 8, 0.8);
    T(s, k[0], { f: H, s: 16, b: true, x: 5.4, y: y + 0.15, w: 3, h: 0.3, cs: -0.2 });
    T(s, k[1], { s: 11, c: G1, x: 5.4, y: y + 0.46, w: 4.4, h: 0.3 });
    T(s, k[2], { f: H, s: 22, b: true, x: 9.9, y: y + 0.1, w: 2.53, h: 0.4, a: 'right', cs: -0.6 });
    T(s, k[3], { s: 9.5, c: G1, x: 9.6, y: y + 0.5, w: 2.83, h: 0.25, a: 'right' });
  });
  rect(s, X0, 6.12, CW, 0.58, INK);
  mono(s, 'MÉTODO RHOI', X0 + 0.3, 6.32, 2, LIME, 7.5, 1.2);
  T(s, [run('Revisar  →  formular hipótese  →  operacionalizar  →  inspecionar', { bold: true, color: 'FFFFFF' }), run('     um ciclo a cada duas ou três semanas', { color: DG })],
    { s: 12, x: 2.75, y: 6.28, w: 9.5, h: 0.28 });
};

S.descoberta = (s, ctx) => {
  bg(s, 'dark'); chrome(s, ctx, true);
  crumb(s, 'FRENTE B', 'DESCOBERTA', true);
  chip(s, ctx.exec ? 'COMPLETA' : 'DIAGNÓSTICO 2026', ctx.exec ? '· SLIDE 23' : '· P. 43 A 60', true);
  title(s, 'A visibilidade que a Lefosse já tem passa a gerar visitas e contatos.', true);
  rect(s, X0, 2.6, 5.0, 1.75, '141415', '3A3A3C');
  mono(s, 'HOJE · MÍDIA EQUIVALENTE POR ANO', X0 + 0.3, 2.85, 4.5, DG, 7.5, 1.1);
  T(s, 'R$ 527 mil', { f: H, s: 40, b: true, c: 'FFFFFF', x: X0 + 0.3, y: 3.12, w: 4.5, h: 0.75, cs: -1.2 });
  T(s, 'o que a firma pagaria em mídia pela mesma presença.', { s: 11.5, c: DG, x: X0 + 0.3, y: 3.88, w: 4.5, h: 0.3 });
  T(s, '→', { s: 26, c: LIME, x: 6.18, y: 3.15, w: 0.6, h: 0.5, a: 'center' });
  rect(s, 6.95, 2.6, 5.48, 1.75, '141415', LIME, 1);
  mono(s, 'DIREÇÃO 2027 · POTENCIAL POR ANO', 7.25, 2.85, 4.5, LIME, 7.5, 1.1);
  T(s, 'R$ 1,0 milhão', { f: H, s: 40, b: true, c: LIME, x: 7.25, y: 3.12, w: 5, h: 0.75, cs: -1.2 });
  T(s, 'convertendo a demanda que já existe, sem comprar cliques.', { s: 11.5, c: DG, x: 7.25, y: 3.88, w: 5, h: 0.3 });
  const w = [['Radar Lefosse', 'Títulos orientados a impacto e arquitetura de temas.', '1,1 milhão de impressões no trimestre'],
    ['Sócios na vitrine', 'Páginas de sócio prontas para quem busca pelo nome.', '25.894 buscas por uma única sócia'],
    ['Busca com IA', 'FAQ, schema, conteúdo em inglês e prêmios legíveis por máquina.', '14,6% das impressões já em respostas de IA']];
  w.forEach((k, i) => {
    const x = X0 + i * (CW / 3);
    line(s, x, 4.8, CW / 3 - 0.35, 0, DL);
    T(s, k[0], { f: H, s: 16, b: true, c: 'FFFFFF', x, y: 4.98, w: 3.5, h: 0.3, cs: -0.2 });
    T(s, k[1], { s: 11.5, c: DG, x, y: 5.32, w: 3.45, h: 0.55, ls: 1.15 });
    mono(s, k[2].toUpperCase(), x, 6.05, 3.6, LIME, 7, 0.6);
  });
};

S.conversao = (s, ctx) => {
  bg(s, 'light'); chrome(s, ctx);
  crumb(s, 'FRENTE B', 'CONVERSÃO E RELACIONAMENTO');
  title(s, 'Cada visita qualificada vira contato, e cada contato chega ao Analista na hora certa.');
  const n = [['Visita', 'Experimentos de conversão', 'Newsletter com 3 campos em vez de 9, convite ao fim dos artigos, links e QR codes nos canais.'],
    ['Contato', 'Canal centralizado', 'Contato do sócio centralizado pelo marketing e resposta automática por assunto.'],
    ['Sinal de interesse', 'Lead scoring e NPS', 'Sinais pontuados por conta; acima do limite, alerta ao Analista. NPS piloto em uma prática.'],
    ['Analista', 'Entrada no funil', 'A oportunidade qualificada segue pela Frente A, com dono, critério e registro.']];
  const y = 3.25, w = CW / 4;
  mono(s, 'FRENTE B', X0, 2.62, 2, G1, 7.5, 1.2);
  line(s, X0, 2.85, 3 * w - 0.4, 0, G3);
  mono(s, 'FRENTE A', X0 + 3 * w, 2.62, 2, G1, 7.5, 1.2);
  line(s, X0 + 3 * w, 2.85, w - 0.2, 0, G3);
  line(s, X0 + 0.12, y + 0.12, 3 * w, 0, INK, 1);
  n.forEach((k, i) => {
    const x = X0 + i * w, last = i === 3;
    s.addShape('ellipse', { x, y, w: 0.24, h: 0.24, fill: { color: last ? LIME : (i === 0 ? INK : OFF) }, line: { color: INK, width: 1 } });
    T(s, k[0], { f: H, s: 20, b: true, x, y: y + 0.45, w: w - 0.3, h: 0.4, cs: -0.5 });
    mono(s, k[1].toUpperCase(), x, y + 0.98, w - 0.3, INK, 7.5, 1.0);
    T(s, k[2], { s: 11.5, c: G1, x, y: y + 1.28, w: w - 0.4, h: 1.2, ls: 1.18 });
  });
  line(s, X0, 6.12, CW, 0, LINE);
  T(s, [run('Hipótese a testar: ', { bold: true, color: INK }), run('a newsletter com menos campos passa de 4,2% para até 9,9% de conversão.', { color: G1 })],
    { s: 12.5, x: X0, y: 6.3, w: CW, h: 0.3 });
};

S.mensuracao = (s, ctx) => {
  bg(s, 'light'); chrome(s, ctx);
  crumb(s, 'FRENTE B', 'MENSURAÇÃO');
  if (ctx.exec) chip(s, 'COMPLETA', '· SLIDE 25');
  title(s, 'Um painel mensal mostra à diretoria a contribuição de cada canal.', false, 11);
  T(s, 'Junto com o funil da Frente A, o painel liga canal, oportunidade e mandato.', { f: H, s: 18, b: true, x: X0, y: 2.65, w: 4.6, h: 1.0, ls: 1.08, cs: -0.3 });
  mono(s, 'O TRABALHO', X0, 3.95, 3, G1, 7.5, 1.2);
  ['Auditoria de coleta', 'Origem e parâmetros', 'Taxonomia de eventos', 'Estrutura de tags', 'Integração com o CRM'].forEach((t, i) => {
    T(s, t, { s: 12, x: X0, y: 4.22 + i * 0.3, w: 4.4, h: 0.26 });
  });
  T(s, 'É a ferramenta com que o marketing apresenta a sua contribuição ao comitê.', { f: H, s: 13, b: true, hl: LIME, x: X0, y: 5.95, w: 4.6, h: 0.6, ls: 1.25 });
  const px = 6.15, py = 2.6, pw = 6.28, ph = 4.0;
  rect(s, px, py, pw, ph, INK);
  mono(s, 'CONTRIBUIÇÃO POR CANAL  ·  ILUSTRATIVO', px + 0.35, py + 0.3, 5, LIME, 7.5, 1.1);
  mono(s, 'OPORTUNIDADES', px + 2.55, py + 0.72, 1.6, DG, 6.5, 0.8);
  mono(s, 'MANDATOS', px + 4.45, py + 0.72, 1.4, DG, 6.5, 0.8);
  const ch = [['Busca e site', 0.85, 0.55], ['Radar Lefosse', 0.7, 0.35], ['Eventos', 0.6, 0.45], ['Internacional', 0.45, 0.3], ['Indicação', 0.95, 0.75]];
  ch.forEach((c, i) => {
    const y = py + 1.05 + i * 0.52;
    line(s, px + 0.35, y - 0.06, pw - 0.7, 0, '2A2A2C');
    T(s, c[0], { s: 11.5, c: 'FFFFFF', x: px + 0.35, y: y + 0.06, w: 2.1, h: 0.26 });
    rect(s, px + 2.55, y + 0.1, 1.7 * c[1], 0.2, '6E6C6B');
    rect(s, px + 4.45, y + 0.1, 1.5 * c[2], 0.2, i === 4 ? LIME : 'CFCBC7');
  });
  T(s, 'Valores ilustrativos. Os dados reais entram a partir do baseline.', { s: 10, c: DG, italic: true, x: px + 0.35, y: py + ph - 0.45, w: 5.5, h: 0.25 });
};

S.portfolio = (s, ctx) => {
  bg(s, 'light'); chrome(s, ctx);
  crumb(s, 'FRENTE C', 'PORTFÓLIO');
  chip(s, ctx.exec ? 'COMPLETA' : 'DIAGNÓSTICO 2026', ctx.exec ? '· SLIDE 27' : '· P. 83 A 85');
  title(s, 'Os oito projetos do diagnóstico, organizados em três ondas.');
  const waves = [['ONDA 1', 'Fundação', 'com compromisso e data', [['P01', 'Analista de Pipeline', 'A'], ['P02', 'Data layer e tagueamento', 'B'], ['P05', 'SEO e busca com IA', 'B']]],
    ['ONDA 2', 'Pilotos', 'em uma prática, com gate de aceite', [['P03', 'Lead score via IA', 'A'], ['P07', 'Lead via WhatsApp', 'A'], ['P06', 'NPS', 'B'], ['P08', 'Lead scoring', 'B']]],
    ['ONDA 3', 'Expansão', 'do que for aprovado', [['P04', 'Enriquecimento via IA', 'A·B'], ['', 'Escala dos pilotos aprovados', '']]]];
  const w = CW / 3;
  waves.forEach((wv, i) => {
    const x = X0 + i * w, pw = w - 0.35;
    if (i === 0) rect(s, x - 0.15, 2.5, pw + 0.3, 3.85, TINT);
    mono(s, wv[0], x, 2.68, 2, G1, 7.5, 1.2);
    T(s, wv[1], { f: H, s: 26, b: true, x, y: 2.9, w: pw, h: 0.5, cs: -0.8 });
    T(s, wv[2], { s: 11, c: G1, italic: true, x, y: 3.42, w: pw, h: 0.25 });
    wv[3].forEach((p, j) => {
      const y = 3.9 + j * 0.58;
      line(s, x, y, pw, 0, i === 0 ? G3 : LINE);
      if (p[0]) { rect(s, x, y + 0.14, 0.5, 0.28, INK); T(s, p[0], { f: M, s: 8, b: true, c: 'FFFFFF', x, y: y + 0.19, w: 0.5, h: 0.18, a: 'center' }); }
      T(s, p[1], { s: 12.5, b: true, x: x + (p[0] ? 0.65 : 0), y: y + 0.15, w: pw - 1.2, h: 0.28 });
      if (p[2]) mono(s, p[2], x + pw - 0.5, y + 0.2, 0.5, G1, 7.5, 0.8);
    });
  });
  line(s, X0, 6.55, CW, 0, INK);
  T(s, [run('Em paralelo: ', { bold: true, color: INK }), run('experimentos de conversão e otimizações de canais rodam dentro de Growth, sem virar projeto formal.', { color: G1 })],
    { s: 12.5, x: X0, y: 6.68, w: CW, h: 0.28 });
};

S.cronograma = (s, ctx) => {
  bg(s, 'light'); chrome(s, ctx);
  crumb(s, '06', 'CRONOGRAMA');
  title(s, 'Doze meses, com uma decisão da diretoria a cada trimestre.');
  const mo = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];
  const gx = 4.2, gw = XR - gx, cw = gw / 12;
  mo.forEach((m, i) => mono(s, m, gx + i * cw, 2.5, cw, G1, 7.5, 0.8));
  s.addText('', { x: 0, y: 0, w: 0.01, h: 0.01 });
  const rows = [['A · Funil e Analista', 'P01', [[0, 2, 'Desenho', 1], [2, 5, 'Piloto', 0], [5, 12, 'Adoção e evolução', 0]]],
    ['A · Radar ABM', 'POC', [[0, 3, 'POC', 1], [3, 4, 'Gate', 2], [4, 12, 'Continuidade, se aprovada', 0]]],
    ['B · Descoberta e conversão', 'P05', [[0, 2, 'Baseline', 1], [2, 12, 'Experimentos contínuos', 0]]],
    ['B · Relacionamento e dados', 'P02 P06 P08', [[0, 3, 'Desenho', 1], [3, 6, 'Pilotos', 0], [6, 12, 'Evolução', 0]]],
    ['C · Portfólio', 'P01 a P08', [[0, 3, 'Fundação', 1], [3, 6, 'Pilotos', 0], [6, 12, 'Expansão', 0]]]];
  rows.forEach((r, i) => {
    const y = 2.85 + i * 0.66;
    line(s, X0, y + 0.6, CW, 0, LINE);
    T(s, r[0], { f: H, s: 14, b: true, x: X0, y: y + 0.08, w: 3.1, h: 0.28, cs: -0.2 });
    mono(s, r[1], X0, y + 0.37, 3, G1, 7, 0.8);
    r[2].forEach(b => {
      const fill = b[3] === 1 ? INK : b[3] === 2 ? LIME : 'E4DED8';
      rect(s, gx + b[0] * cw + 0.03, y + 0.1, (b[1] - b[0]) * cw - 0.06, 0.4, fill);
      T(s, b[2], { s: 10, b: true, c: b[3] === 1 ? 'FFFFFF' : INK, x: gx + b[0] * cw + 0.03, y: y + 0.19, w: (b[1] - b[0]) * cw - 0.06, h: 0.22, a: 'center' });
    });
  });
  const gy = 2.85 + 5 * 0.66 + 0.15;
  mono(s, 'DECISÕES DA DIRETORIA', X0, gy + 0.1, 3, G1, 7.5, 1.2);
  [3, 6, 9, 12].forEach((m, i) => {
    const x = gx + m * cw - cw * 0.85;
    rect(s, x, gy, cw * 0.8, 0.38, LIME);
    T(s, 'Q' + (i + 1), { f: H, s: 12, b: true, x, y: gy + 0.08, w: cw * 0.8, h: 0.22, a: 'center' });
  });
  T(s, 'Sequência indicativa a partir do kickoff em janeiro de 2027.', { s: 10, c: G1, italic: true, x: X0, y: 6.6, w: 8, h: 0.22 });
};

S.equipe = (s, ctx) => {
  bg(s, 'light'); chrome(s, ctx);
  crumb(s, '06', 'EQUIPE E GOVERNANÇA');
  title(s, 'Um trabalho conjunto, com responsabilidades claras dos dois lados.');
  const cols = [['VELORA', 'Estratégia e execução', [['Bernardo Costa', 'Estratégia, inteligência de mercado e coordenação.'], ['Everton Henke', 'Growth, dados e experimentação.'], ['Leonardo Wartha', 'RevOps e ramp-up do Analista.'], ['Stephanie [sobrenome]', 'Gestão do projeto.']]],
    ['LEFOSSE', 'Patrocínio e decisão', [['Camila [sobrenome]', 'Patrocínio da diretoria.'], ['Daniela [sobrenome]', 'Coordenação de Marketing.'], ['[Nome] · Gerência Comercial', 'Funil, Analista e práticas.'], ['Dados e TI', 'Arquitetura e implantação técnica.']]],
    ['GOVERNANÇA', 'Ritos de acompanhamento', [['Semanal · 45 minutos', 'Prioridades, horas do mês e decisões.'], ['Até 4h · primeira resposta', 'Em horário útil.'], ['Mensal · diretoria', 'Resultados, painel e achados.'], ['Trimestral · revisão de rota', 'Estratégia, metas e próximo ciclo.']]]];
  const w = CW / 3;
  cols.forEach((c, i) => {
    const x = X0 + i * w, pw = w - 0.45;
    if (i > 0) line(s, x - 0.22, 2.55, 0, 4.1, G3);
    mono(s, c[0], x, 2.55, 3, G1, 7.5, 1.2);
    T(s, c[1], { f: H, s: 17, b: true, x, y: 2.78, w: pw, h: 0.32, cs: -0.3 });
    line(s, x, 3.2, pw, 0, INK);
    c[2].forEach((p, j) => {
      const y = 3.32 + j * 0.82;
      T(s, p[0], { f: H, s: 14, b: true, x, y, w: pw, h: 0.28, cs: -0.2 });
      T(s, p[1], { s: 11, c: G1, x, y: y + 0.3, w: pw, h: 0.42 });
      if (j < 3) line(s, x, y + 0.74, pw, 0, LINE);
    });
  });
};

S.perguntas = (s, ctx) => {
  bg(s, 'light'); chrome(s, ctx);
  crumb(s, ctx.exec ? '03' : '07', 'DEZEMBRO DE 2027');
  if (ctx.exec) chip(s, 'COMPLETA', '· SLIDE 32');
  title(s, 'Em dezembro de 2027, as cinco perguntas da diretoria têm resposta com dados.');
  mono(s, 'PERGUNTA', 1.65, 2.55, 3, G1, 7.5, 1.2);
  mono(s, 'COMO SERÁ RESPONDIDA', 5.75, 2.55, 4, G1, 7.5, 1.2);
  mono(s, 'PROJETOS', 10.6, 2.55, 2, G1, 7.5, 1.2);
  const r = [['Marketing como ativo de negócios', 'Oportunidades e mandatos com origem em marketing, registrados no CRM.', 'P01 · P06'],
    ['O retorno de cada canal', 'Painel mensal de contribuição por canal, apresentado à diretoria.', 'P02 · P08'],
    ['100% do funil mapeado', '90% das propostas no CRM e conversão medida em cada etapa.', 'P01 · P03 · P07'],
    ['Canais que geram oportunidades', 'Cliques, acessos identificáveis e contatos por canal, contra o baseline.', 'P05 · CRO'],
    ['Uma cultura de growth', 'Ciclos de teste realizados e decisões registradas a cada mês.', 'Frente B']];
  r.forEach((k, i) => {
    const y = 2.82 + i * 0.74;
    line(s, X0, y, CW, 0, i === 0 ? INK : LINE);
    T(s, '0' + (i + 1), { f: H, s: 24, b: true, c: G3, x: X0, y: y + 0.14, w: 0.6, h: 0.45, cs: -0.8 });
    T(s, k[0], { f: H, s: 15, b: true, x: 1.65, y: y + 0.2, w: 3.9, h: 0.3, cs: -0.2 });
    T(s, k[1], { s: 11.5, c: G1, x: 5.75, y: y + 0.14, w: 4.6, h: 0.5, ls: 1.12 });
    mono(s, k[2], 10.6, y + 0.24, 1.9, INK, 8, 0.8);
  });
  line(s, X0, 2.82 + 5 * 0.74, CW, 0, LINE);
};

S.conta = (s, ctx) => {
  bg(s, 'grad'); chrome(s, ctx, true);
  crumb(s, ctx.exec ? '03' : '07', 'A CONTA', true);
  chip(s, ctx.exec ? 'COMPLETA' : 'APÊNDICE', ctx.exec ? '· SLIDE 33 E APÊNDICE A3' : 'A3 · A CONTA EM DETALHE', true);
  title(s, '[N] clientes que passam a uma segunda prática pagam o ano.', true, 7.6);
  mono(s, 'PONTO DE EQUILÍBRIO', X0, 2.6, 3, DG, 7.5, 1.2);
  T(s, '[N] clientes × uma segunda prática', { f: H, s: 26, b: true, c: INK, hl: LIME, x: X0, y: 2.9, w: 7.2, h: 0.5, cs: -0.8 });
  T(s, 'Em mediana, um cliente passa de 119 para 401 horas por ano quando contrata uma segunda prática: são 282 horas a mais. Com a hora média da Lefosse, cada passagem acrescenta [R$ X] por ano. Hoje, 1.123 clientes atendem com uma única prática.',
    { s: 13, c: 'E4E1DE', x: X0, y: 3.65, w: 6.7, h: 1.3, ls: 1.22 });
  const bx = 8.9, base = 5.25, sc = 2.55 / 401;
  [[119, '1 PRÁTICA', '59595A'], [401, '2 PRÁTICAS', LIME]].forEach((b, i) => {
    const h = b[0] * sc, x = bx + i * 1.75;
    rect(s, x, base - h, 1.2, h, b[2]);
    T(s, b[0] + 'h', { f: H, s: 22, b: true, c: 'FFFFFF', x, y: base - h - 0.45, w: 1.2, h: 0.4, a: 'center' });
    s.addText(b[1], { isTextBox: true, margin: 0, x: x - 0.2, y: base + 0.1, w: 1.6, h: 0.2, fontFace: M, fontSize: 7.5, color: DG, align: 'center', charSpacing: 0.8 });
  });
  T(s, '+282h', { f: H, s: 14, b: true, c: LIME, x: 11.95, y: 2.55, w: 0.9, h: 0.3 });
  line(s, X0, 5.75, CW, 0, '3A3A3C');
  const k = [['3,4×', 'horas com a segunda prática'], ['1.123', 'clientes com uma única prática'], ['R$ 1,0 mi', 'potencial anual do Google'], ['R$ 384 mil', 'investimento em 12 meses']];
  k.forEach((v, i) => {
    const x = X0 + i * (CW / 4);
    T(s, v[0], { f: H, s: 24, b: true, c: i === 3 ? 'FFFFFF' : LIME, x, y: 5.9, w: 2.7, h: 0.45, cs: -0.6 });
    T(s, v[1], { s: 11, c: DG, x, y: 6.38, w: 2.6, h: 0.3 });
  });
};

S.investimento = (s, ctx) => {
  bg(s, 'light'); chrome(s, ctx);
  crumb(s, ctx.exec ? '03' : '07', 'INVESTIMENTO');
  if (!ctx.exec) chip(s, 'APÊNDICE', 'A1 E A2 · CONDIÇÕES E PROGRAMA');
  title(s, 'O mesmo investimento de 2026, agora aplicado à execução.');
  T(s, 'R$ 32 mil', { f: H, s: 66, b: true, c: INK, hl: LIME, x: X0, y: 2.55, w: 6, h: 1.1, cs: -2.5 });
  T(s, 'por mês  ·  R$ 384 mil em 12 meses', { f: H, s: 17, b: true, x: X0, y: 3.8, w: 6, h: 0.35 });
  line(s, 7.6, 2.62, 4.83, 0, INK);
  T(s, '50h', { f: H, s: 48, b: true, x: 7.6, y: 2.72, w: 3, h: 0.85, cs: -1.6 });
  T(s, 'por mês, 600 no ano. Reuniões, governança e POC incluídas.', { s: 12.5, c: G1, x: 7.6, y: 3.6, w: 4.6, h: 0.55, ls: 1.15 });
  const rows = [['2026', 'Discovery e diagnóstico', 'Inteligência sobre como a Lefosse gera negócios.', G1], ['2027', 'Execução em três frentes', 'Comercial e inteligência, Growth e marketing digital, Projetos estruturantes e POC do Radar ABM.', INK]];
  mono(s, 'MESMO VALOR MENSAL, ESCOPO AMPLIADO', X0, 4.62, 5, G1, 7.5, 1.2);
  rows.forEach((r, i) => {
    const y = 4.92 + i * 0.72;
    line(s, X0, y, CW, 0, i === 0 ? INK : LINE);
    T(s, r[0], { f: H, s: 22, b: true, c: i === 0 ? G3 : INK, x: X0, y: y + 0.13, w: 1.1, h: 0.42, cs: -0.6 });
    T(s, r[1], { f: H, s: 14, b: true, c: r[3], x: 2.3, y: y + 0.2, w: 3.2, h: 0.3 });
    T(s, r[2], { s: 11.5, c: G1, x: 5.6, y: y + 0.14, w: 6.8, h: 0.5, ls: 1.12 });
  });
  line(s, X0, 6.36, CW, 0, LINE);
  T(s, 'A contratação do Analista, a execução técnica externa e a continuidade do Radar após a POC são decisões à parte.', { s: 10.5, c: G1, italic: true, x: X0, y: 6.5, w: CW, h: 0.25 });
};

S.fechamento = (s, ctx) => {
  bg(s, 'dark');
  s.addImage({ path: A + 'closing.jpg', x: 7.43, y: 0, w: 5.9, h: 7.5 });
  chrome(s, ctx, true);
  rect(s, X0, 1.0, 2.75, 0.26, LIME);
  mono(s, 'VELORA · GROWTH & BEYOND', X0 + 0.1, 1.06, 2.7, INK, 7.5, 1.2);
  T(s, [run('Nossa ambição: ', { color: '8E8C8B' }), run('fazer da Lefosse a referência da advocacia full service em inteligência de mercado, gestão comercial e contribuição do marketing.', { color: 'FFFFFF' })],
    { f: H, s: 28, b: true, x: X0, y: 1.6, w: 6.6, h: 2.55, ls: 1.0, cs: -0.8 });
  mono(s, 'PARA COMEÇAR EM JANEIRO', X0, 4.5, 4, LIME, 7.5, 1.2);
  const st = [['01', 'Devolutiva', 'Daniela e [gerente comercial] alinham escopo e prioridades.'], ['02', 'Diretoria', 'Apresentação à Camila e ao comitê de sócios.'], ['03', 'Kickoff', 'Formalização e início do ciclo 2027, com baseline.']];
  st.forEach((k, i) => {
    const y = 4.8 + i * 0.6;
    line(s, X0, y, 6.2, 0, DL);
    mono(s, k[0], X0, y + 0.2, 0.4, DG, 8, 0.8);
    T(s, k[1], { f: H, s: 14, b: true, c: 'FFFFFF', x: X0 + 0.5, y: y + 0.15, w: 1.6, h: 0.28 });
    T(s, k[2], { s: 11.5, c: DG, x: X0 + 2.15, y: y + 0.17, w: 4.1, h: 0.3 });
  });
};

// ---------- appendix ----------
const ACH = ['Premissas e condições', 'O programa completo', 'A conta em detalhe', 'Radar ABM: caso e conformidade', 'Como um projeto anda', 'Os primeiros 90 dias', 'Metas de Growth'];
S.apdiv = (s, ctx) => {
  bg(s, 'dark');
  s.addImage({ path: A + 'apendice.jpg', x: 8.33, y: 0, w: 5.0, h: 7.5 });
  chrome(s, ctx, true);
  T(s, [run('APÊNDICE', { color: 'FFFFFF' }), run('  /  DETALHES PARA CONSULTA', { color: DG })], { f: M, s: 8.5, x: X0, y: 1.03, w: 6, h: 0.2, cs: 1.4 });
  line(s, 0.72, 1.12, 0.18, 0, 'FFFFFF');
  T(s, 'A', { f: H, s: 150, b: true, c: 'FFFFFF', x: X0 - 0.08, y: 1.35, w: 3, h: 2.3, cs: -6, ls: 0.85 });
  T(s, 'Apêndice', { f: H, s: 46, b: true, c: 'FFFFFF', x: X0, y: 3.85, w: 6, h: 0.9, cs: -1.4 });
  ACH.forEach((n, i) => {
    const y = 4.9 + i * 0.27;
    T(s, [run('A' + (i + 1) + '   ', { fontFace: M, fontSize: 8, color: LIME }), run(n, { color: DG })], { s: 11.5, x: X0, y, w: 6, h: 0.24 });
  });
};

function apHead(s, ctx, code, crumbTxt, ttl) {
  bg(s, 'light'); chrome(s, ctx);
  crumb(s, code, crumbTxt);
  title(s, ttl);
}
function simpleTable(s, hdr, rows, opts) {
  const bN = { type: 'none' }, bH = { type: 'solid', pt: 0.75, color: INK }, bL = { type: 'solid', pt: 0.5, color: LINE };
  const data = [hdr.map(h => ({ text: h, options: { fontFace: M, fontSize: 7.5, color: G1, charSpacing: 1, border: [bN, bN, bH, bN], margin: [0, 0.08, 0.07, 0], valign: 'bottom' } }))];
  rows.forEach(r => data.push(r.map((c, j) => ({ text: c, options: { fontFace: j === 0 ? H : B, bold: j === 0, fontSize: j === 0 ? 12 : 11, color: j === 0 ? INK : G1, border: [bN, bN, bL, bN], margin: [0.07, 0.1, 0.07, 0], valign: 'middle' } }))));
  s.addTable(data, Object.assign({ x: X0, y: 2.55, w: CW }, opts));
}
S.a1 = (s, ctx) => {
  apHead(s, ctx, 'A1', 'PREMISSAS E CONDIÇÕES', 'Condições combinadas antes do início, com um ponto de decisão no mês 4.');
  simpleTable(s, ['TEMA', 'CONDIÇÃO'], [
    ['Metas', 'Propostas e condicionadas a kickoff, baseline, elegibilidade dos registros e adoção pelas equipes. Não são garantia de receita.'],
    ['Horas', '50 horas por mês, 600 no ano. 15 horas mensais protegidas para projetos; 10 horas mensais para a POC enquanto ela durar.'],
    ['Projetos', 'Capacidade consultiva de 180 horas por ano. Oito projetos mapeados e priorizados, sem compromisso de conclusão integral de todos.'],
    ['Execução técnica', 'Alterações em sistemas, site e integrações são executadas por TI ou fornecedor e aprovadas à parte pela Lefosse.'],
    ['POC do Radar ABM', 'Sem custo de tecnologia durante a POC. Continuidade decidida no mês 4, com custo e business case próprios.'],
    ['Atendimento', 'Primeira resposta em até 4 horas em horário útil. Não é prazo de resolução.'],
    ['Comerciais', 'Pagamento [condição] · aviso prévio [condição] · proposta válida por [30 dias].']],
    { colW: [2.6, 8.83], rowH: [0.32, 0.5, 0.5, 0.5, 0.5, 0.5, 0.42, 0.42] });
};
S.a2 = (s, ctx) => {
  apHead(s, ctx, 'A2', 'O PROGRAMA COMPLETO', 'O fee da Velora e as decisões que a Lefosse toma à parte.');
  simpleTable(s, ['COMPONENTE', 'RESPONSÁVEL', 'CUSTO', 'QUANDO SE DECIDE'], [
    ['Equipe Velora', 'Velora', 'R$ 32 mil por mês', 'Nesta proposta'],
    ['Analista de Pipeline', 'Contratação Lefosse', '[faixa salarial]', 'Até o mês 2, com perfil desenhado pela Velora'],
    ['Execução técnica (data layer, site, integrações)', 'TI ou fornecedor', 'Por projeto', 'Na especificação de cada projeto'],
    ['Radar ABM após a POC', 'Velora e Lefosse', 'A definir', 'Gate do mês 4'],
    ['Mídia paga', 'Lefosse', 'Não prevista', 'Se algum teste pedir']],
    { colW: [3.6, 2.4, 2.1, 3.33], rowH: [0.32, 0.52, 0.52, 0.52, 0.52, 0.52] });
  line(s, X0, 6.0, CW, 0, INK);
  T(s, [run('Referência: ', { bold: true, color: INK }), run('montar internamente uma equipe com growth, dados, RevOps e gestão de projetos custaria [R$ X] por mês.', { color: G1 })],
    { s: 12.5, x: X0, y: 6.18, w: CW, h: 0.3 });
};
S.a3 = (s, ctx) => {
  apHead(s, ctx, 'A3', 'A CONTA EM DETALHE', 'Quantos clientes com uma segunda prática pagam R$ 384 mil, conforme a hora média.');
  const rates = [800, 1000, 1200, 1500, 2000];
  simpleTable(s, ['HORA MÉDIA', 'RECEITA ADICIONAL POR CLIENTE / ANO', 'CLIENTES PARA PAGAR O ANO'], rates.map(r => {
    const add = 282 * r, n = 384000 / add;
    return ['R$ ' + r.toLocaleString('pt-BR'), 'R$ ' + Math.round(add / 1000).toLocaleString('pt-BR') + ' mil', n.toFixed(1).replace('.', ',')];
  }), { w: 8.2, colW: [2.2, 3.2, 2.8], rowH: [0.32, 0.45, 0.45, 0.45, 0.45, 0.45] });
  mono(s, 'PREMISSAS', 9.7, 2.6, 3, G1, 7.5, 1.2);
  T(s, '282 horas adicionais por ano: diferença entre as medianas de clientes com uma e com duas práticas (119h e 401h).\n\nHoras não equivalem a faturamento ou margem. A conta será refeita com os dados de faturamento da Lefosse no baseline.\n\nBase de 1.123 clientes com uma única prática.',
    { s: 11, c: G1, x: 9.7, y: 2.9, w: 2.73, h: 3.4, ls: 1.18 });
};
S.a4 = (s, ctx) => {
  apHead(s, ctx, 'A4', 'RADAR ABM', 'Na prática: uma mudança fiscal chega a Tributário como hipótese fundamentada.');
  const st = [['Movimentação', 'Nova interpretação fiscal publicada.'], ['Fonte oficial', 'Documento, data, origem e evidência.'], ['Impacto', 'Setores e empresas potencialmente afetados.'],
    ['Carteira', 'Contas e práticas pertinentes.'], ['Hipótese', 'Tese, evidência e grau de confiança.'], ['Validação', 'Tributário verifica a aplicabilidade e decide.']];
  st.forEach((k, i) => {
    const x = X0 + (i % 3) * 2.55, y = 2.6 + Math.floor(i / 3) * 1.15, last = i === 5;
    rect(s, x, y, 2.4, 1.0, last ? INK : 'E4DED8');
    mono(s, '0' + (i + 1), x + 0.18, y + 0.15, 0.4, last ? LIME : G1, 7, 0.8);
    T(s, k[0], { f: H, s: 14, b: true, c: last ? 'FFFFFF' : INK, x: x + 0.18, y: y + 0.35, w: 2.1, h: 0.26 });
    T(s, k[1], { s: 10, c: last ? DG : G1, x: x + 0.18, y: y + 0.62, w: 2.1, h: 0.35 });
  });
  mono(s, 'FONTES CANDIDATAS', X0, 5.08, 3, G1, 7.5, 1.2);
  T(s, 'Receita Federal · DOU · CARF · STF · STJ · CVM · fontes empresariais públicas', { f: H, s: 13, b: true, x: X0, y: 5.35, w: 7.6, h: 0.3 });
  rect(s, 8.95, 2.6, 3.48, 3.6, INK);
  mono(s, 'CONFORMIDADE', 9.2, 2.85, 3, LIME, 7.5, 1.2);
  T(s, 'Desenhado dentro do Provimento 205/2021 da OAB: o Radar gera inteligência interna, sem abordagem automática ou captação ativa.\n\nTrabalha com fontes públicas e dados de empresas, em linha com a LGPD.\n\nToda hipótese passa pelo sócio responsável antes de qualquer contato.',
    { s: 11, c: 'E4E1DE', x: 9.2, y: 3.15, w: 3.0, h: 2.9, ls: 1.18 });
};
S.a5 = (s, ctx) => {
  apHead(s, ctx, 'A5', 'COMO UM PROJETO ANDA', 'Cada projeto tem dono em cada etapa e um critério claro de pronto.');
  simpleTable(s, ['', 'ESPECIFICAR', 'IMPLEMENTAR', 'VALIDAR', 'ATIVAR'], [
    ['Velora', 'Inventário, taxonomia e requisito', 'Coordena e acompanha', 'QA de cobertura e eventos', 'Leitura e recomendações'],
    ['Lefosse', 'Valida escopo e prioridade', 'Mobiliza áreas e aprova custos', 'Dá o aceite institucional', 'Usa os dados nas decisões'],
    ['TI ou fornecedor', 'Valida a arquitetura', 'Executa as alterações técnicas', 'Corrige divergências', 'Mantém a implementação'],
    ['Pronto quando', 'Escopo aprovado', 'Eventos publicados', 'Evidência de qualidade', 'Responsáveis usando os dados']],
    { colW: [2.2, 2.31, 2.31, 2.31, 2.3], rowH: [0.32, 0.62, 0.62, 0.62, 0.62] });
  T(s, 'Exemplo: data layer. Growth define a solução, Projetos coordena a implantação e TI executa as mudanças técnicas.', { s: 11, c: G1, italic: true, x: X0, y: 5.6, w: CW, h: 0.3 });
};
S.a6 = (s, ctx) => {
  apHead(s, ctx, 'A6', 'OS PRIMEIROS 90 DIAS', 'Nos primeiros 90 dias, cada entrega da Velora pede uma decisão da Lefosse.');
  simpleTable(s, ['FRENTE', '30 DIAS · ESTRUTURAR', '60 DIAS · ATIVAR', '90 DIAS · AVALIAR'], [
    ['A · Comercial', 'Perfil, critérios de funil e playbook. Lefosse valida perfil e prática.', 'Ramp-up e rotina-piloto. Lefosse mobiliza Analista e prática.', 'Leitura de registros e passagens. Lefosse decide ajustes.'],
    ['A · Radar ABM', 'Teses, contas e fontes. Lefosse escolhe práticas e sócios.', 'Dossiês em revisão. Especialistas avaliam hipóteses.', 'Relatório de utilidade. Lefosse prepara a decisão do mês 4.'],
    ['B · Growth', 'Baseline, taxonomia e backlog. Lefosse nomeia TI.', 'Primeiros testes e especificações. Lefosse aprova prioridades.', 'Leitura inicial e metas. Lefosse pactua os próximos testes.'],
    ['C · Projetos', 'Mapa de ondas e escopo. Diretoria prioriza.', 'Especificações e aceite. Áreas definem recursos.', 'Revisão do portfólio. Diretoria valida a próxima onda.']],
    { colW: [2.0, 3.15, 3.14, 3.14], rowH: [0.32, 0.78, 0.78, 0.78, 0.78] });
};
S.a7 = (s, ctx) => {
  apHead(s, ctx, 'A7', 'METAS DE GROWTH', 'Metas de Growth para 2027, a partir de um ponto de partida já medido.');
  simpleTable(s, ['INDICADOR', 'HOJE', 'DEZEMBRO DE 2027'], [
    ['CTR orgânico geral', '1,3%', '[definir no baseline]'], ['CTR do Radar Lefosse', '0,56%', '[definir]'], ['Conversão da newsletter', '4,2%', 'Até 9,9% (hipótese a testar)'],
    ['Acessos com origem identificável', '59%', '[90%]'], ['Leads com origem registrada no CRM', '0%', '90%']],
    { w: 9.0, colW: [4.2, 1.8, 3.0], rowH: [0.32, 0.5, 0.5, 0.5, 0.5, 0.5] });
  T(s, 'Metas pactuadas no baseline do mês 1.', { s: 11, c: G1, italic: true, x: X0, y: 5.75, w: 8, h: 0.3 });
};

// ---------- decks ----------
async function buildDeck(file, spec, deckCtx) {
  const pres = new pptxgen();
  pres.layout = 'LAYOUT_WIDE';
  pres.theme = { headFontFace: H, bodyFontFace: B };
  pres.author = 'Velora'; pres.company = 'Velora'; pres.title = deckCtx.title;
  let curSec = null;
  spec.forEach((it, i) => {
    if (it.sec !== curSec) { pres.addSection({ title: it.sec }); curSec = it.sec; }
    const s = pres.addSlide({ sectionTitle: it.sec });
    const ctx = Object.assign({}, deckCtx, { chapter: it.ch, page: it.pg || String(i + 1).padStart(2, '0') });
    S[it.id](s, ctx);
  });
  await pres.writeFile({ fileName: file });
  await applyTheme(file, THEME);
}

const NAV_MAIN = ['01 CONTEXTO', '02 ARQUITETURA', '03 COMERCIAL', '04 GROWTH', '05 PROJETOS', '06 EXECUÇÃO', '07 INVESTIMENTO', 'APÊNDICE'];
const mainSpec = [
  ['cover', 0, 'Abertura'], ['resumo', 0, 'Abertura'], ['ambicao', 0, 'Abertura'],
  ['div1', 0, '01 Contexto'], ['desafio', 0, '01 Contexto'], ['retro', 0, '01 Contexto'], ['achados', 0, '01 Contexto'], ['frentes', 0, '01 Contexto'],
  ['div2', 1, '02 Arquitetura'], ['interdep', 1, '02 Arquitetura'], ['arquitetura', 1, '02 Arquitetura'], ['horas', 1, '02 Arquitetura'], ['h180', 1, '02 Arquitetura'],
  ['div3', 2, '03 Comercial'], ['bdv', 2, '03 Comercial'], ['funil', 2, '03 Comercial'], ['analista', 2, '03 Comercial'], ['carteira', 2, '03 Comercial'], ['radar', 2, '03 Comercial'], ['poc', 2, '03 Comercial'],
  ['div4', 3, '04 Growth'], ['growth', 3, '04 Growth'], ['descoberta', 3, '04 Growth'], ['conversao', 3, '04 Growth'], ['mensuracao', 3, '04 Growth'],
  ['div5', 4, '05 Projetos'], ['portfolio', 4, '05 Projetos'],
  ['div6', 5, '06 Execução'], ['cronograma', 5, '06 Execução'], ['equipe', 5, '06 Execução'],
  ['div7', 6, '07 Investimento'], ['perguntas', 6, '07 Investimento'], ['conta', 6, '07 Investimento'], ['investimento', 6, '07 Investimento'], ['fechamento', 6, '07 Investimento'],
].map(a => ({ id: a[0], ch: a[1], sec: a[2] }));
const apSpec = ['apdiv', 'a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7'].map((id, i) => ({ id, ch: 7, sec: 'Apêndice', pg: i === 0 ? 'A' : 'A' + i }));
const NAV_EXEC = ['01 CONTEXTO', '02 A PROPOSTA', '03 INVESTIMENTO'];
const execSpec = [['cover', 0], ['resumo', 0], ['desafio', 0], ['achados', 0], ['carteira', 1], ['descoberta', 1], ['mensuracao', 1], ['portfolio', 1], ['perguntas', 2], ['conta', 2], ['investimento', 2], ['fechamento', 2]]
  .map(a => ({ id: a[0], ch: a[1], sec: ['Contexto', 'A proposta', 'Investimento'][a[1]] }));

(async () => {
  const out = process.argv[2];
  await buildDeck(out + '/Velora_Lefosse_2027_V8.pptx', mainSpec.concat(apSpec),
    { header: 'VELORA × LEFOSSE · PROPOSTA 2027', nav: NAV_MAIN, total: '35', exec: false, title: 'Velora × Lefosse · Proposta 2027' });
  await buildDeck(out + '/Velora_Lefosse_2027_V8_Executiva.pptx', execSpec,
    { header: 'VELORA × LEFOSSE · VERSÃO EXECUTIVA', nav: NAV_EXEC, total: '12', exec: true, title: 'Velora × Lefosse · Versão executiva' });
  console.log('built');
})();
