// Escreve as perguntas e os termos de O Sol no céu na ficha notas/PONTE-CADERNO.md, copiados de etapas.js.
// Uso, da raiz do repositório: node lab3d/ferramentas/ficha-sol.mjs            (atualiza a ficha)
//                              node lab3d/ferramentas/ficha-sol.mjs --conferir (só compara; sai com 1 se estiver velha)
import { readFileSync, writeFileSync } from 'node:fs';
const FONTE = 'lab3d/web/experiencias/sol/etapas.js', FICHA = 'notas/PONTE-CADERNO.md';
const fonte = readFileSync(FONTE, 'utf8').replace(/\r\n/g, '\n');
const codigo = fonte.replace(/^import .*$/gm, '').replace('export function etapas', 'return function etapas');

async function rodar(EM) {
  const etapas = [], termos = []; let atual;
  const els = {};
  const elemento = (id) => (els[id] ??= { style: {}, set textContent(v) { this.v = v; if (id === 'passo-t') { atual = { titulo: v, cartoes: [] }; etapas.push(atual); } }, get textContent() { return this.v; },
    set innerHTML(v) { this.h = v; if (id === 'passo-i') atual.texto = v; if (id === 'frase') atual.frase = v; } });
  const nada = () => {}, avisos = [];
  const falsoTermos = (t) => { termos.push(...Object.values(t)); return (x) => x; };
  const falsoCarrossel = () => async (c) => { atual.cartoes.push(...c); };
  const f = new Function('document', 'carrossel', 'termos', codigo)({ getElementById: elemento }, falsoCarrossel, falsoTermos);
  await f({ EM, tocar: nada, avisar: (e, x) => avisos.push([e, x]), vista: nada, hora: nada, mes: nada, manaus: nada,
    hu: { virar: nada, letras: nada }, trilhas: nada, meses: nada, ate: nada, ve: {}, livre: nada });
  return { etapas, termos };
}
const F = await rodar(false), M = await rodar(true);
const json = (c) => JSON.stringify({ ...c, segue: undefined });   // o texto do botão não muda a pergunta
const cartao = (c) => {
  const l = [`**${c.t}**` + (c.opcoes ? '' : c.aguarda ? ' *(ação; não conta como pergunta)*' : ' *(só leitura)*')];
  if (c.nota) l.push(`- Recado na tela: ${c.nota}`);
  if (c.feito) l.push(`- Quando faz: ${c.feito}`);
  for (const o of c.opcoes || []) l.push(`- ${o.certa ? '**[certa]**' : '[errada]'} ${o.t}${o.erro ? ` · \`${o.erro}\`` : ''}<br>Tela: ${o.explica}`);
  if (c.fixa) l.push('- As alternativas ficam nesta ordem; nas outras perguntas, elas são embaralhadas.');
  return l.join('\n');
};
let sai = '', total = { F: 0, M: 0 };
const conta = (c, k) => { if (c.opcoes) total[k]++; };
F.etapas.forEach((e) => e.cartoes.forEach((c) => conta(c, 'F'))); M.etapas.forEach((e) => e.cartoes.forEach((c) => conta(c, 'M')));
M.etapas.forEach((em, i) => {
  const fim = em.titulo === 'Você terminou'; if (fim) return;
  const fu = F.etapas[i] && F.etapas[i].titulo === em.titulo ? F.etapas[i] : null;
  sai += `\n#### Etapa ${i + 1} · ${em.titulo}${fu ? '' : ' (só EM)'}\n\n`;
  sai += fu && fu.texto !== em.texto ? `Abertura, 6º ano: ${fu.texto}<br>\nAbertura, EM: ${em.texto}\n` : `Abertura: ${em.texto}\n`;
  const A = fu ? fu.cartoes : [], B = em.cartoes; let a = 0, b = 0;
  const junto = (x) => B.findIndex((y, k) => k >= b && json(y) === json(x));
  while (a < A.length || b < B.length) {
    if (a < A.length && b < B.length && json(A[a]) === json(B[b])) { sai += `\n6º ano e EM · ${cartao(A[a])}\n`; a++; b++; continue; }
    if (a < A.length && junto(A[a]) < 0) { sai += `\nSó 6º ano · ${cartao(A[a])}\n`; a++; continue; }
    sai += `\nSó EM · ${cartao(B[b])}\n`; b++;
  }
});
const nomes = new Set(F.termos.map((t) => t.nome));
const txtTermos = '\n' + M.termos.map((t) => `- **${t.nome}** (${nomes.has(t.nome) ? '6º ano e EM' : 'só EM'}): ${t.texto}`).join('\n') + '\n';
const frase = '\n' + (F.etapas.at(-1).frase === M.etapas.at(-1).frase ? `6º ano e EM: "${F.etapas.at(-1).frase}"` : `6º ano: "${F.etapas.at(-1).frase}"\n\nEM: "${M.etapas.at(-1).frase}"`) + '\n';
const totais = `\n6º ano: ${total.F} perguntas. EM: ${total.M} perguntas.\n`;

// todo código de erro do arquivo precisa ter saído em alguma pergunta
const noCodigo = new Set([...fonte.matchAll(/erro: '([\w-]+)'/g)].map((m) => m[1]));
const naFicha = new Set([...sai.matchAll(/ · `([\w-]+)`/g)].map((m) => m[1]));
const falta = [...noCodigo].filter((c) => !naFicha.has(c));
if (falta.length) { console.error('Códigos sem pergunta:', falta); process.exit(1); }

const antes = readFileSync(FICHA, 'utf8').replace(/\r\n/g, '\n'); let depois = antes;
for (const [nome, txt] of Object.entries({ termos: txtTermos, totais, perguntas: sai, frase })) {
  const ini = `<!-- sol:${nome} -->`, fim = `<!-- /sol:${nome} -->`, i = depois.indexOf(ini), j = depois.indexOf(fim);
  if (i < 0 || j < i) { console.error('Marca ausente na ficha:', nome); process.exit(1); }
  depois = depois.slice(0, i + ini.length) + txt + depois.slice(j);
}
if (process.argv.includes('--conferir')) { console.log(antes === depois ? 'ficha em dia' : 'ficha VELHA'); process.exit(antes === depois ? 0 : 1); }
writeFileSync(FICHA, depois);
console.log(`ficha atualizada: ${total.F} perguntas no 6º ano, ${total.M} no EM, ${naFicha.size} códigos de erro`);
