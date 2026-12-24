// node lab3d/web/experiencias/fusos/tempo.teste.mjs
import test from 'node:test'; import assert from 'node:assert/strict';
import * as T from './tempo.js';
import { diaDaSemana, corDaHora } from '../../componentes/fileira-horas.js';
const perto = (a, b, t = '') => assert.ok(Math.abs(a - b) < 1e-9, `${t} ${a} ≠ ${b}`);
const em = (nome, utc) => utc + T.EM[nome].fuso;   // hora contada desde 0h do dia 0
test('15 graus por hora e 4 minutos por grau', () => { perto(T.GRAUS_POR_HORA, 15); perto(T.MIN_POR_GRAU, 4); });
test('o meio-dia anda para oeste', () => { perto(T.lonDoSol(12), 0); perto(T.lonDoSol(15), -45); perto(T.lonDoSol(9), 45); });
test('Rio e São Paulo: 16 minutos', () => assert.equal(T.hora(20 - 4 * 4 / 60), '19h44'));
test('fuso pelo meridiano central', () => { assert.equal(T.fusoDe(-51), -3); assert.equal(T.fusoDe(-57), -4); assert.equal(T.fusoDe(-35), -2); assert.equal(T.fusoDe(0.1), 0); assert.equal(T.fusoDe(139), 9); });
test('meio-dia solar no relógio legal', () => { assert.equal(T.hora(T.meioDiaNoRelogio(-57, -3)), '12h48'); assert.equal(T.hora(T.meioDiaNoRelogio(76, 8)), '14h56'); });
test('ler e escrever horas', () => { perto(T.lerHora('14h12'), 14.2); perto(T.lerHora('9'), 9); perto(T.lerHora('9:30'), 9.5); assert.equal(T.lerHora('xx'), null); assert.equal(T.lerHora('9h75'), null); assert.equal(T.hora(24), '0h'); assert.equal(T.hora(-1), '23h'); assert.equal(T.textoFuso(5.5), '+5h30'); });
test('a caixa da hora não aceita 31h nem hora negativa', () => { assert.equal(T.HORA.ler('31'), null); assert.equal(T.HORA.ler('−3'), null); perto(T.HORA.ler('24h'), 24); perto(T.HORA.ler('20h08'), 20 + 8 / 60); assert.match(T.HORA.formato('31h'), /Tire 24 de 31/); assert.match(T.HORA.formato('-3'), /Some 24 a −3/); assert.match(T.HORA.formato('abc'), /14h12/); });
test('duração escrita de vários jeitos', () => { for (const s of ['3', '3h', '3 h', '3 horas']) perto(T.HORAS.ler(s), 3, s); perto(T.HORAS.ler('2h30'), 2.5); perto(T.HORAS.ler('1 hora'), 1); });
test('cada cidade cai perto do meridiano do próprio fuso', () => { for (const c of Object.values(T.EM)) { const d = T.mod(c.lon - c.fuso * 15 + 180, 360) - 180; assert.ok(Math.abs(d) < 24, `${c.nome} ${d}`); } });
test('contas das telas, refeitas pela hora mundial', () => {
  const casos = [[12, 'Brasília', 9, 'Londres', 12], [12, 'Brasília', 9, 'Lima', 7], [12, 'Brasília', 9, 'Pequim', 20], [18, 'Brasília', 15, 'Cidade da Guatemala', 12], [25, 'São Paulo', 22, 'Londres', 25], [25, 'Londres', 25, 'Lima', 20], [36, 'Londres', 36, 'São Paulo', 33], [47, 'Londres', 47, 'São Paulo', 44],
    [26, 'São Paulo', 23, 'Nova York', 21], [36, 'São Paulo', 33, 'Nova York', 31], [18, 'Manaus', 14, 'Brasília', 15], [21, 'Manaus', 17, 'Brasília', 18], [15, 'Brasília', 12, 'Fernando de Noronha', 13], [15, 'Manaus', 11, 'Rio Branco', 10], [-3, 'Apia', 10, 'Pago Pago', -14], [-6, 'Auckland', 6, 'Honolulu', -16], [3, 'Auckland', 15, 'Honolulu', -7]];
  for (const [u, a, ha, b, hb] of casos) { perto(em(a, u), ha, a); perto(em(b, u), hb, b); }
  assert.equal(diaDaSemana(25, 0), 'terça'); assert.equal(diaDaSemana(31, 4), 'sábado'); assert.equal(diaDaSemana(-7, 0), 'domingo'); assert.equal(diaDaSemana(-12, 3), 'quarta');
});
test('a cor da hora segue o Sol: noite, amanhecer, dia, meio-dia', () => { assert.equal(corDaHora(3)[0], corDaHora(22)[0]); assert.equal(corDaHora(6)[0], corDaHora(18)[0]); assert.notEqual(corDaHora(12)[0], corDaHora(11)[0]); assert.equal(corDaHora(-4)[0], corDaHora(20)[0]); });
test('treino: 5600 sorteios, resposta refeita por outro caminho', () => {
  for (const tipo of Object.keys(T.TIPOS).concat('espera')) for (let i = 0; i < 800; i++) {
    const q = T.sortear(tipo), n = [...q.t.replace(/\([^)]*\)/g, '').matchAll(/(\d+)h(\d\d)?/g)].map((m) => +m[1] + (+m[2] || 0) / 60), f = [...q.t.matchAll(/\(([+−]?)(\d+)(?:h(\d+))?\)/g)].map((m) => (m[1] === '−' ? -1 : 1) * (+m[2] + (+m[3] || 0) / 60));
    assert.ok(!/NaN|undefined/.test(q.t + q.passos.join() + JSON.stringify(q.erros)), q.t); assert.equal(q.passos.length, 3); assert.ok(q.mudou in T.MUDOU);
    if (tipo === 'longitude') { const l = [...q.t.matchAll(/(\d+)°(?: ([LO]))?/g)].map((m) => (m[2] === 'O' ? -1 : 1) * +m[1]); perto(q.certo, T.mod(n[0] - l[0] / 15 + l[1] / 15, 24)); }
    if (tipo === 'fuso') perto(q.certo, T.mod(n[0] - f[0] + f[1], 24));
    if (tipo === 'chegada') perto(q.certo, T.mod(n[0] - f[0] + +q.t.match(/dura (\d+)/)[1] + f[1], 24));
    if (tipo === 'duracao') perto(T.mod(q.certo, 24), T.mod((n[1] - f[1]) - (n[0] - f[0]), 24));
    if (tipo === 'espera') perto(q.certo, T.mod(n[0] + +q.t.match(/daqui a (\d+)/)[1], 24));
    if (tipo === 'lugar') perto(T.horaSol(q.certo, n[0]), 12);
    if (q.h !== undefined) {   // o desenho na fileira acaba na resposta, e o dia escrito é o dia certo
      const fim = q.h + q.lugar + q.tempo; if (q.duracao) perto(q.certo, q.tempo); else perto(T.mod(fim, 24), q.certo); assert.ok(Math.abs(q.lugar) < 12, q.t);
      assert.equal(q.mudou, q.lugar && q.tempo ? 'dois' : q.lugar ? 'lugar' : 'tempo'); if (!q.duracao) assert.equal(/(no dia|do dia) seguinte\.$/.test(q.passos[2]), fim >= 24 && fim < 48, q.passos.join(' ')); if (!q.duracao) assert.equal(/(no dia|do dia) anterior\.$/.test(q.passos[2]), fim < 0, q.passos.join(' '));
    }
    for (const e of q.erros) assert.ok(Math.abs(e.v - q.certo) > 1e-6);
  }
});
test('questões de prova', () => { const [a, b] = T.PROVAS; perto(T.mod(8 - 1 + 56, 24), a.certo); assert.equal(1 + Math.floor((8 - 1 + 56) / 24), 3); perto(T.mod(6 - 12 + 10 - 10, 24), b.certo); assert.equal(diaDaSemana(6 - 12 + 10 - 10, 0), 'domingo'); for (const q of T.PROVAS) for (const e of q.erros) assert.notEqual(e.v, q.certo); });
