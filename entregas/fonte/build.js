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
const nb = t => t.replace(/R\$ /g, 'R$ ');
function T(s, text, o) {
  text = typeof text === 'string' ? nb(text) : text.map(r => Object.assign({}, r, { text: nb(r.text) }));
  const opt = { isTextBox: true, margin: 0, fontFace: o.f || B, fontSize: o.s || 12, color: o.c || INK,
    bold: !!o.b, x: o.x, y: o.y, w: o.w, h: o.h || 0.3, align: o.a || 'left', valign: o.v || 'top',
    lineSpacingMultiple: o.ls || 1.12, fit: 'none' };
  if (o.cs !== undefined) opt.charSpacing = o.cs;
  if (o.italic) opt.italic = true;
  s.addText(text, opt);
}
const mono = (s, text, x, y, w, c, sz, cs, a) => T(s, text, { f: M, s: sz || 8, c: c || G1, x, y, w, h: 0.2, cs: cs === undefined ? 1.3 : cs, a });
const line = (s, x, y, w, h, c, pt) => s.addShape('line', { x, y, w, h, line: { color: c || LINE, width: pt || 0.75 } });
const rect = (s, x, y, w, h, fill, lineC, pt) => s.addShape('rect', { x, y, w, h, fill: fill ? { color: fill } : { type: 'none' }, line: lineC ? { color: lineC, width: pt || 0.75 } : { type: 'none' } });
const run = (text, o = {}) => ({ text, options: o });
// lime marker drawn as a shape (text highlight renders yellow in some apps)
function marker(s, text, o) {
  const f = o.f || H, sz = o.s || 14;
  const w = o.w || (nb(text).length * sz * (f === M ? 0.0105 : 0.0058) + 0.28);
  rect(s, o.x, o.y, w, o.h, LIME);
  T(s, text, { f, s: sz, b: o.b !== false, c: INK, x: o.x + 0.12, y: o.y, w: w - 0.2, h: o.h, v: 'middle', cs: o.cs });
  return w;
}

