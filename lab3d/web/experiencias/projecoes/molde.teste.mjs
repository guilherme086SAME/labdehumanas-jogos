// node lab3d/web/experiencias/projecoes/molde.teste.mjs
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { molde, centro, g, R, rumoNoMapa, navegar, mercY, alturaMapa, outra, coneDe, esticaAte } from './molde.js';
import { adensar, areaPlana } from './projecao.js';
const perto = (a, b, e, q) => assert.ok(Math.abs(a - b) <= e, `${q}: ${a} ≠ ${b}`);
const casos = {
  'cilindro aberto é o mapa de Mercator, e enrolado encosta no Equador'() {
    for (const la of [-60, 0, 40, 75]) for (const lo of [-170, 0, 95]) {
      const o = outra(g(la), g(lo), { tipo: 1, d: 1 }), m = molde(g(la), g(lo), 0, { a: 1, s: 1, m: 1 }); o.forEach((v, i) => perto(v, m[i], 1e-9, 'aberto'));
      const c = outra(g(la), g(lo), { tipo: 1, d: 0 }); perto(Math.hypot(c[0], c[2]), R, 1e-9, 'raio do cilindro');
    }
  },
  'cone e plano tocam a esfera no contato e esticam o previsto'() {
    for (const l0 of [30, 50, 70]) { const p = outra(g(l0), g(33), { tipo: 2, d: 0, lat0: g(l0) }), q = molde(g(l0), g(33), g(33)); p.forEach((v, i) => perto(v, q[i], 1e-9, 'contato do cone')); }
    perto(outra(g(90), 0, { tipo: 3 })[1], R, 1e-9, 'plano no polo');
    for (const [tipo, la] of [[2, 35], [2, 70], [3, 35], [3, 66.5]]) for (const d of [0, 1]) {   // medida no desenho = fórmula
      const h = 1e-5, f = { tipo, d, lat0: g(50) }, a = outra(g(la) - h, 0, f), b = outra(g(la) + h, 0, f), k = Math.hypot(...a.map((v, i) => v - b[i])) / (2 * h * R);
      const { n, F } = coneDe(g(50)); perto(k, tipo === 3 ? 2 / (1 + Math.sin(g(la))) : (n * F) / Math.tan(Math.PI / 4 + g(la) / 2) ** n / Math.cos(g(la)), 1e-4, 'escala');
    }
    perto(esticaAte(1, 35, 70), 2.92, 0.01, 'Europa no cilindro'); perto(esticaAte(2, 35, 70, 50), 1.08, 0.01, 'Europa no cone'); perto(esticaAte(3, 66.5, 90), 1.04, 0.01, 'Ártico no plano');
  },
  'mapa apertado guarda as áreas: Groenlândia com 7% da África'() {
    const d = JSON.parse(readFileSync(new URL('./dados/mundo.json', import.meta.url), 'utf8')).regioes, pct = (e) => (100 * areaPlana(adensar(d.groenlandia, 2), (la, lo) => [lo, alturaMapa(la, 1, e)], 1)) / areaPlana(adensar(d.africa, 2), (la, lo) => [lo, alturaMapa(la, 1, e)], 1);
    perto(pct(0), 105, 1.5, 'Mercator'); perto(pct(1), 7.2, 0.2, 'Gall-Peters'); assert.ok(pct(1.8) < 5, 'apertado demais');
  },
  'mapa da ONU guarda a distância até o polo; Robinson segue a tabela'() {
    for (const la of [80, 0, -40]) { const p = outra(g(la), g(77), { tipo: 4 }); perto(Math.hypot(p[1], p[2]), R * g(90 - la), 1e-9, 'distância ao polo'); }
    const r = outra(g(45), g(100), { tipo: 5 }); perto(r[1], 1.3523 * R * 0.5571, 1e-9, 'Y 45'); perto(-r[2], 0.8487 * R * 0.8962 * g(100), 1e-9, 'X 45');
    perto(outra(g(-90), 0, { tipo: 5 })[1], -1.3523 * R, 1e-9, 'polo sul');
  },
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
