// Escreve as perguntas, os termos e a frase final na ficha notas/PONTE-CADERNO.md, copiados do código de cada atividade.
// Uso, da raiz: node lab3d/ferramentas/ficha.mjs             (atualiza a ficha)
//               node lab3d/ferramentas/ficha.mjs --conferir  (só compara; sai com 1 se alguma parte estiver velha)
import { readFileSync, writeFileSync } from 'node:fs';
const FICHA = 'notas/PONTE-CADERNO.md', EXP = 'lab3d/web/experiencias/';
const ler = (p) => readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const trecho = (s, de, ate, junto = true) => { const i = s.indexOf(de), j = s.indexOf(ate, i); if (i < 0 || j < 0) throw new Error('trecho não achado: ' + de); return s.slice(i, j + (junto ? ate.length : 0)); };
const fmt = (n, c = 0) => n.toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c });
const nada = () => {}, vazio = async () => {};
// objeto que aceita qualquer uso: faz o papel da cena 3D
const cena3d = () => new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'then' ? undefined : k === Symbol.iterator ? function* () {} : cena3d()), apply: () => cena3d(), construct: () => cena3d(), set: () => true });

function gravador() {   // guarda o que cada etapa mostra
  const etapas = [], termos = []; let atual; const els = {};
  const passo = (n, titulo, texto) => { atual = { n, titulo, texto, cartoes: [] }; etapas.push(atual); };
  const $ = (id) => (els[id] ??= { style: {}, classList: { toggle: nada, contains: nada, add: nada, remove: nada }, replaceChildren: nada, set textContent(v) { this.v = v; if (id === 'passo-n') this.n = parseInt(v, 10); if (id === 'passo-t') passo(els['passo-n'].n, v, ''); if (id === 'frase' && v) atual.frase = v; },
    get textContent() { return this.v; }, set innerHTML(v) { if (id === 'passo-i') atual.texto = v; if (id === 'frase') atual.frase = v; } });
  return { etapas, termos, passo, $, cartoes: async (c) => { atual.cartoes.push(...c); c.filter((x) => x.livre).forEach((x) => x.opcoes[1].ao?.()); },
    acao: async (t) => { atual.cartoes.push({ t: `Toque em "${t}".`, acao: true }); }, fonte: (t) => { atual.cartoes.push({ t: 'Fonte na tela', aviso: t }); },
    recado: (t) => { atual.cartoes.push({ t: 'Recado na tela', aviso: t }); },
    guardarTermos: (t) => { termos.push(...Object.entries(t).map(([k, v]) => ({ k, ...v }))); return (x) => x; } };
}
// planos em que a tela põe cada elemento: a atividade calcula pela imagem; valores lidos na atividade aberta (0 perto, 1 meio, 2 longe)
const PLANO_DE = { mirante: { mirante: 0, casas: 1, relevo: 2, ponte: 1 }, ponte: { cachoeira: 1, ponte: 0 } };
const LABS = {
  sol: { arquivo: 'sol/etapas.js', async rodar(src, EM, G) {
    const f = new Function('document', 'carrossel', 'termos', src.replace(/^import .*$/gm, '').replace('export function etapas', 'return function etapas'))({ getElementById: G.$ }, () => G.cartoes, G.guardarTermos);
    await f({ EM, tocar: nada, avisar: nada, vista: nada, hora: nada, mes: nada, manaus: nada, hu: { virar: nada, letras: nada }, trilhas: nada, meses: nada, ate: nada, ve: {}, livre: nada });
  } },
  coordenadas: { arquivo: 'globo/etapas.js', async rodar(src, EM, G) {
    const f = new Function('document', 'carrossel', 'termos', src.replace(/^import .*$/gm, '').replace('export function etapas', 'return function etapas'))({ getElementById: G.$ }, () => G.cartoes, G.guardarTermos);
    await f({ EM, tocar: nada, avisar: nada, ate: vazio, aviso: nada, falaLat: String, falaLon: String, textoLat: String, textoLon: String, BARCO: { lat: -20, lon: -30 }, cena: cena3d() });
  } },
  mapear: { arquivo: 'mapear/etapas.js', async rodar(src, EM, G) {
    const f = new Function('document', 'carrossel', 'termos', src.replace(/^import .*$/gm, '').replace('export function etapas', 'return function etapas'))({ getElementById: G.$ }, () => G.cartoes, G.guardarTermos);
    await f({ EM, tocar: nada, avisar: nada, ate: vazio, aviso: nada, cena: cena3d() });
  } },
  chuva: { arquivo: 'chuva/chuva.js', async rodar(src, EM, G) {
    const corpo = trecho(src, 'const marcar = termos({', '\n});') + trecho(src, 'const FRACAO =', 'const CENTROS', false) + trecho(src, 'const pct =', '\n')
      + trecho(src, '// ---------- etapa 1: apostar', '\netapaPrever();', false)
        .replace(/\n  (etapa\w+|terminar)\(\);\n\}/g, '\n  await $1();\n}').replace('function terminar()', 'async function terminar()') + '\nreturn etapaPrever();';
    const parcelas = ['mata', 'terra', 'asfalto'].map((tipo) => ({ tipo, medida: { barras: [{ val: {} }, { val: {} }] } }));
    const F = { $: G.$, EM, termos: G.guardarTermos, perguntar: G.cartoes, botao: G.acao, passo: G.passo, fonte: G.fonte, parcelas, certas: 0, total: 0, erros: [], avisar: nada, destacar: nada, chover: vazio, secar: vazio,
      esperar: vazio, tocar: nada, verVista: vazio, cobrir: nada, THREE: cena3d(), cena: cena3d(), VISTA: cena3d(), BUEIRO_X: [0, 0, 0], trechos: [], ORIGINAL: [] };
    await new Function(...Object.keys(F), corpo)(...Object.values(F));
  } },
  escala: { arquivo: 'mapa/escala.js', async rodar(src, EM, G) {
    const corpo = trecho(src, '// nomes dos lugares:', "\nif (EM) $('selo')", false).replace(/^const corta = .*$/m, "const corta = (i, z, de, r, para) => `${i}${z} ${de} → ${r} ${para}, com os zeros riscados`;")
      + `\netapaMedir();
      for (let n = 0; n < 200 && !acabou(); n++) { const a = arrastaveis; arrastaveis = []; if (a.length) await a[0].solto(); await new Promise((ok) => setImmediate(ok)); }`;
    const { num, lerNum } = await import('../web/experiencias/mapa/conta-escala.js');
    const F = { $: G.$, EM, THREE: cena3d(), num, lerNum, conta: (c) => ({ ...c, conta: true }), regua2: cena3d(), controles: cena3d(), L: 16, A: 12, treino: nada, acao: nada, LUGAR: ['Ponte Hercílio Luz', 'Capela do Bom Jesus'], perguntar: G.cartoes, botao: G.acao, passo: G.passo, instrucao: (t) => G.recado(t), acabou: () => !!G.etapas.at(-1)?.frase, avisar: nada, tocar: nada, retorno: nada,
      fixo: [], certas: 0, total: 0, erros: [], arrastaveis: [], iFolha: 0, noTerreno: false, CELULAR: false, DIST: 1 };
    for (const n of ['marcarLugar', 'apagarMarca', 'apagarMarcas', 'limparRotulos', 'rotulo', 'encostarRegua', 'apagarBlocos', 'desenharLinha', 'desenharCirculo', 'montarFaixa', 'reguaMapa', 'reguaGrupos', 'gruposDe', 'tirarFita', 'porFita', 'porAposta', 'quatroQuadros', 'tirarQuadros']) F[n] = nada;
    for (const n of ['virarPara', 'porBlocos', 'animar', 'verTerreno', 'voltarMesa', 'verDePerto']) F[n] = vazio;
    for (const n of ['alvo', 'pinos', 'pega', 'regua', 'faixa', 'faixaMalha', 'grupo', 'ordemPinos', 'F', 'matFolha', 'texFolha', 'PERTO', 'CENTRO', 'bussola', 'pilha', 'porQuadro']) F[n] = cena3d();
    await new (vazio.constructor)(...Object.keys(F), corpo)(...Object.values(F));
  } },
  anatomia: { arquivo: 'anatomia-da-terra/anatomia-da-terra.js', async rodar(src, EM, G) {
    const { KOLA_KM } = await import('../web/experiencias/anatomia-da-terra/camadas.js');
    const corpo = trecho(src, 'const marcar = termos({', '\n});') + trecho(src, 'const RELER =', '\nfunction aoSondar', false) + '\nreturn missao();';
    const F = { $: G.$, EM, KOLA_KM, fmt, termos: G.guardarTermos, perguntar: G.cartoes, mostrarPasso: (n, ti, tx) => G.passo(n + 1, ti, tx), avisaPai: nada, esperar: vazio, certas: 0, total: 0, erros: [] };
    await new Function(...Object.keys(F), corpo)(...Object.values(F));
  } },
  projecoes: { arquivo: 'projecoes/oficina-etapas.js', async rodar(src, EM, G) {
    const f = new Function('document', 'window', 'carrossel', 'termos', src.replace(/^import .*$/gm, '').replace('export function etapas', 'return function etapas'))({ getElementById: G.$ }, {}, () => (c) => G.cartoes(c.map((x) => ({ ...x, visual: undefined }))), G.guardarTermos);
    await f({ EM, tocar: nada, avisar: nada, cena: cena3d() });
  } },
  // o treino sorteia os números: na ficha entram só as questões reais. alem: fora da nota
  fusos: { arquivo: 'fusos/etapas.js', junto: ['fusos/extras.js', 'fusos/tempo.js'], soEM: true, async rodar(src, EM, G) {
    if (!EM) return;
    const T = await import('../web/experiencias/fusos/tempo.js'), limpo = (s) => s.replace(/^import .*$/gm, '').replace(/^export /gm, ''), conta = (c) => ({ ...c, conta: true });
    const carregar = (s, volta, F) => new Function(...Object.keys(F), ...Object.keys(T), `${limpo(s)}\nreturn ${volta};`)(...Object.values(F), ...Object.values(T));
    const F = { document: { getElementById: G.$, createElement: () => ({}) }, carrossel: () => (c) => G.cartoes(c.map((x) => ({ ...x, visual: undefined }))), contas: () => conta };
    const E = carregar(src, '{ TERMOS, pecas, etapas }', F); G.guardarTermos(E.TERMOS);
    await E.etapas({ tocar: nada, avisar: nada, marcar: String, de: 1, cena: cena3d() });
    const fim = G.etapas.pop(), alem = (sobre, titulo, texto, cartoes) => { G.passo(0, titulo, texto); G.etapas.at(-1).alem = sobre; return G.cartoes(cartoes.map((x) => ({ ...x, visual: undefined }))); };
    fim.frase = fim.cartoes[0].caderno;
    for (const a of Object.values(carregar(ler(EXP + 'fusos/extras.js'), 'assuntos', { ...F, pecas: E.pecas })({ cena: cena3d(), conta, tocar: nada }))) await alem('Para ir além', a.titulo, a.texto, a.cartoes());
    await alem('Treino', 'Questões de prova', 'Questões reais, com o texto encurtado.', T.PROVAS.map((q) => conta({ t: q.t, nota: q.nota, ajuda: q.passos.map((t) => ({ t })), passos: [{ p: 'O que mudou?', certo: q.mudou, opcoes: Object.entries(T.MUDOU) },
      { p: 'Hora da chegada', certo: q.certo, ...T.HORA, erros: q.erros }, { p: 'De que dia?', certo: q.dia.certo, opcoes: q.dia.opcoes.map((d) => [d, d]), ok: q.passos.join(' ') }] })));
    G.etapas.push(fim);
  } },
  paisagem: { arquivo: 'paisagem/panorama.js', async rodar(src, EM, G) {
    const corpo = trecho(src, 'const PLANOS = EM', 'const CORP', false) + trecho(src, 'const PERGUNTAS = [', '\n];') + trecho(src, 'function tituloDe(P) {', '\n}') + '\n' + trecho(src, 'function textoCachoeira()', '\n// -----', false)
      + '\nreturn { PLANOS, PERGUNTAS, tituloDe, textoCachoeira, textoPonte, frase: `' + trecho(src, "${EM ? 'Paisagem é", "'}") + '` };';
    const P = new Function('EM', 'dadosDe', corpo)(EM, (p) => ({ planoDe: PLANO_DE[p] }));
    let ponto = '';
    for (const q of P.PERGUNTAS) {
      if (q.ponto !== ponto) { ponto = q.ponto; G.passo(ponto === 'mirante' ? 1 : 2, ponto === 'mirante' ? 'Do mirante' : 'Da ponte', 'não tem'); }
      const fecho = q.id === 'ponte' ? P.textoPonte() : q.id === 'cachoeira-plano' ? P.textoCachoeira() : q.fecho;
      const opcoes = q.linhas ? q.linhas.map((l) => ({ t: `${l.t}: ${P.PLANOS[PLANO_DE[ponto][l.elem]]}`, certa: true })) : q.opcoes.map((o) => ({ t: o.t, certa: o.certo, erro: o.cod, explica: o.erro || (o.falta && `se faltar marcar: ${o.falta}`) }));
      G.cartoes([{ id: q.id, t: P.tituloDe(q), nota: q.sub, fixa: true, opcoes, como: q.linhas ? `uma escolha por linha, entre ${P.PLANOS.join(', ')}` : q.tipo === 'uma' ? 'uma opção certa' : 'marcar todas as certas', falta: q.falta, trocar: q.linhas && (q.id === 'ponte' ? ['plano-fixo', 'planos-trocados'] : ['planos-trocados']), fecho }]);
    }
    G.passo(2, 'Você terminou', ''); G.$('frase').innerHTML = P.frase;
  } },
};

