// Que horas são lá?: as contas de hora, sem cena. Horas em número decimal; longitudes positivas a leste.
export const GRAUS_POR_HORA = 360 / 24, MIN_POR_GRAU = 60 / GRAUS_POR_HORA;
export const mod = (a, n) => ((a % n) + n) % n;
export const lonDoSol = (utc) => mod((12 - utc) * GRAUS_POR_HORA + 180, 360) - 180;   // onde é meio-dia solar
export const horaSol = (lon, utc) => mod(utc + lon / GRAUS_POR_HORA, 24);
export const fusoDe = (lon) => Math.round(lon / GRAUS_POR_HORA) + 0;   // o meridiano central mais perto
export const diaEm = (lon, utc) => Math.floor((utc + lon / GRAUS_POR_HORA) / 24 + 1e-9);   // 0 é o dia em que utc começou
export const meioDiaNoRelogio = (lon, fuso) => 12 + fuso - lon / GRAUS_POR_HORA;   // hora legal em que o Sol está no ponto mais alto
// minutos do dia como 14h12; 24h vira 0h
export function hora(h) { const m = mod(Math.round(h * 60), 1440); return `${Math.floor(m / 60)}h${m % 60 ? String(m % 60).padStart(2, '0') : ''}`; }
export function duracao(h) { const m = Math.round(h * 60), a = Math.floor(m / 60), b = m % 60; return a && b ? `${a}h${String(b).padStart(2, '0')}` : a ? `${a} ${a === 1 ? 'hora' : 'horas'}` : `${b} ${b === 1 ? 'minuto' : 'minutos'}`; }
export const textoLon = (v) => { const a = Math.abs(Math.round(v * 10) / 10); return a === 0 || a === 180 ? `${a}°` : `${String(a).replace('.', ',')}° ${v > 0 ? 'L' : 'O'}`; };
export function textoFuso(f) { const a = Math.abs(f), m = Math.round((a % 1) * 60); return f === 0 ? '0' : `${f > 0 ? '+' : '−'}${Math.floor(a)}${m ? 'h' + m : ''}`; }
// aceita 14h12, 14:12, 14h, 14
export function lerHora(s) { const m = String(s).trim().match(/^(\d{1,2})\s*(?:[h:]\s*(\d{1,2})?)?\s*(?:min)?$/i); if (!m || +m[1] > 47 || +(m[2] || 0) > 59) return null; return +m[1] + (+(m[2] || 0)) / 60; }

