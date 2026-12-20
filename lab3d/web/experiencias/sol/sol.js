// O Sol no céu (P-6.6-W2 e E8): estaca e Hu na Orla do Guaíba, Porto Alegre. O aluno arrasta a hora solar, vê a sombra
// girar, abre o braço direito do Hu para o nascente e troca o mês. No EM, compara Porto Alegre e Manaus em dezembro.
// Design: notas/design/3d-sol-no-ceu.md. Horizonte: blender/scripts/sol_horizonte.py.
// Unidades: metros. Leste = +X, Norte = -Z, a estaca na origem. O Guaíba fica a oeste.
import * as THREE from 'three';
import { Sky } from 'three/addons/objects/Sky.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { criarPalco, CELULAR } from '../../componentes/visualizador.js';
import { painelMovel } from '../../componentes/painel.js';

const params = new URLSearchParams(location.search);
if (params.has('cena')) {
  window.__erros = '';
  addEventListener('error', (e) => { window.__erros += e.message + ' | '; });
  addEventListener('unhandledrejection', (e) => { window.__erros += String(e.reason) + ' | '; });
}
const EM = (params.get('etapa') || 'sol').endsWith('-m');
const LAB = 'sol';
const $ = (id) => document.getElementById(id);
const rad = THREE.MathUtils.degToRad, grau = THREE.MathUtils.radToDeg;
const virgula = (x, c = 1) => x.toFixed(c).replace('.', ',');

// ---------- o Sol ----------
// Posição do Sol pela hora solar (ângulo horário), pela latitude e pela declinação do Sol no dia. Sem refração.
// Declinação: 0° no equinócio de março, +23,44° no solstício de junho, -23,44° no de dezembro.
const LUGAR = {
  poa: { nome: 'Porto Alegre', lat: -30.03 },
  manaus: { nome: 'Manaus', lat: -3.1 },
};
const MESES = {
  marco: { nome: 'março', dec: 0, cor: 0xfff1c9, css: '' },
  junho: { nome: 'junho', dec: 23.44, cor: 0x9fd3ff, css: 'junho' },
  dezembro: { nome: 'dezembro', dec: -23.44, cor: 0xffb38a, css: 'dezembro' },
};
function solEm(t, lat, dec) {
  const H = rad(15 * (t - 12)), f = rad(lat), d = rad(dec);
  const leste = -Math.cos(d) * Math.sin(H);
  const norte = Math.cos(f) * Math.sin(d) - Math.sin(f) * Math.cos(d) * Math.cos(H);
  const alto = Math.sin(f) * Math.sin(d) + Math.cos(f) * Math.cos(d) * Math.cos(H);
  return { alt: grau(Math.asin(alto)), az: (grau(Math.atan2(leste, norte)) + 360) % 360, dir: new THREE.Vector3(leste, alto, -norte) };
}
function nascer(lat, dec) {   // hora solar do nascer e do pôr
  const h0 = grau(Math.acos(-Math.tan(rad(lat)) * Math.tan(rad(dec)))) / 15;
  return { nasce: 12 - h0, poe: 12 + h0 };
}
const sombraDe = (s, h = 1) => new THREE.Vector3(-s.dir.x / s.dir.y * h, 0, -s.dir.z / s.dir.y * h);
const difAng = (a, b) => ((a - b + 540) % 360) - 180;
function rumo(az) {
  const n = ['norte', 'nordeste', 'leste', 'sudeste', 'sul', 'sudoeste', 'oeste', 'noroeste'];
  return n[Math.round(az / 45) % 8];
}

// ---------- palco ----------
const palco = criarPalco($('palco'), {
  fundo: 0x6f8db0, lente: CELULAR ? 58 : 50,
  camera: CELULAR ? [3.2, 4.6, 9.4] : [4.2, 3.3, 7.0], alvo: CELULAR ? [0.3, 1.0, -1.4] : [0.5, 1.05, -1.3],
});
const { cena, cam, controles, sol, renderer, aoQuadro } = palco;
cam.near = 0.05; cam.far = 80000; cam.updateProjectionMatrix();
renderer.toneMappingExposure = 0.62;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
controles.enablePan = false;
controles.minDistance = 2.5;
controles.maxDistance = 22;
controles.maxPolarAngle = 1.5;
const VISTA0 = { pos: cam.position.clone(), alvo: controles.target.clone() };
// no celular em pé o painel cobre a parte de baixo: a imagem sobe
function deslocar() {
  const w = renderer.domElement.clientWidth, h = renderer.domElement.clientHeight;
  if (CELULAR && h > w) cam.setViewOffset(w, h, 0, h * 0.2, w, h);
  else if (w >= 900) cam.setViewOffset(w, h, Math.min(200, w * 0.17), 0, w, h);   // o painel fica à direita
  else cam.clearViewOffset();
  cam.updateProjectionMatrix();
}
new ResizeObserver(deslocar).observe($('palco'));
const hemi = cena.children.find((o) => o.isHemisphereLight);
sol.shadow.mapSize.set(CELULAR ? 1024 : 2048, CELULAR ? 1024 : 2048);
Object.assign(sol.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 70 });
sol.shadow.camera.updateProjectionMatrix();
sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.02;
sol.target.position.set(0, 0, -1.3);
cena.add(sol.target);

// céu físico do three.js; o mesmo céu, numa cena à parte, vira a luz ambiente e o reflexo da água
const ceu = new Sky();
ceu.scale.setScalar(60000);
ceu.material.uniforms.turbidity.value = 4;
ceu.material.uniforms.rayleigh.value = 1.4;
ceu.material.uniforms.mieCoefficient.value = 0.004;
ceu.material.uniforms.mieDirectionalG.value = 0.8;
cena.add(ceu);
const cenaCeu = new THREE.Scene();
const ceu2 = new Sky(); ceu2.material = ceu.material; ceu2.scale.setScalar(50);   // dentro do alcance da câmera do PMREM
cenaCeu.add(ceu2);
const pmrem = new THREE.PMREMGenerator(renderer);
let alvoEnv = null;
cena.fog = new THREE.Fog(0xb9c9d8, 3000, 45000);

// ---------- texturas ----------
const tl = new THREE.TextureLoader();
const textura = (url, rep = 1, cor = true) => {
  const t = tl.load(url);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep);
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  if (cor) t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

