// Projete o globo: a cena. O globo é cortado em tiras, achatado, esticado e vira mapa pelas contas de molde.js.
// Duas vistas no mesmo desenho: a grande (globo, tiras ou mapa) e a janela "No globo", para comparar.
import * as THREE from 'three';
import { painelMovel, AJUDA_GIRAR } from '../../componentes/painel.js';
import { criarPalco, CELULAR } from '../../componentes/visualizador.js';
import { GLSL, R, KM, g, molde, centro, alturaMapa, rumoNoMapa, navegar, posicao, esticaAte, mercY, mercInv } from './molde.js';
import { adensar, areaPlana, destino } from './projecao.js';
import { etapas } from './oficina-etapas.js';

const url = new URLSearchParams(location.search), EM = (url.get('etapa') || 'projecoes-m').endsWith('-m');
document.body.classList.toggle('em', EM);
const $ = (id) => document.getElementById(id);
const avisar = (evento, d = {}) => { try { parent.postMessage({ lab: 'projecoes', evento, ...d }, '*'); } catch { /* fora do caderno */ } };
const LISBOA = { lat: 38.7, lon: -9.2 }, TERRA_NOVA = { lat: 47.55, lon: -52.7 }, ISLANDIA = { lat: 65, lon: -19 };

// ---------- palco ----------
const palco = criarPalco($('palco'), { alfa: true, densidadeMax: 1.5, lente: 32 });
const { cena, cam, controles, renderer } = palco;
renderer.shadowMap.enabled = false;
cena.children.filter((o) => o.isLight).forEach((l) => cena.remove(l));
const ajuda = painelMovel();
const AJUDA_MAPA = { celular: '<b>Mover o mapa:</b> arraste com um dedo. <b>Aproximar:</b> dois dedos.', pc: '<b>Mover o mapa:</b> arraste com o botão esquerdo. <b>Girar:</b> botão direito. <b>Aproximar:</b> roda do mouse.' };

const tex = await new THREE.TextureLoader().loadAsync('./media/terra-2048.webp');
tex.colorSpace = THREE.SRGBColorSpace;
tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
const dados = await (await fetch('./dados/mundo.json')).json();

// ---------- valores da deformação ----------
const valores = () => ({ uA: { value: 0 }, uS: { value: 0 }, uM: { value: 0 }, uC: { value: 0 }, uT: { value: 0 },
  uE: { value: 0 }, uQ: { value: 0 }, uTipo: { value: 1 }, uD: { value: 0 }, uLat0: { value: g(50) }, uLN: { value: 2 }, uLS: { value: -2 }, uJan: { value: 0 } });
const U = valores(), UG = valores();   // UG fica sempre em zero: é o globo da janela
const forma = () => ({ a: U.uA.value, s: U.uS.value, m: U.uM.value, c: U.uC.value, e: U.uE.value, q: U.uQ.value, tipo: U.uTipo.value, d: U.uD.value, lat0: U.uLat0.value });
const RES = { value: new THREE.Vector2(1, 1) };

