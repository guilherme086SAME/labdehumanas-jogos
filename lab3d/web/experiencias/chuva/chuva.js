// Faça chover (P-6.2-W1 e E4b): encosta em corte com mata, terra nua e asfalto, potes de escoamento e
// infiltração, rua e córrego. Design: notas/design/3d-faca-chover.md. Modelo: blender/scripts/chuva_encosta.py
// Unidades: metros. Norte = -Z (a encosta sobe para o norte); o corte fica em z = 0, a rua e o córrego ao sul.
import * as THREE from 'three';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { criarPalco, carregarModelo, CELULAR } from '../../componentes/visualizador.js';
import { painelMovel } from '../../componentes/painel.js';
import { termos } from '../../componentes/termos.js';

const params = new URLSearchParams(location.search);
if (params.has('cena')) {
  window.__erros = '';
  addEventListener('error', (e) => { window.__erros += e.message + ' | '; });
  addEventListener('unhandledrejection', (e) => { window.__erros += String(e.reason) + ' | '; });
}
const EM = (params.get('etapa') || 'chuva').endsWith('-m');
const LAB = 'chuva';
const $ = (id) => document.getElementById(id);

// ---------- conceitos da aula: cor própria no texto e janela com a explicação ----------
const marcar = termos({
  infiltracao: { nome: 'Infiltração', cor: '#6fc3ff', formas: ['infiltração', 'infiltrar', 'infiltra'],
    texto: EM
      ? 'Entrada da água da chuva no solo. Depende da cobertura, do tipo de solo e de quanto ele já está encharcado. A água infiltrada recarrega o lençol freático e chega aos rios devagar, pelas nascentes.'
      : 'É a água da chuva que entra no chão. Ela vai descendo pelo solo, enche o lençol freático e chega aos rios aos poucos, pelas nascentes.' },
  escoamento: { nome: 'Escoamento', cor: '#5fe0c8', formas: ['escoamento superficial', 'escoamento', 'escoa'],
    texto: EM
      ? 'Escoamento superficial: a parte da chuva que não infiltra e corre sobre o terreno, encosta abaixo, até a rede de drenagem e os rios. Cresce com a impermeabilização e com a chuva intensa.'
      : 'É a água da chuva que não entra no chão e corre por cima dele, morro abaixo, até a rua, o córrego e o rio.' },
  enxurrada: { nome: 'Enxurrada', cor: '#b9a4ff', formas: ['enxurrada'],
    texto: 'Água de chuva forte correndo com força pelo chão. Ela arrasta terra, folhas e lixo e abre sulcos onde o solo está descoberto.' },
  erosao: { nome: 'Erosão', cor: '#ff9b5c', formas: ['erosão'],
    texto: EM
      ? 'Desgaste e transporte do solo pela água, pelo vento ou pelo gelo. Na erosão pela chuva, a enxurrada arranca as partículas da terra descoberta e abre sulcos e ravinas. A vegetação protege o solo do impacto das gotas e segura a terra com as raízes.'
      : 'É o desgaste do solo. A enxurrada arranca a terra solta e leva embora, abrindo sulcos no chão. Onde há mata, as folhas e as raízes protegem o solo.' },
  assoreamento: { nome: 'Assoreamento', cor: '#e2b96f', formas: ['assoreamento'],
    texto: EM
      ? 'Acúmulo de sedimentos (terra, areia, cascalho) no leito de rios, lagos e represas, trazidos pela erosão das encostas. O leito fica mais raso, a água transborda com mais facilidade e a vida aquática é prejudicada. A mata ciliar reduz o problema.'
      : 'É a terra levada pela erosão que se junta no fundo do córrego e do rio. O rio fica mais raso e transborda mais fácil quando chove.' },
  impermeavel: { nome: 'Impermeabilização', cor: '#c9d3e3', formas: ['impermeabilização', 'impermeável', 'impermeáveis'],
    texto: 'Cobrir o chão com asfalto, concreto e telhados, que não deixam a água entrar no solo. Numa cidade muito impermeabilizada, quase toda a chuva vira escoamento.' },
  ...(EM ? {
    evapo: { nome: 'Evapotranspiração', cor: '#a8e88f', formas: ['evapotranspiração'],
      texto: 'Água que volta para a atmosfera: a que evapora do solo, das folhas molhadas e das superfícies, mais a que as plantas soltam pela transpiração.' },
    pico: { nome: 'Pico da cheia', cor: '#ff7f7f', formas: ['pico da cheia'],
      texto: 'O momento de maior vazão num rio ou num bueiro depois da chuva. Com mais escoamento superficial, o pico fica maior e chega mais cedo; com mais infiltração, fica menor e atrasa.' },
    hidrograma: { nome: 'Hidrograma', cor: '#f7a8d8', formas: ['hidrograma', 'gráfico'],
      texto: 'Gráfico da vazão (a quantidade de água que passa num ponto) ao longo do tempo. Mostra a subida durante a chuva, o pico e a descida depois.' },
    sbn: { nome: 'Soluções baseadas na natureza', cor: '#7ee2a0', formas: ['soluções baseadas na natureza'],
      texto: 'Usar matas, parques, jardins de chuva e áreas alagáveis para resolver problemas da cidade, como as enchentes. Essas áreas aumentam a infiltração e seguram a água por mais tempo.' },
  } : {}),
});

// ---------- números da simulação ----------
// Fração da chuva que escorre por cima e que entra no chão, por cobertura e por chuva.
// Chuva fraca, mata e asfalto: FISRWG (1998), Stream Corridor Restoration, fig. 3.21, p. 3-23 (cobertura natural:
// 10% e 50%; 75-100% impermeável: 55% e 15%; o resto evapora ou fica nas plantas). Terra nua e parque ficam entre
// os dois, sem número na tela (decisão do professor, 20/12/2026). As chuvas forte e muito forte só aumentam o
// escoamento, na ordem que as fontes indicam; não mostram número.
const FRACAO = {
  fraca: { mata: [0.10, 0.50], terra: [0.30, 0.30], asfalto: [0.55, 0.15], parque: [0.20, 0.40] },
  forte: { mata: [0.15, 0.55], terra: [0.45, 0.25], asfalto: [0.75, 0.10], parque: [0.20, 0.45] },
  muito: { mata: [0.40, 0.45], terra: [0.60, 0.20], asfalto: [0.85, 0.05], parque: [0.45, 0.35] },
};
const INTENSIDADE = { fraca: 1.0, forte: 1.6, muito: 2.2 };
const DEMORA = { asfalto: 0.6, terra: 1.0, parque: 1.4, mata: 1.8 };   // quanto a água demora a chegar à rua
const BUEIRO = { normal: 0.8, largo: 1.6 };                             // o que cada bueiro engole
const NOME = { mata: 'Mata', terra: 'Terra nua', asfalto: 'Asfalto', parque: 'Parque gramado' };
const DE = { mata: 'da mata', terra: 'da terra nua', asfalto: 'do asfalto', parque: 'do parque gramado' };
const CENTROS = [-8.6, 0, 8.6];
const POTE = { r: 0.39, h: 1.15, base: -2.85 + 0.04, z: 0.5, dx: [-1.5, 1.5], bica: -1.53 };

// ---------- palco ----------
const palco = CELULAR
  ? criarPalco($('palco'), { fundo: 0x8fa9c2, camera: [-38, 60, 70], alvo: [-7, -10, 9], lente: 40 })
  : criarPalco($('palco'), { fundo: 0x8fa9c2, camera: [-24, 14, 32], alvo: [1, -2.5, -1], lente: 40 });