// ---------- horizonte: relevo SRTM e imagem Sentinel-2 num quadrado de 40 km ----------
const LADO = 40000, GRADE = 257;
const X_ORLA = -9;          // a beira do calçadão, 9 m a oeste da estaca
const NIVEL = -1.3;         // o Guaíba, abaixo do calçadão
const CURVA = (d) => (d * d) / (2 * 6371000) * 0.87;   // queda da curvatura da Terra, com a refração padrão
async function lerRelevo() {
  const img = await createImageBitmap(await (await fetch('dados/relevo.png')).blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
  const cv = new OffscreenCanvas(img.width, img.height);
  const cx = cv.getContext('2d', { willReadFrequently: true });
  cx.drawImage(img, 0, 0);
  const d = cx.getImageData(0, 0, img.width, img.height).data;
  const alt = new Float32Array(img.width * img.height), agua = new Uint8Array(img.width * img.height);
  for (let i = 0; i < alt.length; i++) { alt[i] = (d[i * 4] * 256 + d[i * 4 + 1]) / 10; agua[i] = d[i * 4 + 2] > 127 ? 1 : 0; }
  return { alt, agua };
}
const relevo = await lerRelevo();
const ALT0 = 5;     // altitude da orla, em metros: o SRTM soma prédios e árvores, então o valor do meio da grade não serve
const geoT = new THREE.PlaneGeometry(LADO, LADO, GRADE - 1, GRADE - 1).rotateX(-Math.PI / 2);
{
  const p = geoT.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x, z);
    let y = relevo.agua[i] ? NIVEL - 4 : Math.max(relevo.alt[i] - ALT0, NIVEL + 0.4);
    if (d < 700) y = x < X_ORLA ? NIVEL - 4 : Math.min(y, -0.3) * THREE.MathUtils.smoothstep(d, 400, 700) - 0.3 * (1 - THREE.MathUtils.smoothstep(d, 400, 700));
    p.setY(i, y - CURVA(d));
  }
  geoT.computeVertexNormals();
}
const terreno = new THREE.Mesh(geoT, new THREE.MeshLambertMaterial({ map: textura('media/horizonte.webp') }));
terreno.material.map.wrapS = terreno.material.map.wrapT = THREE.ClampToEdgeWrapping;
cena.add(terreno);
const geoA = new THREE.PlaneGeometry(LADO, LADO, 96, 96).rotateX(-Math.PI / 2);
{
  const p = geoA.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, NIVEL - CURVA(Math.hypot(p.getX(i), p.getZ(i))));
  geoA.computeVertexNormals();
}
const agua = new THREE.Mesh(geoA, new THREE.MeshStandardMaterial({ color: 0x5a5440, roughness: 0.22, metalness: 0, envMapIntensity: 0.7 }));
agua.receiveShadow = true;
cena.add(agua);

// ---------- a orla: gramado, calçadão e a mureta da beira ----------
const orla = new THREE.Group();
cena.add(orla);
const FAIXA = 7;
const grama = new THREE.Mesh(new THREE.PlaneGeometry(600, 600).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({
  map: textura('media/grama-cor.webp', 300), normalMap: textura('media/grama-normal.webp', 300, false), roughness: 0.95, color: 0xf2f4e4,
}));
grama.position.set(X_ORLA + FAIXA + 300, 0, 0);
grama.receiveShadow = true;
const calcada = new THREE.Mesh(new THREE.PlaneGeometry(FAIXA, 600).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({
  map: textura('media/calcada-cor.webp', 1), normalMap: textura('media/calcada-normal.webp', 1, false), roughness: 0.9, color: 0xe6e1d6,
}));
for (const t of [calcada.material.map, calcada.material.normalMap]) t.repeat.set(FAIXA / 4, 150);
calcada.position.set(X_ORLA + FAIXA / 2, 0.005, 0);
calcada.receiveShadow = true;
const mureta = new THREE.Mesh(new THREE.BoxGeometry(0.35, -NIVEL + 0.5, 600), new THREE.MeshStandardMaterial({ color: 0xb9b3a8, roughness: 0.85 }));
mureta.position.set(X_ORLA - 0.175, (NIVEL + 0.5) / 2, 0);
mureta.receiveShadow = true;
orla.add(grama, calcada, mureta);
// Manaus (EM): campo aberto, sem a paisagem de Porto Alegre
const campo = new THREE.Mesh(new THREE.CircleGeometry(20000, 64).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({
  map: textura('media/grama-cor.webp', 10000), roughness: 0.95, color: 0xc5cbb4,
}));
campo.receiveShadow = true;
campo.visible = false;
cena.add(campo);

// ---------- a estaca de 1 m, o caminho do Sol e o rastro da sombra ----------
const estaca = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.05, 1, 12), new THREE.MeshStandardMaterial({ map: textura('media/estaca-cor.webp', 1), roughness: 0.9 }));
estaca.position.y = 0.5;
estaca.castShadow = true;
cena.add(estaca);
const TOPO = new THREE.Vector3(0, 1, 0);
const RD = 3.2;            // raio do céu desenhado em volta da ponta da estaca
const linhaHoriz = new THREE.LineLoop(
  new THREE.BufferGeometry().setFromPoints(Array.from({ length: 96 }, (_, i) => new THREE.Vector3(Math.cos(i / 96 * 2 * Math.PI) * RD, 1, Math.sin(i / 96 * 2 * Math.PI) * RD))),
  new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 }));
cena.add(linhaHoriz);
const marcaSol = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 12), new THREE.MeshBasicMaterial({ color: 0xffe08a, toneMapped: false }));
cena.add(marcaSol);
const raio = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]),
  new THREE.LineDashedMaterial({ color: 0xffe08a, dashSize: 0.08, gapSize: 0.06, transparent: true, opacity: 0.9 }));
cena.add(raio);
const arcos = {};
function arco(mes, lat) {
  const k = mes + lat;
  if (arcos[k]) return arcos[k];
  const { nasce, poe } = nascer(lat, MESES[mes].dec);
  const pts = [];
  for (let t = nasce; t <= poe + 1e-6; t += (poe - nasce) / 80) pts.push(TOPO.clone().addScaledVector(solEm(t, lat, MESES[mes].dec).dir, RD));
  const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),
    new THREE.LineDashedMaterial({ color: MESES[mes].cor, dashSize: 0.1, gapSize: 0.09, transparent: true, opacity: 0.85 }));
  l.computeLineDistances();
  cena.add(l);
  return (arcos[k] = l);
}
const pontos = new THREE.Group();
cena.add(pontos);
const geoPonto = new THREE.CircleGeometry(0.045, 16).rotateX(-Math.PI / 2);
const geoAnel = new THREE.RingGeometry(0.07, 0.095, 24).rotateX(-Math.PI / 2);
const feitos = new Set();
function pontoDaHora(mes, lat, h) {
  const k = `${mes}${lat}-${h}`;
  if (feitos.has(k)) return;
  const s = solEm(h, lat, MESES[mes].dec);
  if (s.alt < 4) return;
  const p = sombraDe(s);
  if (p.length() > 6) return;
  feitos.add(k);
  const g = new THREE.Group();
  g.position.copy(p).setY(0.012);
  g.add(new THREE.Mesh(geoPonto, new THREE.MeshBasicMaterial({ color: mes === 'marco' ? 0x1a1f2a : MESES[mes].cor })));
  if (h === 12) g.add(new THREE.Mesh(geoAnel, new THREE.MeshBasicMaterial({ color: 0xffd27a })));
  g.userData = { mes, lat };
  pontos.add(g);
}