// ---------- treino: contas com números novos, com o caminho e os erros previstos ----------
// lugares que usam a mesma hora o ano inteiro
export const LUGARES = [['Brasília', -3], ['Manaus', -4], ['Rio Branco', -5], ['Fernando de Noronha', -2], ['Lima', -5], ['Honolulu', -10], ['Acra', 0], ['Nairóbi', 3], ['Dubai', 4], ['Nova Délhi', 5.5], ['Bangcoc', 7], ['Pequim', 8], ['Tóquio', 9]];
export const TIPOS = { longitude: 'Hora pela longitude', fuso: 'Hora pelo fuso', chegada: 'Chegada de um voo', duracao: 'Duração de um voo', lugar: 'Longitude pela hora' };
const DIAS = { '-1': 'no dia anterior', 0: 'no mesmo dia', 1: 'no dia seguinte' };
export function sortear(tipo, r = Math.random) {
  const entre = (a, b) => a + Math.floor(r() * (b - a + 1)), um = (l) => l[entre(0, l.length - 1)];
  const dois = () => { const a = um(LUGARES); let b = um(LUGARES); while (b[1] === a[1]) b = um(LUGARES); return [a, b]; };
  const erros = [], junta = (certo, l) => l.forEach(([v, erro, t]) => { v = mod(v, 24); if (Math.abs(v - mod(certo, 24)) > 1e-6 && !erros.some((e) => Math.abs(e.v - v) < 1e-6)) erros.push({ v, erro, t }); });
  if (tipo === 'longitude') {
    const a = entre(-10, 10) * 15; let b = entre(-10, 10) * 15; while (b === a) b = entre(-10, 10) * 15;
    const h = entre(1, 23), g = Math.abs(b - a), n = g / 15, s = Math.sign(b - a), certo = h + s * n, lados = a * b < 0;
    junta(certo, [[h - s * n, 'lado-trocado', 'O número de horas está certo, mas o lado, não. A leste é mais tarde; a oeste, mais cedo.'],
      [h + s * Math.abs(Math.abs(a) - Math.abs(b)) / 15, 'longe-greenwich', 'Greenwich está no meio do caminho: some as duas longitudes.'], [h + s * (Math.abs(a) + Math.abs(b)) / 15, 'somou-mesmo-lado', 'Os dois lugares estão do mesmo lado de Greenwich: subtraia as longitudes.']]);
    return { t: `São ${hora(h)} a ${textoLon(a)}. Que horas são a ${textoLon(b)}, pelos fusos teóricos?`, certo: mod(certo, 24), erros,
      passos: [`Quantos graus? ${lados ? `${Math.abs(a)} + ${Math.abs(b)}` : `${Math.max(Math.abs(a), Math.abs(b))} − ${Math.min(Math.abs(a), Math.abs(b))}`} = ${g}°.`, `Quantas horas? ${g} ÷ 15 = ${n}.`, `Lado? ${s > 0 ? 'Leste: mais tarde' : 'Oeste: mais cedo'}. ${h} ${s > 0 ? '+' : '−'} ${n} = ${linha(h, certo)}.`] };
  }
  if (tipo === 'fuso') {
    const [a, b] = dois(), h = entre(1, 23), d = b[1] - a[1], certo = h + d;
    junta(certo, [[h - d, 'lado-trocado', 'Você foi para o lado errado. Quem tem o fuso maior está mais tarde.'], [h + Math.abs(b[1]) - Math.abs(a[1]), 'sinal-do-fuso', 'Olhe os sinais: conte as faixas de um fuso ao outro, passando pelo zero quando precisar.']]);
    return { t: `São ${hora(h)} em ${a[0]} (${textoFuso(a[1])}). Que horas são em ${b[0]} (${textoFuso(b[1])})?`, certo: mod(certo, 24), erros,
      passos: [`Quantas horas entre os fusos? De ${textoFuso(a[1])} a ${textoFuso(b[1])}: ${duracao(Math.abs(d))}.`, `Lado? ${b[0]} está a ${d > 0 ? 'leste: mais tarde' : 'oeste: mais cedo'}.`, `${hora(h)} ${d > 0 ? 'mais' : 'menos'} ${duracao(Math.abs(d))}: ${linha(h, certo)}.`] };
  }
  if (tipo === 'chegada' || tipo === 'duracao') {
    let [a, b] = dois(); while (Math.abs(b[1] - a[1]) > 8) [a, b] = dois();   // voos de até 13 horas
    const h = entre(0, 23), d = b[1] - a[1], v = Math.ceil(Math.abs(d)) + entre(2, 5), certo = h + v + d;
    if (tipo === 'chegada') {
      junta(certo, [[h + v, 'esqueceu-fuso', `Essa é a hora da chegada no relógio de ${a[0]}. Falta trocar de fuso.`], [h + d, 'esqueceu-voo', 'Você trocou de fuso e esqueceu o tempo de voo.'], [h + v - d, 'lado-trocado', 'O tempo de voo está certo. O fuso foi para o lado errado.']]);
      return { t: `Um voo sai de ${a[0]} (${textoFuso(a[1])}) às ${hora(h)} e dura ${v} horas. Que horas são em ${b[0]} (${textoFuso(b[1])}) na chegada?`, certo: mod(certo, 24), erros,
        passos: [`Quanto tempo passou? ${hora(h)} mais ${v} horas: ${linha(h, h + v)}, em ${a[0]}.`, `Que horas são lá? ${b[0]} está ${duracao(Math.abs(d))} ${d > 0 ? 'adiante' : 'atrás'}.`, `Chegada: ${hora(certo)}, ${DIAS[Math.floor(certo / 24)] || 'dois dias depois'}.`] };
    }
    junta(v, [[v + d, 'nao-trocou-relogio', 'Você comparou dois relógios diferentes. Ponha os dois horários no mesmo relógio.'], [v + 2 * d, 'fuso-ao-contrario', 'O fuso foi somado para o lado errado.']]);
    const dia = Math.floor(certo / 24);
    return { t: `Um voo sai de ${a[0]} (${textoFuso(a[1])}) às ${hora(h)} e chega a ${b[0]} (${textoFuso(b[1])}) às ${hora(certo)}, ${DIAS[dia] || 'dois dias depois'}. Quanto durou?`, certo: v, erros,
      passos: [`Escolha um relógio só: o de ${a[0]}.`, `Na chegada, ${hora(certo)} em ${b[0]} são ${hora(h + v)} em ${a[0]}.`, `De ${hora(h)} até ${hora(h + v)}${h + v >= 24 ? ', passando da meia-noite' : ''}: ${v} horas.`] };
  }
  const n = entre(1, 11), oeste = r() < 0.5, g = oeste ? 12 + n : 12 - n, lon = (oeste ? -1 : 1) * n * 15;
  return { lon: true, t: `É meio-dia solar onde você está. O relógio com a hora de Greenwich marca ${hora(g)}. Qual é a sua longitude?`, certo: lon,
    erros: [{ v: -lon, erro: 'lado-trocado', t: `Os graus estão certos. Em Greenwich é ${oeste ? 'mais tarde' : 'mais cedo'} que aí: de que lado você está?` }],
    passos: [`Quantas horas de diferença? ${n}.`, `Quantos graus? ${n} × 15 = ${n * 15}°.`, `Lado? Em Greenwich é ${oeste ? 'mais tarde, então você está a oeste' : 'mais cedo, então você está a leste'}: ${textoLon(lon)}.`] };
}
function linha(de, para) { return para >= 24 ? `${hora(para)} do dia seguinte` : para < 0 ? `${hora(para)} do dia anterior` : hora(para); }
// aceita 45 O, 45° oeste, 30 L, 0, 180
export function lerLon(s) { const m = String(s).trim().match(/^(\d{1,3}(?:[.,]\d+)?)\s*(?:°|º|graus)?\s*(?:a)?\s*(l|e|leste|o|w|oeste)?$/i); if (!m) return null; const n = +m[1].replace(',', '.'); if (n === 0 || n === 180) return n; return m[2] ? (/^[le]/i.test(m[2]) ? n : -n) : null; }
export function lerFuso(s) { const m = String(s).trim().match(/^([+−-])?\s*(\d{1,2})$/); return m && (m[1] || +m[2] === 0) ? (m[1] === '+' ? 1 : -1) * +m[2] + 0 : null; }
// Posição do Sol no céu de um lugar: altura em graus e direção (x leste, y para cima, z sul). decl: 0 no equinócio, -23,2 em 30 de dezembro.
export function solNoCeu(lat, lon, utc, decl = 0) {
  const g = Math.PI / 180, f = lat * g, d = decl * g, H = (horaSol(lon, utc) - 12) * GRAUS_POR_HORA * g;
  const y = Math.sin(f) * Math.sin(d) + Math.cos(f) * Math.cos(d) * Math.cos(H), x = -Math.cos(d) * Math.sin(H), n = Math.cos(f) * Math.sin(d) - Math.sin(f) * Math.cos(d) * Math.cos(H);
  return { altura: Math.asin(y) / g, x, y, z: -n };
}