const { cena, cam, controles, sol, renderer } = palco;
if (params.has('cam')) {   // ?cam=x,y,z&alvo=x,y,z: só para ajustar o enquadramento
  cam.position.set(...params.get('cam').split(',').map(Number));
  controles.target.set(...(params.get('alvo') || '0,0,0').split(',').map(Number));
}
const CAM0 = { pos: cam.position.clone(), alvo: controles.target.clone() };
// luz de dia nublado: o céu (HDRI da Poly Haven) ilumina e dá reflexo; o sol fraco só marca a sombra
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
cena.children.filter((o) => o.isHemisphereLight).forEach((h) => { h.intensity = 0.35; });
sol.position.set(-16, 26, 14);
sol.intensity = 1.15;
sol.shadow.radius = 4;
Object.assign(sol.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 80 });
sol.shadow.camera.updateProjectionMatrix();
const ceu = await new RGBELoader().loadAsync('media/ceu-nublado.hdr');
ceu.mapping = THREE.EquirectangularReflectionMapping;
cena.environment = new THREE.PMREMGenerator(renderer).fromEquirectangular(ceu).texture;
cena.environmentIntensity = 0.9;
// fundo: um degradê de céu fechado, para o bloco-diagrama ficar solto, como nos livros
cena.background = null;
cena.add(new THREE.Mesh(new THREE.SphereGeometry(300, 32, 16), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false,
  vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `varying vec3 vD; void main(){
    vec3 alto = vec3(0.47, 0.53, 0.6), meio = vec3(0.72, 0.75, 0.78), baixo = vec3(0.33, 0.36, 0.4);
    vec3 c = vD.y > 0.0 ? mix(meio, alto, smoothstep(0.0, 0.6, vD.y)) : mix(meio, baixo, smoothstep(0.0, 0.35, -vD.y));
    gl_FragColor = vec4(c, 1.0); }`,
})));
controles.minDistance = 6;
controles.maxDistance = CELULAR ? 110 : 70;   // na tela em pé o bloco inteiro só cabe de longe
controles.maxPolarAngle = 1.45;
controles.minAzimuthAngle = -1.2;
controles.maxAzimuthAngle = 1.2;

const glb = await carregarModelo(palco, '../../modelos/chuva-encosta.glb', { tocar: false });
const pecas = {};
glb.scene.traverse((o) => {
  if (o.name) pecas[o.name] = pecas[o.name] || o;
  if (o.isMesh) {
    const ms = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of ms) {
      if (m.userData.tom) m.color.setRGB(...m.userData.tom);
      if (m.name === 'Laterita') m.color.setRGB(1.45, 1.25, 1.1);   // o vermelho do latossolo, mais vivo no corte
      if (m.name === 'Vidro') { m.depthWrite = false; m.side = THREE.DoubleSide; o.castShadow = false; }
      if (/Leaves|Grass/.test(m.name)) { m.alphaTest = 0.5; m.transparent = false; m.depthWrite = true; m.side = THREE.DoubleSide; }
      if (/^Planta_/.test(m.name)) { m.side = THREE.DoubleSide; o.castShadow = true; }
      if (/^Leaves_arvore/.test(m.name)) {
        // copa em planos cruzados: normal para cima, para a luz não mudar quando a câmera gira
        // verso com faces próprias: com DoubleSide o lado de trás receberia a normal invertida e ficaria escuro
        const g = o.geometry;
        if (!g.userData.copa) {
          const n = g.attributes.normal;
          for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0);
          n.needsUpdate = true;
          const idx = Array.from(g.index.array);
          const tot = idx.length;
          for (let i = 0; i < tot; i += 3) idx.push(idx[i], idx[i + 2], idx[i + 1]);
          g.setIndex(idx);
          g.userData.copa = true;
        }
        m.side = THREE.FrontSide;
        m.alphaTest = 0.3; m.roughness = 1; m.metalness = 0; m.envMapIntensity = 0.5;
        m.color.setRGB(0.5, 0.58, 0.44);   // a copa renderizada vem clara; à sombra da mata fica mais fechada
        o.castShadow = true;
      }
    }
  }
});
['Medidor', 'Bueiro', 'Chao', 'Rua', 'Bloco', 'Muretas', 'Divisas', 'Laterita', 'Rocha'].forEach((n) => { if (pecas[n]) pecas[n].receiveShadow = true; });

// ---------- parcelas: coberturas clonadas, potes, água ----------
const PROTO = { mata: pecas.Cob_mata, terra: pecas.Cob_terra, asfalto: pecas.Cob_asfalto, parque: pecas.Cob_parque };
Object.values(PROTO).forEach((p) => p.removeFromParent());
pecas.Medidor.removeFromParent();

function materialLamina() {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uT: { value: 0 }, uA: { value: 0 }, uCor: { value: new THREE.Color(0x9fd3ef) } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform float uT; uniform float uA; uniform vec3 uCor; varying vec2 vUv;
      void main(){
        float fio = sin(vUv.x * 70.0 + sin(vUv.y * 11.0) * 2.5) * 0.5 + 0.5;
        float onda = sin((vUv.y * 9.0 + uT * 2.2) * 6.2831) * 0.5 + 0.5;
        float a = uA * (0.25 + 0.75 * smoothstep(0.55, 1.0, fio) * (0.5 + 0.5 * onda));
        gl_FragColor = vec4(uCor, a);
      }`,
  });
}
function materialFrente() {
  // a frente molhada no corte: o solo escurece de cima para baixo até a profundidade uF
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uF: { value: 0 } },
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform float uF; varying vec2 vP;
      void main(){
        float d = -vP.y + 0.08 * sin(vP.x * 4.3) + 0.05 * sin(vP.x * 11.0 + 1.3);
        float a = 0.5 * smoothstep(uF + 0.07, uF - 0.07, d) * step(0.001, uF);
        gl_FragColor = vec4(0.2, 0.08, 0.04, a);   // terra molhada: mais escura e mais vermelha, não preta
      }`,
  });
}
const geoLamina = (() => {
  const g = new THREE.BufferGeometry();
  const p = [-4, 0.06, 0, 4, 0.06, 0, 4, 4.56, -18, -4, 4.56, -18];
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  return g;
})();
const geoAguaPote = new THREE.CylinderGeometry(POTE.r, POTE.r, 1, 28).translate(0, 0.5, 0);
const geoFio = new THREE.CylinderGeometry(0.035, 0.035, 1, 8).translate(0, -0.5, 0);
const corLimpa = new THREE.Color(0x8ec9e6), corBarro = new THREE.Color(0x8a6a45);

const parcelas = CENTROS.map((cx, k) => {
  const grupo = new THREE.Group();
  grupo.position.x = cx;
  cena.add(grupo);
  const medidor = pecas.Medidor.clone();
  grupo.add(medidor);
  const lamina = new THREE.Mesh(geoLamina, materialLamina());
  lamina.renderOrder = 2;
  grupo.add(lamina);
  const frente = new THREE.Mesh(new THREE.PlaneGeometry(8, 3, 1, 1).translate(0, -1.5, 0.02), materialFrente());
  frente.renderOrder = 2;
  grupo.add(frente);
  const potes = POTE.dx.map((dx) => {
    const m = new THREE.Mesh(geoAguaPote, new THREE.MeshStandardMaterial({ color: corLimpa, transparent: true, opacity: 0.85, roughness: 0.15 }));
    m.position.set(dx, POTE.base, POTE.z);
    m.scale.y = 0.0001;
    m.visible = false;
    m.renderOrder = 1;
    grupo.add(m);
    const fio = new THREE.Mesh(geoFio, new THREE.MeshBasicMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.8 }));
    fio.position.set(dx, POTE.bica, dx < 0 ? 0.25 : 0.3);
    fio.visible = false;
    grupo.add(fio);
    return { m, fio, nivel: 0 };
  });
  return { k, cx, grupo, cob: null, tipo: null, lamina, frente, potes, sulcos: 0, ultima: null };
});

