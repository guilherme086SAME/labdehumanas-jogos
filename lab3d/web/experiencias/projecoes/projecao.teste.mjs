// node lab3d/web/experiencias/projecoes/projecao.teste.mjs
// Confere as fórmulas com os exemplos numéricos de Snyder (1987) e com as propriedades de cada projeção.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { mercator, gallPeters, lambertConica, estereoPolar, naEsfera, coneRho, CONE, destino, adensar, areaEsfera, areaPlana, cilEquivalente, parametrosCone } from './projecao.js';

const g = (d) => (d * Math.PI) / 180;
const perto = (a, b, tol, msg) => assert.ok(Math.abs(a - b) < tol, `${msg}: ${a} ≠ ${b}`);
let n = 0;
const caso = (nome, f) => { f(); n++; console.log('ok', nome); };

caso('Mercator, exemplo de Snyder p. 266 (R = 1, λ0 = −180°, 35° N 75° O)', () => {
  const [x, y] = mercator(g(35), g(-75) - g(-180), 1);
  perto(x, 1.8325957, 1e-6, 'x');
  perto(y, 0.6528366, 1e-6, 'y');
});

caso('Lambert cônica, exemplo de Snyder p. 296 (φ1 = 33°, φ2 = 45°, φ0 = 23°, λ0 = −96°)', () => {
  const p = lambertConica(g(35), g(-75), { lat1: g(33), lat2: g(45), lat0: g(23), lon0: g(-96), r: 1 });
  perto(p.n, 0.6304777, 1e-6, 'n');
  perto(p.x, 0.2966785, 1e-6, 'x');
  perto(p.y, 0.2462112, 1e-6, 'y');
});

// escala ao longo do meridiano (h) e do paralelo (k), por diferenças finitas
function escalas(f, lat, lon) {
  const e = 1e-6, R = 6.371;
  const [x0, y0] = f(lat, lon), [x1, y1] = f(lat + e, lon), [x2, y2] = f(lat, lon + e);
  const h = Math.hypot(x1 - x0, y1 - y0) / (R * e);
  const k = Math.hypot(x2 - x0, y2 - y0) / (R * Math.cos(lat) * e);
  const ang = Math.acos(((x1 - x0) * (x2 - x0) + (y1 - y0) * (y2 - y0)) / (Math.hypot(x1 - x0, y1 - y0) * Math.hypot(x2 - x0, y2 - y0)));
  return { h, k, ang };
}

caso('Mercator é conforme: h = k = sec φ e grade em 90°', () => {
  for (const lat of [0, 30, 60, 80]) {
    const { h, k, ang } = escalas(mercator, g(lat), 0.3);
    perto(h, k, 1e-4, `h=k em ${lat}°`);
    perto(h, 1 / Math.cos(g(lat)), 1e-4, `sec φ em ${lat}°`);
    perto(ang, Math.PI / 2, 1e-6, `ângulo em ${lat}°`);
  }
});

caso('Gall-Peters é equivalente: h·k = 1 em toda latitude; forma só certa em 45°', () => {
  for (const lat of [0, 30, 45, 60, 80]) {
    const { h, k } = escalas(gallPeters, g(lat), 0.3);
    perto(h * k, 1, 1e-4, `área em ${lat}°`);
  }
  const em45 = escalas(gallPeters, g(45), 0.3);
  perto(em45.h, em45.k, 1e-4, 'h = k nos paralelos padrão');
});

caso('Estereográfica polar = raio saído do Polo Sul que corta o plano tangente no Polo Norte', () => {
  const R = 6.371;
  for (const lat of [-20, 0, 30, 60, 89]) {
    const [, , rho] = estereoPolar(g(lat), 0.7);
    const [px, py] = [R * Math.cos(g(lat)), R * Math.sin(g(lat))];
    const t = (2 * R) / (py + R); // do ponto (0, −R) até y = R
    perto(rho, px * t, 1e-9, `raio em ${lat}°`);
  }
  const { h, k } = escalas((la, lo) => estereoPolar(la, lo).slice(0, 2), g(40), 0.5);
  perto(h, k, 1e-4, 'conforme');
});

