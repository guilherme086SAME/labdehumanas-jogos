// O Sol no céu (P-6.6-W2 e E8). Primeira cena: o aluno está parado na orla do Guaíba, ao sul da Usina do Gasômetro, e
// acompanha o Sol do nascer, atrás do Centro, ao pôr, no lago. A vista gira no lugar, como quem vira a cabeça.
// "Ver de cima" mostra o caminho do Sol por fora, com os pontos cardeais. As perguntas ficam em etapas.js; o mascote, em hu.js.
// Design: notas/design/3d-sol-no-ceu-v2.md. Modelo: blender/scripts/sol_gasometro.py.
// Unidades: metros. Leste = +X, Norte = -Z; origem no pé da chaminé. A direção do Sol é a real; só o tamanho está fora de escala.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { criarPalco, CELULAR } from '../../componentes/visualizador.js';
import { painelMovel } from '../../componentes/painel.js';
import { enquadrar } from '../../componentes/enquadrar.js';
import { etapas } from './etapas.js';
import { criarHu } from './hu.js';
import { criarTerra } from './terra.js';

const params = new URLSearchParams(location.search);
if (params.has('cena')) {
  window.__erros = '';
  addEventListener('error', (e) => { window.__erros += e.message + ' | '; });
  addEventListener('unhandledrejection', (e) => { window.__erros += String(e.reason) + ' | '; });
}
const EM = (params.get('etapa') || 'sol').endsWith('-m');
const $ = (id) => document.getElementById(id);
const rad = THREE.MathUtils.degToRad, grau = THREE.MathUtils.radToDeg;
const { lerp, clamp, smoothstep } = THREE.MathUtils;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- o Sol: posição pela hora solar, pela latitude e pela declinação do Sol no dia (sem refração) ----------
const MESES = {
  marco: { nome: 'março', dec: 0, cor: 0xffd23f },
  junho: { nome: 'junho', dec: rad(23.44), cor: 0x5fb4ff },
  dezembro: { nome: 'dezembro', dec: rad(-23.44), cor: 0xb98cff },
};
const POA = rad(-30.03), MANAUS = rad(-3.1), H0 = 4.5, H1 = 19.5;
let mesAtual = 'marco', LAT = POA, DEC = 0;
function direcao(t, v = V(0, 0, 0), dec = DEC, lat = LAT) {
  const H = rad(15 * (t - 12));
  return v.set(-Math.cos(dec) * Math.sin(H), Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(H),
    -(Math.cos(lat) * Math.sin(dec) - Math.sin(lat) * Math.cos(dec) * Math.cos(H)));
}
const meioDia = (dec = DEC, lat = LAT) => grau(Math.acos(-Math.tan(lat) * Math.tan(dec))) / 15;   // horas entre o nascer e o meio-dia

// ---------- palco ----------
const palco = criarPalco($('palco'), { fundo: 0x6f8db0, lente: 38, camera: [0, 10, 0] });
const { cena, cam, controles, sol, renderer, aoQuadro } = palco;
cam.near = 1; cam.far = 90000; cam.updateProjectionMatrix();
cena.background = null;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;   // a cena só se mexe quando o Sol anda
const hemi = cena.children.find((o) => o.isHemisphereLight);
const LAGO = -2.2;
sol.shadow.mapSize.set(CELULAR ? 2048 : 4096, CELULAR ? 2048 : 4096);
Object.assign(sol.shadow.camera, { left: -260, right: 260, top: 230, bottom: -230, near: 10, far: 1700 });
sol.shadow.camera.updateProjectionMatrix();
sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.4;
const CENTRO_SOMBRA = V(-20, 0, 60);
sol.target.position.copy(CENTRO_SOMBRA);
cena.add(sol.target);
controles.enabled = false; controles.enableDamping = false; controles.enablePan = false;   // na orla a câmera não sai do lugar: só gira
const quadro = enquadrar(palco);
const OLHO = V(-100, 6.5, 122);   // o ponto da orla de onde se vê tudo

// ---------- céu, com as cores da hora ----------
const cor = (h) => new THREE.Color(h);
//          altura  zênite    horizonte  luz do Sol  força  ambiente  força  luzes acesas
const HORAS = [
  [-18, 0x0a1230, 0x1a2648, 0xff7a3a, 0.0, 0x5a72b8, 0.75, 1],
  [-8, 0x1c2656, 0x7a5a86, 0xff7a3a, 0.0, 0x7f86c4, 1.15, 1],
  [-2, 0x3a4a86, 0xe8805a, 0xff7a3a, 0.0, 0xb09ac0, 1.45, 0.85],
  [2, 0x52689e, 0xf7a463, 0xff8a42, 1.3, 0xc4a8b0, 1.4, 0.35],
  [9, 0x5f8cc4, 0xf8cf98, 0xffb566, 2.6, 0xc9bfc4, 1.1, 0],
  [24, 0x4d8fd6, 0xcfe4f2, 0xffe2b4, 3.3, 0xd3e2f4, 1.2, 0],
  [60, 0x3f86d2, 0xc2ddf2, 0xfff4e0, 3.6, 0xd8e8fb, 1.25, 0],
].map((l) => l.map((v, i) => ([1, 2, 3, 5].includes(i) ? cor(v) : v)));
const clima = { zen: cor(0), hor: cor(0), luz: cor(0), amb: cor(0), forca: 0, fAmb: 0, noite: 0 };
function climaEm(alt) {
  let i = 0; while (i < HORAS.length - 2 && alt > HORAS[i + 1][0]) i++;
  const a = HORAS[i], b = HORAS[i + 1], k = clamp((alt - a[0]) / (b[0] - a[0]), 0, 1);
  clima.zen.lerpColors(a[1], b[1], k); clima.hor.lerpColors(a[2], b[2], k); clima.luz.lerpColors(a[3], b[3], k);
  clima.forca = lerp(a[4], b[4], k); clima.amb.lerpColors(a[5], b[5], k); clima.fAmb = lerp(a[6], b[6], k); clima.noite = lerp(a[7], b[7], k);
}
const U = {   // valem para o céu e para a água, que reflete o mesmo céu
  uZen: { value: clima.zen }, uHor: { value: clima.hor }, uLuz: { value: clima.luz }, uSol: { value: V(0, 1, 0) }, uPosSol: { value: V(0, 0, 0) },
  uAlt: { value: 0 }, uNoite: { value: 0 }, uT: { value: 0 },
};
const RUIDO = `
  float ale(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float ru(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*f*(f*(f*6.0-15.0)+10.0);
    return mix(mix(ale(i), ale(i+vec2(1,0)), f.x), mix(ale(i+vec2(0,1)), ale(i+vec2(1,1)), f.x), f.y); }
  float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * ru(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3; a *= 0.5; } return s; }`;