function cobrir(p, tipo) {
  if (p.cob) p.grupo.remove(p.cob);
  const c = PROTO[tipo].clone(true);
  c.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = o.receiveShadow = true;
      if (/^Leaves_arvore/.test(o.material.name)) o.receiveShadow = false;   // a copa já vem com a sombra própria da renderização
      if (o.morphTargetInfluences) { o.morphTargetInfluences = [...o.morphTargetInfluences]; o.morphTargetInfluences[0] = 0; }
    }
  });
  p.grupo.add(c);
  p.cob = c; p.tipo = tipo; p.sulcos = 0;
  p.potes.forEach((q) => { q.nivel = 0; q.m.scale.y = 0.0001; });
  p.frente.material.uniforms.uF.value = 0;
  if (p.rotulo) p.rotulo.el.textContent = NOME[tipo];
  for (const r of [p.rotulo, ...(p.rotPotes || [])]) if (r) r.el.dataset.cob = tipo;
}
function malhasSulcos(p) {   // a terra nua vem em três partes (superfície, crosta, solo), todas com a forma-chave
  const ms = [];
  p.cob?.traverse((o) => { if (o.isMesh && o.morphTargetInfluences) ms.push(o); });
  return ms;
}
const ORIGINAL = ['mata', 'terra', 'asfalto'];
ORIGINAL.forEach((t, k) => cobrir(parcelas[k], t));

// ---------- rua, córrego e chuva ----------
function materialAgua(cor) {   // água parada ou correndo: cor, transparência e um brilho que ondula
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uT: { value: 0 }, uA: { value: 0 }, uCor: { value: new THREE.Color(cor) } },
    vertexShader: 'varying vec3 vM; void main(){ vec4 m = modelMatrix * vec4(position,1.0); vM = m.xyz; gl_Position = projectionMatrix * viewMatrix * m; }',
    fragmentShader: `uniform float uT; uniform float uA; uniform vec3 uCor; varying vec3 vM;
      // altura da ondulação: ondas em direções diferentes, para não formar desenho repetido
      float h(vec2 p){
        float a = 0.0;
        a += sin(dot(p, vec2(0.83, 0.55)) * 2.1 + uT * 1.9) * 0.5;
        a += sin(dot(p, vec2(-0.41, 0.91)) * 3.3 + uT * 2.6) * 0.3;
        a += sin(dot(p, vec2(0.97, -0.24)) * 5.7 + uT * 3.4) * 0.18;
        // as ondas finas somem de longe, senão viram listras
        float f = clamp(1.0 - fwidth(p.x + p.y) * 6.0, 0.0, 1.0);
        a += sin(dot(p, vec2(-0.72, -0.69)) * 9.1 + uT * 4.1) * 0.1 * f;
        a += sin(dot(p, vec2(0.15, 0.99)) * 14.3 + uT * 5.3) * 0.06 * f * f;
        return a;
      }
      void main(){
        vec2 p = vM.xz;
        float e = 0.05;
        float dx = (h(p + vec2(e, 0.0)) - h(p - vec2(e, 0.0))) / (2.0 * e);
        float dz = (h(p + vec2(0.0, e)) - h(p - vec2(0.0, e))) / (2.0 * e);
        vec3 n = normalize(vec3(-dx * 0.045, 1.0, -dz * 0.045));
        vec3 v = normalize(cameraPosition - vM);
        float fres = pow(1.0 - max(dot(n, v), 0.0), 3.0);
        vec3 ceu = vec3(0.78, 0.84, 0.9);
        vec3 c = mix(uCor, ceu, 0.12 + 0.6 * fres);
        vec3 L = normalize(vec3(-16.0, 26.0, 14.0));
        c += vec3(1.0) * pow(max(dot(reflect(-v, n), L), 0.0), 80.0) * 0.35;
        gl_FragColor = vec4(c, mix(uA, 1.0, fres * 0.5) * step(0.001, uA));
      }`,
  });
}
const XB = 13.2;   // meia largura do bloco-diagrama
// as três parcelas de teste são iguais em tudo menos na cobertura: cada uma tem o seu trecho de rua, o seu bueiro
// e o seu córrego, separados pelas muretas que descem até a borda do bloco
const FAIXAS = [[-XB, -4.3], [-4.3, 4.3], [4.3, XB]];
const BUEIRO_X = [-12.4, -3.2, 5.4];   // meio da grelha de cada faixa
const FUNDO_CORREGO = -4.6;
const chaoZ = (z) => (z > 10.5 && z < 14.5 ? -3 - 1.6 * Math.sin(Math.PI * (14.5 - z) / 4) ** 0.7 : -3);
function perfilLeito(nivel) {   // o leito visto no corte, preenchido do fundo até o nível
  const p = [];
  for (let z = 8.8; z < 17; z += 0.1) {
    const a = chaoZ(z), b = chaoZ(z + 0.1);
    if (a >= nivel && b >= nivel) continue;
    p.push(0, Math.min(a, nivel), z, 0, nivel, z, 0, nivel, z + 0.1, 0, Math.min(a, nivel), z, 0, nivel, z + 0.1, 0, Math.min(b, nivel), z + 0.1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  return g;
}
// o lodo que a enxurrada da terra nua deposita no fundo do córrego (assoreamento), com a textura do leito
const matLodo = (() => {
  let base = null;
  pecas.Chao?.traverse((o) => { if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => { if (m.name === 'TerraNua') base = m; }); });
  const m = base ? base.clone() : new THREE.MeshStandardMaterial({ roughness: 0.9 });
  m.color.setRGB(1.3, 1.05, 0.72);   // o lodo novo é mais claro que o leito: silte e areia fina
  return m;
})();
const matLodoCorte = new THREE.MeshStandardMaterial({ color: 0x9a7450, roughness: 1, side: THREE.DoubleSide });
const trechos = FAIXAS.map(([x0, x1], k) => {
  const w = x1 - x0, cx = (x0 + x1) / 2;
  const plano = (larg, z, mat) => {
    const g = new THREE.PlaneGeometry(w, larg).rotateX(-Math.PI / 2).translate(cx, 0, z);
    const m = new THREE.Mesh(g, mat);
    m.renderOrder = 1; cena.add(m); return m;
  };
  const rua = plano(8.76, 4.4, materialAgua(0x6f97ab));
  const corr = plano(8.2, 12.9, materialAgua(0x4f7e86));
  corr.material.uniforms.uA.value = 0.85;
  const lodo = plano(8.2, 12.9, matLodo);
  lodo.renderOrder = 0; lodo.visible = false;
  const uv = lodo.geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / 2, uv.getY(i) * 4.1);
  // nas pontas do bloco, o corte mostra a água e o lodo dentro do leito
  let corte = null, corteLodo = null;
  if (k !== 1) {
    const lado = k === 0 ? -1 : 1;
    const mat = materialAgua(0x4f7e86);
    mat.uniforms.uA.value = 0.9; mat.side = THREE.DoubleSide;
    corte = new THREE.Mesh(new THREE.BufferGeometry(), mat);
    corte.position.x = lado * (XB + 0.01); corte.renderOrder = 1; cena.add(corte);
    corteLodo = new THREE.Mesh(new THREE.BufferGeometry(), matLodoCorte);
    corteLodo.position.x = lado * (XB + 0.02); cena.add(corteLodo);
  }
  return { k, rua, corr, lodo, corte, corteLodo, largo: false, agua: { rua: 0, corrego: 0.3, barro: 0, lodo: 0 } };
});
function aplicarAguas() {
  for (const t of trechos) {
    const a = t.agua, nivel = FUNDO_CORREGO + a.corrego;
    const cor = new THREE.Color(0x4f7e86).lerp(corBarro, a.barro);
    t.rua.position.y = -2.98 + Math.max(0.004, a.rua);
    t.rua.material.uniforms.uA.value = Math.min(0.85, a.rua * 5);
    t.rua.material.uniforms.uCor.value.copy(new THREE.Color(0x6f97ab).lerp(corBarro, a.barro * 0.7));
    t.corr.position.y = nivel;
    t.corr.material.uniforms.uCor.value.copy(cor);
    t.lodo.visible = a.lodo > 0.01;
    t.lodo.position.y = FUNDO_CORREGO + a.lodo;
    if (t.corte) {
      t.corte.geometry.dispose(); t.corte.geometry = perfilLeito(nivel);
      t.corte.material.uniforms.uCor.value.copy(cor).multiplyScalar(0.8);
      t.corteLodo.geometry.dispose(); t.corteLodo.geometry = perfilLeito(FUNDO_CORREGO + a.lodo);
      t.corteLodo.visible = t.lodo.visible;
    }
  }
}
aplicarAguas();

