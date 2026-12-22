// node lab3d/web/experiencias/projecoes/molde.teste.mjs
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { molde, centro, g, R, rumoNoMapa, navegar, mercY, alturaMapa } from './molde.js';
const perto = (a, b, e, q) => assert.ok(Math.abs(a - b) <= e, `${q}: ${a} ≠ ${b}`);
const casos = {
  'globo: todo ponto na esfera e no lugar certo'() {
    for (let la = -90; la <= 90; la += 15) for (let lo = -179; lo < 180; lo += 17) for (const L of [30, 15]) {
      const p = molde(g(la), g(lo), g(centro(lo, L)));
      perto(p[0], R * Math.cos(g(la)) * Math.cos(g(lo)), 1e-9, 'x'); perto(p[1], R * Math.sin(g(la)), 1e-9, 'y'); perto(p[2], -R * Math.cos(g(la)) * Math.sin(g(lo)), 1e-9, 'z');
    }
  },
  'papel: a tira guarda a largura real, e esticada fecha o vão'() {
    for (const la of [0, 30, 60]) {
      const larg = (s) => Math.abs(molde(g(la), g(15), 0, { a: 1, s })[2] - molde(g(la), g(-15), 0, { a: 1, s })[2]);
      perto(larg(0), R * g(30) * Math.cos(g(la)), 1e-3, 'largura real'); perto(larg(1), R * g(30), 1e-3, 'fechada');
    }
    const [e, d] = [molde(g(50), g(30), g(15), { a: 1, s: 1 }), molde(g(50), g(30), g(45), { a: 1, s: 1 })];
    perto(e[2], d[2], 1e-3, 'tiras vizinhas se encostam');
  },
  'papel plano e altura de Mercator'() {
    const p = molde(g(60), g(170), g(165), { a: 1, s: 1, m: 1 });
    perto(p[0], R, 5e-3, 'plano'); perto(p[1], R * mercY(g(60)), 1e-3, 'altura');
  },
  'desenrolar não rasga: posições contínuas em a'() {
    let q = null;
    for (let a = 0; a <= 1; a += 0.01) { const p = molde(g(40), g(100), g(105), { a }); if (q) assert.ok(Math.hypot(...p.map((v, i) => v - q[i])) < 0.6); q = p; }
  },
  'Lisboa a Terra Nova: 281° erra por mais de 250 km; 286° chega'() {
    const A = { lat: 38.7, lon: -9.2 }, B = { lat: 47.55, lon: -52.7 };
    assert.equal(Math.round(rumoNoMapa(A, B, 0)), 281); assert.equal(Math.round(rumoNoMapa(A, B, 1)), 286);
    const erro = (r) => (navegar(A, r, B.lon).at(-1).lat - B.lat) * 111.2;
    perto(erro(281), -285, 2, 'carta'); perto(erro(286), 24, 2, 'Mercator'); assert.ok(erro(281.4998) < -250);
  },
  'rumo constante é reta em Mercator e curva na carta'() {
    const r = navegar({ lat: 38.7, lon: -9.2 }, 286, -52.7), meio = r[45];
    const desv = (m) => alturaMapa(g(meio.lat), m) - (alturaMapa(g(r[0].lat), m) + alturaMapa(g(r.at(-1).lat), m)) / 2;
    perto(desv(1), 0, 1e-9, 'reta'); assert.ok(Math.abs(desv(0)) > 0.01);
  },
  'contorno da Islândia nos dados'() {
    const l = JSON.parse(readFileSync(new URL('./dados/mundo.json', import.meta.url))).costa.find((c) => Math.min(...c.filter((_, i) => i % 2 === 0)) === -2448);
    assert.ok(l.length > 200);
  },
};
for (const [n, f] of Object.entries(casos)) { f(); console.log('ok', n); }
