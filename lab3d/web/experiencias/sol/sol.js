// O Sol no céu (P-6.6-W2 e E8), refeito. Primeira cena: a Ponta do Gasômetro em bloco, o Sol grande que o aluno arrasta
// e o pôr do sol no Guaíba. Design: notas/design/3d-sol-no-ceu-v2.md. Modelo: blender/scripts/sol_gasometro.py.
// Unidades: metros. Leste = +X, Norte = -Z; origem no pé da chaminé. O tamanho e a distância do Sol são os únicos fora de escala.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { criarPalco, CELULAR } from '../../componentes/visualizador.js';
import { painelMovel } from '../../componentes/painel.js';
import { enquadrar } from '../../componentes/enquadrar.js';

const params = new URLSearchParams(location.search);
if (params.has('cena')) {
  window.__erros = '';
  addEventListener('error', (e) => { window.__erros += e.message + ' | '; });
  addEventListener('unhandledrejection', (e) => { window.__erros += String(e.reason) + ' | '; });
}
const $ = (id) => document.getElementById(id);
const rad = THREE.MathUtils.degToRad, grau = THREE.MathUtils.radToDeg;
const { lerp, clamp, smoothstep } = THREE.MathUtils;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- o Sol: posição pela hora solar, em 30,03° S, em março (declinação 0°) ----------
const LAT = rad(-30.03), DEC = 0, H0 = 5, H1 = 19;
function direcao(t, v = V(0, 0, 0)) {
  const H = rad(15 * (t - 12));
  return v.set(-Math.cos(DEC) * Math.sin(H), Math.sin(LAT) * Math.sin(DEC) + Math.cos(LAT) * Math.cos(DEC) * Math.cos(H),
    -(Math.cos(LAT) * Math.sin(DEC) - Math.sin(LAT) * Math.cos(DEC) * Math.cos(H)));
}

// ---------- palco ----------
const palco = criarPalco($('palco'), { fundo: 0x6f8db0, lente: 38, camera: [-300, 500, 900] });
const { cena, cam, controles, sol, renderer, aoQuadro } = palco;
cam.near = 3; cam.far = 90000; cam.updateProjectionMatrix();
cena.background = null;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;   // a cena só se mexe quando o Sol anda
const hemi = cena.children.find((o) => o.isHemisphereLight);
const LAGO = -2.2;
sol.shadow.mapSize.set(CELULAR ? 2048 : 4096, CELULAR ? 2048 : 4096);
Object.assign(sol.shadow.camera, { left: -330, right: 330, top: 270, bottom: -270, near: 10, far: 1700 });
sol.shadow.camera.updateProjectionMatrix();
sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.5;
cena.add(sol.target);
controles.enablePan = false;
controles.maxPolarAngle = 1.46;

const quadro = enquadrar(palco);
const BLOCO = new THREE.Box3(V(-270, -34, -195), V(215, 140, 205));
const DIR = CELULAR ? V(-0.18, 0.72, 1) : V(-0.34, 0.5, 1);
const ORLA = { pos: V(190, 64, 128), alvo: V(-700, 78, -60), fim: V(-100, 6.5, 122), fimAlvo: V(-700, 52, 122) };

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
  uAlt: { value: 0 }, uNoite: { value: 0 }, uModo: { value: 0 }, uT: { value: 0 },
};
const RUIDO = `
  float ale(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float ru(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*f*(f*(f*6.0-15.0)+10.0);
    return mix(mix(ale(i), ale(i+vec2(1,0)), f.x), mix(ale(i+vec2(0,1)), ale(i+vec2(1,1)), f.x), f.y); }
  float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * ru(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3; a *= 0.5; } return s; }`;
