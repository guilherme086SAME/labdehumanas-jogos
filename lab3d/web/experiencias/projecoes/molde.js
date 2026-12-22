// Do globo às tiras e das tiras ao mapa: a mesma conta em JavaScript (testes, rótulos, rota) e em GLSL (placa de vídeo).
// Ângulos em radianos. Polo Norte em +Y, longitude 0° em +X, 90° L em −Z. No mapa aberto, o papel fica no plano x = R.
// a: 0 globo → 1 papel; s: 0 tiras com a largura real → 1 esticadas até fechar os vãos (cilíndrica equidistante);
// m: 0 paralelos igualmente espaçados → 1 Mercator; c: afastamento das tiras cortadas; tiras: 0 são 12 → 1 são 24.
export const R = 6.371, KM = 1000;   // 1 unidade = 1.000 km
export const LAT_MERC = (85 * Math.PI) / 180;
const { sin, cos, tan, log, atan, exp, atan2, PI, floor, min, max } = Math;
export const g = (d) => (d * PI) / 180;
export const mercY = (lat) => log(tan(PI / 4 + lat / 2));
export const mercInv = (y) => 2 * atan(exp(y)) - PI / 2;
export const alturaMapa = (lat, m) => R * (lat + m * (mercY(max(-LAT_MERC, min(LAT_MERC, lat))) - lat));
// meridiano central da tira que contém a longitude (graus)
export const centro = (lonGraus, largura) => -180 + largura / 2 + largura * min(360 / largura - 1, max(0, floor((lonGraus + 180) / largura)));

export function molde(lat, lon, lc, { a = 0, s = 0, m = 0, c = 0 } = {}) {
  if (a > 0.9999) return [R, alturaMapa(lat, m), -R * (lc + (lon - lc) * (cos(lat) * (1 - s) + s))];   // papel aberto, sem erro de arredondamento
  const k = max(1 - a, 1e-4), v = (x) => (2 * sin(x / 2) ** 2) / k;   // (1 − cos x)/k sem perder precisão
  const co = cos(lat) * (1 - s) + s, t = k * (lon - lc), th = k * lc;
  const fora = -R * v(k * lat) - R * co * v(t) + c * k, lado = (R * co * sin(t)) / k;
  const y = (R * sin(k * lat)) / k + (alturaMapa(lat, m) - R * lat) * a;
  return [R - R * v(th) + fora * cos(th) - lado * sin(th), y, -(R * sin(th)) / k - fora * sin(th) - lado * cos(th)];
}

// rumo (graus, do norte no sentido do relógio) da reta traçada no mapa entre dois pontos em graus
export const rumoNoMapa = (A, B, m) => (((atan2(g(B.lon - A.lon) * R, alturaMapa(g(B.lat), m) - alturaMapa(g(A.lat), m)) * 180) / PI) + 360) % 360;
// navio que segue sempre o mesmo rumo na esfera, de A até a longitude final: pontos em graus
export function navegar(A, rumo, lonFim, n = 90) {
  const out = [], y0 = mercY(g(A.lat)), t = tan(g(rumo));
  for (let i = 0; i <= n; i++) {
    const lon = A.lon + ((lonFim - A.lon) * i) / n;
    out.push({ lat: (mercInv(y0 + g(lon - A.lon) / t) * 180) / PI, lon });
  }
  return out;
}

export const GLSL = /* glsl */ `
uniform float uA, uS, uM, uC, uT;
const float RT = ${R.toFixed(4)};
const float PI_ = 3.141592653589793;
const float LATM = ${LAT_MERC.toFixed(6)};
float desvio(float x, float k) { float q = sin(x / 2.0); return 2.0 * q * q / k; }
vec3 molde(vec2 ll, vec2 centros) {
  float lat = ll.x, lc = mix(centros.x, centros.y, uT), k = max(1.0 - uA, 1e-4);
  float co = mix(cos(lat), 1.0, uS), t = k * (ll.y - lc), th = k * lc;
  if (uA > 0.9999) { float q = clamp(lat, -LATM, LATM); return vec3(RT, RT * mix(lat, log(tan(PI_ / 4.0 + q / 2.0)), uM), -RT * (lc + (ll.y - lc) * co)); }
  float fora = -RT * desvio(k * lat, k) - RT * co * desvio(t, k) + uC * k, lado = RT * co * sin(t) / k;
  float la = clamp(lat, -LATM, LATM);
  float y = RT * sin(k * lat) / k + RT * uM * (log(tan(PI_ / 4.0 + la / 2.0)) - lat) * uA;
  return vec3(RT - RT * desvio(th, k) + fora * cos(th) - lado * sin(th), y, -RT * sin(th) / k - fora * sin(th) - lado * cos(th));
}
// Mercator não chega ao polo: o mapa é cortado em 85°
bool cortado(float lat) { return uM > 0.02 && abs(lat) > LATM; }
`;
