// Elementos da paisagem (6.1): o vale do rio Claro em three.js.
// Monta o mundo a partir de modelos/paisagem.glb (Blender) e dados/instancias.json, com céu, sol das 9 h,
// névoa de distância, água, cachoeira e os dois destaques da experiência: por tipo de elemento e por plano.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { Sky } from 'three/addons/objects/Sky.js';

export const CELULAR = matchMedia('(pointer: coarse)').matches || innerWidth < 700;

// Blender (x, y, z) com Norte = +Y  →  three.js (x, z, −y) com Norte = −Z
export const b2t = (x, y, z = 0) => new THREE.Vector3(x, z, -y);

// Pontos de observação (em coordenadas do Blender; a altura vem do terreno + olho a 1,6 m)
export const PONTOS = {
  mirante: { nome: 'Mirante', pos: [-150, -327.9], olho: 1.6, deque: true, olhar: [-30, 300, 12], planos: [120, 1100] },
  ponte: { nome: 'Ponte', pos: [86.6, 24], olho: 1.6, sobre: 7.05, olhar: [10, -200, 28], planos: [45, 300] },
};

// Elementos tocáveis: âncora do rótulo (Blender x, y; z acima do chão) e grupo do destaque
export const ELEMENTOS = {
  rio: { tipo: 'natural', ancora: [-260, null, 2], nome: 'Rio' },
  relevo: { tipo: 'natural', ancora: [640, 1380, 0], nome: 'Serra (relevo)' },
  morro: { tipo: 'natural', ancora: [430, 820, 0], nome: 'Morro (relevo)' },
  mata: { tipo: 'natural', ancora: [-170, 640, 22], nome: 'Mata (vegetação nativa)' },
  cachoeira: { tipo: 'natural', ancora: [90, -192, 14], nome: 'Cachoeira' },
  ponte: { tipo: 'cultural', ancora: [90, null, 8], nome: 'Ponte' },
  estrada: { tipo: 'cultural', ancora: [-60, null, 1], nome: 'Estrada' },
  casas: { tipo: 'cultural', ancora: [330, 205, 9], nome: 'Casas' },
  igreja: { tipo: 'cultural', ancora: [180, 338, 34], nome: 'Igreja' },
  plantacao: { tipo: 'cultural', ancora: [-330, null, 3], nome: 'Plantação de milho' },
  pinus: { tipo: 'cultural', ancora: [-610, 640, 20], nome: 'Plantação de pinus' },
  mirante: { tipo: 'cultural', ancora: [-150, -328, 3], nome: 'Mirante' },
  // âncoras só para os rótulos de plano e da ponte vista de cima dela
  perto: { tipo: null, ancora: [-141, -312, 0], nome: '' },
  ponteNorte: { tipo: null, ancora: [90, 58, 8], nome: '' },
};

const rioY = (x) => 34 * Math.sin(x / 260 + 0.3) + 12 * Math.sin(x / 105 + 1.0);

// ---------------------------------------------------------------- trechos de shader comuns
// Destaque por plano: cada fragmento sabe a que distância está do observador.
const UNI = {
  uOlho: { value: new THREE.Vector3() },
  uD1: { value: 120 }, uD2: { value: 1100 },
  uPlano: { value: -1 },          // -1 nenhum, 0 primeiro plano, 1 intermediário, 2 fundo
  uTempo: { value: 0 },
};
const PLANO_GLSL = /* glsl */`
uniform vec3 uOlho; uniform float uD1, uD2, uPlano, uTempo;
varying vec3 vMundo;
vec3 aplicaPlano(vec3 c) {
  if (uPlano < -0.5) return c;
  float d = distance(vMundo, uOlho);
  float b = d < uD1 ? 0.0 : (d < uD2 ? 1.0 : 2.0);
  vec3 tintas[3]; tintas[0] = vec3(1.0, 0.55, 0.15); tintas[1] = vec3(0.25, 0.85, 0.55); tintas[2] = vec3(0.35, 0.55, 1.0);
  vec3 t = b < 0.5 ? tintas[0] : (b < 1.5 ? tintas[1] : tintas[2]);
  float lum = dot(c, vec3(0.299, 0.587, 0.114));
  float w = fwidth(d) * 1.6;
  float borda = max(1.0 - smoothstep(0.0, w, abs(d - uD1)), 1.0 - smoothstep(0.0, w, abs(d - uD2)));
  vec3 r;
  if (uPlano > 2.5) r = mix(c, t * (0.25 + lum * 1.1), 0.62);                    // os três planos ao mesmo tempo
  else if (abs(b - uPlano) < 0.5) r = mix(c, t * (0.25 + lum * 1.15), 0.55);     // o plano escolhido
  else r = mix(c, vec3(lum) * 0.5, 0.75);                                         // os outros, apagados
  return mix(r, vec3(1.0), borda * 0.9);
}`;

