// Do globo às tiras e das tiras ao mapa: a mesma conta em JavaScript (testes, rótulos, rota) e em GLSL (placa de vídeo).
// Ângulos em radianos. Polo Norte em +Y, longitude 0° em +X, 90° L em −Z. No mapa aberto, o papel fica no plano x = R.
// a: 0 globo → 1 papel; s: 0 tiras com a largura real → 1 esticadas até fechar os vãos (cilíndrica equidistante);
// e: com m = 1, 0 Mercator → 1 áreas certas (Gall-Peters na largura de Mercator) → 2 apertado demais.
// q: 0 a forma acima → 1 outro papel, escolhido em tipo: 1 cilindro (d: 0 enrolado → 1 aberto), 2 cone que encosta em lat0, 3 plano no
// Polo Norte (estereográfica), 4 azimutal equidistante polar, 5 Robinson. Fórmulas: Snyder (1987); tabela de Robinson em Snyder (1993).
// m: 0 paralelos igualmente espaçados → 1 Mercator; c: afastamento das tiras cortadas; tiras: 0 são 12 → 1 são 24.
export const R = 6.371, KM = 1000;   // 1 unidade = 1.000 km
export const LAT_MERC = (85 * Math.PI) / 180;
const { sin, cos, tan, log, atan, exp, atan2, PI, floor, min, max } = Math;
export const g = (d) => (d * PI) / 180;
export const mercY = (lat) => log(tan(PI / 4 + lat / 2));
export const mercInv = (y) => 2 * atan(exp(y)) - PI / 2;
export const alturaMapa = (lat, m, e = 0) => {
  const h = lat + m * (mercY(max(-LAT_MERC, min(LAT_MERC, lat))) - lat), p = 2 * sin(lat), q = lat + sin(2 * lat) / 2;
  return R * (e <= 0 ? h : e <= 1 ? h + (p - h) * e : p + (q - p) * (e - 1));
};
export const coneDe = (lat0) => { const n = sin(lat0); return { n, F: (cos(lat0) * tan(PI / 4 + lat0 / 2) ** n) / n }; };
const ROB_X = [1, 0.9986, 0.9954, 0.99, 0.9822, 0.973, 0.96, 0.9427, 0.9216, 0.8962, 0.8679, 0.835, 0.7986, 0.7597, 0.7186, 0.6732, 0.6213, 0.5722, 0.5322];
const ROB_Y = [0, 0.062, 0.124, 0.186, 0.248, 0.31, 0.372, 0.434, 0.4958, 0.5571, 0.6176, 0.6769, 0.7346, 0.7903, 0.8435, 0.8936, 0.9394, 0.9761, 1];
function tabela(T, lat, impar) {   // Catmull-Rom entre os valores de 5 em 5 graus
  const x = Math.abs(lat) * 36 / PI, i = min(17, floor(x)), f = x - i, a = i ? T[i - 1] : impar ? -T[1] : T[1], b = T[i], c = T[i + 1], d = i < 17 ? T[i + 2] : 2 * c - b;
  return b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)));
}
export function outra(lat, lon, { tipo, d = 0, lat0 = g(50) }) {
  if (tipo === 1) {
    const y = R * mercY(max(-LAT_MERC, min(LAT_MERC, lat))), k = 1 - d;
    return k < 1e-4 ? [R, y, -R * lon] : [R - R / k + (R / k) * cos(k * lon), y, (-R / k) * sin(k * lon)];
  }
  if (tipo === 2) {
    const { n, F } = coneDe(lat0), rho = (R * F) / tan(PI / 4 + min(lat, 1.5533) / 2) ** n, s = n + (1 - n) * d, c = Math.sqrt(max(0, 1 - s * s)), psi = (n * lon) / s, L0 = (R * cos(lat0)) / n;
    return [R * cos(lat0) - L0 * s + rho * s * cos(psi), R * sin(lat0) + L0 * c - rho * c, -rho * s * sin(psi)];
  }
  if (tipo === 3) { const rho = 2 * R * tan(PI / 4 - max(lat, -0.6) / 2); return [rho * cos(lon), R, -rho * sin(lon)]; }
  if (tipo === 4) { const rho = R * (PI / 2 - lat); return [R, -rho * cos(lon), -rho * sin(lon)]; }
  return [R, 1.3523 * R * Math.sign(lat) * tabela(ROB_Y, lat, true), -0.8487 * R * tabela(ROB_X, lat) * lon];
}
export function posicao(lat, lon, lc, f = {}) {
  const p = molde(lat, lon, lc, f); if (!f.q) return p;
  const o = outra(lat, lon, f); return p.map((v, i) => v + (o[i] - v) * f.q);
}
// maior esticamento de um papel entre dois paralelos (graus); no polo, o cilindro e o cone não têm limite
export function esticaAte(tipo, laS, laN, lat0 = 50) {
  if (tipo === 3) return 2 / (1 + sin(g(laS)));
  if (laN >= 90) return Infinity;
  if (tipo === 1) return 1 / cos(g(max(Math.abs(laS), Math.abs(laN))));
  const { n, F } = coneDe(g(lat0)), k = (la) => (n * F) / tan(PI / 4 + g(la) / 2) ** n / cos(g(la));
  return max(k(laS), k(laN));
}
// meridiano central da tira que contém a longitude (graus)
export const centro = (lonGraus, largura) => -180 + largura / 2 + largura * min(360 / largura - 1, max(0, floor((lonGraus + 180) / largura)));

