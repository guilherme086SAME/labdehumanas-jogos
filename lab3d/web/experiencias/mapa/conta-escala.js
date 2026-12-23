// Contas de escala, sem tela: escrever e ler números e sortear as contas do treino.
export const num = (n) => n.toLocaleString('pt-BR', { maximumFractionDigits: 6 }).replace(/\./g, '\u00a0');
// aceita 50 000, 50.000, 0,25, 0.25, 3 km, 1:25 000
export function lerNum(s) {
  const m = String(s).trim().replace(/^1\s*:\s*/, '').match(/^(\d[\d\s.,]*)/); if (!m) return null;
  let t = m[1].replace(/\s/g, ''); if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(t)) t = t.replace(/\./g, '');
  const n = +t.replace(',', '.'); return Number.isFinite(n) ? n : null;
}
const casas = (n) => +n.toFixed(9);
export const kmPorCm = (den) => casas(den / 100000);
// a barra do treino: um passo que passa pela resposta, sem que ela seja o primeiro ou o último valor
export function barra(certo) {
  const inteiro = (x) => Math.abs(x - Math.round(x)) < 1e-6;
  for (let e = 7; e >= -5; e--) for (const k of [5, 2.5, 1]) { const p = casas(k * 10 ** e), n = certo / p; if (inteiro(n) && n >= 4) return { min: p, max: casas(p * Math.max(40, Math.round(n) * 2)), passo: p }; }
  throw new Error('sem passo para ' + certo);
}
export const TIPOS = { terreno: 'Do mapa para o terreno', papel: 'Do terreno para o mapa', escala: 'Achar a escala', area: 'Área no mapa', copia: 'Mapa ampliado ou reduzido' };
export const tiposDe = (EM) => (EM ? ['terreno', 'papel', 'escala', 'area', 'copia'] : ['terreno', 'papel', 'escala']);
const DEN = { em: [20000, 25000, 50000, 100000, 200000, 250000, 500000, 1000000, 2500000, 5000000], sexto: [50000, 100000, 200000, 500000, 1000000] };
const ZERO = 'Confira os zeros: de centímetro para quilômetro, corte cinco.';

