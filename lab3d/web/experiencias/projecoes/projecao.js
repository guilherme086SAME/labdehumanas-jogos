// Fórmulas das projeções (Snyder, J. P. Map Projections: A Working Manual. USGS PP 1395, 1987), na esfera.
// Usadas pela cena (áreas e círculos na esfera) e pelos testes. As contas da deformação estão em molde.js.
// Ângulos em radianos. Eixos do palco: polo Norte em +Y, longitude 0° em +X, 90° L em −Z.

export const R = 6.371; // 1 unidade = 1.000 km
export const LAT_MERC = (85 * Math.PI) / 180; // Mercator vai ao infinito no polo: corte em 85°
export const COS45 = Math.SQRT1_2;
export const CONE_LAT0 = (-30 * Math.PI) / 180; // cônica conforme de Lambert, tangente em 30° S
export const CONE_LAT_MAX = (45 * Math.PI) / 180; // o cone vai até 45° no hemisfério oposto ao do contato
export const PLANO_LAT_MIN = (-20 * Math.PI) / 180; // estereográfica polar: do Polo Norte a 20° S

const { sin, cos, tan, log, atan2, asin, sqrt, PI } = Math;

// ---- fórmulas planas (Snyder) ----
export const mercator = (lat, lon, r = R) => [r * lon, r * log(tan(PI / 4 + lat / 2))]; // (7-1), (7-2)
// cilíndrica equivalente com paralelos padrão ±φs (Snyder 10-1, 10-2): Lambert φs = 0°, Behrmann 30°, Gall-Peters 45°
export const cilEquivalente = (lat, lon, cosS, r = R) => [r * lon * cosS, (r * sin(lat)) / cosS];
export const gallPeters = (lat, lon, r = R) => cilEquivalente(lat, lon, COS45, r);

// Lambert conforme cônica, esfera (15-1 a 15-4). Com φ1 = φ2 vale n = sen φ1.
export function lambertConica(lat, lon, { lat1, lat2 = lat1, lat0 = lat1, lon0 = 0, r = R }) {
  const n = lat1 === lat2 ? sin(lat1)
    : log(cos(lat1) / cos(lat2)) / log(tan(PI / 4 + lat2 / 2) / tan(PI / 4 + lat1 / 2));
  const F = (cos(lat1) * tan(PI / 4 + lat1 / 2) ** n) / n;
  const rho = (r * F) / tan(PI / 4 + lat / 2) ** n;
  const rho0 = (r * F) / tan(PI / 4 + lat0 / 2) ** n;
  const theta = n * (lon - lon0);
  return { x: rho * sin(theta), y: rho0 - rho * cos(theta), rho, theta, n };
}

// Estereográfica polar norte, esfera, k0 = 1 (21-33 com φ1 = 90°): ρ = 2R tan(π/4 − φ/2).
export const estereoPolar = (lat, lon, r = R) => {
  const rho = 2 * r * tan(PI / 4 - lat / 2);
  return [rho * sin(lon), -rho * cos(lon), rho];
};

// ---- posições 3D ----
export const naEsfera = (lat, lon, r = R) => [r * cos(lat) * cos(lon), r * sin(lat), -r * cos(lat) * sin(lon)];

// Cone tangente no paralelo φ0 (norte ou sul). Cone sul: conta-se como cone norte com φ' = −φ e espelha-se Y.
// n = sen|φ0|; F = cos|φ0| · tanⁿ(π/4 + |φ0|/2) / n; ρ = R·F / tanⁿ(π/4 + φ'/2); L0 = geratriz até o paralelo de contato.
export function parametrosCone(lat0) {
  const a = Math.abs(lat0), n = sin(a), F = (cos(a) * tan(PI / 4 + a / 2) ** n) / n, sul = lat0 < 0;
  const rho = (lat, r = R) => (r * F) / tan(PI / 4 + (sul ? -lat : lat) / 2) ** n;
  return { lat0, a, n, F, sul, L0: (R * cos(a)) / n, rho, rhoMax: rho(sul ? CONE_LAT_MAX : -CONE_LAT_MAX) };
}
const CONE_PADRAO = parametrosCone(CONE_LAT0);
export const coneRho = CONE_PADRAO.rho;
export const CONE = CONE_PADRAO;

// ponto geodésico a uma distância angular d e azimute az de (lat, lon): círculos de Tissot
export function destino(lat, lon, d, az) {
  const la = asin(sin(lat) * cos(d) + cos(lat) * sin(d) * cos(az));
  const lo = lon + atan2(sin(az) * sin(d) * cos(lat), cos(d) - sin(lat) * sin(la));
  return [la, lo];
}

// ---- áreas: o mesmo contorno e o mesmo método nas três medidas ----
// Anéis de mundo.json (centésimos de grau, [lon, lat, ...]) viram listas de [lat, lon] em radianos, com cada lado
// partido em passos de no máximo `passo` graus. Na Terra: área do polígono esférico (Chamberlain e Duquette, 2007).
// No mapa: fórmula do laço sobre os mesmos pontos projetados.
export function adensar(aneis, passo = 0.1) {
  return aneis.map((anel) => {
    const out = [], n = anel.length / 2;
    for (let i = 0; i < n; i++) {
      const lo1 = anel[2 * i] / 100, la1 = anel[2 * i + 1] / 100;
      const j = (i + 1) % n, lo2 = anel[2 * j] / 100, la2 = anel[2 * j + 1] / 100;
      const k = Math.max(1, Math.ceil(Math.max(Math.abs(lo2 - lo1), Math.abs(la2 - la1)) / passo));
      for (let m = 0; m < k; m++) out.push([((la1 + ((la2 - la1) * m) / k) * PI) / 180, ((lo1 + ((lo2 - lo1) * m) / k) * PI) / 180]);
    }
    return out;
  });
}
export function areaEsfera(aneis, r = 6371) {
  let total = 0;
  for (const a of aneis) {
    let s = 0;
    for (let i = 0; i < a.length; i++) { const [f1, l1] = a[i], [f2, l2] = a[(i + 1) % a.length]; s += (l2 - l1) * (2 + sin(f1) + sin(f2)); }
    total += (Math.abs(s) * r * r) / 2;
  }
  return total;
}
export function areaPlana(aneis, f, r = 6371) {
  let total = 0;
  for (const a of aneis) {
    let s = 0;
    const p = a.map(([la, lo]) => f(la, lo, r));
    for (let i = 0; i < p.length; i++) { const u = p[i], v = p[(i + 1) % p.length]; s += u[0] * v[1] - v[0] * u[1]; }
    total += Math.abs(s) / 2;
  }
  return total;
}