const VERT = `${GLSL}
attribute vec2 aLL, aC; uniform float uBias; varying vec2 vLL; varying vec3 vP;
void main() { vLL = aLL; vec3 p = molde(aLL, aC); vP = p; vec4 mv = modelViewMatrix * vec4(p, 1.0); mv.z += uBias; gl_Position = projectionMatrix * mv; }`;
const FRAG_TERRA = `${GLSL}
uniform sampler2D uMapa; uniform float uVeu; varying vec2 vLL; varying vec3 vP;
void main() {
  if (cortado(vLL)) discard;
  vec3 c = texture2D(uMapa, vec2((vLL.y + PI_) / (2.0 * PI_), (vLL.x + PI_ / 2.0) / PI_)).rgb;
  vec3 v = normalize(cameraPosition - vP), n = normalize(cross(dFdx(vP), dFdy(vP)));
  if (dot(n, v) < 0.0) n = -n;
  float dif = max(dot(n, normalize(vec3(0.62, 0.55, 0.45))), 0.0);
  vec3 cor = c * mix(0.42 + 0.85 * dif, 1.02, smoothstep(0.3, 1.0, uA));
  if (!gl_FrontFacing) cor = vec3(0.62, 0.57, 0.47) * (0.45 + 0.55 * dif);   // o avesso das tiras é papel
  gl_FragColor = vec4(cor, uVeu);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
const FRAG_COR = `${GLSL}
uniform vec3 uCor; uniform float uOpac; varying vec2 vLL;
void main() { if (cortado(vLL)) discard; gl_FragColor = vec4(uCor, uOpac);
  #include <colorspace_fragment>
}`;
// faixa de largura fixa em pixels, para as linhas que o aluno precisa enxergar
const VERT_FITA = `${GLSL}
attribute vec2 aLL, aB, aC, aE; uniform float uBias, uPx; uniform vec2 uRes; varying vec2 vLL;
void main() {
  vLL = aLL;
  vec4 a = modelViewMatrix * vec4(molde(aLL, aC), 1.0), b = modelViewMatrix * vec4(molde(aB, aC), 1.0);
  a.z += uBias; b.z += uBias; a = projectionMatrix * a; b = projectionMatrix * b;
  vec2 d = (b.xy / b.w - a.xy / a.w) * uRes; d = length(d) > 1e-5 ? normalize(d) : vec2(1.0, 0.0);
  vec4 p = aE.x < 0.5 ? a : b;
  p.xy += vec2(-d.y, d.x) * aE.y * uPx / uRes * p.w;
  gl_Position = p;
}`;

function material(u, vert, frag, extra, opc) {
  return new THREE.ShaderMaterial({ uniforms: { ...u, uBias: { value: 0 }, uRes: RES, ...extra }, vertexShader: vert, fragmentShader: frag, side: THREE.DoubleSide, ...opc });
}
// ---------- geometria: pontos em graus; cada trecho sabe a que tira pertence ----------
function geo(atribs, indice) {
  const x = new THREE.BufferGeometry(), n = atribs.aLL.length / 2;
  for (const [k, v] of Object.entries(atribs)) x.setAttribute(k, new THREE.Float32BufferAttribute(v, 2));
  x.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3));
  if (indice) x.setIndex(indice);
  return x;
}
const tira = (lon) => [g(centro(lon, 30)), g(centro(lon, 15))];
function geoTerra() {
  const aLL = [], aC = [], idx = [], NL = 8, NP = 120;
  for (let f = 0; f < 24; f++) for (let i = 0; i <= NP; i++) for (let j = 0; j <= NL; j++) { aLL.push(g(-90 + (180 * i) / NP), g(-180 + 15 * f + (15 * j) / NL)); aC.push(...tira(-172.5 + 15 * f)); }
  for (let f = 0; f < 24; f++) for (let i = 0; i < NP; i++) for (let j = 0; j < NL; j++) {
    const a = f * (NP + 1) * (NL + 1) + i * (NL + 1) + j, b = a + NL + 1;
    idx.push(a, a + 1, b, a + 1, b + 1, b);
  }
  return geo({ aLL, aC }, idx);
}
function partir(pontos) {   // trechos de no máximo 1°, cortados onde passa a borda de uma tira
  const out = [];
  for (let i = 0; i + 1 < pontos.length; i++) {
    const [la1, lo1] = pontos[i], [la2, lo2] = pontos[i + 1], ts = [0, 1];
    const k = Math.ceil(Math.max(Math.abs(la2 - la1), Math.abs(lo2 - lo1)));
    for (let j = 1; j < k; j++) ts.push(j / k);
    for (let b = Math.ceil(Math.min(lo1, lo2) / 15) * 15; b < Math.max(lo1, lo2); b += 15) if (lo1 !== lo2) ts.push((b - lo1) / (lo2 - lo1));
    ts.sort((p, q) => p - q);
    for (let j = 0; j + 1 < ts.length; j++) if (ts[j + 1] - ts[j] > 1e-6) out.push([la1 + (la2 - la1) * ts[j], lo1 + (lo2 - lo1) * ts[j], la1 + (la2 - la1) * ts[j + 1], lo1 + (lo2 - lo1) * ts[j + 1]]);
  }
  return out;
}
function geoLinhas(lista) {
  const aLL = [], aC = [];
  for (const pts of lista) for (const [a, b, c, d] of partir(pts)) { const t = tira((b + d) / 2); aLL.push(g(a), g(b), g(c), g(d)); aC.push(...t, ...t); }
  return geo({ aLL, aC });
}
function geoFita(lista) {
  const aLL = [], aB = [], aC = [], aE = [], idx = [];
  for (const pts of lista) for (const [a, b, c, d] of partir(pts)) {
    const n = aLL.length / 2, t = tira((b + d) / 2);
    for (const [e, l] of [[0, -1], [0, 1], [1, -1], [1, 1]]) { aLL.push(g(a), g(b)); aB.push(g(c), g(d)); aC.push(...t); aE.push(e, l); }
    idx.push(n, n + 2, n + 1, n + 1, n + 2, n + 3);
  }
  return geo({ aLL, aB, aC, aE }, idx);
}
function geoArea(...aneis) {   // triângulos de no máximo 5°, para a mancha acompanhar a curva do globo
  const aLL = [], aC = [];
  const por = (t) => {
    const l = [0, 1, 2].map((i) => Math.hypot(t[i].x - t[(i + 1) % 3].x, t[i].y - t[(i + 1) % 3].y)), i = l.indexOf(Math.max(...l));
    if (l[i] > 5) { const [a, b, c] = [t[i], t[(i + 1) % 3], t[(i + 2) % 3]], m = a.clone().lerp(b, 0.5); por([a, m, c]); por([m, b, c]); return; }
    const c = tira((t[0].x + t[1].x + t[2].x) / 3); for (const p of t) { aLL.push(g(p.y), g(p.x)); aC.push(...c); }
  };
  for (const anel of aneis) {
    const pts = anel.map(([la, lo]) => new THREE.Vector2(lo, la)); if (pts.length > 1 && pts[0].equals(pts.at(-1))) pts.pop();
    if (pts.length > 2) for (const tri of THREE.ShapeUtils.triangulateShape(pts, [])) por(tri.map((i) => pts[i]));
  }
  return geo({ aLL, aC });
}
// os vãos: cada borda de corte vista das duas tiras vizinhas; nas pontas do papel, o centro é a própria borda
function geoVaos() {
  const aLL = [], aC = [], idx = [], NP = 90;
  for (let b = -180; b <= 180; b += 15) {
    const n = aLL.length / 2, e = b > -180 ? tira(b - 1) : [g(b), g(b)], d = b < 180 ? tira(b + 1) : [g(b), g(b)];
    for (let i = 0; i <= NP; i++) { const la = g(-90 + (180 * i) / NP); aLL.push(la, g(b), la, g(b)); aC.push(...e, ...d); }
    for (let i = 0; i < NP; i++) { const p = n + 2 * i; idx.push(p, p + 1, p + 2, p + 1, p + 3, p + 2); }
  }
  return geo({ aLL, aC }, idx);
}
// quadrado de mar com uma seta para noroeste: no globo, lados iguais e 45° com o norte
const LADO = 3, OESTE = -15;   // meio lado, em graus de latitude; longitude do meio
function quadrado(lat) {
  const w = LADO / Math.cos(g(lat)), k = 1 / Math.cos(g(lat)), pe = [lat - LADO, OESTE + w], ponta = [lat + LADO, OESTE - w];
  const de = (p, a, r) => [p[0] + r * Math.cos(g(a)), p[1] + r * Math.sin(g(a)) * k];   // a: graus a partir do norte
  const arco = []; for (let a = 0; a >= -45; a -= 5) arco.push(de(pe, a, 2.4));
  return { anel: [pe, [lat + LADO, OESTE + w], ponta, [lat - LADO, OESTE - w], pe], seta: [[pe, ponta], [de(ponta, 105, 1.5), ponta, de(ponta, 165, 1.5)]], arco: [arco],
    pe, ponta, rot: { lat: lat - LADO + 3.6 * Math.cos(g(20)), lon: OESTE + w - 3.6 * Math.sin(g(20)) * k } };
}
const Q60 = quadrado(60), Q0 = quadrado(0);
const ARTICO = [[66.5, -180], [66.5, 180], [89.5, 180], [89.5, -180]], EUROPA = [[35, -10], [35, 40], [70, 40], [70, -10]];
const CARIMBOS = [0, 45, 60];
function circulo(lat, r = 6) { const out = []; for (let i = 0; i <= 48; i++) out.push(destino(g(lat), g(OESTE), g(r), (i / 48) * 2 * Math.PI).map((v) => (v * 180) / Math.PI)); return out; }
const pares = (l) => { const p = []; for (let i = 0; i < l.length; i += 2) p.push([l[i + 1] / 100, l[i] / 100]); return p; };
const paralelo = (lat, de = -180, ate = 180) => [[lat, de], [lat, ate]];
const meridianos = [];
for (let lon = -180; lon <= 180; lon += 15) { if (lon > -180) meridianos.push([[-90, lon - 1e-4], [90, lon - 1e-4]]); if (lon < 180) meridianos.push([[-90, lon + 1e-4], [90, lon + 1e-4]]); }
const ANEL_ISLANDIA = pares(dados.costa.find((l) => { const lo = l.filter((_, i) => i % 2 === 0), la = l.filter((_, i) => i % 2); return lo.length > 50 && Math.min(...lo) > -2500 && Math.max(...lo) < -1300 && Math.min(...la) > 6300 && Math.max(...la) < 6700; }));
const GEO = {
  terra: geoTerra(), grade: geoLinhas([...meridianos, ...[-75, -60, -45, -30, -15, 0, 15, 30, 45, 60, 75].map((l) => paralelo(l))]), costa: geoLinhas(dados.costa.map(pares)),
  bordas: geoFita(meridianos.filter((m) => Math.abs(Math.round(m[0][1])) % 30 === 0)), islandia: geoArea(ANEL_ISLANDIA), contorno: geoFita([ANEL_ISLANDIA]),
  p60: geoFita([paralelo(60)]), vaos: geoVaos(), q60: geoArea(Q60.anel.slice(0, 4)), q0: geoArea(Q0.anel.slice(0, 4)),
  africa: geoArea(...dados.regioes.africa.map(pares)), groen: geoArea(...dados.regioes.groenlandia.map(pares)), beira: geoFita(dados.regioes.groenlandia.map((a) => { const p = pares(a); return [...p, p[0]]; })),
  artico: geoArea(ARTICO), europa: geoArea(EUROPA), ...Object.fromEntries(CARIMBOS.map((la) => ['c' + la, geoArea(circulo(la))])),
};

// ---------- montagem das duas vistas ----------
const cenaG = new THREE.Scene(), camG = new THREE.PerspectiveCamera(30, 1, 0.1, 200);
const linhasPx = [];
function montar(onde, u) {
  const o = {}, por = (nome, Tipo, geom, vert, frag, extra, bias, ordem) => {
    const m = new Tipo(geom, material(u, vert, frag, extra, ordem ? { transparent: true, depthWrite: false } : {}));
    m.material.uniforms.uBias.value = bias; m.frustumCulled = false; m.renderOrder = ordem; onde.add(m); o[nome] = m; return m;
  };
  const cor = (c, op) => ({ uCor: { value: new THREE.Color(c) }, uOpac: { value: op } });
  const fita = (nome, geom, c, px, ordem) => { const m = por(nome, THREE.Mesh, geom, VERT_FITA, FRAG_COR, { ...cor(c, 1), uPx: { value: px } }, 0.05, ordem); linhasPx.push([m, px]); m.visible = false; return m; };
  por('terra', THREE.Mesh, GEO.terra, VERT, FRAG_TERRA, { uMapa: { value: tex }, uVeu: { value: 1 } }, 0, 0);
  por('costa', THREE.LineSegments, GEO.costa, VERT, FRAG_COR, cor(0xf4efe2, 0.6), 0.03, 2);
  por('grade', THREE.LineSegments, GEO.grade, VERT, FRAG_COR, cor(0xdfe9ff, 0.4), 0.03, 2);
  por('islandia', THREE.Mesh, GEO.islandia, VERT, FRAG_COR, cor(0xff8ad0, 0.45), 0.03, 3).visible = false;
  fita('contorno', GEO.contorno, 0xffb3e2, 2, 4);
  fita('bordas', GEO.bordas, 0xfff3d6, 1.6, 4);
  por('vaos', THREE.Mesh, GEO.vaos, VERT, FRAG_COR, cor(0xff4fa8, 0.5), 0.02, 3).visible = false;
  por('q60', THREE.Mesh, GEO.q60, VERT, FRAG_COR, cor(0x7fe0ff, 0.35), 0.04, 3).visible = false;
  por('q0', THREE.Mesh, GEO.q0, VERT, FRAG_COR, cor(0x7fe0ff, 0.35), 0.04, 3).visible = false;
  for (const [n, c, op] of [['africa', 0xff9b3d, 0.5], ['groen', 0x7fe0ff, 0.6], ['artico', 0x7ee2a0, 0.45], ['europa', 0x7ee2a0, 0.45], ...CARIMBOS.map((la) => ['c' + la, 0xff6b5a, 0.55])])
    por(n, THREE.Mesh, GEO[n], VERT, FRAG_COR, cor(c, op), 0.04, n === 'groen' ? 4 : 3).visible = false;
  fita('beira', GEO.beira, 0xffffff, 2, 5);
  fita('contato', GEO.p60, 0xff4a3d, 5, 7).material.uniforms.uJan = { value: 0 };   // a linha de contato passa inteira pela janela
  fita('roda', GEO.p60, 0xffffff, 2.5, 6);
  fita('volta', GEO.p60, 0xffd23d, 5, 6);
  fita('lados', GEO.p60, 0xffffff, 2.5, 5);
  fita('arco', GEO.p60, 0xffffff, 2, 6);
  fita('seta', GEO.p60, 0xffd23d, 4, 7);
  fita('reta', GEO.p60, 0xffd23d, 3.5, 6);
  fita('trilha', GEO.p60, 0xffffff, 4, 7);
  fita('falta', GEO.p60, 0xff4a3d, 4, 7);
  return o;
}
const M = montar(cena, U), G = montar(cenaG, UG);
const trocarFita = (m, lista) => { if (m.userData.propria) m.geometry.dispose(); m.geometry = geoFita(lista); m.userData.propria = true; m.visible = true; };

const esconder = (...nomes) => { for (const o of [M, G]) for (const n of nomes) o[n].visible = false; };
function verQuadrados(...quais) {
  esconder('q60', 'q0');
  for (const o of [M, G]) {
    for (const q of quais) o[q === Q60 ? 'q60' : 'q0'].visible = true;
    trocarFita(o.lados, quais.map((q) => q.anel)); trocarFita(o.seta, quais.flatMap((q) => q.seta)); trocarFita(o.arco, quais.flatMap((q) => q.arco));
  }
}
// linha rosa: a largura inteira do papel; por cima dela vai a parte amarela, que é Terra
const linhaPapel = new THREE.Mesh(new THREE.PlaneGeometry(2 * Math.PI * R, 0.26), new THREE.MeshBasicMaterial({ color: 0xff4fa8, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }));
linhaPapel.rotation.y = Math.PI / 2; linhaPapel.renderOrder = 5; linhaPapel.visible = false; cena.add(linhaPapel);

// ---------- o elástico: a faixa da Groenlândia sai do globo e alarga até a parede do Equador ----------
const elastico = new THREE.Group(), uX = { value: 1 }, RAIO60 = R * Math.cos(g(60)), altura = (lat, x) => { const k = Math.min(1, Math.max(0, x - 1)); return R * (Math.sin(g(lat)) * (1 - k) + g(lat) * k); }, ALT60 = altura(60, 2);
{
  const VERT_CINTA = `${GLSL}