// ---------- marcas no horizonte desenhado ----------
const geoMarca = new THREE.CylinderGeometry(0.018, 0.018, 0.34, 8);
function marcaNoAnel(az, cor) {
  const m = new THREE.Mesh(geoMarca, new THREE.MeshBasicMaterial({ color: cor, toneMapped: false }));
  m.position.set(Math.sin(rad(az)) * RD, 1.17, -Math.cos(rad(az)) * RD);
  cena.add(m);
  return m;
}
// seta vermelha no chão: a resposta errada, desenhada no mundo
const seta = new THREE.Group();
{
  const mat = new THREE.MeshBasicMaterial({ color: 0xe0453a });
  const haste = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 1.2).rotateX(-Math.PI / 2), mat);
  haste.position.z = -0.6;
  const ponta = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.25, 3).rotateX(-Math.PI / 2), mat);
  ponta.scale.y = 0.15; ponta.position.z = -1.3;
  seta.add(haste, ponta);
  seta.position.y = 0.02;
  seta.visible = false;
  cena.add(seta);
}
function mostrarSeta(az) { seta.rotation.y = -rad(az); seta.visible = true; }

// ---------- rótulos ----------
const rotulos = [];
function rotulo(texto, pos, classe = '') {
  const el = document.createElement('div');
  el.className = 'rotulo ' + classe; el.textContent = texto;
  $('rotulos').appendChild(el);
  const r = { el, pos: pos.clone(), ligado: true };
  rotulos.push(r);
  return r;
}
const vtmp = new THREE.Vector3();
aoQuadro.push(() => {
  const w = renderer.domElement.clientWidth, h = renderer.domElement.clientHeight;
  for (const r of rotulos) {
    vtmp.copy(r.pos).project(cam);
    const fora = !r.ligado || vtmp.z > 1 || Math.abs(vtmp.x) > 1.1 || Math.abs(vtmp.y) > 1.1;
    r.el.style.display = fora ? 'none' : '';
    if (!fora) r.el.style.translate = `${(vtmp.x + 1) / 2 * w}px ${(1 - vtmp.y) / 2 * h}px`;
  }
});

// ---------- o Hu ----------
const HU_POS = new THREE.Vector3(0, 0, -2.6);
const HU = { g: new THREE.Group(), telas: [], ombros: [], abrir: 0, alvoAbrir: 0 };
HU.g.position.copy(HU_POS);
cena.add(HU.g);
{
  const draco = new DRACOLoader().setDecoderPath('../../vendor/three-0.170.0/addons/libs/draco/gltf/');
  const gltf = await new GLTFLoader().setDRACOLoader(draco).loadAsync('../../modelos/hu-parado.glb');
  const m = gltf.scene;
  m.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = true; o.receiveShadow = true;
    for (const mt of [o.material].flat()) if (mt.name.startsWith('rosto')) HU.telas.push(mt);
  });
  const caixa = new THREE.Box3().setFromObject(m);
  const s = 1.2 / (caixa.max.y - caixa.min.y);
  m.scale.setScalar(s);
  m.position.set(-(caixa.min.x + caixa.max.x) / 2 * s, -caixa.min.y * s, -(caixa.min.z + caixa.max.z) / 2 * s);
  HU.g.add(m);
  // braços: o direito do Hu (D) fica em x negativo e o Hu olha para +Z; girar o ombro em Z abre o braço para o lado
  // No modelo parado o tronco fica um pouco virado: a linha dos ombros é alinhada com o eixo X (o direito em -X).
  for (const nome of ['Art_cotovelo_D', 'Art_cotovelo_E']) m.getObjectByName(nome)?.quaternion.identity();
  HU.g.updateMatrixWorld(true);
  {
    const pD = HU.g.worldToLocal(m.getObjectByName('Art_ombro_D').getWorldPosition(new THREE.Vector3()));
    const pE = HU.g.worldToLocal(m.getObjectByName('Art_ombro_E').getWorldPosition(new THREE.Vector3()));
    const linha = pD.sub(pE).setY(0).normalize();
    m.quaternion.premultiply(new THREE.Quaternion().setFromUnitVectors(linha, new THREE.Vector3(-1, 0, 0)));
    m.position.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(linha, new THREE.Vector3(-1, 0, 0)));
    HU.g.updateMatrixWorld(true);
    const cx = new THREE.Box3().setFromObject(m).getCenter(new THREE.Vector3());
    const local = HU.g.worldToLocal(cx);
    m.position.x -= local.x; m.position.z -= local.z;
    HU.g.updateMatrixWorld(true);
  }
  // O braço pendurado vem um pouco para a frente: depois de abrir, a pose é corrigida para o braço sair reto para o lado.
  const qG = HU.g.getWorldQuaternion(new THREE.Quaternion()).invert();
  for (const [lado, s] of [[-1, 'D'], [1, 'E']]) {
    const o = m.getObjectByName('Art_ombro_' + s), pulso = m.getObjectByName('Art_pulso_' + s);
    if (!o || !pulso) continue;
    const q0 = o.quaternion.clone();
    const qAbre = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), lado * Math.PI / 2);
    o.quaternion.copy(qAbre);
    HU.g.updateMatrixWorld(true);
    const d = HU.g.worldToLocal(pulso.getWorldPosition(new THREE.Vector3())).sub(HU.g.worldToLocal(o.getWorldPosition(new THREE.Vector3())));
    d.y = 0; d.normalize();
    const qc = new THREE.Quaternion().setFromUnitVectors(d, new THREE.Vector3(lado, 0, 0));
    const qPai = qG.clone().multiply(o.parent.getWorldQuaternion(new THREE.Quaternion()));
    const aberto = qPai.clone().invert().multiply(qc).multiply(qPai).multiply(qAbre);
    o.quaternion.copy(q0);
    HU.ombros.push({ o, pulso, lado, q0, aberto });
  }
}
aoQuadro.push((dt) => {
  HU.abrir += (HU.alvoAbrir - HU.abrir) * Math.min(1, dt * 5);
  for (const b of HU.ombros) b.o.quaternion.copy(b.q0).slerp(b.aberto, HU.abrir);
});
const ROSTOS = {};
async function expressao(n) {   // 0 neutra, 1 feliz, 4 curioso, 5 preocupado, 7 confuso
  if (!ROSTOS[n]) {
    ROSTOS[n] = await tl.loadAsync(`../../modelos/hu-rosto-${n}.webp`);
    ROSTOS[n].flipY = false; ROSTOS[n].colorSpace = THREE.SRGBColorSpace;
  }
  for (const m of HU.telas) { m.map = ROSTOS[n]; m.emissiveMap = ROSTOS[n]; m.emissive.set(0xffffff); m.emissiveIntensity = 0.25; m.needsUpdate = true; }
}
await expressao(0);
// o braço que aponta: azimute do braço direito e do esquerdo, com o Hu girado de y
const azBraco = (lado) => {   // lado = -1: o braço direito; mede o braço de verdade, do ombro ao pulso
  const b = HU.ombros.find((x) => x.lado === lado);
  const v = new THREE.Vector3(lado, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), HU.g.rotation.y);
  if (b && HU.abrir > 0.9) {
    HU.g.updateMatrixWorld(true);
    v.copy(b.pulso.getWorldPosition(new THREE.Vector3())).sub(b.o.getWorldPosition(new THREE.Vector3()));
  }
  return (grau(Math.atan2(v.x, -v.z)) + 360) % 360;
};
let alvoGiro = null;
aoQuadro.push((dt) => {
  if (alvoGiro == null) return;
  const d = alvoGiro - HU.g.rotation.y;
  HU.g.rotation.y += Math.abs(d) < 0.002 ? d : d * Math.min(1, dt * 8);
  if (Math.abs(d) < 0.002) alvoGiro = null;
});
// área de toque em volta do Hu, para girá-lo com o dedo
const pegaHu = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 1.4, 16), new THREE.MeshBasicMaterial({ visible: false }));
pegaHu.position.set(HU_POS.x, 0.7, HU_POS.z);
cena.add(pegaHu);