const GOTAS = 5000;
const chuvaGeo = new THREE.BufferGeometry();
const gotas = new Float32Array(GOTAS * 6);
const sementes = [];
for (let i = 0; i < GOTAS; i++) {
  const x = -13 + Math.random() * 26, z = -18.5 + Math.random() * 35, y = -3 + Math.random() * 17;
  sementes.push([x, y, z]);
}
chuvaGeo.setAttribute('position', new THREE.BufferAttribute(gotas, 3));
const chuva = new THREE.LineSegments(chuvaGeo, new THREE.LineBasicMaterial({ color: 0xd6e6f5, transparent: true, opacity: 0.55 }));
chuva.frustumCulled = false;
chuva.visible = false;
cena.add(chuva);
let forcaChuva = 0, tempo = 0;
palco.aoQuadro.push((dt) => {
  tempo += dt;
  parcelas.forEach((p) => { p.lamina.material.uniforms.uT.value = tempo; });
  trechos.forEach((t) => { for (const m of [t.rua, t.corr, t.corte]) if (m) m.material.uniforms.uT.value = tempo; });
  if (!chuva.visible) return;
  const n = Math.floor(GOTAS * Math.min(1, forcaChuva / 2.2));
  const vel = 14 + 4 * forcaChuva, compr = 0.25 + 0.12 * forcaChuva;
  for (let i = 0; i < n; i++) {
    const s = sementes[i];
    s[1] -= vel * dt;
    const chao = s[2] < 0 ? -s[2] * 0.25 : -3;
    if (s[1] < chao) s[1] += 17;
    gotas.set([s[0], s[1], s[2], s[0] + 0.03, s[1] + compr, s[2]], i * 6);
  }
  chuvaGeo.setDrawRange(0, n * 2);
  chuvaGeo.attributes.position.needsUpdate = true;
});

// ---------- rótulos ----------
const rotulos = [];
function rotulo(texto, pos, cls = '') {
  const el = document.createElement('div');
  el.className = 'rotulo ' + cls; el.textContent = texto;
  $('rotulos').appendChild(el);
  const r = { el, pos: pos.clone() }; rotulos.push(r); return r;
}
const v = new THREE.Vector3();
palco.aoQuadro.push(() => {
  const w = renderer.domElement.clientWidth, h = renderer.domElement.clientHeight;
  for (const r of rotulos) {
    v.copy(r.pos).project(cam);
    r.el.style.left = ((v.x + 1) / 2 * w) + 'px';
    r.el.style.top = ((1 - v.y) / 2 * h) + 'px';
    r.el.style.display = v.z > 1 ? 'none' : '';
  }
});
parcelas.forEach((p) => { p.rotulo = rotulo(NOME[p.tipo], new THREE.Vector3(p.cx, 4.2, -10), 'parcela'); });
const rotPotes = parcelas.map((p) => (p.rotPotes = POTE.dx.map((dx, i) =>
  // o rótulo pende da borda de baixo do pote, sem tapar a água; no celular cada um sai para o seu lado, com texto curto
  rotulo(i === 0 ? 'escorreu' : 'absorveu',
    new THREE.Vector3(p.cx + dx, POTE.base, POTE.z + POTE.r), 'pote' + (i === 0 ? ' esq' : ' dir')))));
// cada parcela tem a sua cor: o nome dela e os dois potes da frente
parcelas.forEach((p) => { for (const r of [p.rotulo, ...p.rotPotes]) r.el.dataset.cob = p.tipo; });
// um rótulo por bueiro, logo abaixo da grelha, na rua, longe dos potes
const rotBueiros = BUEIRO_X.map((x) => rotulo('bueiro', new THREE.Vector3(x, -2.9, 2.6), 'apagado bueiro'));
const acenderBueiros = () => rotBueiros.forEach((r) => r.el.classList.remove('apagado'));

// ---------- som ----------
const sons = {};
for (const n of ['confirmation_002', 'error_006', 'select_001', 'open_002']) sons[n] = new Audio(`media/sons/${n}.ogg`);
const lacos = { fraca: new Audio('media/sons/chuva-fraca.ogg'), forte: new Audio('media/sons/chuva-forte.ogg') };
Object.values(lacos).forEach((a) => { a.loop = true; a.volume = 0; });
let somLigado = true;
if (CELULAR) $('som').textContent = 'Som';
const tocar = (n) => { if (!somLigado) return; const a = sons[n].cloneNode(); a.volume = 0.5; a.play().catch(() => {}); };
$('som').onclick = () => {
  somLigado = !somLigado;
  $('som').setAttribute('aria-pressed', somLigado);
  $('som').textContent = somLigado ? (CELULAR ? 'Som' : 'Som ligado') : (CELULAR ? 'Mudo' : 'Som desligado');
  if (!somLigado) Object.values(lacos).forEach((a) => a.pause());
};
function somChuva(qual, alvo) {
  const a = lacos[qual];
  if (!somLigado) return;
  if (alvo > 0 && a.paused) a.play().catch(() => {});
  const v0 = a.volume;
  return animar(0.8, (s) => { a.volume = v0 + (alvo - v0) * s; if (s === 1 && alvo === 0) a.pause(); });
}

// ---------- animação ----------
const animacoes = [];
function animar(dur, f) { return new Promise((ok) => animacoes.push({ t: 0, dur, f, ok })); }
palco.aoQuadro.push((dt) => {
  for (let i = animacoes.length - 1; i >= 0; i--) {
    const a = animacoes[i]; a.t = Math.min(a.dur, a.t + dt);
    const x = a.t / a.dur; a.f(x * x * (3 - 2 * x));
    if (a.t >= a.dur) { animacoes.splice(i, 1); a.ok(); }
  }
});
const esperar = (s) => new Promise((ok) => setTimeout(ok, s * 1000));

// ---------- câmera ----------
function irPara(pos, alvo, dur = 1.0) {
  const p0 = cam.position.clone(), a0 = controles.target.clone();
  return animar(dur, (s) => { cam.position.lerpVectors(p0, pos, s); controles.target.lerpVectors(a0, alvo, s); });
}
const dolly = (f) => {
  const d = cam.position.clone().sub(controles.target);
  const n = THREE.MathUtils.clamp(d.length() * f, controles.minDistance, controles.maxDistance);
  cam.position.copy(controles.target).addScaledVector(d.normalize(), n);
};
$('mais').onclick = () => dolly(0.8);
$('menos').onclick = () => dolly(1.25);

