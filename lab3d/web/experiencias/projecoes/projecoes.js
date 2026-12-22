// Projete o globo: o globo vira mapa por deformação contínua, calculada na placa de vídeo com as fórmulas
// de projecao.js. O aluno escolhe a superfície, projeta, abre e compara Mercator com Gall-Peters.
import * as THREE from 'three';
import { painelMovel } from '../../componentes/painel.js';
import { carrossel } from '../../componentes/carrossel.js';
import { criarPalco, CELULAR } from '../../componentes/visualizador.js';
import { GLSL, R, COS45, CONE_LAT0, mercator, gallPeters, adensar, areaEsfera, areaPlana, parametrosCone } from './projecao.js';

const etapaURL = new URLSearchParams(location.search).get('etapa') || 'projecoes-m';
const EM = etapaURL.endsWith('-m');
document.body.classList.toggle('cel', CELULAR);
document.body.classList.toggle('em', EM);

const avisaPai = (msg) => { try { parent.postMessage(Object.assign({ lab: 'projecoes' }, msg), '*'); } catch (e) {} };
const $ = (id) => document.getElementById(id);
const g = (d) => (d * Math.PI) / 180;
const fmt = (n, c = 0) => n.toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c });

// ---------- palco ----------
const palco = criarPalco($('palco'), { alfa: true, densidadeMax: 1.5, lente: 32 });
const { cena, cam, controles, renderer } = palco;
renderer.shadowMap.enabled = false;
controles.enablePan = false;
cena.children.filter((o) => o.isLight).forEach((l) => cena.remove(l));
const LUZ = new THREE.Vector3(0.25, 0.55, 0.8).normalize();

const tex = new THREE.TextureLoader().load('./media/terra-2048.webp');
tex.colorSpace = THREE.SRGBColorSpace;
tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
const dados = await (await fetch('./dados/mundo.json')).json();

// ---------- áreas (mesmo contorno e mesmo método nas três medidas) ----------
const AREA = {};
for (const nome of ['brasil', 'groenlandia', 'africa']) {
  const a = adensar(dados.regioes[nome]);
  AREA[nome] = { terra: areaEsfera(a), merc: areaPlana(a, mercator), gp: areaPlana(a, gallPeters) };
}
const razao = (k) => AREA.groenlandia[k] / AREA.africa[k];

// ---------- shaders ----------
const VERT = /* glsl */ `
${GLSL}
attribute vec2 aLL;
uniform float uBias, uRaio;
varying vec2 vLL;
varying vec3 vPosW;
void main() {
  vLL = aLL;
  vec3 p = projetar(aLL.x, aLL.y, RT * uRaio);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  mv.z += uBias;
  vPosW = (modelMatrix * vec4(p, 1.0)).xyz;
  gl_Position = projectionMatrix * mv;
}`;

// Indicatriz de Tissot: a imagem de um círculo infinitesimal. A derivada da projeção no centro (diferença finita
// do mesmo projetar() usado no resto) leva o círculo unitário à elipse; uEsc só a amplia para ficar visível.
const VERT_TISSOT = /* glsl */ `
${GLSL}
attribute vec2 aLL;   // centro (lat, lon)
attribute vec2 aV;    // ponto do círculo unitário: (leste, norte)
uniform float uBias, uRaio, uEsc;
varying vec2 vLL;
varying vec3 vPosW;
void main() {
  vLL = aLL;
  float e = 0.002;
  vec3 c = projetar(aLL.x, aLL.y, RT);
  vec3 dN = (projetar(aLL.x + e, aLL.y, RT) - projetar(aLL.x - e, aLL.y, RT)) / (2.0 * e * RT);
  vec3 dE = (projetar(aLL.x, aLL.y + e, RT) - projetar(aLL.x, aLL.y - e, RT)) / (2.0 * e * RT * cos(aLL.x));
  vec3 p = c + uEsc * (aV.x * dE + aV.y * dN);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  mv.z += uBias;
  vPosW = (modelMatrix * vec4(p, 1.0)).xyz;
  gl_Position = projectionMatrix * mv;
}`;

const FRAG_GLOBO = /* glsl */ `
${GLSL}
uniform sampler2D uMapa;
uniform vec3 uLuz;
uniform float uOpac;
varying vec2 vLL;
varying vec3 vPosW;
void main() {
  if (foraDoMapa(vLL.x) > 0.5) discard;
  vec2 uv = vec2((vLL.y + PI_) / (2.0 * PI_), (vLL.x + PI_ / 2.0) / PI_);
  vec3 c = texture2D(uMapa, uv).rgb;
  vec3 n = normalize(cross(dFdx(vPosW), dFdy(vPosW)));
  vec3 v = normalize(cameraPosition - vPosW);
  if (dot(n, v) < 0.0) n = -n;
  float dif = max(dot(n, uLuz), 0.0);
  float luz = mix(0.30 + 0.95 * dif, 0.82 + 0.25 * dif, smoothstep(0.0, 1.0, uP));
  float agua = smoothstep(0.02, 0.12, c.b - max(c.r, c.g));
  float esp = pow(max(dot(reflect(-uLuz, n), v), 0.0), 48.0) * agua * 0.5 * (1.0 - uP);
  vec3 cor = c * luz + vec3(0.85, 0.92, 1.0) * esp;
  float borda = pow(1.0 - max(dot(n, v), 0.0), 3.0) * (1.0 - uP);
  cor += vec3(0.25, 0.45, 0.85) * borda * 0.6;
  gl_FragColor = vec4(cor, uOpac);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const FRAG_COR = /* glsl */ `
${GLSL}
uniform vec3 uCor;
uniform float uOpac;
varying vec2 vLL;
void main() {
  if (foraDoMapa(vLL.x) > 0.5) discard;
  gl_FragColor = vec4(uCor, uOpac);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

// ---------- geometria ----------
// parâmetros da superfície que o aluno desliza: paralelo de corte do cilindro equivalente e paralelo do cone
const PARAM = { uCosS: { value: COS45 }, uCN: { value: 0.5 }, uCF: { value: 1 }, uCLat: { value: 0.5 }, uCSul: { value: 1 } };
function uniformes(v = {}) {
  return { uSup: { value: v.sup ?? 0 }, uP: { value: v.p ?? 0 }, uD: { value: v.d ?? 0 }, uPeters: { value: v.peters ?? 0 }, ...PARAM };
}
function material(u, frag, extra, opc = {}, vert = VERT) {
  return new THREE.ShaderMaterial({
    uniforms: { ...u, uBias: { value: 0 }, uRaio: { value: 1 }, ...extra },
    vertexShader: vert, fragmentShader: frag, ...opc,
  });
}
function geoLinhas(pares) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('aLL', new THREE.Float32BufferAttribute(pares, 2));
  geo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array((pares.length / 2) * 3), 3));
  return geo;
}
// segmento (lat, lon em graus) subdividido em passos de no máximo 1°
function segmentos(pontos, saida, fechar = false) {
  const n = pontos.length;
  for (let i = 0; i < (fechar ? n : n - 1); i++) {
    const [la1, lo1] = pontos[i], [la2, lo2] = pontos[(i + 1) % n];
    const k = Math.max(1, Math.ceil(Math.max(Math.abs(la2 - la1), Math.abs(lo2 - lo1))));
    for (let j = 0; j < k; j++) {
      const a = j / k, b = (j + 1) / k;
      saida.push(g(la1 + (la2 - la1) * a), g(lo1 + (lo2 - lo1) * a), g(la1 + (la2 - la1) * b), g(lo1 + (lo2 - lo1) * b));
    }
  }
}
function geoGlobo() {
  const NL = 180, NP = 180, ll = [], idx = [];
  for (let i = 0; i <= NP; i++) for (let j = 0; j <= NL; j++) ll.push(g(-90 + i), g(-180 + 2 * j));
  for (let i = 0; i < NP; i++) for (let j = 0; j < NL; j++) {
    const a = i * (NL + 1) + j, b = a + NL + 1;
    idx.push(a, a + 1, b, a + 1, b + 1, b);
  }
  const geo = geoLinhas(ll);
  geo.setIndex(idx);
  return geo;
}
function grade(passo = 15) {
  const comum = [], destaque = [], especiais = [];
  for (let lon = -180; lon < 180; lon += passo) {
    const m = [];
    for (let lat = -90; lat <= 90; lat += 1) m.push([lat, lon]);
    segmentos(m, lon === 0 ? destaque : comum);
  }
  for (let lat = -90 + passo; lat < 90; lat += passo) {
    const p = [];
    for (let lon = -180; lon <= 180; lon += 1) p.push([lat, lon]);
    segmentos(p, lat === 0 ? destaque : comum);
  }
  for (const lat of [23.44, -23.44, 66.56, -66.56]) {
    const p = [];
    for (let lon = -180; lon <= 180; lon += 1) p.push([lat, lon]);
    segmentos(p, especiais);
  }
  return { comum, destaque, especiais };
}
const GRADE = grade();
const COSTA = (() => {
  const out = [];
  for (const l of dados.costa) {
    const pts = [];
    for (let i = 0; i < l.length; i += 2) pts.push([l[i + 1] / 100, l[i] / 100]);
    segmentos(pts, out);
  }
  return out;
})();
function geoRegiao(aneis) {
  const ll = [], contornos = [];
  for (const anel of aneis) {
    const pts = [];
    for (let i = 0; i < anel.length; i += 2) pts.push(new THREE.Vector2(anel[i] / 100, anel[i + 1] / 100));
    contornos.push(pts.map((p) => [p.y, p.x]));
    const tris = THREE.ShapeUtils.triangulateShape(pts, []);
    const dividir = (a, b, c) => {
      const d = (p, q) => Math.max(Math.abs(p.x - q.x), Math.abs(p.y - q.y));
      if (Math.max(d(a, b), d(b, c), d(c, a)) <= 1.5) { for (const p of [a, b, c]) ll.push(g(p.y), g(p.x)); return; }
      const ab = a.clone().lerp(b, 0.5), bc = b.clone().lerp(c, 0.5), ca = c.clone().lerp(a, 0.5);
      dividir(a, ab, ca); dividir(ab, b, bc); dividir(ca, bc, c); dividir(ab, bc, ca);
    };
    for (const [i, j, k] of tris) dividir(pts[i], pts[j], pts[k]);
  }
  const linhas = [];
  for (const c of contornos) segmentos(c, linhas, true);
  return { preench: geoLinhas(ll), linhas: geoLinhas(linhas) };
}
// indicatrizes de Tissot a cada 30°: centro (aLL) e ponto do círculo unitário (aV)
function geoTissot() {
  const ll = [], v = [], lin = [], linV = [], N = 40;
  const ponto = (lat, lon, e, n, a, b) => { a.push(g(lat), g(lon)); b.push(e, n); };
  for (let lat = -60; lat <= 60; lat += 30) for (let lon = -165; lon < 180; lon += 30) {
    for (let i = 0; i < N; i++) {
      const a1 = (i / N) * 2 * Math.PI, a2 = ((i + 1) / N) * 2 * Math.PI;
      ponto(lat, lon, 0, 0, ll, v);
      ponto(lat, lon, Math.sin(a1), Math.cos(a1), ll, v);
      ponto(lat, lon, Math.sin(a2), Math.cos(a2), ll, v);
      ponto(lat, lon, Math.sin(a1), Math.cos(a1), lin, linV);
      ponto(lat, lon, Math.sin(a2), Math.cos(a2), lin, linV);
    }
  }
  const geo = (a, b) => { const x = geoLinhas(a); x.setAttribute('aV', new THREE.Float32BufferAttribute(b, 2)); return x; };
  return { preench: geo(ll, v), linhas: geo(lin, linV) };
}

