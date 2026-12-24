// Que horas são lá?: as contas de hora, sem cena. Horas em número decimal; longitudes positivas a leste.
export const GRAUS_POR_HORA = 360 / 24, MIN_POR_GRAU = 60 / GRAUS_POR_HORA;
export const mod = (a, n) => ((a % n) + n) % n;
export const lonDoSol = (utc) => mod((12 - utc) * GRAUS_POR_HORA + 180, 360) - 180;   // onde é meio-dia solar
export const horaSol = (lon, utc) => mod(utc + lon / GRAUS_POR_HORA, 24);
export const fusoDe = (lon) => Math.round(lon / GRAUS_POR_HORA) + 0;   // o meridiano central mais perto
export const meioDiaNoRelogio = (lon, fuso) => 12 + fuso - lon / GRAUS_POR_HORA;   // hora legal em que o Sol está no ponto mais alto
// minutos do dia como 14h12; 24h vira 0h
export function hora(h) { const m = mod(Math.round(h * 60), 1440); return `${Math.floor(m / 60)}h${m % 60 ? String(m % 60).padStart(2, '0') : ''}`; }
export function duracao(h) { const m = Math.round(h * 60), a = Math.floor(m / 60), b = m % 60; return a && b ? `${a}h${String(b).padStart(2, '0')}` : a ? `${a} ${a === 1 ? 'hora' : 'horas'}` : `${b} ${b === 1 ? 'minuto' : 'minutos'}`; }
export const textoLon = (v) => { const a = Math.abs(Math.round(v * 10) / 10); return a === 0 || a === 180 ? `${a}°` : `${String(a).replace('.', ',')}° ${v > 0 ? 'L' : 'O'}`; };
export function textoFuso(f) { const a = Math.abs(f), m = Math.round((a % 1) * 60); return f === 0 ? '0' : `${f > 0 ? '+' : '−'}${Math.floor(a)}${m ? 'h' + m : ''}`; }
// aceita 14h12, 14:12, 14h, 14; até 47h, porque a conta pode passar de 24
export function lerHora(s) { const m = String(s).trim().match(/^(\d{1,2})\s*(?:[h:]\s*(\d{1,2})?)?\s*(?:min)?$/i); if (!m || +m[1] > 47 || +(m[2] || 0) > 59) return null; return +m[1] + (+(m[2] || 0)) / 60; }
// aceita 45 O, 45° oeste, 30 L, 0, 180
export function lerLon(s) { const m = String(s).trim().match(/^(\d{1,3}(?:[.,]\d+)?)\s*(?:°|º|graus)?\s*(?:a)?\s*(l|e|leste|o|w|oeste)?$/i); if (!m) return null; const n = +m[1].replace(',', '.'); if (n === 0 || n === 180) return n; return m[2] ? (/^[le]/i.test(m[2]) ? n : -n) : null; }
export function lerFuso(s) { const m = String(s).trim().match(/^([+−-])?\s*(\d{1,2})$/); return m && (m[1] || +m[2] === 0) ? (m[1] === '+' ? 1 : -1) * +m[2] + 0 : null; }

// ---------- como cada número aparece e se lê nas telas ----------
// o relógio vai de 0h a 24h: quem escreve 31 esqueceu de tirar um dia
export const HORA = { mod: 24, fmt: hora, ler: (s) => { const h = lerHora(s); return h === null || h > 24 ? null : h; },
  formato: (s) => { const m = String(s).trim().match(/^([+−-])?\s*(\d{1,2})(?!\d)/); return m && m[1] && m[1] !== '+' ? `O relógio não tem hora negativa. Some 24 a −${m[2]}.` : m && +m[2] > 24 ? `O relógio só vai até 24. Tire 24 de ${m[2]}.` : 'Escreva a hora assim: 14h ou 14h12.'; } };