attribute vec2 aLL; uniform float uX, uFora; varying vec2 vLL; varying vec3 vP;
void main() { vLL = aLL; float r = RT * cos(aLL.x) * (1.0 + (uX - 1.0) * (1.0 / cos(aLL.x) - 1.0)) + uFora;
  vP = vec3(r * cos(aLL.y), RT * mix(sin(aLL.x), aLL.x, clamp(uX - 1.0, 0.0, 1.0)) + uFora * 0.5, -r * sin(aLL.y)); gl_Position = projectionMatrix * modelViewMatrix * vec4(vP, 1.0); }`;
  const aLL = [], idx = [], NA = 24, NO = 144, SUL = 52, NORTE = 79;
  for (let i = 0; i <= NA; i++) for (let k = 0; k <= NO; k++) aLL.push(g(SUL + ((NORTE - SUL) * i) / NA), g(-180 + (360 * k) / NO));
  for (let i = 0; i < NA; i++) for (let k = 0; k < NO; k++) { const a = i * (NO + 1) + k, b = a + NO + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const costa = []; for (const l of dados.costa) { const p = pares(l); for (let i = 0; i + 1 < p.length; i++) if (p[i][0] > SUL && p[i][0] < NORTE && p[i + 1][0] > SUL && p[i + 1][0] < NORTE) costa.push(g(p[i][0]), g(p[i][1]), g(p[i + 1][0]), g(p[i + 1][1])); }
  const cinta = new THREE.Mesh(geo({ aLL }, idx), material(U, VERT_CINTA, FRAG_TERRA, { uMapa: { value: tex }, uVeu: { value: 1 }, uX, uFora: { value: 0.03 } }));
  const beira = new THREE.LineSegments(geo({ aLL: costa }), material(U, VERT_CINTA, FRAG_COR, { uX, uFora: { value: 0.06 }, uCor: { value: new THREE.Color(0xf4efe2) }, uOpac: { value: 0.8 } }, { transparent: true }));
  cinta.frustumCulled = beira.frustumCulled = false;
  const liso = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false, transparent: o < 1, opacity: o, depthWrite: o === 1, side: THREE.DoubleSide });
  const parede = new THREE.Mesh(new THREE.CylinderGeometry(R * 1.012, R * 1.012, ALT60, 96, 1, true), liso(0xffd23d, 0.13)); parede.position.y = ALT60 / 2; parede.renderOrder = 8;
  const anel = (raio, tubo, c, y) => { const m = new THREE.Mesh(new THREE.TorusGeometry(raio, tubo, 10, 128), liso(c)); m.rotation.x = Math.PI / 2; m.position.y = y; return m; };
  const alvo = anel(R * 1.012, 0.03, 0xffd23d, ALT60), laco = anel(RAIO60, 0.1, 0xff4a3d, altura(60, 1));
  elastico.add(cinta, beira, parede, alvo, anel(R * 1.012, 0.08, 0xffd23d, 0), laco); elastico.visible = false; cena.add(elastico);
  elastico.puxar = (x) => { uX.value = x; laco.position.y = altura(60, x); laco.geometry.dispose(); laco.geometry = new THREE.TorusGeometry(RAIO60 * x + 0.08, 0.11 / Math.sqrt(x), 10, 128); };   // esticado, o elástico afina
}

// ---------- animação ----------
const tweens = [], suave = (k) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
function animar(alvo, para, dur, ao) {   // alvo: { value }
  for (let i = tweens.length - 1; i >= 0; i--) if (tweens[i].alvo === alvo) tweens.splice(i, 1)[0].ok();
  return new Promise((ok) => tweens.push({ alvo, de: alvo.value, para, t: 0, dur, ok, ao }));
}

// ---------- câmera ----------
const larguraJanela = () => (innerWidth >= 900 ? $('painel').offsetWidth + 32 : 0);
let areaLivre = { x0: 0, x1: 1, y0: 0, y1: 1 };
function enquadrar() {
  const w = innerWidth, h = innerHeight, gl = !$('globinho').hidden;
  if (w >= 900 && gl && $('globinho').classList.contains('baixo')) areaLivre = { x0: 0, x1: w - ($('painel').classList.contains('solto') ? 0 : larguraJanela()), y0: 76, y1: h - 252 };
  else if (w >= 900) areaLivre = { x0: gl ? 324 : 0, x1: w - ($('painel').classList.contains('solto') ? 0 : larguraJanela()), y0: 76, y1: h - 8 };
  else areaLivre = { x0: 0, x1: w, y0: gl ? 204 : 72, y1: Math.max(260, h - $('painel').offsetHeight - 6) };
  const { x0, x1, y0, y1 } = areaLivre;
  cam.setViewOffset(w, h, w / 2 - (x0 + x1) / 2, h / 2 - (y0 + y1) / 2, w, h);
}
let pose = null, camTw = null;
function irPara(nova, dur = 1.8) {
  pose = nova; enquadrar();
  const { x0, x1, y0, y1 } = areaLivre, ky = 2 * Math.tan(g(cam.fov / 2)) / innerHeight, p = nova();
  const d = Math.max(p.w / (ky * (x1 - x0)), p.h / (ky * (y1 - y0))) * 1.05 + (p.r || 0);
  const alvo = new THREE.Vector3(...p.alvo), dir = new THREE.Vector3(...molde(g(p.lat || 0), g(p.lon || 0), 0)).normalize();
  controles.minDistance = 0; controles.maxDistance = Infinity;
  camTw = { t: 0, dur, a0: controles.target.clone(), a1: alvo, o0: cam.position.clone().sub(controles.target), o1: dir.multiplyScalar(d), d };
  if (dur <= 0) passoCamera(1);
}
const q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), v1 = new THREE.Vector3();
function passoCamera(k) {
  const e = suave(k), c = camTw, l0 = c.o0.length(), l1 = c.o1.length();
  controles.target.lerpVectors(c.a0, c.a1, e);
  q1.setFromUnitVectors(v1.copy(c.o0).normalize(), c.o1.clone().normalize()); q2.identity().slerp(q1, e);
  cam.position.copy(c.o0).normalize().applyQuaternion(q2).multiplyScalar(l0 + (l1 - l0) * e).add(controles.target);
  cam.lookAt(controles.target);
  if (k >= 1) { controles.minDistance = c.d * 0.3; controles.maxDistance = c.d * 2.2; camTw = null; }
}
const caixa = (lo0, lo1, la0, la1) => () => {   // pedaço do mapa aberto, em graus
  const m = U.uM.value, e = U.uE.value, y0 = alturaMapa(g(la0), m, e), y1 = alturaMapa(g(la1), m, e);
  return { w: R * g(lo1 - lo0), h: y1 - y0, alvo: [R, (y0 + y1) / 2, -R * g((lo0 + lo1) / 2)] };
};
const POSES = {
  globo: () => ({ w: 14.4, h: 14.4, r: 2.5, alvo: [0, 0, 0], lat: 20, lon: -35 }),
  cortado: () => ({ w: 19, h: 19, r: 2, alvo: [0, 0, 0], lat: 38, lon: -35 }),
  mundo: () => { const y = U.uM.value > 0.5 ? alturaMapa(g(85), 1) : R * Math.PI / 2; return { w: 41, h: 2 * y + 0.8, alvo: [R, 0, 0] }; },
  elastico: () => ({ w: 15.5, h: 15, r: 3, alvo: [0, 1.5, 0], lat: 20, lon: -42 }),
  atlantico: caixa(-64, 0, 30, 70), quadrado: caixa(-27, -3, 53, 67),
  islandia: () => ({ w: R * g(24), h: alturaMapa(g(68), 1) - alturaMapa(g(56), 1), alvo: [R, alturaMapa(g(62.4), U.uM.value), R * g(15)] }),   // cabe já esticado
  quadrados: caixa(-52, 22, -8, 68), tamanhos: caixa(-78, 58, -38, 84),
  cilindro: () => ({ w: 21, h: 27, r: 5, alvo: [0, 0, 0], lat: 16, lon: -20 }),
  cone: () => ({ w: 20, h: 18, r: 4, alvo: [0, 1.5, 0], lat: 24, lon: 10 }), plano: () => ({ w: 23, h: 17, r: 6, alvo: [0, 2.5, 0], lat: 38, lon: 10 }),
  europa: () => ({ w: 10, h: 8.5, alvo: pontoMapa({ lat: 53, lon: 15 }).toArray(), lat: 86, lon: 0 }), artico: () => ({ w: 9, h: 9, alvo: [0, R, 0], lat: 86, lon: 0 }),
  carimbo: () => ({ w: 14.4, h: 14.4, r: 2.5, alvo: [0, 0, 0], lat: 32, lon: OESTE }),
  carimbos: () => ({ w: R * g(78), h: alturaMapa(g(70), U.uM.value, U.uE.value) + 1.6, alvo: [R, (alturaMapa(g(70), U.uM.value, U.uE.value) - 1.6) / 2, R * g(12)] }),
  azimutal: () => ({ w: 2 * Math.PI * R + 1, h: 2 * Math.PI * R + 1, alvo: [R, 0, 0] }), robinson: () => ({ w: 35, h: 18, alvo: [R, 0, 0] }), robinsonPerto: () => ({ w: 13, h: 11.5, alvo: [R, 3.7, 1.3] }),
};
function modoMapa(sim) {
  controles.mouseButtons = sim ? { LEFT: THREE.MOUSE.PAN, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.ROTATE } : { LEFT: THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.PAN };
  controles.touches = sim ? { ONE: THREE.TOUCH.PAN, TWO: THREE.TOUCH.DOLLY_PAN } : { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN };
  ajuda(sim ? AJUDA_MAPA : AJUDA_GIRAR);
}
// câmera da janela "No globo": arrasta para girar
const olho = { lat: { value: 47 }, lon: { value: -31 }, d: { value: 12.5 } };
{ let t = null; const j = $('globinho');
  j.addEventListener('pointerdown', (e) => { t = [e.clientX, e.clientY]; j.setPointerCapture(e.pointerId); });
  j.addEventListener('pointermove', (e) => { if (!t) return; const k = (olho.d.value * 9) / j.offsetWidth; olho.lon.value -= (e.clientX - t[0]) * k * 0.6; olho.lat.value = Math.min(88, Math.max(-88, olho.lat.value + (e.clientY - t[1]) * k * 0.6)); t = [e.clientX, e.clientY]; });
  for (const n of ['pointerup', 'pointercancel']) j.addEventListener(n, () => { t = null; });
  j.addEventListener('wheel', (e) => { e.preventDefault(); olho.d.value = Math.min(30, Math.max(1, olho.d.value * (1 + e.deltaY * 0.001))); }, { passive: false }); }
const olhar = (lat, lon, d, dur = 1.6) => { animar(olho.lat, lat, dur); animar(olho.lon, lon, dur); animar(olho.d, d, dur); };

// ---------- rótulos ----------
const rotulos = [];
function rotulo(txt, p, cor, { mapa = true, globo = false, abaixo = false, meio = false, papel = false, acima = false, pos = null } = {}) {
  for (const janela of [false, true]) if (janela ? globo : mapa) {
    const el = document.createElement('div'); el.className = 'rotulo lugar' + (meio ? ' meio' : ''); el.textContent = txt; el.style.setProperty('--c', cor); $('rotulos').appendChild(el);
    rotulos.push({ el, p, janela, abaixo, txt, meio, papel, acima, pos });
  }
}
const limparRotulos = () => { rotulos.forEach((r) => r.el.remove()); rotulos.length = 0; };
const tirarRotulo = (...nomes) => { for (let i = rotulos.length - 1; i >= 0; i--) if (nomes.includes(rotulos[i].txt)) rotulos.splice(i, 1)[0].el.remove(); };
const chamar = (txt, sim) => rotulos.forEach((r) => { if (!r.janela && r.txt === txt) r.el.classList.toggle('chama', sim); });
const pontoMapa = (p, papel) => new THREE.Vector3(...posicao(g(p.lat), g(p.lon), g(papel ? p.lon : centro(p.lon, 30)), forma()));
function naTela(p, papel, pos) { const v = (pos || pontoMapa(p, papel)).project(cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }
function posicionarRotulos() {
  const jr = $('globinho').getBoundingClientRect();
  for (const r of rotulos) {
    let x, y, ve = true;
    if (r.janela) {
      const p = new THREE.Vector3(...molde(g(r.p.lat), g(r.p.lon), 0)); ve = p.clone().normalize().dot(camG.position.clone().sub(p).normalize()) > 0.05 && !$('globinho').hidden;
      p.project(camG); x = jr.left + (p.x + 1) / 2 * jr.width; y = jr.top + (1 - p.y) / 2 * jr.height; ve &&= Math.abs(p.x) < 0.97 && Math.abs(p.y) < 0.97;
    } else { [x, y] = naTela(r.p, r.papel, r.pos?.()); ve = x > 0 && x < innerWidth && y > 0 && y < innerHeight; }
    if (r.meio) { r.el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`; r.el.style.opacity = ve ? 1 : 0; continue; }
    const w = r.el.offsetWidth, lim = r.janela ? jr.right - 4 : innerWidth - larguraJanela() - 4, esq = x + 14 + w > lim;   // sem espaço à direita, o nome vai para a esquerda do ponto
    r.el.style.setProperty('--py', r.abaixo ? '-40%' : r.acima ? '140%' : '50%'); r.el.style.setProperty('--px', esq ? `${w + 14}px` : '-14px');
    r.el.style.transform = `translate(${esq ? x - 14 - w : x + 14}px, ${y}px) translateY(${r.abaixo ? 40 : r.acima ? -140 : -50}%)`; r.el.style.opacity = ve ? 1 : 0;
  }
}