const REGIOES = {
  brasil: { geo: geoRegiao(dados.regioes.brasil), cor: 0x34d17a, nome: 'Brasil', ancora: [-10, -53] },
  groenlandia: { geo: geoRegiao(dados.regioes.groenlandia), cor: 0x12a8ff, nome: 'Groenlândia', ancora: [74, -41] },
  africa: { geo: geoRegiao(dados.regioes.africa), cor: 0xffb13d, nome: 'África', ancora: [8, 19], semContorno: true },
};
const TISSOT = geoTissot();
const GEO_GLOBO = geoGlobo();
const GEO_GRADE = { comum: geoLinhas(GRADE.comum), destaque: geoLinhas(GRADE.destaque), especiais: geoLinhas(GRADE.especiais) };
const GEO_COSTA = geoLinhas(COSTA);

function criarMundo({ u = uniformes(), globo = true, opacGlobo = 1, gradeOpac = 0.55, costa = true, regioes = [], tissot = false } = {}) {
  const grupo = new THREE.Group(), reg = {}, tis = [], cores = [];
  let globoMat = null;
  const add = (obj, ordem) => { obj.frustumCulled = false; obj.renderOrder = ordem; grupo.add(obj); return obj; };
  if (globo) {
    globoMat = add(new THREE.Mesh(GEO_GLOBO, material(u, FRAG_GLOBO, { uMapa: { value: tex }, uLuz: { value: LUZ }, uOpac: { value: opacGlobo } },
      { side: THREE.DoubleSide, transparent: opacGlobo < 1, depthWrite: opacGlobo >= 1 })), 0).material;
  }
  const cor = (Tipo, geo, c, opac, bias, ordem, vert, extra = {}) => {
    const o = add(new Tipo(geo, material(u, FRAG_COR, { uCor: { value: new THREE.Color(c) }, uOpac: { value: opac }, ...extra },
      { transparent: true, depthWrite: false, side: THREE.DoubleSide }, vert)), ordem);
    o.material.uniforms.uBias.value = bias;
    o.userData.opac = opac;
    cores.push(o);
    return o;
  };
  if (costa) cor(THREE.LineSegments, GEO_COSTA, 0xf4efe2, 0.55, 0.03, 2);
  for (const nome of regioes) {
    const r = REGIOES[nome];
    reg[nome] = [cor(THREE.Mesh, r.geo.preench, r.cor, 0.62, 0.025, 3)];
    if (!r.semContorno) reg[nome].push(cor(THREE.LineSegments, r.geo.linhas, r.cor, 1, 0.04, 4));
  }
  if (tissot) {
    const esc = { uEsc: { value: 0.8 } };
    tis.push(cor(THREE.Mesh, TISSOT.preench, 0xff6b5a, 0.42, 0.035, 5, VERT_TISSOT, esc));
    tis.push(cor(THREE.LineSegments, TISSOT.linhas, 0xffb3a8, 0.9, 0.045, 6, VERT_TISSOT, esc));
  }
  if (gradeOpac > 0) {
    cor(THREE.LineSegments, GEO_GRADE.comum, 0xdfe9ff, gradeOpac, 0.05, 7);
    cor(THREE.LineSegments, GEO_GRADE.especiais, 0xffd27a, gradeOpac * 0.8, 0.05, 7);
    cor(THREE.LineSegments, GEO_GRADE.destaque, 0xffd27a, Math.min(1, gradeOpac * 1.6), 0.055, 8);
  }
  return { grupo, u, reg, tis, cores, globoMat };
}

// ---------- superfícies de projeção (folhas translúcidas) ----------
const VERT_FOLHA = /* glsl */ `
${GLSL}
attribute vec2 aSL;   // cilindro: (lon, altura −1..1); cone: (lon, 0..1 do ápice à borda); plano: (ângulo, raio 0..1)
uniform float uYMerc, uRhoMax, uRPlano;
varying vec2 vSL;
varying vec3 vPosW;
void main() {
  vSL = aSL;
  vec3 p;
  if (uSup < 0.5) p = cilindroXY(aSL.x, aSL.y * mix(uYMerc, RT / uCosS, uPeters) * 1.03);
  else if (uSup < 1.5) p = coneRL(aSL.y * uRhoMax, aSL.x);
  else p = vec3(aSL.y * uRPlano * cos(aSL.x), RT, -aSL.y * uRPlano * sin(aSL.x));
  vPosW = (modelMatrix * vec4(p, 1.0)).xyz;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;
const FRAG_FOLHA = /* glsl */ `
uniform float uSup, uOpac;
uniform vec3 uLuz;
varying vec2 vSL;
varying vec3 vPosW;
void main() {
  vec3 n = normalize(cross(dFdx(vPosW), dFdy(vPosW)));
  vec3 v = normalize(cameraPosition - vPosW);
  float nv = abs(dot(n, v));
  float fres = pow(1.0 - nv, 2.2);
  float brilho = pow(max(dot(reflect(-uLuz, n * sign(dot(n, v))), v), 0.0), 30.0);
  float borda;
  if (uSup < 0.5) borda = 1.0 - smoothstep(0.0, 0.012, 1.0 - abs(vSL.y));
  else borda = 1.0 - smoothstep(0.0, 0.012, 1.0 - vSL.y);
  vec3 cor = mix(vec3(0.42, 0.62, 0.95), vec3(0.85, 0.94, 1.0), fres) + brilho * 0.6;
  float a = (0.11 + 0.38 * fres + 0.35 * brilho + 0.6 * borda) * uOpac;
  gl_FragColor = vec4(cor + borda * vec3(0.4, 0.5, 0.6), a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
function criarFolha(u, sup) {
  const ll = [], idx = [];
  const NA = 160, NB = sup === 2 ? 40 : 60;
  for (let i = 0; i <= NB; i++) for (let j = 0; j <= NA; j++) ll.push(-Math.PI + (2 * Math.PI * j) / NA, sup === 0 ? -1 + (2 * i) / NB : i / NB);
  for (let i = 0; i < NB; i++) for (let j = 0; j < NA; j++) {
    const a = i * (NA + 1) + j, b = a + NA + 1;
    idx.push(a, a + 1, b, a + 1, b + 1, b);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('aSL', new THREE.Float32BufferAttribute(ll, 2));
  geo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array((ll.length / 2) * 3), 3));
  geo.setIndex(idx);
  const yMerc = mercator(g(85), 0)[1];
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({
    uniforms: { ...u, uSup: { value: sup }, uYMerc: { value: yMerc }, uRhoMax: { value: parametrosCone(CONE_LAT0).rhoMax }, uRPlano: { value: 2 * R * Math.tan(g(55)) * 1.04 }, uOpac: { value: 0 }, uLuz: { value: LUZ } },
    vertexShader: VERT_FOLHA, fragmentShader: FRAG_FOLHA, transparent: true, depthWrite: false, side: THREE.DoubleSide,
  }));
  m.frustumCulled = false;
  m.renderOrder = 10;
  m.visible = false;
  return m;
}