const CEU = `
  uniform vec3 uZen, uHor, uLuz, uSol; uniform float uAlt, uNoite, uModo, uT;` + RUIDO + `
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
    if (d.y < 0.0) c = mix(c, mix(uHor * 0.34, uZen * 0.55, 1.0 - smoothstep(5.0, 24.0, uAlt)) + uZen * 0.1, smoothstep(-0.02, 0.42, -d.y) * (1.0 - uModo));   // o bloco fica solto no ar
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
const aguaBloco = new THREE.Mesh(new THREE.PlaneGeometry(485, 400).rotateX(-Math.PI / 2), matAgua);
aguaBloco.position.set(-27.5, LAGO, 5);
const aguaLonge = new THREE.Mesh(new THREE.CircleGeometry(60000, 96).rotateX(-Math.PI / 2), matAgua);
aguaLonge.position.y = LAGO; aguaLonge.visible = false;
cena.add(aguaBloco, aguaLonge);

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
  Solo: M({ map: textura('solo.webp', 14), color: 0xffe0c8, emissive: 0xffffff }),
  Rocha: M({ map: textura('rocha.webp', 22), color: 0xffffff, emissive: 0xffffff }),
  LagoLado: M({ color: 0x5d93a4, roughness: 0.35, emissive: 0x2d5a68 }),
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
MATERIAL.Solo.emissiveMap = MATERIAL.Solo.map; MATERIAL.Rocha.emissiveMap = MATERIAL.Rocha.map;   // o corte do bloco fica sempre do lado da sombra: ganha um pouco de luz própria
const CHAO = ['Calcada', 'Grama', 'Asfalto', 'Passeio', 'Areia', 'Solo', 'Rocha', 'LagoLado'];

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

// ---------- árvores: três planos cruzados com fotos renderizadas dos modelos da Poly Haven ----------
let semente = 5;
const sorte = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
function geoArvore(w, h, zb) {
  const p = [], uv = [], n = [], ix = [];
  [0, 60, 120].forEach((g, k) => {
    const dx = Math.cos(rad(g)) * w / 2, dz = Math.sin(rad(g)) * w / 2, b = p.length / 3;
    p.push(-dx, zb, dz, dx, zb, -dz, dx, zb + h, -dz, -dx, zb + h, dz);
    uv.push(k / 3, 0, (k + 1) / 3, 0, (k + 1) / 3, 1, k / 3, 1);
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
const semVista = plantas.filter(([x, y]) => !(x < -60 && y < -92 && y > -150));   // vista livre no ponto do pôr do sol
[['arvore-01.webp', 4.917, 5.128, -0.05, 1.55, 0], ['arvore-02.webp', 4.292, 3.47, -0.03, 2.1, 1]].forEach(([arq, w, h, zb, base, par]) => {
  const lista = semVista.filter((_, i) => i % 2 === par);
  const m = new THREE.InstancedMesh(geoArvore(w, h, zb), new THREE.MeshLambertMaterial({
    map: textura(arq, 1, { glb: false }), alphaTest: 0.3, side: THREE.DoubleSide, color: 0xffffff }), lista.length);
  lista.forEach(([x, y], i) => {
    const e = base * (0.8 + sorte() * 0.75);
    m.setMatrixAt(i, mtx.compose(V(x, 0, -y), giroQ.setFromAxisAngle(eixoY, sorte() * 6.28), V(e, e * (0.9 + sorte() * 0.25), e)));
    m.setColorAt(i, cor(0xffffff).multiplyScalar(0.95 + sorte() * 0.5));
  });
  m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
  cena.add(m);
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

// ---------- longe: as ilhas do delta e a outra margem, com relevo SRTM e imagem Sentinel-2 (só na vista da orla) ----------
const longe = new THREE.Group(); longe.visible = false; cena.add(longe);
{
  const LADO = 40000, G = 257;   // quadrado centrado 210 m ao sul e 39 m a oeste da chaminé (blender/scripts/sol_horizonte.py)
  const img = await createImageBitmap(await (await fetch('dados/relevo.png')).blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
  const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height;
  const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(img, 0, 0);
  const d = cx.getImageData(0, 0, img.width, img.height).data;
  const geo = new THREE.PlaneGeometry(LADO, LADO, G - 1, G - 1).rotateX(-Math.PI / 2), p = geo.attributes.position;
  const mata = [];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) - 39, z = p.getZ(i) + 210, r = Math.hypot(x, z), agua = d[i * 4 + 2] > 127;
    const alt = (d[i * 4] * 256 + d[i * 4 + 1]) / 10 - 5;
    p.setY(i, agua || r < 750 ? LAGO - 6 : r < 5000 && x < 0 ? LAGO + 0.8 : Math.max(alt, LAGO + 0.6));   // as ilhas do delta são rasas; o SRTM soma a mata
    if (!agua && x < -200 && r > 750 && r < 9000 && alt < 40) {
      for (let k = 0; k < (r < 4500 ? 9 : 3); k++) mata.push([x + (sorte() - 0.5) * 156, r < 5000 ? LAGO + 0.8 : Math.max(alt, LAGO), z + (sorte() - 0.5) * 156, r]);
    }
  }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: textura('horizonte.webp', 1, { glb: false }) }));
  m.material.map.wrapS = m.material.map.wrapT = THREE.ClampToEdgeWrapping;
  m.position.set(-39, 0, 210); longe.add(m);
  const copas = new THREE.InstancedMesh(geoArvore(4.917, 5.128, -0.05), new THREE.MeshLambertMaterial({
    map: textura('arvore-01.webp', 1, { glb: false }), alphaTest: 0.3, side: THREE.DoubleSide, color: 0x9aa889 }), mata.length);
  mata.forEach(([x, y, z, r], i) => {
    const e = 2.6 + sorte() * 2.2, l = e * (1.8 + r / 3000);
    copas.setMatrixAt(i, mtx.compose(V(x, y - 1, z), giroQ.setFromAxisAngle(eixoY, sorte() * 6), V(l, e, l)));
  });
  copas.frustumCulled = false; longe.add(copas);
}
cena.fog = new THREE.Fog(0xffffff, 600, 15000);

// ---------- o Sol, o arco do dia e as horas ----------
const RAIO_ARCO = 200, RAIO_SOL = 34;
const bola = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.ShaderMaterial({
  toneMapped: false, uniforms: U,
  vertexShader: `varying vec3 vN, vV; void main(){ vec4 m = modelViewMatrix * vec4(position, 1.0);
    vN = normalize(normalMatrix * normal); vV = normalize(-m.xyz); gl_Position = projectionMatrix * m; }`,
  fragmentShader: `varying vec3 vN, vV; uniform float uAlt; void main(){
    float k = pow(clamp(dot(vN, vV), 0.0, 1.0), 0.55), alto = smoothstep(0.0, 18.0, uAlt);
    vec3 centro = mix(vec3(1.0, 0.5, 0.12), vec3(1.0, 0.95, 0.74), alto), borda = mix(vec3(1.0, 0.27, 0.04), vec3(1.0, 0.72, 0.2), alto);
    gl_FragColor = vec4(mix(borda, centro, k), 1.0);
    #include <colorspace_fragment>
  }`,
}));
const halo = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
  toneMapped: false, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...U, uForca: { value: 1 } },
  vertexShader: 'varying vec2 vU; void main(){ vU = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `varying vec2 vU; uniform vec3 uLuz; uniform float uForca; void main(){
    float r = length(vU), b = max(0.0, 1.0 - r);
    gl_FragColor = vec4(uLuz * (0.55 * pow(b, 3.0) + 0.35 * exp(-r * r * 22.0) * step(r, 1.0)) * uForca, 1.0); }`,
}));
halo.renderOrder = 5;
cena.add(bola, halo);

const arco = new THREE.Group(); cena.add(arco);
const pontoDoArco = (t) => direcao(t).multiplyScalar(RAIO_ARCO).add(V(0, LAGO, 0));
class Curva extends THREE.Curve { getPoint(u, v = V(0, 0, 0)) { return v.copy(pontoDoArco(lerp(6, 18, u))); } }
const uFeito = { value: 0 };
const fita = new THREE.Mesh(new THREE.TubeGeometry(new Curva(), 160, 2.6, 10), new THREE.ShaderMaterial({
  toneMapped: false, transparent: true, uniforms: { uFeito, uAlfa: { value: 1 } },
  vertexShader: 'varying float vX; varying vec3 vN; void main(){ vX = uv.x; vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `varying float vX; varying vec3 vN; uniform float uFeito, uAlfa; void main(){
    vec3 c = vX < uFeito ? vec3(1.0, 0.45, 0.04) : vec3(1.0, 0.88, 0.62);
    gl_FragColor = vec4(c * (0.62 + 0.38 * vN.y), uAlfa * (vX < uFeito ? 1.0 : 0.85));
    #include <colorspace_fragment>
  }`,
}));
arco.add(fita);
const contas = [];
for (let h = 6; h <= 18; h++) {
  const c = new THREE.Mesh(new THREE.SphereGeometry(h % 3 ? 4.6 : 7.5, 20, 14), new THREE.MeshBasicMaterial({ color: 0xfff0cf, toneMapped: false, transparent: true }));
  c.position.copy(pontoDoArco(h)); arco.add(c); contas.push(c);
}

// ---------- estado e atualização ----------
let hora = 8.5, modo = 0, alturaSol = 0, mudou = true, tempo = 0;

const rotulos = [];
function rotulo(texto, pos, classe, vale) {
  const el = document.createElement('div'); el.className = 'rotulo ' + classe; el.textContent = texto; $('rotulos').appendChild(el);
  rotulos.push({ el, pos, vale });
}
const noBloco = () => modo < 0.05;
rotulo('Usina do Gasômetro', () => V(0, 122, 0), 'lugar', noBloco);
rotulo('Guaíba', () => V(-165, 4, 135), 'agua', noBloco);
rotulo('Centro', () => V(150, 44, 110), 'lugar', noBloco);
[6, 9, 12, 15, 18].forEach((h) => rotulo(h + 'h', () => pontoDoArco(h).add(V(0, 12, 0)), 'hora', () => noBloco() && Math.abs(hora - h) > 1.05));
rotulo('Sol fora de escala', () => bola.position.clone().addScaledVector(cam.up, bola.scale.x * 1.15), 'sol', () => (modo < 0.05 || modo === 1) && alturaSol > 1 && $('dica').hidden);

const dir = V(0, 1, 0), chaoOrla = ORLA.fim.clone().setY(LAGO);
const relogio = (t) => { const m = Math.round(t * 60); return Math.floor(m / 60) + 'h' + String(m % 60).padStart(2, '0'); };
function parte(t) {
  if (t < 5.8 || t > 18.35) return 'O Sol está abaixo do horizonte. As luzes da cidade estão acesas.';
  if (t < 6.6) return 'O Sol nasce atrás dos prédios do Centro.';
  if (t < 11.5) return 'Manhã. O Sol sobe.';
  if (t <= 12.5) return 'Meio-dia solar. O Sol está no ponto mais alto do dia.';
  if (t < 17.4) return 'Tarde. O Sol desce para o lado do Guaíba.';
  return 'O Sol se põe no Guaíba.';
}
function lugarDoSol(t, v = V(0, 0, 0)) {
  const R = Math.exp(lerp(Math.log(RAIO_ARCO), Math.log(30000), modo));
  return direcao(t, v).multiplyScalar(R).add(V(0, LAGO, 0).lerp(chaoOrla, modo));
}
function acertar() {
  direcao(hora, dir); alturaSol = grau(Math.asin(dir.y));
  climaEm(alturaSol);
  lugarDoSol(hora, bola.position);
  const R = Math.exp(lerp(Math.log(RAIO_ARCO), Math.log(30000), modo));
  bola.scale.setScalar(R * lerp(RAIO_SOL / RAIO_ARCO, Math.tan(rad(4.4)), modo));
  bola.visible = alturaSol > -12;
  halo.position.copy(bola.position); halo.scale.setScalar(bola.scale.x * 5.2);
  halo.material.uniforms.uForca.value = smoothstep(alturaSol, -7, 2) * lerp(0.5, 0.42, smoothstep(alturaSol, 2, 20));
  U.uSol.value.copy(dir); U.uPosSol.value.copy(bola.position); U.uAlt.value = alturaSol; U.uNoite.value = clima.noite; U.uModo.value = modo;
  sol.position.copy(dir).multiplyScalar(850).setY(Math.max(dir.y, 0.03) * 850); sol.color.copy(clima.luz); sol.intensity = clima.forca * 1.5;
  hemi.color.copy(clima.amb); hemi.groundColor.copy(clima.hor).multiplyScalar(0.85); hemi.intensity = clima.fAmb * 2.3;
  cena.fog.color.copy(clima.hor).lerp(clima.zen, 0.25);
  const n = clima.noite;
  MATERIAL.Predios.emissiveIntensity = n * 1.5; MATERIAL.Lampadas.emissiveIntensity = n * 4; MATERIAL.UsinaJanela.emissiveIntensity = n * 1.1;
  MATERIAL.UsinaPilastra.emissiveIntensity = n * 0.16; MATERIAL.UsinaParede.emissiveIntensity = n * 0.07;
  for (const k of ['Solo', 'Rocha', 'LagoLado']) MATERIAL[k].emissiveIntensity = lerp(0.75, 0.14, n);
  luzesUsina.forEach((p) => { p.intensity = n * 900; });
  uFeito.value = (hora - 6) / 12;
  contas.forEach((c, i) => c.material.color.set(i + 6 <= hora ? 0xff9c1f : 0xfff0cf));
  const alfa = clamp(1 - modo * 6, 0, 1);
  arco.visible = alfa > 0; fita.material.uniforms.uAlfa.value = alfa; contas.forEach((c) => { c.material.opacity = alfa; });
  const l = modo > 0.02;
  longe.visible = aguaLonge.visible = l; aguaBloco.visible = !l;
  for (const k of ['Solo', 'Rocha', 'LagoLado']) pecas[k].visible = !l;
  $('hora-txt').textContent = relogio(hora); $('hora').value = hora;
  const frase = parte(hora); if ($('conta').textContent !== frase) $('conta').textContent = frase;
  renderer.shadowMap.needsUpdate = true;
}
const porHora = (t) => { hora = clamp(t, H0, H1); mudou = true; };

// ---------- câmera ----------
let viagem = 0;
const suave = (k) => k * k * (3 - 2 * k);
function animar(seg, passo) {
  const eu = ++viagem; let t = 0;
  return new Promise((fim) => {
    const f = (dt) => {
      if (eu === viagem) { t = Math.min(1, t + dt / seg); passo(t); if (t < 1) return; }
      queueMicrotask(() => aoQuadro.splice(aoQuadro.indexOf(f), 1)); fim(eu === viagem);
    };
    aoQuadro.push(f);
  });
}
const vistaBloco = () => quadro.vista(DIR, BLOCO, 1.0);
function porCam(v) { cam.position.copy(v.pos); controles.target.copy(v.alvo); }
function limites() {
  const b = modo < 0.5;
  controles.enabled = b; controles.minDistance = b ? 180 : 1; controles.maxDistance = b ? (CELULAR ? 3600 : 2200) : 5000;
  controles.maxPolarAngle = b ? 1.46 : 3;
}
function botoes() {
  $('por').textContent = modo > 0.5 ? 'Voltar ao bloco' : 'Ver o pôr do sol da orla';
  $('vista').hidden = modo > 0.5;
}
async function irAoBloco() {
  const p0 = cam.position.clone(), a0 = controles.target.clone(), m0 = modo, h0 = hora, v = vistaBloco();
  controles.enabled = false; controles.maxDistance = 1e5; controles.minDistance = 1;
  const ok = await animar(2.6, (k) => {
    k = suave(k); modo = m0 * (1 - k); if (m0) hora = lerp(h0, Math.min(h0, 16.5), k);
    cam.position.lerpVectors(p0, v.pos, k); controles.target.lerpVectors(a0, v.alvo, k); mudou = true;
  });
  if (ok) { modo = 0; limites(); botoes(); mudou = true; }
}
async function porDoSol() {
  const p0 = cam.position.clone(), a0 = controles.target.clone(), h0 = hora;
  controles.enabled = false; controles.maxDistance = 1e5; controles.minDistance = 1; controles.maxPolarAngle = 3;
  const ok = await animar(4.2, (k) => {
    k = suave(k); modo = k; hora = lerp(h0, 17.05, k); mudou = true;
    cam.position.lerpVectors(p0, ORLA.pos, k); controles.target.lerpVectors(a0, ORLA.alvo, k);
  });
  if (!ok) return;
  modo = 1; limites(); botoes();
  await animar(19, (k) => {
    hora = lerp(17.05, 18.62, k); mudou = true;
    const c = suave(clamp((k - 0.12) / 0.5, 0, 1));
    cam.position.lerpVectors(ORLA.pos, ORLA.fim, c); controles.target.lerpVectors(ORLA.alvo, ORLA.fimAlvo, c);
  });
}

// ---------- arrastar o próprio Sol ----------
const tela = renderer.domElement, proj = V(0, 0, 0);
let pega = null;
const naTela = (p) => { proj.copy(p).project(cam); return [(proj.x + 1) / 2 * tela.clientWidth, (1 - proj.y) / 2 * tela.clientHeight]; };
function noSol(ev) {
  if (!bola.visible) return false;
  const [x, y] = naTela(bola.position), b = naTela(bola.position.clone().addScaledVector(V(0, 1, 0).applyQuaternion(cam.quaternion), bola.scale.x));
  return Math.hypot(ev.offsetX - x, ev.offsetY - y) < Math.max(34, Math.hypot(b[0] - x, b[1] - y) * 1.35);
}
const palcoEl = $('palco');   // escuta antes da câmera, que está presa ao canvas
palcoEl.addEventListener('pointerdown', (ev) => {
  if (!noSol(ev)) return;
  ev.stopPropagation(); ev.preventDefault();
  viagem++;
  const [x, y] = naTela(bola.position);
  pega = { id: ev.pointerId, dx: x - ev.offsetX, dy: y - ev.offsetY };
  try { tela.setPointerCapture(ev.pointerId); } catch { /* ponteiro simulado */ }
  tela.style.cursor = 'grabbing'; $('dica').hidden = true;
}, true);
palcoEl.addEventListener('pointermove', (ev) => {
  if (!pega) { tela.style.cursor = noSol(ev) ? 'grab' : ''; return; }
  if (ev.pointerId !== pega.id) return;
  ev.stopPropagation();
  const x = ev.offsetX + pega.dx, y = ev.offsetY + pega.dy;
  let melhor = hora, menor = Infinity;
  for (let t = Math.max(H0, hora - 2.5); t <= Math.min(H1, hora + 2.5); t += 0.025) {   // o ponto do arco mais perto do dedo
    const [a, b] = naTela(lugarDoSol(t)), q = (a - x) ** 2 + (b - y) ** 2;
    if (q < menor) { menor = q; melhor = t; }
  }
  porHora(melhor);
}, true);
const largar = (ev) => { if (pega && ev.pointerId === pega.id) { pega = null; tela.style.cursor = ''; } };
palcoEl.addEventListener('pointerup', largar, true); palcoEl.addEventListener('pointercancel', largar, true);

// ---------- controles do painel ----------
painelMovel({
  pc: '<b>Sol:</b> clique nele e arraste. <b>Girar a vista:</b> arraste fora do Sol. <b>Aproximar:</b> roda do mouse.',
  celular: '<b>Sol:</b> arraste com um dedo. <b>Girar a vista:</b> arraste fora do Sol. <b>Aproximar:</b> dois dedos.',
});
$('hora').addEventListener('input', (e) => { if (modo > 0.5) viagem++; porHora(+e.target.value); $('dica').hidden = true; });
$('por').addEventListener('click', () => { $('dica').hidden = true; if (modo > 0.5) irAoBloco(); else porDoSol(); });
$('vista').addEventListener('click', irAoBloco);
$('recolher').addEventListener('click', () => { const r = document.body.classList.toggle('recolhido'); $('recolher').textContent = r ? 'Abrir ▴' : 'Recolher ▾'; });
const sons = [['rio.mp3', 0.16], ['vento.mp3', 0.1]].map(([n, v]) => { const a = new Audio('media/sons/' + n); a.loop = true; a.volume = v; return a; });
let comSom = true;
const tocar = () => { if (comSom && !document.hidden) sons.forEach((a) => a.play().catch(() => {})); };
addEventListener('pointerdown', tocar, { once: true });
document.addEventListener('visibilitychange', () => { if (document.hidden) sons.forEach((a) => a.pause()); else if (navigator.userActivation?.hasBeenActive) tocar(); });
$('som').addEventListener('click', () => {
  comSom = !comSom; $('som').textContent = comSom ? 'Som ligado' : 'Som desligado'; $('som').setAttribute('aria-pressed', comSom);
  if (comSom) tocar(); else sons.forEach((a) => a.pause());
});

aoQuadro.push((dt) => {
  tempo += dt; U.uT.value = tempo;
  if (mudou) { mudou = false; acertar(); }
  ceu.position.copy(cam.position); halo.quaternion.copy(cam.quaternion);
  const w = tela.clientWidth, h = tela.clientHeight;
  for (const r of rotulos) {
    const [x, y] = naTela(r.pos()), ver = r.vale() && proj.z < 1 && y > 60 && y < h;
    r.el.style.opacity = ver ? 1 : 0;
    if (ver) r.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`;
  }
  if (!$('dica').hidden) { const [x, y] = naTela(bola.position); $('dica').style.transform = `translate(${clamp(x, 90, w - 90)}px, ${y}px) translate(-50%, ${CELULAR ? 30 : 46}px)`; }
});

await Promise.all(espera);
porCam(vistaBloco()); limites(); botoes();
addEventListener('resize', () => { if (modo === 0 && !pega) porCam(vistaBloco()); });
// ?cena=bloco|orla&hora=17.8: abre já num momento, para conferência
if (params.has('hora')) hora = +params.get('hora');
if (params.get('cena') === 'orla') { modo = 1; limites(); botoes(); porCam(params.has('drone') ? ORLA : { pos: ORLA.fim, alvo: ORLA.fimAlvo }); $('dica').hidden = true; }
if (params.has('cam')) { cam.position.set(...params.get('cam').split(',').map(Number)); controles.target.set(...params.get('alvo').split(',').map(Number)); }
if (params.has('depurar')) window.__sol = { porHora, porDoSol, irAoBloco, get hora() { return hora; }, get modo() { return modo; }, naTela: () => naTela(bola.position), renderer };
acertar();
setTimeout(() => { window.pronto = true; $('carga').remove(); }, 60);