// ---------- a chuva ----------
const historico = [];   // curvas do hidrograma (EM), uma por córrego em cada chuva
function resultado(tipo) {
  const I = INTENSIDADE[tipo];
  const porParcela = parcelas.map((p, k) => {
    const [e, i] = FRACAO[tipo][p.tipo];
    const escoa = e * I, C = trechos[k].largo ? BUEIRO.largo : BUEIRO.normal;
    const excesso = Math.max(0, escoa - C), saida = Math.min(escoa, C);
    const lama = tipo !== 'fraca' && p.tipo === 'terra';
    return {
      e, i, escoa, infiltra: i * I, excesso,
      rua: Math.min(0.42, 0.03 + excesso * 0.6),
      // o córrego recebe o que o bueiro engole e, mais tarde, o que transbordou da rua; acima de 1,6 m sai da margem
      corrego: Math.min(1.75, 0.3 + 1.2 * saida + 0.3 * excesso),
      barro: lama ? 0.85 : 0,
      lodo: lama ? 0.12 : 0,
      alaga: excesso > 0.1,
    };
  });
  return { tipo, I, porParcela, alaga: porParcela.some((r) => r.alaga) };
}
function curvas(tipo) {   // água chegando a cada córrego ao longo do tempo (modelo simplificado)
  const I = INTENSIDADE[tipo];
  return parcelas.map((p) => {
    const th = DEMORA[p.tipo], e = FRACAO[tipo][p.tipo][0] * I, pts = [];
    for (let t = 0; t <= 12; t += 0.1) pts.push([t, e * t * t * Math.exp(-t / th) / (2 * th * th * th)]);
    return { tipo: p.tipo, pts };
  });
}
const COR_COB = { mata: '#8fdc9a', terra: '#f0bf86', asfalto: '#c9ced6', parque: '#d6f29a' };
function desenharHidrograma() {
  const c = $('hidro'), g = c.getContext('2d'), W = c.width, H = c.height;
  const m = { e: 64, d: 14, c: 18, b: 52 };
  g.clearRect(0, 0, W, H);
  g.strokeStyle = '#3b4a66'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(m.e, m.c); g.lineTo(m.e, H - m.b); g.lineTo(W - m.d, H - m.b); g.stroke();
  g.fillStyle = '#a9b6cc'; g.font = '26px system-ui, sans-serif';
  g.fillText('tempo desde o começo da chuva →', m.e + 8, H - 16);
  g.save(); g.translate(28, H - m.b - 4); g.rotate(-Math.PI / 2); g.fillText('água no córrego →', 0, 0); g.restore();
  const ultimas = historico.slice(-2);
  const qmax = 1.1 * Math.max(0.15, ...ultimas.flatMap((h) => h.curvas.flatMap((cv) => cv.pts.map((p) => p[1]))));
  const xy = ([t, q]) => [m.e + t / 12 * (W - m.e - m.d), H - m.b - Math.min(q, qmax) / qmax * (H - m.b - m.c)];
  ultimas.forEach((h, i, arr) => {
    const atual = i === arr.length - 1;
    g.globalAlpha = atual ? 1 : 0.5;
    g.lineWidth = atual ? 4 : 2.5;
    g.setLineDash(atual ? [] : [8, 6]);
    h.curvas.forEach((cv) => {
      g.strokeStyle = COR_COB[cv.tipo];
      g.beginPath();
      cv.pts.forEach((p, j) => { const [x, y] = xy(p); if (j) g.lineTo(x, y); else g.moveTo(x, y); });
      g.stroke();
    });
  });
  g.globalAlpha = 1; g.setLineDash([]);
  // legenda no canto: a chuva atual, uma linha por córrego, e a chuva anterior tracejada
  const atual = ultimas.at(-1);
  g.textAlign = 'right';
  let y = m.c + 28;
  g.fillStyle = '#e6edf7'; g.fillText(atual.nome, W - m.d - 6, y);
  atual.curvas.forEach((cv) => { y += 30; g.fillStyle = COR_COB[cv.tipo]; g.fillText(`córrego ${DE[cv.tipo]}`, W - m.d - 6, y); });
  if (ultimas.length > 1) { y += 30; g.fillStyle = '#8f9bb0'; g.fillText(`tracejado: ${ultimas[0].nome}`, W - m.d - 6, y); }
  g.textAlign = 'left';
}

let chovendo = false;
async function chover(tipo, nomeCurva) {
  if (chovendo) return;
  chovendo = true;
  const R = resultado(tipo);
  if (tipo !== 'fraca') {   // as porcentagens medidas valem só para a chuva comum; nas fortes, os potes falam por si
    rotPotes.forEach((par) => par.forEach((r, i) => { r.el.textContent = i === 0 ? 'escorreu' : 'absorveu'; }));
  }
  // potes esvaziam e a chuva começa
  await Promise.all(parcelas.map((p) => animar(0.4, (s) => p.potes.forEach((q) => { q.m.scale.y = Math.max(0.0001, q.nivel * (1 - s)); }))));
  parcelas.forEach((p) => { p.potes.forEach((q) => { q.nivel = 0; }); p.frente.material.uniforms.uF.value = 0; });
  chuva.visible = true;
  forcaChuva = 0;
  const som = tipo === 'fraca' ? 'fraca' : 'forte';
  somChuva(som, tipo === 'fraca' ? 0.55 : 0.8);
  await animar(1.2, (s) => { forcaChuva = R.I * s; });
  const ini = trechos.map((t) => ({ ...t.agua }));
  const D = 6.0;
  parcelas.forEach((p, k) => {
    const r = R.porParcela[k], atraso = DEMORA[p.tipo] / 1.8;
    const lama = R.porParcela[k].barro > 0;
    const cor = lama ? corBarro : corLimpa;
    p.potes[0].m.material.color.copy(cor);
    p.potes[1].m.material.color.copy(corLimpa);
    p.lamina.material.uniforms.uCor.value.copy(lama ? new THREE.Color(0xb08a5e) : new THREE.Color(0xa9dcf2));
    const malhas = lama ? malhasSulcos(p) : [];
    const s0 = p.sulcos;
    animar(D, (s) => {
      const t = Math.max(0, (s - atraso * 0.35) / (1 - atraso * 0.35));
      p.lamina.material.uniforms.uA.value = Math.min(1, r.escoa * 1.4) * Math.sin(Math.min(1, s * 1.15) * Math.PI) ** 0.4;
      p.frente.material.uniforms.uF.value = Math.min(2.9, (0.25 + r.infiltra * 3.0) * Math.min(1, s * 1.3));
      p.potes[0].nivel = Math.min(1, r.escoa) * t;
      p.potes[1].nivel = Math.min(1, r.infiltra) * Math.max(0, (s - 0.35) / 0.65);
      p.potes.forEach((q) => { q.m.scale.y = Math.max(0.0001, q.nivel * POTE.h); q.m.visible = q.nivel > 0.002; });
      p.potes[0].fio.visible = s < 0.97 && t > 0;
      p.potes[1].fio.visible = s < 0.97 && s > 0.35 && r.infiltra > 0.05;
      p.potes.forEach((q) => { if (q.fio.visible) q.fio.scale.y = Math.max(0.05, POTE.bica - (POTE.base + q.nivel * POTE.h)); });
      if (malhas.length) { p.sulcos = Math.max(s0, s); malhas.forEach((m) => { m.morphTargetInfluences[0] = p.sulcos; }); }
    });
  });
  // cada córrego sobe no seu tempo: o do asfalto primeiro, o da mata por último
  await animar(D, (s) => {
    trechos.forEach((t, k) => {
      const r = R.porParcela[k], a0 = ini[k];
      const atraso = 0.12 + 0.3 * DEMORA[parcelas[k].tipo] / 1.8;
      const u = Math.max(0, (s - atraso) / (1 - atraso));
      t.agua.rua = a0.rua + (r.rua - a0.rua) * u;
      t.agua.corrego = a0.corrego + (r.corrego - a0.corrego) * u;
      t.agua.barro = a0.barro + (r.barro - a0.barro) * u;
      t.agua.lodo = Math.min(0.5, a0.lodo + r.lodo * u);
    });
    aplicarAguas();
  });
  parcelas.forEach((p) => { p.potes.forEach((q) => { q.fio.visible = false; }); p.lamina.material.uniforms.uA.value = 0; });
  await animar(1.0, (s) => { forcaChuva = R.I * (1 - s); });
  somChuva(som, 0);
  chuva.visible = false;
  if (EM && tipo !== 'fraca') { historico.push({ nome: nomeCurva, curvas: curvas(tipo) }); $('hidro').hidden = false; desenharHidrograma(); }
  chovendo = false;
  return R;
}
// a rua seca e o córrego baixa devagar, entre uma chuva e outra
function secar() {
  const ini = trechos.map((t) => ({ ...t.agua }));
  return animar(1.2, (s) => {
    trechos.forEach((t, k) => { t.agua.rua = ini[k].rua * (1 - s); t.agua.corrego = ini[k].corrego + (0.3 - ini[k].corrego) * s; });
    aplicarAguas();
  });
}