// conectores: do ponto no globo ao ponto na superfície (no plano, o raio sai do Polo Sul)
const FRAG_TRACO = /* glsl */ `
uniform vec3 uCor;
uniform float uOpac, uTracejado;
varying float vT;
void main() {
  if (uTracejado > 0.5 && fract(vT * 14.0) > 0.55) discard;
  gl_FragColor = vec4(uCor, uOpac);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
const VERT_TRACO = /* glsl */ `
${GLSL}
attribute vec2 aLL;
attribute float aFim;  // 0 no globo, 1 na superfície, −1 no Polo Sul (ponto de vista do plano)
varying float vT;
void main() {
  vec3 p = aFim < -0.5 ? vec3(0.0, -RT, 0.0) : mix(naEsfera(aLL.x, aLL.y, RT), uSup < 0.5 ? cilindro(aLL.x, aLL.y) : (uSup < 1.5 ? cone(aLL.x, aLL.y) : plano(aLL.x, aLL.y)), aFim);
  vT = max(aFim, 0.0);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;
function criarConectores(u, sup, lons, lats) {
  const ll = [], fim = [];
  for (const lon of lons) for (const lat of lats) { ll.push(g(lat), g(lon), g(lat), g(lon)); fim.push(sup === 2 ? -1 : 0, 1); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('aLL', new THREE.Float32BufferAttribute(ll, 2));
  geo.setAttribute('aFim', new THREE.Float32BufferAttribute(fim, 1));
  geo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(fim.length * 3), 3));
  const l = new THREE.LineSegments(geo, new THREE.ShaderMaterial({
    uniforms: { ...u, uSup: { value: sup }, uCor: { value: new THREE.Color(0xffd27a) }, uOpac: { value: 0 }, uTracejado: { value: sup === 2 ? 0 : 1 } },
    vertexShader: VERT_TRACO, fragmentShader: FRAG_TRACO, transparent: true, depthWrite: false, depthTest: false,
  }));
  l.frustumCulled = false;
  l.renderOrder = 9;
  l.visible = false;
  return l;
}

const atmosfera = new THREE.Mesh(new THREE.SphereGeometry(R * 1.045, 96, 48), new THREE.ShaderMaterial({
  side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uOpac: { value: 1 } },
  vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vN = normalize(normalMatrix*normal); vec4 p = modelViewMatrix*vec4(position,1.); vV = normalize(-p.xyz); gl_Position = projectionMatrix*p; }',
  fragmentShader: 'uniform float uOpac; varying vec3 vN; varying vec3 vV; void main(){ float b = pow(clamp(dot(-vN, vV), 0., 1.), 5.0) * uOpac; gl_FragColor = vec4(vec3(0.35,0.6,1.0) * b * 0.9, b); }',
}));

// ---------- montagem ----------
// U: estado da projeção do mundo principal; folhas, conectores e a grade sobre a superfície usam os mesmos valores.
const U = uniformes();
const mundo = criarMundo({ u: U, regioes: ['brasil', 'groenlandia', 'africa'], tissot: true });
Object.values(mundo.reg).flat().forEach((o) => { o.visible = false; });
mundo.tis.forEach((o) => { o.visible = false; });
const fantasma = criarMundo({ opacGlobo: 0.3, gradeOpac: 0.3, costa: false });
fantasma.grupo.visible = false;
const sobre = criarMundo({ u: { uSup: U.uSup, uP: { value: 1 }, uD: U.uD, uPeters: U.uPeters, ...PARAM }, globo: false, gradeOpac: 0.38 });
sobre.grupo.visible = false;
const comuns = { uP: U.uP, uD: U.uD, uPeters: U.uPeters, ...PARAM };
const folhas = [0, 1, 2].map((s) => criarFolha(comuns, s));
const conectores = [
  criarConectores(comuns, 0, [-20], [-75, -60, -45, -30, -15, 15, 30, 45, 60, 75]),
  criarConectores(comuns, 1, [-20], [-75, -60, -45, -15, 0, 15, 30]),
  criarConectores(comuns, 2, [-20, 160], [-15, 0, 20, 40, 60]),
];
const pontoLuz = new THREE.Mesh(new THREE.SphereGeometry(0.3, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff1b8, depthTest: false, transparent: true }));
pontoLuz.position.set(0, -R, 0);
pontoLuz.renderOrder = 11;
pontoLuz.visible = false;
// linhas de contato: faixa vermelha no paralelo onde a superfície toca o globo (no plano, o ponto do Polo Norte).
// Usa o mesmo projetar(), então acompanha a projeção e a abertura: no mapa aberto marca onde a escala é exata.
const VERT_CONTATO = /* glsl */ `
${GLSL}
attribute vec2 aLL;   // (−1..1 através da faixa, longitude)
uniform float uLatC, uMeia, uBias, uRaio;
varying vec2 vLL;
void main() {
  float lat = clamp(uLatC + aLL.x * uMeia, -1.5707, 1.5707);
  vLL = vec2(lat, aLL.y);
  vec4 mv = modelViewMatrix * vec4(projetar(lat, aLL.y, RT * uRaio), 1.0);
  mv.z += uBias;
  gl_Position = projectionMatrix * mv;
}`;
const GEO_FAIXA = (() => {
  const ll = [], idx = [], N = 360;
  for (let j = 0; j <= N; j++) ll.push(-1, g(-180 + j), 1, g(-180 + j));
  for (let j = 0; j < N; j++) idx.push(2 * j, 2 * j + 1, 2 * j + 2, 2 * j + 1, 2 * j + 3, 2 * j + 2);
  const geo = geoLinhas(ll);
  geo.setIndex(idx);
  return geo;
})();
const contato = [];
for (const halo of [true, false]) for (let k = 0; k < 2; k++) {
  const m = new THREE.Mesh(GEO_FAIXA, material(U, FRAG_COR, {
    uCor: { value: new THREE.Color(halo ? 0xff6a5a : 0xff2a1f) }, uOpac: { value: 0 }, uLatC: { value: 0 }, uMeia: { value: 0.01 },
  }, { transparent: true, depthWrite: false, side: THREE.DoubleSide }, VERT_CONTATO));
  m.material.uniforms.uBias.value = halo ? 0.06 : 0.07;
  m.frustumCulled = false;
  m.renderOrder = halo ? 8 : 9;
  m.visible = false;
  m.userData = { halo, k };
  contato.push(m);
}
cena.add(fantasma.grupo, mundo.grupo, atmosfera, sobre.grupo, ...folhas, ...conectores, pontoLuz, ...contato);

// ---------- animação ----------
// V: valores animados que não são uniformes (opacidades de folha, conectores e grade sobre a superfície)
const V = { folha: [0, 0, 0], con: [0, 0, 0], sobre: 0, tissot: 0, contato: 0 };
const tweens = [];
const suave = (k) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
function animar(obj, prop, para, dur) {
  for (let i = tweens.length - 1; i >= 0; i--) if (tweens[i].obj === obj && tweens[i].prop === prop) { tweens[i].res(); tweens.splice(i, 1); }
  if (dur <= 0) { obj[prop] = para; return Promise.resolve(); }
  return new Promise((res) => tweens.push({ obj, prop, de: obj[prop], para, t: 0, dur, res }));
}

const dirLL = (lat, lon) => new THREE.Vector3(Math.cos(g(lat)) * Math.cos(g(lon)), Math.sin(g(lat)), -Math.cos(g(lat)) * Math.sin(g(lon)));
// poses de câmera: direção (lat, lon), raio da região a mostrar e ponto central
const POSES = {
  globo: () => ({ lat: 22, lon: -30, r: 8, alvo: [0, 0, 0] }),
  cil: () => ({ lat: 12, lon: -48, r: 13, alvo: [0, 0.5, 0] }),
  mapa: () => { const c = PARAM.uCosS.value; return V.peters ? { lat: 3, lon: 0, r: Math.max(Math.PI * R * c, R / c) + 0.6, alvo: [R * c, 0, 0] } : { lat: 3, lon: 0, r: 21, alvo: [R, 0, 0] }; },
  cone: () => {
    // do ápice (y = ±R/n) até a borda (ρmax ao longo da geratriz, que desce cos φ0 por unidade)
    const c = parametrosCone(g(S.c0)), sg = c.sul ? -1 : 1, ap = sg * R / c.n, borda = ap - sg * c.rhoMax * Math.cos(c.a);
    return { lat: 8 * sg, lon: -38, r: Math.max(Math.abs(ap - borda) / 2, c.rhoMax * c.n, R) * 1.12, alvo: [0, (ap + borda) / 2, 0] };
  },
  leque: () => {
    // leque aberto: ápice em x = R cos φ0 − L0, no plano y = ±R sen φ0; abertura 2πn
    const c = parametrosCone(g(S.c0)), sg = c.sul ? -1 : 1, ax = R * Math.cos(c.a) - c.L0, ang = Math.PI * c.n;
    const x0 = ax + Math.min(0, c.rhoMax * Math.cos(ang)), x1 = ax + c.rhoMax, mz = c.rhoMax * Math.sin(Math.min(ang, Math.PI / 2));
    return { lat: 62 * sg, lon: 0, r: Math.max((x1 - x0) / 2, mz) * 1.02, alvo: [(x0 + x1) / 2, sg * R * Math.sin(c.a), 0] };
  },
  plano: () => ({ lat: 14, lon: -40, r: 13, alvo: [0, 1, 0] }),
  planoTopo: () => ({ lat: 64, lon: -30, r: 20.5, alvo: [0, R, 0] }),
};
V.peters = 0;