export function molde(lat, lon, lc, { a = 0, s = 0, m = 0, c = 0, e = 0 } = {}) {
  if (a > 0.9999) return [R, alturaMapa(lat, m, e), -R * (lc + (lon - lc) * (cos(lat) * (1 - s) + s))];   // papel aberto, sem erro de arredondamento
  const k = max(1 - a, 1e-4), v = (x) => (2 * sin(x / 2) ** 2) / k;   // (1 − cos x)/k sem perder precisão
  const co = cos(lat) * (1 - s) + s, t = k * (lon - lc), th = k * lc;
  const fora = -R * v(k * lat) - R * co * v(t) + c * k, lado = (R * co * sin(t)) / k;
  const y = (R * sin(k * lat)) / k + (alturaMapa(lat, m, e) - R * lat) * a;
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
uniform float uA, uS, uM, uC, uT, uE, uQ, uTipo, uD, uLat0, uLN, uLS, uJan;
const float RT = ${R.toFixed(4)};
const float PI_ = 3.141592653589793;
const float LATM = ${LAT_MERC.toFixed(6)};
float desvio(float x, float k) { float q = sin(x / 2.0); return 2.0 * q * q / k; }
float alturaDe(float lat) {
  float q = clamp(lat, -LATM, LATM), h = mix(lat, log(tan(PI_ / 4.0 + q / 2.0)), uM), p = 2.0 * sin(lat);
  return RT * (uE <= 0.0 ? h : uE <= 1.0 ? mix(h, p, uE) : mix(p, lat + sin(2.0 * lat) / 2.0, uE - 1.0));
}
const float ROBX[19] = float[19](${ROB_X.map((v) => v.toFixed(4)).join(', ')});
const float ROBY[19] = float[19](${ROB_Y.map((v) => v.toFixed(4)).join(', ')});
float cubica(float a, float b, float c, float d, float f) { return b + 0.5 * f * (c - a + f * (2.0 * a - 5.0 * b + 4.0 * c - d + f * (3.0 * (b - c) + d - a))); }
vec2 robinson(float lat) {
  float x = abs(lat) * 36.0 / PI_; int i = min(17, int(floor(x))); float f = x - float(i);
  float bx = ROBX[i], cx = ROBX[i + 1], by = ROBY[i], cy = ROBY[i + 1];
  float ax = i > 0 ? ROBX[i - 1] : ROBX[1], ay = i > 0 ? ROBY[i - 1] : -ROBY[1], dx = i < 17 ? ROBX[min(18, i + 2)] : 2.0 * cx - bx, dy = i < 17 ? ROBY[min(18, i + 2)] : 2.0 * cy - by;
  return vec2(cubica(ax, bx, cx, dx, f), sign(lat) * cubica(ay, by, cy, dy, f));
}
vec3 outra(float lat, float lon) {
  if (uTipo < 1.5) {
    float y = RT * log(tan(PI_ / 4.0 + clamp(lat, -LATM, LATM) / 2.0)), k = 1.0 - uD;
    return k < 1e-4 ? vec3(RT, y, -RT * lon) : vec3(RT - RT / k + RT / k * cos(k * lon), y, -RT / k * sin(k * lon));
  }
  if (uTipo < 2.5) {
    float n = sin(uLat0), F = cos(uLat0) * pow(tan(PI_ / 4.0 + uLat0 / 2.0), n) / n, rho = RT * F / pow(tan(PI_ / 4.0 + clamp(lat, -1.0, 1.5533) / 2.0), n);
    float s = mix(n, 1.0, uD), c = sqrt(max(0.0, 1.0 - s * s)), psi = n * lon / s, L0 = RT * cos(uLat0) / n;
    return vec3(RT * cos(uLat0) - L0 * s + rho * s * cos(psi), RT * sin(uLat0) + L0 * c - rho * c, -rho * s * sin(psi));
  }
  if (uTipo < 3.5) { float rho = 2.0 * RT * tan(PI_ / 4.0 - max(lat, -0.6) / 2.0); return vec3(rho * cos(lon), RT, -rho * sin(lon)); }
  if (uTipo < 4.5) { float rho = RT * (PI_ / 2.0 - lat); return vec3(RT, -rho * cos(lon), -rho * sin(lon)); }
  vec2 q = robinson(lat); return vec3(RT, 1.3523 * RT * q.y, -0.8487 * RT * q.x * lon);
}
vec3 molde0(vec2 ll, vec2 centros) {
  float lat = ll.x, lc = mix(centros.x, centros.y, uT), k = max(1.0 - uA, 1e-4);
  float co = mix(cos(lat), 1.0, uS), t = k * (ll.y - lc), th = k * lc;
  if (uA > 0.9999) return vec3(RT, alturaDe(lat), -RT * (lc + (ll.y - lc) * co));
  float fora = -RT * desvio(k * lat, k) - RT * co * desvio(t, k) + uC * k, lado = RT * co * sin(t) / k;
  float y = RT * sin(k * lat) / k + (alturaDe(lat) - RT * lat) * uA;
  return vec3(RT - RT * desvio(th, k) + fora * cos(th) - lado * sin(th), y, -RT * sin(th) / k - fora * sin(th) - lado * cos(th));
}
vec3 molde(vec2 ll, vec2 centros) { vec3 p = molde0(ll, centros); return uQ > 0.0 ? mix(p, outra(ll.x, ll.y), uQ) : p; }
// Mercator não chega ao polo: o mapa é cortado em 85°; o papel enrolado tem os seus próprios limites
// uJan abre uma janela no papel, para ver o globo lá dentro
bool cortado(vec2 ll) { return (uM > 0.02 && abs(ll.x) > LATM) || ll.x > uLN || ll.x < uLS || (uJan > 0.5 && ll.y > -1.31 && ll.y < -0.262); }
`;