// ---------- tocar no mundo ----------
const ray = new THREE.Raycaster(), ponteiro = new THREE.Vector2();
const pegaBueiros = BUEIRO_X.map((x, k) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.6, 1.6), new THREE.MeshBasicMaterial({ visible: false }));
  m.position.set(x, -2.8, 1.7); m.userData.k = k;
  cena.add(m); return m;
});
let aoTocar = null;   // (o que foi tocado: {parcela} ou {bueiro: a parcela dona do bueiro})
const chave = (a) => (a ? (a.bueiro ? 'bueiro' + a.bueiro.k : a.parcela) : null);
function alvoEm(ev) {
  const r = renderer.domElement.getBoundingClientRect();
  ponteiro.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ponteiro, cam);
  const objs = [...parcelas.map((p) => p.cob), ...pegaBueiros];
  const hit = ray.intersectObjects(objs, true)[0];
  if (!hit) return null;
  if (pegaBueiros.includes(hit.object)) return { bueiro: parcelas[hit.object.userData.k] };
  const p = parcelas.find((q) => { let o = hit.object; while (o) { if (o === q.cob) return true; o = o.parent; } return false; });
  return p ? { parcela: p } : null;
}
let inicioToque = null;
renderer.domElement.addEventListener('pointerdown', (ev) => { inicioToque = [ev.clientX, ev.clientY]; });
renderer.domElement.addEventListener('pointerup', (ev) => {
  if (!inicioToque || !aoTocar) return;
  const moveu = Math.hypot(ev.clientX - inicioToque[0], ev.clientY - inicioToque[1]) > 8;
  inicioToque = null;
  if (moveu) return;
  const a = alvoEm(ev);
  if (a) aoTocar(a);
});
renderer.domElement.addEventListener('pointermove', (ev) => {
  if (!aoTocar || ev.buttons) { if (!aoTocar) realce(null); return; }
  const a = alvoEm(ev);
  renderer.domElement.style.cursor = a ? 'pointer' : '';
  realce(chave(a));
});

// ---------- destaque do que o aluno escolheu ----------
// moldura amarela nas bordas da parcela (ou da grelha do bueiro) e um preenchimento que pulsa por cima do chão;
// antes do toque, passar o mouse acende só o preenchimento, mais fraco
const COR_ESCOLHA = 0xffd27a;
const matMoldura = new THREE.MeshBasicMaterial({ color: COR_ESCOLHA, toneMapped: false });
function moldura(cantos, esp = 0.24) {
  const g = new THREE.Group();
  cantos.forEach((a, i) => {
    const b = cantos[(i + 1) % cantos.length], d = b.clone().sub(a);
    const m = new THREE.Mesh(new THREE.BoxGeometry(esp, esp, d.length() + esp), matMoldura);
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), d.normalize());
    g.add(m);
  });
  return g;
}
function preenchimento(geo) {
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: COR_ESCOLHA, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
  m.renderOrder = 3;
  return m;
}
const destaques = new Map();
parcelas.forEach((p) => {
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const g = new THREE.Group();
  const mol = moldura([V(-3.9, 0.2, -0.1), V(3.9, 0.2, -0.1), V(3.9, 4.7, -17.9), V(-3.9, 4.7, -17.9)]);
  const ench = preenchimento(geoLamina.clone().translate(0, 0.14, 0));
  g.add(mol, ench);
  g.visible = false;
  p.grupo.add(g);
  destaques.set(p, { g, mol, ench, rot: () => p.rotulo });
});
BUEIRO_X.forEach((bx, k) => {
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const g = new THREE.Group();
  const mol = moldura([V(bx - 1.1, -2.7, 0.9), V(bx + 1.1, -2.7, 0.9), V(bx + 1.1, -2.7, 2.5), V(bx - 1.1, -2.7, 2.5)], 0.18);
  const ench = preenchimento(new THREE.PlaneGeometry(2.2, 1.6).rotateX(-Math.PI / 2).translate(bx, -2.74, 1.7));
  // a grelha é pequena: uma seta amarela aponta para ela de cima
  const seta = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.1, 20).rotateX(Math.PI), matMoldura);
  seta.position.set(bx, -1.5, 1.7);
  mol.add(seta);
  g.add(mol, ench);
  g.visible = false;
  cena.add(g);
  destaques.set('bueiro' + k, { g, mol, ench, rot: () => rotBueiros[k] });
});
let escolhido = null, sobre = null;
function atualizarDestaques() {
  for (const [alvo, d] of destaques) {
    const esc = alvo === escolhido, por = alvo === sobre && !esc;
    d.g.visible = esc || por;
    d.mol.visible = esc;
    d.ench.userData.alvo = esc ? 1 : por ? 0.4 : 0;
    d.rot()?.el.classList.toggle('escolhida', esc);
  }
}
function destacar(alvo) { escolhido = alvo; sobre = null; atualizarDestaques(); }
function realce(alvo) { if (alvo !== sobre) { sobre = alvo; atualizarDestaques(); } }
let relogioDestaque = 0;
palco.aoQuadro.push((dt) => {
  relogioDestaque += dt;
  const pulso = 0.4 + 0.15 * Math.sin(relogioDestaque * 4);
  for (const d of destaques.values()) if (d.g.visible) d.ench.material.opacity = pulso * (d.ench.userData.alvo || 0);
  for (let k = 0; k < 3; k++) destaques.get('bueiro' + k).mol.children.at(-1).position.y = -1.5 + 0.18 * Math.sin(relogioDestaque * 4);
});

// ---------- painel ----------
const TOTAL = 5;
let certas = 0, total = 0;
const erros = [];
function passo(n, titulo, texto) {
  $('passo-n').textContent = `${n} de ${TOTAL}`;
  $('barra').style.width = ((n - 1) / TOTAL * 100) + '%';
  $('passo-t').textContent = titulo;
  $('passo-i').innerHTML = marcar(texto);
  retorno(''); $('frase').textContent = ''; $('conta').textContent = ''; $('fonte').textContent = '';
  $('opcoes').innerHTML = ''; $('bt-acao').hidden = true; $('bt-proxima').hidden = true;
}
const instrucao = (t) => { $('passo-i').innerHTML = marcar(t); };
function retorno(t, tipo = '') { const r = $('retorno'); r.innerHTML = marcar(t); r.className = 'retorno ' + tipo; }
const fonte = (t) => { $('fonte').innerHTML = marcar(t); };
function acao(texto, f) {
  const b = $('bt-acao'); b.textContent = texto; b.hidden = false; b.disabled = false; b.classList.add('chama');
  b.onclick = () => { b.hidden = true; b.classList.remove('chama'); f(); };
}
function proxima(f, texto = 'Próxima etapa') {
  const b = $('bt-proxima'); b.textContent = texto; b.hidden = false; b.onclick = () => { b.hidden = true; f(); };
}
function avisar(evento, extra = {}) { window.parent?.postMessage({ lab: LAB, evento, ...extra }, '*'); }
function botoes(lista) {   // [{t, f}]: botões simples no painel
  const caixa = $('opcoes'); caixa.innerHTML = '';
  for (const o of lista) {
    const b = document.createElement('button');
    b.className = 'bt'; b.type = 'button'; b.textContent = o.t; b.onclick = o.f;
    caixa.appendChild(b);
  }
}
function opcoes(lista, aoAcertar) {
  const caixa = $('opcoes'); caixa.innerHTML = '';
  let errou = false; total++;
  for (const o of [...lista].sort(() => Math.random() - 0.5)) {
    const b = document.createElement('button');
    b.className = 'bt'; b.type = 'button'; b.textContent = o.t;
    b.onclick = () => {
      if (o.certa) {
        b.classList.add('certo'); tocar('confirmation_002');
        caixa.querySelectorAll('button').forEach((x) => { x.disabled = true; });
        if (!errou) { certas++; avisar('acerto'); }
        retorno(o.explica, 'certo'); aoAcertar?.();
      } else {
        errou = true; b.classList.add('errado'); b.disabled = true; tocar('error_006');
        if (!erros.includes(o.erro)) erros.push(o.erro);
        retorno(o.explica, 'errado');
      }
    };
    caixa.appendChild(b);
  }
}
$('recolher').onclick = () => {
  document.body.classList.toggle('recolhido');
  $('recolher').textContent = document.body.classList.contains('recolhido') ? 'Abrir ▴' : 'Recolher ▾';
};
const pct = (x) => `${Math.round(x * 100)}%`;

