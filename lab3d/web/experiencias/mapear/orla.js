// Um mapa para o Hu: a orla do Gasômetro, que passa de vista a mapa. Modelo, texturas, céu e lago são os de O Sol no céu.
// Unidades: metros. Leste = +X, Norte = -Z; origem no pé da chaminé. "Virar mapa" (uMapa de 0 a 1) troca a cor iluminada pela cor
// plana de cada coisa e abaixa as alturas. O mapa de sombras fica parado enquanto isso, para a sombra continuar no lugar.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { CELULAR } from '../../componentes/visualizador.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), rad = THREE.MathUtils.degToRad;
const { lerp, clamp } = THREE.MathUtils;
export const FOLHA = { x0: -190, x1: 285, z0: -205, z1: 190 };   // o pedaço do lugar que cabe na folha do mapa
const PAPEL = 0xf4eee0;
export const CORES = { lago: 0x6db4dc, ruas: 0x737a88, usina: 0xb5482f, pracas: 0xa6cd8b, predios: 0xdcbfa9, arvores: 0x3d8b4c, carros: 0xd42a20, sombras: 0x8a8578 };
const FOLHA_GLSL = `vec3 naFolha(vec3 c, vec2 p){ bool f = p.x > ${FOLHA.x0}.0 && p.x < ${FOLHA.x1}.0 && p.y > ${FOLHA.z0}.0 && p.y < ${FOLHA.z1}.0; return f ? c : vec3(0.075, 0.1, 0.15); }`;