// ---------- laço: a vista grande e, por cima, a janela ----------
const relogio = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const dt = Math.min(relogio.getDelta(), 0.25);
  if (document.hidden) return;
  for (const t of [...tweens]) { t.t += dt; const k = Math.min(1, t.t / t.dur); t.alvo.value = t.de + (t.para - t.de) * suave(k); t.ao?.(t.alvo.value); if (k >= 1) { tweens.splice(tweens.indexOf(t), 1); t.ok(); } }
  if (camTw) { camTw.t += dt; passoCamera(camTw.dur ? Math.min(1, camTw.t / camTw.dur) : 1); }
  if (M.vaos.visible) M.vaos.material.uniforms.uOpac.value = 0.5 + 0.18 * Math.sin(relogio.elapsedTime * 3.5);
  controles.update(); cam.updateMatrixWorld();
  RES.value.set(innerWidth, innerHeight);
  renderer.setScissorTest(false); renderer.setViewport(0, 0, innerWidth, innerHeight); renderer.autoClear = true; renderer.render(cena, cam);
  if (!$('globinho').hidden) {
    const r = $('globinho').getBoundingClientRect(), y = innerHeight - r.bottom;
    const la = g(olho.lat.value), lo = g(olho.lon.value), d = R + olho.d.value;
    camG.aspect = r.width / r.height; camG.updateProjectionMatrix(); camG.position.set(...molde(la, lo, 0)).multiplyScalar(d / R); camG.lookAt(0, 0, 0); camG.updateMatrixWorld();
    RES.value.set(r.width, r.height);
    renderer.autoClear = false; renderer.setScissorTest(true); renderer.setScissor(r.left, y, r.width, r.height); renderer.setViewport(r.left, y, r.width, r.height);
    renderer.setClearColor(0x0b1422, 1); renderer.clear(); renderer.render(cenaG, camG); renderer.setClearColor(0x000000, 0); renderer.setScissorTest(false);
  }
  posicionarRotulos();
});
let quadro = 0;
const reenquadrar = () => { cancelAnimationFrame(quadro); quadro = requestAnimationFrame(() => { if (pose) irPara(pose, 0.4); }); };
addEventListener('resize', reenquadrar);
new ResizeObserver(() => { const o = areaLivre; enquadrar(); if (Math.abs(o.y1 - areaLivre.y1) > 24 && !camTw && pose) irPara(pose, 0.5); }).observe($('painel'));

// ---------- sons (Kenney, CC0) ----------
const audio = {}; let ligado = true;
function tocar(n) { if (!ligado) return; try { (audio[n] ??= Object.assign(new Audio(`./media/sons/${n}.ogg`), { volume: 0.55 })).currentTime = 0; audio[n].play().catch(() => {}); } catch { /* sem som */ } }
$('som').onclick = () => { ligado = !ligado; $('som').textContent = ligado ? 'Som ligado' : 'Som desligado'; $('som').setAttribute('aria-pressed', ligado); };
$('recolher').onclick = () => { const f = document.body.classList.toggle('recolhido'); $('recolher').textContent = f ? 'Abrir ▴' : 'Recolher ▾'; reenquadrar(); };