let livreW = 1, livreH = 1;
function enquadrar() {
  const w = innerWidth, h = innerHeight, painel = $('painel');
  let dx = 0, dy = 0;
  if (w >= 900) {
    const ocupa = painel.offsetWidth + 32;
    livreW = (w - ocupa) / w; livreH = (h - 70) / h;
    dx = ocupa / 2; dy = -35;
  } else {
    const ph = painel.offsetHeight, topo = 84;
    livreW = 1; livreH = Math.max(0.3, (h - ph - topo) / h);
    dy = h / 2 - (topo + (h - ph - topo) / 2);
  }
  cam.setViewOffset(w, h, dx, dy, w, h);
  cam.updateProjectionMatrix();
}
function distancia(r) {
  const t = Math.tan(g(cam.fov / 2));
  return (r * 1.06) / Math.min(t * livreH, t * cam.aspect * livreW);
}
let camTw = null;
const estado = { pose: 'globo' };
function irPara(nome, dur = 1.5) {
  estado.pose = nome;
  const p = POSES[nome]();
  const d = distancia(p.r);
  const a1 = new THREE.Vector3(...p.alvo);
  camTw = { t: 0, dur, a0: controles.target.clone(), a1, o0: cam.position.clone().sub(controles.target), o1: dirLL(p.lat, p.lon).multiplyScalar(d) };
  controles.minDistance = 0; controles.maxDistance = Infinity;
  camTw.lim = [d * 0.45, d * 2.2];
  if (dur <= 0) passoCamera(1);
}
const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), vtmp = new THREE.Vector3();
function passoCamera(k) {
  const e = suave(k), c = camTw;
  controles.target.lerpVectors(c.a0, c.a1, e);
  const l0 = c.o0.length(), l1 = c.o1.length();
  qa.setFromUnitVectors(vtmp.copy(c.o0).normalize(), c.o1.clone().normalize());
  qb.identity().slerp(qa, e);
  cam.position.copy(c.o0).normalize().applyQuaternion(qb).multiplyScalar(l0 + (l1 - l0) * e).add(controles.target);
  cam.lookAt(controles.target);
  if (k >= 1) { [controles.minDistance, controles.maxDistance] = c.lim; camTw = null; }
}

palco.aoQuadro.push((dt) => {
  for (const tw of [...tweens]) {
    tw.t += dt;
    const k = Math.min(1, tw.t / tw.dur);
    tw.obj[tw.prop] = tw.de + (tw.para - tw.de) * suave(k);
    if (k >= 1) { tweens.splice(tweens.indexOf(tw), 1); tw.res(); }
  }
  if (camTw) { camTw.t += dt; passoCamera(Math.min(1, camTw.t / camTw.dur)); }
  const p = U.uP.value, d = U.uD.value;
  folhas.forEach((f, i) => { f.material.uniforms.uOpac.value = V.folha[i]; f.visible = V.folha[i] > 0.005; });
  conectores.forEach((c, i) => { c.material.uniforms.uOpac.value = 0.95 * V.con[i]; c.visible = V.con[i] > 0.005; });
  pontoLuz.visible = V.con[2] > 0.005;
  pontoLuz.material.opacity = V.con[2];
  const so = V.sobre * (1 - Math.min(1, p * 4));
  sobre.grupo.visible = so > 0.005;
  sobre.cores.forEach((o) => { o.material.uniforms.uOpac.value = o.userData.opac * 0.8 * so; });
  const fa = 0.3 * Math.min(1, p * 3) * (1 - d);
  fantasma.grupo.visible = fa > 0.01;
  fantasma.globoMat.uniforms.uOpac.value = fa;
  fantasma.cores.forEach((o) => { o.material.uniforms.uOpac.value = o.userData.opac * fa * 2; });
  atmosfera.visible = p < 0.2;
  atmosfera.material.uniforms.uOpac.value = 1 - p * 5;
  mundo.tis.forEach((o) => { o.visible = V.tissot > 0.005; o.material.uniforms.uOpac.value = o.userData.opac * V.tissot; });
  // linha de contato do momento: Equador (Mercator), ±φs (cilindro equivalente), φ0 (cone), Polo Norte (plano)
  let latC = 0, dupla = false, meia = g(0.55);
  if (S.sup === 0) { latC = U.uPeters.value * g(S.fs); dupla = latC > g(0.3); }
  else if (S.sup === 1) latC = g(S.c0);
  else if (S.sup === 2) { latC = g(88.2); meia = g(1.8); }   // ponto de tangência: calota de 1,8° em volta do polo
  const pulso = 0.85 + 0.15 * Math.sin(performance.now() / 260);
  for (const m of contato) {
    const u = m.material.uniforms, ativo = V.contato > 0.005 && S.sup >= 0 && (m.userData.k === 0 || dupla);
    m.visible = ativo;
    if (!ativo) continue;
    u.uLatC.value = m.userData.k === 0 ? latC : -latC;
    u.uMeia.value = m.userData.halo ? meia * 2.6 : meia;
    u.uOpac.value = V.contato * (m.userData.halo ? 0.28 * pulso : 0.95);
  }
  atualizarRotulos();
});

// ---------- sons (Kenney, CC0); nada toca antes do primeiro toque ----------
const SONS = { toque: 'select_001', projetar: 'maximize_003', abrir: 'open_002', acerto: 'confirmation_002', erro: 'error_006' };
const audio = {};
for (const [k, f] of Object.entries(SONS)) { audio[k] = new Audio(`./media/sons/${f}.ogg`); audio[k].preload = 'auto'; audio[k].volume = 0.55; }
let somLigado = true;
function som(k) {
  if (!somLigado) return;
  try { const a = audio[k]; a.currentTime = 0; a.play().catch(() => {}); } catch (e) {}
}
$('som').addEventListener('click', () => {
  somLigado = !somLigado;
  $('som').textContent = somLigado ? 'Som ligado' : 'Som desligado';
  $('som').setAttribute('aria-pressed', String(somLigado));
});

// ---------- rótulos das regiões ----------
const rotulos = {};
for (const [k, r] of Object.entries(REGIOES)) {
  const el = document.createElement('div');
  el.className = 'rotulo';
  el.style.setProperty('--c', '#' + r.cor.toString(16).padStart(6, '0'));
  el.style.opacity = 0;
  $('rotulos').appendChild(el);
  rotulos[k] = { el, visto: false };
}
const vv = new THREE.Vector3(), vc = new THREE.Vector3();
function yCil(lat, pe) { return (1 - pe) * R * Math.log(Math.tan(Math.PI / 4 + lat / 2)) + (pe * R * Math.sin(lat)) / PARAM.uCosS.value; }
function textoRotulo(k) {
  const r = REGIOES[k];
  if (U.uP.value < 0.5) return `${r.nome} · <b>${fmt(AREA[k].terra / 1e6, 1)}</b> milhões de km²`;
  if (k !== 'groenlandia') return r.nome;
  const pe = U.uPeters.value > 0.5;
  return `Groenlândia no mapa: <b>${fmt(razao(pe ? 'gp' : 'merc') * 100, 0)}%</b> da África`;
}
function atualizarRotulos() {
  const p = U.uP.value, d = U.uD.value, pe = U.uPeters.value;
  const noGlobo = p < 0.001 && S.sup < 0, noMapa = S.sup === 0 && p > 0.999 && d > 0.999 && (pe < 0.001 || pe > 0.999);
  for (const [k, rt] of Object.entries(rotulos)) {
    let mostra = rt.visto && (noGlobo || noMapa) && !camTw;
    if (mostra) {
      const [la, lo] = REGIOES[k].ancora.map(g);
      if (noGlobo) {
        vv.set(Math.cos(la) * Math.cos(lo), Math.sin(la), -Math.cos(la) * Math.sin(lo)).multiplyScalar(R * 1.02);
        vc.copy(cam.position).sub(vv).normalize();
        if (vc.dot(vv.clone().normalize()) < 0.25) mostra = false;
      } else {
        const rc = R * (1 - pe) + R * PARAM.uCosS.value * pe;
        vv.set(rc + 0.05, yCil(la, pe), -rc * lo);
      }
    }
    if (mostra) {
      vv.project(cam);
      const meia = rt.el.offsetWidth / 2 + 6;
      const x = Math.min(innerWidth - meia, Math.max(meia, (vv.x * 0.5 + 0.5) * innerWidth));
      rt.el.style.transform = `translate(-50%, -150%) translate(${x}px, ${(-vv.y * 0.5 + 0.5) * innerHeight}px)`;
      const html = textoRotulo(k);
      if (rt.html !== html) { rt.el.innerHTML = html; rt.html = html; }
    }
    rt.el.style.opacity = mostra ? 1 : 0;
  }
}
function revelar(k) {
  mundo.reg[k].forEach((o) => { o.visible = true; });
  rotulos[k].visto = true;
  $('leg-' + k).hidden = false;
}