// Destaque por elemento: material de cada objeto recebe uDestaque (0..1) e a cor do tipo.
const RUIDO_GLSL = /* glsl */`
float hs(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(hs(i), hs(i+vec2(1,0)), f.x), mix(hs(i+vec2(0,1)), hs(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ return 0.5*vn(p) + 0.25*vn(p*2.03) + 0.125*vn(p*4.01) + 0.0625*vn(p*8.07); }`;

// detalhe de chão e de copa: variação de tom em várias escalas, que some com a distância (renderização, não pintura)
const DETALHE = {
  chao: `{ float dist = distance(vMundo, cameraPosition);
      float g = fbm(vMundo.xz * 0.045) * 0.55 + fbm(vMundo.xz * 0.35) * 0.45;
      float f = fbm(vMundo.xz * 2.1);
      float perto = 1.0 - smoothstep(30.0, 260.0, dist);
      diffuseColor.rgb *= 0.78 + 0.42 * g;
      diffuseColor.rgb *= mix(1.0, 0.8 + 0.4 * f, perto); }`,
  copa: `{ float g = fbm(vMundo.xz * 0.11 + vMundo.y * 0.05);
      diffuseColor.rgb *= 0.72 + 0.56 * g; }`,
};

function prepararMaterial(mat, { destaque = true, detalhe = null } = {}) {
  mat.userData.u = { uDestaque: { value: 0 }, uCorDest: { value: new THREE.Color(1, 1, 1) } };
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, UNI, mat.userData.u);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vMundo;')
      .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
        vec4 mundoP = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          mundoP = instanceMatrix * mundoP;
        #endif
        vMundo = (modelMatrix * mundoP).xyz;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\n${PLANO_GLSL}\n${RUIDO_GLSL}\nuniform float uDestaque; uniform vec3 uCorDest;`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${detalhe ? DETALHE[detalhe] : ''}`)
      .replace('#include <opaque_fragment>', `
        outgoingLight = aplicaPlano(outgoingLight);
        if (uDestaque > 0.001) {
          float pulso = 0.75 + 0.25 * sin(uTempo * 3.0);
          float quanto = uDestaque${detalhe === 'chao' ? ' * smoothstep(25.0, 110.0, vMundo.y)' : ''};
          outgoingLight = mix(outgoingLight, uCorDest * (0.55 + dot(outgoingLight, vec3(0.33))) , 0.55 * quanto * pulso);
        }
        #include <opaque_fragment>`);
  };
  mat.customProgramCacheKey = () => 'lab-paisagem-' + (detalhe || '');
  return mat;
}