export const HORAS = { fmt: (v) => duracao(v), ler: (s) => lerHora(String(s).replace(/horas?|min\w*/g, 'h').replace(/h\s*h/, 'h')), formato: 'Escreva assim: 3h ou 2h30.' };
export const GRAUS = { fmt: (v) => String(v).replace('.', ',') + '°' }, MINUTOS = { fmt: (v) => `${v} min` };
export const FUSO = { min: -12, max: 12, v0: 0, fmt: textoFuso, ler: lerFuso, formato: 'Escreva o sinal e o número. Exemplo: +2.' };
export const LON = { min: -180, max: 180, v0: 0, fmt: textoLon, ler: lerLon, formato: 'Escreva o número e a letra. Exemplo: 30 L.' };
// botões no lugar da barra: andar pelos fusos, ou somar e tirar 1
export const LADOS = [['◀ Oeste', -1, 'Andar um fuso para oeste'], ['Leste ▶', 1, 'Andar um fuso para leste']], MAIS = [['−', -1, 'Diminuir'], ['+', 1, 'Aumentar']];
// cidades das telas: lugar no globo e fuso legal, sem horário de verão
export const EM = Object.fromEntries([['Brasília', -15.8, -47.9, -3], ['São Paulo', -23.6, -46.6, -3], ['Manaus', -3.1, -60, -4], ['Rio Branco', -10, -67.8, -5], ['Fernando de Noronha', -3.85, -32.4, -2], ['Recife', -8, -35, -3], ['Londres', 51.5, 0, 0], ['Lima', -12, -77, -5],
  ['Cidade da Guatemala', 14.6, -90.5, -6], ['Pequim', 39.9, 116.4, 8], ['Nova York', 40.7, -74, -5], ['Cabo Verde', 15, -23.5, -2], ['Apia', -13.83, -171.76, 13], ['Pago Pago', -14.28, -170.7, -11], ['Auckland', -36.9, 174.8, 12], ['Honolulu', 21.3, -157.9, -10]].map(([nome, lat, lon, fuso]) => [nome, { nome, lat, lon, fuso }]));