// ---------- a rosa dos ventos em volta dos pés do Hu ----------
const rosa = new THREE.Group();
rosa.position.set(HU_POS.x, 0.015, HU_POS.z);
rosa.visible = false;
cena.add(rosa);
const RR = 1.3;
const matRosa = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 });
rosa.add(new THREE.Mesh(new THREE.RingGeometry(RR - 0.03, RR, 64).rotateX(-Math.PI / 2), matRosa));
const linhaNS = new THREE.Mesh(new THREE.PlaneGeometry(0.035, RR * 2 + 2.9).rotateX(-Math.PI / 2), matRosa);
linhaNS.position.z = 1.45;     // passa pela estaca e segue para o sul
const linhaLO = new THREE.Mesh(new THREE.PlaneGeometry(RR * 2, 0.035).rotateX(-Math.PI / 2), matRosa);
const pontaN = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.22, 3).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xe0453a }));
pontaN.scale.y = 0.12; pontaN.position.z = -RR - 0.1;
rosa.add(linhaNS, linhaLO, pontaN);
const LETRAS = [['N', 0, 'norte'], ['L', 90, ''], ['S', 180, ''], ['O', 270, '']];
const letras = LETRAS.map(([t, az, c]) => ({ az, r: rotulo(t, new THREE.Vector3(), 'letra ' + c) }));
const graus = EM ? LETRAS.map(([, az]) => ({ az, r: rotulo(`${az}°`, new THREE.Vector3(), 'letra grau') })) : [];
let rosaGiro = 0;
function mostrarRosa(giro, lig = true) {   // giro: para onde aponta o N da rosa (azimute verdadeiro)
  rosa.visible = lig; rosaGiro = giro;
  rosa.rotation.y = -rad(giro);
  for (const l of [...letras, ...graus]) {
    const a = rad(l.az + giro);
    l.r.pos.set(HU_POS.x + Math.sin(a) * (RR + 0.28), 0.05, HU_POS.z - Math.cos(a) * (RR + 0.28));
    l.r.ligado = lig;
  }
}
mostrarRosa(0, false);

// ---------- estado da hora ----------
const estado = { t: 5.7, mes: 'marco', lugar: 'poa', min: 99, max: 0 };
const marcas = {};   // nascer de cada mês no horizonte desenhado
let aoHora = null;
const hora = $('hora');
function textoHora(t) {
  let h = Math.floor(t), m = Math.round((t - h) * 60 / 5) * 5;
  if (m === 60) { h++; m = 0; }
  return `${h}h${String(m).padStart(2, '0')}`;
}
let tEnv = -1, mesEnv = '';
function atualizarCeu(forcar = false) {
  const lat = LUGAR[estado.lugar].lat, s = solEm(estado.t, lat, MESES[estado.mes].dec);
  ceu.material.uniforms.sunPosition.value.copy(s.dir);
  const dia = THREE.MathUtils.smoothstep(s.alt, -6, 10);
  const baixo = 1 - THREE.MathUtils.smoothstep(s.alt, 2, 25);
  sol.position.copy(sol.target.position).addScaledVector(s.dir, 30);
  sol.intensity = 5 * THREE.MathUtils.smoothstep(s.alt, -0.5, 8);
  sol.color.setHSL(0.09, 0.9 * baixo + 0.15, 0.5 + 0.38 * (1 - baixo));
  hemi.intensity = 0.12 + 0.45 * dia;
  hemi.color.setHSL(0.6, 0.4, 0.55 + 0.25 * dia);
  cena.fog.color.setRGB(0.12 + 0.55 * dia + 0.15 * baixo * dia, 0.15 + 0.6 * dia, 0.22 + 0.62 * dia - 0.1 * baixo * dia, THREE.SRGBColorSpace);
  renderer.toneMappingExposure = 0.45 + 0.2 * dia;
  const acima = s.alt > 0;
  marcaSol.visible = acima;
  marcaSol.position.copy(TOPO).addScaledVector(s.dir, RD);
  raio.visible = acima && s.alt > 3;
  if (raio.visible) {
    const ponta = sombraDe(s);
    if (ponta.length() > 7) ponta.setLength(7);
    raio.geometry.setFromPoints([marcaSol.position, ponta]);
    raio.computeLineDistances();
  }
  if (forcar || Math.abs(estado.t - tEnv) > 0.2 || mesEnv !== estado.mes + estado.lugar) { envPendente = true; intensEnv = 0.25 + 0.3 * dia; }
  return s;
}
// a luz ambiente vem do céu: refeita no máximo quatro vezes por segundo
let envPendente = false, intensEnv = 0.8, ultimoEnv = 0;
aoQuadro.push(() => {
  const agora = performance.now();
  if (!envPendente || agora - ultimoEnv < 250) return;
  envPendente = false; ultimoEnv = agora;
  tEnv = estado.t; mesEnv = estado.mes + estado.lugar;
  const novo = pmrem.fromScene(cenaCeu, 0.02);
  cena.environment = novo.texture;
  cena.environmentIntensity = intensEnv;
  alvoEnv?.dispose();
  alvoEnv = novo;
});
function mudarHora(t, deUsuario = true) {
  const t0 = estado.t;
  estado.t = t;
  hora.value = t;
  $('hora-txt').textContent = textoHora(t);
  const lat = LUGAR[estado.lugar].lat;
  for (let h = Math.ceil(Math.min(t0, t)); h <= Math.floor(Math.max(t0, t)); h++) pontoDaHora(estado.mes, lat, h);
  estado.min = Math.min(estado.min, t); estado.max = Math.max(estado.max, t);
  const s = atualizarCeu();
  mostrarNumeros(s);
  aoHora?.(t, s, deUsuario);
  if (deUsuario) iniciarSom();
}
hora.addEventListener('input', () => mudarHora(+hora.value));
let animando = null;
function animarHora(alvo, dur = 2.5) {
  return new Promise((ok) => {
    const de = estado.t; let tt = 0;
    animando = (dt) => {
      tt = Math.min(1, tt + dt / dur);
      const e = tt < 0.5 ? 2 * tt * tt : 1 - Math.pow(-2 * tt + 2, 2) / 2;
      mudarHora(de + (alvo - de) * e, false);
      if (tt >= 1) { animando = null; ok(); }
    };
  });
}
aoQuadro.push((dt) => animando?.(dt));
let comparar = '';
function mostrarNumeros(s) {
  if (!EM) { $('conta').textContent = ''; return; }
  const somb = 1 / Math.tan(rad(s.alt));
  $('conta').innerHTML = (s.alt <= 0 ? 'Sol abaixo do horizonte'
    : `Altura do Sol: ${virgula(s.alt)}° · azimute ${Math.round(s.az)}°<br>Sombra da estaca de 1 m: ${somb > 20 ? 'mais de 20 m' : virgula(somb, 2) + ' m'}`) + comparar;
}
function selo() {
  $('selo').textContent = estado.lugar === 'manaus'
    ? `Manaus (3° S) · 21 de ${MESES[estado.mes].nome}`
    : `Orla do Guaíba, Porto Alegre · ${MESES[estado.mes].nome}`;
}
function trocarMes(mes) {
  estado.mes = mes; estado.min = 99; estado.max = 0;
  for (const [k, l] of Object.entries(arcos)) l.visible = k === mes + LUGAR[estado.lugar].lat;
  arco(mes, LUGAR[estado.lugar].lat).visible = true;
  document.querySelectorAll('#meses button').forEach((b) => b.classList.toggle('marcado', b.dataset.mes === mes));
  selo();
  atualizarCeu(true);
}
function marcarNascer(mes, texto, classe) {
  if (marcas[mes]) return;
  const { nasce } = nascer(LUGAR.poa.lat, MESES[mes].dec);
  const az = solEm(nasce, LUGAR.poa.lat, MESES[mes].dec).az;
  const m = marcaNoAnel(az, MESES[mes].cor);
  marcas[mes] = { m, az, r: rotulo(texto, m.position.clone().setY(1.38), classe) };
}