function chrome(s, ctx, dark) {
  line(s, 0.72, 0, 0, 7.5, dark ? DL : LINE, 0.75);
  T(s, [run('Velora', { fontFace: H, fontSize: 15, bold: true, color: dark ? 'FFFFFF' : INK, charSpacing: -0.3 }),
        run('  GROWTH & BEYOND', { fontFace: H, fontSize: 7, color: dark ? DG : G1, charSpacing: 1.6 })],
    { x: X0, y: 0.34, w: 3, h: 0.28, v: 'bottom' });
  mono(s, ctx.header, 7.43, 0.43, 5.0, dark ? DG : G1, 7.5, 1.2, 'right');
  let x = X0;
  ctx.nav.forEach((n, i) => {
    const on = i === ctx.chapter;
    rect(s, x, 7.115, 0.055, 0.055, on ? (dark ? 'FFFFFF' : INK) : null, on ? null : (dark ? '59595A' : G3), 0.5);
    const w = 0.12 + n.length * 0.072;
    mono(s, n, x + 0.11, 7.06, w, on ? (dark ? 'FFFFFF' : INK) : (dark ? '6E6C6B' : G3), 7, 0.9);
    x += w + 0.2;
  });
  s.addText([run(ctx.page, { color: dark ? 'FFFFFF' : INK }), run(ctx.page[0] === 'A' ? '' : ' / ' + ctx.total, { color: dark ? '6E6C6B' : G3 })],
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
// title = what the slide is about; subtitle = the thesis. o.two = two-line (analytical) title
function head(s, ttl, sub, dark, o = {}) {
  const w = o.w || 11.2;
  T(s, ttl, { f: H, s: 30, b: true, c: dark ? 'FFFFFF' : INK, x: X0, y: 1.36, w, h: o.two ? 1.05 : 0.55, ls: 0.95, cs: -0.8 });
  if (sub) T(s, sub, { s: 15, c: dark ? DG : G1, x: X0, y: o.two ? 2.42 : 1.98, w: o.sw || w, h: 0.5, ls: 1.15 });
}
const cc = ctx => String(ctx.chapter + 1).padStart(2, '0');
function bg(s, kind) {
  if (kind === 'light') s.background = { color: OFF };
  else if (kind === 'dark') s.background = { color: INK };
  else s.background = { path: A + 'g_' + kind + '.jpg' };
}
function refChip(s, ctx, id, dark, extra) {
  if (ctx.exec) chip(s, 'COMPLETA', '· SLIDE ' + ctx.ref[id] + (extra || ''), dark);
}
function pills(s, arr, x0, y, maxX, dark) {
  let px = x0;
  arr.forEach(p => {
    const w = 0.32 + p.length * 0.072;
    if (px + w > maxX) { px = x0; y += 0.46; }
    s.addShape('roundRect', { x: px, y, w, h: 0.36, rectRadius: 0.18, fill: { type: 'none' }, line: { color: dark ? DG : INK, width: 0.75 } });
    T(s, p, { s: 10.5, b: true, c: dark ? 'FFFFFF' : INK, x: px, y: y + 0.065, w, h: 0.24, a: 'center' });
    px += w + 0.1;
  });
}

// ---------- slides ----------
const S = {};

S.cover = (s, ctx) => {
  bg(s, 'dark');
  s.addImage({ path: A + 'cover.jpg', x: 6.65, y: 0, w: 6.68, h: 7.5 });
  chrome(s, ctx, true);
  marker(s, 'STRATEGIC GROWTH PARTNERSHIP 2027' + (ctx.exec ? ' · VERSÃO EXECUTIVA' : ' · DEZEMBRO 2026'), { f: M, s: 7.5, x: X0, y: 1.74, h: 0.26, cs: 1.2, b: false });
  T(s, [run('Velora ', {}), run('× ', { color: LIME }), run('Lefosse', {})], { f: H, s: 27, b: true, c: 'FFFFFF', x: X0, y: 2.3, w: 5, h: 0.45, cs: -0.7 });
  T(s, [run('Do diagnóstico', { color: '8E8C8B', breakLine: true }), run('à execução.', { color: 'FFFFFF' })],
    { f: H, s: 54, b: true, x: X0, y: 2.9, w: 7.2, h: 1.75, ls: 0.92, cs: -1.6 });
  T(s, 'Em 2027, dar continuidade ao trabalho de 2026 nas frentes Comercial, Growth e Projetos, com foco em resultados mensuráveis.',
    { s: 15, c: DG, x: X0, y: 4.85, w: 5.4, h: 0.85, ls: 1.2 });
  line(s, X0, 6.42, CW, 0, '3A3A3C', 0.75);
  T(s, [run('2026  ', { color: '8E8C8B' }), run('CONSTRUIR INTELIGÊNCIA', { color: DG })], { f: M, s: 8, x: X0, y: 6.56, w: 4, h: 0.18, cs: 1.3 });
  T(s, [run('2027  ', { color: LIME }), run('OPERAR, MEDIR E DECIDIR', { color: 'FFFFFF' })], { f: M, s: 8, x: 4.4, y: 6.56, w: 4, h: 0.18, cs: 1.3 });
  mono(s, 'COMERCIAL · GROWTH · PROJETOS', 8.4, 6.56, 4.03, DG, 8, 1.3, 'right');
};

S.resumo = (s, ctx) => {
  bg(s, 'light'); chrome(s, ctx);
  crumb(s, 'RESUMO EXECUTIVO', 'STRATEGIC GROWTH PARTNERSHIP 2027');
  chip(s, ctx.exec ? 'COMPLETA' : 'DETALHES', ctx.exec ? 'APRESENTAÇÃO DE 35 SLIDES E APÊNDICE' : 'CAPÍTULOS 02 A 06 E APÊNDICE');
  head(s, 'A proposta em uma página', 'A continuidade da parceria, com o mesmo investimento mensal e uma atuação ampliada em três frentes.');
  const rows = [
    ['PONTO DE PARTIDA', 'Em 2026, construímos uma visão mais clara', ' de como a Lefosse gera negócios e de onde há espaço para crescer.'],
    ['O QUE MUDA', 'Três frentes complementares:', ' apoiar o desenvolvimento comercial, ampliar a contribuição dos canais de marketing e implementar os projetos priorizados no diagnóstico.'],
    ['INVESTIMENTO', 'R$ 32 mil por mês, o mesmo valor mensal de 2026.', ' 50 horas de equipe sênior, com a atuação nos projetos e a implantação da POC do Radar ABM incluídas.'],
    ['RETORNO', 'A expansão entre práticas é uma das oportunidades de retorno.', ' Clientes atendidos por duas práticas têm mediana de horas 3,4 vezes maior.'],
    ['DEZEMBRO DE 2027', 'Indicadores que permitam à diretoria avaliar a evolução', ' das cinco questões que orientaram o trabalho.'],
  ];
  let y = 2.62;
  rows.forEach((r, i) => {
    line(s, X0, y, CW, 0, LINE);
    if (i === 3) marker(s, r[0], { f: M, s: 8, x: X0, y: y + 0.26, h: 0.24, cs: 1.1, b: false });
    else mono(s, r[0], X0, y + 0.3, 1.9, G1, 8, 1.1);
    T(s, [run(r[1], { bold: true, color: INK }), run(r[2], { color: G1, bold: true })],
      { f: H, s: 14.5, x: 3.08, y: y + 0.2, w: 9.35, h: 0.6, ls: 1.15, cs: -0.2 });
    y += 0.8;
  });
  line(s, X0, y, CW, 0, LINE);
};

S.ambicao = (s, ctx) => {
  bg(s, 'foco'); chrome(s, ctx, true);
  mono(s, 'AMBIÇÃO 2027', X0, 1.55, 4, LIME, 8.5, 1.4);
  T(s, 'Consolidar a Lefosse como referência em desenvolvimento de negócios, aproximando inteligência comercial, marketing e tecnologia para sustentar o crescimento.',
    { f: H, s: 34, b: true, c: 'FFFFFF', x: X0, y: 1.95, w: 10.2, h: 2.5, ls: 1.0, cs: -1.0 });
  mono(s, 'METAS PARA DEZEMBRO DE 2027', X0, 4.85, 5, DG, 8, 1.3);
  line(s, X0, 5.15, CW, 0, '3A3A3C');
  const m = [['90%', 'das propostas comerciais registradas no CRM'], ['100%', 'das etapas do funil com responsável, critério e registro'],
    ['8', 'projetos priorizados em implantação ou piloto'], ['1', 'painel de contribuição do marketing para a diretoria']];
  m.forEach((k, i) => {
    const x = X0 + i * (CW / 4);
    T(s, k[0], { f: H, s: 40, b: true, c: LIME, x, y: 5.35, w: 2.6, h: 0.7, cs: -1.2 });
    T(s, k[1], { s: 12, c: DG, x, y: 6.1, w: 2.55, h: 0.55, ls: 1.15 });
  });
};

const CHAPS = ['2026 em retrospecto', 'Estratégia e arquitetura', 'Comercial e inteligência', 'Growth e marketing digital', 'Projetos e execução', 'Investimento e retorno'];
function divider(s, ctx, num, name, sub, active, desc) {
  bg(s, 'divisor'); chrome(s, ctx, true);
  T(s, [run('PARTE ' + num, { color: 'FFFFFF' }), run('  /  DE 0' + CHAPS.length, { color: DG })], { f: M, s: 8.5, x: X0, y: 1.03, w: 4, h: 0.2, cs: 1.4 });
  line(s, 0.72, 1.12, 0.18, 0, 'FFFFFF');
  T(s, num, { f: H, s: 150, b: true, c: 'FFFFFF', x: X0 - 0.08, y: 1.35, w: 5, h: 2.3, cs: -8, ls: 0.85 });
  T(s, name, { f: H, s: 40, b: true, c: 'FFFFFF', x: X0, y: 3.72, w: 6.9, h: 1.2, cs: -1.2, ls: 0.95, v: 'bottom' });
  if (desc) mono(s, desc, X0, 5.1, 6.5, LIME, 8, 1.4);
  T(s, sub, { s: 14, c: 'C9C6C3', x: X0, y: 5.42, w: 6.4, h: 0.8, ls: 1.22 });
  const top = 1.75, rh = 0.56;
  CHAPS.forEach((n, i) => {
    const y = top + i * rh, on = i === active;
    line(s, 8.2, y, 4.23, 0, on ? LIME : DL, on ? 1 : 0.75);
    mono(s, '0' + (i + 1), 8.2, y + 0.2, 0.4, on ? 'FFFFFF' : '6E6C6B', 7.5, 0.8);
    T(s, n, { f: H, s: 16, b: true, c: on ? 'FFFFFF' : '6E6C6B', x: 8.65, y: y + 0.14, w: 3.8, h: 0.32, cs: -0.3 });
  });
  line(s, 8.2, top + CHAPS.length * rh, 4.23, 0, DL);
}
S.div1 = (s, c) => divider(s, c, '01', '2026 em retrospecto', 'O trabalho realizado em 2026, os desafios da diretoria e os principais aprendizados.', 0, 'DISCOVERY LEFOSSE 2026');
S.div2 = (s, c) => divider(s, c, '02', 'Estratégia e arquitetura', 'Como organizamos as três frentes de trabalho e adaptamos a capacidade às prioridades da Lefosse.', 1, 'STRATEGIC GROWTH PARTNERSHIP 2027');
S.div3 = (s, c) => divider(s, c, '03', 'Business Development\n& Intelligence', 'Estruturar o acompanhamento comercial, desenvolver a carteira e incorporar inteligência de mercado à rotina das práticas.', 2, 'FRENTE A · VISÃO E OPERAÇÃO COMERCIAL');
S.div4 = (s, c) => divider(s, c, '04', 'Digital Marketing\n& Growth', 'Ampliar os resultados dos canais de marketing, a partir da presença que a Lefosse já conquistou, e medir sua contribuição para o negócio.', 3, 'FRENTE B · CRESCIMENTO E EFICIÊNCIA');
S.div5 = (s, c) => divider(s, c, '05', 'Strategic Implementation\n& Governance', 'Os oito projetos priorizados, as etapas de implantação, o cronograma e a organização das equipes.', 4, 'FRENTE C · EXECUÇÃO E CONTINUIDADE');
S.div6 = (s, c) => divider(s, c, '06', 'Investimento e retorno', 'O investimento, as oportunidades de retorno e a visão consolidada do trabalho em 2027.', 5);

S.desafio = (s, ctx) => {
  bg(s, 'light'); chrome(s, ctx);
  crumb(s, cc(ctx), 'O DESAFIO DA DIRETORIA');
  refChip(s, ctx, 'desafio');
  head(s, 'O desafio da diretoria', 'Cinco questões orientam a evolução da contribuição do marketing para o negócio.');
  rect(s, X0, 2.7, 4.1, 3.9, INK);
  mono(s, 'QUESTÃO ESTRATÉGICA', X0 + 0.35, 3.0, 3.5, LIME, 8, 1.3);
  T(s, 'Como ampliar o valor do Marketing para o negócio?', { f: H, s: 27, b: true, c: 'FFFFFF', x: X0 + 0.35, y: 3.4, w: 3.45, h: 1.9, ls: 1.0, cs: -0.7 });
  T(s, 'A resposta envolve Marketing, BD, práticas e TI, cada área com o seu papel.', { s: 12.5, c: DG, x: X0 + 0.35, y: 5.6, w: 3.4, h: 0.8, ls: 1.2 });
  const q = [['Marketing como ativo de negócios', 'Contribuição identificável no resultado do escritório.'],
    ['O retorno dos canais', 'Investimento, contribuição e retorno econômico relacionados.'],
    ['Visibilidade de todo o funil', '100% das etapas mapeadas, do primeiro contato ao mandato.'],
    ['Canais que geram oportunidades', 'Site, Radar Lefosse e redes integrados à jornada de aquisição.'],
    ['Uma cultura de melhoria contínua', 'Equipes, processos e ferramentas para testar, aprender e decidir com dados.']];
  q.forEach((r, i) => {
    const y = 2.7 + i * 0.78;
    line(s, 5.55, y, 6.88, 0, i === 0 ? INK : LINE);
    mono(s, '0' + (i + 1), 5.55, y + 0.2, 0.4, G1, 8, 0.8);
    T(s, r[0], { f: H, s: 15.5, b: true, x: 6.05, y: y + 0.13, w: 6.3, h: 0.3, cs: -0.2 });
    T(s, r[1], { s: 11.5, c: G1, x: 6.05, y: y + 0.44, w: 6.3, h: 0.28 });
  });
  line(s, 5.55, 2.7 + 5 * 0.78, 6.88, 0, LINE);
};

S.retro = (s, ctx) => {
  bg(s, 'light'); chrome(s, ctx);
  crumb(s, cc(ctx), 'DISCOVERY LEFOSSE 2026');
  head(s, '2026 em retrospecto', 'Uma parceria iniciada no Marketing que passou a contribuir também com a agenda de Negócios.');
  s.addImage({ path: A + 'retro.jpg', x: X0, y: 2.7, w: 4.6, h: 2.35 });
  rect(s, X0, 5.2, 4.6, 1.45, INK);
  mono(s, 'AMPLIAÇÃO DO TRABALHO', X0 + 0.3, 5.4, 3, LIME, 7.5, 1.2);
  T(s, 'Inteligência comercial', { f: H, s: 17, b: true, c: 'FFFFFF', x: X0 + 0.3, y: 5.62, w: 4, h: 0.32, cs: -0.3 });
  T(s, 'A análise de carteira, cross-selling e funil trouxe novas leituras para a área de Negócios.', { s: 11.5, c: DG, x: X0 + 0.3, y: 5.99, w: 4.0, h: 0.6, ls: 1.15 });
  const it = [['Trabalho integrado', 'Marketing, BD, Dados e Velora atuando como uma equipe, sob a coordenação de Marketing.'],
    ['Mais clareza sobre a operação', 'Os dados ajudaram a aprofundar questões que as equipes já identificavam.'],
    ['Recomendações discutidas', 'Propostas práticas, discutidas e validadas com a diretoria.'],
    ['Prioridades para 2027', 'Uma visão mais clara das iniciativas e do seu potencial de impacto.']];
  it.forEach((r, i) => {
    const cx = 6.0 + (i % 2) * 3.27, cy = 2.7 + Math.floor(i / 2) * 2.0;
    line(s, cx, cy, 3.1, 0, INK);
    T(s, '0' + (i + 1), { f: H, s: 34, b: true, c: G3, x: cx, y: cy + 0.16, w: 1.2, h: 0.55, cs: -1.2 });
    T(s, r[0], { f: H, s: 15, b: true, x: cx, y: cy + 0.82, w: 3.15, h: 0.3, cs: -0.3 });
    T(s, r[1], { s: 11.5, c: G1, x: cx, y: cy + 1.15, w: 3.0, h: 0.75, ls: 1.15 });
  });
};

S.achados = (s, ctx) => {
  bg(s, 'dark');
  s.addImage({ path: A + 'achados.jpg', x: 8.75, y: 0, w: 4.58, h: 7.5 });
  chrome(s, ctx, true);
  crumb(s, cc(ctx), 'ACHADOS EM NÚMEROS', true);
  refChip(s, ctx, 'achados', true);
  head(s, 'Quatro achados que orientam 2027', 'Dados do Discovery que sustentam as prioridades da proposta.', true, { w: 7.6 });
  const n = [['0 de 7.298', 'casos com origem registrada no CRM antes do contrato.'],
    ['13,7%', 'dos clientes concentram 68,9% das horas.'],
    ['3,4×', 'mediana de horas de clientes atendidos por duas práticas, em comparação com uma.'],
    ['R$ 527 mil', 'valor anual estimado em mídia equivalente gerado pelo Google, com potencial de R$ 1 milhão.']];
  n.forEach((k, i) => {
    const x = X0 + (i % 2) * 3.75, y = 2.8 + Math.floor(i / 2) * 1.9;
    line(s, x, y, 3.45, 0, DL);
    T(s, k[0], { f: H, s: 38, b: true, c: LIME, x, y: y + 0.2, w: 3.5, h: 0.7, cs: -1.2 });
    T(s, k[1], { s: 12.5, c: 'E4E1DE', x, y: y + 0.98, w: 3.3, h: 0.8, ls: 1.18 });
  });
};

S.frentes = (s, ctx) => {
  bg(s, 'light'); chrome(s, ctx);
  crumb(s, cc(ctx), 'DIAGNÓSTICO POR ÁREA');
  head(s, 'Diagnóstico por área', 'Seis áreas analisadas no Discovery, do ponto de partida ao resultado esperado.');
  const hdr = ['ÁREA', 'PONTO DE PARTIDA', 'AVANÇOS DO TRABALHO EM 2026', 'RESULTADO ESPERADO'];
  const rows = [
    ['Perfil de cliente ideal', 'Visão inicial, sem base estruturada sobre o cliente ideal.', 'Critérios de segmentação a partir da base: perfis de maior valor e suas características.', 'Aquisição direcionada ao perfil certo, com menos dispersão comercial.'],
    ['Comercial', 'Visibilidade limitada após o encaminhamento ao sócio.', 'Fluxo comercial mapeado e responsabilidades propostas para acompanhar as oportunidades.', 'Funil rastreável, SLA definido e dados para priorizar e decidir.'],
    ['Canais proprietários', 'Site estruturado, com baixa conversão e pouca rastreabilidade.', 'Elementos-chave do site otimizados e experimentos de newsletter desenhados.', 'Mais conversão do tráfego orgânico e leads com origem identificada.'],
    ['SEO e busca com IA', 'Presença forte nas buscas, com CTR baixo em resultados-chave.', 'Plano para elevar cliques e ampliar a presença em respostas de IA.', 'Mais tráfego qualificado e mais citações da Lefosse pela IA.'],
    ['CRM e relacionamento', 'Espaço para ampliar automações e conhecimento da base.', 'Estratégia de relacionamento, automações e qualificação de contatos.', 'Base qualificada, contatos priorizados e régua mensurável.'],
    ['Dados', 'Lacunas identificadas na estrutura de coleta e configuração.', 'Direcionamento para estruturar a camada de dados.', 'Atribuição confiável entre canais para decidir com dados.']];
  const bH = { type: 'solid', pt: 0.75, color: INK }, bL = { type: 'solid', pt: 0.5, color: LINE }, bN = { type: 'none' };
  const data = [hdr.map(h => ({ text: h, options: { fontFace: M, fontSize: 7.5, color: G1, charSpacing: 1, border: [bN, bN, bH, bN], margin: [0, 0.08, 0.08, 0], valign: 'bottom' } }))];
  rows.forEach(r => data.push(r.map((c, j) => ({ text: c, options: { fontFace: j === 0 ? H : B, bold: j === 0 || j === 2, fontSize: j === 0 ? 12.5 : 10.5, color: j === 0 || j === 2 ? INK : G1, border: [bN, bN, bL, bN], margin: [0.07, 0.12, 0.07, 0], valign: 'middle', fill: j === 2 ? { color: TINT } : undefined } }))));
  s.addTable(data, { x: X0, y: 2.62, w: CW, colW: [2.2, 3.0, 3.13, 3.1], rowH: [0.32, 0.6, 0.6, 0.6, 0.6, 0.6, 0.6] });
};

S.interdep = (s, ctx) => {
  bg(s, 'light'); chrome(s, ctx);
  crumb(s, cc(ctx), 'O DESAFIO DE 2027');
  head(s, 'O desafio de 2027', 'Três desafios complementares, que podem avançar de forma integrada.');
  const items = [['Desenvolvimento comercial', 'Oportunidades acompanhadas do início ao desfecho.'], ['Marketing e canais', 'Mais oportunidades a partir da presença da marca e dos canais.'], ['Implementação dos projetos', 'Melhorias priorizadas no diagnóstico, em implantação.']];
  items.forEach((r, i) => {
    const y = 2.85 + i * 1.05;
    line(s, X0, y, 4.6, 0, i === 0 ? INK : LINE);
    T(s, '0' + (i + 1), { f: H, s: 22, b: true, c: G3, x: X0, y: y + 0.16, w: 0.6, h: 0.4, cs: -0.6 });
    T(s, r[0], { f: H, s: 16, b: true, x: X0 + 0.7, y: y + 0.17, w: 3.9, h: 0.3, cs: -0.2 });
    T(s, r[1], { s: 11.5, c: G1, x: X0 + 0.7, y: y + 0.5, w: 3.8, h: 0.45, ls: 1.12 });
  });
  line(s, X0, 2.85 + 3 * 1.05, 4.6, 0, LINE);
  // Venn
  const cx = 8.25, cy = 4.2, d = 2.3, r = d / 2;
  const C = [[cx - 0.7, cy - 0.42, '01  COMERCIAL', -1], [cx + 0.7, cy - 0.42, '02  MARKETING', 1], [cx, cy + 0.8, '03  OPERAÇÃO', 0]];
  C.forEach(c => s.addShape('ellipse', { x: c[0] - r, y: c[1] - r, w: d, h: d, fill: { color: 'D6CFC8', transparency: 62 }, line: { color: INK, width: 0.75 } }));
  C.forEach(c => {
    if (c[3] === 0) mono(s, c[2], c[0] - 0.8, c[1] + r - 0.5, 1.6, INK, 7.5, 1.0, 'center');
    else if (c[3] === -1) mono(s, c[2], c[0] - r + 0.25, c[1] - r + 0.45, 1.6, INK, 7.5, 1.0, 'left');
    else mono(s, c[2], c[0] + r - 1.85, c[1] - r + 0.45, 1.6, INK, 7.5, 1.0, 'right');
  });
  s.addShape('ellipse', { x: cx - 0.2, y: cy - 0.22, w: 0.4, h: 0.4, fill: { color: LIME }, line: { color: INK, width: 1 } });
  mono(s, 'INTEGRAÇÃO', cx - 0.7, cy + 0.25, 1.4, INK, 7, 1.0, 'center');
  line(s, cx + 0.7 + r + 0.08, cy - 0.42, 0.62, 0, INK, 1);
  s.addShape('ellipse', { x: 11.27, y: cy - 0.62, w: 0.4, h: 0.4, fill: { color: INK }, line: { type: 'none' } });
  mono(s, 'CRESCIMENTO', 10.75, cy - 0.1, 1.68, INK, 7.5, 1.0, 'right');
  T(s, 'mensurável', { s: 11, c: G1, x: 10.75, y: cy + 0.12, w: 1.68, h: 0.25, a: 'right' });
  line(s, X0, 6.28, CW, 0, INK);
  T(s, [run('Uma agenda comum de evolução, ', { color: INK, bold: true }), run('alinhada às prioridades da diretoria.', { color: G1 })],
    { s: 14, x: X0, y: 6.42, w: CW, h: 0.32 });
};

S.arquitetura = (s, ctx) => {
  bg(s, 'vidro'); chrome(s, ctx, true);
  crumb(s, cc(ctx), 'ARQUITETURA 2027', true);
  refChip(s, ctx, 'arquitetura', true, ' A 13');
  head(s, 'Arquitetura 2027', 'Três frentes complementares: desenvolvimento comercial, contribuição do marketing e projetos.', true);
  mono(s, 'STRATEGIC GROWTH PARTNERSHIP 2027  ·  12 MESES  ·  50 HORAS MENSAIS', X0, 2.6, 8, LIME, 7.5, 1.2);
  const xs = [0.833, 4.854, 8.896], cy = 2.98, cw = 3.6;
  const cards = [['FRENTE A · VISÃO E OPERAÇÃO COMERCIAL', 'Business Development\n& Intelligence', 'Contas e oportunidades', ['Funil e RevOps', 'Analista de Pipeline', 'Gestão de carteira', 'Radar ABM']],
    ['FRENTE B · CRESCIMENTO E EFICIÊNCIA', 'Digital Marketing\n& Growth', 'Canais, jornadas e mensuração', ['SEO e busca com IA', 'Conversão', 'Relacionamento', 'Camada de dados e painel']],
    ['FRENTE C · EXECUÇÃO E CONTINUIDADE', 'Strategic Implementation\n& Governance', 'Os oito projetos priorizados', ['15 horas mensais nos honorários', 'Três ondas de implantação', 'Quatro etapas com validação', 'Execução técnica contratada à parte']]];
  cards.forEach((c, i) => {
    const x = xs[i] + 0.28, w = cw - 0.5;
    mono(s, c[0], x, cy + 0.3, w, LIME, 6.5, 0.8);
    T(s, c[1], { f: H, s: 17, b: true, c: 'FFFFFF', x, y: cy + 0.58, w, h: 0.7, ls: 1.0, cs: -0.5 });
    mono(s, 'FOCO DE ATUAÇÃO', x, cy + 1.42, w, DG, 6.5, 1.0);
    T(s, c[2], { s: 12, b: true, c: 'FFFFFF', x, y: cy + 1.62, w, h: 0.28 });
    c[3].forEach((t, j) => {
      line(s, x, cy + 2.05 + j * 0.33, w, 0, '3A3A3C');
      T(s, t, { s: 11, c: 'D9D6D3', x, y: cy + 2.11 + j * 0.33, w, h: 0.24 });
    });
  });
};

S.horas = (s, ctx) => {
  bg(s, 'light'); chrome(s, ctx);
  crumb(s, cc(ctx), 'CAPACIDADE');
  head(s, 'Alocação das 50 horas', 'A distribuição acompanha as prioridades do mês, com reservas para projetos e para a POC.');
  const C = { P: INK, R: LIME, F: '59595A', G: G3, D: 'FFFFFF' };
  const ex = [['EXEMPLO 01', 'Um mês com a POC em curso', { P: 15, R: 10, F: 15, G: 7, D: 3 }],
    ['EXEMPLO 02', 'Um mês de testes nos canais', { P: 15, R: 0, F: 9, G: 19, D: 7 }],
    ['EXEMPLO 03', 'Um mês de preparo para o comitê', { P: 15, R: 0, F: 11, G: 9, D: 15 }]];
  ex.forEach((e, k) => {
    const x0 = X0 + k * 3.92, y0 = 2.65;
    mono(s, e[0], x0, y0, 2, G1, 7.5, 1.2);
    T(s, e[1], { f: H, s: 15, b: true, x: x0, y: y0 + 0.22, w: 3.6, h: 0.3, cs: -0.2 });
    const seq = []; ['P', 'R', 'F', 'G', 'D'].forEach(kk => { for (let i = 0; i < e[2][kk]; i++) seq.push(kk); });
    seq.forEach((kk, i) => {
      const col = i % 10, row = Math.floor(i / 10);
      s.addShape('rect', { x: x0 + col * 0.28, y: y0 + 0.66 + row * 0.28, w: 0.22, h: 0.22, fill: { color: C[kk] }, line: kk === 'D' ? { color: G2, width: 0.75 } : { type: 'none' } });
    });
  });
  const leg = [['P', 'Projetos · 15h reservadas'], ['R', 'POC Radar · 10h enquanto durar'], ['F', 'Funil e oportunidades'], ['G', 'Canais e conversão'], ['D', 'Mensuração e dados']];
  let lx = X0;
  leg.forEach(l => {
    s.addShape('rect', { x: lx, y: 4.9, w: 0.14, h: 0.14, fill: { color: C[l[0]] }, line: l[0] === 'D' ? { color: G2, width: 0.75 } : { type: 'none' } });
    const w = 0.3 + l[1].length * 0.075;
    T(s, l[1], { s: 10.5, c: G1, x: lx + 0.22, y: 4.87, w, h: 0.22 });
    lx += w + 0.35;
  });
  line(s, X0, 5.35, CW, 0, INK);
  mono(s, 'CRITÉRIOS DE PRIORIZAÇÃO', X0, 5.58, 3, G1, 7.5, 1.2);
  const g = [['Demandas', 'As prioridades definidas pela diretoria.'], ['Achados', 'O que os dados e os testes mostram.'], ['Entregas', 'As necessidades de cada etapa dos projetos.']];
  g.forEach((r, i) => {
    const x = 3.08 + i * 3.12;
    T(s, r[0], { f: H, s: 15, b: true, x, y: 5.52, w: 2.9, h: 0.3 });
    T(s, r[1], { s: 11.5, c: G1, x, y: 5.85, w: 2.85, h: 0.3 });
  });
  T(s, 'Exemplos ilustrativos. A distribuição do restante é definida na reunião semanal.', { s: 10.5, c: G1, italic: true, x: X0, y: 6.48, w: CW, h: 0.3 });
};

S.h180 = (s, ctx) => {
  bg(s, 'light'); chrome(s, ctx);
  crumb(s, cc(ctx), 'IMPLEMENTAÇÃO');
  head(s, 'Reserva para projetos', 'Uma capacidade anual dedicada a priorizar, coordenar e acompanhar a implantação dos projetos.');
  T(s, '180h', { f: H, s: 110, b: true, x: X0 - 0.05, y: 2.7, w: 6, h: 1.75, cs: -5.5, ls: 0.85 });
  T(s, 'por ano para os projetos, 15 horas por mês, já incluídas nos honorários mensais.',
    { s: 15, c: G1, x: X0, y: 4.5, w: 5.2, h: 0.6, ls: 1.2 });
  rect(s, X0, 5.35, 5.4, 1.3, INK);
  mono(s, 'DENTRO DOS HONORÁRIOS', X0 + 0.28, 5.55, 4, LIME, 7.5, 1.2);
  T(s, 'A Velora atua nos projetos de forma contínua, como parte da rotina. Orçamento próprio só para parceiros, terceiros e ferramentas.',
    { s: 12, c: 'FFFFFF', x: X0 + 0.28, y: 5.82, w: 4.85, h: 0.7, ls: 1.18 });
  const rx = 7.55, ry = 2.7, rw = 3.95;
  s.addImage({ path: A + 'ring.png', x: rx, y: ry, w: rw, h: rw });
  const c = { x: rx + rw / 2, y: ry + rw / 2 }, r = rw * 0.36;
  const steps = [['01 PRIORIZAR', 'impacto, esforço e dependências', c.x - 1.4, c.y - r - 0.6, 'center'],
    ['02 ESPECIFICAR', 'escopo, orçamento externo e critérios de validação', c.x + r + 0.2, c.y - 0.22, 'left'],
    ['03 COORDENAR', 'atividades e pontos de acompanhamento', c.x - 1.4, c.y + r + 0.15, 'center'],
    ['04 VALIDAR', 'validação, indicadores e próximos passos', c.x - r - 2.3, c.y - 0.22, 'right']];
  steps.forEach(st => {
    const w = st[4] === 'center' ? 2.8 : 2.1;
    T(s, st[0], { f: M, s: 8.5, b: true, x: st[2], y: st[3], w, h: 0.2, a: st[4], cs: 1.1 });
    T(s, st[1], { s: 11, c: G1, x: st[2], y: st[3] + 0.22, w, h: 0.4, a: st[4] });
  });
  mono(s, 'ciclo por projeto', c.x - 1, c.y - 0.1, 2, G2, 8, 1, 'center');
};

S.bdv = (s, ctx) => {
  bg(s, 'light'); chrome(s, ctx);
  crumb(s, 'FRENTE A', 'VISÃO E OPERAÇÃO COMERCIAL');
  head(s, 'Business Development & Intelligence', 'Ampliar a visibilidade comercial e desenvolver novas oportunidades, com atenção à expansão entre práticas.');
  const cols = [['Inteligência de mercado', 'Mercado mapeado', 'Clientes, contas-alvo e espaços de expansão por prática.', 'Antecipação de demanda', 'Sinais e movimentos dos clientes que indicam oportunidade.'],
    ['Organização comercial', 'Registro das oportunidades', 'Negociações, propostas e interações em uma base única.', 'Rotina estruturada', 'Responsabilidades, guias de atuação e boas práticas.'],
    ['Acompanhamento de resultados', 'Funil 100% mapeado', 'Etapas, critérios de passagem e indicadores, do contato ao mandato.', 'Pipeline e conversão', 'Evolução e taxas de conversão por prática.'],
    ['Expansão de carteira', 'Mais relações na carteira', 'Apoiar a distribuição de relações e oportunidades entre sócios e práticas.', 'Cross-selling', 'Estudos de carteira para identificar e desenvolver oportunidades entre práticas.']];
  const w = CW / 4;
  cols.forEach((c, i) => {
    const x = X0 + i * w;
    if (i === 3) rect(s, x - 0.02, 2.62, w - 0.12, 3.02, TINT);
    line(s, x, 2.62, w - 0.25, 0, INK, 1);
    const px = x + (i === 3 ? 0.15 : 0), pw = w - 0.45;
    mono(s, '0' + (i + 1), px, 2.78, 0.4, G1, 8, 0.8);
    T(s, c[0], { f: H, s: 16, b: true, x: px, y: 3.0, w: pw, h: 0.55, ls: 1.0, cs: -0.3 });
    T(s, c[1], { s: 12, b: true, x: px, y: 3.62, w: pw, h: 0.3 });
    T(s, c[2], { s: 11, c: G1, x: px, y: 3.9, w: pw, h: 0.7, ls: 1.12 });
    T(s, c[3], { s: 12, b: true, x: px, y: 4.68, w: pw, h: 0.3 });
    T(s, c[4], { s: 11, c: G1, x: px, y: 4.96, w: pw, h: 0.7, ls: 1.12 });
  });
  discovery(s, 5.78, [['P01', 'Analista de Pipeline'], ['P03', 'Lead score via IA'], ['P07', 'Lead via WhatsApp'], ['P04', 'Enriquecimento via IA'], ['POC', 'Radar ABM']],
    'Quatro etapas no ano: desenho, piloto, adoção e expansão (slide ' + ctx.ref.comoA + ').');
};
// Discovery items that live inside a front + how it is delivered
function discovery(s, y, items, how, dark) {
  line(s, X0, y, CW, 0, dark ? DL : INK);
  mono(s, 'DO DISCOVERY 2026  ·  PROJETOS DESTA FRENTE', X0, y + 0.14, 6, dark ? LIME : G1, 7.5, 1.2);
  let x = X0;
  items.forEach(it => {
    const cw = 0.12 + it[0].length * 0.085;
    rect(s, x, y + 0.4, cw + 0.1, 0.26, dark ? LIME : INK);
    T(s, it[0], { f: M, s: 7.5, b: true, c: dark ? INK : 'FFFFFF', x, y: y + 0.44, w: cw + 0.1, h: 0.18, a: 'center' });
    const tw = 0.3 + it[1].length * 0.075;
    T(s, it[1], { s: 11, b: true, c: dark ? 'FFFFFF' : INK, x: x + cw + 0.2, y: y + 0.41, w: tw, h: 0.24 });
    x += cw + 0.2 + tw + 0.12;
  });
  line(s, X0, y + 0.8, CW, 0, dark ? DL : LINE);
  mono(s, 'COMO ENTREGAMOS', X0, y + 0.96, 2, dark ? LIME : G1, 7.5, 1.2);
  T(s, how, { s: 12, c: dark ? 'FFFFFF' : INK, x: 3.08, y: y + 0.91, w: 9.35, h: 0.28 });
}

S.funil = (s, ctx) => {
  bg(s, 'light'); chrome(s, ctx);
  crumb(s, 'FRENTE A', 'FUNIL E REVOPS');
  head(s, 'Funil e RevOps', 'Do primeiro contato ao mandato, etapas e responsabilidades claras para acompanhar as oportunidades.');
  const st = [['LEAD', 'Contato e origem'], ['MQL', 'Aderência'], ['SQL', 'Qualificado'], ['REUNIÃO', 'Realizada'], ['PROPOSTA', 'Enviada'], ['NEGOCIAÇÃO', 'Status e prazo'], ['DESFECHO', 'Ganho ou perda']];
  const w = CW / 7;
  mono(s, 'MARKETING E BD', X0, 2.65, 4, G1, 7.5, 1.2);
  mono(s, 'PRÁTICA, COM REGISTRO DO ANALISTA', X0 + 3 * w, 2.65, 5, G1, 7.5, 1.2);
  st.forEach((k, i) => {
    const dark = i >= 3;
    s.addShape(i === 0 ? 'homePlate' : 'chevron', { x: X0 + i * w, y: 2.92, w: w + 0.12, h: 0.95, fill: { color: dark ? INK : 'E4DED8' }, line: { color: OFF, width: 2 } });
    T(s, k[0], { f: M, s: 8.5, b: true, c: dark ? 'FFFFFF' : INK, x: X0 + i * w + 0.25, y: 3.15, w: w - 0.3, h: 0.2, a: 'center', cs: 0.8 });
    T(s, k[1], { s: 10, c: dark ? DG : G1, x: X0 + i * w + 0.25, y: 3.42, w: w - 0.3, h: 0.25, a: 'center' });
  });
  const b = [['Qualificação de entrada', 'Score ABC comercial: aderência, caso e urgência. Define a prioridade do atendimento.'],
    ['Responsabilidades', 'Marketing origina; BD e Analista qualificam e registram; a prática decide.'],
    ['Visibilidade', 'Responsável, origem, etapa, datas e desfecho. Conversão e tempo por etapa.']];
  b.forEach((r, i) => {
    const x = X0 + i * (CW / 3);
    line(s, x, 4.25, CW / 3 - 0.35, 0, INK);
    T(s, r[0], { f: H, s: 17, b: true, x, y: 4.45, w: 3.5, h: 0.32, cs: -0.3 });
    T(s, r[1], { s: 12, c: G1, x, y: 4.87, w: 3.45, h: 0.85, ls: 1.18 });
  });
  line(s, X0, 6.15, CW, 0, LINE);
  mono(s, 'ENTREGAS', X0, 6.41, 2, G1, 7.5, 1.2);
  T(s, 'Funil acordado com as áreas · regras de passagem · guia de atuação · indicadores do pipeline', { f: H, s: 13, b: true, x: 3.08, y: 6.36, w: 9.35, h: 0.3 });
};

S.analista = (s, ctx) => {
  bg(s, 'light'); chrome(s, ctx);
  s.addImage({ path: A + 'analista.jpg', x: 9.2, y: 0.83, w: 4.13, h: 6.0 });
  crumb(s, 'FRENTE A', 'ANALISTA DE PIPELINE');
  head(s, 'Analista de Pipeline', 'Mais visibilidade das oportunidades, preservando o tempo dos sócios.', false, { w: 7.9 });
  T(s, 'Uma função interna de apoio à pré-venda, ao acompanhamento das oportunidades e à qualidade dos registros. A Lefosse conduz a contratação, com apoio da Velora no desenho da função, na integração e no desenvolvimento inicial.',
    { s: 12, c: G1, x: X0, y: 2.6, w: 7.7, h: 0.75, ls: 1.18 });
  const bN = { type: 'none' }, bH = { type: 'solid', pt: 0.75, color: INK }, bL = { type: 'solid', pt: 0.5, color: LINE };
  const hdr = ['ATIVIDADE', 'VELORA', 'LEFOSSE · ANALISTA', 'PRÁTICA'];
  const rows = [['Perfil e guia de atuação', 'Desenha', 'Contrata e valida', 'Contribui'], ['Integração e rotina', 'Apoia', 'Conduz', 'Valida a passagem'],
    ['Registro e acompanhamento', 'Orienta e revisa', 'Executa', 'Valida o essencial'], ['Reunião e negociação', 'Orienta', 'Acompanha', 'Decide'], ['Revisão aos 90 dias', 'Avalia', 'Avalia', 'Valida o piloto']];
  const data = [hdr.map(h => ({ text: h, options: { fontFace: M, fontSize: 7.5, color: G1, charSpacing: 1, border: [bN, bN, bH, bN], margin: [0, 0.05, 0.06, 0] } }))];
  rows.forEach(r => data.push(r.map((c, j) => ({ text: c, options: { fontFace: j === 0 ? H : B, bold: j === 0, fontSize: j === 0 ? 12 : 11, color: j === 0 ? INK : G1, border: [bN, bN, bL, bN], margin: [0.05, 0.05, 0.05, 0], valign: 'middle' } }))));
  s.addTable(data, { x: X0, y: 3.5, w: 7.7, colW: [2.55, 1.6, 1.85, 1.7], rowH: [0.3, 0.4, 0.4, 0.4, 0.4, 0.4] });
  mono(s, 'PERFIL', X0, 5.95, 2, G1, 7.5, 1.2);
  T(s, [run('Um elo entre Negócios, as práticas e a operação comercial, ', { bold: true, color: INK }), run('facilitando o fluxo de informações sem interferir na autonomia dos sócios.', { color: G1, bold: true })],
    { f: H, s: 13.5, x: X0, y: 6.18, w: 7.8, h: 0.6, ls: 1.15, cs: -0.2 });
};

S.carteira = (s, ctx) => {
  bg(s, 'light'); chrome(s, ctx);
  crumb(s, 'FRENTE A', 'GESTÃO DE CARTEIRA');
  if (ctx.exec) refChip(s, ctx, 'carteira'); else chip(s, 'DIAGNÓSTICO 2026', '· P. 8 E 10');
  head(s, 'Expansão da carteira entre práticas', 'A mediana de horas de clientes atendidos por duas práticas é 3,4 vezes a dos atendidos por uma.');
  mono(s, 'MEDIANA DE HORAS POR CLIENTE, POR NÚMERO DE PRÁTICAS CONTRATADAS', X0, 2.68, 7.5, G1, 7.5, 1.1);
  s.addChart('bar', [{ name: 'Horas', labels: ['1 prática', '2', '3', '4', '5', '6'], values: [119, 401, 517, 898, 2532, 3651] }], {
    x: X0 - 0.1, y: 2.9, w: 7.4, h: 2.95, barDir: 'col', barGapWidthPct: 55,
    chartColors: ['B5B1AE', '0B0B0C', 'B5B1AE', 'B5B1AE', 'B5B1AE', 'B5B1AE'],
    showValue: true, dataLabelPosition: 'outEnd', dataLabelColor: '0B0B0C', dataLabelFontFace: '+mn-lt', dataLabelFontSize: 11, dataLabelFontBold: true, dataLabelFormatCode: '[>=1000]#"."000;0',
    catAxisLabelColor: '605E5D', catAxisLabelFontFace: '+mn-lt', catAxisLabelFontSize: 10, catAxisLineShow: true, catAxisLineColor: 'B5B1AE',
    valAxisHidden: true, valGridLine: { style: 'none' }, catGridLine: { style: 'none' }, showLegend: false, valAxisMaxVal: 4200
  });
  T(s, [run('3,4× ', { bold: true, color: INK }), run('da primeira para a segunda prática: medianas de 119 e 401 horas por ano. Hoje, 72,4% dos clientes são atendidos por uma única prática.', { color: G1 })],
    { s: 12, x: X0, y: 6.0, w: 7.2, h: 0.6, ls: 1.18 });
  rect(s, 8.75, 2.68, 3.68, 3.95, INK);
  mono(s, 'CONCENTRAÇÃO', 9.05, 2.95, 3, LIME, 7.5, 1.2);
  T(s, '68,9%', { f: H, s: 46, b: true, c: 'FFFFFF', x: 9.05, y: 3.2, w: 3.2, h: 0.8, cs: -1.5 });
  T(s, 'das horas concentram-se em 212 clientes.', { f: H, s: 15, b: true, c: 'FFFFFF', x: 9.05, y: 4.05, w: 3.1, h: 0.55, ls: 1.05 });
  T(s, 'Velora e BD analisam a carteira, os sócios avaliam possibilidades de expansão e o Analista acompanha os encaminhamentos.',
    { s: 11.5, c: DG, x: 9.05, y: 4.85, w: 3.1, h: 1.4, ls: 1.18 });
};

S.radar = (s, ctx) => {
  bg(s, 'feixe'); chrome(s, ctx, true);
  crumb(s, 'FRENTE A', 'ABM LEFOSSE · INTELIGÊNCIA APLICADA AOS NEGÓCIOS', true);
  head(s, 'Radar ABM', 'Inteligência de mercado para antecipar possíveis demandas jurídicas e apoiar a avaliação das práticas.', true);
  const mx = 6.3, my = 2.65, mw = 6.13, mh = 3.7;
  rect(s, mx, my, mw, mh, CARD, '3A3A3C');
  mono(s, 'MAQUETE CONCEITUAL  ·  VISÃO DE CONTA', mx + 0.35, my + 0.3, 4.5, LIME, 7.5, 1.2);
  rect(s, mx + mw - 1.45, my + 0.25, 1.1, 0.27, null, LIME, 0.75);
  mono(s, 'EM REVISÃO', mx + mw - 1.35, my + 0.31, 1.0, LIME, 7, 1.0);
  T(s, 'Empresa ilustrativa S.A.', { f: H, s: 22, b: true, c: 'FFFFFF', x: mx + 0.35, y: my + 0.72, w: 5.4, h: 0.4, cs: -0.5 });
  const rows = [['CONTEXTO', 'Setor regulado · cliente de Societário · duas práticas adjacentes'], ['SINAL', 'Nova interpretação fiscal publicada · fonte e data registradas'], ['HIPÓTESE', 'Possível impacto tributário · aguardando avaliação do sócio']];
  rows.forEach((r, i) => {
    const y = my + 1.4 + i * 0.73;
    line(s, mx + 0.35, y, mw - 0.7, 0, '3A3A3C');
    mono(s, r[0], mx + 0.35, y + 0.13, 2, DG, 7, 1.0);
    T(s, r[1], { s: 12.5, c: 'FFFFFF', x: mx + 0.35, y: y + 0.36, w: mw - 0.7, h: 0.3 });
  });
  const ann = [['Visão de contas', 'Carteira priorizada com contexto de empresa, setor e práticas.'], ['Sinais rastreáveis', 'Eventos relevantes com fonte, data e evidência.'], ['Hipóteses para avaliação jurídica', 'Possíveis implicações para a análise dos especialistas.']];
  mono(s, 'O QUE A PRÁTICA RECEBE', X0, my + 1.05, 4, LIME, 7.5, 1.2);
  ann.forEach((a, i) => {
    const y = my + 1.4 + i * 0.73;
    T(s, a[0], { f: H, s: 15, b: true, c: 'FFFFFF', x: X0, y: y + 0.02, w: 4.6, h: 0.3, cs: -0.2 });
    T(s, a[1], { s: 11, c: DG, x: X0, y: y + 0.32, w: 4.5, h: 0.35 });
    line(s, 5.65, y + 0.48, 0.65, 0, '59595A', 0.75);
  });
  T(s, 'Sem abordagem automática: as informações apoiam a análise interna, e a prática avalia a relevância e define os próximos passos.', { s: 11, c: DG, italic: true, x: X0, y: 6.4, w: 5.0, h: 0.5, ls: 1.15 });
};

S.poc = (s, ctx) => {
  bg(s, 'light'); chrome(s, ctx);
  crumb(s, 'FRENTE A', 'PROVA DE CONCEITO');
  head(s, 'Prova de conceito do Radar', 'Um piloto em três práticas, com os sócios e uma avaliação conjunta ao final do quarto mês.');
  const g = [['Configurar', 'Práticas, sócios de referência, teses, contas, fontes e conectores aprovados.', 'Mapa de teses e critérios'],
    ['Experimentar', 'Exemplos reais avaliados pelas práticas, com registro da utilidade dos sinais e hipóteses.', 'Exemplos avaliados'],
    ['Avaliar', 'Utilidade, verificabilidade, antecedência e esforço. Decisão conjunta sobre a continuidade.', 'Relatório e decisão conjunta']];
  g.forEach((r, i) => {
    const x = X0 + i * 3.85;
    T(s, '0' + (i + 1), { f: H, s: 46, b: true, c: G3, x, y: 2.55, w: 1.5, h: 0.75, cs: -2 });
    if (i < 2) { line(s, x + 1.35, 2.93, 2.2, 0, G3, 0.75); T(s, '→', { s: 12, c: G2, x: x + 3.42, y: 2.82, w: 0.3, h: 0.22 }); }
    T(s, r[0], { f: H, s: 18, b: true, x, y: 3.35, w: 3.5, h: 0.35, cs: -0.4 });
    T(s, r[1], { s: 11.5, c: G1, x, y: 3.76, w: 3.4, h: 0.75, ls: 1.16 });
    mono(s, '→ ' + r[2].toUpperCase(), x, 4.6, 3.5, INK, 7.5, 1.0);
  });
  line(s, X0, 5.05, CW, 0, INK);
  mono(s, 'PRÁTICAS CANDIDATAS  ·  ESCOLHER 3 DE 5', X0, 5.27, 5, G1, 7.5, 1.2);
  pills(s, ['Tributário', 'M&A e Societário', 'Mercado de Capitais', 'Energia e Infraestrutura', 'Trabalhista'], X0, 5.58, 7.75);
  const bx = 8.1, bw = XR - bx;
  rect(s, bx, 5.25, bw, 1.6, INK);
  mono(s, 'CUSTO E CONDIÇÕES DA POC', bx + 0.25, 5.4, 4, LIME, 7.5, 1.2);
  [[LIME, 'Implantação sem custo adicional: ', '10h nas 50h.'],
   ['FFFFFF', 'Compliance: ', 'aprovação prévia do uso de IA.'],
   ['FFFFFF', 'Conectores de dados: ', 'custo próprio, à parte (A4).']].forEach((r, i) => {
    s.addShape('ellipse', { x: bx + 0.27, y: 5.76 + i * 0.33, w: 0.07, h: 0.07, fill: { color: r[0] }, line: { type: 'none' } });
    T(s, [run(r[1], { bold: true, color: 'FFFFFF' }), run(r[2], { color: DG })], { s: 10.5, x: bx + 0.45, y: 5.67 + i * 0.33, w: bw - 0.6, h: 0.25 });
  });
};

S.comoA = (s, ctx) => {
  bg(s, 'light'); chrome(s, ctx);
  crumb(s, 'FRENTE A', 'MÉTODO DE ENTREGA');
  head(s, 'Como a Frente A entra em operação', 'Quatro etapas no ano, cada uma com entrega, responsável e critério para avançar.');
  mono(s, 'DO DESENHO À EXPANSÃO  ·  12 MESES', X0, 2.68, 5, G1, 7.5, 1.2);
  const st = [['01 · JAN–FEV', 'Desenhar', 'Funil acordado, perfil do Analista, guia de atuação e teses do Radar.', 'Critérios aprovados pelo Comercial.'],
    ['02 · MAR–MAI', 'Testar em piloto', 'Uma prática piloto, Analista em rotina e POC em avaliação.', 'Registros e passagens no padrão.'],
    ['03 · JUN–SET', 'Ampliar a adoção', 'Demais práticas, plano de carteira com os sócios e Radar, se aprovado.', 'Rotina comercial com autonomia da equipe.'],
    ['04 · OUT–DEZ', 'Consolidar e expandir', 'Conversão e expansão entre práticas na pauta da diretoria; plano 2028.', '90% das propostas no CRM.']];
  const hs = [0.82, 1.2, 1.58, 1.96], fills = ['E4DED8', 'CDC7C1', '59595A', INK], base = 6.65, cw = 1.86;
  st.forEach((k, i) => {
    const x = X0 + i * cw, top = base - hs[i], dk = i >= 2;
    rect(s, x, top, cw - 0.06, hs[i], fills[i]);
    mono(s, 'CRITÉRIO DE AVANÇO', x + 0.13, top + 0.12, cw - 0.3, dk ? LIME : G1, 6.5, 0.8);
    T(s, k[3], { s: 9.5, b: true, c: dk ? 'FFFFFF' : INK, x: x + 0.13, y: top + 0.32, w: cw - 0.3, h: 0.45, ls: 1.08 });
    mono(s, k[0], x, top - 1.6, cw, G1, 7.5, 1.0);
    T(s, k[1], { f: H, s: 15, b: true, x, y: top - 1.4, w: cw - 0.12, h: 0.5, cs: -0.3, ls: 0.98, v: 'top' });
    T(s, k[2], { s: 10, c: G1, x, y: top - 0.86, w: cw - 0.15, h: 0.78, ls: 1.1 });
  });
  const px = 8.75, py = 2.68, pw = 3.68, ph = 3.92;
  rect(s, px, py, pw, ph, INK);
  mono(s, 'RITMO DA FRENTE A', px + 0.3, py + 0.28, 3, LIME, 7.5, 1.2);
  const r = [['Semanal', 'Pipeline com Analista e BD: novidades, evolução e pontos de atenção.'],
    ['Mensal', 'Carteira com os sócios de referência e oportunidades entre práticas.'],
    ['Trimestral', 'Diretoria: conversão por etapa e prioridades do próximo ciclo.']];
  r.forEach((k, i) => {
    const y = py + 0.62 + i * 0.86;
    line(s, px + 0.3, y, pw - 0.6, 0, '3A3A3C');
    T(s, k[0], { f: H, s: 14, b: true, c: 'FFFFFF', x: px + 0.3, y: y + 0.1, w: pw - 0.6, h: 0.28 });
    T(s, k[1], { s: 10, c: DG, x: px + 0.3, y: y + 0.38, w: pw - 0.6, h: 0.42, ls: 1.1 });
  });
  mono(s, 'QUEM FAZ', px + 0.3, py + 3.25, 3, LIME, 7, 1.0);
  T(s, 'Velora desenha e orienta · Gerência Comercial decide · Analista conduz a rotina', { s: 10, c: 'FFFFFF', x: px + 0.3, y: py + 3.45, w: pw - 0.6, h: 0.4 });
};

S.growth = (s, ctx) => {
  bg(s, 'light'); chrome(s, ctx);
  crumb(s, 'FRENTE B', 'CRESCIMENTO E EFICIÊNCIA');
  head(s, 'Digital Marketing & Growth', 'Quatro áreas de atuação, orientadas pelos indicadores do diagnóstico e por testes contínuos.');
  s.addImage({ path: A + 'growth.jpg', x: X0, y: 2.65, w: 3.6, h: 3.5 });
  const r = [['Visibilidade e aquisição', 'SEO, busca com IA, Radar Lefosse e redes levando ao site.', '1,3%', 'CTR orgânico hoje', 'P05  ·  5 MELHORIAS NOS CANAIS'],
    ['Conversão', 'Experimentos em páginas de sócios, artigos e newsletter.', '4,2%', 'conversão da newsletter hoje', '7 EXPERIMENTOS DE CRO'],
    ['Relacionamento', 'Qualificação de contatos, NPS e automações na jornada.', '20 mil', 'assinantes no LinkedIn fora do CRM', 'P06  ·  P08  ·  4 MELHORIAS'],
    ['Mensuração', 'Camada de dados e painel de contribuição por canal.', '41%', 'dos acessos sem origem hoje', 'P02  ·  CAMADA DE DADOS E TAGUEAMENTO']];
  r.forEach((k, i) => {
    const y = 2.65 + i * 0.89;
    line(s, 4.95, y, 7.48, 0, i === 0 ? INK : LINE);
    mono(s, '0' + (i + 1), 4.95, y + 0.2, 0.4, G1, 8, 0.8);
    T(s, k[0], { f: H, s: 16, b: true, x: 5.4, y: y + 0.11, w: 3.6, h: 0.3, cs: -0.2 });
    T(s, k[1], { s: 11, c: G1, x: 5.4, y: y + 0.41, w: 4.4, h: 0.25 });
    T(s, [run('DISCOVERY  ', { color: G2 }), run(k[4], { color: INK, bold: true })], { f: M, s: 7, x: 5.4, y: y + 0.66, w: 4.4, h: 0.16, cs: 0.8 });
    T(s, k[2], { f: H, s: 22, b: true, x: 9.9, y: y + 0.1, w: 2.53, h: 0.4, a: 'right', cs: -0.6 });
    T(s, k[3], { s: 9.5, c: G1, x: 9.6, y: y + 0.5, w: 2.83, h: 0.25, a: 'right' });
  });
  rect(s, X0, 6.3, CW, 0.55, INK);
  mono(s, 'COMO ENTREGAMOS', X0 + 0.3, 6.49, 2, LIME, 7.5, 1.2);
  T(s, [run('Analisar dados  →  definir hipóteses  →  implementar testes  →  avaliar resultados', { bold: true, color: 'FFFFFF' }), run('     slide ' + ctx.ref.comoB, { color: DG })],
    { s: 12, x: 3.0, y: 6.45, w: 9.3, h: 0.28 });
};

S.descoberta = (s, ctx) => {
  bg(s, 'dark'); chrome(s, ctx, true);
  crumb(s, 'FRENTE B', 'VISIBILIDADE E AQUISIÇÃO', true);
  if (ctx.exec) refChip(s, ctx, 'descoberta', true); else chip(s, 'DIAGNÓSTICO 2026', '· P. 43 A 60', true);
  head(s, 'Da visibilidade digital às oportunidades de contato', 'O Google já representa R$ 527 mil por ano em mídia equivalente estimada. Há espaço para ampliar.', true);
  rect(s, X0, 2.68, 5.0, 1.7, '141415', '3A3A3C');
  mono(s, 'HOJE · MÍDIA EQUIVALENTE ESTIMADA POR ANO', X0 + 0.3, 2.92, 4.5, DG, 7.5, 1.1);
  T(s, 'R$ 527 mil', { f: H, s: 40, b: true, c: 'FFFFFF', x: X0 + 0.3, y: 3.18, w: 4.5, h: 0.75, cs: -1.2 });
  T(s, 'o que custaria em mídia a mesma presença orgânica.', { s: 11.5, c: DG, x: X0 + 0.3, y: 3.94, w: 4.5, h: 0.3 });
  T(s, '→', { s: 26, c: LIME, x: 6.18, y: 3.2, w: 0.6, h: 0.5, a: 'center' });
  rect(s, 6.95, 2.68, 5.48, 1.7, '141415', LIME, 1);
  mono(s, 'DIREÇÃO 2027 · POTENCIAL ESTIMADO POR ANO', 7.25, 2.92, 4.9, LIME, 7.5, 1.1);
  T(s, 'R$ 1,0 milhão', { f: H, s: 40, b: true, c: LIME, x: 7.25, y: 3.18, w: 5, h: 0.75, cs: -1.2 });
  T(s, 'em mídia equivalente, ampliando a demanda que já existe.', { s: 11.5, c: DG, x: 7.25, y: 3.94, w: 5, h: 0.3 });
  const w = [['Radar Lefosse', 'Títulos orientados a impacto e arquitetura de temas.', '1,1 milhão de impressões no trimestre'],
    ['Visibilidade dos sócios', 'Páginas que facilitam o acesso de quem já busca pelos sócios.', '25.894 buscas por uma única sócia'],
    ['Busca com IA', 'FAQ, schema, conteúdo em inglês e prêmios organizados para buscadores e IA.', '14,6% das impressões já em respostas de IA']];
  w.forEach((k, i) => {
    const x = X0 + i * (CW / 3);
    line(s, x, 4.85, CW / 3 - 0.35, 0, DL);
    T(s, k[0], { f: H, s: 16, b: true, c: 'FFFFFF', x, y: 5.03, w: 3.5, h: 0.3, cs: -0.2 });
    T(s, k[1], { s: 11.5, c: DG, x, y: 5.37, w: 3.45, h: 0.55, ls: 1.15 });
    mono(s, k[2].toUpperCase(), x, 6.1, 3.6, LIME, 7, 0.6);
  });
};

S.mensuracao = (s, ctx) => {
  bg(s, 'light'); chrome(s, ctx);
  crumb(s, 'FRENTE B', 'MENSURAÇÃO');
  refChip(s, ctx, 'mensuracao');
  head(s, 'Painel de contribuição', 'Uma visão mensal da participação dos canais na geração de oportunidades e mandatos.');
  T(s, 'Junto com o funil da Frente A, o painel liga canal, oportunidade e mandato.', { f: H, s: 18, b: true, x: X0, y: 2.7, w: 4.6, h: 1.0, ls: 1.08, cs: -0.3 });
  mono(s, 'O TRABALHO', X0, 3.95, 3, G1, 7.5, 1.2);
  ['Auditoria de coleta', 'Origem e parâmetros', 'Taxonomia de eventos', 'Estrutura de tags', 'Integração com o CRM'].forEach((t, i) => {
    T(s, t, { s: 12, x: X0, y: 4.22 + i * 0.3, w: 4.4, h: 0.26 });
  });
  rect(s, X0, 5.9, 4.6, 0.72, LIME);
  T(s, 'Uma referência comum para Marketing e diretoria acompanharem a contribuição dos canais.', { f: H, s: 12.5, b: true, x: X0 + 0.18, y: 5.9, w: 4.25, h: 0.72, v: 'middle', ls: 1.1 });
  const px = 6.15, py = 2.68, pw = 6.28, ph = 3.94;
  rect(s, px, py, pw, ph, INK);
  mono(s, 'CONTRIBUIÇÃO POR CANAL  ·  ILUSTRATIVO', px + 0.35, py + 0.3, 5, LIME, 7.5, 1.1);
  mono(s, 'OPORTUNIDADES', px + 2.55, py + 0.72, 1.6, DG, 6.5, 0.8);
  mono(s, 'MANDATOS', px + 4.45, py + 0.72, 1.4, DG, 6.5, 0.8);
  const ch = [['Busca e site', 0.85, 0.55], ['Radar Lefosse', 0.7, 0.35], ['Eventos', 0.6, 0.45], ['Internacional', 0.45, 0.3], ['Indicação', 0.95, 0.75]];
  ch.forEach((c, i) => {
    const y = py + 1.05 + i * 0.5;
    line(s, px + 0.35, y - 0.06, pw - 0.7, 0, '2A2A2C');
    T(s, c[0], { s: 11.5, c: 'FFFFFF', x: px + 0.35, y: y + 0.06, w: 2.1, h: 0.26 });
    rect(s, px + 2.55, y + 0.1, 1.7 * c[1], 0.2, '6E6C6B');
    rect(s, px + 4.45, y + 0.1, 1.5 * c[2], 0.2, i === 4 ? LIME : 'CFCBC7');
  });
  T(s, 'Valores ilustrativos. Os dados reais entram a partir da referência inicial.', { s: 10, c: DG, italic: true, x: px + 0.35, y: py + ph - 0.42, w: 5.6, h: 0.25 });
};

S.comoB = (s, ctx) => {
  bg(s, 'light'); chrome(s, ctx);
  crumb(s, 'FRENTE B', 'MÉTODO DE ENTREGA');
  head(s, 'Ciclos de melhoria e experimentação', 'A cada duas ou três semanas, priorizamos uma hipótese, acompanhamos o teste e avaliamos o resultado.');
  mono(s, 'UM CICLO  ·  DUAS A TRÊS SEMANAS', X0, 2.68, 5, G1, 7.5, 1.2);
  mono(s, 'EXEMPLO  ·  NEWSLETTER', 7.43, 2.68, 5, G1, 7.5, 1.2, 'right');
  const seg = [[2.6, 'Analisar', '≈ 2 DIAS', INK, 'FFFFFF', 'Leitura dos dados e do painel.', 'Hoje a newsletter converte 4,2% das visitas.'],
    [3.0, 'Definir hipótese', '≈ 2 DIAS', '59595A', 'FFFFFF', 'Uma mudança e uma meta por teste.', 'Testar se reduzir de 9 para 3 campos eleva a conversão, com potencial de até 9,9%.'],
    [4.4, 'Implementar', '≈ 6 DIAS', 'CDC7C1', INK, 'Implementação, validação de qualidade e teste no ar.', 'Novo formulário em teste A/B, com as equipes de site e TI.'],
    [3, 'Avaliar', '≈ 3 DIAS', LIME, INK, 'Resultado avaliado e decisão registrada.', 'Ampliar, ajustar ou encerrar o teste; o próximo entra na fila.']];
  const tot = 13; let x = X0;
  seg.forEach(g => {
    const w = CW * g[0] / tot;
    rect(s, x, 2.98, w - 0.04, 0.62, g[3]);
    T(s, g[1], { f: H, s: 13, b: true, c: g[4], x: x + 0.14, y: 3.05, w: w - 0.25, h: 0.26 });
    mono(s, g[2], x + 0.14, 3.33, w - 0.25, g[4] === INK ? G1 : DG, 6.5, 0.9);
    line(s, x, 3.75, 0, 1.25, LINE);
    T(s, g[5], { s: 11, b: true, x: x + 0.14, y: 3.8, w: w - 0.3, h: 0.5, ls: 1.1 });
    T(s, [run('Ex.: ', { bold: true, color: INK }), run(g[6], { color: G1 })], { s: 10, x: x + 0.14, y: 4.36, w: w - 0.3, h: 0.68, ls: 1.12 });
    x += w;
  });
  line(s, X0, 5.2, CW, 0, INK);
  mono(s, 'PRIMEIROS TESTES PREVISTOS  ·  EXPERIMENTOS E MELHORIAS DO DISCOVERY', X0, 5.4, 7, G1, 7.5, 1.2);
  T(s, [run('≈ 15 ciclos ', { bold: true, color: INK }), run('estimados em 2027', { color: G1 })], { f: H, s: 14, x: 8.43, y: 5.35, w: 4.0, h: 0.3, a: 'right' });
  pills(s, ['Newsletter com 3 campos', 'Newsletter após a introdução', 'Convite ao fim dos artigos', 'Contato do sócio centralizado', 'Banner de assinatura', 'Links e QR code nos canais', 'Automação de e-mails'], X0, 5.72, XR);
};

S.portfolio = (s, ctx) => {
  bg(s, 'light'); chrome(s, ctx);
  crumb(s, 'FRENTE C', 'STRATEGIC IMPLEMENTATION & GOVERNANCE  ·  EXECUÇÃO E CONTINUIDADE');
  if (ctx.exec) refChip(s, ctx, 'portfolio'); else chip(s, 'DIAGNÓSTICO 2026', '· P. 83 A 85');
  head(s, 'Portfólio de projetos', 'Os oito projetos do Discovery em três ondas. Experimentos e melhorias seguem nos ciclos da Frente B.');
  const waves = [['ONDA 1', 'Estruturação inicial', 'prioridades e prazos definidos', [['P01', 'Analista de Pipeline', 'A', 'Pré-venda e registro no CRM'], ['P02', 'Camada de dados e tags', 'B', 'Coleta, eventos, GA4 e CRM'], ['P05', 'SEO e busca com IA', 'B', 'Tráfego qualificado e presença em IA']]],
    ['ONDA 2', 'Pilotos', 'em uma prática, com critérios de validação', [['P03', 'Lead score via IA', 'A', 'Classificação ABC na entrada, com dossiê'], ['P07', 'Lead via WhatsApp', 'A', 'Dossiê da oportunidade via Dynamics 365'], ['P06', 'NPS', 'B', 'Duas perguntas ao encerrar o caso'], ['P08', 'Lead scoring', 'B', 'Sinais somados por conta, com alerta']]],
    ['ONDA 3', 'Expansão', 'ampliação dos pilotos aprovados', [['P04', 'Enriquecimento via IA', 'A·B', 'Dados públicos antes da classificação'], ['', 'Ampliação dos pilotos aprovados', '', 'Conforme a avaliação de cada piloto']]]];
  const w = CW / 3;
  waves.forEach((wv, i) => {
    const x = X0 + i * w, pw = w - 0.35;
    if (i === 0) rect(s, x - 0.15, 2.66, pw + 0.3, 3.5, TINT);
    mono(s, wv[0], x, 2.8, 2, G1, 7.5, 1.2);
    T(s, wv[1], { f: H, s: 21, b: true, x, y: 3.0, w: pw, h: 0.4, cs: -0.6 });
    T(s, wv[2], { s: 10.5, c: G1, italic: true, x, y: 3.42, w: pw, h: 0.25 });
    wv[3].forEach((p, j) => {
      const y = 3.78 + j * 0.59;
      line(s, x, y, pw, 0, i === 0 ? G3 : LINE);
      if (p[0]) { rect(s, x, y + 0.12, 0.5, 0.26, INK); T(s, p[0], { f: M, s: 8, b: true, c: 'FFFFFF', x, y: y + 0.16, w: 0.5, h: 0.18, a: 'center' }); }
      const tx = x + (p[0] ? 0.65 : 0);
      T(s, p[1], { s: 11.5, b: true, x: tx, y: y + 0.1, w: pw - (tx - x) - 0.3, h: 0.24 });
      T(s, p[3], { s: 9.5, c: G1, x: tx, y: y + 0.33, w: pw - (tx - x) - 0.1, h: 0.2 });
      if (p[2]) mono(s, p[2], x + pw - 0.35, y + 0.15, 0.35, G1, 7, 0.6, 'right');
    });
  });
  rect(s, X0, 6.28, CW, 0.6, INK);
  mono(s, 'DENTRO DOS HONORÁRIOS', X0 + 0.28, 6.5, 2.5, LIME, 7.5, 1.2);
  T(s, [run('A Velora atua nos oito projetos como parte do trabalho mensal. ', { bold: true, color: 'FFFFFF' }), run('Orçamento à parte só para parceiros, terceiros e ferramentas.', { color: DG })],
    { s: 11.5, x: 3.08, y: 6.28, w: 9.2, h: 0.6, v: 'middle' });
};

S.comoC = (s, ctx) => {
  bg(s, 'light'); chrome(s, ctx);
  crumb(s, 'FRENTE C', 'MÉTODO DE ENTREGA');
  head(s, 'Implantação e acompanhamento dos projetos', 'Quatro etapas, com responsabilidades complementares entre Velora, Lefosse e equipe técnica.');
  const lx = 3.0, cw = (XR - lx) / 4;
  const stg = ['Especificar', 'Implementar', 'Validar', 'Ativar'];
  stg.forEach((n, i) => {
    const x = lx + i * cw;
    mono(s, '0' + (i + 1), x + 0.12, 2.68, 0.4, G1, 7.5, 0.8);
    T(s, n, { f: H, s: 16, b: true, x: x + 0.12, y: 2.86, w: cw - 0.3, h: 0.3, cs: -0.3 });
    s.addShape('diamond', { x: x + cw - 0.13, y: 3.2, w: 0.2, h: 0.2, fill: { color: LIME }, line: { color: INK, width: 0.75 } });
  });
  line(s, X0, 3.3, XR - X0 - 0.12, 0, INK, 1);
  mono(s, '◆ CONCLUSÃO DA ETAPA', X0, 3.02, 2, G1, 6.5, 0.9);
  const lanes = [['VELORA', ['Inventário, taxonomia e requisitos.', 'Coordena e acompanha.', 'Valida cobertura e qualidade dos eventos.', 'Leitura e recomendações.']],
    ['LEFOSSE', ['Valida escopo e prioridade.', 'Mobiliza áreas e aprova orçamentos externos.', 'Valida a entrega.', 'Usa os dados nas decisões.']],
    ['TI OU FORNECEDOR', ['Valida a arquitetura.', 'Executa as alterações técnicas.', 'Corrige divergências.', 'Mantém a implementação.']]];
  lanes.forEach((l, j) => {
    const y = 3.48 + j * 0.72;
    if (j % 2 === 0) rect(s, X0, y, CW, 0.66, 'EFEAE5');
    mono(s, l[0], X0 + 0.15, y + 0.25, 1.9, INK, 7.5, 1.0);
    l[1].forEach((t, i) => {
      const x = lx + i * cw;
      s.addShape('ellipse', { x: x + 0.12, y: y + 0.29, w: 0.08, h: 0.08, fill: { color: INK }, line: { type: 'none' } });
      T(s, t, { s: 10.5, x: x + 0.3, y: y + 0.11, w: cw - 0.4, h: 0.45, v: 'middle', ls: 1.1 });
    });
  });
  const by = 3.48 + 3 * 0.72 + 0.06;
  rect(s, X0, by, CW, 0.66, INK);
  mono(s, 'CONCLUÍDO QUANDO', X0 + 0.15, by + 0.25, 1.9, LIME, 7.5, 1.0);
  ['Escopo aprovado.', 'Eventos publicados.', 'Evidência de qualidade.', 'Responsáveis usando os dados.'].forEach((t, i) => {
    T(s, t, { s: 11, b: true, c: 'FFFFFF', x: lx + i * cw + 0.3, y: by + 0.12, w: cw - 0.4, h: 0.42, v: 'middle' });
  });
  T(s, [run('Exemplo: camada de dados (P02). ', { bold: true, color: INK }), run('Growth define, Projetos coordena e TI executa. As 15h cobrem a atuação da Velora; o desenvolvimento por terceiros é orçado à parte.', { color: G1 })],
    { s: 10, x: X0, y: 6.5, w: CW, h: 0.25 });
};

S.cronograma = (s, ctx) => {
  bg(s, 'light'); chrome(s, ctx);
  crumb(s, cc(ctx), 'CRONOGRAMA');
  head(s, 'Cronograma 2027', 'Uma sequência de implantação ao longo do ano, com revisões trimestrais de prioridades e resultados.');
  const mo = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];
  const gx = 4.2, gw = XR - gx, cw = gw / 12;
  mo.forEach((m, i) => mono(s, m, gx + i * cw, 2.65, cw, G1, 7.5, 0.8));
  const rows = [['A · Funil e Analista', 'P01 · P03 · P07', [[0, 2, 'Desenho', 1], [2, 5, 'Piloto', 0], [5, 12, 'Adoção e expansão', 0]]],
    ['A · Radar ABM', 'POC', [[0, 3, 'POC', 1], [3, 4, 'Decisão', 2], [4, 12, 'Continuidade, se aprovada', 0]]],
    ['B · Visibilidade e conversão', 'P05 · EXPERIMENTOS', [[0, 2, 'Referência inicial', 1], [2, 12, 'Ciclos de teste contínuos', 0]]],
    ['B · Relacionamento e dados', 'P02 · P06 · P08', [[0, 3, 'Desenho', 1], [3, 6, 'Pilotos', 0], [6, 12, 'Evolução', 0]]],
    ['C · Portfólio', 'P01 A P08', [[0, 3, 'Estruturação inicial', 1], [3, 6, 'Pilotos', 0], [6, 12, 'Expansão', 0]]]];
  rows.forEach((r, i) => {
    const y = 2.92 + i * 0.64;
    line(s, X0, y + 0.58, CW, 0, LINE);
    T(s, r[0], { f: H, s: 14, b: true, x: X0, y: y + 0.07, w: 3.1, h: 0.28, cs: -0.2 });
    mono(s, r[1], X0, y + 0.36, 3, G1, 7, 0.8);
    r[2].forEach(b => {
      const fill = b[3] === 1 ? INK : b[3] === 2 ? LIME : 'E4DED8';
      rect(s, gx + b[0] * cw + 0.03, y + 0.09, (b[1] - b[0]) * cw - 0.06, 0.4, fill);
      T(s, b[2], { s: 9.5, b: true, c: b[3] === 1 ? 'FFFFFF' : INK, x: gx + b[0] * cw + 0.03, y: y + 0.09, w: (b[1] - b[0]) * cw - 0.06, h: 0.4, a: 'center', v: 'middle' });
    });
  });
  const gy = 2.92 + 5 * 0.64 + 0.15;
  mono(s, 'REVISÕES TRIMESTRAIS', X0, gy + 0.1, 3, G1, 7.5, 1.2);
  [3, 6, 9, 12].forEach((m, i) => {
    const x = gx + m * cw - cw * 0.85;
    rect(s, x, gy, cw * 0.8, 0.38, LIME);
    T(s, 'Q' + (i + 1), { f: H, s: 12, b: true, x, y: gy + 0.08, w: cw * 0.8, h: 0.22, a: 'center' });
  });
  T(s, 'Sequência indicativa a partir de janeiro.', { s: 10, c: G1, italic: true, x: X0, y: gy + 0.38, w: 3.0, h: 0.22 });
};

S.equipe = (s, ctx) => {
  bg(s, 'light'); chrome(s, ctx);
  crumb(s, cc(ctx), 'EQUIPE E GOVERNANÇA');
  head(s, 'Equipe e governança', 'Um trabalho conjunto, com responsabilidades claras dos dois lados.');
  const cols = [['VELORA', 'Estratégia e execução', [['Bernardo Costa', 'Estratégia, inteligência de mercado e coordenação.'], ['Everton Henke', 'Growth, dados e experimentação.'], ['Leonardo Wartha', 'RevOps e desenvolvimento inicial do Analista.'], ['Stephanie', 'Gestão do projeto.']]],
    ['LEFOSSE', 'Liderança e decisões', [['Camila', 'Diretoria e decisões estratégicas.'], ['Daniela', 'Coordenação de Marketing.'], ['Gerência Comercial', 'Funil, Analista e práticas.'], ['Dados e TI', 'Arquitetura e implantação técnica.']]],
    ['GOVERNANÇA', 'Rotina de acompanhamento', [['Semanal · 45 minutos', 'Prioridades, horas do mês e decisões.'], ['Até 4h · primeira resposta', 'Em horário útil; não é prazo de resolução.'], ['Mensal · diretoria', 'Resultados, painel e achados.'], ['Trimestral · revisão de rota', 'Prioridades, metas e próximo ciclo.']]]];
  const w = CW / 3;
  cols.forEach((c, i) => {
    const x = X0 + i * w, pw = w - 0.45;
    if (i > 0) line(s, x - 0.22, 2.65, 0, 4.0, G3);
    mono(s, c[0], x, 2.65, 3, G1, 7.5, 1.2);
    T(s, c[1], { f: H, s: 17, b: true, x, y: 2.88, w: pw, h: 0.32, cs: -0.3 });
    line(s, x, 3.3, pw, 0, INK);
    c[2].forEach((p, j) => {
      const y = 3.42 + j * 0.8;
      T(s, p[0], { f: H, s: 14, b: true, x, y, w: pw, h: 0.28, cs: -0.2 });
      T(s, p[1], { s: 11, c: G1, x, y: y + 0.3, w: pw, h: 0.42 });
      if (j < 3) line(s, x, y + 0.72, pw, 0, LINE);
    });
  });
};

S.conta = (s, ctx) => {
  bg(s, 'foco'); chrome(s, ctx, true);
  crumb(s, cc(ctx), 'OPORTUNIDADE DE RETORNO', true);
  if (ctx.exec) chip(s, 'COMPLETA', '· SLIDE ' + ctx.ref.conta + ' E APÊNDICE A3', true); else chip(s, 'APÊNDICE', 'A3 · CENÁRIOS DE RETORNO', true);
  head(s, 'O potencial econômico da expansão entre práticas', 'Uma diferença de 282 horas anuais entre as medianas de clientes atendidos por uma e por duas práticas.', true, { w: 7.6, two: true, sw: 7.4 });
  T(s, 'Os clientes atendidos por uma prática têm mediana de 119 horas por ano; entre os atendidos por duas, a mediana é de 401 horas. Há 1.123 clientes na primeira condição. A partir da hora efetiva, podemos estimar o potencial econômico das iniciativas de expansão.',
    { s: 12.5, c: 'E4E1DE', x: X0, y: 3.35, w: 6.7, h: 1.6, ls: 1.22 });
  const bx = 8.9, base = 5.25, sc = 2.4 / 401;
  [[119, '1 PRÁTICA', '59595A'], [401, '2 PRÁTICAS', LIME]].forEach((b, i) => {
    const h = b[0] * sc, x = bx + i * 1.75;
    rect(s, x, base - h, 1.2, h, b[2]);
    T(s, b[0] + 'h', { f: H, s: 22, b: true, c: 'FFFFFF', x, y: base - h - 0.45, w: 1.2, h: 0.4, a: 'center' });
    mono(s, b[1], x - 0.2, base + 0.1, 1.6, DG, 7.5, 0.8, 'center');
  });
  T(s, '+282h', { f: H, s: 14, b: true, c: LIME, x: 11.9, y: 2.8, w: 0.9, h: 0.3 });
  line(s, X0, 5.75, CW, 0, '3A3A3C');
  const k = [['3,4×', 'mediana de horas com duas práticas'], ['1.123', 'clientes com uma única prática'], ['R$ 1,0 mi', 'mídia equivalente estimada (Google)'], ['R$ 384 mil', 'investimento anual']];
  k.forEach((v, i) => {
    const x = X0 + i * (CW / 4);
    T(s, v[0], { f: H, s: 24, b: true, c: i === 3 ? 'FFFFFF' : LIME, x, y: 5.9, w: 2.7, h: 0.45, cs: -0.6 });
    T(s, v[1], { s: 11, c: DG, x, y: 6.38, w: 2.6, h: 0.3 });
  });
};

S.investimento = (s, ctx) => {
  bg(s, 'bone'); chrome(s, ctx);
  crumb(s, cc(ctx), 'INVESTIMENTO');
  if (!ctx.exec) chip(s, 'APÊNDICE', 'A1 E A2 · CONDIÇÕES E PROGRAMA');
  head(s, 'Investimento', 'O mesmo investimento mensal de 2026, agora com atuação em três frentes complementares.');
  marker(s, 'R$ 32 mil', { s: 62, x: X0, y: 2.7, h: 1.05, cs: -2.4, w: 4.1 });
  T(s, 'por mês  ·  R$ 384 mil em 12 meses', { f: H, s: 17, b: true, x: X0, y: 3.88, w: 6, h: 0.35 });
  line(s, 7.6, 2.72, 4.83, 0, INK);
  T(s, '50h', { f: H, s: 48, b: true, x: 7.6, y: 2.82, w: 3, h: 0.85, cs: -1.6 });
  T(s, 'por mês, 600 no ano. Reuniões, governança, projetos e implantação da POC incluídos.', { s: 12.5, c: G1, x: 7.6, y: 3.7, w: 4.7, h: 0.55, ls: 1.15 });
  const rows = [['2026', 'Discovery Lefosse', 'Diagnóstico e direcionamento estratégico: como a Lefosse gera negócios e onde pode crescer.', G1],
    ['2027', 'Strategic Growth Partnership', 'Comercial, Growth e Projetos, com a implantação da POC do Radar ABM.', INK]];
  mono(s, 'MESMO INVESTIMENTO MENSAL, ATUAÇÃO AMPLIADA', X0, 4.62, 6, G1, 7.5, 1.2);
  rows.forEach((r, i) => {
    const y = 4.92 + i * 0.68;
    line(s, X0, y, CW, 0, i === 0 ? INK : 'C9C3BD');
    T(s, r[0], { f: H, s: 22, b: true, c: i === 0 ? G2 : INK, x: X0, y: y + 0.12, w: 1.1, h: 0.42, cs: -0.6 });
    T(s, r[1], { f: H, s: 14, b: true, c: r[3], x: 2.3, y: y + 0.19, w: 3.3, h: 0.3 });
    T(s, r[2], { s: 11.5, c: G1, x: 5.75, y: y + 0.13, w: 6.6, h: 0.5, ls: 1.12 });
  });
  line(s, X0, 6.28, CW, 0, 'C9C3BD');
  T(s, [run('Dentro dos honorários: ', { bold: true, color: INK }), run('atuação em todos os projetos e implantação da POC.  ', { color: G1 }),
    run('Orçados à parte pela Lefosse: ', { bold: true, color: INK }), run('Analista, parceiros, ferramentas e conectores de dados.', { color: G1 })],
    { s: 10.5, x: X0, y: 6.42, w: CW, h: 0.28 });
};

S.canvas = (s, ctx) => {
  bg(s, 'light'); chrome(s, ctx);
  crumb(s, cc(ctx), 'STRATEGIC GROWTH PARTNERSHIP 2027');
  head(s, 'Canvas de estratégia e execução 2027', 'A visão integrada do trabalho: objetivos, entregas, responsabilidades e indicadores.');
  rect(s, X0, 2.56, CW, 0.6, INK);
  mono(s, 'AMBIÇÃO', X0 + 0.22, 2.78, 1.2, LIME, 7.5, 1.2);
  T(s, 'Consolidar a Lefosse como referência em inteligência de mercado, desenvolvimento comercial e contribuição do marketing na advocacia full service.',
    { f: H, s: 12.5, b: true, c: 'FFFFFF', x: 2.35, y: 2.56, w: 9.85, h: 0.6, v: 'middle', ls: 1.05 });
  const y2 = 3.24, h2 = 2.42, ws = [2.25, 2.3, 2.3, 2.3, 2.28];
  const xs = []; ws.reduce((acc, w) => { xs.push(acc); return acc + w; }, X0);
  const lab = (t, x, y, c) => mono(s, t, x, y, 2.2, c || G2, 6.5, 0.9);
  rect(s, xs[0], y2, ws[0] - 0.06, h2, TINT);
  lab('DESAFIOS 2027', xs[0] + 0.15, y2 + 0.15, G1);
  ['Visibilidade limitada das oportunidades e de sua origem.', 'Potencial de ampliar os contatos gerados pelos canais.', 'Implementação das recomendações priorizadas.'].forEach((t, i) => {
    T(s, '0' + (i + 1), { f: H, s: 13, b: true, c: G3, x: xs[0] + 0.15, y: y2 + 0.44 + i * 0.64, w: 0.4, h: 0.3 });
    T(s, t, { s: 9.5, b: true, x: xs[0] + 0.52, y: y2 + 0.45 + i * 0.64, w: ws[0] - 0.72, h: 0.55, ls: 1.08 });
  });
  const fr = [['FRENTE A', 'Business Development\n& Intelligence', 'Funil acompanhado e oportunidades entre práticas.', 'Desenho, piloto, adoção e expansão.', 'Funil acordado · Analista em rotina · plano de carteira · POC do Radar'],
    ['FRENTE B', 'Digital Marketing\n& Growth', 'Ampliar a contribuição dos canais e medir resultados.', 'Ciclos de teste a cada 2 a 3 semanas.', 'Camada de dados · painel mensal · experimentos · SEO e busca com IA'],
    ['FRENTE C', 'Strategic Implementation\n& Governance', 'Conduzir a implantação dos oito projetos priorizados.', 'Quatro etapas por projeto, 15h por mês nos honorários.', 'Onda 1: P01, P02, P05 · Onda 2: pilotos · Onda 3: expansão']];
  fr.forEach((f, i) => {
    const x = xs[i + 1], w = ws[i + 1] - 0.06, tx = x + 0.15, tw = w - 0.28;
    rect(s, x, y2, w, h2, 'FFFFFF', LINE);
    lab(f[0], tx, y2 + 0.15, INK);
    T(s, f[1], { f: H, s: 10.5, b: true, x: tx, y: y2 + 0.32, w: tw, h: 0.38, ls: 1.0, cs: -0.2 });
    lab('OBJETIVO', tx, y2 + 0.8); T(s, f[2], { s: 9, x: tx, y: y2 + 0.95, w: tw, h: 0.32, ls: 1.02 });
    lab('MÉTODO', tx, y2 + 1.33); T(s, f[3], { s: 9, x: tx, y: y2 + 1.48, w: tw, h: 0.32, ls: 1.02 });
    lab('ENTREGAS', tx, y2 + 1.86); T(s, f[4], { s: 8.5, c: G1, x: tx, y: y2 + 2.01, w: tw, h: 0.38, ls: 1.02 });
  });
  const xi = xs[4], wi = ws[4];
  rect(s, xi, y2, wi, h2, INK);
  lab('DEZEMBRO 2027 · AS 5 QUESTÕES', xi + 0.15, y2 + 0.15, LIME);
  [['Marketing como ativo', 'Contribuição nos mandatos'], ['Retorno dos canais', 'Painel mensal por canal'], ['Funil visível', '90% das propostas no CRM'],
   ['Canais que geram contatos', 'Leads com origem registrada'], ['Melhoria contínua', 'Testes todos os meses']].forEach((t, i) => {
    const y = y2 + 0.42 + i * 0.395;
    mono(s, '0' + (i + 1), xi + 0.15, y + 0.02, 0.3, LIME, 7, 0.8);
    T(s, t[0], { s: 9, b: true, c: 'FFFFFF', x: xi + 0.45, y, w: wi - 0.5, h: 0.18 });
    T(s, t[1], { s: 8.5, c: DG, x: xi + 0.45, y: y + 0.17, w: wi - 0.5, h: 0.18 });
  });
  const y3 = 5.74, h3 = 1.14, w3 = [4.43, 2.3, 2.3, 2.4];
  const x3 = []; w3.reduce((acc, w) => { x3.push(acc); return acc + w; }, X0);
  rect(s, x3[0], y3, w3[0] - 0.06, h3, 'FFFFFF', LINE);
  lab('MARCOS TRIMESTRAIS', x3[0] + 0.15, y3 + 0.13, INK);
  [['Q1', 'Referência inicial, funil e POC no ar.'], ['Q2', 'Decisão do Radar e pilotos.'], ['Q3', 'Adoção e expansão.'], ['Q4', 'Painel e plano 2028.']].forEach((q, i) => {
    const qx = x3[0] + 0.15 + i * 1.04;
    rect(s, qx, y3 + 0.36, 0.34, 0.2, LIME);
    T(s, q[0], { f: H, s: 9, b: true, x: qx, y: y3 + 0.37, w: 0.34, h: 0.18, a: 'center' });
    T(s, q[1], { s: 8.5, c: G1, x: qx, y: y3 + 0.62, w: 0.95, h: 0.48, ls: 1.05 });
  });
  rect(s, x3[1], y3, w3[1] - 0.06, h3, 'FFFFFF', LINE);
  lab('GOVERNANÇA', x3[1] + 0.15, y3 + 0.13, INK);
  ['Semanal · prioridades e horas', 'Mensal · diretoria e painel', 'Trimestral · revisão de prioridades'].forEach((t, i) => T(s, t, { s: 9, x: x3[1] + 0.15, y: y3 + 0.38 + i * 0.24, w: w3[1] - 0.3, h: 0.22 }));
  rect(s, x3[2], y3, w3[2] - 0.06, h3, LIME);
  lab('INVESTIMENTO', x3[2] + 0.15, y3 + 0.13, INK);
  T(s, 'R$ 32 mil/mês', { f: H, s: 17, b: true, x: x3[2] + 0.15, y: y3 + 0.31, w: w3[2] - 0.3, h: 0.34, cs: -0.5 });
  T(s, 'R$ 384 mil no ano · 50h por mês · projetos e POC incluídos', { s: 8.5, x: x3[2] + 0.15, y: y3 + 0.68, w: w3[2] - 0.35, h: 0.4, ls: 1.05 });
  rect(s, x3[3], y3, w3[3], h3, 'FFFFFF', LINE);
  lab('PRÓXIMOS PASSOS', x3[3] + 0.15, y3 + 0.13, INK);
  ['Discussão da proposta', 'Diretoria e comitê', 'Início do trabalho em janeiro'].forEach((t, i) => {
    mono(s, '0' + (i + 1), x3[3] + 0.15, y3 + 0.4 + i * 0.24, 0.3, G1, 7, 0.8);
    T(s, t, { s: 9, b: i === 2, x: x3[3] + 0.42, y: y3 + 0.37 + i * 0.24, w: w3[3] - 0.5, h: 0.22 });
  });
};

// ---------- appendix ----------
const ACH = ['Premissas e condições', 'O programa completo', 'Cenários de retorno', 'Radar ABM: caso, conectores e conformidade', 'Os primeiros 90 dias', 'Metas de Growth'];
S.apdiv = (s, ctx) => {
  bg(s, 'dark');
  s.addImage({ path: A + 'apendice.jpg', x: 8.33, y: 0, w: 5.0, h: 7.5 });
  chrome(s, ctx, true);
  T(s, [run('APÊNDICE', { color: 'FFFFFF' }), run('  /  DETALHES PARA CONSULTA', { color: DG })], { f: M, s: 8.5, x: X0, y: 1.03, w: 6, h: 0.2, cs: 1.4 });
  line(s, 0.72, 1.12, 0.18, 0, 'FFFFFF');
  T(s, 'A', { f: H, s: 150, b: true, c: 'FFFFFF', x: X0 - 0.08, y: 1.35, w: 3, h: 2.3, cs: -6, ls: 0.85 });
  T(s, 'Apêndice', { f: H, s: 46, b: true, c: 'FFFFFF', x: X0, y: 3.85, w: 6, h: 0.9, cs: -1.4 });
  ACH.forEach((n, i) => {
    T(s, [run('A' + (i + 1) + '   ', { fontFace: M, fontSize: 8, color: LIME }), run(n, { color: DG })], { s: 11.5, x: X0, y: 4.9 + i * 0.29, w: 6, h: 0.24 });
  });
};
function apHead(s, ctx, code, crumbTxt, ttl, sub) {
  bg(s, 'light'); chrome(s, ctx);
  crumb(s, code, crumbTxt);
  head(s, ttl, sub);
}
function simpleTable(s, hdr, rows, opts) {
  const bN = { type: 'none' }, bH = { type: 'solid', pt: 0.75, color: INK }, bL = { type: 'solid', pt: 0.5, color: LINE };
  const data = [hdr.map(h => ({ text: h, options: { fontFace: M, fontSize: 7.5, color: G1, charSpacing: 1, border: [bN, bN, bH, bN], margin: [0, 0.08, 0.07, 0], valign: 'bottom' } }))];
  rows.forEach(r => data.push(r.map((c, j) => ({ text: nb(c), options: { fontFace: j === 0 ? H : B, bold: j === 0, fontSize: j === 0 ? 12 : 11, color: j === 0 ? INK : G1, border: [bN, bN, bL, bN], margin: [0.07, 0.1, 0.07, 0], valign: 'middle' } }))));
  s.addTable(data, Object.assign({ x: X0, y: 2.65, w: CW }, opts));
}
S.a1 = (s, ctx) => {
  apHead(s, ctx, 'A1', 'PREMISSAS E CONDIÇÕES', 'Premissas e condições', 'Condições combinadas antes do início, com uma avaliação ao final do quarto mês.');
  simpleTable(s, ['TEMA', 'CONDIÇÃO'], [
    ['Metas', 'Propostas e condicionadas ao início do trabalho, à referência inicial, à elegibilidade dos registros e à adoção pelas equipes. Não são garantia de receita.'],
    ['Horas', '50 horas por mês, 600 no ano. 15 horas mensais reservadas para projetos; 10 horas mensais para a POC enquanto ela durar.'],
    ['Projetos', 'Atuação da Velora em todos os projetos dentro dos honorários (180 horas por ano). Orçamento próprio só para parceiros, terceiros e ferramentas.'],
    ['Execução técnica', 'Alterações em sistemas, site e integrações são executadas por TI ou fornecedor e aprovadas à parte pela Lefosse.'],
    ['POC do Radar ABM', 'Implantação sem custo adicional. Requer aprovação de Compliance para o uso de IA; conectores de dados licenciados têm custo próprio.'],
    ['Atendimento', 'Primeira resposta em até 4 horas em horário útil. Não é prazo de resolução.'],
    ['Comerciais', 'Condições comerciais finais a formalizar entre as partes.']],
    { colW: [2.6, 8.83], rowH: [0.32, 0.52, 0.5, 0.52, 0.5, 0.52, 0.42, 0.42] });
};
S.a2 = (s, ctx) => {
  apHead(s, ctx, 'A2', 'O PROGRAMA COMPLETO', 'O programa completo', 'O investimento da Velora e as decisões de contratação e implantação conduzidas pela Lefosse.');
  simpleTable(s, ['COMPONENTE', 'RESPONSÁVEL', 'CUSTO', 'QUANDO SE DECIDE'], [
    ['Equipe Velora, projetos e POC', 'Velora', 'R$ 32 mil por mês', 'Nesta proposta'],
    ['Analista de Pipeline', 'Contratação Lefosse', 'A definir com a Lefosse', 'Até o mês 2, com perfil desenhado pela Velora'],
    ['Parceiros, terceiros e ferramentas dos projetos', 'Lefosse, com apoio da Velora', 'Por projeto', 'Na especificação de cada projeto'],
    ['Conectores de dados do Radar ABM', 'Lefosse, após Compliance', 'Licença de cada fornecedor', 'Na configuração da POC'],
    ['Radar ABM após a POC', 'Velora e Lefosse', 'A definir', 'Avaliação ao final do quarto mês'],
    ['Mídia paga', 'Lefosse', 'Não prevista', 'Se algum teste pedir']],
    { colW: [3.55, 2.45, 2.2, 3.23], rowH: [0.32, 0.48, 0.48, 0.48, 0.48, 0.48, 0.48] });
  line(s, X0, 6.12, CW, 0, INK);
  T(s, [run('Dentro dos honorários: ', { bold: true, color: INK }), run('atuação nos oito projetos e implantação da POC. A Velora apoia a Lefosse na escolha e no orçamento de cada fornecedor.', { color: G1 })],
    { s: 12, x: X0, y: 6.28, w: CW, h: 0.3 });
};
S.a3 = (s, ctx) => {
  apHead(s, ctx, 'A3', 'CENÁRIOS DE RETORNO', 'Cenários econômicos de expansão entre práticas', 'Equivalências entre o investimento anual e a diferença de horas, conforme o valor por hora.');
  const rates = [800, 1000, 1200, 1500, 2000];
  simpleTable(s, ['VALOR POR HORA (HIPÓTESE)', 'VALOR BRUTO ANUAL ESTIMADO POR CLIENTE', 'EQUIVALÊNCIA AO INVESTIMENTO (CLIENTES)'], rates.map(r => {
    const add = 282 * r, n = 384000 / add;
    return ['R$ ' + r.toLocaleString('pt-BR'), 'R$ ' + Math.round(add / 1000).toLocaleString('pt-BR') + ' mil', n.toFixed(1).replace('.', ',')];
  }), { w: 8.2, colW: [2.4, 3.0, 2.8], rowH: [0.32, 0.45, 0.45, 0.45, 0.45, 0.45] });
  mono(s, 'PREMISSAS', 9.7, 2.7, 3, G1, 7.5, 1.2);
  T(s, '282 horas por ano: diferença entre as medianas de clientes atendidos por uma e por duas práticas (119h e 401h).\n\nSimulação baseada na diferença entre medianas, não em uma medição longitudinal do efeito do cross-selling.\n\nHoras não equivalem a faturamento ou margem. Os valores fracionários são equivalências matemáticas.',
    { s: 10.5, c: G1, x: 9.7, y: 3.0, w: 2.73, h: 3.5, ls: 1.18 });
};
S.a4 = (s, ctx) => {
  apHead(s, ctx, 'A4', 'RADAR ABM', 'Radar ABM: caso, conectores e conformidade', 'Exemplo de como uma mudança fiscal pode apoiar a análise de oportunidades pela prática de Tributário.');
  const st = [['Movimentação', 'Nova interpretação fiscal publicada.'], ['Fonte oficial', 'Documento, data, origem e evidência.'], ['Impacto', 'Setores e empresas potencialmente afetados.'],
    ['Carteira', 'Contas e práticas pertinentes.'], ['Hipótese', 'Tese, evidência e grau de confiança.'], ['Avaliação', 'Tributário avalia a aplicabilidade e decide.']];
  st.forEach((k, i) => {
    const x = X0 + (i % 3) * 2.55, y = 2.7 + Math.floor(i / 3) * 1.08, last = i === 5;
    rect(s, x, y, 2.4, 1.0, last ? INK : 'E4DED8');
    mono(s, '0' + (i + 1), x + 0.18, y + 0.13, 0.4, last ? LIME : G1, 7, 0.8);
    T(s, k[0], { f: H, s: 13, b: true, c: last ? 'FFFFFF' : INK, x: x + 0.18, y: y + 0.3, w: 2.1, h: 0.25 });
    T(s, k[1], { s: 9.5, c: last ? DG : G1, x: x + 0.18, y: y + 0.56, w: 2.1, h: 0.38, ls: 1.08 });
  });
  const cy = 4.98;
  line(s, X0, cy, 7.6, 0, INK);
  mono(s, 'FONTES PÚBLICAS  ·  SEM CUSTO', X0, cy + 0.15, 4, G1, 7.5, 1.2);
  T(s, 'DOU · Receita Federal · CARF · STF e STJ · DataJud (CNJ) · CVM', { f: H, s: 12, b: true, x: X0, y: cy + 0.38, w: 7.6, h: 0.26 });
  line(s, X0, cy + 0.78, 7.6, 0, LINE);
  mono(s, 'CONECTORES LICENCIADOS  ·  CUSTO À PARTE  ·  EXEMPLOS A AVALIAR', X0, cy + 0.93, 7, G1, 7.5, 1.2);
  [['Processos e diários oficiais', 'Jusbrasil · Escavador · Digesto'], ['Dados cadastrais e societários, com base legal na LGPD', 'Neoway · BigDataCorp'], ['Notícias regulatórias e tributárias', 'JOTA PRO · Valor PRO']].forEach((r, i) => {
    const y = cy + 1.16 + i * 0.26;
    T(s, r[0], { s: 10.5, c: G1, x: X0, y, w: 3.9, h: 0.22 });
    T(s, r[1], { s: 10.5, b: true, x: X0 + 3.95, y, w: 3.65, h: 0.22 });
  });
  rect(s, 8.95, 2.7, 3.48, 4.2, INK);
  mono(s, 'COMPLIANCE E CONFORMIDADE', 9.2, 2.95, 3.1, LIME, 7.5, 1.0);
  T(s, [run('Antes da POC: ', { bold: true, color: 'FFFFFF' }), run('aprovação de Compliance para o uso de IA e para cada conector de dados.', { color: 'E4E1DE' })],
    { s: 10.5, x: 9.2, y: 3.25, w: 3.0, h: 0.75, ls: 1.18 });
  T(s, 'Uso interno de inteligência, com critérios de fontes, privacidade e revisão jurídica a validar com a Lefosse, à luz do Provimento 205/2021 da OAB e da LGPD.',
    { s: 10.5, c: 'E4E1DE', x: 9.2, y: 4.05, w: 3.0, h: 1.3, ls: 1.18 });
  T(s, 'Sem abordagem automática nem captação ativa: cada hipótese passa pelo sócio responsável.', { s: 10.5, c: 'E4E1DE', x: 9.2, y: 5.3, w: 3.0, h: 0.8, ls: 1.18 });
};
S.a5 = (s, ctx) => {
  apHead(s, ctx, 'A5', 'OS PRIMEIROS 90 DIAS', 'Os primeiros 90 dias', 'Velora e Lefosse desenvolvem as bases do trabalho, iniciam os pilotos e avaliam os primeiros resultados.');
  simpleTable(s, ['FRENTE', '30 DIAS · ESTRUTURAR', '60 DIAS · ATIVAR', '90 DIAS · AVALIAR'], [
    ['A · Comercial', 'Perfil, critérios de funil e guia de atuação. Lefosse valida perfil e prática.', 'Integração e rotina-piloto. Lefosse mobiliza Analista e prática.', 'Leitura de registros e passagens. Lefosse decide ajustes.'],
    ['A · Radar ABM', 'Teses, contas e fontes. Lefosse escolhe práticas; Compliance avalia IA e conectores.', 'Exemplos em avaliação pelos especialistas.', 'Relatório de utilidade, base para a avaliação do quarto mês.'],
    ['B · Growth', 'Referência inicial, taxonomia e lista de testes. Lefosse indica TI.', 'Primeiros testes e especificações. Lefosse aprova prioridades.', 'Leitura inicial e metas. Próximos testes definidos em conjunto.'],
    ['C · Projetos', 'Mapa de ondas e escopo. Diretoria prioriza.', 'Especificações e orçamentos externos. Áreas definem recursos.', 'Revisão do portfólio. Diretoria valida a próxima onda.']],
    { colW: [2.0, 3.15, 3.14, 3.14], rowH: [0.32, 0.78, 0.78, 0.78, 0.78] });
};
S.a6 = (s, ctx) => {
  apHead(s, ctx, 'A6', 'METAS DE GROWTH', 'Metas de Growth', 'Metas de 2027 a partir dos indicadores de partida, a serem alinhadas no primeiro mês.');
  simpleTable(s, ['INDICADOR', 'HOJE', 'DEZEMBRO DE 2027'], [
    ['CTR orgânico geral', '1,3%', 'A definir no primeiro mês'], ['CTR do Radar Lefosse', '0,56%', 'A definir no primeiro mês'], ['Conversão da newsletter', '4,2%', 'Até 9,9% (hipótese a testar)'],
    ['Acessos com origem identificável', '59%', '90% (proposta, a confirmar)'], ['Leads com origem registrada no CRM', 'Sem registro estruturado', '90%']],
    { w: 9.6, colW: [4.2, 2.3, 3.1], rowH: [0.32, 0.5, 0.5, 0.5, 0.5, 0.5] });
  T(s, 'Metas alinhadas no primeiro mês, a partir da referência inicial.', { s: 11, c: G1, italic: true, x: X0, y: 5.85, w: 8, h: 0.3 });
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

const NAV_MAIN = ['01 CONTEXTO', '02 ARQUITETURA', '03 COMERCIAL', '04 GROWTH', '05 PROJETOS E EXECUÇÃO', '06 INVESTIMENTO', 'APÊNDICE'];
const SEC = ['01 Contexto', '02 Arquitetura', '03 Comercial', '04 Growth', '05 Projetos e execução', '06 Investimento'];
const mainIds = [
  ['cover', 0, 'Abertura'], ['resumo', 0, 'Abertura'], ['ambicao', 0, 'Abertura'],
  ['div1', 0], ['desafio', 0], ['retro', 0], ['achados', 0], ['frentes', 0],
  ['div2', 1], ['interdep', 1], ['arquitetura', 1], ['horas', 1], ['h180', 1],
  ['div3', 2], ['bdv', 2], ['funil', 2], ['analista', 2], ['carteira', 2], ['radar', 2], ['poc', 2], ['comoA', 2],
  ['div4', 3], ['growth', 3], ['descoberta', 3], ['mensuracao', 3], ['comoB', 3],
  ['div5', 4], ['portfolio', 4], ['comoC', 4], ['cronograma', 4], ['equipe', 4],
  ['div6', 5], ['conta', 5], ['investimento', 5], ['canvas', 5],
];
const mainSpec = mainIds.map(a => ({ id: a[0], ch: a[1], sec: a[2] || SEC[a[1]] }));
const REF = {}; mainSpec.forEach((it, i) => { REF[it.id] = String(i + 1).padStart(2, '0'); });
const apSpec = ['apdiv', 'a1', 'a2', 'a3', 'a4', 'a5', 'a6'].map((id, i) => ({ id, ch: 6, sec: 'Apêndice', pg: i === 0 ? 'A' : 'A' + i }));
const NAV_EXEC = ['01 CONTEXTO', '02 A PROPOSTA', '03 INVESTIMENTO'];
const execSpec = [['cover', 0], ['resumo', 0], ['desafio', 0], ['achados', 0], ['arquitetura', 1], ['carteira', 1], ['descoberta', 1], ['mensuracao', 1], ['portfolio', 1], ['conta', 2], ['investimento', 2], ['canvas', 2]]
  .map(a => ({ id: a[0], ch: a[1], sec: ['Contexto', 'A proposta', 'Investimento'][a[1]] }));

(async () => {
  if (mainSpec.length !== 35) throw new Error('main deck has ' + mainSpec.length);
  const out = process.argv[2];
  await buildDeck(out + '/Velora_Lefosse_2027_V10.pptx', mainSpec.concat(apSpec),
    { header: 'VELORA × LEFOSSE · PROPOSTA 2027', nav: NAV_MAIN, total: '35', exec: false, ref: REF, title: 'Velora × Lefosse · Proposta 2027' });
  await buildDeck(out + '/Velora_Lefosse_2027_V10_Executiva.pptx', execSpec,
    { header: 'VELORA × LEFOSSE · VERSÃO EXECUTIVA', nav: NAV_EXEC, total: '12', exec: true, ref: REF, title: 'Velora × Lefosse · Versão executiva' });
  console.log('built');
})();