export function sortear(tipo, EM, r = Math.random) {
  const entre = (a, b) => a + Math.floor(r() * (b - a + 1)), um = (l) => l[entre(0, l.length - 1)];
  const den = um(EM ? DEN.em : DEN.sexto), km = kmPorCm(den), cm = EM ? um([2, 3, 4, 5, 6, 8, 10, 12, 1.5, 2.5, 4.5]) : entre(1, 5) * 2, dist = casas(km * cm);
  const lugar = EM ? 'no terreno' : 'de verdade', valor = `1 cm vale ${num(km)} km`;
  const zeros = (v) => [[v * 10, 'zero-a-mais', ZERO], [v / 10, 'zero-a-menos', ZERO]];
  const monta = (t, certo, un, erros, passos, regua) => ({ t, certo: casas(certo), un, passos, regua, ...barra(casas(certo)),
    erros: erros.reduce((l, [v, erro, t]) => (Math.abs(v - certo) < 1e-6 * certo || l.some((e) => Math.abs(e.v - v) < 1e-6 * v) ? l : [...l, { v: casas(v), erro, t }]), []) });
  const armada = { cm, km: dist };
  if (tipo === 'terreno') return monta(`Num mapa de 1:${num(den)}, dois lugares estão a ${num(cm)} cm. Qual é a distância ${lugar}, em quilômetros?`, dist, 'km', [
    [cm / km, 'dividiu', `Você dividiu. São ${num(cm)} pedaços, e cada um vale ${num(km)} km: a conta é de vezes.`], [dist * 1000, 'parou-no-metro', 'Esse é o valor em metros. Falta passar para quilômetros.'], ...zeros(dist)],
  [`${num(den)} cm são ${num(den / 100)} m, ou ${num(km)} km. Então ${valor}.`, `Na régua, são ${num(cm)} centímetros. Cada um leva mais ${num(km)} km.`, `${num(cm)} × ${num(km)} = ?`], armada);
  if (tipo === 'papel') return monta(`Dois lugares ficam a ${num(dist)} km ${lugar}. Quantos centímetros haverá entre eles num mapa de 1:${num(den)}?`, cm, 'cm', [
    [dist * km, 'multiplicou', `Você multiplicou. A pergunta é quantos pedaços de ${num(km)} km cabem em ${num(dist)} km: a conta é de dividir.`], ...zeros(cm)],
  [`${num(den)} cm são ${num(km)} km. Então ${valor}.`, `Na régua, veja quantos pedaços de ${num(km)} km cabem em ${num(dist)} km.`, `${num(dist)} ÷ ${num(km)} = ?`], armada);
  if (tipo === 'escala') return monta(`${num(cm)} cm no mapa valem ${num(dist)} km ${lugar}. Qual é a escala?`, den, '1:', [
    [den / 100, 'deixou-em-metros', 'Esse é o valor de 1 cm em metros. Na escala, os dois lados ficam em centímetros.'], [den / 1000, 'deixou-em-metros', 'Falta passar o terreno para centímetros.'], [km, 'deixou-em-quilometros', 'Esse é o valor de 1 cm em quilômetros. Na escala, os dois lados ficam em centímetros.'],
    [dist * 100000, 'nao-dividiu', `Esse é o valor de ${num(cm)} cm. A escala diz quanto vale 1 cm.`], ...zeros(den)],
  [`Primeiro, quanto vale 1 cm? ${num(dist)} ÷ ${num(cm)} = ${num(km)} km.`, `Agora passe ${num(km)} km para centímetros. Cada quilômetro tem 100 000 cm.`, `${num(km)} × 100 000 = ?`], armada);
  if (tipo === 'area') {
    const a = entre(1, 4), b = entre(2, 6), certo = a * b * km * km;
    return monta(`Num mapa de 1:${num(den)}, uma fazenda é um retângulo de ${a} cm por ${b} cm. Qual é a área dela no terreno, em km²?`, certo, 'km²', [
      [a * b * km, 'um-lado-so', 'Você aumentou um lado só. Passe os dois lados para quilômetros e depois multiplique.'], [2 * (a + b) * km, 'perimetro', 'Essa é a volta da fazenda, somando os lados. A área é um lado vezes o outro.'], [a * b, 'area-do-papel', 'Essa é a área no papel, em cm². Passe os lados para quilômetros.'], ...zeros(certo)],
    [`${num(den)} cm são ${num(km)} km. Então ${valor}.`, `Um lado: ${a} × ${num(km)} = ${num(a * km)} km. O outro: ${b} × ${num(km)} = ${num(b * km)} km.`, `${num(a * km)} × ${num(b * km)} = ?`], { cm: b, km: casas(b * km) });
  }
  const o = um([50000, 100000, 200000, 500000, 1000000]), f = um([2, 4, 0.5]), novo = o / f, oKm = kmPorCm(o), maior = f > 1;
  return monta(`Um mapa de 1:${num(o)} foi copiado com zoom de ${f * 100}%. Qual é a escala da cópia?`, novo, '1:', [
    [o * f, 'denominador-dobrado', `Foi para o lado errado. O desenho ficou ${maior ? 'maior: 1 cm agora vale menos terreno' : 'menor: 1 cm agora vale mais terreno'}.`], [o, 'numerica-na-copia', 'Essa era a escala antes da cópia. O desenho mudou de tamanho.'], ...zeros(novo)],
  [`Antes, 1 cm valia ${num(o)} cm no terreno.`, `Na cópia, esse 1 cm do papel mede ${num(f)} cm e continua valendo ${num(o)} cm.`, `${num(o)} ÷ ${num(f)} = ?`], { cm: f, km: oKm });
}