// ---------- o que o aluno faz ----------
const clique = (el) => new Promise((ok) => { el.addEventListener('click', () => { el.disabled = true; ok(); }, { once: true }); });
const numero = (el) => { const n = parseFloat(String(el.value).replace(',', '.')); return Number.isFinite(n) ? n : null; };
function verGlobinho(sim, baixo = false) { $('globinho').hidden = !sim; $('globinho').classList.toggle('baixo', baixo); }
// frase que muda de cor: vermelho longe, amarelo perto, verde no ponto
const CORES = { longe: 0xff6b57, perto: 0xffd27a, certo: 0x7ee2a0 };
function leitura(id, texto, nivel) { const el = $('v-' + id); el.textContent = texto; el.dataset.nivel = nivel; }
const nivelDe = (falta, certo, perto) => (falta <= certo ? 'certo' : falta <= perto ? 'perto' : 'longe');
// ângulo da seta com o norte, medido no desenho
function angulo(q) { const [a, b] = [q.pe, q.ponta].map(([lat, lon]) => pontoMapa({ lat, lon })); return Math.round((Math.atan2(b.z - a.z, b.y - a.y) * 180) / Math.PI); }
async function deslizar(id, fim) {   // resolve quando fim(valor, soltou) aceita
  const el = $('c-' + id);
  await new Promise((ok) => { for (const [ev, soltou] of [['input', false], ['change', true]]) el.addEventListener(ev, () => { if (!el.disabled && fim(+el.value, soltou)) { el.disabled = true; ok(); } }); });
  return el;
}
const cenaAluno = {
  botao: (t) => `<button type="button" class="bt prim" id="b-${t}">${t}</button>`,
  controle: (id, nome, { de = 0, ate = 1, ini = de, passo = 0.005, antes = '' } = {}) => `<div class="controle">${antes}<p class="leitura" id="v-${id}" role="status"></p><label for="c-${id}">${nome}</label><input type="range" id="c-${id}" min="${de}" max="${ate}" step="${passo}" value="${ini}"></div>`,
  globo() { modoMapa(false); verGlobinho(false); limparRotulos(); irPara(POSES.globo, 0); },
  async cortar() {
    await clique($('b-Cortar')); tocar('open_002'); M.bordas.visible = true; irPara(POSES.cortado, 2);
    await animar(U.uC, 1.5, 2);
  },
  async achatar() {
    await clique($('b-Achatar')); tocar('maximize_003'); irPara(POSES.mundo, 3.6); animar(U.uC, 0, 2.4); M.vaos.visible = true;
    await animar(U.uA, 1, 3.6); modoMapa(true);
    for (const lon of [-120, 0, 120]) rotulo('vão', { lat: 66, lon }, '#fff', { meio: true, papel: true });
  },
  medir() { verGlobinho(true, true); tirarRotulo('vão'); olhar(42, -35, 19.5, 0.01); irPara(POSES.mundo, 1.2); },
  async subirLinha() {   // a mesma linha no papel e no globo: quanto é Terra, quanto é vão
    const ler = (lat) => {
      const terra = Math.round(40 * Math.cos(g(lat)));
      for (const o of [M, G]) trocarFita(o.volta, [paralelo(lat)]);
      linhaPapel.visible = true; linhaPapel.position.set(R + 0.03, R * g(lat), 0);
      $('s-terra').style.width = `${terra * 2.5}%`; $('t-terra').textContent = `Terra: ${terra} mil km`; $('t-vao').textContent = `Vãos: ${40 - terra} mil km`;
    };
    ler(0); await deslizar('linha', (lat) => { ler(lat); return lat >= 85; });
  },
  soma: '<div class="soma"><i id="s-terra"></i></div><div class="soma-t"><span id="t-terra"></span><span id="t-vao"></span></div>',
  juntar() { esconder('volta'); linhaPapel.visible = false; verGlobinho(false); irPara(POSES.mundo, 1.2); return cenaAluno.tiras(12); },
  async tiras(n) {
    const v = n === 24 ? 1 : 0; if (U.uT.value === v) return;
    trocarFita(M.bordas, meridianos.filter((m) => n === 24 || Math.abs(Math.round(m[0][1])) % 30 === 0));
    await animar(U.uT, v, 1.4);
  },
  async esticar() {
    const ler = (x) => { U.uS.value = x; leitura('esticar', x >= 0.985 ? 'Vãos fechados' : x > 0.75 ? 'Quase fechados' : 'Ainda há vãos', nivelDe(1 - x, 0.015, 0.25)); return x >= 0.985; };
    ler(0); const el = await deslizar('esticar', ler);
    ler(1); el.value = 1; M.bordas.visible = M.vaos.visible = false;
  },
  // o mapa volta a ser globo, e a linha da Groenlândia vira um elástico
  async enrolar() {
    const el = $('c-elastico') || $('c-conta'); el.disabled = true;
    limparRotulos(); modoMapa(false); irPara(POSES.elastico, 2.4);
    await Promise.all([animar(U.uA, 0, 2.4), animar(U.uS, 0, 2.4)]);
    elastico.puxar(1); elastico.visible = true; el.disabled = false;
    rotulo('Equador', { lat: 0, lon: -42 }, '#ffd23d', { abaixo: true }); rotulo('Groenlândia', { lat: 70, lon: -42 }, '#fff', { meio: true, pos: () => {
      const la = g(70), r = R * Math.cos(la) * (1 + (uX.value - 1) * (1 / Math.cos(la) - 1)); return new THREE.Vector3(r * Math.cos(g(-42)), altura(70, uX.value), -r * Math.sin(g(-42))); } });
  },
  async puxar() {
    const ler = (x) => { elastico.puxar(x); const f = Math.abs(x - 2); leitura('elastico', f <= 0.06 ? 'Do tamanho do Equador: esticou 2 vezes' : x < 1.05 ? 'Menor que o Equador' : `${x < 2 ? 'Menor' : 'Maior'} que o Equador: esticou ${x.toFixed(1).replace('.', ',')} vez${x >= 2 ? 'es' : ''}`, nivelDe(f, 0.06, 0.35)); return f; };
    ler(1); const el = await deslizar('elastico', (x, soltou) => ler(x) <= 0.06 && soltou);
    ler(2); el.value = 2;
  },
  conta: () => `<div class="controle"><label for="c-conta">Puxe o elástico até a parede amarela, ou digite.</label><input type="range" id="c-conta" min="1" max="3" step="0.1" value="1">
    <div class="linha-num"><input type="text" class="num" id="n-conta" inputmode="decimal" autocomplete="off" aria-label="Quantas vezes"> vezes <button type="button" class="bt prim" id="b-conta">Conferir</button></div><p class="dica" id="d-conta" role="status"></p></div>`,
  async conferirConta({ certo, contar, errado }) {
    const el = $('c-conta'), n = $('n-conta'), mostrar = elastico.puxar;
    el.oninput = () => { n.value = String(+el.value).replace('.', ','); mostrar(+el.value); };
    n.oninput = () => { const x = numero(n); if (x !== null && x >= 0.5 && x <= 3) { el.value = x; mostrar(x); } };
    let primeira = true;
    await new Promise((ok) => {
      const conferir = () => {
        const x = numero(n);
        if (x === null) { $('d-conta').textContent = 'Arraste a barra ou digite um número.'; return; }
        const bom = Math.abs(x - certo) < 0.051, [erro, dica] = bom ? [] : errado(x);
        contar(bom, { primeira, erro }); primeira = false;
        if (bom) { $('d-conta').textContent = ''; mostrar(certo); el.disabled = n.disabled = $('b-conta').disabled = true; ok(); } else { tocar('error_006'); $('d-conta').textContent = dica; }
      };
      $('b-conta').onclick = conferir; n.onkeydown = (e) => { if (e.key === 'Enter') conferir(); };
    });
  },
  async carta() {
    elastico.visible = false; U.uC.value = U.uT.value = U.uM.value = 0; M.bordas.visible = false;
    modoMapa(true); verGlobinho(true); limparRotulos();
    rotulo('Lisboa', LISBOA, '#ffd23d', { globo: true }); rotulo('Terra Nova', TERRA_NOVA, '#7ee2a0', { globo: true });
    olhar(47, -31, 12.5, 0.01); irPara(POSES.atlantico, 2);
    await Promise.all([animar(U.uA, 1, 1.8), animar(U.uS, 1, 1.8)]);
  },
  atlantico() {
    esconder('islandia', 'contorno', 'trilha', 'falta', 'reta', 'q60', 'q0', 'lados', 'arco', 'seta');
    limparRotulos(); rotulo('Lisboa', LISBOA, '#ffd23d', { globo: true }); rotulo('Terra Nova', TERRA_NOVA, '#7ee2a0', { globo: true });
    olhar(47, -31, 12.5); irPara(POSES.atlantico, 1.6);
  },
  // a reta do mapa vira pontos em latitude e longitude, para acompanhar qualquer forma do mapa
  tracar() {
    const area = $('palco'), perto = (e, p) => { const [x, y] = naTela(p); return Math.hypot(e.clientX - x, e.clientY - y) < (CELULAR ? 48 : 34); };
    chamar('Lisboa', true);
    return new Promise((ok) => {
      let puxando = false;
      const raio = new THREE.Raycaster(), plano = new THREE.Plane(new THREE.Vector3(1, 0, 0), -R), v = new THREE.Vector3();
      const reta = (fim) => { M.reta.visible = true; trocarFita(M.reta, [retaNoMapa(LISBOA, fim)]); };
      const mover = (e) => {
        if (!puxando) return; e.stopPropagation();
        if (perto(e, TERRA_NOVA)) { reta(TERRA_NOVA); return; }
        raio.setFromCamera(new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2), cam);
        if (raio.ray.intersectPlane(plano, v)) reta({ y: v.y, lon: (-v.z / R) * 180 / Math.PI });
      };
      const chegar = () => {
        for (const [n, f] of [['pointerdown', desce], ['pointermove', mover], ['pointerup', sobe]]) area.removeEventListener(n, f, true);
        controles.enabled = true; reta(TERRA_NOVA); trocarFita(G.reta, [retaNoMapa(LISBOA, TERRA_NOVA)]); chamar('Terra Nova', false); tocar('select_001');
        const rumo = Math.round(rumoNoMapa(LISBOA, TERRA_NOVA, U.uM.value)); rotulos.filter((r) => !r.janela && r.txt === 'Lisboa').forEach((r) => { r.el.textContent = `Lisboa · rumo ${rumo}°`; }); ok(rumo);
      };
      const desce = (e) => {
        if (puxando) { e.stopPropagation(); if (perto(e, TERRA_NOVA)) chegar(); return; }
        if (perto(e, LISBOA)) { e.stopPropagation(); puxando = true; controles.enabled = false; chamar('Lisboa', false); chamar('Terra Nova', true); tocar('select_001'); }
      };
      const sobe = (e) => { if (puxando && perto(e, TERRA_NOVA)) chegar(); };   // soltou antes: a reta segue o dedo até o próximo toque
      for (const [n, f] of [['pointerdown', desce], ['pointermove', mover], ['pointerup', sobe]]) area.addEventListener(n, f, true);
    });
  },
  bussola: (n) => `<div class="controle bussola"><div class="mostrador" id="m-${n}"><span style="left:50%;top:16%">N</span><span style="left:85%;top:50%">L</span><span style="left:50%;top:85%">S</span><span style="left:15%;top:50%">O</span><i></i></div>
    <div><div class="linha-num"><input type="text" class="num" id="n-rumo-${n}" inputmode="numeric" autocomplete="off" value="0" aria-label="Rumo em graus"> graus</div>
    <button type="button" class="bt prim" id="b-rumo-${n}" style="margin-top:8px">Soltar o navio</button></div></div><p class="dica" id="d-rumo-${n}" role="status"></p>`,
  async zarpar(n) {
    const caixaN = $('n-rumo-' + n), disco = $('m-' + n), bt = $('b-rumo-' + n), dica = $('d-rumo-' + n), certo = Math.round(rumoNoMapa(LISBOA, TERRA_NOVA, U.uM.value));
    const agulha = (r) => { disco.querySelector('i').style.transform = `rotate(${r}deg)`; };
    let gira = false;
    const girar = (e) => { if (!gira) return; const r = disco.getBoundingClientRect(); const a = Math.round((Math.atan2(e.clientX - r.left - r.width / 2, r.top + r.height / 2 - e.clientY) * 180) / Math.PI + 360) % 360; caixaN.value = a; agulha(a); };
    disco.onpointerdown = (e) => { gira = !caixaN.disabled; disco.setPointerCapture(e.pointerId); girar(e); };
    disco.onpointermove = girar; disco.onpointerup = disco.onpointercancel = () => { gira = false; };
    caixaN.oninput = () => agulha(numero(caixaN) || 0);
    await new Promise((ok) => {
      const soltar = () => {
        const x = numero(caixaN);
        if (x === null || Math.abs(x - certo) > 0.6) { tocar('error_006'); dica.textContent = `A reta do mapa marca ${certo}°. A agulha ainda não está nesse rumo.`; return; }
        dica.textContent = ''; caixaN.disabled = bt.disabled = true; ok();
      };
      bt.onclick = soltar; caixaN.onkeydown = (e) => { if (e.key === 'Enter') soltar(); };
    });
    tocar('maximize_003');
    const rota = navegar(LISBOA, certo, TERRA_NOVA.lon), feito = { value: 0 }, pts = rota.map((p) => [p.lat, p.lon]);
    trocarFita(M.trilha, [pts]); trocarFita(G.trilha, [pts]);
    const navio = { lat: LISBOA.lat, lon: LISBOA.lon }; rotulo('Navio', navio, '#ffffff', { globo: true, abaixo: true });
    await animar(feito, 1, 5, (k) => {
      const i = Math.min(rota.length - 1, k * (rota.length - 1)), a = rota[Math.floor(i)], b = rota[Math.ceil(i)], f = i % 1;
      navio.lat = a.lat + (b.lat - a.lat) * f; navio.lon = a.lon + (b.lon - a.lon) * f;
      for (const t of [M.trilha, G.trilha]) t.geometry.setDrawRange(0, Math.floor((t.geometry.index.count / 6) * k) * 6);
    });
    if (n === 1) {
      for (const t of [M.falta, G.falta]) trocarFita(t, [[[navio.lat, TERRA_NOVA.lon], [TERRA_NOVA.lat, TERRA_NOVA.lon]]]);
    } else tirarRotulo('Navio');
  },
  // refaz a viagem com dois barcos: onde a carta dizia e onde o navio estava
  async seguir() {
    const rota = navegar(LISBOA, 281, TERRA_NOVA.lon, 120), noMar = { ...LISBOA }, naCarta = { ...LISBOA }, meio = { ...LISBOA }; let k = 0;
    tirarRotulo('Navio', 'Lisboa'); rotulo('Pelo mapa', naCarta, '#ffd23d', { globo: true, acima: true }); rotulo('De verdade', noMar, '#ffffff', { globo: true, abaixo: true });
    const perto = () => { const w = 46 - 27 * k, c = noMar.lon; return caixa(c - w * 0.42, c + w * 0.58, meio.lat - w * 0.3, meio.lat + w * 0.3)(); };
    const ponto = (i) => { const p = rota[i], f = (p.lon - LISBOA.lon) / (TERRA_NOVA.lon - LISBOA.lon); return [p.lat, LISBOA.lat + (TERRA_NOVA.lat - LISBOA.lat) * f, p.lon]; };
    const ler = (x) => {
      k = x; const n = Math.round(120 * k), [a, b, lon] = ponto(n), km = Math.round(((b - a) * 111.2) / 5) * 5, degraus = [];
      noMar.lat = a; naCarta.lat = b; noMar.lon = naCarta.lon = meio.lon = lon; meio.lat = (a + b) / 2;
      for (let i = 10; i <= n; i += 10) { const [p, q, l] = ponto(i); degraus.push([[p, l], [q, l]]); }
      if (n % 10) degraus.push([[a, lon], [b, lon]]);
      for (const o of [M, G]) { if (degraus.length) trocarFita(o.falta, degraus); else o.falta.visible = false; if (n) trocarFita(o.trilha, [rota.slice(0, n + 1).map((p) => [p.lat, p.lon])]); }
      leitura('viagem', `Distância entre os dois: ${km} km`, km < 60 ? 'certo' : km < 180 ? 'perto' : 'longe');
      olho.lat.value = meio.lat; olho.lon.value = lon + 3 * (1 - k); olho.d.value = 9 - 5 * k; irPara(perto, 0);
      return x >= 0.995;
    };
    ler(0.15); const el = await deslizar('viagem', ler); ler(1); el.value = 1;
  },
  // o quadrado de mar: na tira, igual ao do globo; esticada para os lados, vira a carta do capitão
  async quadrado() {
    const el = $('c-lados'); el.disabled = true;
    esconder('trilha', 'falta', 'reta'); limparRotulos(); verQuadrados(Q60);
    olhar(60.6, -15, 3.5); irPara(POSES.quadrado, 1.8);
    await animar(U.uS, 0, 1.8); el.disabled = false;
    for (const janela of [false, true]) rotulo('45°', Q60.rot, '#fff', { mapa: !janela, globo: janela, meio: true });
    rotulo('norte', { lat: 63.9, lon: Q60.pe[1] }, '#fff', { globo: innerWidth >= 900, meio: true });
  },
  async deitar() {
    const ler = (s) => { U.uS.value = s; const a = lerSeta(Q60); leitura('lados', `Seta: ${a}° a partir do norte`, nivelDe(a - 45, 2, 9)); return s >= 0.985; };
    ler(0); const el = await deslizar('lados', ler); ler(1); el.value = 1;
  },
  islandia() {
    M.islandia.visible = M.contorno.visible = G.islandia.visible = G.contorno.visible = true;
    olhar(62, -16.5, 4.6); irPara(POSES.islandia, 1.8);
  },
  async subir() {
    const c = Math.cos(g(ISLANDIA.lat));
    const ler = (m) => {
      U.uM.value = m; const q = (1 + m * (1 / c - 1)) * c, nivel = nivelDe(Math.abs(q - 1), 0.05, 0.2);
      leitura('subir', `Islândia ${q < 0.95 ? 'larga demais' : q > 1.05 ? 'alta demais' : 'igual à do globo'}. Seta: ${lerSeta(Q60)}°`, nivel);
      M.contorno.material.uniforms.uCor.value.set(CORES[nivel]); M.lados.material.uniforms.uCor.value.set(CORES[nivel]);
      const p = POSES.islandia(); if (!camTw) { cam.position.y += p.alvo[1] - controles.target.y; controles.target.y = p.alvo[1]; } return q;
    };
    ler(0);
    const el = await deslizar('subir', (m, soltou) => { const q = ler(m); return soltou && q >= 0.95 && q <= 1.05; });
    el.value = 1; await animar(U.uM, 1, 0.4, ler);
  },
  // o mesmo quadrado no Equador e no norte
  comparar() {
    esconder('islandia', 'contorno'); M.lados.material.uniforms.uCor.value.set(0xffffff); limparRotulos(); verQuadrados(Q60, Q0);
    for (const q of [Q60, Q0]) rotulo('45°', { lat: q.pe[0] + LADO, lon: q.pe[1] + (q === Q60 ? 5 : 4) }, '#fff', { meio: true });
    if (innerWidth >= 900) olhar(31, -15, 15); else olhar(39, -15, 16); irPara(POSES.quadrados, 1.8);
  },
  // ---------- etapa 3 ----------
  async tamanhos() {   // chega aqui de qualquer etapa: deixa o mapa de Mercator pronto
    elastico.visible = dentro.visible = false; veu(1); esconder('bordas', 'vaos', 'islandia', 'contorno', 'trilha', 'falta', 'reta', 'q60', 'q0', 'lados', 'arco', 'seta', 'contato');
    U.uA.value = U.uS.value = U.uM.value = 1; U.uC.value = U.uT.value = U.uE.value = U.uQ.value = 0;
    modoMapa(true); verGlobinho(true); limparRotulos();
    for (const o of [M, G]) o.africa.visible = o.groen.visible = o.beira.visible = true;
    olhar(38, -10, 19.5); irPara(POSES.tamanhos, 1.8);
  },
  // a mesma ilha anda no mapa (sem mudar o desenho) e no globo (sem mudar o tamanho)
  arrastarIlha() {
    const area = $('palco'), C = { lat: 75.5, lon: -42 }, cy = R * mercY(g(C.lat)), cz = -R * g(C.lon), alvo = { y: R * mercY(g(3)), z: -R * g(17) };
    const raio = new THREE.Raycaster(), plano = new THREE.Plane(new THREE.Vector3(1, 0, 0), -R), v = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
    const q = (eixo, a) => new THREE.Quaternion().setFromAxisAngle(eixo, a);
    const por = (dy, dz) => {
      for (const n of ['groen', 'beira']) {
        M[n].position.set(0, dy, dz);
        G[n].quaternion.copy(q(Y, -(cz + dz) / R)).multiply(q(Z, mercInv((cy + dy) / R))).multiply(q(Z, -g(C.lat))).multiply(q(Y, -g(C.lon)));
      }
    };
    const onde = (e) => { raio.setFromCamera(new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2), cam); return raio.ray.intersectPlane(plano, v) ? { y: v.y, z: v.z } : null; };
    return new Promise((ok) => {
      let pega = null, dy = 0, dz = 0;
      const desce = (e) => { const p = onde(e); if (!p || Math.hypot(p.y - cy - dy, p.z - cz - dz) > 5.5) return; e.stopPropagation(); pega = { y: p.y - dy, z: p.z - dz }; controles.enabled = false; tocar('select_001'); };
      const move = (e) => { if (!pega) return; e.stopPropagation(); const p = onde(e); if (!p) return; dy = Math.max(-cy - 8, Math.min(0, p.y - pega.y)); dz = p.z - pega.z; por(dy, dz); };
      const sobe = () => {
        if (!pega) return; pega = null; controles.enabled = true;
        if (Math.hypot(cy + dy - alvo.y, cz + dz - alvo.z) > 4.5) return;
        por(alvo.y - cy, alvo.z - cz); for (const [n, f] of L) removeEventListener(n, f, true); olhar(6, 17, 12); ok();
      };
      const L = [['pointerdown', (e) => { if (area.contains(e.target)) desce(e); }], ['pointermove', move], ['pointerup', sobe], ['pointercancel', sobe]];
      for (const [n, f] of L) addEventListener(n, f, true);
      por(0, 0);
    });
  },
  voltarIlha(perto) {   // a ilha volta para o lugar dela, e os dois quadrados aparecem como pista
    for (const n of ['groen', 'beira']) { M[n].position.set(0, 0, 0); G[n].quaternion.identity(); }
    verQuadrados(Q60, Q0); M.lados.material.uniforms.uCor.value.set(0xffffff);
    if (perto) olhar(0, 0, 13); else olhar(34, -10, 17);
    irPara(POSES.tamanhos, 1.4);
  },
  apertarInicio() { esconder('q60', 'q0', 'lados', 'arco', 'seta'); olhar(38, -10, 19.5); irPara(POSES.tamanhos, 1); },
  async apertar() {
    const la = adensar(dados.regioes.groenlandia, 2), af = adensar(dados.regioes.africa, 2);
    const ler = (e) => {
      U.uE.value = e; const f = (lat, lon) => [lon, alturaMapa(lat, 1, e)], p = (100 * areaPlana(la, f, 1)) / areaPlana(af, f, 1), certo = p >= 6.5 && p <= 8;
      leitura('apertar', `Groenlândia: ${Math.round(p)}% da África. ${certo ? 'Tamanho certo' : p > 8 ? 'Grande demais' : 'Pequena demais'}`, certo ? 'certo' : p > 25 || p < 4 ? 'longe' : 'perto'); return certo;
    };
    ler(0); const el = await deslizar('apertar', (e, soltou) => ler(e) && soltou); el.value = 1; await animar(U.uE, 1, 0.4, ler); irPara(POSES.tamanhos, 1.4);
  },
  // ---------- etapa 4 ----------
  prepararPapel() {
    for (const n of ['groen', 'beira']) { M[n].position.set(0, 0, 0); G[n].quaternion.identity(); }
    esconder('africa', 'groen', 'beira', 'q60', 'q0', 'lados', 'arco', 'seta'); limparRotulos(); verGlobinho(false); modoMapa(true);
    U.uA.value = U.uS.value = U.uM.value = 1; U.uQ.value = 0; animar(U.uE, 0, 1.4); irPara(() => ({ w: 41, h: 40, alvo: [R, 0, 0] }), 1.4);
  },
  async enrolarPapel() {
    await clique($('b-Enrolar')); tocar('maximize_003');
    for (let i = tweens.length - 1; i >= 0; i--) if (tweens[i].alvo === U.uE) tweens.splice(i, 1)[0].ok();
    // o mapa aberto e o cilindro aberto são o mesmo desenho: daqui em diante manda o papel
    Object.assign(U.uTipo, { value: 1 }); U.uD.value = U.uQ.value = 1; U.uA.value = U.uS.value = U.uM.value = U.uE.value = 0; U.uLN.value = g(85); U.uLS.value = -g(85);
    dentro.visible = true; modoMapa(false); irPara(POSES.cilindro, 3); trocarFita(M.contato, [paralelo(0)]);
    animar(U.uLN, g(72), 3); animar(U.uLS, -g(72), 3); await animar(U.uD, 0, 3); U.uJan.value = 1;
  },
  papeis: (id) => `<div class="controle papeis"><div class="grupo" role="group" aria-label="Papéis">${['Cilindro', 'Cone', 'Plano'].map((n, i) => `<button type="button" class="bt" data-p="${i + 1}" aria-pressed="false">${n}</button>`).join('')}</div>
    <p class="leitura" id="v-${id}" role="status"></p><div id="cone-${id}" hidden><label for="c-${id}">Onde o cone encosta</label><input type="range" id="c-${id}" min="25" max="75" step="1" value="30"></div>
    <button type="button" class="bt prim" id="b-${id}" disabled>Usar este papel</button><p class="dica" id="d-${id}" role="status"></p></div>`,
  async pedido(id) {   // id: artico ou europa
    const art = id === 'artico', faixa = art ? [66.5, 90] : [35, 70], nome = art ? 'o Ártico' : 'a Europa', bts = [...document.querySelectorAll('.papeis .grupo button')].filter((b) => b.closest('.cartao')?.querySelector('#v-' + id)), usar = $('b-' + id), dica = $('d-' + id), barra = $('c-' + id);
    let tipo = 0, ocupado = false, lat0 = 30;
    esconder('artico', 'europa'); M[id].visible = true; dentro.visible = true; modoMapa(false); if (U.uD.value > 0) { await animar(U.uD, 0, 1); }
    const ler = () => {
      const k = esticaAte(tipo, ...faixa, lat0), nivel = k <= 1.1 ? 'certo' : k <= 1.5 ? 'perto' : 'longe';
      leitura(id, k > 50 ? `Neste papel, ${nome} estica sem limite no polo` : `Neste papel, ${nome} estica até ${k.toFixed(2).replace('.', ',')} vezes`, nivel);
      M[id].material.uniforms.uCor.value.set(CORES[nivel]); return k;
    };
    const encostar = () => { U.uLat0.value = g(lat0); trocarFita(M.contato, [paralelo(tipo === 1 ? 0 : tipo === 2 ? lat0 : 88)]); };
    const trocar = async (t) => {
      if (ocupado || t === tipo) return; ocupado = true; tipo = t; dica.textContent = ''; tocar('select_001'); usar.disabled = true;
      bts.forEach((b) => b.setAttribute('aria-pressed', +b.dataset.p === t)); $('cone-' + id).hidden = t !== 2;
      irPara(POSES[['', 'cilindro', 'cone', 'plano'][t]], 1.6); await animar(U.uQ, 0, 0.7);
      U.uTipo.value = t; U.uD.value = 0; U.uLN.value = t === 1 ? g(72) : 2; U.uLS.value = t === 1 ? -g(72) : t === 2 ? g(5) : 0; encostar(); ler(); U.uJan.value = t === 1 ? 1 : 0; veu(t === 1 ? 1 : 0.8);
      await animar(U.uQ, 1, 1.1); ocupado = false; usar.disabled = false;
    };
    bts.forEach((b) => { b.onclick = () => trocar(+b.dataset.p); });
    barra.oninput = () => { lat0 = +barra.value; dica.textContent = ''; encostar(); ler(); };
    await new Promise((ok) => { usar.onclick = () => {
      const k = ler(); if (ocupado) return;
      if (tipo === (art ? 3 : 2) && k <= 1.1) { ok(); return; }
      tocar('error_006');
      dica.textContent = tipo === 1 ? `O cilindro encosta no Equador, longe do pedido. Procure um papel que encoste mais perto.`
        : art ? 'O cone encosta em volta do polo, mas não nele. Procure o papel que toca o polo.'
          : tipo === 3 ? 'O plano toca o polo, e a Europa fica a certa distância dali. Dá para esticar menos.' : 'O papel é bom. Agora mude onde ele encosta, até a leitura ficar verde.';
    }; });
    dica.textContent = ''; usar.disabled = barra.disabled = true; bts.forEach((b) => { b.disabled = true; });
    veu(1); if (!art) await animar(U.uD, 1, 1.6); dentro.visible = false; modoMapa(true); irPara(POSES[id], 1.6);
  },
  // ---------- etapa 5 (EM) ----------
  async globoCarimbo() {
    esconder('artico', 'europa', 'contato'); limparRotulos(); veu(1); dentro.visible = false; modoMapa(false); verGlobinho(false);
    U.uA.value = U.uS.value = U.uM.value = U.uE.value = 0; U.uLN.value = 2; U.uLS.value = -2; U.uJan.value = 0; irPara(POSES.carimbo, 1.8); await animar(U.uQ, 0, 1.6);
    for (const la of CARIMBOS) rotulo(la ? `${la}° N` : 'Equador', { lat: la, lon: OESTE }, '#ff6b5a');
    rotulos.forEach((r) => r.el.classList.add('chama'));
  },
  carimbar() {
    const area = $('palco'), faltam = new Set(CARIMBOS), feitos = [];
    return new Promise((ok) => {
      const desce = (e) => {
        const la = [...faltam].map((l) => [l, naTela({ lat: l, lon: OESTE })]).map(([l, [x, y]]) => [l, Math.hypot(e.clientX - x, e.clientY - y)]).sort((a, b) => a[1] - b[1])[0];
        if (la[1] > (CELULAR ? 44 : 34)) return;
        e.stopPropagation(); faltam.delete(la[0]); feitos.push(la[0]); tocar('open_002'); tirarRotulo(la[0] ? `${la[0]}° N` : 'Equador');
        for (const o of [M, G]) { o['c' + la[0]].visible = true; trocarFita(o.roda, feitos.map((l) => circulo(l))); }
        if (!faltam.size) { area.removeEventListener('pointerdown', desce, true); ok(); }
      };
      area.addEventListener('pointerdown', desce, true);
    });
  },
  lerCarimbos() {   // área de cada carimbo no desenho, comparada com a do Equador
    limparRotulos(); const h = 0.05, area = (la) => { const p = (a, o) => pontoMapa({ lat: a, lon: o }), c = Math.cos(g(la)); return (Math.abs(p(la + h, OESTE).y - p(la - h, OESTE).y) * Math.abs(p(la, OESTE + h).z - p(la, OESTE - h).z)) / c; }, a0 = area(0);
    for (const la of CARIMBOS) rotulo(`área ${(Math.round((area(la) / a0) * 10) / 10).toString().replace('.', ',')}`, { lat: la, lon: OESTE }, '#fff', { meio: true, pos: () => pontoMapa({ lat: la, lon: OESTE + 10 / Math.cos(g(la)) }) });
  },
  mapasAB: () => `<div class="controle papeis"><div class="grupo" role="group" aria-label="Mapas">${['A', 'B'].map((n) => `<button type="button" class="bt" id="b-mapa-${n}" aria-pressed="false">Mapa ${n}</button>`).join('')}</div></div>`,
  async verAB() {
    verGlobinho(true); olhar(32, OESTE, 15, 0.01); const visto = new Set(); let ocupado = false;
    await new Promise((ok) => { for (const n of ['A', 'B']) $('b-mapa-' + n).onclick = async () => {
      if (ocupado) return; ocupado = true; tocar('select_001'); for (const k of ['A', 'B']) $('b-mapa-' + k).setAttribute('aria-pressed', k === n);
      limparRotulos(); modoMapa(true); const e = n === 'B' ? 1 : 0;
      if (U.uA.value < 1) { irPara(() => ({ ...POSES.carimbos(), h: 13, alvo: [R, 5, R * g(12)] }), 1.8); await Promise.all([animar(U.uA, 1, 1.8), animar(U.uS, 1, 1.8), animar(U.uM, 1, 1.8), animar(U.uE, e, 1.8)]); } else await animar(U.uE, e, 1.4);
      irPara(POSES.carimbos, 0.8); cenaAluno.lerCarimbos(); ocupado = false; visto.add(n); if (visto.size === 2) ok();
    }; });
  },
  async mapaC() {
    for (const o of [M, G]) for (const la of CARIMBOS) o['c' + la].visible = false; esconder('roda'); limparRotulos();
    await Promise.all([animar(U.uM, 0, 0.9), animar(U.uE, 0, 0.9)]); U.uTipo.value = 4; irPara(POSES.azimutal, 1.8); await animar(U.uQ, 1, 1.8);
    for (const c of CIDADES) rotulo(c.nome, c, c.lat === 90 ? '#ffd23d' : '#7ee2a0', { globo: true });
    olhar(50, 0, 19.5);
  },
  medida: '<div class="controle"><p class="leitura" id="v-medida" role="status">Toque em um ponto e depois em outro.</p></div>',
  medirDistancias() {
    const area = $('palco'), km = (n) => (Math.round(n / 100) * 100).toLocaleString('pt-BR'); let um = null, doPolo = false, entre = false;
    const vetor = (c) => new THREE.Vector3(...molde(g(c.lat), g(c.lon), 0));
    return new Promise((ok) => {
      const desce = (e) => {
        const [c, d] = CIDADES.map((p) => { const [x, y] = naTela(p); return [p, Math.hypot(e.clientX - x, e.clientY - y)]; }).sort((a, b) => a[1] - b[1])[0];
        if (d > (CELULAR ? 40 : 30)) return; e.stopPropagation(); tocar('select_001');
        if (!um || um === c) { um = c; rotulos.forEach((r) => r.el.classList.toggle('chama', !r.janela && r.txt === c.nome)); return; }
        const a = um; um = null; rotulos.forEach((r) => r.el.classList.remove('chama'));
        const p = pontoMapa(a), q = pontoMapa(c), va = vetor(a), vc = vetor(c), noMapa = p.distanceTo(q) * KM, ang = va.angleTo(vc), noGlobo = ang * R * KM, reta = [], arco = [];
        for (let i = 0; i <= 240; i++) {
          const v = p.clone().lerp(q, i / 240); reta.push([90 - (Math.hypot(v.y, v.z) / R) * 180 / Math.PI, (Math.atan2(-v.z, -v.y) * 180) / Math.PI]);
          arco.push(daEsfera(va.clone().multiplyScalar(Math.sin((1 - i / 240) * ang)).add(vc.clone().multiplyScalar(Math.sin((i / 240) * ang)))));
        }
        trocarFita(M.reta, semSalto(reta)); trocarFita(G.reta, semSalto(arco)); const [mla, mlo] = daEsfera(va.clone().add(vc)); olhar(mla, mlo, 19.5, 1);
        const igual = Math.abs(noMapa / noGlobo - 1) < 0.01; leitura('medida', `${a.nome} a ${c.nome}. No mapa: ${km(noMapa)} km. No globo: ${km(noGlobo)} km.`, igual ? 'certo' : 'longe');
        if (a.lat === 90 || c.lat === 90) doPolo = true; else entre = true;
        if (doPolo && entre) { area.removeEventListener('pointerdown', desce, true); ok(); }
      };
      area.addEventListener('pointerdown', desce, true);
    });
  },
  async mapaD() {
    await clique($('b-Abrir')); tocar('maximize_003'); esconder('reta'); limparRotulos(); olhar(32, OESTE, 15); irPara(POSES.robinson, 1.6);
    await animar(U.uQ, 0, 1); U.uTipo.value = 5; await animar(U.uQ, 1, 1.2);
    for (const o of [M, G]) { for (const la of CARIMBOS) o['c' + la].visible = true; trocarFita(o.roda, CARIMBOS.map((l) => circulo(l))); }
    irPara(POSES.robinsonPerto, 1.8); cenaAluno.lerCarimbos();
  },
  fim() { limparRotulos(); modoMapa(!!(U.uA.value || U.uD.value || U.uTipo.value > 3)); },
};
function lerSeta(q) { const a = angulo(q); rotulos.filter((r) => !r.janela && r.txt === '45°').forEach((r) => { r.el.textContent = `${a}°`; }); return a; }
// ---------- o globo que fica dentro do papel enrolado (etapa 4) ----------
const dentro = new THREE.Group(); dentro.visible = false; cena.add(dentro);
{ const por = (Tipo, geom, frag, extra, bias, ordem) => { const m = new Tipo(geom, material(UG, VERT, frag, extra, ordem > -1 ? { transparent: true, depthWrite: false } : {})); m.material.uniforms.uBias.value = bias; m.frustumCulled = false; m.renderOrder = ordem; dentro.add(m); };
  por(THREE.Mesh, GEO.terra, FRAG_TERRA, { uMapa: { value: tex }, uVeu: { value: 1 } }, 0, -2);
  por(THREE.LineSegments, GEO.costa, FRAG_COR, { uCor: { value: new THREE.Color(0xf4efe2) }, uOpac: { value: 0.6 } }, 0.02, -1); }