// ---------- toque no globo ou no mapa aberto ----------
const ANEIS = Object.fromEntries(Object.keys(REGIOES).map((k) => [k, dados.regioes[k].map((a) => {
  const r = [];
  for (let i = 0; i < a.length; i += 2) r.push([a[i] / 100, a[i + 1] / 100]);
  return r;
})]));
function dentro(anel, lon, lat) {
  let s = false;
  for (let i = 0, j = anel.length - 1; i < anel.length; j = i++) {
    const [xi, yi] = anel[i], [xj, yj] = anel[j];
    if ((yi > lat) !== (yj > lat) && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) s = !s;
  }
  return s;
}
const regiaoEm = (lat, lon) => Object.keys(ANEIS).find((k) => ANEIS[k].some((a) => dentro(a, lon, lat))) || null;

const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
const esfera = new THREE.Sphere(new THREE.Vector3(), R), plano = new THREE.Plane(), hit = new THREE.Vector3();
function localTocado(ev) {
  const rect = renderer.domElement.getBoundingClientRect();
  ndc.set(((ev.clientX - rect.left) / rect.width) * 2 - 1, -((ev.clientY - rect.top) / rect.height) * 2 + 1);
  ray.setFromCamera(ndc, cam);
  const p = U.uP.value, pe = U.uPeters.value;
  if (p < 0.001 && !camTw) {
    if (!ray.ray.intersectSphere(esfera, hit)) return null;
    return { lat: Math.asin(hit.y / R) * 180 / Math.PI, lon: Math.atan2(-hit.z, hit.x) * 180 / Math.PI };
  }
  if (S.sup === 0 && p > 0.999 && U.uD.value > 0.999 && (pe < 0.001 || pe > 0.999)) {
    const cs = PARAM.uCosS.value, rc = pe > 0.5 ? R * cs : R;
    plano.set(new THREE.Vector3(1, 0, 0), -rc);
    if (!ray.ray.intersectPlane(plano, hit)) return null;
    const lon = -hit.z / rc, y = hit.y;
    const lat = pe > 0.5 ? Math.asin(Math.max(-1, Math.min(1, (y * cs) / R))) : 2 * Math.atan(Math.exp(y / R)) - Math.PI / 2;
    if (Math.abs(lon) > Math.PI) return null;
    return { lat: lat * 180 / Math.PI, lon: lon * 180 / Math.PI };
  }
  return null;
}
let inicio = null;
renderer.domElement.addEventListener('pointerdown', (e) => { inicio = { x: e.clientX, y: e.clientY, t: performance.now() }; });
renderer.domElement.addEventListener('pointerup', (e) => {
  if (!inicio) return;
  const mov = Math.hypot(e.clientX - inicio.x, e.clientY - inicio.y), tempo = performance.now() - inicio.t;
  inicio = null;
  if (mov > 10 || tempo > 600) return;
  const l = localTocado(e);
  if (l) aoTocar(regiaoEm(l.lat, l.lon), l);
});

// ---------- ações ----------
const S = { sup: -1, projetado: false, aberto: false, peters: false, ocupado: false, fs: 45, c0: -30 };
const EQUIV = [[0, 'Lambert'], [30, 'Behrmann'], [45, 'Gall-Peters']];
const nomeEquiv = (fs) => (EQUIV.find(([v]) => v === fs) || [0, 'Equivalente'])[1];
const hemi = (d) => `${fmt(Math.abs(d))}° ${d < 0 ? 'S' : 'N'}`;
function aplicarCilindro(fs) {
  S.fs = fs;
  PARAM.uCosS.value = Math.cos(g(fs));
  $('bt-peters').textContent = nomeEquiv(fs);
  atualizarSelo();
}
function aplicarCone(d) {
  S.c0 = d;
  const c = parametrosCone(g(d));
  PARAM.uCN.value = c.n; PARAM.uCF.value = c.F; PARAM.uCLat.value = c.a; PARAM.uCSul.value = c.sul ? 1 : 0;
  folhas[1].material.uniforms.uRhoMax.value = c.rhoMax;
  atualizarSelo();
}
function atualizarSelo() {
  let t = 'Globo';
  if (S.sup === 0 && !S.peters) t = EM ? 'Cilindro tangente ao Equador · Mercator' : 'Cilindro · mapa de Mercator';
  if (S.sup === 0 && S.peters) {
    const nome = nomeEquiv(S.fs) === 'Equivalente' ? 'cilíndrica equivalente' : nomeEquiv(S.fs);
    t = S.fs === 0 ? `Cilindro tangente ao Equador · ${nome}` : `Cilindro secante em ${fmt(S.fs, S.fs % 1 ? 1 : 0)}° · ${nome}`;
    if (!EM) t = `Cilindro · mapa de ${nome}`;
  }
  if (S.sup === 1) t = EM ? `Cone tangente em ${hemi(S.c0)} · cônica conforme de Lambert` : `Cone encostado em ${hemi(S.c0)}`;
  if (S.sup === 2) t = EM ? 'Plano tangente no Polo Norte · estereográfica polar' : 'Plano encostado no Polo Norte';
  $('selo').textContent = t;
}
function poseAtual() {
  if (S.sup < 0) return 'globo';
  if (S.sup === 0) return S.aberto ? 'mapa' : 'cil';
  if (S.sup === 1) return S.aberto ? 'leque' : 'cone';
  return S.projetado ? 'planoTopo' : 'plano';
}
async function ocupar(f) {
  if (S.ocupado) return;
  S.ocupado = true; atualizarBotoes();
  try { await f(); } finally { S.ocupado = false; atualizarBotoes(); }
}
async function _fechar() {
  if (!S.aberto) return;
  S.aberto = false;
  irPara(S.sup === 0 ? 'cil' : 'cone', 2.2);
  await animar(U.uD, 'value', 0, 2.2);
}
async function _voltar() {
  await _fechar();
  if (!S.projetado) return;
  S.projetado = false;
  if (S.sup === 0 && S.peters) { S.peters = false; V.peters = 0; await animar(U.uPeters, 'value', 0, 1.2); }
  animar(V.folha, S.sup, 1, 1.2);
  animar(V.con, S.sup, 1, 1.2);
  animar(V, 'sobre', 1, 1.2);
  if (S.sup === 2) irPara('plano', 2);
  await animar(U.uP, 'value', 0, 2);
}
function escolher(sup) {
  return ocupar(async () => {
    if (S.sup === sup) return;
    som('toque');
    await _voltar();
    if (S.sup >= 0) {
      const s0 = S.sup;
      animar(V.con, s0, 0, 0.6);
      animar(V, 'sobre', 0, 0.6);
      await animar(V.folha, s0, 0, 0.6);
    }
    S.sup = sup;
    U.uSup.value = sup;
    atualizarSelo();
    irPara(poseAtual(), 1.6);
    V.contato = 0;
    animar(V, 'contato', 1, 1.2);
    animar(V, 'sobre', 1, 1.2);
    animar(V.con, sup, 1, 1.2);
    await animar(V.folha, sup, 1, 1.2);
    evento('superficie', sup);
  });
}
function projetar() {
  return ocupar(async () => {
    if (S.sup < 0) return;
    if (S.projetado) { som('toque'); await _voltar(); irPara(poseAtual(), 1.4); evento('voltou'); return; }
    som('projetar');
    const dur = S.sup === 2 ? 2.6 : 2.8;
    if (S.sup === 2) irPara('planoTopo', dur + 0.6);
    animar(V.folha, S.sup, S.sup === 2 ? 0.45 : 0.35, dur);
    await animar(U.uP, 'value', 1, dur);
    S.projetado = true;
    animar(V.con, S.sup, S.sup === 2 ? 0.25 : 0, 0.8);
    evento('projetou', S.sup);
  });
}
function abrir() {
  return ocupar(async () => {
    if (!S.projetado || S.sup === 2) return;
    if (S.aberto) { som('toque'); await _fechar(); evento('fechou'); return; }
    som('abrir');
    S.aberto = true;
    animar(V.folha, S.sup, 0, 1.5);
    irPara(poseAtual(), 3.2);
    await animar(U.uD, 'value', 1, 3.2);
    evento('abriu', S.sup);
  });
}
function alternarPeters(v) {
  return ocupar(async () => {
    if (S.sup !== 0 || !S.projetado || S.peters === v) return;
    som('toque');
    S.peters = v; V.peters = v ? 1 : 0;
    atualizarSelo();
    if (S.aberto) irPara('mapa', 1.8);
    await animar(U.uPeters, 'value', v ? 1 : 0, 1.8);
    evento('peters', v);
  });
}
function tissot(v) {
  $('tissot').checked = v;
  animar(V, 'tissot', v ? 1 : 0, 0.6);
  evento('tissot', v);
}