caso('Cone tangente em 30° S: n = 0,5, ρ(30° S) = distância do ápice ao ponto de tangência', () => {
  perto(CONE.n, 0.5, 1e-12, 'n');
  const R = 6.371;
  perto(coneRho(g(-30)), CONE.L0, 1e-9, 'ρ0');
  const apice = [0, -R / Math.sin(g(30)), 0];
  const t = naEsfera(g(-30), 0);
  perto(Math.hypot(t[0] - apice[0], t[1] - apice[1], t[2] - apice[2]), CONE.L0, 1e-9, 'geratriz');
  // conforme: h = k na lei da cônica de Lambert (k = ρ n / (R cos φ))
  for (const lat of [-70, -30, 0, 40]) {
    const e = 1e-6, la = g(lat);
    const h = Math.abs(coneRho(la + e) - coneRho(la)) / (R * e);
    const k = (coneRho(la) * CONE.n) / (R * Math.cos(la));
    perto(h, k, 1e-4, `h=k em ${lat}°`);
  }
  perto((coneRho(g(-30)) * CONE.n) / (R * Math.cos(g(-30))), 1, 1e-9, 'k = 1 no paralelo padrão');
});

caso('Círculo de Tissot: pontos a 800 km do centro, na esfera', () => {
  const d = 800 / 6371;
  for (const az of [0, 1, 2.5, 4]) {
    const [la, lo] = destino(g(60), g(-40), d, az);
    const a = naEsfera(g(60), g(-40), 1), b = naEsfera(la, lo, 1);
    perto(Math.acos(a[0] * b[0] + a[1] * b[1] + a[2] * b[2]), d, 1e-9, 'distância');
  }
});

caso('Áreas com o mesmo contorno: Gall-Peters mede no mapa a mesma área da esfera', () => {
  const d = JSON.parse(readFileSync(new URL('./dados/mundo.json', import.meta.url)));
  const r = {};
  for (const nome of ['groenlandia', 'africa', 'brasil']) {
    const a = adensar(d.regioes[nome]);
    r[nome] = { terra: areaEsfera(a), merc: areaPlana(a, mercator), gp: areaPlana(a, gallPeters) };
    perto(r[nome].gp / r[nome].terra, 1, 2e-4, `equivalência em ${nome}`);
  }
  const razao = (k) => r.groenlandia[k] / r.africa[k];
  console.log('   Groenlândia/África: Terra', razao('terra').toFixed(4), 'Mercator', razao('merc').toFixed(4), 'Gall-Peters', razao('gp').toFixed(4));
  console.log('   km² (contorno simplificado):', Object.entries(r).map(([k, v]) => `${k} ${Math.round(v.terra)}`).join(', '));
});

caso('Cilíndricas equivalentes (Lambert 0°, Behrmann 30°, Gall-Peters 45°): h·k = 1 e h = k no paralelo padrão', () => {
  for (const fs of [0, 30, 45, 60]) {
    const c = Math.cos(g(fs)), f = (la, lo) => cilEquivalente(la, lo, c);
    for (const lat of [0, 20, 50, 75]) { const { h, k } = escalas(f, g(lat), 0.3); perto(h * k, 1, 1e-4, `área em ${lat}° (φs ${fs}°)`); }
    const p = escalas(f, g(fs), 0.3);
    perto(p.h, 1, 1e-4, `h = 1 em φs ${fs}°`);
    perto(p.k, 1, 1e-4, `k = 1 em φs ${fs}°`);
  }
});

caso('Cone em qualquer paralelo (20° a 70°, norte e sul): ρ(φ0) = geratriz, k = 1 no contato, conforme', () => {
  const R = 6.371;
  for (const d of [-70, -45, -20, 20, 35, 70]) {
    const c = parametrosCone(g(d));
    perto(c.rho(g(d)), c.L0, 1e-9, `ρ0 em ${d}°`);
    perto((c.rho(g(d)) * c.n) / (R * Math.cos(g(d))), 1, 1e-9, `k = 1 em ${d}°`);
    const apice = [0, Math.sign(d) * R / Math.sin(Math.abs(g(d))), 0], t = naEsfera(g(d), 0);
    perto(Math.hypot(t[0] - apice[0], t[1] - apice[1], t[2] - apice[2]), c.L0, 1e-9, `geratriz em ${d}°`);
    for (const lat of [d - 15, d + 15]) {
      const e = 1e-6, la = g(lat);
      const h = Math.abs(c.rho(la + e) - c.rho(la)) / (R * e), k = (c.rho(la) * c.n) / (R * Math.cos(la));
      perto(h, k, 1e-4, `conforme em ${lat}° (φ0 ${d}°)`);
    }
  }
  // o cone padrão (30° S) confere com a fórmula geral de Snyder com φ1 = φ2
  const L = lambertConica(g(10), 0.4, { lat1: g(30), r: 6.371 });
  perto(parametrosCone(g(30)).rho(g(10)), L.rho, 1e-9, 'Snyder com φ1 = φ2');
});

console.log(`\n${n} casos conferidos.`);