// ---------------------------------------------------------------- água
function materialAgua(sol) {
  return new THREE.ShaderMaterial({
    fog: true,
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {
      uSol: { value: sol.clone().normalize() }, uCeu: { value: new THREE.Color(0x9cc3e6) },
      uFundo: { value: new THREE.Color(0x1d3b33) }, uDestaque: { value: 0 }, uCorDest: { value: new THREE.Color() },
    }]),
    vertexShader: /* glsl */`
      varying vec3 vMundo; varying vec3 vPos;
      #include <fog_pars_vertex>
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.0); vMundo = w.xyz; vPos = position;
        vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uSol, uCeu, uFundo, uCorDest; uniform float uDestaque;
      ${PLANO_GLSL}
      varying vec3 vPos;
      #include <fog_pars_fragment>
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
        return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      void main() {
        vec2 p = vMundo.xz;
        float t = uTempo;
        // ondulações que descem o rio (para leste, +x)
        float e = 0.6;
        float a = n(p * 0.18 + vec2(-t * 0.35, 0.0)) + 0.5 * n(p * 0.47 + vec2(-t * 0.8, t * 0.1));
        float bx = n((p + vec2(e, 0.0)) * 0.18 + vec2(-t * 0.35, 0.0)) + 0.5 * n((p + vec2(e, 0.0)) * 0.47 + vec2(-t * 0.8, t * 0.1));
        float bz = n((p + vec2(0.0, e)) * 0.18 + vec2(-t * 0.35, 0.0)) + 0.5 * n((p + vec2(0.0, e)) * 0.47 + vec2(-t * 0.8, t * 0.1));
        vec3 N = normalize(vec3(-(bx - a) * 0.9, 1.0, -(bz - a) * 0.9));
        vec3 V = normalize(cameraPosition - vMundo);
        float fres = 0.04 + 0.96 * pow(1.0 - max(dot(N, V), 0.0), 5.0);
        vec3 R = reflect(-V, N);
        vec3 ceu = mix(uCeu * 0.85, uCeu * 1.15, clamp(R.y, 0.0, 1.0));
        vec3 cor = mix(uFundo, ceu, fres);
        float brilho = pow(max(dot(R, uSol), 0.0), 220.0) * 3.0;
        cor += vec3(1.0, 0.95, 0.85) * brilho;
        cor = mix(cor, uCorDest, 0.45 * uDestaque * (0.75 + 0.25 * sin(uTempo * 3.0)));
        cor = aplicaPlano(cor);
        gl_FragColor = vec4(cor, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
}

function materialQueda() {
  return new THREE.ShaderMaterial({
    fog: true, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uDestaque: { value: 0 }, uCorDest: { value: new THREE.Color() } }]),
    vertexShader: /* glsl */`
      varying vec3 vMundo; varying vec2 vUvq;
      #include <fog_pars_vertex>
      void main() { vec4 w = modelMatrix * vec4(position, 1.0); vMundo = w.xyz;
        vUvq = vec2(position.x * 0.9, position.y);
        vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */`
      ${PLANO_GLSL}
      uniform float uDestaque; uniform vec3 uCorDest;
      varying vec2 vUvq;
      #include <fog_pars_fragment>
      float h(float x){ return fract(sin(x * 127.1) * 43758.5453); }
      void main() {
        float faixa = floor(vMundo.x * 2.2);
        float vel = 1.4 + h(faixa) * 1.2;
        float fio = fract(vMundo.y * 0.18 + uTempo * vel + h(faixa + 3.0));
        float a = 0.82 + 0.18 * smoothstep(0.2, 0.9, fio) * h(faixa + 7.0);
        vec3 cor = mix(vec3(0.88, 0.93, 0.95), vec3(1.15), smoothstep(0.4, 1.0, fio));
        cor = mix(cor, uCorDest, 0.45 * uDestaque);
        cor = aplicaPlano(cor);
        gl_FragColor = vec4(cor, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
}

// ---------------------------------------------------------------- mundo
export async function criarMundo(container, { raiz = '../..' } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.9;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  const cena = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, 1, 1.0, 9000);

  // Sol das 9 h no inverno do sul de Minas (22° S): azimute ~70° (ENE), altura ~38°
  const az = THREE.MathUtils.degToRad(70), alt = THREE.MathUtils.degToRad(36);
  const dirSol = b2t(Math.sin(az) * Math.cos(alt), Math.cos(az) * Math.cos(alt), Math.sin(alt)).normalize();

  const ceu = new Sky();
  ceu.scale.setScalar(20000);
  const uc = ceu.material.uniforms;
  uc.turbidity.value = 5.5; uc.rayleigh.value = 1.35; uc.mieCoefficient.value = 0.004; uc.mieDirectionalG.value = 0.8;
  uc.sunPosition.value.copy(dirSol);
  cena.add(ceu);

  const corNevoa = new THREE.Color(0xa9c0d6);
  cena.fog = new THREE.FogExp2(corNevoa, 0.00034);

  const hemi = new THREE.HemisphereLight(0xcfe0f5, 0x4a4632, 1.15);
  cena.add(hemi);
  const sol = new THREE.DirectionalLight(0xfff1dc, 3.1);
  sol.castShadow = true;
  sol.shadow.mapSize.set(CELULAR ? 2048 : 4096, CELULAR ? 2048 : 4096);
  sol.shadow.bias = -0.0004;
  sol.shadow.normalBias = 0.6;
  const sc = sol.shadow.camera;
  Object.assign(sc, { left: -900, right: 900, top: 900, bottom: -900, near: 10, far: 4000 });
  cena.add(sol, sol.target);
  const posicionarSombra = (alvo) => {   // a sombra acompanha a região que a câmera olha
    sol.target.position.copy(alvo);
    sol.position.copy(alvo).addScaledVector(dirSol, 1800);
    sc.updateProjectionMatrix();
  };

  // modelos
  const draco = new DRACOLoader().setDecoderPath(`${raiz}/vendor/three-0.170.0/addons/libs/draco/gltf/`);
  const loader = new GLTFLoader().setDRACOLoader(draco);
  const [gltf, inst] = await Promise.all([
    loader.loadAsync(`${raiz}/modelos/paisagem.glb`),
    fetch(`${raiz}/experiencias/paisagem/dados/instancias.json`).then((r) => r.json()),
  ]);

  const grupos = {};          // elemento → [materiais com uDestaque]
  const registrar = (el, mat) => { if (!el) return; (grupos[el] ||= []).push(mat); };
  const tocaveis = [];        // objetos para raycast
  const prototipos = {};
  let terreno = null;
  const agua = materialAgua(dirSol);
  const queda = materialQueda();

  gltf.scene.traverse((o) => {
    if (!o.isMesh) return;
    const pai = o.parent && o.parent !== gltf.scene ? o.parent : o;
    const ud = { ...pai.userData, ...o.userData };
    if (ud.prototipo) return;
    const nome = o.name;
    if (/^(Rio|Corrego)/.test(nome)) { o.material = agua; registrar(ud.elemento, agua); }
    else if (/^Cachoeira/.test(nome)) { o.material = queda; registrar('cachoeira', queda); o.renderOrder = 2; }
    else {
      const m = new THREE.MeshLambertMaterial({ vertexColors: true });
      const det = /^Terreno/.test(nome) ? 'chao' : (/^Mata/.test(nome) ? 'copa' : null);
      o.material = prepararMaterial(m, { detalhe: det });
      registrar(ud.elemento, m);
      o.castShadow = !/^Mata(Serra|Borda)/.test(nome);
      o.receiveShadow = true;
    }
    o.userData.elemento = ud.elemento;
    if (/^Terreno/.test(nome)) terreno = o;
    tocaveis.push(o);
  });
  // protótipos (árvores, gente, gado, veículos) viram InstancedMesh
  gltf.scene.traverse((o) => { if (o.userData.prototipo) prototipos[o.userData.prototipo] = o; });
  const porProto = {};
  for (const i of inst.instancias) (porProto[i.p] ||= []).push(i);
  const CORES = { vermelho: 0xb3221c, branco: 0xf0f0ee, prata: 0xa9adb3, azul: 0x2a5aa8, verde: 0x3d6b3d, amarelo: 0xe0b020 };
  const ELEM_PROTO = { pinus: 'pinus', vaca: null, pessoa_a: null, pessoa_b: null };
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), eixoY = new THREE.Vector3(0, 1, 0);
  for (const [nome, lista] of Object.entries(porProto)) {
    const proto = prototipos[nome];
    if (!proto) continue;
    const malhas = [];
    proto.traverse((o) => { if (o.isMesh) malhas.push(o); });
    proto.updateMatrixWorld(true);
    for (const mm of malhas) {
      let mat = mm.material.clone();
      if (mat.metalness !== undefined) mat.metalness = 0;
      if (mat.map) { mat.map.anisotropy = 4; }
      const lam = new THREE.MeshLambertMaterial({ map: mat.map || null, color: mat.color, vertexColors: !!mm.geometry.attributes.color, transparent: false, alphaTest: mat.alphaTest || 0, side: mat.side });
      prepararMaterial(lam);
      const el = nome in ELEM_PROTO ? ELEM_PROTO[nome] : null;
      if (el) registrar(el, lam);
      const im = new THREE.InstancedMesh(mm.geometry, lam, lista.length);
      const local = mm.matrixWorld.clone().premultiply(new THREE.Matrix4().copy(proto.matrixWorld).invert());
      lista.forEach((it, k) => {
        p.set(...it.pos); q.setFromAxisAngle(eixoY, it.r); s.setScalar(it.s);
        m4.compose(p, q, s).multiply(local);
        im.setMatrixAt(k, m4);
        if (it.cor && im.setColorAt) im.setColorAt(k, new THREE.Color(CORES[it.cor] || 0xffffff));
      });
      im.castShadow = !['urubu'].includes(nome);
      im.receiveShadow = true;
      im.userData.elemento = el;
      im.computeBoundingSphere();
      cena.add(im);
      if (el) tocaveis.push(im);
    }
  }
  gltf.scene.traverse((o) => { if (o.userData.prototipo) o.visible = false; });
  cena.add(gltf.scene);

  // altura do terreno por raio (para pontos de observação e âncoras)
  const ray = new THREE.Raycaster();
  const alturaEm = (x, y) => {
    ray.set(b2t(x, y, 3000), new THREE.Vector3(0, -1, 0));
    const h = ray.intersectObject(terreno, false)[0];
    return h ? h.point.y : 0;
  };

  // âncoras dos rótulos
  const ancoras = {};
  for (const [id, e] of Object.entries(ELEMENTOS)) {
    const [x, y0, dz] = e.ancora;
    const y = y0 === null ? rioY(x) + (id === 'estrada' ? 58 : id === 'plantacao' ? 200 : 0) : y0;
    const base = id === 'rio' ? 0.6 : (/^ponte/.test(id) ? 0 : alturaEm(x, y));
    ancoras[id] = b2t(x, y, base + dz);
  }

  // câmera nos pontos de observação
  const pontos = {};
  for (const [id, pt] of Object.entries(PONTOS)) {
    const [x, y] = pt.pos;
    const z = (pt.sobre ?? (pt.deque ? alturaEm(-150, -330) + 0.3 : alturaEm(x, y))) + pt.olho;
    const [ox, oy, oz] = pt.olhar;
    pontos[id] = { ...pt, olhoT: b2t(x, y, z), alvoT: b2t(ox, oy, oz) };
  }

  function irPara(id, { olhar } = {}) {
    const pt = pontos[id];
    camera.position.copy(pt.olhoT);
    camera.lookAt(olhar ? b2t(...olhar) : pt.alvoT);
    UNI.uOlho.value.copy(pt.olhoT);
    UNI.uD1.value = pt.planos[0]; UNI.uD2.value = pt.planos[1];
    const frente = new THREE.Vector3(); camera.getWorldDirection(frente);
    posicionarSombra(pt.olhoT.clone().addScaledVector(frente, id === 'mirante' ? 600 : 250).setY(0));
  }

  const CORT = { natural: new THREE.Color(0x3ddc84), cultural: new THREE.Color(0xff9f1c) };
  function destacar(ids, valor = 1) {
    for (const [el, mats] of Object.entries(grupos)) {
      const liga = ids.includes(el);
      const tipo = ELEMENTOS[el]?.tipo || 'natural';
      for (const m of mats) {
        const u = m.userData?.u || m.uniforms;
        if (!u) continue;
        u.uDestaque.value = liga ? valor : 0;
        u.uCorDest.value.copy(CORT[tipo]);
      }
    }
  }
  function destacarPlano(i) { UNI.uPlano.value = i; }

  function tamanho(w, h) {
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function render(t = 0) {
    UNI.uTempo.value = t;
    agua.uniforms.uTempo = UNI.uTempo; queda.uniforms.uTempo = UNI.uTempo;
    for (const k of ['uOlho', 'uD1', 'uD2', 'uPlano']) { agua.uniforms[k] = UNI[k]; queda.uniforms[k] = UNI[k]; }
    UNI.uOlho.value.copy(camera.position);
    renderer.render(cena, camera);
  }

  function projetar(v) {      // posição de um ponto 3D na tela (px) e se está à frente
    const c = v.clone().project(camera);
    const r = renderer.domElement.getBoundingClientRect();
    return { x: (c.x + 1) / 2 * r.width, y: (1 - c.y) / 2 * r.height, frente: c.z < 1 };
  }

  // visível de verdade? (nada do mundo entre o olho e a âncora)
  function visivel(id) {
    const a = ancoras[id], o = camera.position;
    const dir = a.clone().sub(o); const d = dir.length(); dir.normalize();
    ray.set(o, dir); ray.far = d - 6;
    const h = ray.intersectObjects([terreno], false);
    ray.far = Infinity;
    return h.length === 0;
  }

  return { renderer, cena, camera, irPara, destacar, destacarPlano, tamanho, render, projetar, ancoras, pontos, visivel, tocaveis, UNI, alturaEm };
}