// ---------- som ----------
const sons = {};
for (const n of ['confirmation_002', 'error_006', 'select_001', 'open_002']) sons[n] = new Audio(`media/sons/${n}.ogg`);
const lacos = [new Audio('media/sons/vento.mp3'), new Audio('media/sons/rio.mp3')];
lacos.forEach((a, i) => { a.loop = true; a.volume = i ? 0.16 : 0.22; });
let somLigado = true, somIniciado = false;
if (CELULAR) $('som').textContent = 'Som';
const tocar = (n) => { if (!somLigado) return; const a = sons[n].cloneNode(); a.volume = 0.5; a.play().catch(() => {}); };
function iniciarSom() {
  if (somIniciado || !somLigado || params.has('cena')) return;
  somIniciado = true;
  lacos.forEach((a) => a.play().catch(() => {}));
}
addEventListener('pointerdown', iniciarSom, { once: true });
$('som').onclick = () => {
  somLigado = !somLigado;
  $('som').setAttribute('aria-pressed', somLigado);
  $('som').textContent = somLigado ? (CELULAR ? 'Som' : 'Som ligado') : (CELULAR ? 'Mudo' : 'Som desligado');
  if (!somLigado) lacos.forEach((a) => a.pause()); else { somIniciado = false; iniciarSom(); }
};

// ---------- vista ----------
// "Vista" alterna entre a vista de perto (estaca, Hu e rosa) e o olhar de quem está na orla, virado para o Sol
let vistaHorizonte = false;
function irVista(pos, alvo, dur = 1.2) {
  const p0 = cam.position.clone(), a0 = controles.target.clone();
  let tt = 0;
  const f = (dt) => {
    tt = Math.min(1, tt + dt / dur);
    const e = 1 - Math.pow(1 - tt, 3);
    cam.position.lerpVectors(p0, pos, e);
    controles.target.lerpVectors(a0, alvo, e);
    if (tt >= 1) aoQuadro.splice(aoQuadro.indexOf(f), 1);
  };
  aoQuadro.push(f);
}
function sairDoHorizonte() {
  if (!vistaHorizonte) return;
  vistaHorizonte = false;
  controles.minDistance = 2.5; controles.maxDistance = 22;
  $('vista').textContent = 'Vista';
}
$('vista').onclick = () => {
  vistaHorizonte = !vistaHorizonte;
  if (vistaHorizonte) {
    const s = solEm(estado.t, LUGAR[estado.lugar].lat, MESES[estado.mes].dec);
    const az = s.alt > -3 ? s.az : 270;
    const olho = new THREE.Vector3(-Math.sin(rad(az)) * 5, 1.6, Math.cos(rad(az)) * 5);
    const frente = new THREE.Vector3(Math.sin(rad(az)), Math.tan(rad(Math.min(Math.max(s.alt, 0) * 0.6, 22))), -Math.cos(rad(az)));
    controles.minDistance = 0.01; controles.maxDistance = 0.3;
    irVista(olho, olho.clone().addScaledVector(frente.normalize(), 0.2));
  } else {
    controles.minDistance = 2.5; controles.maxDistance = 22;
    irVista(VISTA0.pos, VISTA0.alvo);
  }
  $('vista').textContent = vistaHorizonte ? 'Perto' : 'Vista';
};

// ---------- girar o Hu ----------
let giroLigado = false, arrastoHu = null;
const ray = new THREE.Raycaster(), ponteiro = new THREE.Vector2();
renderer.domElement.addEventListener('pointerdown', (ev) => {
  if (!giroLigado) return;
  const r = renderer.domElement.getBoundingClientRect();
  ponteiro.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ponteiro, cam);
  if (!ray.intersectObject(pegaHu).length) return;
  arrastoHu = { x: ev.clientX, y0: HU.g.rotation.y };
  controles.enabled = false;
  renderer.domElement.setPointerCapture(ev.pointerId);
}, { capture: true });
renderer.domElement.addEventListener('pointermove', (ev) => {
  if (!arrastoHu) return;
  alvoGiro = null;
  HU.g.rotation.y = arrastoHu.y0 + (ev.clientX - arrastoHu.x) * 0.012;
});
const soltar = () => { if (arrastoHu) { arrastoHu = null; controles.enabled = true; } };
renderer.domElement.addEventListener('pointerup', soltar);
renderer.domElement.addEventListener('pointercancel', soltar);
$('gira-esq').onclick = () => { alvoGiro = (alvoGiro ?? HU.g.rotation.y) + rad(15); tocar('select_001'); };
$('gira-dir').onclick = () => { alvoGiro = (alvoGiro ?? HU.g.rotation.y) - rad(15); tocar('select_001'); };