// ---------- treino: contas com números novos, com o caminho e os erros previstos ----------
// lugares que usam a mesma hora o ano inteiro: nome, fuso, latitude e longitude
export const LUGARES = [['Brasília', -3, -15.8, -47.9], ['Manaus', -4, -3.1, -60], ['Rio Branco', -5, -10, -67.8], ['Fernando de Noronha', -2, -3.85, -32.4], ['Lima', -5, -12, -77], ['Honolulu', -10, 21.3, -157.9], ['Acra', 0, 5.6, -0.2], ['Nairóbi', 3, -1.3, 36.8], ['Dubai', 4, 25.2, 55.3], ['Nova Délhi', 5.5, 28.6, 77.2], ['Bangcoc', 7, 13.8, 100.5], ['Pequim', 8, 39.9, 116.4], ['Tóquio', 9, 35.7, 139.7]];
export const TIPOS = { misturado: 'Misturado, como na prova', fuso: 'Hora pelo fuso', longitude: 'Hora pela longitude', chegada: 'Chegada de um voo', duracao: 'Duração de um voo', lugar: 'Longitude pela hora' };
export const MUDOU = { lugar: 'Só o lugar', tempo: 'Só o tempo', dois: 'O lugar e o tempo' };
const DIAS = { '-1': 'no dia anterior', 0: 'no mesmo dia', 1: 'no dia seguinte' };
const plural = (n, s) => `${n} ${s}${n === 1 ? '' : 's'}`;
// devolve { t, certo, mudou, erros, passos } e o desenho: onde (os lugares), h (hora da saída), lugar (fusos, com sinal) e tempo (horas que passam)
// os passos são a resolução, nas palavras da aula. Nenhum caminho tem 12 fusos ou mais: o outro lado da Terra ficaria mais perto
export function sortear(tipo, r = Math.random) {
  const entre = (a, b) => a + Math.floor(r() * (b - a + 1)), um = (l) => l[entre(0, l.length - 1)];
  if (tipo === 'misturado') tipo = um(['fuso', 'longitude', 'chegada', 'duracao', 'espera', 'espera']);
  const dois = () => { const a = um(LUGARES); let b = um(LUGARES); while (b[1] === a[1] || Math.abs(b[1] - a[1]) >= 12) b = um(LUGARES); return [a, b]; };
  const erros = [], junta = (certo, l) => l.forEach(([v, erro, t]) => { v = mod(v, 24); if (Math.abs(v - mod(certo, 24)) > 1e-6 && !erros.some((e) => Math.abs(e.v - v) < 1e-6)) erros.push({ v, erro, t }); });
  if (tipo === 'espera') {   // só o tempo passa
    const a = um(LUGARES), h = entre(8, 23), n = entre(3, 14), certo = h + n;
    junta(certo, [[h - n, 'tempo-para-tras', 'As horas passaram: some.'], [certo + a[1], 'fuso-sem-viagem', `Ninguém saiu de ${a[0]}. O fuso não entra na conta.`], [certo - a[1], 'fuso-sem-viagem', `Ninguém saiu de ${a[0]}. O fuso não entra na conta.`]]);
    return { t: `São ${hora(h)} em ${a[0]} (${textoFuso(a[1])}). Uma prova começa daqui a ${n} horas, na mesma cidade. A que horas ela começa?`, certo: mod(certo, 24), erros, mudou: 'tempo', onde: [a], h, lugar: 0, tempo: n, passos: ['Mudou de lugar? Não.', `Passou tempo? Sim: ${n} horas.`, fecha(h, n)] };
  }
  if (tipo === 'longitude') {
    const a = entre(-10, 10) * 15; let b = entre(-10, 10) * 15; while (b === a || Math.abs(b - a) > 165) b = entre(-10, 10) * 15;
    const h = entre(1, 23), n = Math.abs(b - a) / 15, s = Math.sign(b - a), certo = h + s * n, lados = a * b < 0, fa = Math.abs(a) / 15, fb = Math.abs(b) / 15;
    junta(certo, [[h - s * n, 'lado-trocado', 'O número de fusos está certo, mas o lado, não. Para leste, some; para oeste, tire.'],
      [h + s * Math.abs(fa - fb), 'longe-greenwich', 'Greenwich fica no meio do caminho: some os fusos dos dois lados.'], [h + s * (fa + fb), 'somou-mesmo-lado', 'Os dois lugares ficam do mesmo lado de Greenwich. Conte só o caminho entre eles.']]);
    return { t: `São ${hora(h)} a ${textoLon(a)}. Que horas são a ${textoLon(b)}, pelos fusos teóricos?`, certo: mod(certo, 24), erros, mudou: 'lugar', onde: [[textoLon(a), a / 15, -12, a], [textoLon(b), b / 15, 12, b]], h, lugar: s * n, tempo: 0,
      passos: [`Quantos fusos? ${Math.abs(a)} ÷ 15 = ${fa} e ${Math.abs(b)} ÷ 15 = ${fb}.`, lados ? `Greenwich fica no meio: ${fa} + ${fb} = ${plural(n, 'fuso')}.` : `De ${Math.min(fa, fb)} a ${Math.max(fa, fb)}: ${plural(n, 'fuso')}.`, `Para ${s > 0 ? 'leste, some' : 'oeste, tire'}. ${fecha(h, s * n)}`] };
  }
  if (tipo === 'fuso') {
    const [a, b] = dois(), h = entre(1, 23), d = b[1] - a[1], certo = h + d;
    junta(certo, [[h - d, 'lado-trocado', 'Você foi para o lado errado. Quem tem o fuso maior está mais tarde.'], [h + Math.abs(b[1]) - Math.abs(a[1]), 'sinal-do-fuso', 'Olhe os sinais: conte os fusos de um até o outro, passando pelo zero quando precisar.']]);
    return { t: `São ${hora(h)} em ${a[0]} (${textoFuso(a[1])}). Que horas são em ${b[0]} (${textoFuso(b[1])})?`, certo: mod(certo, 24), erros, mudou: 'lugar', onde: [a, b], h, lugar: d, tempo: 0,
      passos: [`De ${textoFuso(a[1])} a ${textoFuso(b[1])}: ${duracao(Math.abs(d))} de diferença.`, `${b[0]} fica a ${d > 0 ? 'leste: some' : 'oeste: tire'}.`, fecha(h, d)] };
  }
  if (tipo === 'chegada' || tipo === 'duracao') {
    let [a, b] = dois(); while (Math.abs(b[1] - a[1]) > 8) [a, b] = dois();   // voos de até 13 horas
    const h = entre(0, 23), d = b[1] - a[1], v = Math.ceil(Math.abs(d)) + entre(2, 5), certo = h + v + d, la = h + d, naSaida = `${hora(la)}${la < 0 ? ' do dia anterior' : la >= 24 ? ' do dia seguinte' : ''}`, desenho = { onde: [a, b], h, lugar: d, tempo: v };
    if (tipo === 'chegada') {
      junta(certo, [[h + v, 'esqueceu-fuso', `Esse relógio ainda é o de ${a[0]}. Falta contar os fusos.`], [h + d, 'esqueceu-voo', `Essa é a hora de ${b[0]} na saída. Falta somar o voo.`], [h + v - d, 'lado-trocado', 'O tempo de voo está certo. O fuso foi para o lado errado.']]);
      return { t: `Um voo sai de ${a[0]} (${textoFuso(a[1])}) às ${hora(h)} e dura ${v} horas. Que horas são em ${b[0]} (${textoFuso(b[1])}) na chegada?`, certo: mod(certo, 24), erros, mudou: 'dois', ...desenho,
        passos: [`Lugar: ${b[0]} está ${duracao(Math.abs(d))} ${d > 0 ? 'adiante' : 'atrás'}. Na saída, lá são ${naSaida}.`, `Tempo: ${hora(la)} mais ${v} horas de voo.`, `Chegada: ${hora(certo)}, ${DIAS[Math.floor(certo / 24)] || 'dois dias depois'}.`] };
    }
    junta(v, [[v + d, 'nao-trocou-relogio', `${hora(h)} é de ${a[0]}, e ${hora(certo)} é de ${b[0]}. Ponha os dois horários no mesmo relógio.`], [v + 2 * d, 'fuso-ao-contrario', 'O fuso foi contado para o lado errado.']]);
    const dia = Math.floor(certo / 24);
    return { t: `Um voo sai de ${a[0]} (${textoFuso(a[1])}) às ${hora(h)} e chega a ${b[0]} (${textoFuso(b[1])}) às ${hora(certo)}, ${DIAS[dia] || 'dois dias depois'}. Quanto durou?`, certo: v, erros, mudou: 'dois', duracao: true, ...desenho,
      passos: [`Lugar: na saída, ${hora(h)} em ${a[0]} são ${naSaida} em ${b[0]}.`, `Tempo: no relógio de ${b[0]}, de ${hora(la)} até ${hora(certo)}.`, `${plural(v, 'hora')} de voo.`] };
  }
  const n = entre(1, 11), oeste = r() < 0.5, g = oeste ? 12 + n : 12 - n, lon = (oeste ? -1 : 1) * n * 15;
  return { lon: true, t: `É meio-dia solar onde você está. O relógio com a hora de Greenwich marca ${hora(g)}. Qual é a sua longitude?`, certo: lon, mudou: 'lugar',
    erros: [{ v: -lon, erro: 'lado-trocado', t: `Os graus estão certos. Em Greenwich é ${oeste ? 'mais tarde' : 'mais cedo'} que aí: de que lado você está?` }],
    passos: [`A diferença é de ${plural(n, 'hora')}: ${plural(n, 'fuso')}.`, `${n} × 15 = ${n * 15}°.`, `Em Greenwich é ${oeste ? 'mais tarde, então você está a oeste' : 'mais cedo, então você está a leste'}: ${textoLon(lon)}.`] };
}
// a última conta por extenso: 22 + 5 = 27. Passou de 24: 27 − 24 = 3h do dia seguinte.
function fecha(h, n) {
  const c = h + n; if (n % 1) return `${hora(h)} ${n > 0 ? 'mais' : 'menos'} ${duracao(Math.abs(n))}: ${hora(c)}${c >= 24 ? ' do dia seguinte' : c < 0 ? ' do dia anterior' : ''}.`;
  if (n > 0) return `${h} + ${n} = ${c < 24 ? `${c}h` : `${c}. Passou de 24: ${c} − 24 = ${c - 24}h do dia seguinte`}.`;
  return c >= 0 ? `${h} − ${-n} = ${c}h.` : `Falta hora. Some um dia: ${h} + 24 = ${h + 24}, e ${h + 24} − ${-n} = ${c + 24}h do dia anterior.`;
}
// questões reais, adaptadas: a resposta tem hora e dia. fila, marcos e pulos desenham a resolução na fileira
export const PROVAS = [
  { t: 'Enem 2011 PPL (adaptada). Uma família sai de Porto Alegre de carro às 8h de 1º de janeiro, durante o horário de verão, e viaja 56 horas até Belém. A que horas chega?', nota: 'Na época, Porto Alegre adiantava o relógio no verão, e Belém não. Fora do verão, as duas usavam a mesma hora.', mudou: 'dois', onde: [['Porto Alegre', -2, -30, -51.2], ['Belém', -3, -1.5, -48.5]], certo: 15, dia: { certo: 'Dia 3', opcoes: ['Dia 2', 'Dia 3', 'Dia 4'], t: '56 horas são dois dias (48 horas) e mais 8 horas.' },
    erros: [{ v: 16, erro: 'verao-esquecido', t: '16h é a hora de Porto Alegre, adiantada. Belém está 1 hora atrás.' }, { v: 17, erro: 'lado-trocado', t: 'O relógio de Porto Alegre está adiantado. Em Belém é mais cedo.' }], passos: ['Lugar: na saída, 8h em Porto Alegre são 7h em Belém.', 'Tempo: 56 horas são 2 dias e 8 horas.', '7h mais 8 horas: 15h do dia 3.'],
    fila: { de: 4, ate: 67, dia0: 0, minimo: 12, foco: 50, nomes: (k) => `Dia ${k + 1}` }, marcos: [{ nome: 'Porto Alegre', h: 8 }, { nome: 'Belém', h: 63 }], pulos: [{ de: 8, ate: 7, tipo: 'lugar' }, { de: 7, ate: 31, tipo: 'tempo', t: '+24 h' }, { de: 31, ate: 55, tipo: 'tempo', t: '+24 h' }, { de: 55, ate: 63, tipo: 'tempo', t: '+8 h' }] },
  { t: 'UFU 2023 (adaptada). Um avião sai de Wellington, na Nova Zelândia (+12), às 6h de segunda e voa 10 horas para leste, até Honolulu, no Havaí (−10). A que horas chega?', nota: 'A linha internacional da data fica no caminho.', mudou: 'dois', onde: [['Wellington', 12, -41.3, 174.8], ['Honolulu', -10, 21.3, -157.9]], certo: 18, dia: { certo: 'Domingo', opcoes: ['Domingo', 'Segunda', 'Terça'], t: 'Ele cruzou a linha da data para leste: volte um dia.' },
    erros: [{ v: 16, erro: 'esqueceu-fuso', t: '16h é a hora de Wellington. De +12 a −10, passando pela linha da data, são 2 fusos para leste.' }, { v: 14, erro: 'lado-trocado', t: 'Honolulu fica 2 fusos a leste: some.' }, { v: 8, erro: 'esqueceu-voo', t: '8h é a hora de Honolulu na saída. Falta somar o voo.' }], passos: ['Lugar: 2 fusos para leste, 8h. Cruzou a linha: é domingo.', 'Tempo: 8 + 10 = 18.', '18h de domingo.'],
    fila: { de: -18, ate: 13, dia0: 0, foco: -4 }, marcos: [{ nome: 'Wellington', h: 6 }, { nome: 'Honolulu', h: -6 }], pulos: [{ de: 6, ate: 8, tipo: 'lugar' }, { de: 8, ate: -16, tipo: 'data', t: 'um dia para trás' }, { de: -16, ate: -6, tipo: 'tempo', t: '+10 h' }] },
];

// Posição do Sol no céu de um lugar: altura em graus e direção (x leste, y para cima, z sul). decl: 0 no equinócio, -23,2 em 30 de dezembro.
export function solNoCeu(lat, lon, utc, decl = 0) {
  const g = Math.PI / 180, f = lat * g, d = decl * g, H = (horaSol(lon, utc) - 12) * GRAUS_POR_HORA * g;
  const y = Math.sin(f) * Math.sin(d) + Math.cos(f) * Math.cos(d) * Math.cos(H), x = -Math.cos(d) * Math.sin(H), n = Math.cos(f) * Math.sin(d) - Math.sin(f) * Math.cos(d) * Math.cos(H);
  return { altura: Math.asin(y) / g, x, y, z: -n };
}