// ---------- etapas ----------
const pctMerc = fmt(razao('merc') * 100, 0), pctGP = fmt(razao('gp') * 100, 0), pctTerra = fmt(razao('terra') * 100, 0);
const vezes = fmt(AREA.africa.terra / AREA.groenlandia.terra, 0);
const T = {
  p0: { t: 'Três lugares no globo', a: 'Gire o globo e toque no Brasil.', b: 'Agora toque na Groenlândia, lá no norte.', c: 'Agora toque na África.',
    fim: 'Pronto. Os números mostram o tamanho real de cada lugar.' },
  p1: { t: 'Do globo ao cilindro', a: 'Toque em Cilindro.', b: 'A linha vermelha é onde o cilindro encosta no globo. Gire para ver e toque em Projetar.', c: 'Toque em Abrir.',
    aviso: EM ? 'Uma conta define a altura de cada paralelo: y = R · ln tan(45° + φ/2). Ela cresce sem limite perto dos polos.' : 'Uma conta define a altura de cada linha. Perto dos polos, as linhas se afastam cada vez mais.',
    fim: EM ? 'Este é o mapa de Mercator: cilindro tangente ao Equador.' : 'Este é o mapa de Mercator.' },
  p2: { t: 'Dois mapas diferentes', a: 'Toque na Groenlândia no mapa.', b: 'Agora toque em Gall-Peters.', c: EM ? 'Ligue as indicatrizes de Tissot.' : 'Ligue os círculos de Tissot.',
    d: 'Arraste o controle "Onde o cilindro corta o globo" e mova as linhas vermelhas.',
    merc: `Neste mapa, a Groenlândia parece ter ${pctMerc}% do tamanho da África. Na Terra, tem ${pctTerra}%.`,
    gp: `Agora o tamanho está certo: ${pctGP}%. Este cilindro é mais fino e corta o globo em duas linhas.`,
    tissot: 'Cada círculo mostra como um pedaço redondo da Terra fica no mapa. Aqui todos têm a mesma área.',
    fim: '' },
  p3: { t: 'O cone', a: 'Toque em Cone.', b: 'A linha vermelha é onde o cone encosta. Toque em Projetar.', c: 'Toque em Abrir.',
    d: 'Arraste o controle "Onde o cone encosta" e mova a linha vermelha.',
    aviso: 'Os círculos de Tissot estão ligados. Os menores ficam sobre a linha vermelha.',
    fim: 'Pronto. A parte certa do mapa anda junto com a linha vermelha.' },
  p4: { t: 'O plano', a: 'Toque em Plano.', b: 'O ponto vermelho no Polo Norte é onde o plano encosta. Toque em Projetar e siga os raios.',
    fim: EM ? 'Na estereográfica polar, cada ponto segue um raio que sai do Polo Sul.' : 'Cada ponto seguiu um raio que sai do Polo Sul, como a luz de uma lanterna.' },
  frase: 'Todo mapa plano deforma alguma coisa: Mercator guarda as formas, Gall-Peters guarda as áreas.',
  erro: { brasil: 'Aí não é o Brasil. Procure na América do Sul.', groenlandia: 'Aí não é a Groenlândia. Ela fica no extremo norte.', africa: 'Aí não é a África. Ela fica do outro lado do oceano Atlântico.' },
  mapaErro: 'Toque na Groenlândia, a ilha grande lá em cima no mapa.',
  livre: 'Agora explore: troque a superfície, projete, abra e mova a linha vermelha.',
  rotCil: 'Onde o cilindro corta o globo', rotCone: 'Onde o cone encosta',
};
// perguntas de cada etapa: vêm depois da ação, com a resposta à vista na cena
const mi = (k) => fmt(AREA[k].terra / 1e6, 1);
const PERG = [
  [{ t: 'Quantas Groenlândias cabem na África?', nota: `África: ${mi('africa')} milhões de km². Groenlândia: ${mi('groenlandia')} milhões de km².`, fixa: true, opcoes: [
    { t: 'Uma', erro: 'mesmo-tamanho', explica: 'Não. Uma só caberia se as duas tivessem o mesmo tamanho.' },
    { t: 'Cerca de 4', erro: 'conta-area', explica: `Não. Divida ${mi('africa')} por ${mi('groenlandia')}.` },
    { t: `Cerca de ${vezes}`, certa: true, explica: 'Isso. Guarde esse número: um mapa vai tentar enganar você.' }] }],
  [{ t: 'Onde o mapa ficou com o tamanho certo?', nota: 'A linha vermelha é onde o cilindro encostava.', opcoes: [
    { t: 'Na linha do Equador', certa: true, explica: 'Isso. Ali o cilindro tocava o globo.' },
    { t: 'Perto dos polos', erro: 'certo-polos', explica: 'Não. Perto dos polos o cilindro estava longe do globo.' },
    { t: 'No mapa inteiro', erro: 'mapa-perfeito', explica: 'Não. Olhe os quadrados da grade: eles mudam de tamanho.' }] },
  { t: 'O que acontece com os quadrados da grade perto dos polos?', nota: 'No globo, eles diminuem em direção aos polos. Olhe o mapa.', opcoes: [
    { t: 'Ficam maiores', certa: true, explica: 'Isso. Por isso os lugares perto dos polos parecem grandes demais.' },
    { t: 'Ficam menores', erro: 'grade-menor', explica: 'Não. Isso acontece no globo. Compare com o mapa.' },
    { t: 'Ficam iguais', erro: 'mapa-perfeito', explica: 'Não. Compare um quadrado do Equador com um do norte.' }] }],
  [{ t: 'Você mudou o mapa, e as áreas continuaram certas.', nota: 'As formas só ficam certas perto das linhas vermelhas.' },
  { t: 'Por que a Groenlândia parece tão grande no mapa de Mercator?', nota: 'Toque em Mercator e em Gall-Peters para comparar.',
    aoEntrar: () => { aplicarCilindro(45); $('contato').value = 45; mostrarValor(); if (S.aberto) irPara(poseAtual(), 0.8); }, opcoes: [
    { t: 'O mapa aumenta o que está perto dos polos', certa: true, explica: 'Isso. A Groenlândia fica perto do Polo Norte.' },
    { t: 'Ela é quase do tamanho da África', erro: 'mesmo-tamanho', explica: `Não. Você viu: na África cabem ${vezes} Groenlândias.` },
    { t: 'O mapa diminui a África', erro: 'africa-menor', explica: 'Não. A África fica no Equador, onde o mapa quase não deforma.' }] },
  { t: 'Você quer comparar o tamanho dos países. Que mapa usa?', opcoes: [
    { t: 'Gall-Peters', certa: true, explica: EM ? 'Isso. Ele guarda as áreas: é uma projeção equivalente.' : 'Isso. Ele guarda as áreas.' },
    { t: 'Mercator', erro: 'area-mercator', explica: 'Não. Ele aumenta os países perto dos polos.' },
    { t: 'Qualquer um, desde que a escala seja a mesma', erro: 'escala-igual', explica: 'Não. Mercator aumenta o que está longe do Equador.' }] },
  ...(EM ? [{ t: 'Um navio segue sempre o mesmo rumo da bússola. Que mapa ajuda?', nota: 'Mercator guarda os ângulos: é uma projeção conforme.', opcoes: [
    { t: 'Mercator', certa: true, explica: 'Isso. Nele, o rumo constante vira uma linha reta.' },
    { t: 'Gall-Peters', erro: 'rumo-peters', explica: 'Não. Ele guarda as áreas, mas muda os ângulos.' },
    { t: 'Qualquer um que tenha rosa dos ventos', erro: 'rosa-dos-ventos', explica: 'Não. A rosa não corrige os ângulos do mapa. Dos dois, só Mercator os guarda.' }] }] : [])],
  [{ t: 'Onde este mapa deforma menos?', nota: 'Olhe o tamanho dos círculos.', opcoes: [
    { t: 'Perto da linha vermelha', certa: true, explica: 'Isso. Ali o cone encosta no globo.' },
    { t: 'Longe da linha vermelha', erro: 'cone-longe', explica: 'Não. Longe da linha, os círculos crescem.' },
    { t: 'Em todo lugar, por igual', erro: 'mapa-perfeito', explica: 'Não. Os círculos têm tamanhos diferentes.' }] },
  { t: 'Você vai fazer o mapa de um país. Onde encosta o cone?', nota: 'Mova a linha vermelha e veja o que muda.', opcoes: [
    { t: 'No meio do país', certa: true, explica: 'Isso. Assim a parte mais certa do mapa cai no país.' },
    { t: 'No Equador, a maior linha do globo', erro: 'cone-equador', explica: 'Não. Um país longe do Equador ficaria deformado.' },
    { t: 'Na borda do país mais perto do polo', erro: 'cone-borda', explica: 'Não. O outro lado do país ficaria longe da linha.' }] }],
  [{ t: 'Que lugar este mapa mostra melhor?', nota: 'Procure o ponto vermelho.', opcoes: [
    { t: 'O Polo Norte', certa: true, explica: 'Isso. O plano encosta ali. Longe do ponto, tudo cresce.' },
    { t: 'O Equador', erro: 'plano-equador', explica: 'Não. O Equador está longe do ponto vermelho.' },
    { t: 'O hemisfério norte inteiro, por igual', erro: 'plano-hemisferio', explica: 'Não. Quanto mais longe do ponto vermelho, mais tudo cresce.' }] },
  { t: 'Existe mapa plano sem nenhuma deformação?', nota: 'Pense nos quatro mapas que você fez.', segue: 'Terminar ›', opcoes: [
    { t: 'Não. Todo mapa plano deforma algo', certa: true, explica: 'Isso. A Terra é redonda, e o papel é plano.' },
    { t: 'Sim, o de Mercator, porque guarda as formas', erro: 'mapa-perfeito', explica: 'Não. Ele aumenta os lugares perto dos polos.' },
    { t: 'Sim, o de Gall-Peters, porque guarda as áreas', erro: 'mapa-perfeito', explica: 'Não. Ele estica as formas.' }] }],
];