// ---------- painel ----------
const TOTAL = EM ? 5 : 4;
let certas = 0, total = 0;
const erros = [];
function passo(n, titulo, texto) {
  $('passo-n').textContent = `${n} de ${TOTAL}`;
  $('barra').style.width = ((n - 1) / TOTAL * 100) + '%';
  $('passo-t').textContent = titulo;
  $('passo-i').innerHTML = texto;
  retorno(''); $('frase').textContent = '';
  $('opcoes').innerHTML = ''; $('bt-acao').hidden = true; $('bt-proxima').hidden = true;
}
const instrucao = (t) => { $('passo-i').innerHTML = t; };
function retorno(t, tipo = '') { const r = $('retorno'); r.textContent = t; r.className = 'retorno ' + tipo; }
function acao(texto, f) {
  const b = $('bt-acao'); b.textContent = texto; b.hidden = false; b.disabled = false; b.classList.add('chama');
  b.onclick = () => { b.classList.remove('chama'); f(); };
}
function proxima(f, texto = 'Próxima etapa') {
  const b = $('bt-proxima'); b.textContent = texto; b.hidden = false; b.onclick = () => { b.hidden = true; tocar('open_002'); f(); };
}
function avisar(evento, extra = {}) { window.parent?.postMessage({ lab: LAB, evento, ...extra }, '*'); }
// pergunta de uma resposta: o erro fica marcado, explicado no mundo, e o aluno tenta de novo
function opcoes(lista, aoAcertar, aoErrar) {
  const caixa = $('opcoes'); caixa.innerHTML = '';
  let errou = false; total++;
  for (const o of lista) {
    const b = document.createElement('button');
    b.className = 'bt'; b.type = 'button'; b.textContent = o.t;
    b.onclick = () => {
      if (o.certa) {
        b.classList.add('certo'); tocar('confirmation_002');
        caixa.querySelectorAll('button').forEach((x) => { x.disabled = true; });
        if (!errou) { certas++; avisar('acerto'); }
        retorno(o.explica, 'certo'); expressao(1); aoAcertar?.(o);
      } else {
        errou = true; b.classList.add('errado'); b.disabled = true; tocar('error_006');
        if (!erros.includes(o.erro)) erros.push(o.erro);
        retorno(o.explica, 'errado'); expressao(5); aoErrar?.(o);
      }
    };
    caixa.appendChild(b);
  }
}
$('recolher').onclick = () => {
  document.body.classList.toggle('recolhido');
  $('recolher').textContent = document.body.classList.contains('recolhido') ? 'Abrir ▴' : 'Recolher ▾';
};
const AJUDA = {
  celular: '<b>Hora:</b> arraste o controle amarelo. <b>Girar a vista:</b> arraste com um dedo; dois dedos aproximam.',
  pc: '<b>Hora:</b> arraste o controle amarelo. <b>Girar a vista:</b> arraste com o botão esquerdo. <b>Aproximar:</b> roda do mouse.',
};
const AJUDA_HU = {
  celular: '<b>Girar o Hu:</b> arraste o dedo em cima dele ou use ↺ e ↻. <b>Girar a vista:</b> arraste fora dele.',
  pc: '<b>Girar o Hu:</b> arraste em cima dele ou use ↺ e ↻. <b>Girar a vista:</b> arraste fora dele. <b>Aproximar:</b> roda do mouse.',
};
let trocarAjuda = () => {};

// ---------- etapa 1: o dia passa ----------
let rotNasce = null, rotPoe = null, marcaPoe = null;
function etapaDia() {
  passo(1, 'O dia passa', EM
    ? 'Arraste a hora e acompanhe o Sol e a sombra da estaca de 1 m. A hora é a <b>hora solar</b>: 12h é quando o Sol está mais alto. Em Porto Alegre, nesse momento o relógio marca entre 12h10 e 12h40, conforme o mês.'
    : 'Arraste a hora e acompanhe o Sol. Olhe a sombra da estaca: ela gira e muda de tamanho.');
  $('hora-rotulo').textContent = EM ? 'Hora solar' : 'Hora do dia';
  expressao(4);
  const { nasce, poe } = nascer(LUGAR.poa.lat, 0);
  let perguntou = false;
  aoHora = (t) => {
    if (!rotNasce && t >= nasce + 0.05) {
      marcarNascer('marco', 'nascente: leste', '');
      rotNasce = marcas.marco.r;
      instrucao('O Sol nasceu atrás da cidade, do lado <b>leste</b>. A marca amarela guarda o ponto. Continue até ele se pôr.');
      tocar('select_001');
    }
    if (!rotPoe && t >= poe - 0.02) {
      const s = solEm(poe, LUGAR.poa.lat, 0);
      marcaPoe = marcaNoAnel(s.az, 0xffc6a0);
      rotPoe = rotulo('poente: oeste', marcaPoe.position.clone().setY(1.38), 'poente');
      instrucao('O Sol se pôs no Guaíba, do lado <b>oeste</b>. Os pontos no chão marcam a ponta da sombra a cada hora.');
      tocar('select_001');
    }
    if (!perguntou && rotNasce && rotPoe && estado.min <= 11.5 && estado.max >= 17.5) {
      perguntou = true;
      perguntaMeioDia();
    }
  };
}
function perguntaMeioDia() {
  instrucao('O Sol nasceu no leste e se pôs no oeste. <b>Ao meio-dia, para onde aponta a sombra da estaca?</b>');
  expressao(4);
  const ver = () => { if (Math.abs(estado.t - 12) > 0.05) animarHora(12, 1.6); };
  opcoes([
    { t: 'Norte', erro: 'sombra-para-o-sol', explica: 'A seta vermelha aponta o norte, o lado do Sol ao meio-dia. A sombra fica do lado oposto ao Sol: de frente para o Sol do meio-dia, o leste fica à direita e o oeste à esquerda. Você está olhando para o norte, e a sombra vai para trás, para o sul.' },
    { t: 'Sul', certa: true, explica: EM
      ? 'Isso. Em Porto Alegre, ao sul do Trópico de Capricórnio, o Sol do meio-dia fica sempre ao norte. A sombra, a mais curta do dia, aponta para o sul.'
      : 'Isso. Ao meio-dia, em Porto Alegre, o Sol fica do lado norte. A sombra, a mais curta do dia, aponta para o sul.' },
    { t: 'Leste', erro: 'sombra-leste-meio-dia', explica: 'A seta vermelha aponta o leste, o lado do nascente. A sombra aponta para lá só à tarde, quando o Sol já desce para o oeste. Ao meio-dia ela fica curta e aponta para o sul.' },
    { t: 'Oeste', erro: 'sombra-oeste-meio-dia', explica: 'A seta vermelha aponta o oeste, o lado do poente. A sombra aponta para lá de manhã cedo, com o Sol no leste. Ao meio-dia ela fica curta e aponta para o sul.' },
  ], () => { seta.visible = false; ver(); proxima(etapaBraco); },
  (o) => { mostrarSeta({ Norte: 0, Leste: 90, Oeste: 270 }[o.t]); ver(); });
}