// ---------- etapa 1: prever ----------
let aposta = null;
function etapaPrever() {
  passo(1, 'Prever', 'Estas são três parcelas de teste, iguais em tudo menos na cobertura do chão. Cada uma tem o seu trecho de rua, o seu bueiro e o seu córrego. A água que não entra no chão desce para a rua. Toque na parcela que, para você, vai mandar mais água para a rua.');
  aoTocar = (a) => {
    if (!a.parcela) return;
    aposta = a.parcela.tipo;
    aoTocar = null;
    renderer.domElement.style.cursor = '';
    destacar(a.parcela);
    rotulo('sua aposta', new THREE.Vector3(a.parcela.cx, 6.4, -10), 'aposta');

    tocar('select_001');
    retorno(`Você apostou na parcela de ${NOME[aposta].toLowerCase()}. Vamos ver.`, 'aviso');
    proxima(etapaChover, 'Ir para a chuva');
  };
}

// ---------- etapa 2: chuva fraca ----------
function etapaChover() {
  passo(2, 'Chover', 'Na frente de cada parcela há dois potes: o da esquerda recolhe a água que escorreu por cima do chão; o da direita, a água que o solo absorveu. Toque em "Chover".');
  acao('Chover', async () => {
    destacar(null);
    $('selo').textContent = 'Chuva fraca';
    await chover('fraca');
    retorno('Na mata, o solo absorveu quase toda a água: o corte escureceu fundo e o pote da esquerda quase não encheu. No asfalto foi o contrário: a água escorreu, desceu para o trecho de rua dele e fez o córrego dele subir mais. A terra nua ficou no meio. A água que o solo absorve é a infiltração; a que corre por cima é o escoamento.', 'certo');
    if (EM) {
      const fr = FRACAO.fraca;
      rotPotes[0][0].el.textContent = `escorreu ${pct(fr.mata[0])}`; rotPotes[0][1].el.textContent = `absorveu ${pct(fr.mata[1])}`;
      rotPotes[2][0].el.textContent = `escorreu ${pct(fr.asfalto[0])}`; rotPotes[2][1].el.textContent = `absorveu ${pct(fr.asfalto[1])}`;
      fonte('Mata e asfalto: proporções médias de uma bacia com cobertura natural e com 75 a 100% de superfície impermeável. O que falta para 100% volta ao ar pela evapotranspiração (40% e 30%). Fonte: FISRWG, Stream Corridor Restoration, 1998, fig. 3.21. A terra nua fica entre as duas; a figura não traz esse caso.');
    }
    await secar();
    proxima(etapaForte);
  });
}

// ---------- etapa 3: chuva forte ----------
function etapaForte() {
  passo(3, 'Chover forte', 'Agora uma chuva forte, daquelas de verão. Toque em "Chover forte" e olhe a terra nua, o córrego e a rua.');
  acao('Chover forte', async () => {
    $('selo').textContent = 'Chuva forte';
    await irPara(CELULAR ? new THREE.Vector3(-40, 68, 80) : new THREE.Vector3(-20, 11, 33), CELULAR ? new THREE.Vector3(-7, -14, 12) : new THREE.Vector3(2, -2.5, 1.5));
    const R = await chover('forte', 'chuva forte');
    acenderBueiros();
    retorno('Na terra nua a enxurrada abriu sulcos e levou terra: a água do pote saiu marrom, e o córrego dessa parcela ficou barrento, com lama no fundo. É a erosão, e a terra que chega ao córrego vai enchendo o fundo dele (assoreamento). No asfalto a água desceu de uma vez, mais do que o bueiro dá conta: aquele trecho de rua alagou e o córrego dele subiu primeiro. O córrego da mata quase não mudou.', 'aviso');
    if (EM) {
      fonte('Perda de solo medida em talhões de pesquisa no estado de São Paulo, por ano: mata, 0,004 t/ha; lavoura de algodão, com o solo descoberto entre as fileiras, 26,6 t/ha. Fonte: Bertoni e Lombardi Neto, Conservação do solo.');
      instrucao('O gráfico mostra a água chegando a cada córrego ao longo da chuva, uma linha por parcela (modelo simplificado). Agora toque em "Chuva muito forte".');
      acao('Chuva muito forte', async () => {
        $('selo').textContent = 'Chuva muito forte';
        await secar();
        await chover('muito', 'muito forte');
        retorno('Com o solo encharcado, até a mata escoa: a infiltração tem limite. Mesmo assim, ela solta menos água e mais devagar que a terra nua e o asfalto.', 'aviso');
        await secar();
        proxima(etapaConsertar);
      });
      return R;
    }
    proxima(etapaConsertar);
    return R;
  });
}