const CEU = `
  uniform vec3 uZen, uHor, uLuz, uSol; uniform float uAlt, uNoite, uT;` + RUIDO + `
  vec3 corCeu(vec3 d, float nuvens){
    float y = max(d.y, 0.0);
    vec3 c = mix(uHor, uZen, pow(smoothstep(0.0, 0.75, y), 0.62));
    float baixo = 1.0 - smoothstep(2.0, 24.0, abs(uAlt));                    // perto do nascer e do pôr
    float lado = dot(normalize(vec2(d.x, d.z) + 1e-5), normalize(uSol.xz + 1e-5)) * 0.5 + 0.5;
    c = mix(c, mix(c, uZen * 0.9 + vec3(0.09, 0.04, 0.08), 0.6), baixo * (1.0 - lado) * (1.0 - 0.5 * y));
    float a = max(dot(d, uSol), 0.0);
    c += uLuz * (0.34 * pow(a, 6.0) + 0.3 * pow(a, 40.0)) * baixo * smoothstep(-9.0, 1.0, uAlt);
    if (nuvens > 0.0 && d.y > 0.015) {
      vec2 p = d.xz / (d.y + 0.16) * vec2(0.75, 2.1) + vec2(uT * 0.004, 3.0);
      float n = smoothstep(0.47, 0.78, fbm(p)) * smoothstep(0.015, 0.14, d.y) * nuvens;
      vec3 cn = mix(mix(vec3(0.95), uHor, 0.25), mix(uHor * vec3(0.8, 0.5, 0.58), uLuz * vec3(1.0, 0.72, 0.66), pow(a, 3.0)), baixo);
      c = mix(c, mix(cn, uZen * 1.35, uNoite * 0.85), n * 0.62);
    }
    return c;
  }`;
const ceu = new THREE.Mesh(new THREE.SphereGeometry(80000, 48, 32), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, depthTest: false, toneMapped: false, uniforms: U,
  vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: CEU + `varying vec3 vD; void main(){
    vec3 d = normalize(vD);
    vec3 c = corCeu(d, 1.0);
    vec2 g = vec2(atan(d.z, d.x) * 90.0, d.y * 110.0); vec2 q = fract(g) - 0.5; float r = ale(floor(g));
    c += step(0.985, r) * smoothstep(0.16, 0.0, length(q)) * smoothstep(0.7, 1.0, uNoite) * smoothstep(-4.0, -12.0, uAlt) * smoothstep(0.05, 0.3, d.y);
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
  }`,
}));
ceu.renderOrder = -10; ceu.frustumCulled = false;
cena.add(ceu);