// ---------- etapa 2: braço direito ----------
function etapaBraco() {
  passo(2, 'O braço direito', 'Gire o Hu até o <b>braço direito</b> dele apontar para a marca do nascente. Depois toque em <b>Conferir</b>.');
  aoHora = null;
  seta.visible = false;
  HU.alvoAbrir = 1;
  HU.g.rotation.y = rad(40);
  expressao(4);
  animarHora(nascer(LUGAR.poa.lat, 0).nasce + 0.35, 1.8);
  $('girar').hidden = false;
  giroLigado = true;
  trocarAjuda(AJUDA_HU);
  total++;
  let errou = false;
  acao('Conferir', () => {
    const az = marcas.marco.az;
    const d = Math.abs(difAng(azBraco(-1), az)), e = Math.abs(difAng(azBraco(1), az));
    if (d < 15) {
      tocar('confirmation_002');
      if (!errou) { certas++; avisar('acerto'); }
      alvoGiro = HU.g.rotation.y - rad(difAng(az, azBraco(-1)));
      $('bt-acao').hidden = true; $('girar').hidden = true; giroLigado = false;
      trocarAjuda(AJUDA);
      expressao(1);
      mostrarRosa(0);
      retorno('Isso. Com o braço direito no nascente, o Hu fica de frente para o norte. Atrás dele está o sul, e à esquerda, o oeste.', 'certo');
      setTimeout(async () => {
        await animarHora(12, 2.2);
        instrucao('Ao meio-dia, a sombra da estaca cai em cima da linha norte-sul da rosa, apontando para o S.');
        proxima(etapaMes);
      }, 900);
    } else if (e < 15) {
      errou = true; tocar('error_006');
      if (!erros.includes('braco-esquerdo')) erros.push('braco-esquerdo');
      expressao(7);
      mostrarRosa(180);
      retorno('Esse é o braço esquerdo. Com ele no nascente, o Hu fica de costas para o norte: a rosa dele saiu virada, com o N onde fica o sul. Gire o Hu até o outro braço apontar para a marca.', 'errado');
      setTimeout(() => { if (rosa.visible && rosaGiro === 180) mostrarRosa(0, false); }, 4500);
    } else {
      tocar('error_006');
      retorno('Nenhum braço do Hu aponta para a marca do nascente ainda. Gire mais um pouco.', 'aviso');
    }
  });
}

// ---------- etapa 3: outro mês ----------
// a vista vai para o lado oeste, olhando para o leste: as marcas do nascer ficam lado a lado
const VISTA_LESTE = CELULAR
  ? { pos: new THREE.Vector3(-8.5, 2.3, 0.4), alvo: new THREE.Vector3(1.5, 1.45, -0.4) }
  : { pos: new THREE.Vector3(-6.5, 2.4, 0.5), alvo: new THREE.Vector3(1.2, 1.25, -0.5) };
let apostaFeita = null;
function etapaMes() {
  passo(3, 'Outro mês', 'Em março o Sol nasceu exatamente no leste. <b>Onde o Sol vai nascer em junho?</b>');
  aoHora = null;
  expressao(4);
  marcas.marco.r.el.textContent = 'março';
  const aposta = (az, texto) => {
    const m = marcaNoAnel(az, 0xe0453a);
    m.scale.y = 1.8; m.position.y = 1.3;
    apostaFeita = { m, r: rotulo(texto, m.position.clone().setY(1.9), 'aposta') };
  };
  sairDoHorizonte();
  if (rotPoe) { rotPoe.ligado = false; marcaPoe.visible = false; }
  irVista(VISTA_LESTE.pos, VISTA_LESTE.alvo, 1.6);
  const caixa = $('opcoes'); caixa.innerHTML = '';
  total++;
  const lista = [
    { t: 'Mais para o norte do leste', az: 62.6, certa: true },
    { t: 'Exatamente no leste', az: 90, erro: 'nasce-sempre-no-leste' },
    { t: 'Mais para o sul do leste', az: 117.4, erro: 'estacao-invertida' },
  ];
  for (const o of lista) {
    const b = document.createElement('button');
    b.className = 'bt'; b.type = 'button'; b.textContent = o.t;
    b.onclick = async () => {
      caixa.querySelectorAll('button').forEach((x) => { x.disabled = true; });
      b.classList.add('marcado');
      tocar('select_001');
      if (o.certa) { certas++; avisar('acerto'); } else { erros.push(o.erro); if (o.az !== 90) aposta(o.az, 'sua aposta'); }
      await verMes('junho', 'junho');
      if (o.certa) {
        b.classList.add('certo'); tocar('confirmation_002'); expressao(1);
        retorno('Isso. Em junho é inverno no hemisfério sul: o Sol nasce mais para o norte, faz um caminho mais baixo e o dia fica mais curto.', 'certo');
      } else {
        b.classList.add('errado'); tocar('error_006'); expressao(5);
        retorno(o.az === 90
          ? 'O Sol só nasce exatamente no leste nos equinócios, em março e setembro. Em junho ele nasceu mais para o norte, a uns 27° do leste.'
          : 'Esse é o nascer de dezembro, no verão. Em junho, inverno no hemisfério sul, o Sol nasce mais para o norte: veja a marca azul longe da sua aposta.', 'errado');
      }
      instrucao('Agora veja dezembro.');
      acao('Ver dezembro', async () => {
        $('bt-acao').hidden = true; $('opcoes').innerHTML = '';
        await verMes('dezembro', 'dezembro');
        $('meses').hidden = false;
        instrucao(EM
          ? 'As três marcas ficam do lado leste, espalhadas por uns 54°. Troque o mês e arraste a hora para comparar a altura do Sol ao meio-dia e a sombra.'
          : 'As três marcas ficam do lado leste, mas em pontos diferentes. Troque o mês e arraste a hora para comparar a sombra do meio-dia.');
        retorno('');
        proxima(etapaFim, 'Concluir');
      });
    };
    caixa.appendChild(b);
  }
}
async function verMes(mes, texto) {
  trocarMes(mes);
  const { nasce } = nascer(LUGAR.poa.lat, MESES[mes].dec);
  mudarHora(nasce - 0.4, false);
  await animarHora(nasce + 0.25, 2.6);
  marcarNascer(mes, texto, MESES[mes].css);
  tocar('select_001');
  await animarHora(12, 2.2);
}
document.querySelectorAll('#meses button').forEach((b) => {
  b.onclick = () => { tocar('select_001'); trocarMes(b.dataset.mes); mudarHora(estado.t); };
});

