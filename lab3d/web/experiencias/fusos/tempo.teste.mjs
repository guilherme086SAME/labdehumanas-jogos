// node lab3d/web/experiencias/fusos/tempo.teste.mjs
import test from 'node:test'; import assert from 'node:assert/strict';
import * as T from './tempo.js';
const perto = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`);
test('15 graus por hora e 4 minutos por grau', () => { perto(T.GRAUS_POR_HORA, 15); perto(T.MIN_POR_GRAU, 4); });
test('o meio-dia anda para oeste', () => { perto(T.lonDoSol(12), 0); perto(T.lonDoSol(15), -45); perto(T.lonDoSol(9), 45); });
test('Recife e Rio Branco: 2h12', () => { const u = 12 + 68 / 15; perto(T.horaSol(-68, u), 12); assert.equal(T.hora(T.horaSol(-35, u)), '14h12'); });
test('exemplos da etapa 2', () => { perto(T.horaSol(-75, 12 + 2) , 9); assert.equal(T.hora(9 + (75 + 60) / 15), '18h'); });
test('Rio e São Paulo: 16 minutos', () => assert.equal(T.hora(20 - 4 * 4 / 60), '19h44'));
test('fuso pelo meridiano central', () => { assert.equal(T.fusoDe(-51), -3); assert.equal(T.fusoDe(-57), -4); assert.equal(T.fusoDe(-35), -2); assert.equal(T.fusoDe(0.1), 0); assert.equal(T.fusoDe(139), 9); });
test('meio-dia solar no relógio legal', () => { assert.equal(T.hora(T.meioDiaNoRelogio(-57, -3)), '12h48'); assert.equal(T.hora(T.meioDiaNoRelogio(76, 8)), '14h56'); assert.equal(T.hora(T.meioDiaNoRelogio(-35, -3)), '11h20'); });
test('data de cada lado de 180 graus', () => { assert.equal(T.diaEm(179.9, 6) - T.diaEm(-179.9, 6), 0 - -1); assert.equal(T.diaEm(0, 0), 0); assert.equal(T.diaEm(-45, 1), -1); });
test('ler e escrever horas', () => { perto(T.lerHora('14h12'), 14.2); perto(T.lerHora('9'), 9); perto(T.lerHora('9:30'), 9.5); assert.equal(T.lerHora('xx'), null); assert.equal(T.lerHora('9h75'), null); assert.equal(T.hora(24), '0h'); assert.equal(T.hora(-1), '23h'); assert.equal(T.textoFuso(5.5), '+5h30'); });
test('treino: 4000 sorteios, resposta refeita por outro caminho', () => {
  for (const tipo of Object.keys(T.TIPOS)) for (let i = 0; i < 800; i++) {
    const q = T.sortear(tipo), n = [...q.t.replace(/\([^)]*\)/g, '').matchAll(/(\d+)h(\d\d)?/g)].map((m) => +m[1] + (+m[2] || 0) / 60), f = [...q.t.matchAll(/\(([+−]?)(\d+)(?:h(\d+))?\)/g)].map((m) => (m[1] === '−' ? -1 : 1) * (+m[2] + (+m[3] || 0) / 60));
    assert.ok(!/NaN|undefined/.test(q.t + q.passos.join() + JSON.stringify(q.erros)), q.t); assert.equal(q.passos.length, 3);
    if (tipo === 'longitude') { const l = [...q.t.matchAll(/(\d+)°(?: ([LO]))?/g)].map((m) => (m[2] === 'O' ? -1 : 1) * +m[1]); perto(q.certo, T.mod(n[0] - l[0] / 15 + l[1] / 15, 24)); }
    if (tipo === 'fuso') perto(q.certo, T.mod(n[0] - f[0] + f[1], 24));
    if (tipo === 'chegada') perto(q.certo, T.mod(n[0] - f[0] + +q.t.match(/dura (\d+)/)[1] + f[1], 24));
    if (tipo === 'duracao') perto(T.mod(q.certo, 24), T.mod((n[1] - f[1]) - (n[0] - f[0]), 24));
    if (tipo === 'lugar') perto(T.horaSol(q.certo, n[0]), 12);
    for (const e of q.erros) assert.ok(Math.abs(e.v - q.certo) > 1e-6);
  }
});