// ---------- o Guaíba ----------
const matAgua = new THREE.ShaderMaterial({
  toneMapped: false, uniforms: U,
  vertexShader: 'varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: CEU + `varying vec3 vP; uniform vec3 uPosSol;
  vec2 incl(vec2 p, float e){ return vec2(ru(p + vec2(e, 0.0)) - ru(p - vec2(e, 0.0)), ru(p + vec2(0.0, e)) - ru(p - vec2(0.0, e))) / (2.0 * e); }
  void main(){
    vec3 v = cameraPosition - vP; float dist = length(v); v /= dist;
    vec2 p = vP.xz, vento = vec2(0.8, 0.35) * uT;
    float perto = 1.0 / (1.0 + dist * 0.0016), miudo = 1.0 / (1.0 + dist * 0.012);
    vec2 s = incl(p * 0.055 + vento * 0.10, 0.2) * 0.075 * perto + incl(p * 0.19 - vento.yx * 0.22, 0.2) * 0.07 * perto
           + incl(p * 0.8 + vento * 0.7, 0.2) * 0.09 * miudo + incl(p * 0.012 + vento * 0.02, 0.2) * 0.02;
    vec3 n = normalize(vec3(-s.x, 1.0, -s.y));
    float f = 0.03 + 0.97 * pow(1.0 - max(dot(n, v), 0.0), 5.0);
    vec3 r = reflect(-v, n); r.y = abs(r.y);
    float dia = smoothstep(-8.0, 25.0, uAlt);
    vec3 fundo = mix(vec3(0.012, 0.022, 0.045), vec3(0.085, 0.16, 0.19), dia) + uHor * 0.07;    // água barrenta, com o tom do céu
    vec3 c = mix(fundo, corCeu(r, 0.6), clamp(f * 1.1 + 0.16, 0.0, 1.0));
    vec3 l = normalize(uPosSol - vP);
    vec3 ra = normalize(vec3(r.x, r.y * 0.55, r.z)), la = normalize(vec3(l.x, l.y * 0.55, l.z));   // o reflexo se estica na vertical
    float e = max(dot(ra, la), 0.0), acima = smoothstep(-5.0, 1.0, uAlt);
    c += uLuz * (pow(e, 900.0) * 2.4 + pow(e, 160.0) * 0.6 + pow(e, 24.0) * 0.16) * acima;
    c = mix(c, corCeu(vec3(-v.x, 0.012, -v.z), 0.0), smoothstep(6000.0, 32000.0, dist) * 0.85);
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
  }`,
});
const agua = new THREE.Mesh(new THREE.CircleGeometry(60000, 96).rotateX(-Math.PI / 2), matAgua);
agua.position.y = LAGO;
cena.add(agua);

// ---------- texturas e materiais ----------
const tl = new THREE.TextureLoader();
const espera = [];
function textura(nome, metros = 1, { srgb = true, glb = true } = {}) {
  const t = new THREE.Texture();
  espera.push(tl.loadAsync('media/' + nome).then((c) => { t.image = c.image; t.needsUpdate = true; }));
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / metros, 1 / metros);
  t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  t.flipY = !glb;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const M = (o) => new THREE.MeshStandardMaterial({ roughness: 0.92, metalness: 0, ...o });
const reboco = textura('reboco.webp', 6);
const MATERIAL = {
  Calcada: M({ map: textura('calcada-cor.webp', 5), color: 0xcfc8ba }),
  Grama: M({ map: textura('grama-cor.webp', 9), color: 0xc6cfa0 }),
  Asfalto: M({ map: textura('asfalto.webp', 8), color: 0xb4b4ba }),
  Passeio: M({ map: reboco, color: cor(0xf2ecdf).multiplyScalar(1.3) }),
  Areia: M({ map: reboco, color: 0xe2c48e }),
  Muro: M({ map: reboco, color: 0xc2bbae }),
  Predios: M({  map: textura('fachada.webp'), emissiveMap: textura('fachada-luz.webp'), emissive: 0xffd9a0, emissiveIntensity: 0, roughness: 0.8, color: cor(0xfff4e6).multiplyScalar(1.35) }),
  Telhados: M({ map: textura('reboco.webp', 9) }),
  UsinaParede: M({ map: reboco, color: cor(0xffb48c).multiplyScalar(1.5), emissive: 0xff9a4a, emissiveIntensity: 0 }),
  UsinaPilastra: M({ map: reboco, color: cor(0xffe6c4).multiplyScalar(1.5), emissive: 0xffb55e, emissiveIntensity: 0 }),
  UsinaJanela: M({ color: 0x25313c, roughness: 0.18, emissive: 0xffc468, emissiveIntensity: 0 }),
  UsinaCobertura: M({ color: 0x7d9a95, roughness: 0.3 }),
  Chamine: M({ map: reboco, color: cor(0xd8c4b4).multiplyScalar(1.3) }),
  Postes: M({ color: 0x8a9096, roughness: 0.5 }),
  Lampadas: M({ color: 0xfff4dc, emissive: 0xffe2ac, emissiveIntensity: 0 }),
  PalmeiraTronco: M({ color: 0x8a7a68 }),
  PalmeiraFolha: M({ color: 0x5d7f35, side: THREE.DoubleSide }),
};
const CHAO = ['Calcada', 'Grama', 'Asfalto', 'Passeio', 'Areia'];

const gl = new GLTFLoader();
gl.setDRACOLoader(new DRACOLoader().setDecoderPath('../../vendor/three-0.170.0/addons/libs/draco/gltf/'));
const [glb, plantas] = await Promise.all([gl.loadAsync('../../modelos/gasometro.glb'), fetch('dados/arvores.json').then((r) => r.json())]);
const pecas = {};
glb.scene.traverse((o) => {
  if (!o.isMesh) return;
  const nome = o.material.name, m = MATERIAL[nome];
  pecas[nome] = o;
  if (m) { m.vertexColors = !!o.geometry.attributes.color; o.material = m; }
  o.castShadow = !CHAO.includes(nome);
  o.receiveShadow = true;
});
cena.add(glb.scene);

// ---------- árvores: imagens renderizadas dos modelos da Poly Haven ----------
// O observador não sai do lugar, então cada árvore é um plano virado para ele. A sombra vem de três planos cruzados invisíveis.
let semente = 5;
const sorte = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
function geoPlanos(w, h, zb, giros, faixa = (k) => k) {
  const p = [], uv = [], n = [], ix = [];
  giros.forEach((g, k) => {
    const dx = Math.cos(rad(g)) * w / 2, dz = Math.sin(rad(g)) * w / 2, b = p.length / 3, f = faixa(k);
    p.push(-dx, zb, dz, dx, zb, -dz, dx, zb + h, -dz, -dx, zb + h, dz);
    uv.push(f / 3, 0, (f + 1) / 3, 0, (f + 1) / 3, 1, f / 3, 1);
    for (let i = 0; i < 4; i++) n.push(0, 1, 0);
    ix.push(b, b + 1, b + 2, b, b + 2, b + 3);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setIndex(ix);
  return g;
}
const eixoY = V(0, 1, 0), mtx = new THREE.Matrix4(), giroQ = new THREE.Quaternion();
const PALMEIRAS = [[-84, -60], [-76, -88], [-68, -112], [-62, -136], [-66, -160], [-72, -182], [-24, -62], [-14, -92],
  [-8, -122], [-96, 96], [-84, 118], [-70, 84], [22, -34], [34, -66], [-124, -131], [-134, -109]];
// clareiras: perto do observador, e nas direções em que ele precisa ver o lago e a Usina
const daOrla = [], deCima = [];   // as árvores de cada vista
const livres = plantas.filter(([x, y]) => {
  const dx = x - OLHO.x, dz = -y - OLHO.z, d = Math.hypot(dx, dz), az = (grau(Math.atan2(dx, -dz)) + 360) % 360;
  return d > 26 && !(az > 225 && az < 335) && !(az > 8 && az < 48 && d < 130);
});
[['arvore-01.webp', 4.917, 5.128, -0.05, 1.55, 0], ['arvore-02.webp', 4.292, 3.47, -0.03, 2.1, 1]].forEach(([arq, w, h, zb, base, par]) => {
  const mapa = textura(arq, 1, { glb: false });
  const lista = livres.filter((_, i) => i % 2 === par).map(([x, y]) => ({ x, z: -y, e: base * (0.8 + sorte() * 0.75), v: Math.floor(sorte() * 3), s: 0.95 + sorte() * 0.5 }));
  for (let v = 0; v < 3; v++) {
    const l = lista.filter((a) => a.v === v);
    const m = new THREE.InstancedMesh(geoPlanos(w, h, zb, [0], () => v), new THREE.MeshLambertMaterial({ map: mapa, alphaTest: 0.4, side: THREE.DoubleSide }), l.length);
    l.forEach((a, i) => {
      m.setMatrixAt(i, mtx.compose(V(a.x, 0, a.z), giroQ.setFromAxisAngle(eixoY, Math.atan2(OLHO.x - a.x, OLHO.z - a.z)), V(a.e, a.e, a.e)));
      m.setColorAt(i, new THREE.Color(0.55, 0.78, 0.33).multiplyScalar(a.s));
    });
    m.frustumCulled = false; cena.add(m); daOrla.push(m);
  }
  const s = new THREE.InstancedMesh(geoPlanos(w, h, zb, [0, 60, 120]), new THREE.MeshLambertMaterial({ map: mapa, alphaTest: 0.4, side: THREE.DoubleSide, colorWrite: false, depthWrite: false }), lista.length);
  lista.forEach((a, i) => {
    s.setMatrixAt(i, mtx.compose(V(a.x, 0, a.z), giroQ.setFromAxisAngle(eixoY, a.s * 9), V(a.e, a.e, a.e)));
    s.setColorAt(i, new THREE.Color(0.55, 0.78, 0.33).multiplyScalar(a.s));
  });
  deCima.push(s);
  s.castShadow = true; s.frustumCulled = false; cena.add(s);
});
for (const n of ['PalmeiraTronco', 'PalmeiraFolha']) {
  const o = pecas[n]; o.visible = false;
  const m = new THREE.InstancedMesh(o.geometry, o.material, PALMEIRAS.length);
  semente = 3;
  PALMEIRAS.forEach(([x, y], i) => { const e = 1 + sorte() * 0.45; m.setMatrixAt(i, mtx.compose(V(x, 0, -y), giroQ.setFromAxisAngle(eixoY, sorte() * 6.28), V(e, e, e))); });
  m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
  cena.add(m);
}
const luzesUsina = [[-40, 6, 34], [10, 6, 14], [-86, 6, -6]].map(([x, y, z]) => {
  const p = new THREE.PointLight(0xffa850, 0, 90, 1.4); p.position.set(x, y, z); cena.add(p); return p;
});

// ---------- longe: as ilhas do delta e a outra margem, com relevo SRTM e imagem Sentinel-2 ----------
const longe = new THREE.Group(); cena.add(longe);
{
  const LADO = 40000, G = 257;   // quadrado centrado 210 m ao sul e 39 m a oeste da chaminé (blender/scripts/sol_horizonte.py)
  const img = await createImageBitmap(await (await fetch('dados/relevo.png')).blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
  const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height;
  const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(img, 0, 0);
  const d = cx.getImageData(0, 0, img.width, img.height).data;
  const geo = new THREE.PlaneGeometry(LADO, LADO, G - 1, G - 1).rotateX(-Math.PI / 2), p = geo.attributes.position;
  const mata = [];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) - 39, z = p.getZ(i) + 210, r = Math.hypot(x, z), molhado = d[i * 4 + 2] > 127;
    const alt = (d[i * 4] * 256 + d[i * 4 + 1]) / 10 - 5;
    const borda = !molhado && x > 40 && x < 460 && Math.abs(z) < 360 && (x > 290 || Math.abs(z) > 200);   // emenda com o modelo da cidade
    p.setY(i, borda ? -0.8 : molhado || (x > -440 && x < 460 && Math.abs(z) < 360) ? LAGO - 6 : r < 5000 && x < -200 ? LAGO + 0.8 : Math.max(alt, LAGO + 0.6));   // as ilhas do delta são rasas; o SRTM soma a mata
    if (!molhado && (x < -200 || (z < -900 && x < 900)) && r > 750 && r < 9000 && alt < 40) {
      for (let k = 0; k < (r < 4500 ? 9 : 3); k++) mata.push([x + (sorte() - 0.5) * 156, r < 5000 ? LAGO + 0.8 : Math.max(alt, LAGO), z + (sorte() - 0.5) * 156, r]);
    }
  }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: textura('horizonte.webp', 1, { glb: false }), color: 0x98a088 }));
  m.material.map.wrapS = m.material.map.wrapT = THREE.ClampToEdgeWrapping;
  m.position.set(-39, 0, 210); longe.add(m);
  const copas = new THREE.InstancedMesh(geoPlanos(4.917, 5.128, -0.05, [0, 60, 120]), new THREE.MeshLambertMaterial({
    map: textura('arvore-01.webp', 1, { glb: false }), alphaTest: 0.3, side: THREE.DoubleSide, color: 0x9aa889 }), mata.length);
  mata.forEach(([x, y, z, r], i) => {
    const e = 2.6 + sorte() * 2.2, l = e * (1.8 + r / 3000);
    copas.setMatrixAt(i, mtx.compose(V(x, y - 1, z), giroQ.setFromAxisAngle(eixoY, sorte() * 6), V(l, e, l)));
  });
  copas.frustumCulled = false; longe.add(copas);
}
cena.fog = new THREE.Fog(0xffffff, 600, 15000);

// ---------- o Sol ----------
const LONGE_SOL = 30000, RAIO_SOL = LONGE_SOL * Math.tan(rad(4.4));   // 8,8° de largura no céu; o real tem 0,5°
const bola = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.ShaderMaterial({
  toneMapped: false, uniforms: U,
  vertexShader: `varying vec3 vN, vV; void main(){ vec4 m = modelViewMatrix * vec4(position, 1.0);
    vN = normalize(normalMatrix * normal); vV = normalize(-m.xyz); gl_Position = projectionMatrix * m; }`,
  fragmentShader: `varying vec3 vN, vV; uniform float uAlt; void main(){
    float k = pow(clamp(dot(vN, vV), 0.0, 1.0), 0.55), alto = smoothstep(0.0, 18.0, uAlt);
    vec3 centro = mix(vec3(1.0, 0.8, 0.3), vec3(1.0, 0.99, 0.93), alto), borda = mix(vec3(1.0, 0.5, 0.13), vec3(1.0, 0.95, 0.72), alto);
    gl_FragColor = vec4(mix(borda, centro, k), 1.0);
    #include <colorspace_fragment>
  }`,
}));
const halo = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
  toneMapped: false, transparent: true, depthTest: false, depthWrite: false, uniforms: { ...U, uForca: { value: 1 } },
  vertexShader: 'varying vec2 vU; void main(){ vU = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `varying vec2 vU; uniform vec3 uLuz; uniform float uForca, uAlt; void main(){
    float r = length(vU), b = max(0.0, 1.0 - r);
    float dia = smoothstep(4.0, 25.0, uAlt), nucleo = smoothstep(0.205, 0.17, r);
    vec3 c = mix(uLuz * 1.1, vec3(1.0, 0.95, 0.8), dia);                         // claridade em volta do disco
    float a = (0.62 * pow(b, 3.2) + 0.95 * dia * exp(-r * r * 13.0) * b) * uForca * (1.0 - 0.75 * nucleo);
    gl_FragColor = vec4(c, clamp(a, 0.0, 1.0));
    #include <colorspace_fragment>
  }`,
}));
halo.renderOrder = 5;
cena.add(bola, halo);

// ---------- as vistas: da orla (a principal), de cima, a sombra da chaminé e o Hu ----------
let vista = 'orla';
const RAIO_CIMA = 330;   // de cima, o Sol anda sobre um círculo de 330 m em volta do observador
const porFora = () => vista === 'cima' || vista === 'chamine';
const livreCam = () => vista !== 'orla';   // nas outras vistas, arrastar gira a câmera em volta do alvo
const distSol = () => (porFora() ? RAIO_CIMA : LONGE_SOL);
const lugarDoSol = (t, v = V(0, 0, 0)) => direcao(t, v).multiplyScalar(distSol()).add(OLHO);
const raioSol = () => (porFora() ? 26 : RAIO_SOL);

const mapaCeu = new THREE.Group(); mapaCeu.visible = false; cena.add(mapaCeu);
const linhaMat = (cor, alfa) => new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: alfa, depthTest: false, toneMapped: false, side: THREE.DoubleSide, fog: false });
{
  const anel = new THREE.Mesh(new THREE.RingGeometry(RAIO_CIMA - 1.6, RAIO_CIMA + 1.6, 160).rotateX(-Math.PI / 2), linhaMat(0xffffff, 0.75));
  const ns = new THREE.Mesh(new THREE.PlaneGeometry(1.8, RAIO_CIMA * 2).rotateX(-Math.PI / 2), linhaMat(0xffffff, 0.45));
  const lo = new THREE.Mesh(new THREE.PlaneGeometry(RAIO_CIMA * 2, 1.8).rotateX(-Math.PI / 2), linhaMat(0xffffff, 0.45));
  const eu = new THREE.Mesh(new THREE.CircleGeometry(6, 32).rotateX(-Math.PI / 2), linhaMat(0xffffff, 1));
  for (const o of [anel, ns, lo, eu]) { o.position.set(OLHO.x, 1, OLHO.z); o.renderOrder = 2; mapaCeu.add(o); }
}
// fio de prumo: liga o Sol ao ponto do chão que fica embaixo dele, para mostrar de que lado ele está
const prumo = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 8), linhaMat(0xffb23e, 0.9));
const pe = new THREE.Mesh(new THREE.CircleGeometry(9, 32).rotateX(-Math.PI / 2), linhaMat(0xffb23e, 1));
const raioPe = new THREE.Mesh(new THREE.PlaneGeometry(3, 1).rotateX(-Math.PI / 2), linhaMat(0xffb23e, 0.9));
for (const o of [prumo, pe, raioPe]) { o.renderOrder = 3; mapaCeu.add(o); }
function porPrumo() {
  const p = bola.position, d = Math.hypot(p.x - OLHO.x, p.z - OLHO.z), alto = Math.max(p.y - 26, 0.1), ver = p.y > 20;
  prumo.visible = pe.visible = raioPe.visible = ver;
  prumo.position.set(p.x, alto / 2, p.z); prumo.scale.y = alto; pe.position.set(p.x, 1.2, p.z);
  raioPe.position.set((p.x + OLHO.x) / 2, 1.1, (p.z + OLHO.z) / 2); raioPe.scale.z = Math.max(d, 0.1); raioPe.rotation.y = Math.atan2(p.x - OLHO.x, p.z - OLHO.z);
}
// rastro: a linha vermelha que o ponto embaixo do Sol deixa no chão, do nascer até a hora mais tarde a que o Sol chegou
const RASTRO_N = 600, rastroGeo = new THREE.BufferGeometry();
rastroGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((RASTRO_N + 1) * 6), 3));
{
  const ix = [];
  for (let i = 0; i < RASTRO_N; i++) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  rastroGeo.setIndex(ix);
}
const rastro = new THREE.Mesh(rastroGeo, linhaMat(0xff2a1f, 1));
rastro.position.set(OLHO.x, 1.15, OLHO.z); rastro.renderOrder = 2.5; rastro.frustumCulled = false; mapaCeu.add(rastro);
let ateHora = 0;
function novoRastro() {   // outro dia, outro mês ou outra cidade: apaga a linha e recalcula o caminho
  ateHora = 0;
  const m = meioDia(), p = rastroGeo.attributes.position, a = V(0, 0, 0), b = V(0, 0, 0), L = 3.2;
  for (let i = 0; i <= RASTRO_N; i++) {
    const h = lerp(12 - m, 12 + m, i / RASTRO_N);
    direcao(h, a).multiplyScalar(RAIO_CIMA); direcao(h - 0.01, b); direcao(h + 0.01, dirRastro).sub(b);
    const c = Math.hypot(dirRastro.x, dirRastro.z) || 1, x = -dirRastro.z / c * L, z = dirRastro.x / c * L;
    p.setXYZ(i * 2, a.x + x, 0, a.z + z); p.setXYZ(i * 2 + 1, a.x - x, 0, a.z - z);
  }
  p.needsUpdate = true;
}
const dirRastro = V(0, 0, 0);
function porRastro() {
  ateHora = Math.max(ateHora, hora);
  const m = meioDia();
  rastroGeo.setDrawRange(0, Math.round(clamp((ateHora - 12 + m) / (2 * m), 0, 1) * RASTRO_N) * 6);
}
novoRastro();
const trilha = {};
function criarTrilha(chave, cor, dec, lat) {
  const m = meioDia(dec, lat);
  class Caminho extends THREE.Curve { getPoint(u, v = V(0, 0, 0)) { return direcao(lerp(12 - m, 12 + m, u), v, dec, lat).multiplyScalar(RAIO_CIMA).add(OLHO); } }
  const g = new THREE.Group(), mt = new THREE.MeshBasicMaterial({ color: cor, toneMapped: false, fog: false });
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new Caminho(), 120, 2.4, 8), mt));
  for (const u of [0, 1]) { const b = new THREE.Mesh(new THREE.SphereGeometry(7, 20, 14), mt); b.position.copy(new Caminho().getPoint(u)); g.add(b); }
  g.visible = false; mapaCeu.add(g);
  trilha[chave] = { g, ponto: (t) => direcao(t, V(0, 0, 0), dec, lat).multiplyScalar(RAIO_CIMA).add(OLHO) };
}
for (const [k, m] of Object.entries(MESES)) criarTrilha(k, m.cor, m.dec, POA);
criarTrilha('manaus', 0x5fe08a, MESES.dezembro.dec, MANAUS);
trilha.marco.g.visible = true;

// ---------- estado e atualização ----------
let hora = 7.2, alturaSol = 0, mudou = true, tempo = 0;
const rotulos = [];
function rotulo(texto, pos, classe, vale = () => true) {
  const el = document.createElement('div'); el.className = 'rotulo ' + classe; el.textContent = texto; $('rotulos').appendChild(el);
  rotulos.push({ el, pos, vale });
}
const daqui = (az, alt) => V(Math.sin(rad(az)) * 1000, Math.tan(rad(alt)) * 1000, -Math.cos(rad(az)) * 1000).add(OLHO);
const naOrla = () => vista === 'orla', deFora = () => vista === 'cima', emPoa = () => LAT === POA;
rotulo('Usina do Gasômetro', () => V(-38, 45, -20), 'lugar', () => (naOrla() || deFora()) && emPoa());
rotulo('Guaíba', () => (naOrla() ? daqui(285, -2.2) : V(-330, 0, 20)), 'agua', () => (naOrla() || deFora()) && emPoa());
rotulo('Centro', () => (naOrla() ? daqui(101, 10) : V(210, 40, 60)), 'lugar', () => (naOrla() || deFora()) && emPoa());
rotulo('Você', () => V(OLHO.x, 6, OLHO.z), 'eu', () => deFora() && emPoa());
rotulo('sombra', () => V(-dir.x, 0, -dir.z).multiplyScalar(117 / Math.max(dir.y, 0.3) * 0.8), 'eu', () => vista === 'chamine' && alturaSol > 18);
rotulo('Manaus', () => V(OLHO.x, 6, OLHO.z), 'eu', () => deFora() && !emPoa());
rotulo('Chaminé', () => V(0, 119, 0), 'lugar', () => vista === 'chamine');
// pontos cardeais: no círculo da vista de cima, em volta da chaminé e em volta do Hu
let letrasHu = false;
const atrasDele = (x, z) => { const a = HU_POS.x - cam.position.x, b = HU_POS.z - cam.position.z; return (a * x + b * z) / Math.hypot(a, b) > 0.85; };   // a letra atrás do Hu sobe, para ele não a cobrir
function alturaDoChao(p, raio) {   // o ponto mais alto do terreno num círculo, para o mascote girar sem entrar no chão
  const ray = new THREE.Raycaster(), alvos = CHAO.map((n) => pecas[n]).filter(Boolean);
  glb.scene.updateMatrixWorld(true);
  let y = -Infinity;
  for (let i = 0; i < 17; i++) {
    const a = i * Math.PI / 4, r = i === 16 ? 0 : i < 8 ? raio : raio / 2;
    ray.set(V(p.x + Math.sin(a) * r, 60, p.z + Math.cos(a) * r), V(0, -1, 0));
    const h = ray.intersectObjects(alvos, false)[0]; if (h) y = Math.max(y, h.point.y);
  }
  return Number.isFinite(y) ? y + 0.02 : 0;
}
const HU_POS = V(-100, 0, 114);
HU_POS.y = alturaDoChao(HU_POS, 0.75);
for (const [l, x, z] of [['N', 0, -1], ['S', 0, 1], ['L', 1, 0], ['O', -1, 0]]) {
  rotulo(l, () => (deFora() ? V(OLHO.x + x * RAIO_CIMA * 1.05, 1, OLHO.z + z * RAIO_CIMA * 1.05) : vista === 'chamine' ? V(x * 82, 0, z * 82) : V(HU_POS.x + x * 1.7, HU_POS.y + (atrasDele(x, z) ? 1.6 : 0.05), HU_POS.z + z * 1.7)),
    'letra' + (l === 'N' ? ' norte' : ''), () => porFora() || (vista === 'hu' && letrasHu));
}
const noEspaco = () => vista === 'terra';
rotulo('Sol', () => terra.pontos.sol(), 'mes', noEspaco);
rotulo('Norte', () => terra.pontos.norte(), 'letra norte', noEspaco);
rotulo('Sul', () => terra.pontos.sul(), 'letra', noEspaco);
rotulo('Porto Alegre', () => terra.pontos.poa(), 'eu', () => noEspaco() && terra.poaVisivel());
rotulo('braço direito', () => hu.mao('D').add(V(0, 0.12, 0)), 'lugar', () => vista === 'hu');
for (const [k, m] of Object.entries(MESES)) rotulo(m.nome, () => trilha[k].ponto(k === 'marco' ? 14.3 : 12 + meioDia(m.dec, POA) - 0.35), 'mes ' + k, () => deFora() && trilha[k].g.visible);
rotulo('Manaus, dezembro', () => trilha.manaus.ponto(9.2), 'mes manaus', () => deFora() && trilha.manaus.g.visible);
// por onde o Sol já passou: uma marca pequena no céu a cada hora
for (let h = 5; h <= 19; h++) rotulo(h + 'h', () => lugarDoSol(h), 'passou', () => naOrla() && hora - h > 0.62 && direcao(h).y > 0.02);

const dir = V(0, 1, 0), cima = V(0, 1, 0);
const relogio = (t) => { const m = Math.round(t * 60); return Math.floor(m / 60) + 'h' + String(m % 60).padStart(2, '0'); };
function acertar() {
  direcao(hora, dir); alturaSol = grau(Math.asin(dir.y));
  climaEm(alturaSol);
  lugarDoSol(hora, bola.position); halo.position.copy(bola.position);
  porRastro(); if (vista === 'cima') porPrumo();
  bola.scale.setScalar(raioSol()); halo.scale.setScalar(raioSol() * 5.2);
  bola.visible = alturaSol > -12;
  halo.material.uniforms.uForca.value = smoothstep(alturaSol, -7, 2) * lerp(0.75, 1, smoothstep(alturaSol, 4, 25));
  U.uSol.value.copy(dir); U.uPosSol.value.copy(bola.position); U.uAlt.value = alturaSol; U.uNoite.value = clima.noite;
  sol.position.copy(dir).multiplyScalar(850).setY(Math.max(dir.y, 0.03) * 850).add(CENTRO_SOMBRA); sol.color.copy(clima.luz); sol.intensity = clima.forca * 1.5;
  hemi.color.copy(clima.amb); hemi.groundColor.copy(clima.hor).multiplyScalar(0.85); hemi.intensity = clima.fAmb * 2.3;
  cena.fog.color.copy(clima.hor).lerp(clima.zen, 0.25);
  const n = clima.noite;
  MATERIAL.Predios.emissiveIntensity = n * 1.5; MATERIAL.Lampadas.emissiveIntensity = n * 4; MATERIAL.UsinaJanela.emissiveIntensity = n * 1.1;
  MATERIAL.UsinaPilastra.emissiveIntensity = n * 0.16; MATERIAL.UsinaParede.emissiveIntensity = n * 0.07;
  luzesUsina.forEach((p) => { p.intensity = n * 900; });
  $('hora-txt').textContent = relogio(hora); $('hora').value = hora;
  renderer.shadowMap.needsUpdate = true;
}
const porHora = (t) => { hora = clamp(t, H0, H1); ateHora = Math.max(ateHora, hora); mudou = true; };

// ---------- o olhar: gira no lugar e acompanha o Sol ----------
const olhar = { az: 90, alt: 6, fov: 40 };   // graus; azimute a partir do norte, para leste
let seguindo = true, zoom = 1;
const volta = (a) => ((a + 540) % 360) - 180;
// o olhar certo para cada hora: no computador o horizonte continua embaixo do quadro mesmo com o Sol alto; no celular,
// com menos altura livre, a vista sobe junto com o Sol
function olharDaHora(t) {
  const d = direcao(t), a = Math.max(0, grau(Math.asin(d.y)));
  return { az: grau(Math.atan2(d.x, -d.z)), alt: innerWidth < 900 ? Math.max(4, a - 11) : Math.max(4 + a * 0.47, a - 27), fov: lerp(40, 77, smoothstep(a, 0, 58)) };
}
function virar(k) {
  const o = olharDaHora(hora);
  olhar.az += volta(o.az - olhar.az) * k; olhar.alt += (o.alt - olhar.alt) * k; olhar.fov += (o.fov - olhar.fov) * k;
}
function porOlhar() {
  const a = rad(olhar.az), e = rad(olhar.alt);
  cam.position.copy(OLHO);
  controles.target.set(OLHO.x + Math.sin(a) * Math.cos(e), OLHO.y + Math.sin(e), OLHO.z - Math.cos(a) * Math.cos(e));
  const f = clamp(olhar.fov * zoom * (innerWidth < 900 ? 1.12 : 1), 18, 88);
  if (Math.abs(f - cam.fov) > 0.01) { cam.fov = f; cam.updateProjectionMatrix(); }
  cam.lookAt(controles.target); cam.updateMatrixWorld();
  cima.set(0, 1, 0).applyQuaternion(cam.quaternion);
}
const area = () => {   // a parte da tela que o painel não cobre
  const w = tela.clientWidth, h = tela.clientHeight;
  return w < 900 ? { x0: 0, x1: w, y0: 60, y1: h * 0.56 } : { x0: 0, x1: w - ($('painel').classList.contains('solto') ? 0 : 386), y0: 60, y1: h };
};

const nota = { orla: 'O Sol está fora de escala: aqui ele aparece maior do que no céu de verdade.',
  cima: 'O Sol está fora de escala: nesta vista ele aparece muito maior e muito mais perto do que é. O caminho e a direção são os reais. A linha vermelha no chão mostra por onde passou o ponto que fica embaixo dele.',
  terra: 'Tamanhos e distâncias fora de escala. A inclinação do eixo da Terra, de 23°, é a real.' };
const pausa = (ms) => new Promise((f) => setTimeout(f, ms));
let troca = 0;
async function verVista(v) {
  if (v === vista) return;
  const eu = ++troca;
  $('palco').classList.add('some'); $('rotulos').classList.add('some'); $('dica').hidden = true;
  await pausa(240);
  if (eu !== troca) return;
  vista = v; pega = gira = null;
  const fora = porFora();
  mapaCeu.visible = v === 'cima'; palco.outraCena = v === 'terra' ? terra.cena : null; $('relogio').hidden = v === 'terra'; hu.g.visible = v === 'hu';
  daOrla.forEach((m) => { m.visible = !fora; });
  deCima.forEach((m) => { m.material.colorWrite = m.material.depthWrite = fora; });
  sombraPerto(v === 'hu');
  controles.enabled = livreCam();
  [controles.minDistance, controles.maxDistance, controles.maxPolarAngle] = fora ? [120, 4000, 1.4] : v === 'hu' ? [2.6, 11, 1.52] : v === 'terra' ? [260, 3000, 2.6] : [0, Infinity, Math.PI];
  if (fora) enquadrarFora(); else if (v === 'hu') atrasDoHu(); else if (v === 'terra') { terra.mes(mesAtual, true); terra.enquadrar(); } else { seguindo = true; virar(1); }
  $('cima').textContent = v === 'cima' ? 'Ver da orla' : 'Ver de cima'; $('cima').setAttribute('aria-pressed', v === 'cima');
  $('escala').textContent = nota[v === 'terra' ? 'terra' : fora ? 'cima' : 'orla']; $('espaco').textContent = v === 'terra' ? 'Voltar à cidade' : 'Ver a Terra do espaço';
  mudou = true;
  await pausa(60);
  $('palco').classList.remove('some'); $('rotulos').classList.remove('some');
  await pausa(240);
}
// perto do Hu, a sombra é calculada numa área menor, para ficar nítida e presa aos pés dele
function sombraPerto(sim) {
  CENTRO_SOMBRA.copy(sim ? HU_POS : V(-20, 0, 60)); sol.target.position.copy(CENTRO_SOMBRA);
  const c = sol.shadow.camera, L = sim ? 45 : 260, A = sim ? 45 : 230;
  Object.assign(c, { left: -L, right: L, top: A, bottom: -A }); c.updateProjectionMatrix();
  sol.shadow.normalBias = sim ? 0.03 : 0.4;
  sol.shadow.bias = sim ? -0.00003 : -0.0006;   // vale em 1.690 m de profundidade: 0,0006 dá 1 m e soltava a sombra dos pés
}
// a câmera gira em volta do Hu; começa atrás dele, olhando para o norte
let giroHu = null;
function atrasDoHu() {
  cam.fov = innerWidth < 900 ? 66 : 50; cam.updateProjectionMatrix();
  controles.target.set(HU_POS.x, HU_POS.y + 0.95, HU_POS.z);
  cam.position.set(HU_POS.x, HU_POS.y + 1.75, HU_POS.z + 4.6); cam.lookAt(controles.target);
}
function acharSolDoHu() {   // leva a câmera para o lado oposto ao do Sol, para ele aparecer atrás do Hu
  const o = cam.position.clone().sub(controles.target), de = Math.atan2(o.x, o.z), para = Math.atan2(-dir.x, -dir.z);
  giroHu = { k: 0, de, d: Math.atan2(Math.sin(para - de), Math.cos(para - de)), r: 4.6, y0: o.y, y1: clamp(0.5 - Math.max(0, dir.y) * 2.2, -0.75, 0.5) };
}
aoQuadro.push((dt) => {
  if (vista !== 'hu' || !giroHu) return;
  const g = giroHu; g.k = Math.min(1, g.k + dt / 1.2);
  const e = g.k * g.k * (3 - 2 * g.k), a = g.de + g.d * e;
  cam.position.set(controles.target.x + Math.sin(a) * g.r, controles.target.y + lerp(g.y0, g.y1, e), controles.target.z + Math.cos(a) * g.r);
  if (g.k >= 1) giroHu = null;
});
function enquadrarFora() {
  cam.fov = 38; cam.updateProjectionMatrix();
  const R = RAIO_CIMA + 25;
  const w = vista === 'cima' ? quadro.vista(V(-0.2, 1.05, 1), new THREE.Box3(V(OLHO.x - R, 0, OLHO.z - R), V(OLHO.x + R, 270, OLHO.z + R)), CELULAR ? 0.95 : 0.88)
    : quadro.vista(V(-0.55, 0.85, 1), new THREE.Box3(V(-88, 0, -70), V(88, 112, 88)), 0.95);
  cam.position.copy(w.pos); controles.target.copy(w.alvo); cam.lookAt(w.alvo);
}
function porMes(k) {
  mesAtual = k; DEC = MESES[k].dec; novoRastro(); trilha[k].g.visible = true; mudou = true;
  document.querySelectorAll('#meses button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.mes === k));
  if (vista === 'terra') terra.mes(k);
  selo();
}
function porManaus(sim) { LAT = sim ? MANAUS : POA; novoRastro(); if (sim) trilha.manaus.g.visible = true; mudou = true; selo(); }
const selo = () => { $('selo').textContent = LAT === POA ? `Porto Alegre, em ${MESES[mesAtual].nome}` : `Manaus, em ${MESES[mesAtual].nome}`; };

// ---------- o dia passando ----------
let passando = false, ida = 0, veloz = 1;   // veloz: 1, 2 ou 4 vezes
function passar(sim) {
  passando = sim; ida++;
  const m = meioDia();
  if (sim) { seguindo = true; $('dica').hidden = true; if (hora > 12 + m + 0.5) { novoRastro(); porHora(12 - m - 0.6); } }
  $('por').textContent = sim ? 'Parar' : 'Ver o dia passar';
}
// mais devagar no nascer e no pôr, que é quando a cena mais muda
const passo = (t) => (Math.abs(Math.abs(t - 12) - meioDia()) < 0.8 ? 0.13 : 0.42);
// leva o Sol até uma hora; se o aluno mexer nele no meio do caminho, para ali
function levarHora(t, seg = clamp(Math.abs(t - hora) * 0.45, 0.4, 2.6)) {
  passar(false); $('dica').hidden = true; seguindo = true;
  const eu = ida, h = hora;
  if (!seg) { novoRastro(); porHora(t); if (!porFora()) virar(1); return Promise.resolve(); }
  let k = 0;
  return new Promise((fim) => {
    const f = (dt) => {
      if (eu === ida) { k = Math.min(1, k + dt * veloz / seg); porHora(lerp(h, t, k * k * (3 - 2 * k))); if (k < 1) return; }
      queueMicrotask(() => aoQuadro.splice(aoQuadro.indexOf(f), 1)); setTimeout(fim, 350);
    };
    aoQuadro.push(f);
  });
}

// ---------- arrastar o próprio Sol ----------
const tela = renderer.domElement, proj = V(0, 0, 0);
let pega = null, gira = null;
const naTela = (p) => { proj.copy(p).project(cam); return [(proj.x + 1) / 2 * tela.clientWidth, (1 - proj.y) / 2 * tela.clientHeight]; };
function noSol(ev) {
  if (!bola.visible) return false;
  const [x, y] = naTela(bola.position); if (proj.z > 1) return false;
  const b = naTela(bola.position.clone().addScaledVector(cima, raioSol()));
  return Math.hypot(ev.offsetX - x, ev.offsetY - y) < Math.max(34, Math.hypot(b[0] - x, b[1] - y) * 1.25);
}
function solNoDedo() {   // a hora em que o Sol passa mais perto do dedo
  const x = pega.x + pega.dx, y = pega.y + pega.dy;
  let melhor = hora, menor = Infinity;
  for (let t = Math.max(H0, hora - 1.5); t <= Math.min(H1, hora + 1.5); t += 0.02) {
    const [a, b] = naTela(lugarDoSol(t)); if (proj.z > 1) continue;
    const q = (a - x) ** 2 + (b - y) ** 2;
    if (q < menor) { menor = q; melhor = t; }
  }
  if (Math.abs(melhor - hora) > 0.012) porHora(melhor);
}
tela.addEventListener('pointerdown', (ev) => {
  if (pega || gira) return;
  ev.preventDefault();
  try { tela.setPointerCapture(ev.pointerId); } catch { /* ponteiro simulado */ }
  passar(false);
  giroHu = null;
  if (vista === 'terra') return;
  if (noSol(ev)) {
    controles.enabled = false;
    const [x, y] = naTela(bola.position);
    pega = { id: ev.pointerId, x: ev.offsetX, y: ev.offsetY, dx: x - ev.offsetX, dy: y - ev.offsetY };
    seguindo = false; $('dica').hidden = true;
  } else if (!livreCam()) { gira = { id: ev.pointerId, x: ev.offsetX, y: ev.offsetY }; seguindo = false; }
  tela.style.cursor = 'grabbing';
});
tela.addEventListener('pointermove', (ev) => {
  if (pega?.id === ev.pointerId) { pega.x = ev.offsetX; pega.y = ev.offsetY; solNoDedo(); return; }
  if (gira?.id === ev.pointerId) {
    const g = cam.fov / tela.clientHeight;
    olhar.az -= (ev.offsetX - gira.x) * g; olhar.alt = clamp(olhar.alt + (ev.offsetY - gira.y) * g, -12, 75);
    gira.x = ev.offsetX; gira.y = ev.offsetY; return;
  }
  if (!pega && !gira) tela.style.cursor = vista !== 'terra' && noSol(ev) ? 'grab' : '';
});
const largar = (ev) => {
  if (pega?.id === ev.pointerId) { pega = null; seguindo = true; controles.enabled = livreCam(); }
  if (gira?.id === ev.pointerId) gira = null;
  tela.style.cursor = '';
};
tela.addEventListener('pointerup', largar); tela.addEventListener('pointercancel', largar);
tela.addEventListener('wheel', (ev) => { if (vista !== 'orla') return; ev.preventDefault(); zoom = clamp(zoom * Math.exp(ev.deltaY * 0.0008), 0.5, 1.15); }, { passive: false });
// com o Sol na mão, a vista só vira quando ele chega perto da borda; assim ele não foge do dedo
function virarNaBorda(dt) {
  const a = area(), [x, y] = naTela(bola.position), mx = (a.x1 - a.x0) * 0.24, my = (a.y1 - a.y0) * 0.24;
  const fora = Math.max((a.x0 + mx - x) / mx, (x - a.x1 + mx) / mx, (a.y0 + my - y) / my, (y - a.y1 + my) / my, 0);
  if (fora > 0) { virar(1 - Math.exp(-dt * 1.3 * Math.min(fora, 1.5))); porOlhar(); solNoDedo(); }
}

// ---------- controles do painel ----------
painelMovel({
  pc: '<b>Sol:</b> clique nele e arraste. <b>Hora:</b> arraste a barra ou clique duas vezes no número e digite. <b>Olhar em volta:</b> arraste fora do Sol. <b>Aproximar:</b> roda do mouse.',
  celular: '<b>Sol:</b> arraste com um dedo. <b>Hora:</b> arraste a barra ou toque duas vezes no número e digite. <b>Olhar em volta:</b> arraste fora do Sol.',
});
$('hora').addEventListener('input', (e) => { passar(false); seguindo = true; porHora(+e.target.value); $('dica').hidden = true; });
$('por').addEventListener('click', () => passar(!passando));
$('veloz').addEventListener('click', () => {
  veloz = veloz === 4 ? 1 : veloz * 2;
  $('veloz').textContent = `Acelerar ${veloz}×`; $('veloz').setAttribute('aria-pressed', veloz > 1);
  $('veloz').setAttribute('aria-label', `Velocidade da animação: ${veloz === 1 ? 'normal' : veloz + ' vezes'}`);
});
$('vista').addEventListener('click', () => { if (vista === 'orla') { seguindo = true; zoom = 1; } else if (porFora()) enquadrarFora(); else if (vista === 'hu') acharSolDoHu(); });
$('espaco').addEventListener('click', () => verVista(vista === 'terra' ? 'cima' : 'terra'));
$('cima').addEventListener('click', () => verVista(vista === 'cima' ? 'orla' : 'cima'));
document.querySelectorAll('#meses button').forEach((b) => b.addEventListener('click', () => { passar(false); $('dica').hidden = true; porMes(b.dataset.mes); novoRastro(); porHora(12 - meioDia() + 0.05); }));   // cada mês começa no nascer do Sol
// a hora também se digita: dois toques no número (ou Enter, pelo teclado)
function lerHora(s) {   // aceita 14, 14h30, 14:30, 14.30 e 1430
  const m = s.trim().match(/^(\d{1,2})(?:\s*[h:.,]\s*(\d{1,2})?|(\d{2}))?\s*(?:min|m)?$/i);
  if (!m) return NaN;
  const h = +m[1], min = +(m[2] ?? m[3] ?? 0);
  return min < 60 ? h + min / 60 : NaN;
}
function digitarHora() {
  const b = $('hora-txt'), i = $('hora-dig'), av = $('hora-aviso');
  passar(false); b.hidden = true; i.hidden = false; i.value = relogio(hora); i.focus(); i.select();
  av.textContent = 'Digite a hora e aperte Enter. Exemplo: 14h30.';
}
function fimDigitar(vale) {
  const b = $('hora-txt'), i = $('hora-dig'), av = $('hora-aviso'); if (i.hidden) return;
  const t = lerHora(i.value);
  if (vale && !(t >= H0 && t <= H1)) { av.textContent = 'Use uma hora entre 4h30 e 19h30. Exemplo: 14h30.'; i.select(); return; }
  i.hidden = true; b.hidden = false; av.textContent = '';
  if (vale) { seguindo = true; $('dica').hidden = true; porHora(t); }
}
if (EM) $('hora-nome').textContent = 'Hora solar';
$('hora-txt').addEventListener('dblclick', digitarHora);
$('hora-txt').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); digitarHora(); } });
$('hora-dig').addEventListener('keydown', (e) => { if (e.key === 'Enter') fimDigitar(true); else if (e.key === 'Escape') fimDigitar(false); });
$('hora-dig').addEventListener('blur', () => { const t = lerHora($('hora-dig').value); fimDigitar(t >= H0 && t <= H1); });
$('recolher').addEventListener('click', () => { const r = document.body.classList.toggle('recolhido'); $('recolher').textContent = r ? 'Abrir ▴' : 'Recolher ▾'; });
const sons = [['rio.mp3', 0.16], ['vento.mp3', 0.1]].map(([n, v]) => { const a = new Audio('media/sons/' + n); a.loop = true; a.volume = v; return a; });
let comSom = true;
const tocar = () => { if (comSom && !document.hidden) sons.forEach((a) => a.play().catch(() => {})); };
addEventListener('pointerdown', tocar, { once: true });
const curtos = Object.fromEntries(['confirmation_002', 'error_006', 'select_001'].map((n) => { const a = new Audio(`media/sons/${n}.ogg`); a.volume = 0.5; return [n, a]; }));
const tocarCurto = (n) => { if (comSom && curtos[n]) { curtos[n].currentTime = 0; curtos[n].play().catch(() => {}); } };
document.addEventListener('visibilitychange', () => { if (document.hidden) sons.forEach((a) => a.pause()); else if (navigator.userActivation?.hasBeenActive) tocar(); });
$('som').addEventListener('click', () => {
  comSom = !comSom; $('som').textContent = comSom ? 'Som ligado' : 'Som desligado'; $('som').setAttribute('aria-pressed', comSom);
  if (comSom) tocar(); else sons.forEach((a) => a.pause());
});

aoQuadro.push((dt) => {
  tempo += dt; U.uT.value = tempo;
  if (passando) { porHora(hora + passo(hora) * dt * veloz); if (hora > Math.min(H1, 12 + meioDia() + 0.65) - 0.01) passar(false); }
  if (mudou) { mudou = false; acertar(); }
  if (vista === 'orla') { if (pega) virarNaBorda(dt); else if (seguindo) virar(1 - Math.exp(-dt * 2.6)); porOlhar(); }
  else if (vista === 'hu') {
    cam.updateMatrixWorld(); cima.set(0, 1, 0).applyQuaternion(cam.quaternion);
  } else { cam.updateMatrixWorld(); cima.set(0, 1, 0).applyQuaternion(cam.quaternion); }
  ceu.position.copy(cam.position); halo.quaternion.copy(cam.quaternion);
  const w = tela.clientWidth, h = tela.clientHeight;
  for (const r of rotulos) {
    if (!r.vale()) { r.el.style.opacity = 0; continue; }
    const [x, y] = naTela(r.pos()), ver = proj.z < 1 && y > 40 && y < h && x > -80 && x < w + 80;
    r.el.style.opacity = ver ? 1 : 0;
    if (ver) r.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, ${/passou|letra|mes/.test(r.el.className) ? -50 : -100}%)`;
  }
  if (!$('dica').hidden) { const [x, y] = naTela(bola.position); $('dica').style.transform = `translate(${clamp(x, 90, w - 90)}px, ${y}px) translate(-50%, ${CELULAR ? 30 : 46}px)`; }
});