export async function criarOrla({ palco }) {
const { cena, cam, sol, renderer, aoQuadro } = palco;
const M = { uMapa: { value: 0 }, uComSombra: { value: 1 } };
const planos = {};   // cor plana de cada coisa, que some no papel quando ela sai do mapa
const srgb = (h) => { const c = new THREE.Color(); c.setHex(h, THREE.LinearSRGBColorSpace); return c; };   // a mistura é feita já na cor da tela
function planoDe(chave, cor = CORES[chave] ?? PAPEL) { const k = chave + cor; return (planos[k] ??= { chave, cheia: srgb(cor), u: { value: srgb(cor) } }).u; }
function plano(m, chave, { cor, sombra = true } = {}) {
  const uPlano = planoDe(chave, cor), uRecebe = { value: sombra ? 1 : 0 };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uMapa: M.uMapa, uComSombra: M.uComSombra, uPlano, uRecebe });
    s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec3 vMundo;\nvoid main() {').replace('#include <project_vertex>', `#include <project_vertex>
      vec4 noMundo = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        noMundo = instanceMatrix * noMundo;
      #endif
      vMundo = (modelMatrix * noMundo).xyz;`);
    if (!s.fragmentShader.includes('<shadowmask_pars_fragment>')) s.fragmentShader = s.fragmentShader.replace('#include <shadowmap_pars_fragment>', '#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>');
    s.fragmentShader = s.fragmentShader.replace('void main() {', `varying vec3 vMundo; uniform float uMapa, uComSombra, uRecebe; uniform vec3 uPlano; ${FOLHA_GLSL}\nvoid main() {`)
      .replace('#include <dithering_fragment>', `#include <dithering_fragment>
      gl_FragColor.rgb = mix(gl_FragColor.rgb, naFolha(uPlano * mix(1.0, mix(0.5, 1.0, getShadowMask()), uComSombra * uRecebe), vMundo.xz), uMapa);`);
  };
  m.customProgramCacheKey = () => 'mapa';
  return m;
}
const soNaVista = [];   // o que nunca entra no mapa

// ---------- luz de uma manhã; à tarde, a sombra cai para o outro lado ----------
const SOIS = { manha: V(0.79, 0.56, -0.21).normalize(), tarde: V(-0.55, 0.62, -0.5).normalize() };
const cor = (h) => new THREE.Color(h);
const U = { uZen: { value: cor(0x4488d2) }, uHor: { value: cor(0xc8e0f2) }, uLuz: { value: cor(0xffeccc) }, uSol: { value: SOIS.manha.clone() }, uPosSol: { value: V(0, 1, 0) }, uAlt: { value: 36 }, uNoite: { value: 0 }, uT: { value: 0 } };
const LAGO = -2.2;
cam.far = 90000; cena.background = null; cena.fog = new THREE.Fog(0xb4cfe6, 900, 15000);
renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
sol.shadow.mapSize.set(CELULAR ? 2048 : 4096, CELULAR ? 2048 : 4096); sol.color.set(0xfff0d6); sol.intensity = 5.2;
Object.assign(sol.shadow.camera, { left: -330, right: 330, top: 300, bottom: -300, near: 10, far: 1700 }); sol.shadow.camera.updateProjectionMatrix();
sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.4; sol.target.position.set(50, 0, 0); cena.add(sol.target);
const hemi = cena.children.find((o) => o.isHemisphereLight); hemi.color.set(0xd6e6fa); hemi.groundColor.set(0xb0b8bc); hemi.intensity = 3.1;
function porSol(qual) {
  const d = SOIS[qual]; U.uSol.value.copy(d); U.uPosSol.value.copy(d).multiplyScalar(30000);
  sol.position.copy(d).multiplyScalar(850).add(sol.target.position); renderer.shadowMap.needsUpdate = true;
}
porSol('manha');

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
  toneMapped: false, uniforms: { ...U, uMapa: M.uMapa, uPlano: planoDe('lago') },
  vertexShader: 'varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: CEU + `varying vec3 vP; uniform vec3 uPosSol, uPlano; uniform float uMapa; ${FOLHA_GLSL}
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
    gl_FragColor.rgb = mix(gl_FragColor.rgb, naFolha(uPlano, vP.xz), uMapa);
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
  espera.push(tl.loadAsync('../sol/media/' + nome).then((c) => { t.image = c.image; t.needsUpdate = true; }));
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / metros, 1 / metros);
  t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  t.flipY = !glb;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const Mt = (o) => new THREE.MeshStandardMaterial({ roughness: 0.92, metalness: 0, ...o });
const reboco = textura('reboco.webp', 6);
const MATERIAL = {
  Calcada: Mt({ map: textura('calcada-cor.webp', 5), color: 0xcfc8ba }),
  Grama: Mt({ map: textura('grama-cor.webp', 9), color: 0xc6cfa0 }),
  Asfalto: Mt({ map: textura('asfalto.webp', 8), color: 0xb4b4ba }),
  Passeio: Mt({ map: reboco, color: cor(0xf2ecdf).multiplyScalar(1.3) }),
  Areia: Mt({ map: reboco, color: 0xe2c48e }),
  Muro: Mt({ map: reboco, color: 0xc2bbae }),
  Predios: Mt({  map: textura('fachada.webp'), emissiveMap: textura('fachada-luz.webp'), emissive: 0xffd9a0, emissiveIntensity: 0, roughness: 0.8, color: cor(0xfff4e6).multiplyScalar(1.35) }),
  Telhados: Mt({ map: textura('reboco.webp', 9) }),
  UsinaParede: Mt({ map: reboco, color: cor(0xffb48c).multiplyScalar(1.5), emissive: 0xff9a4a, emissiveIntensity: 0 }),
  UsinaPilastra: Mt({ map: reboco, color: cor(0xffe6c4).multiplyScalar(1.5), emissive: 0xffb55e, emissiveIntensity: 0 }),
  UsinaJanela: Mt({ color: 0x25313c, roughness: 0.18, emissive: 0xffc468, emissiveIntensity: 0 }),
  UsinaCobertura: Mt({ color: 0x7d9a95, roughness: 0.3 }),
  Chamine: Mt({ map: reboco, color: cor(0xd8c4b4).multiplyScalar(1.3) }),
  Postes: Mt({ color: 0x8a9096, roughness: 0.5 }),
  Lampadas: Mt({ color: 0xfff4dc, emissive: 0xffe2ac, emissiveIntensity: 0 }),
  PalmeiraTronco: Mt({ color: 0x8a7a68 }),
  PalmeiraFolha: Mt({ color: 0x5d7f35, side: THREE.DoubleSide }),
};
const CHAO = ['Calcada', 'Grama', 'Asfalto', 'Passeio', 'Areia'];
const COISA = { Grama: 'pracas', Asfalto: 'ruas', Predios: 'predios', Telhados: 'predios', UsinaParede: 'usina', UsinaPilastra: 'usina', UsinaJanela: 'usina', UsinaCobertura: 'usina', Chamine: 'usina' };
const ALTO = { Predios: 0.3, Telhados: 0.35, UsinaParede: 0.42, UsinaPilastra: 0.44, UsinaJanela: 0.4, UsinaCobertura: 0.46, Chamine: 0.6, Muro: 0 };   // ordem das camadas no papel
MATERIAL.Muro.color.set(0xc2bbae);

const gl = new GLTFLoader();
gl.setDRACOLoader(new DRACOLoader().setDecoderPath('../../vendor/three-0.170.0/addons/libs/draco/gltf/'));
const [glb, rua, plantas] = await Promise.all([gl.loadAsync('../../modelos/gasometro.glb'), gl.loadAsync('media/rua.glb'), fetch('../sol/dados/arvores.json').then((r) => r.json())]);
const pecas = {}, coisas = { lago: [agua], ruas: [], usina: [], pracas: [], predios: [], arvores: [], carros: [], sombras: [], paradas: [] }, deitar = [];
glb.scene.traverse((o) => {
  if (!o.isMesh) return;
  const nome = o.material.name, m = MATERIAL[nome], coisa = COISA[nome];
  pecas[nome] = o; o.castShadow = !CHAO.includes(nome); o.receiveShadow = true;
  if (m) { m.vertexColors = !!o.geometry.attributes.color; o.material = m; }
  plano(o.material, coisa || 'papel', { sombra: CHAO.includes(nome), cor: nome === 'Chamine' ? 0x6e1f12 : undefined });
  if (coisa) coisas[coisa].push(o);
  o.userData.coisa = coisa;
  if (nome in ALTO) deitar.push([o, ALTO[nome]]);
  else if (!CHAO.includes(nome)) soNaVista.push(o);
});
cena.add(glb.scene); agua.userData.coisa = 'lago';

// ---------- árvores e carros ----------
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
const RUAS_LIVRES = [[190, 142], [140, 121], [93, 101], [88, 82], [114, 15], [112, -1], [83, -11], [24, -31], [-76, -62], [-74, -122]];
const noCaminho = (x, y) => RUAS_LIVRES.some(([a, b], i) => { const n = RUAS_LIVRES[i + 1]; if (!n) return false; const k = clamp(((x - a) * (n[0] - a) + (y - b) * (n[1] - b)) / ((n[0] - a) ** 2 + (n[1] - b) ** 2), 0, 1); return Math.hypot(x - a - k * (n[0] - a), y - b - k * (n[1] - b)) < 5; });
const da = (g, nome) => { let r; g.scene.traverse((o) => { if (o.isMesh && (o.name === nome || o.material.name === nome || o.parent?.name === nome)) r ??= o; }); return r; };
const lista = plantas.filter(([x, y], i) => !noCaminho(x, y) && Math.hypot(x + 100, y + 125) > 30 && !(Math.abs(x + 37) < 9 && y > -122 && y < -20) && !(CELULAR && i % 2)).map(([x, y]) => ({ x, z: -y, e: 0.72 + sorte() * 0.5, g: sorte() * 6.28, s: 0.8 + sorte() * 0.35 }));
for (const nome of ['tronco', 'folhas']) {
  const o = da(rua, nome), mt = nome === 'folhas' ? new THREE.MeshLambertMaterial({ map: o.material.map, alphaTest: 0.45, side: THREE.DoubleSide }) : new THREE.MeshLambertMaterial({ map: o.material.map });
  if (nome === 'folhas') { mt.alphaTest = 0.3; mt.map.generateMipmaps = false; mt.map.minFilter = THREE.LinearFilter; mt.map.needsUpdate = true; }
  const m = new THREE.InstancedMesh(o.geometry, plano(mt, 'arvores', { sombra: false }), lista.length);
  lista.forEach((a, i) => { m.setMatrixAt(i, mtx.compose(V(a.x, 0.1, a.z), giroQ.setFromAxisAngle(eixoY, a.g), V(a.e * 1.75, a.e, a.e * 1.75))); if (nome === 'folhas') m.setColorAt(i, new THREE.Color(0.86, 1, 0.8).multiplyScalar(a.s)); });
  m.castShadow = true; m.receiveShadow = nome === 'tronco'; m.frustumCulled = false; m.userData.coisa = 'arvores'; cena.add(m); coisas.arvores.push(m); deitar.push([m, 0.7]);
}
// x, y (norte), rumo em graus a partir do norte, modelo. O primeiro é o carro vermelho da esquina
const CARROS = [[97, 92, 195, 'sedan'], [160, 124, 68, 'suv'], [128, 111, 248, 'van'], [108, 40, 160, 'hatchback'], [101, 58, 340, 'taxi'], [62, 60, 27, 'taxi'], [48, 26, 27, 'hatchback'], [72, 92, 207, 'suv'], [20, -48, 200, 'van'],
  [2, -110, 192, 'hatchback'], [-4, -150, 12, 'suv'], [150, 14, 72, 'hatchback'], [196, 28, 252, 'suv'], [212, 110, 341, 'taxi'], [222, 84, 161, 'van'], [100, -112, 65, 'suv'], [160, -91, 245, 'hatchback'], [232, 60, 341, 'suv'], [98, -30, 205, 'van'], [80, -72, 25, 'hatchback'], [118, 150, 24, 'taxi'], [150, 204, 206, 'suv']];
const carros = CARROS.map(([x, y, az, tipo]) => {
  const o = da(rua, 'carro_' + tipo), m = new THREE.Mesh(o.geometry, plano(new THREE.MeshLambertMaterial({ map: o.material.map }), 'carros', { sombra: false }));
  m.position.set(x, 0.16, -y); m.rotation.y = Math.PI - rad(az) + Math.PI; m.castShadow = m.receiveShadow = true; m.userData.coisa = 'carros'; cena.add(m); coisas.carros.push(m); return m;
});

// ---------- longe: as ilhas do delta e a outra margem ----------
const longe = new THREE.Group(); cena.add(longe);
{
  const LADO = 40000, G = 257;   // quadrado centrado 210 m ao sul e 39 m a oeste da chaminé (blender/scripts/sol_horizonte.py)
  const img = await createImageBitmap(await (await fetch('../sol/dados/relevo.png')).blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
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
  m.position.set(-39, 0, 210); longe.add(m); plano(m.material, 'lago');
  const copas = new THREE.InstancedMesh(geoPlanos(4.917, 5.128, -0.05, [0, 60, 120]), new THREE.MeshLambertMaterial({
    map: textura('arvore-01.webp', 1, { glb: false }), alphaTest: 0.3, side: THREE.DoubleSide, color: 0x9aa889 }), mata.length);
  mata.forEach(([x, y, z, r], i) => {
    const e = 2.6 + sorte() * 2.2, l = e * (1.8 + r / 3000);
    copas.setMatrixAt(i, mtx.compose(V(x, y - 1, z), giroQ.setFromAxisAngle(eixoY, sorte() * 6), V(l, e, l)));
  });
  copas.frustumCulled = false; longe.add(copas); soNaVista.push(copas);
}
await Promise.all(espera); porSol('manha');

// ---------- de vista a mapa ----------
const noMapa = Object.fromEntries(Object.keys(coisas).map((k) => [k, k !== 'paradas']));
let comChamine = true;   // sai do mapa quando o aluno vai escolher o símbolo dela
function acertar() {
  const k = M.uMapa.value, chato = lerp(1, 0.0006, k), papel = srgb(PAPEL);
  for (const [o, y] of deitar) { o.scale.y = chato; o.position.y = k * y; }
  for (const m of carros) { const e = lerp(1, 3.2, k); m.scale.set(e, e * chato, e); m.position.y = lerp(0.16, 0.8, k); }   // no papel o carro cresce, para dar para ver
  for (const o of soNaVista) o.visible = k < 0.5;
  for (const p of Object.values(planos)) p.u.value.copy(p.chave === 'papel' || noMapa[p.chave] ? p.cheia : papel);
  for (const c of ['usina', 'predios', 'arvores', 'carros']) coisas[c].forEach((o) => { o.visible = noMapa[c] || k < 0.5; });
  if (!comChamine && k >= 0.5) pecas.Chamine.visible = false;
  M.uComSombra.value = noMapa.sombras ? 1 : 0;
}
acertar();
aoQuadro.push((dt) => { U.uT.value += dt; ceu.position.copy(cam.position); });

const raio = new THREE.Raycaster();
function alturaDoChao(x, z) { raio.set(V(x, 60, z), V(0, -1, 0)); const h = raio.intersectObjects(CHAO.map((n) => pecas[n]).filter(Boolean), false)[0]; return h ? h.point.y : 0; }
function livre(de, para) { const d = para.clone().sub(de), L = d.length(); raio.set(de, d.normalize()); raio.far = L; const h = raio.intersectObjects([...coisas.predios, ...coisas.usina, ...coisas.arvores, ...coisas.carros].filter((o) => o.visible), false).length; raio.far = Infinity; return !h; }
function apontar(ndc) {   // o que está debaixo do dedo
  raio.setFromCamera(ndc, cam); const h = raio.intersectObjects([...glb.scene.children.flatMap((o) => { const l = []; o.traverse((q) => { if (q.isMesh && q.visible) l.push(q); }); return l; }), ...coisas.arvores, ...coisas.carros, agua].filter((o) => o.visible), false)[0];
  return h ? { coisa: h.object.userData.coisa, ponto: h.point } : null;
}
return { gl, tl, pecas, coisas, carros, noMapa, plantas: lista, porSol, alturaDoChao, livre, apontar, virar: (k) => { M.uMapa.value = k; acertar(); }, ligar: (c, s) => { noMapa[c] = s; acertar(); }, chamine: (s) => { comChamine = s; acertar(); }, quanto: () => M.uMapa.value };
}