function veu(v) { M.terra.material.transparent = v < 1; M.terra.material.uniforms.uVeu.value = v; }
const CIDADES = [{ nome: 'Polo Norte', lat: 90, lon: 0 }, { nome: 'Brasília', lat: -15.8, lon: -47.9 }, { nome: 'Moscou', lat: 55.75, lon: 37.6 }, { nome: 'Sydney', lat: -33.9, lon: 151.2 }];
const daEsfera = (v) => [(Math.asin(Math.max(-1, Math.min(1, v.y / v.length()))) * 180) / Math.PI, (Math.atan2(-v.z, v.x) * 180) / Math.PI];
const semSalto = (pts) => { const l = [[pts[0]]]; for (let i = 1; i < pts.length; i++) { if (Math.abs(pts[i][1] - pts[i - 1][1]) > 180) l.push([]); l.at(-1).push(pts[i]); } return l.filter((x) => x.length > 1); };

function retaNoMapa(A, B) {   // B em graus, ou { y, lon } para um ponto qualquer do papel
  const m = U.uM.value, y0 = alturaMapa(g(A.lat), m), y1 = B.y ?? alturaMapa(g(B.lat), m), n = 60, out = [];
  for (let i = 0; i <= n; i++) {
    const y = y0 + ((y1 - y0) * i) / n; let a = -1.48, b = 1.48;   // a altura só cresce com a latitude: acha por bisseção
    for (let j = 0; j < 40; j++) { const c = (a + b) / 2; if (alturaMapa(c, m) < y) a = c; else b = c; }
    out.push([(a * 180) / Math.PI, A.lon + ((B.lon - A.lon) * i) / n]);
  }
  return out;
}

const de = Math.max(1, Math.min(EM ? 5 : 4, +url.get('parte') || 1));   // ?parte=3 abre direto na terceira etapa
window.lab = { cena: cenaAluno, U, M, G, naTela, LISBOA, TERRA_NOVA, CIDADES, R };
etapas({ EM, tocar, avisar, cena: cenaAluno, de });
window.pronto = true;
