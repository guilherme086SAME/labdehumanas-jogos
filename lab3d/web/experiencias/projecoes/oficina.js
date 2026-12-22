// Projete o globo, segunda versão: a cena. O globo é cortado em tiras, achatado, esticado e vira mapa pelas contas de molde.js.
// Duas vistas no mesmo desenho: a grande (globo, tiras ou mapa) e a janela "No globo", para comparar.
import * as THREE from 'three';
import { painelMovel, AJUDA_GIRAR } from '../../componentes/painel.js';
import { criarPalco, CELULAR } from '../../componentes/visualizador.js';
import { GLSL, R, g, molde, centro, alturaMapa, rumoNoMapa, navegar } from './molde.js';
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
const valores = () => ({ uA: { value: 0 }, uS: { value: 0 }, uM: { value: 0 }, uC: { value: 0 }, uT: { value: 0 } });
const U = valores(), UG = valores();   // UG fica sempre em zero: é o globo da janela
const forma = () => ({ a: U.uA.value, s: U.uS.value, m: U.uM.value, c: U.uC.value });
const RES = { value: new THREE.Vector2(1, 1) };

const VERT = `${GLSL}
attribute vec2 aLL, aC; uniform float uBias; varying vec2 vLL; varying vec3 vP;
void main() { vLL = aLL; vec3 p = molde(aLL, aC); vP = p; vec4 mv = modelViewMatrix * vec4(p, 1.0); mv.z += uBias; gl_Position = projectionMatrix * mv; }`;
const FRAG_TERRA = `${GLSL}
uniform sampler2D uMapa; varying vec2 vLL; varying vec3 vP;
void main() {
  if (cortado(vLL.x)) discard;
  vec3 c = texture2D(uMapa, vec2((vLL.y + PI_) / (2.0 * PI_), (vLL.x + PI_ / 2.0) / PI_)).rgb;
  vec3 v = normalize(cameraPosition - vP), n = normalize(cross(dFdx(vP), dFdy(vP)));
  if (dot(n, v) < 0.0) n = -n;
  float dif = max(dot(n, normalize(vec3(0.62, 0.55, 0.45))), 0.0);
  vec3 cor = c * mix(0.42 + 0.85 * dif, 1.02, smoothstep(0.3, 1.0, uA));
  if (!gl_FrontFacing) cor = vec3(0.62, 0.57, 0.47) * (0.45 + 0.55 * dif);   // o avesso das tiras é papel
  gl_FragColor = vec4(cor, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
const FRAG_COR = `${GLSL}
uniform vec3 uCor; uniform float uOpac; varying vec2 vLL;
void main() { if (cortado(vLL.x)) discard; gl_FragColor = vec4(uCor, uOpac);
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
function geoArea(anel) {
  const pts = anel.map(([la, lo]) => new THREE.Vector2(lo, la)), aLL = [], aC = [];
  for (const tri of THREE.ShapeUtils.triangulateShape(pts, [])) {
    const c = tira((pts[tri[0]].x + pts[tri[1]].x + pts[tri[2]].x) / 3);
    for (const i of tri) { aLL.push(g(pts[i].y), g(pts[i].x)); aC.push(...c); }
  }
  return geo({ aLL, aC });
}
const pares = (l) => { const p = []; for (let i = 0; i < l.length; i += 2) p.push([l[i + 1] / 100, l[i] / 100]); return p; };
const paralelo = (lat, de = -180, ate = 180) => [[lat, de], [lat, ate]];
const meridianos = [];
for (let lon = -180; lon <= 180; lon += 15) { if (lon > -180) meridianos.push([[-90, lon - 1e-4], [90, lon - 1e-4]]); if (lon < 180) meridianos.push([[-90, lon + 1e-4], [90, lon + 1e-4]]); }
const ANEL_ISLANDIA = pares(dados.costa.find((l) => { const lo = l.filter((_, i) => i % 2 === 0), la = l.filter((_, i) => i % 2); return lo.length > 50 && Math.min(...lo) > -2500 && Math.max(...lo) < -1300 && Math.min(...la) > 6300 && Math.max(...la) < 6700; }));
const GEO = {
  terra: geoTerra(), grade: geoLinhas([...meridianos, ...[-75, -60, -45, -30, -15, 0, 15, 30, 45, 60, 75].map((l) => paralelo(l))]), costa: geoLinhas(dados.costa.map(pares)),
  bordas: geoFita(meridianos.filter((m) => Math.abs(Math.round(m[0][1])) % 30 === 0)), islandia: geoArea(ANEL_ISLANDIA), contorno: geoFita([ANEL_ISLANDIA]),
  equador: geoFita([paralelo(0)]), p60: geoFita([paralelo(60)]),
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
  por('terra', THREE.Mesh, GEO.terra, VERT, FRAG_TERRA, { uMapa: { value: tex } }, 0, 0);
  por('costa', THREE.LineSegments, GEO.costa, VERT, FRAG_COR, cor(0xf4efe2, 0.6), 0.03, 2);
  por('grade', THREE.LineSegments, GEO.grade, VERT, FRAG_COR, cor(0xdfe9ff, 0.4), 0.03, 2);
  por('islandia', THREE.Mesh, GEO.islandia, VERT, FRAG_COR, cor(0xff8ad0, 0.45), 0.03, 3).visible = false;
  fita('contorno', GEO.contorno, 0xffb3e2, 2, 4);
  fita('bordas', GEO.bordas, 0xfff3d6, 1.6, 4);
  fita('equador', GEO.equador, 0xffd23d, 4, 5);
  fita('p60', GEO.p60, 0xff4a3d, 4, 5);
  fita('p60real', GEO.p60, 0xff4a3d, 5, 6);
  fita('reta', GEO.p60, 0xffd23d, 3.5, 6);
  fita('trilha', GEO.p60, 0xffffff, 4, 7);
  fita('falta', GEO.p60, 0xff4a3d, 4, 7);
  return o;
}
const M = montar(cena, U), G = montar(cenaG, UG);
G.islandia.visible = G.contorno.visible = true;
const trocarFita = (m, lista) => { if (m.userData.propria) m.geometry.dispose(); m.geometry = geoFita(lista); m.userData.propria = true; m.visible = true; };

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
  if (w >= 900) areaLivre = { x0: gl ? 324 : 0, x1: w - ($('painel').classList.contains('solto') ? 0 : larguraJanela()), y0: 76, y1: h - 8 };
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
  const m = U.uM.value, y0 = alturaMapa(g(la0), m), y1 = alturaMapa(g(la1), m);
  return { w: R * g(lo1 - lo0), h: y1 - y0, alvo: [R, (y0 + y1) / 2, -R * g((lo0 + lo1) / 2)] };
};
const POSES = {
  globo: () => ({ w: 14.4, h: 14.4, r: 2.5, alvo: [0, 0, 0], lat: 20, lon: -35 }),
  cortado: () => ({ w: 19, h: 19, r: 2, alvo: [0, 0, 0], lat: 38, lon: -35 }),
  mundo: () => { const y = U.uM.value > 0.5 ? alturaMapa(g(85), 1) : R * Math.PI / 2; return { w: 41, h: 2 * y + 0.8, alvo: [R, 0, 0] }; },
  atlantico: caixa(-64, 0, 30, 70), islandia: caixa(-29, -9, 61, 69),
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
function rotulo(txt, p, cor, { mapa = true, globo = false, abaixo = false } = {}) {
  for (const janela of [false, true]) if (janela ? globo : mapa) {
    const el = document.createElement('div'); el.className = 'rotulo lugar'; el.textContent = txt; el.style.setProperty('--c', cor); $('rotulos').appendChild(el);
    rotulos.push({ el, p, janela, abaixo, txt });
  }
}
const limparRotulos = () => { rotulos.forEach((r) => r.el.remove()); rotulos.length = 0; };
const chamar = (txt, sim) => rotulos.forEach((r) => { if (!r.janela && r.txt === txt) r.el.classList.toggle('chama', sim); });
const pontoMapa = (p) => new THREE.Vector3(...molde(g(p.lat), g(p.lon), g(centro(p.lon, 30)), forma()));
function naTela(p) { const v = pontoMapa(p).project(cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }
function posicionarRotulos() {
  const jr = $('globinho').getBoundingClientRect();
  for (const r of rotulos) {
    let x, y, ve = true;
    if (r.janela) {
      const p = new THREE.Vector3(...molde(g(r.p.lat), g(r.p.lon), 0)); ve = p.clone().normalize().dot(camG.position.clone().sub(p).normalize()) > 0.05 && !$('globinho').hidden;
      p.project(camG); x = jr.left + (p.x + 1) / 2 * jr.width; y = jr.top + (1 - p.y) / 2 * jr.height; ve &&= Math.abs(p.x) < 0.97 && Math.abs(p.y) < 0.97;
    } else { [x, y] = naTela(r.p); ve = x > 0 && x < innerWidth && y > 0 && y < innerHeight; }
    const w = r.el.offsetWidth, lim = r.janela ? jr.right - 4 : innerWidth - larguraJanela() - 4, esq = x + 14 + w > lim;   // sem espaço à direita, o nome vai para a esquerda do ponto
    r.el.style.setProperty('--py', r.abaixo ? '-40%' : '50%'); r.el.style.setProperty('--px', esq ? `${w + 14}px` : '-14px');
    r.el.style.transform = `translate(${esq ? x - 14 - w : x + 14}px, ${y}px) translateY(${r.abaixo ? 40 : -50}%)`; r.el.style.opacity = ve ? 1 : 0;
  }
}

// ---------- laço: a vista grande e, por cima, a janela ----------
const relogio = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const dt = Math.min(relogio.getDelta(), 0.25);
  if (document.hidden) return;
  for (const t of [...tweens]) { t.t += dt; const k = Math.min(1, t.t / t.dur); t.alvo.value = t.de + (t.para - t.de) * suave(k); t.ao?.(t.alvo.value); if (k >= 1) { tweens.splice(tweens.indexOf(t), 1); t.ok(); } }
  if (camTw) { camTw.t += dt; passoCamera(camTw.dur ? Math.min(1, camTw.t / camTw.dur) : 1); }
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
function verGlobinho(sim) { $('globinho').hidden = !sim; }
async function deslizar(id, fim) {   // resolve quando fim(valor, soltou) aceita
  const el = $('c-' + id);
  await new Promise((ok) => { for (const [ev, soltou] of [['input', false], ['change', true]]) el.addEventListener(ev, () => { if (!el.disabled && fim(+el.value, soltou)) { el.disabled = true; ok(); } }); });
  return el;
}
const cenaAluno = {
  botao: (t) => `<button type="button" class="bt prim" id="b-${t}">${t}</button>`,
  controle: (id, nome, leitura) => `<div class="controle"><label for="c-${id}">${nome}${leitura ? ': <b id="v-' + id + '"></b>' : ''}</label><input type="range" id="c-${id}" min="0" max="${id === 'subir' ? 1.35 : 1}" step="0.005" value="0"></div>`,
  globo() { modoMapa(false); verGlobinho(false); limparRotulos(); irPara(POSES.globo, 0); },
  async cortar() {
    await clique($('b-Cortar')); tocar('open_002'); M.bordas.visible = true; irPara(POSES.cortado, 2);
    await animar(U.uC, 1.5, 2);
  },
  async achatar() {
    await clique($('b-Achatar')); tocar('maximize_003'); irPara(POSES.mundo, 3.6); animar(U.uC, 0, 2.4);
    await animar(U.uA, 1, 3.6); modoMapa(true);
  },
  async tiras(n) {
    const v = n === 24 ? 1 : 0; if (U.uT.value === v) return;
    trocarFita(M.bordas, meridianos.filter((m) => n === 24 || Math.abs(Math.round(m[0][1])) % 30 === 0));
    await animar(U.uT, v, 1.4);
  },
  async esticar() {
    const el = await deslizar('esticar', (x) => { U.uS.value = x; return x >= 0.985; });
    U.uS.value = 1; el.value = 1; M.bordas.visible = false;
  },
  linhas(sim) { M.equador.visible = M.p60.visible = sim; M.p60real.visible = false; },
  conta: () => `<div class="controle"><label for="c-conta">Arraste até a linha vermelha cobrir o mapa, ou digite.</label><input type="range" id="c-conta" min="1" max="3" step="0.1" value="1">
    <div class="linha-num"><input type="text" class="num" id="n-conta" inputmode="decimal" autocomplete="off" aria-label="Quantas vezes"> vezes <button type="button" class="bt prim" id="b-conta">Conferir</button></div><p class="dica" id="d-conta" role="status"></p></div>`,
  async conferirConta({ certo, contar, errado }) {
    const el = $('c-conta'), n = $('n-conta'), mostrar = (x) => trocarFita(M.p60real, [paralelo(60, -90 * Math.min(2, x), 90 * Math.min(2, x))]);
    M.p60.visible = false; mostrar(1);   // no tamanho que tem no globo: metade do Equador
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
    U.uA.value = U.uS.value = 1; U.uC.value = U.uT.value = U.uM.value = 0; M.bordas.visible = false;
    modoMapa(true); verGlobinho(true); limparRotulos();
    rotulo('Lisboa', LISBOA, '#ffd23d', { globo: true }); rotulo('Terra Nova', TERRA_NOVA, '#7ee2a0', { globo: true });
    olhar(47, -31, 12.5, 0.01); irPara(POSES.atlantico, 2);
  },
  atlantico() {
    M.islandia.visible = M.contorno.visible = M.trilha.visible = M.falta.visible = M.reta.visible = G.trilha.visible = G.falta.visible = false;
    limparRotulos(); rotulo('Lisboa', LISBOA, '#ffd23d', { globo: true }); rotulo('Terra Nova', TERRA_NOVA, '#7ee2a0', { globo: true });
    olhar(47, -31, 12.5); irPara(POSES.atlantico, 1.6);
  },
  mundo() { limparRotulos(); irPara(POSES.mundo, 1.6); },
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
        controles.enabled = true; reta(TERRA_NOVA); chamar('Terra Nova', false); tocar('select_001');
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
    if (n === 1) for (const t of [M.falta, G.falta]) trocarFita(t, [[[navio.lat, TERRA_NOVA.lon], [TERRA_NOVA.lat, TERRA_NOVA.lon]]]);
    else { rotulos.filter((r) => r.txt === 'Navio').forEach((r) => r.el.remove()); for (let i = rotulos.length - 1; i >= 0; i--) if (rotulos[i].txt === 'Navio') rotulos.splice(i, 1); }
  },
  islandia() {
    for (const o of [M, G]) o.trilha.visible = o.falta.visible = o.reta.visible = false;
    M.islandia.visible = M.contorno.visible = true; limparRotulos();
    olhar(ISLANDIA.lat, ISLANDIA.lon, 3.1); irPara(POSES.islandia, 1.8);
  },
  async subir() {
    const cos = Math.cos(g(ISLANDIA.lat)), v = $('v-subir');
    const ler = (m) => { U.uM.value = m; const q = (1 + m * (1 / cos - 1)) * cos; v.textContent = q < 0.95 ? 'ainda larga demais' : q > 1.05 ? 'agora alta demais' : 'mesma forma do globo'; const p = POSES.islandia(); if (!camTw) { cam.position.y += p.alvo[1] - controles.target.y; controles.target.y = p.alvo[1]; } return q; };
    ler(0);
    const el = await deslizar('subir', (m, soltou) => { const q = ler(m); return soltou && q >= 0.95 && q <= 1.05; });
    el.value = 1; await animar(U.uM, 1, 0.4, ler);
  },
};
function retaNoMapa(A, B) {   // B em graus, ou { y, lon } para um ponto qualquer do papel
  const m = U.uM.value, y0 = alturaMapa(g(A.lat), m), y1 = B.y ?? alturaMapa(g(B.lat), m), n = 60, out = [];
  for (let i = 0; i <= n; i++) {
    const y = y0 + ((y1 - y0) * i) / n; let a = -1.48, b = 1.48;   // a altura só cresce com a latitude: acha por bisseção
    for (let j = 0; j < 40; j++) { const c = (a + b) / 2; if (alturaMapa(c, m) < y) a = c; else b = c; }
    out.push([(a * 180) / Math.PI, A.lon + ((B.lon - A.lon) * i) / n]);
  }
  return out;
}

const de = Math.max(1, Math.min(2, +url.get('parte') || 1));   // ?parte=2 abre direto na segunda etapa
window.lab = { cena: cenaAluno, U, M, G, naTela, LISBOA, TERRA_NOVA };
etapas({ EM, tocar, avisar, cena: cenaAluno, de });
window.pronto = true;