const hu = await criarHu({ gl, tl, cena, aoQuadro, pos: HU_POS });
const terra = criarTerra({ tl, aoQuadro, cam, controles, quadro, ativa: () => vista === 'terra', rapidez: () => veloz });
hu.aoMexer(() => { renderer.shadowMap.needsUpdate = true; });
await Promise.all(espera);
// ?cena=orla&hora=17.8: abre já num momento, para conferência
if (params.has('hora')) { hora = clamp(+params.get('hora'), H0, H1); $('dica').hidden = true; }
if (params.has('depurar')) window.__sol = { porHora, passar, olhar, verVista, porMes, porManaus, hu, trilha, terra, cam, controles, HU_POS, letras: (x) => { letrasHu = x; }, get vista() { return vista; }, get hora() { return hora; }, naTela: () => naTela(bola.position), renderer };
selo(); $('escala').textContent = nota.orla;
acertar(); virar(1); porOlhar();
addEventListener('resize', () => { if (porFora()) enquadrarFora(); else if (vista === 'terra') terra.enquadrar(); });
// espera o aluno fazer algo na cena: resolve quando a condição vale
const ate = (cond) => new Promise((fim) => { const f = () => { if (!cond()) return; queueMicrotask(() => aoQuadro.splice(aoQuadro.indexOf(f), 1)); fim(); }; aoQuadro.push(f); });
const solAVista = () => { const [x, y] = naTela(bola.position), a = area(); return bola.visible && proj.z < 1 && x > a.x0 && x < a.x1 && y > 0 && y < a.y1; };
etapas({
  EM, tocar: tocarCurto, vista: verVista, hora: levarHora, mes: porMes, manaus: porManaus,
  avisar: (evento, extra = {}) => window.parent?.postMessage({ lab: 'sol', evento, ...extra }, '*'),
  hu: { virar: hu.virar, letras: (x) => { letrasHu = x; } },
  trilhas: (l) => { for (const [k, t] of Object.entries(trilha)) t.g.visible = l.includes(k); },
  meses: (sim) => { $('meses').hidden = !sim; },
  ate, ve: { mes: () => mesAtual, ateHora: () => ateHora, sol: solAVista },
  livre: () => { $('meses').hidden = $('espaco').hidden = false; },
});
setTimeout(() => { window.pronto = true; $('carga').remove(); }, 60);