// por que cada projeção foi criada ou preferida (Snyder, 1993; Monmonier, 2004)
const HIST = EM ? {
  merc: { t: 'Mercator, 1569: um mapa para navegar',
    p: 'Gerardus Mercator desenhou este mapa-múndi em 1569 para os navegadores. Nele, uma rota de rumo constante (a loxodromia) vira uma linha reta: bastava traçar a reta na carta e manter o ângulo na bússola. Por isso a projeção dominou as cartas náuticas por séculos. Levada às paredes das escolas nos séculos XIX e XX, espalhou a imagem de uma Europa e de uma América do Norte enormes. Os mapas da internet usam uma variante dela, porque ao aproximar a imagem as formas não se deformam.' },
  equiv: { t: 'Gall (1855) e Peters (1973): a disputa pelas áreas',
    p: 'O escocês James Gall apresentou esta projeção em 1855, e ela passou quase despercebida. Em 1973 o historiador alemão Arno Peters a lançou de novo como um mapa justo, que devolvia à África, à América do Sul e à Ásia o tamanho que a Mercator escondia. Agências de cooperação e igrejas a adotaram. Cartógrafos responderam que as formas ficam muito esticadas e que já existiam outras equivalentes da mesma família: a de Lambert (1772, contato no Equador) e a de Behrmann (1910, em 30°).' },
  cone: { t: 'Lambert, 1772: países de latitude média',
    p: 'Johann Heinrich Lambert publicou a cônica conforme em 1772. Ela ganhou uso no século XX: guarda os ângulos e mantém a escala quase exata numa faixa em torno do paralelo de contato, o que serve a regiões mais largas de leste a oeste do que de norte a sul. Por isso aparece em cartas de aviação e na Carta Internacional do Mundo ao Milionésimo, a série de mapas na escala 1:1.000.000 que o IBGE produz para o Brasil.' },
  plano: { t: 'Estereográfica: dos astrônomos gregos aos polos',
    p: 'É a mais antiga das três. A descrição mais antiga que sobreviveu está no Planisfério de Ptolomeu, do século II, um tratado para desenhar o céu. Por volta do ano 400, o filósofo Sinésio a atribuiu a Hiparco (século II a.C.), mas a pista é vaga. Ela é a base matemática do astrolábio, o instrumento astronômico mais usado na Idade Média, e ganhou o nome atual em 1613, com François d\'Aguilon. Como guarda os ângulos e quase não deforma perto do ponto de contato, é a projeção das regiões polares: a Carta ao Milionésimo e a grade UPS a usam acima de 84° N e abaixo de 80° S.' },
} : {
  merc: { t: 'Mercator, 1569: um mapa para navegar',
    p: 'Gerardus Mercator fez este mapa em 1569 para os navegadores. Nele, quem segue sempre a mesma direção da bússola anda em linha reta no papel. Por isso ele foi usado nos navios por séculos. Depois foi parar nas paredes das escolas, e muita gente cresceu achando que a Europa e a Groenlândia eram enormes.' },
  equiv: { t: 'Gall-Peters: uma briga por tamanhos',
    p: 'James Gall, da Escócia, criou este mapa em 1855. Em 1973, o alemão Arno Peters o apresentou de novo dizendo que era um mapa justo, porque mostra a África e a América do Sul do tamanho certo. Muitas organizações passaram a usá-lo. Outros estudiosos reclamaram das formas esticadas.' },
  cone: { t: 'Lambert, 1772: para países do meio do mapa',
    p: 'Johann Heinrich Lambert inventou este mapa em 1772. Ele é bom para lugares que ficam longe do Equador e dos polos, porque ali quase não deforma. Até hoje é usado em mapas de aviões.' },
  plano: { t: 'Estereográfica: um mapa do céu',
    p: 'É a mais antiga das três: há quase 2 mil anos, o astrônomo Ptolomeu já a usava para desenhar as estrelas. Hoje ela serve para mapear as regiões polares, onde os outros mapas deformam demais.' },
};
const FONTE_HIST = 'Fontes: Snyder, Flattening the Earth (1993); Monmonier, Rhumb Lines and Map Wars (2004); IBGE, Carta Internacional do Mundo ao Milionésimo.';
const TOTAL = 5;
const E = { passo: 0, sub: 'a', fim: false, certas: 0, total: 0, erros: [] };
const perguntar = carrossel($('opcoes'), {
  som: (n) => som({ confirmation_002: 'acerto', error_006: 'erro', select_001: 'toque' }[n] || 'toque'),
  aoResponder: (certa, { primeira, erro }) => {
    if (primeira) E.total++;
    if (certa && primeira) { E.certas++; avisaPai({ evento: 'acerto', passo: E.passo + 1 }); }
    if (!certa && erro && !E.erros.includes(erro)) E.erros.push(erro);
  },
});
// a ação pedida aparece no mesmo cartão das perguntas
function cartaoAcao(texto) {
  const c = document.createElement('div'); c.className = 'carrossel'; c.innerHTML = '<div class="cartao vem"><p class="perg" style="margin:0"></p></div>';
  c.querySelector('.perg').textContent = texto; $('opcoes').replaceChildren(c);
}
const ALVOS = ['brasil', 'groenlandia', 'africa'];

function retorno(txt, tipo = '') { $('retorno').textContent = txt; $('retorno').className = 'retorno ' + tipo; }
function instrucao(sub) {
  E.sub = sub;
  cartaoAcao(T['p' + E.passo][sub]);
  atualizarBotoes();
}
function mostrarPasso() {
  const p = T['p' + E.passo];
  $('passo-n').textContent = `${E.passo + 1} de ${TOTAL}`;
  $('passo-t').textContent = p.t;
  $('barra').style.width = `${(E.passo / TOTAL) * 100}%`;
  $('passo-i').textContent = '';
  retorno('');
  instrucao('a');
  requestAnimationFrame(enquadrar);
}
async function concluir(msg) {
  som('acerto');
  retorno(msg, 'certo');
  E.sub = 'feito';
  atualizarBotoes();
  requestAnimationFrame(enquadrar);
  const cartoes = PERG[E.passo];
  await perguntar(cartoes);
  if (E.passo === TOTAL - 1) {
    E.fim = true;
    $('opcoes').replaceChildren(); retorno('');
    $('barra').style.width = '100%';
    $('passo-t').textContent = 'Você terminou';
    $('frase').textContent = T.frase;
    $('passo-i').textContent = T.livre;
    avisaPai({ evento: 'fim', certas: E.certas, total: E.total, erros: E.erros });
    atualizarBotoes();
    requestAnimationFrame(enquadrar);
    return;
  }
  if (E.passo === 2 || E.passo === 3) tissot(false);
  E.passo++;
  mostrarPasso();
}

function aoTocar(reg, l) {
  if (E.passo === 0 && !E.fim && E.sub !== 'feito') {
    const alvo = ALVOS[{ a: 0, b: 1, c: 2 }[E.sub]];
    if (reg === alvo) {
      som('toque');
      revelar(reg);
      retorno('');
      if (E.sub === 'a') instrucao('b');
      else if (E.sub === 'b') instrucao('c');
      else concluir(T.p0.fim);
    } else {
      som('erro');
      if (reg && rotulos[reg].visto) retorno(`Esse é o lugar que você já marcou. ${T.erro[alvo]}`, 'errado');
      else retorno(T.erro[alvo], 'errado');
    }
    return;
  }
  if (E.passo === 2 && E.sub === 'a' && !E.fim) {
    if (reg === 'groenlandia') { som('toque'); retorno(T.p2.merc, 'aviso'); instrucao('b'); }
    else { som('erro'); retorno(T.mapaErro, 'errado'); }
    return;
  }
  if (reg) { som('toque'); revelar(reg); }
}