const json = (c) => JSON.stringify({ ...c, segue: undefined });   // o texto do botão não muda a pergunta
const conta = (c) => (c.opcoes && !c.livre) || (c.conta && !c.acao);
// conta em passos (componentes/contas.js): cada linha com a resposta, os erros previstos e a frase da tela
const mostra = (p, v) => (p.opcoes ? p.opcoes.find((o) => o[0] === v)?.[1] : p.fmt ? p.fmt(v) : String(v));
const linhaConta = (p) => (p.fazer ? `- ${p.p} *(ação na cena)*${p.ok ? `<br>Tela: ${p.ok}` : ''}` : p.pronto ? `- ${p.p} ${p.pronto}` : p.livre ? `- ${p.p}: qualquer número vale.` : [`- ${p.p}${p.conta ? ` ${p.conta}` : ''} **${mostra(p, p.certo)}**${p.ok ? `<br>Tela: ${p.ok}` : ''}`,
  ...(p.erros || []).map((e) => `  - [errada] ${mostra(p, e.v)} · \`${e.erro}\`<br>Tela: ${e.t}`)].join('\n'));
function cartao(c) {
  if (c.aviso) return `**${c.t}:** ${c.aviso}`;
  const tipo = c.conta ? (c.acao ? ' *(ação com números; não conta como pergunta)*' : ' *(conta)*') : c.acao || c.aguarda ? ' *(ação; não conta como pergunta)*' : c.livre ? ' *(aposta; qualquer resposta vale e não conta)*' : c.opcoes ? '' : ' *(só leitura)*';
  const l = [`**${c.t}**${tipo}`, ''];
  if (c.id) l.push(`- Pergunta \`${c.id}\`; ${c.como}.`);
  if (c.nota) l.push(`- Recado na tela: ${c.nota}`);
  if (/<img/.test(c.visual)) l.push(`- Na tela: miniaturas dos mapas feitos pelo aluno (${[...c.visual.matchAll(/alt="">([^<]+)</g)].map((m) => m[1]).join(', ')}).`);
  else if (c.visual) l.push(`- ${/class="radio"/.test(c.visual) ? 'Rádio' : 'Exemplo na tela'}: ${c.visual.replace(/^<p class="radio"><b>Rádio<\/b> (.*)<\/p>$/, '$1')}`);
  if (c.conta) l.push(...c.passos.map(linhaConta));
  if (c.ajuda?.length) l.push(`- Me ajude: ${c.ajuda.map((a, i) => `(${i + 1}) ${a.t}`).join(' ')}`);
  if (c.feito) l.push(`- Quando faz: ${c.feito}`);
  for (const o of c.opcoes || []) l.push(`- ${c.livre ? '' : o.certa ? '**[certa]** ' : '[errada] '}${o.t}${o.erro ? ` · \`${o.erro}\`` : ''}${o.explica ? `<br>Tela: ${o.explica}` : ''}`);
  if (c.caderno) l.push(`- Para o caderno: **${c.caderno}**`);
  if (c.pausa) l.push(`- Pausa: ${c.pausa}`);
  if (c.falta) l.push(`- Se faltar uma certa: ${c.falta}`);
  if (c.trocar) l.push(c.trocar.length > 1 ? `- Se repetir o plano visto do mirante · \`${c.trocar[0]}\`; se marcar outro · \`${c.trocar[1]}\`` : `- Se trocar o plano · \`${c.trocar[0]}\``);
  if (c.fecho) l.push(`- Quando acerta: ${c.fecho}`);
  if (c.opcoes) l.push(c.fixa || c.livre ? '- Ordem fixa na tela.' : '- Ordem embaralhada na tela.');
  return l.join('\n').trim();
}
let velha = false;
const antes = ler(FICHA); let depois = antes;
for (const [lab, L] of Object.entries(LABS)) {
  const src = ler(EXP + L.arquivo), F = gravador(), M = gravador();
  await L.rodar(src, false, F); await L.rodar(src, true, M);
  const chave = (e) => e.n + e.titulo, titulos = [...M.etapas], total = (G) => G.etapas.filter((e) => !e.alem).flatMap((e) => e.cartoes).filter(conta).length;
  F.etapas.filter((e) => e.titulo !== 'Você terminou' && !titulos.some((x) => chave(x) === chave(e))).forEach((e) => { throw new Error('etapa só do 6º ano: ' + e.titulo); });
  let sai = '';
  for (const em of titulos) {
    if (em.titulo === 'Você terminou') continue;
    const fu = F.etapas.find((e) => chave(e) === chave(em));
    sai += `\n#### ${em.alem || `Etapa ${em.n}`} · ${em.titulo}${fu || L.soEM ? '' : ' (só EM)'}\n\n`;
    sai += fu && fu.texto !== em.texto ? `Abertura, 6º ano: ${fu.texto}\n\nAbertura, EM: ${em.texto}\n` : `Abertura: ${em.texto}\n`;
    const A = fu ? fu.cartoes : [], B = em.cartoes; let a = 0, b = 0;
    while (a < A.length || b < B.length) {
      if (a < A.length && b < B.length && json(A[a]) === json(B[b])) { sai += `\n6º ano e EM · ${cartao(A[a])}\n`; a++; b++; continue; }
      if (a < A.length && !B.some((y, k) => k >= b && json(y) === json(A[a]))) { sai += `\nSó 6º ano · ${cartao(A[a])}\n`; a++; continue; }
      sai += `\n${L.soEM ? '' : 'Só EM · '}${cartao(B[b])}\n`; b++;
    }
  }
  const T = M.termos.map((t) => { const f = F.termos.find((x) => x.k === t.k);
    return !f ? `- **${t.nome}**${L.soEM ? '' : ' (só EM)'}: ${t.texto}` : f.texto === t.texto ? `- **${t.nome}** (6º ano e EM): ${t.texto}` : `- **${t.nome}** (6º ano): ${f.texto}\n- **${t.nome}** (EM): ${t.texto}`; });
  const ff = F.etapas.at(-1)?.frase, fm = M.etapas.at(-1).frase;
  const partes = { termos: `\n${T.join('\n') || 'Não tem.'}\n`, totais: L.soEM ? `\nEM: ${total(M)} perguntas, contando as contas.\n` : `\n6º ano: ${total(F)} perguntas. EM: ${total(M)} perguntas.\n`, perguntas: sai,
    frase: L.soEM ? `\nEM: "${fm}"\n` : ff === fm ? `\n6º ano e EM: "${ff}"\n` : `\n6º ano: "${ff}"\n\nEM: "${fm}"\n` };
  // todo código de erro do arquivo precisa ter saído em alguma pergunta
  const naFicha = new Set([...sai.matchAll(/ · `([\w-]+)`/g)].map((m) => m[1]));
  const falta = [...new Set([...[src, ...(L.junto || []).map((f) => ler(EXP + f))].join('\n').matchAll(/(?:erro|cod): '([\w-]+)'/g)].map((m) => m[1]))].filter((c) => !/_\d|^treino/.test(c) && !naFicha.has(c));   // nomes de som não são códigos
  if (falta.length) { console.error(lab, 'códigos sem pergunta:', falta); process.exit(1); }
  const eu = depois;
  for (const [nome, txt] of Object.entries(partes)) {
    const ini = `<!-- ${lab}:${nome} -->`, fim = `<!-- /${lab}:${nome} -->`, i = depois.indexOf(ini), j = depois.indexOf(fim);
    if (i < 0 || j < i) { console.error('marca ausente na ficha:', lab, nome); process.exit(1); }
    depois = depois.slice(0, i + ini.length) + txt + depois.slice(j);
  }
  velha ||= eu !== depois;
  console.log(`${lab}: ${total(F)} perguntas no 6º ano, ${total(M)} no EM, ${naFicha.size} códigos; ${eu === depois ? 'em dia' : process.argv.includes('--conferir') ? 'VELHA' : 'atualizada'}`);
}
if (process.argv.includes('--conferir')) process.exit(velha ? 1 : 0);
writeFileSync(FICHA, depois);