// ---------- etapa 4: consertar a rua ----------
const MOTIVO = {
  'asfaltou-terra': 'Sumiu o barro, mas agora são duas parcelas de asfalto e dois trechos de rua alagados. Asfaltar tira a lama e também tira a infiltração.',
  'trocou-mata': 'A mata era a parcela que mais segurava a chuva. Sem ela, mais água desce para o trecho de rua dela, e a rua do asfalto continua alagada.',
  'asfalto-terra': 'A rua desse trecho secou, mas agora a enxurrada leva terra: o córrego ficou barrento e o fundo dele começou a encher de lama. Troque por uma cobertura que segure o solo.',
  'bueiro': 'A rua do asfalto secou, mas toda aquela água foi de uma vez para o córrego daquele trecho, que subiu depressa e saiu da margem. O bueiro maior só mandou o problema mais depressa para outro lugar, rio abaixo.',
  'bueiro-outro': 'Esse trecho de rua não alagava, e a rua do asfalto continua cheia de água. O bueiro maior só manda mais água de uma vez para o córrego.',
  'terra-limpa': 'O córrego da terra nua parou de receber lama, mas a rua do asfalto continua alagada: a água dela vem da parcela de asfalto, encosta acima.',
  'pouco': 'Mudou pouco: a rua do asfalto ainda passa da sarjeta. Procure a troca que faz mais água entrar no chão.',
};
let tentativas = 0;
function etapaConsertar() {
  passo(4, 'Consertar a rua', 'O trecho de rua do asfalto alaga na chuva forte. Toque numa parcela para trocar a cobertura, ou toque num bueiro, na beira da rua. Depois faça chover forte de novo.');
  $('selo').textContent = 'Chuva forte';
  if (EM) instrucao('O trecho de rua do asfalto alaga na chuva forte. Mude uma coisa: toque numa parcela para trocar a cobertura, ou toque num bueiro. Depois faça chover forte de novo e compare o gráfico.');
  acenderBueiros();
  const original = () => parcelas.every((p, k) => p.tipo === ORIGINAL[k]) && trechos.every((t) => !t.largo);
  const testar = () => acao('Chover forte', async () => {
    aoTocar = null; $('opcoes').innerHTML = '';
    tentativas++;
    const mudou = parcelas.find((p, k) => p.tipo !== ORIGINAL[k]);
    const largo = trechos.find((t) => t.largo);
    const R = await chover('forte', largo ? `bueiro maior na rua ${DE[ORIGINAL[largo.k]]}` : mudou ? `${NOME[mudou.tipo].toLowerCase()} no lugar de ${NOME[ORIGINAL[mudou.k]].toLowerCase()}` : 'chuva forte');
    let erro = null;
    if (largo) erro = ORIGINAL[largo.k] === 'asfalto' ? 'bueiro' : 'bueiro-outro';
    else if (mudou && mudou.tipo === 'asfalto' && ORIGINAL[mudou.k] === 'terra') erro = 'asfaltou-terra';
    else if (mudou && ORIGINAL[mudou.k] === 'mata') erro = 'trocou-mata';
    else if (mudou && ORIGINAL[mudou.k] === 'asfalto' && mudou.tipo === 'terra') erro = 'asfalto-terra';
    else if (R.alaga) erro = mudou && ORIGINAL[mudou.k] === 'terra' ? 'terra-limpa' : 'pouco';
    if (erro) {
      tocar('error_006');
      if (!erros.includes(erro)) erros.push(erro);
      retorno(MOTIVO[erro], 'errado');
      acao('Desfazer e tentar outra', async () => {
        $('opcoes').innerHTML = '';
        destacar(null);
        trechos.forEach((t) => { t.largo = false; });
        parcelas.forEach((p, k) => { if (p.tipo !== ORIGINAL[k]) cobrir(p, ORIGINAL[k]); });
        await secar();
        etapaConsertar();
      });
      return;
    }
    tocar('confirmation_002');
    if (tentativas === 1) certas++;
    total++;
    avisar('acerto');
    const qual = `${NOME[mudou.tipo].toLowerCase()} no lugar de ${NOME[ORIGINAL[mudou.k]].toLowerCase()}`;
    retorno(`Com ${qual}, o solo absorveu mais água e a que escorreu chegou mais devagar: a rua desse trecho ficou na sarjeta e o córrego dele quase não subiu. A solução não estava na rua, mas na encosta, de onde a água vem.`, 'certo');
    if (EM) fonte('Parques e matas na cidade são chamados de soluções baseadas na natureza: aumentam a infiltração e baixam o pico da cheia.');
    proxima(etapaPergunta);
  });
  aoTocar = (a) => {
    if (chovendo || !original()) return;
    tocar('select_001');
    destacar(chave(a));
    if (a.bueiro) {
      instrucao(`Bueiro da rua ${DE[a.bueiro.tipo]}. Ele engole a água desse trecho de rua. Quer trocar por um bueiro maior?`);
      botoes([{ t: 'Alargar o bueiro', f: () => { trechos[a.bueiro.k].largo = true; aoTocar = null; $('opcoes').innerHTML = ''; retorno('Bueiro alargado. Agora faça chover forte.', 'aviso'); testar(); } }]);
      return;
    }
    const p = a.parcela;
    instrucao(`Parcela de ${NOME[p.tipo].toLowerCase()}. Trocar por:`);
    botoes(['mata', 'parque', 'asfalto', 'terra'].filter((t) => t !== p.tipo).map((t) => ({
      t: NOME[t],
      f: () => {
        cobrir(p, t); tocar('open_002'); aoTocar = null; $('opcoes').innerHTML = '';
        retorno(`A parcela agora é de ${NOME[t].toLowerCase()}. Faça chover forte para testar.`, 'aviso');
        testar();
      },
    })));
  };
}

// ---------- etapa 5: pergunta ----------
function etapaPergunta() {
  destacar(null);
  passo(5, 'Pergunta', EM
    ? 'Na chuva forte, qual cobertura teve o maior escoamento superficial?'
    : 'Uma cidade cobriu quase todo o chão com asfalto e concreto. Por que as enchentes aumentaram?');
  if (EM) {
    opcoes([
      { t: 'O asfalto', certa: true, explica: 'Certo. A superfície impermeável quase não deixa infiltrar: o escoamento é maior e chega antes ao bueiro, e o pico da cheia fica maior e antecipado.' },
      { t: 'A terra nua', erro: 'terra-escoa-mais', explica: 'A terra nua escoa muito e perde solo, mas ainda deixa uma parte da água infiltrar. O asfalto deixa bem menos.' },
      { t: 'A mata, quando a chuva é muito forte', erro: 'mata-escoa-mais', explica: 'Com o solo encharcado a mata também escoa, mas menos e mais devagar que o asfalto. Ela atrasa e achata o pico da cheia.' },
    ], terminar);
  } else {
    opcoes([
      { t: 'A água da chuva não entra no solo e escorre toda de uma vez para os rios', certa: true, explica: 'Certo. Sem chão para infiltrar, a água corre pelas ruas e chega junta aos rios, que transbordam.' },
      { t: 'A água fica empoçada sobre o asfalto e só some quando evapora', erro: 'empoca-evapora', explica: 'Você viu: a água não ficou parada no asfalto. Ela correu para a rua na hora, e é por isso que a rua alagou.' },
      { t: 'A água que fica embaixo da cidade sobe e inunda as ruas por baixo', erro: 'sobe-por-baixo', explica: 'No corte, a água quase não entrou embaixo do asfalto. A enchente veio de cima, da água que escorreu.' },
    ], terminar);
  }
}

function terminar() {
  $('barra').style.width = '100%';
  const ap = aposta ? `Você tinha apostado na parcela ${DE[aposta]}${aposta === 'asfalto' ? ', e acertou' : '; quem mandou mais água para a rua foi o asfalto'}. ` : '';
  $('frase').innerHTML = marcar(ap + (EM
    ? 'A retirada da vegetação e a impermeabilização reduzem a infiltração, aumentam o escoamento superficial e antecipam o pico da cheia. Quando a mata sai, a chuva não entra no chão.'
    : 'Quando a mata sai, a chuva não entra no chão: a terra vai embora com a enxurrada, e a água desce toda de uma vez para a rua e para o rio.'));
  avisar('fim', { certas, total, erros, aposta });
}

etapaPrever();

// ?cena=<nome>: faz sozinho as ações até um ponto, para os quadros de revisão
async function simular(ate) {
  const clicar = (texto) => [...document.querySelectorAll('#opcoes button')].find((b) => b.textContent === texto).click();
  const acaoBt = () => $('bt-acao').click(), prox = () => $('bt-proxima').click();
  const fim = () => new Promise((ok) => { const f = () => (chovendo || animacoes.length ? setTimeout(f, 100) : ok()); setTimeout(f, 200); });
  const passos = [
    ['prever', async () => { aoTocar({ parcela: parcelas[1] }); }],
    ['fraca', async () => { prox(); acaoBt(); await esperar(4.5); }],
    ['fraca-fim', async () => { await fim(); }],
    ['forte', async () => { prox(); acaoBt(); await esperar(6.5); }],
    ['forte-fim', async () => { await fim(); }],
    ...(EM ? [['muito', async () => { acaoBt(); await fim(); }]] : []),
    ['asfaltar', async () => { prox(); aoTocar({ parcela: parcelas[1] }); clicar('Asfalto'); acaoBt(); await fim(); }],
    ['bueiro', async () => { acaoBt(); await fim(); aoTocar({ bueiro: parcelas[2] }); clicar('Alargar o bueiro'); acaoBt(); await fim(); }],
    ['consertado', async () => { acaoBt(); await fim(); aoTocar({ parcela: parcelas[2] }); clicar('Parque gramado'); acaoBt(); await fim(); }],
    ['fim', async () => { prox(); clicar(EM ? 'O asfalto' : 'A água da chuva não entra no solo e escorre toda de uma vez para os rios'); await esperar(0.3); }],
  ];
  const ordem = passos.map((p) => p[0]);
  const ultimo = ordem.indexOf(ate);
  for (const [nome, f] of passos) {
    if (ordem.indexOf(nome) > ultimo) break;
    if (nome === 'fraca' && ate === 'fraca') { await f(); break; }
    if (nome === 'forte' && ate === 'forte') { await f(); break; }
    await f();
  }
}
if (params.get('cena')) await simular(params.get('cena'));
painelMovel();
window.pronto = true;