// reação das etapas às ações
function evento(tipo, v) {
  if (E.fim) { atualizarBotoes(); return; }
  const P = E.passo, sub = E.sub;
  if (P === 1) {
    if (tipo === 'superficie' && v === 0 && sub === 'a') instrucao('b');
    else if (tipo === 'projetou' && sub === 'b') { retorno(T.p1.aviso, 'aviso'); instrucao('c'); }
    else if (tipo === 'abriu' && sub === 'c') { descobrir('merc'); concluir(T.p1.fim); }
  } else if (P === 2) {
    if (tipo === 'peters' && v && sub === 'b') { descobrir('equiv'); retorno(T.p2.gp, 'aviso'); instrucao('c'); }
    else if (tipo === 'tissot' && v && sub === 'c') { retorno(T.p2.tissot, 'aviso'); E.contato0 = S.fs; instrucao('d'); }
    else if (tipo === 'contato' && sub === 'd' && Math.abs(S.fs - E.contato0) >= 8) concluir(T.p2.fim);
  } else if (P === 3) {
    if (tipo === 'superficie' && v === 1 && sub === 'a') { retorno(''); instrucao('b'); }
    else if (tipo === 'projetou' && sub === 'b') instrucao('c');
    else if (tipo === 'abriu' && sub === 'c') { descobrir('cone'); tissot(true); retorno(T.p3.aviso, 'aviso'); E.contato0 = S.c0; instrucao('d'); }
    else if (tipo === 'contato' && sub === 'd' && Math.abs(S.c0 - E.contato0) >= 8) concluir(T.p3.fim);
  } else if (P === 4) {
    if (tipo === 'superficie' && v === 2 && sub === 'a') instrucao('b');
    else if (tipo === 'projetou' && sub === 'b') { descobrir('plano'); concluir(T.p4.fim); }
  }
  atualizarBotoes();
}

// botões: cada etapa mostra só o que a ação do momento pede
function atualizarBotoes() {
  const P = E.passo, sub = E.sub, livre = E.fim, oc = S.ocupado;
  const vis = (id, v) => { $(id).hidden = !v; };
  const supLiberada = livre ? [true, true, true] : [P === 1, P === 3, P === 4];
  vis('g-sup', livre || (P === 1 && sub === 'a') || (P === 3 && sub === 'a') || (P === 4 && sub === 'a') || ((P === 1 || P === 3 || P === 4) && S.sup >= 0 && sub !== 'feito'));
  ['bt-cil', 'bt-cone', 'bt-plano'].forEach((id, i) => {
    $(id).disabled = oc || !supLiberada[i];
    $(id).setAttribute('aria-pressed', String(S.sup === i));
    $(id).classList.toggle('chama', !livre && supLiberada[i] && sub === 'a' && S.sup !== i);
  });
  const podeProjetar = S.sup >= 0 && (livre || ((P === 1 || P === 3 || P === 4) && sub === 'b'));
  vis('bt-projetar', podeProjetar);
  $('bt-projetar').textContent = S.projetado ? 'Voltar ao globo' : 'Projetar';
  $('bt-projetar').disabled = oc;
  $('bt-projetar').classList.toggle('chama', !livre && !S.projetado);
  const podeAbrir = S.projetado && S.sup !== 2 && (livre || ((P === 1 || P === 3) && sub === 'c'));
  vis('bt-abrir', podeAbrir);
  $('bt-abrir').textContent = S.aberto ? (S.sup === 0 ? 'Enrolar' : 'Fechar') : 'Abrir';
  $('bt-abrir').disabled = oc;
  $('bt-abrir').classList.toggle('chama', !livre && !S.aberto);
  vis('g-proj', S.sup === 0 && S.projetado && (livre || (P === 2 && sub !== 'a')));
  $('bt-merc').setAttribute('aria-pressed', String(!S.peters));
  $('bt-peters').setAttribute('aria-pressed', String(S.peters));
  $('bt-merc').disabled = $('bt-peters').disabled = oc;
  $('bt-peters').classList.toggle('chama', !livre && P === 2 && sub === 'b');
  vis('ctl-tissot', livre || (P === 2 && sub !== 'a' && sub !== 'b') || (P === 3 && (sub === 'd' || sub === 'feito')));
  // controle da linha de contato: cilindro equivalente aberto ou projetado; cone escolhido
  const modo = S.sup === 0 && S.projetado && S.peters ? 'cil' : (S.sup === 1 ? 'cone' : null);
  const liberado = livre || (P === 2 && (sub === 'd' || sub === 'feito')) || (P === 3 && (sub === 'd' || sub === 'feito'));
  vis('ctl-contato', !!modo && liberado);
  if (modo && modo !== deslizador.modo) configurarDeslizador(modo);
  $('contato').disabled = oc;
  $('ctl-contato').classList.toggle('chama', !livre && sub === 'd');
  $('leg-contato').hidden = S.sup < 0;
  atualizarHistoria();
}

// ---------- linha de contato: controle deslizante ----------
const deslizador = { modo: null };
function configurarDeslizador(modo) {
  deslizador.modo = modo;
  const el = $('contato');
  if (modo === 'cil') { el.min = 0; el.max = 60; el.step = 0.5; el.value = S.fs; $('contato-r').textContent = T.rotCil; }
  else { el.min = -70; el.max = 70; el.step = 1; el.value = S.c0; $('contato-r').textContent = T.rotCone; }
  mostrarValor();
}
function mostrarValor() {
  if (deslizador.modo === 'cil') {
    const nome = nomeEquiv(S.fs);
    $('contato-v').textContent = (S.fs === 0 ? 'Equador' : `${fmt(S.fs, S.fs % 1 ? 1 : 0)}° N e S`) + (nome !== 'Equivalente' ? ` · ${nome}` : '');
  } else $('contato-v').textContent = hemi(S.c0);
}
$('contato').addEventListener('input', (e) => {
  let v = Number(e.target.value);
  if (deslizador.modo === 'cil') {
    for (const [ref] of EQUIV) if (Math.abs(v - ref) <= 1.5) v = ref;   // ímã nas projeções com nome
    aplicarCilindro(v);
  } else {
    if (Math.abs(v) < 20) v = v < 0 || (v === 0 && S.c0 < 0) ? -20 : 20;   // cone abaixo de 20° fica alto demais
    aplicarCone(v);
  }
  mostrarValor();
});
$('contato').addEventListener('change', () => {
  som('toque');
  $('contato').value = deslizador.modo === 'cil' ? S.fs : S.c0;
  if (S.aberto || S.sup === 1) irPara(poseAtual(), 0.8);
  evento('contato');
});

// ---------- história de cada projeção (aparece depois que o aluno a descobre) ----------
const descobertas = new Set();
function descobrir(k) { descobertas.add(k); }
function atualizarHistoria() {
  const k = S.sup === 0 ? (S.peters ? 'equiv' : 'merc') : ['', 'cone', 'plano'][S.sup];
  const mostra = S.sup >= 0 && (E.fim || descobertas.has(k));
  $('historia').hidden = !mostra;
  if (!mostra || $('historia').dataset.k === k) return;
  $('historia').dataset.k = k;
  $('historia').open = false;
  $('hist-t').textContent = HIST[k].t;
  $('hist-p').textContent = HIST[k].p;
  $('hist-f').textContent = FONTE_HIST;
}

$('bt-cil').addEventListener('click', () => escolher(0));
$('bt-cone').addEventListener('click', () => escolher(1));
$('bt-plano').addEventListener('click', () => escolher(2));
$('bt-projetar').addEventListener('click', projetar);
$('bt-abrir').addEventListener('click', abrir);
$('bt-merc').addEventListener('click', () => alternarPeters(false));
$('bt-peters').addEventListener('click', () => alternarPeters(true));
$('tissot').addEventListener('change', (e) => { som('toque'); tissot(e.target.checked); });
$('recolher').addEventListener('click', () => {
  const r = document.body.classList.toggle('recolhido');
  $('recolher').textContent = r ? 'Abrir ▴' : 'Recolher ▾';
  enquadrar();
});
new ResizeObserver(() => enquadrar()).observe($('painel'));
addEventListener('resize', () => { enquadrar(); irPara(estado.pose, 0); });

// ---------- início ----------
if (!EM) $('ctl-tissot').lastChild.textContent = ' Círculos de Tissot';
aplicarCilindro(45);
aplicarCone(Math.round((CONE_LAT0 * 180) / Math.PI));
enquadrar();
irPara('globo', 0);
mostrarPasso();
painelMovel({
  pc: '<b>Girar:</b> arraste. <b>Marcar um lugar:</b> clique nele. <b>Aproximar:</b> roda do mouse.',
  celular: '<b>Girar:</b> arraste com um dedo. <b>Marcar um lugar:</b> toque nele. <b>Aproximar:</b> dois dedos.',
});
window.pronto = true;
// avança a animação à mão (testes com a aba em segundo plano, onde o navegador não entrega quadros)
const avancar = (seg, dt = 1 / 30) => { for (let t = 0; t < seg; t += dt) { palco.aoQuadro.forEach((f) => f(dt)); controles.update(); } renderer.render(cena, cam); };
window.lab = { avancar, aplicarCilindro, aplicarCone, contatoMudou: () => evento('contato'), S, E, U, V, escolher, projetar, abrir, alternarPeters, tissot, irPara, cam, controles, AREA, razao,
  tocar: (k) => { const [la, lo] = REGIOES[k].ancora; aoTocar(regiaoEm(la, lo), { lat: la, lon: lo }); } };