// ---------- etapa 4: conclusão ----------
function etapaFim() {
  $('meses').hidden = false;
  if (apostaFeita) { apostaFeita.m.visible = false; apostaFeita.r.ligado = false; apostaFeita = null; }
  passo(4, 'O lado do nascente', EM
    ? 'Nos equinócios o Sol nasce no leste; no solstício de junho, a uns 27° ao norte do leste; no de dezembro, a uns 27° ao sul. Ao meio-dia, em Porto Alegre, o Sol fica sempre ao norte.'
    : 'Em março, junho e dezembro, o Sol nasceu em três pontos diferentes, todos do lado leste. Por isso o braço direito no nascente ainda funciona: o norte fica à frente.');
  expressao(1);
  $('frase').textContent = 'O Sol nasce do lado leste, mas não sempre no mesmo ponto.';
  if (EM) proxima(etapaLatitudes); else terminar();
}

// ---------- etapa 5 (EM): duas latitudes ----------
function irLugar(lugar) {
  estado.lugar = lugar;
  const m = lugar === 'manaus';
  terreno.visible = agua.visible = orla.visible = !m;
  campo.visible = m;
  for (const [k, l] of Object.entries(arcos)) l.visible = k === estado.mes + LUGAR[lugar].lat;
  arco(estado.mes, LUGAR[lugar].lat).visible = true;
  for (const p of pontos.children) p.visible = p.userData.lat === LUGAR[lugar].lat;
  for (const k of Object.keys(marcas)) { marcas[k].m.visible = !m; marcas[k].r.ligado = !m; }
  linhaHoriz.visible = true;
  document.querySelectorAll('#lugares button').forEach((b) => b.classList.toggle('marcado', b.dataset.lugar === lugar));
  selo();
  mudarHora(estado.t, false);
}
document.querySelectorAll('#lugares button').forEach((b) => {
  b.onclick = () => { tocar('select_001'); irLugar(b.dataset.lugar); };
});
function etapaLatitudes() {
  passo(5, 'Duas latitudes', 'Em 21 de dezembro, ao meio-dia, o Sol de Porto Alegre fica a 83° de altura, ao norte. Em Manaus, a 3° S, <b>para onde aponta a sombra da estaca ao meio-dia?</b>');
  $('meses').hidden = true;
  trocarMes('dezembro');
  animarHora(12, 1.2);
  expressao(4);
  const depois = async () => {
    irLugar('manaus');
    mudarHora(9, false);
    await animarHora(12, 2.2);
    $('lugares').hidden = false;
    comparar = '<br><br>Manaus: 90° − (23,4° − 3,1°) = 69,7°, Sol ao sul<br>Porto Alegre: 90° − (30,0° − 23,4°) = 83,4°, Sol ao norte';
    mudarHora(estado.t, false);
    instrucao('Troque entre Porto Alegre e Manaus e arraste a hora. No dia 21 de dezembro o Sol fica a pino no Trópico de Capricórnio (23,4° S).');
    proxima(terminar, 'Concluir');
  };
  opcoes([
    { t: 'Para o norte', certa: true, explica: 'Isso. Em dezembro o Sol fica a pino sobre o Trópico de Capricórnio. Manaus fica ao norte do trópico, então o Sol do meio-dia passa ao sul da cidade e a sombra aponta para o norte.' },
    { t: 'Para o sul', erro: 'sombra-sempre-sul', explica: 'A sombra só aponta para o sul quando o Sol do meio-dia está ao norte, como em Porto Alegre. Em dezembro o Sol fica a pino no Trópico de Capricórnio, ao sul de Manaus: lá a sombra aponta para o norte.' },
    { t: 'Não há sombra: o Sol fica a pino', erro: 'a-pino-manaus', explica: 'O Sol fica a pino só onde a latitude é igual à declinação do Sol. Em 21 de dezembro isso acontece no Trópico de Capricórnio, a 23,4° S. Manaus, a 3° S, fica longe dele: o Sol passa a 69,7° de altura, ao sul.' },
  ], depois, (o) => { if (o.erro === 'sombra-sempre-sul') mostrarSeta(180); });
}

function terminar() {
  $('barra').style.width = '100%';
  $('meses').hidden = false;
  if (EM) $('frase').textContent = 'O Sol nasce do lado leste, mas não sempre no mesmo ponto. A altura do Sol ao meio-dia depende da latitude e da época do ano.';
  avisar('fim', { certas, total, erros });
}

// ---------- início ----------
trocarMes('marco');
mudarHora(5.7, false);
etapaDia();
trocarAjuda = painelMovel(AJUDA);

// ?cena=<nome>: faz sozinho as ações até um ponto, para conferir
async function simular(ate) {
  const esperar = (s) => new Promise((ok) => setTimeout(ok, s * 1000));
  const quando = async (f) => { while (!f()) await esperar(0.1); };
  const clicar = async (texto) => { await quando(() => [...document.querySelectorAll('#opcoes button')].some((b) => b.textContent === texto && !b.disabled)); [...document.querySelectorAll('#opcoes button')].find((b) => b.textContent === texto).click(); };
  const visivel = (id) => !$(id).hidden;
  const arrastar = async (de, ate2) => { for (let t = de; de < ate2 ? t <= ate2 : t >= ate2; t += de < ate2 ? 0.25 : -0.25) mudarHora(t); };
  const passos = [
    ['nascer', async () => { await arrastar(5.7, 6.6); }],
    ['tarde', async () => { await arrastar(6.6, 15.5); }],
    ['pergunta', async () => { await arrastar(15.5, 18.2); }],
    ['erro-norte', async () => { await clicar('Norte'); await esperar(2); }],
    ['meiodia', async () => { await clicar('Sul'); await esperar(2); }],
    ['braco', async () => { await quando(() => visivel('bt-proxima')); $('bt-proxima').click(); await esperar(2.2); }],
    ['braco-esquerdo', async () => { HU.g.rotation.y = rad(0); $('bt-acao').click(); await esperar(1); }],
    ['rosa', async () => { HU.g.rotation.y = rad(180); $('bt-acao').click(); await quando(() => visivel('bt-proxima')); await esperar(0.5); }],
    ['aposta', async () => { $('bt-proxima').click(); await esperar(0.5); }],
    ['junho', async () => { await clicar('Mais para o sul do leste'); await quando(() => visivel('bt-acao')); }],
    ['dezembro', async () => { $('bt-acao').click(); await quando(() => visivel('bt-proxima')); }],
    ['conclusao', async () => { $('bt-proxima').click(); await esperar(0.5); }],
    ...(EM ? [
      ['latitudes', async () => { $('bt-proxima').click(); await esperar(1.5); }],
      ['manaus', async () => { await clicar('Para o norte'); await quando(() => visivel('bt-proxima')); }],
      ['fim', async () => { $('bt-proxima').click(); await esperar(0.3); }],
    ] : []),
  ];
  for (const [nome, f] of passos) {
    await f();
    if (nome === ate) break;
  }
}
if (params.has('depurar')) window.__sol = { estado, mudarHora, HU, cam, controles, solEm };
if (params.get('cena')) await simular(params.get('cena'));
window.pronto = true;
