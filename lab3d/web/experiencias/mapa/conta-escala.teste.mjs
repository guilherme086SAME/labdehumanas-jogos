// node lab3d/web/experiencias/mapa/conta-escala.teste.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { num, lerNum, sortear, tiposDe } from './conta-escala.js';
test('escreve e lê números', () => {
  assert.equal(num(50000), '50\u00a0000'); assert.equal(num(0.25), '0,25');
  for (const [s, n] of [['50 000', 50000], ['50.000', 50000], ['1:25 000', 25000], ['0,25', 0.25], ['0.25', 0.25], ['3 km', 3], ['1.000.000', 1000000], ['2.500', 2500], ['abc', null], ['', null]]) assert.equal(lerNum(s), n, s);
  for (const n of [0.05, 1.2, 250, 2500, 1000000]) assert.equal(lerNum(num(n)), n);
});
test('a conta se confere de volta, os erros são diferentes da resposta e a barra passa por ela', () => {
  for (const EM of [true, false]) for (const tipo of tiposDe(EM)) for (let i = 0; i < 2000; i++) {
    const q = sortear(tipo, EM), n = q.certo / q.passo;
    assert.ok(q.certo > 0 && Math.abs(n - Math.round(n)) < 1e-6 && q.certo > q.min && q.certo < q.max, JSON.stringify(q));
    assert.equal(q.passos.length, 3); assert.ok(q.erros.length >= 2);
    q.erros.forEach((e) => { assert.ok(Math.abs(e.v - q.certo) > 1e-9); assert.ok(Math.abs(lerNum(num(e.v)) - e.v) < 1e-5, `${tipo} ${e.v}`); });
    assert.equal(lerNum(num(q.certo)), q.certo);
    const v = (q.t.match(/\d[\d\u00a0]*(?:,\d+)?/g) || []).map(lerNum), perto = (a, b) => assert.ok(Math.abs(a - b) < 1e-6 * b, q.t + ' ' + a + ' ' + b);
    if (tipo === 'terreno') perto(q.certo, v[1] * v[2] / 1e5);
    if (tipo === 'papel') perto(q.certo * v[2] / 1e5, v[0]);
    if (tipo === 'escala') perto(q.certo * v[0] / 1e5, v[1]);
    if (tipo === 'area') perto(q.certo, v[2] * v[3] * (v[1] / 1e5) ** 2);
    if (tipo === 'copia') perto(q.certo * v[2] / 100, v[1]);
  }
});
