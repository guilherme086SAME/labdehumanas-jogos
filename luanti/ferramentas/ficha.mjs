// Escreve nas fichas do vale (notas/PONTE-CADERNO.md) as frases e perguntas copiadas do código do mod.
// Uso, da raiz: node luanti/ferramentas/ficha.mjs             (atualiza a ficha)
//               node luanti/ferramentas/ficha.mjs --conferir  (só compara; sai com 1 se alguma parte estiver velha)
import { readFileSync, writeFileSync } from 'node:fs';
const FICHA = 'notas/PONTE-CADERNO.md', MOD = 'luanti/mods/vale_paisagem/';
const ler = (p) => readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const STR = '"(?:[^"\\\\]|\\\\.)*"', TEXTO = `${STR}(?:\\s*\\.\\.\\s*${STR})*`;
const limpo = (t) => [...t.matchAll(new RegExp(STR, 'g'))].map((m) => m[0].slice(1, -1)).join('').replace(/(· [^\\]*)\\n/, '$1. ').replace(/\\n/g, ' ').replace(/\\"/g, '"')
  .replace(/%d/g, '[número]').replace(/%s/g, '[nome]').replace(/%%/g, '%').replace(/ {2,}/g, ' ').trim();
const bloco = (s, de) => { const i = s.indexOf(de), j = s.indexOf('\n}', i); if (i < 0 || j < 0) throw new Error('tabela não achada: ' + de); return s.slice(i, j); };
const pares = (b) => Object.fromEntries([...b.matchAll(new RegExp(`(\\w+)\\s*=\\s*(${TEXTO})`, 'g'))].map((m) => [m[1], limpo(m[2])]));
function textos(arq, de, unico) {
  const b = bloco(ler(MOD + arq), de), i = b.indexOf('\n\tem = {');
  const seis = pares(unico || i < 0 ? b : b.slice(0, i));
  return { seis, em: unico ? seis : { ...seis, ...pares(b.slice(i)) } };
}
const abcd = (certa, extra = {}) => ['a', 'b', 'c', 'd'].map((k) => [`op_${k}`, extra[k] || `r_${k}`, k === certa]);
const T = 'local T = {', TX = 'local TX = {';
const ATIV = {
  natural: { arq: 'atividades.lua', de: T, telas: [['/etapa 1', 'e1'], ['ao chegar num marco', 'chegou'], ['com os 8 marcos feitos', 'todos']], perguntas: [
    ['/perguntar, no mirante', 'pergunta', [['op_n', 'voto_mirante_n'], ['op_c', 'voto_mirante_c'], ['op_m', 'voto_mirante_m', true]]],
    ['/ir vila e /perguntar', 'pergunta', [['op_n', 'voto_vila_n'], ['op_c', 'voto_vila_c', true], ['op_m', 'voto_vila_m']]]], fim: 'fecho_vila' },
  planos: { arq: 'atividades.lua', de: T, telas: [['/parada 1', 'p1'], ['/parada 2', 'p2']], retornos: ['plano_ok', 'plano_igual', 'plano_troca', 'plano_feito', 'ponte_volta'], fim: 'pfim' },
  tempo: { arq: 'linha_do_tempo.lua', de: T, telas: [['/epoca 1', 'e1'], ['/epoca 2', 'e2'], ['/epoca 3', 'e3'], ['/epoca 4', 'e4']], retornos: ['nova', 'antes_cult', 'antes_nat', 'e1_nat', 'nao_mudou', 'marca', 'hoje_nova', 'hoje_nat'],
    perguntas: [['/epoca fim', 'pergunta', [['op_v', 'r_v', true], ['op_c', 'r_c'], ['op_i', 'r_i']]]], fimTexto: 'local CONCLUSAO = ' },
  vila: { arq: 'vila_nova.lua', de: TX, telas: [['/vila_nova', 'casa'], ['/vila_nova estrada, só EM', 'estrada'], ['/vila_nova roca, só EM', 'roca'], ['/chuva_forte', 'aviso'], ['depois da chuva', 'resultado'], ['/parar', 'baixou']], so: { estrada: 'em', roca: 'em', roca_plano: 'em', roca_encosta: 'em', estrada_rio: 'em', estrada_encosta: 'em' },
    retornos: ['casa_varzea', 'casa_encosta', 'casa_terraco', 'roca_plano', 'roca_encosta', 'estrada_rio', 'estrada_encosta'], perguntas: [['/vila_nova fim', 'pergunta', abcd('a')]], fim: 'conclusao' },
  bairro: { arq: 'bairro.lua', de: TX, telas: [['/agente', 'vazio'], ['/agente moradores', 'moradores'], ['/agente estado', 'estado'], ['/agente empresa', 'empresa'], ['/agente movimento', 'movimento'], ['/agente promotor, só EM', 'promotor'], ['/agente proprietario, só EM', 'proprietario']],
    so: { promotor: 'em', proprietario: 'em', compra_ok: 'em', encosta: 'em', cerca_ok: 'em' }, retornos: ['casa_ok', 'rua_ok', 'escola_ok', 'estac_praca', 'estac_lote', 'faixa_cedo', 'faixa_ok', 'compra_ok', 'encosta', 'cerca_ok'],
    perguntas: [['/agente fim', 'pergunta', [['op_a', 'r_a', true], ['op_b', 'r_b'], ['op_c', 'r_c_praca', false, 'r_c_lote'], ['op_d', 'r_d']]]], fim: 'conclusao' },
  norte: { arq: 'norte.lua', de: TX, telas: [['/norte 1', 'passo1'], ['/norte 2', 'passo2'], ['depois de achar o Nordeste', 'meia'], ['/norte 3', 'passo3'], ['/norte 4', 'passo4'], ['quando o relógio chega ao meio-dia', 'passo4_ja']],
    retornos: ['manha_ok', 'sol', 'bracos', 'costas', 'ne_ok', 'troca_no', 'meia_ok', 'tarde_ok', 'sol_tarde', 'bracos_tarde', 'palpite_norte', 'palpite_cima', 'palpite_outro'], perguntas: [['/norte fim', 'pergunta', abcd('b')]], fim: 'conclusao' },
  subir: { arq: 'subir.lua', de: TX, telas: [['/subir 1', 'passo1'], ['/subir 2', 'passo2'], ['/subir 3', 'passo3'], ['/subir 4', 'passo4']], retornos: ['ok1', 'ok2', 'ok3', 'mais_alto', 'casa', 'biblioteca', 'ponte'], perguntas: [['/subir fim', 'pergunta', abcd('c')]], fim: 'conclusao' },
  cem: { arq: 'cem.lua', de: TX, telas: [['/cem 1', 'palpite_pergunta'], ['depois do palpite', 'andar'], ['ao chegar', 'chegou'], ['/cem 2', 'reta']], retornos: ['cortou', 'curvas', 'curvas_perto'], perguntas: [['/cem fim', 'pergunta', abcd('b')]], fim: 'conclusao' },
  alagamento: { arq: 'alagamento.lua', de: TX, unico: true, telas: [['/alagamento', 'inicio'], ['/alagamento 1', 'p1'], ['/alagamento 2', 'p2'], ['/alagamento 3', 'p3'], ['/alagamento 4', 'p4'], ['/parar', 'baixou']], fim: 'fim' },
};
const doisTextos = (a, b, so) => (so === 'em' ? `EM: ${b}` : a === b ? a : `${a}<br>EM: ${b}`);
let velha = false, depois = ler(FICHA); const antes = depois;
for (const [id, C] of Object.entries(ATIV)) {
  const { seis, em } = textos(C.arq, C.de, C.unico);
  const le = (k) => { if (!em[k]) throw new Error(`${id}: chave ${k} não achada`); return doisTextos(seis[k] || em[k], em[k], C.so?.[k]); };
  const l = ['', '**Frase na tela em cada momento**', ''];
  for (const [quando, k] of C.telas) l.push(`- \`${quando}\`: ${le(k)}`.replace(/`([^/`][^`]*)`/, '$1').replace(/`(\/[^`,]*), ([^`]*)`/, '`$1`, $2'));
  if (id === 'natural') {   // o que a tela diz em cada marco
    const el = bloco(ler(MOD + C.arq), 'local E = {'), marcos = [...ler(MOD + 'marcos.lua').matchAll(/\{chave = "(\w+)", placa = "([^"]+)"/g)].slice(0, 8);
    l.push('', '**Os 8 marcos**', '');
    for (const [, k, placa] of marcos) { const m = el.match(new RegExp(`\\n\\t${k} = \\{"(\\w)", ${STR},\\s*(${TEXTO}),\\s*(${TEXTO})`)); if (!m) throw new Error('marco ' + k); l.push(`- ${placa} **[${m[1] === 'n' ? 'verde, natural' : 'laranja, cultural'}]**: ${doisTextos(limpo(m[2]), limpo(m[3]))}`); }
  }
  if (C.retornos) { l.push('', '**O que a tela responde ao que ele faz**', ''); for (const k of C.retornos) l.push(`- ${le(k)}`); }
  for (const [quando, q, ops] of C.perguntas || []) {
    l.push('', `**${le(q).replace('<br>EM: ', '** · EM: **')}** (${quando.replace(/\/[\w ]+?(?=,| e |$)/g, '`$&`')})`, '');
    for (const [o, r, certa, r2] of ops) l.push(`- ${certa ? '**[certa]**' : '[errada]'} ${le(o)}<br>Tela: ${le(r)}${r2 ? `<br>Ou, em outra escolha: ${le(r2)}` : ''}`);
  }
  if (C.unico) {   // o alagamento guarda a pergunta e as respostas da conexão em outras tabelas
    const src = ler(MOD + C.arq), P = bloco(src, 'local PERG = {'), R = pares(bloco(src, 'local RESP4 = {'));
    l.push('', `**${limpo(P.match(new RegExp(`pergunta = (${TEXTO})`))[1])}** (\`/alagamento 2\`)`, '');
    for (const m of P.matchAll(new RegExp(`\\{"[a-d]", (${STR}), (true|false),\\s*(${TEXTO})`, 'g'))) l.push(`- ${m[2] === 'true' ? '**[certa]**' : '[errada]'} ${limpo(m[1])}<br>Tela: ${limpo(m[3])}`);
    l.push('', '**Na parada 4, conforme o lugar clicado**', '');
    const nome = { rio: 'Rio', muro: 'Muro', asfalto: 'Asfalto', telhado: 'Telhado ou parede', encosta: 'Encosta sem mata', mata: 'Mata', encosta_mata: 'Encosta com mata' };
    for (const [k, t] of Object.entries(R)) l.push(`- ${nome[k]}${t.startsWith('Certo') ? ' **[certa]**' : ''}: ${t}`);
  }
  const fim = C.fimTexto ? limpo(ler(MOD + C.arq).split(C.fimTexto)[1].split('\n')[0]) : null;
  const partes = { falas: l.join('\n') + '\n', frase: `\n${fim ? `6º ano e EM: "${fim}"` : C.unico ? `EM: "${em[C.fim]}"` : seis[C.fim] === em[C.fim] ? `6º ano e EM: "${em[C.fim]}"` : `6º ano: "${seis[C.fim]}"\n\nEM: "${em[C.fim]}"`}\n` };
  const eu = depois;
  for (const [nome, txt] of Object.entries(partes)) {
    const ini = `<!-- vale-${id}:${nome} -->`, f = `<!-- /vale-${id}:${nome} -->`, i = depois.indexOf(ini), j = depois.indexOf(f);
    if (i < 0 || j < i) { console.error('marca ausente na ficha:', id, nome); process.exit(1); }
    depois = depois.slice(0, i + ini.length) + txt + depois.slice(j);
  }
  velha ||= eu !== depois;
  console.log(`${id}: ${eu === depois ? 'em dia' : process.argv.includes('--conferir') ? 'VELHA' : 'atualizada'}`);
}
if (process.argv.includes('--conferir')) process.exit(velha ? 1 : 0);
if (depois !== antes) writeFileSync(FICHA, depois);
