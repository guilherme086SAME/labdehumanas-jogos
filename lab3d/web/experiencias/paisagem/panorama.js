// Elementos da paisagem: o vale renderizado no Cycles em 360 graus (blender/scripts/paisagem_panorama.py),
// visto de dois pontos de observação (mirante e ponte), com oito perguntas curtas (DESIGN.md, seção 3, revisão
// de 10/12/2026). Para cada ponto há a cena (webp), os elementos (uma cor por elemento), a distância, as máscaras
// suaves de cada elemento, os planos e as linhas de fronteira dos planos.
// O que se move: a água, as nuvens, as sombras das nuvens e o vento nas plantações são animados no shader, dentro
// das máscaras; os veículos da estrada e os urubus são modelos 3D (modelos/paisagem-moveis.glb) desenhados do
// mesmo ponto de vista e escondidos atrás do relevo pelo mapa de distância (dados/movimento.json).
// Orientação das imagens: centro = norte, direita = leste; topo = zênite.
// ?etapa=paisagem | paisagem-m   ·   ?pergunta=1..9 (9 = fim; para testes e quadros)   ·   ?ponto=mirante | ponte
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const q = new URLSearchParams(location.search);
const EM = (q.get('etapa') || 'paisagem') === 'paisagem-m';
const avisaPai = (msg) => { try { parent.postMessage(Object.assign({ lab: 'paisagem' }, msg), '*'); } catch (_) {} };

// mesmas cores de ELEM_COR em paisagem_panorama.py (urubus e nuvens não estão no mapa: são achados de outro jeito)
const ELEM = {
  rio: [[0, 90, 255], 'natural', 'Rio', EM ? 'hidrografia' : 'água que corre no vale'],
  relevo: [[150, 90, 30], 'natural', 'Serra', EM ? 'relevo: escarpas e pães de açúcar de granito' : 'relevo: as partes altas do terreno'],
  morro: [[220, 170, 60], 'natural', 'Morro', 'relevo'],
  mata: [[0, 160, 40], 'natural', 'Mata', EM ? 'vegetação nativa (Mata Atlântica)' : 'vegetação que nasceu sozinha'],
  cachoeira: [[0, 230, 255], 'natural', 'Cachoeira', EM ? "hidrografia: queda d'água num degrau do relevo" : 'água caindo de um degrau de pedra'],
  ponte: [[255, 0, 0], 'cultural', 'Ponte', ''],
  estrada: [[90, 90, 90], 'cultural', 'Estrada', ''],
  casas: [[255, 120, 0], 'cultural', 'Casas', ''],
  igreja: [[255, 255, 0], 'cultural', 'Igreja', ''],
  plantacao: [[180, 255, 0], 'cultural', 'Milharal', EM ? 'agricultura' : 'plantação'],
  pinus: [[0, 90, 60], 'cultural', 'Pinheiral', EM ? 'silvicultura: pinus plantado em fileiras' : 'parece mata, mas foi plantado em fileiras'],
  mirante: [[200, 0, 200], 'cultural', 'Mirante', EM ? 'ponto de observação' : 'de onde você olhava o vale'],
  pasto: [[160, 200, 140], 'cultural', 'Pasto', EM ? 'pecuária: a mata deu lugar ao capim' : 'capim plantado para o gado'],
  gado: [[255, 200, 200], 'cultural', 'Gado', ''],
  veiculos: [[120, 0, 255], 'cultural', 'Carros', EM ? 'circulação de pessoas e mercadorias' : 'andando na estrada'],
  pessoas: [[255, 0, 150], 'cultural', 'Pessoas', ''],
  urubus: [null, 'natural', 'Urubus', EM ? 'aves planando nas correntes de ar quente' : 'aves voando em círculos'],
  nuvens: [null, 'natural', 'Nuvens', EM ? 'o vento desloca as nuvens e as sombras delas' : 'o vento empurra as nuvens'],
};
const PLANOS = EM ? ['Primeiro plano', 'Segundo plano', 'Fundo'] : ['Perto', 'Meio', 'Longe'];
const PLANOS_FRASE = EM ? ['no primeiro plano', 'no segundo plano', 'no fundo'] : ['perto', 'no meio', 'longe'];
const CORP = ['#e0730d', '#18935a', '#2f62d8'];

const palco = document.getElementById('palco');
const ui = document.getElementById('ui');
const renderer = new THREE.WebGLRenderer({ antialias: false });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.autoClear = false;
palco.appendChild(renderer.domElement);

const gl = renderer.getContext();
const maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE);
const leve = matchMedia('(pointer: coarse)').matches || maxTex < 6144;
const pasta = './panorama/';
const LOG_DIST = Math.log(20001);      // DIST_MAX em paisagem_panorama.py: v = ln(1+d) / ln(1+20000)

function carregar(url, cor, linear = cor) {
  return new Promise((ok, erro) => new THREE.TextureLoader().load(url, (t) => {
    t.flipY = false;
    t.generateMipmaps = false;
    t.minFilter = t.magFilter = linear ? THREE.LinearFilter : THREE.NearestFilter;
    t.wrapS = THREE.RepeatWrapping;
    t.colorSpace = cor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    ok(t);
  }, undefined, erro));
}
// cópia na CPU (elementos e planos), para saber o que foi tocado
async function pixels(url) {
  const img = new Image(); img.src = url; await img.decode();
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0);
  return { w: img.width, h: img.height, d: x.getImageData(0, 0, img.width, img.height).data };
}

// ---------------------------------------------------------------- shader do panorama
const GLSL_RUIDO = /* glsl */`
  float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float ruido(vec2 p){
    vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  float fbm(vec2 p){ return 0.55 * ruido(p) + 0.3 * ruido(p * 2.1 + 7.3) + 0.15 * ruido(p * 4.3 + 1.7); }`;
const mat = new THREE.ShaderMaterial({
  depthTest: false, depthWrite: false,
  uniforms: {
    tCena: { value: null }, tPlan: { value: null }, tLin: { value: null },
    tM0: { value: null }, tM1: { value: null }, tM2: { value: null }, tM3: { value: null },
    uS0: { value: new THREE.Vector3() }, uS1: { value: new THREE.Vector3() }, uS2: { value: new THREE.Vector3() }, uS3: { value: new THREE.Vector3() },
    tMov: { value: null }, tDist: { value: null },
    uDest: { value: 0 }, uRaio: { value: 0.001 },
    uYaw: { value: 0 }, uPitch: { value: 0 }, uTan: { value: new THREE.Vector2(1, 1) },
    uPlano: { value: -1 }, uPlanT: { value: 0 }, uTempo: { value: 0 }, uLuz: { value: 1 }, uMov: { value: 1 },
    uOlho: { value: new THREE.Vector3() }, uSol: { value: new THREE.Vector3(0.74, 0.62, 0.27) },
  },
  vertexShader: /* glsl */`varying vec2 vNdc; void main(){ vNdc = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
  fragmentShader: /* glsl */`
    precision highp float;
    varying vec2 vNdc;
    uniform sampler2D tCena, tPlan, tLin, tMov, tDist, tM0, tM1, tM2, tM3;
    uniform float uYaw, uPitch, uPlano, uPlanT, uTempo, uDest, uRaio, uLuz, uMov;
    uniform vec3 uS0, uS1, uS2, uS3, uOlho, uSol;    // uS: canais acesos em cada arquivo de máscaras
    uniform vec2 uTan;
    const float PI = 3.14159265;
    ${GLSL_RUIDO}
    vec2 uvDe(vec3 d){                       // d: x = leste, y = cima, z = norte
      float az = atan(d.x, d.z);
      float el = asin(clamp(d.y, -1.0, 1.0));
      return vec2(0.5 + az / (2.0 * PI), 0.5 - el / PI);
    }
    float masc(vec2 uv){
      return clamp(dot(texture2D(tM0, uv).rgb, uS0) + dot(texture2D(tM1, uv).rgb, uS1) + dot(texture2D(tM2, uv).rgb, uS2) + dot(texture2D(tM3, uv).rgb, uS3), 0.0, 1.0);
    }
    // o resto da paisagem, quando algo está em destaque: mais escuro e com menos cor
    vec3 apagar(vec3 c){ float lum = dot(c, vec3(0.2126, 0.7152, 0.0722)); return mix(c, vec3(lum), 0.5) * 0.45; }
    void main(){
      vec3 d = normalize(vec3(vNdc.x * uTan.x, vNdc.y * uTan.y, 1.0));
      float cp = cos(uPitch), sp = sin(uPitch);
      d = vec3(d.x, d.y * cp + d.z * sp, -d.y * sp + d.z * cp);
      float cy = cos(uYaw), sy = sin(uYaw);
      d = vec3(d.x * cy + d.z * sy, d.y, -d.x * sy + d.z * cy);
      vec2 uv = uvDe(d);
      vec3 c = texture2D(tCena, uv).rgb;     // textura sRGB: o WebGL já entrega em linear
      if (uMov > 0.001) {
        vec4 mv = texture2D(tMov, uv);         // R rio, G cachoeira, B milharal e pasto, A céu
        // água do rio: ondulação que corre para leste (o rio corre de oeste para leste)
        if (mv.r > 0.01) {
          float sent = d.z >= 0.0 ? 1.0 : -1.0;
          vec2 qa = vec2(uv.x * 1500.0 - uTempo * 1.1 * sent, uv.y * 2600.0);
          vec2 off = (vec2(ruido(qa), ruido(qa * 1.7 + vec2(3.1, 7.2))) - 0.5) * vec2(3.0e-4, 2.6e-4);
          vec3 ca = texture2D(tCena, uv + off).rgb;
          float brilho = pow(ruido(qa * vec2(0.7, 1.3) + vec2(uTempo * 0.4 * sent, 0.0)), 9.0) * 0.5;
          c = mix(c, ca + brilho * (0.4 + dot(ca, vec3(0.33))), mv.r * uMov);
        }
        // cachoeira: faixas claras que descem
        if (mv.g > 0.01) {
          float f = ruido(vec2(uv.x * 9000.0, uv.y * 900.0 + uTempo * 5.0));
          vec3 cq = texture2D(tCena, uv + vec2(0.0, (f - 0.5) * 2.0e-4)).rgb;
          c = mix(c, mix(cq, cq * 1.3 + 0.05, smoothstep(0.5, 0.95, f)), mv.g * uMov);
        }
        // vento no milharal e no pasto: rajadas que atravessam a plantação
        if (mv.b > 0.01) {
          float r = fbm(vec2(uv.x * 420.0 - uTempo * 0.9, uv.y * 260.0));
          c *= 1.0 + 0.11 * (r - 0.5) * mv.b * uMov;
        }
        float v = texture2D(tDist, uv).r;
        if (mv.a > 0.5) {
          // nuvens: o céu vai e volta devagar na horizontal (o sol fica parado)
          vec2 uv2 = uv + vec2(0.006 * sin(uTempo * 0.03), 0.0);
          float ceu2 = texture2D(tMov, uv2).a;
          float longeSol = 1.0 - smoothstep(0.95, 0.985, dot(d, uSol));
          c = mix(c, texture2D(tCena, uv2).rgb, smoothstep(0.5, 0.9, ceu2) * longeSol * uMov);
        } else if (v > 0.003) {
          // sombras das nuvens: o ponto do chão recebe a sombra de uma camada de nuvens a 1500 m, na direção do sol
          float dist = exp(v * ${LOG_DIST.toFixed(5)}) - 1.0;
          vec3 p = uOlho + d * dist;
          vec2 pc = p.xz + uSol.xz * (1500.0 - p.y) / max(uSol.y, 0.2);
          float n = fbm(pc / 700.0 + vec2(uTempo * 7.0, uTempo * 2.5) / 700.0);
          c *= 1.0 - 0.2 * smoothstep(0.5, 0.72, n) * uMov;
        }
      }
      if (uDest > 0.001) {
        // destaque como luz: o elemento fica com a cor da foto; o resto escurece e perde cor; halo suave em volta
        float m = masc(uv);
        float b = 0.0;
        for (int i = 0; i < 8; i++) {
          float a = float(i) * 0.7854;
          vec2 o = vec2(cos(a), sin(a) * 2.0);           // a imagem equirretangular é 2:1
          b += masc(uv + o * uRaio) + masc(uv + o * uRaio * 0.5);
        }
        b /= 16.0;
        float halo = smoothstep(0.02, 0.45, b) * (1.0 - m);
        vec3 r = mix(apagar(c), c * 1.08, m);
        float pulso = 0.75 + 0.25 * sin(uTempo * 2.6);
        r += vec3(1.0, 0.96, 0.86) * halo * 0.32 * pulso;
        c = mix(c, r, uDest);
      }
      if (uPlanT > 0.001) {
        // planos: máscaras suaves renderizadas no Cycles (R perto, G meio, B longe; céu em nenhum) e as fronteiras
        vec3 p = texture2D(tPlan, uv).rgb;
        float linha = texture2D(tLin, uv).r;
        vec3 r;
        if (uPlano > 2.5) {
          r = mix(c, vec3(1.0, 0.97, 0.9), linha * 0.8);
        } else {
          vec3 canal = vec3(uPlano < 0.5 ? 1.0 : 0.0, abs(uPlano - 1.0) < 0.5 ? 1.0 : 0.0, uPlano > 1.5 ? 1.0 : 0.0);
          float m = dot(p, canal);
          r = mix(apagar(c), c * 1.08, m);
          r = mix(r, vec3(1.0, 0.97, 0.9), linha * 0.6);
        }
        c = mix(c, r, uPlanT);
      }
      gl_FragColor = vec4(c * uLuz, 1.0);
      #include <colorspace_fragment>
    }`,
});
const cena = new THREE.Scene();
const tela = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
tela.frustumCulled = false;
cena.add(tela);
const cam = new THREE.Camera();
const pretoTex = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); pretoTex.needsUpdate = true;

// máscara do movimento de cada ponto (uma textura só): R rio, G cachoeira, B milharal + pasto, A céu.
// A linha 0 do alvo guarda o topo da imagem, como nas texturas carregadas com flipY = false.
const matMov = new THREE.ShaderMaterial({
  depthTest: false, depthWrite: false,
  uniforms: { t0: { value: null }, t1: { value: null }, t2: { value: null }, t3: { value: null }, tDist: { value: null },
    f0: { value: new THREE.Vector4() }, c0: { value: new THREE.Vector3() }, f1: { value: new THREE.Vector4() }, c1: { value: new THREE.Vector3() },
    f2: { value: new THREE.Vector4() }, c2: { value: new THREE.Vector3() }, f3: { value: new THREE.Vector4() }, c3: { value: new THREE.Vector3() } },
  vertexShader: /* glsl */`varying vec2 vUv; void main(){ vUv = vec2(position.x * 0.5 + 0.5, 0.5 + position.y * 0.5); gl_Position = vec4(position.xy, 0.0, 1.0); }`,
  fragmentShader: /* glsl */`
    precision highp float;
    varying vec2 vUv;
    uniform sampler2D t0, t1, t2, t3, tDist;
    uniform vec4 f0, f1, f2, f3;  // arquivo de cada máscara (one-hot): rio, cachoeira, milharal, pasto
    uniform vec3 c0, c1, c2, c3;  // canal de cada máscara (one-hot)
    float m(vec4 f, vec3 c){
      return dot(texture2D(t0, vUv).rgb, c) * f.x + dot(texture2D(t1, vUv).rgb, c) * f.y + dot(texture2D(t2, vUv).rgb, c) * f.z + dot(texture2D(t3, vUv).rgb, c) * f.w;
    }
    void main(){
      float ceu = texture2D(tDist, vUv).r < 0.003 ? 1.0 : 0.0;
      gl_FragColor = vec4(m(f0, c0), m(f1, c1), clamp(m(f2, c2) + m(f3, c3), 0.0, 1.0), ceu);
    }`,
});
function mascaraMovimento(man, masc, tDist) {
  const rt = new THREE.WebGLRenderTarget(2048, 1024, { depthBuffer: false, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping });
  const U = matMov.uniforms;
  ['rio', 'cachoeira', 'plantacao', 'pasto'].forEach((id, k) => {
    const r = man.elementos[id], f = U[`f${k}`].value.set(0, 0, 0, 0), c = U[`c${k}`].value.set(0, 0, 0);
    if (r) { f.setComponent(r[0], 1); c.setComponent(r[1], 1); }
  });
  [U.t0.value, U.t1.value, U.t2.value, U.t3.value] = [0, 1, 2, 3].map((i) => masc[i] || pretoTex);
  U.tDist.value = tDist;
  tela.material = matMov;
  renderer.setRenderTarget(rt);
  renderer.setViewport(0, 0, 2048, 1024); renderer.setScissorTest(false);
  renderer.clear();
  renderer.render(cena, cam);
  renderer.setRenderTarget(null);
  tela.material = mat;
  rt.texture.wrapS = THREE.RepeatWrapping;
  rt.texture.userData.rt = rt;
  return rt.texture;
}

// ---------------------------------------------------------------- pontos de observação
const retrato = innerWidth < innerHeight;
const rad = THREE.MathUtils.degToRad;
const VISTA0 = {
  mirante: { yaw: rad(retrato ? 16 : 8), pitch: rad(-7), fov: 72 },
  ponte: { yaw: rad(181), pitch: rad(-2), fov: 72 },
};
const vistas = { mirante: { ...VISTA0.mirante }, ponte: { ...VISTA0.ponte } };
const DADOS = {};
let ponto = q.get('ponto') === 'ponte' ? 'ponte' : 'mirante';
let vista = vistas[ponto];
if (q.has('yaw')) vista.yaw = rad(Number(q.get('yaw')));
if (q.has('pitch')) vista.pitch = rad(Number(q.get('pitch')));

async function carregarPonto(p) {
  if (DADOS[p]) return DADOS[p];
  const sufixo = leve ? '-4k' : '';
  const man = await (await fetch(`${pasta}${p}-mascaras.json`)).json();
  const [tc, tp, tl, td, pix, plan, ...masc] = await Promise.all([
    carregar(`${pasta}${p}${sufixo}.webp`, true),
    carregar(`${pasta}${p}-planos.png`, false, true),
    carregar(`${pasta}${p}-linhas.png`, false, true),
    carregar(`${pasta}${p}-distancia.png`, false, true),
    pixels(`${pasta}${p}-elementos.png`),
    pixels(`${pasta}${p}-planos.png`),
    ...man.arquivos.map((a) => carregar(`${pasta}${a}`, false, true)),
  ]);
  const tm = mascaraMovimento(man, masc, td);
  DADOS[p] = { tc, tp, tl, td, tm, pix, plan, man, masc, centros: centros(pix) };
  DADOS[p].planoDe = planosDosElementos(pix, plan);
  return DADOS[p];
}
const dadosDe = (p) => DADOS[p];
function aplicar(dd, p = ponto) {
  const U = mat.uniforms;
  U.tM0.value = dd.masc[0] || pretoTex; U.tM1.value = dd.masc[1] || pretoTex; U.tM2.value = dd.masc[2] || pretoTex; U.tM3.value = dd.masc[3] || pretoTex;
  U.tCena.value = dd.tc; U.tPlan.value = dd.tp; U.tLin.value = dd.tl; U.tMov.value = dd.tm; U.tDist.value = dd.td;
  MOV.U.tDist.value = dd.td;
  if (MOV.dados) {
    const o = MOV.dados.olhos[p];
    U.uOlho.value.set(o[0], o[1], -o[2]);            // three.js (z = sul) → panorama (z = norte)
    MOV.U.uOlho.value.set(o[0], o[1], o[2]);
  }
}

// direção de cada elemento: a coluna da imagem com mais pixels do elemento e, nela, a altura mediana
function centros(pix) {
  const B = 128, hist = {}, ys = {};
  const cores = Object.entries(ELEM).filter(([, [c]]) => c).map(([id, [c]]) => [id, c]);
  for (let y = 0; y < pix.h; y += 2) for (let x = 0; x < pix.w; x += 2) {
    const i = (y * pix.w + x) * 4;
    const r = pix.d[i], g = pix.d[i + 1], b = pix.d[i + 2];
    for (const [id, c] of cores) {
      if (Math.abs(r - c[0]) + Math.abs(g - c[1]) + Math.abs(b - c[2]) < 12) {
        const k = Math.floor(x / pix.w * B);
        (hist[id] ||= new Array(B).fill(0))[k]++;
        ((ys[id] ||= {})[k] ||= []).push(y);
        break;
      }
    }
  }
  const out = {};
  for (const id of Object.keys(hist)) {
    const h = hist[id];
    let k = 0; for (let j = 1; j < B; j++) if (h[j] > h[k]) k = j;
    const yy = ys[id][k].sort((a, b) => a - b);
    const u = (k + 0.5) / B, v = yy[Math.floor(yy.length / 2)] / pix.h;
    const az = (u - 0.5) * 2 * Math.PI, el = (0.5 - v) * Math.PI;
    out[id] = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
  }
  return out;
}
// plano em que cada elemento mais aparece (a resposta das perguntas de perto, meio e longe sai daqui)
function planosDosElementos(pix, plan) {
  const cont = {};
  const cores = Object.entries(ELEM).filter(([, [c]]) => c).map(([id, [c]]) => [id, c]);
  for (let y = 0; y < pix.h; y += 2) for (let x = 0; x < pix.w; x += 2) {
    const i = (y * pix.w + x) * 4;
    const r = pix.d[i], g = pix.d[i + 1], b = pix.d[i + 2];
    for (const [id, c] of cores) {
      if (Math.abs(r - c[0]) + Math.abs(g - c[1]) + Math.abs(b - c[2]) < 12) {
        const px = Math.floor(x / pix.w * plan.w), py = Math.floor(y / pix.h * plan.h);
        const j = (py * plan.w + px) * 4;
        const pc = [plan.d[j], plan.d[j + 1], plan.d[j + 2]];
        const k = pc.indexOf(Math.max(...pc));
        if (pc[k] > 128) (cont[id] ||= [0, 0, 0])[k]++;
        break;
      }
    }
  }
  const out = {};
  for (const [id, c] of Object.entries(cont)) out[id] = c.indexOf(Math.max(...c));
  return out;
}

// ---------------------------------------------------------------- vista
// A paisagem ocupa a área de cima; no celular o cartão da pergunta fica embaixo e a vista encolhe (VH).
let W = 1, H = 1, VW = 1, VH = 1;
function tans(v = vista, w = VW, h = VH) {
  // fov horizontal em paisagem, vertical em retrato (o celular em pé não fica com a vista estreita demais)
  const a = w / h;
  const f = rad(v.fov) / 2;
  if (a >= 1) return [Math.tan(f), Math.tan(f) / a];
  const tv = Math.tan(f * 0.95);
  return [tv * a, tv];
}
function dirDe(px, py, v = vista, w = VW, h = VH) {
  const [tx, ty] = tans(v, w, h);
  const nx = (px / w) * 2 - 1, ny = 1 - (py / h) * 2;
  let d = new THREE.Vector3(nx * tx, ny * ty, 1).normalize();
  const cp = Math.cos(v.pitch), sp = Math.sin(v.pitch);
  d = new THREE.Vector3(d.x, d.y * cp + d.z * sp, -d.y * sp + d.z * cp);
  const cy = Math.cos(v.yaw), sy = Math.sin(v.yaw);
  return new THREE.Vector3(d.x * cy + d.z * sy, d.y, -d.x * sy + d.z * cy);
}
function telaDe(d, v = vista, w = VW, h = VH) {
  // inverso de dirDe: direção do mundo → pixel (ou null se atrás)
  const cy = Math.cos(-v.yaw), sy = Math.sin(-v.yaw);
  let e = new THREE.Vector3(d.x * cy + d.z * sy, d.y, -d.x * sy + d.z * cy);
  const cp = Math.cos(-v.pitch), sp = Math.sin(-v.pitch);
  e = new THREE.Vector3(e.x, e.y * cp + e.z * sp, -e.y * sp + e.z * cp);
  if (e.z <= 0.05) return null;
  const [tx, ty] = tans(v, w, h);
  return [((e.x / e.z / tx) + 1) / 2 * w, (1 - (e.y / e.z / ty)) / 2 * h];
}
const naTela = (p, w = VW, h = VH) => p && p[0] > 0 && p[0] < w && p[1] > 0 && p[1] < h;
const uvDe = (d) => [0.5 + Math.atan2(d.x, d.z) / (2 * Math.PI), 0.5 - Math.asin(Math.max(-1, Math.min(1, d.y))) / Math.PI];

function tamanho() {
  W = innerWidth; H = innerHeight;
  renderer.setSize(W, H);
  medirCartao();
  pedir();
}
let pedido = false, t0 = performance.now(), tAnt = 0, tDesenho = 0;
let destAlvo = 0, planAlvo = 0, luzAlvo = 1;
let giro = null;            // animação da vista (girar até um elemento)
function pedir() { if (!pedido) { pedido = true; requestAnimationFrame(quadro); } }
function aproxima(u, alvo, dt, tempo) { return u + Math.sign(alvo - u) * Math.min(Math.abs(alvo - u), dt / tempo); }
function quadro(t) {
  pedido = false;
  if (document.hidden) return;
  // o movimento pede quadros sempre; no celular, 30 por segundo bastam
  if (leve && !giro && t - tDesenho < 30) { pedir(); return; }
  tDesenho = t;
  const dt = Math.min(0.1, (t - (tAnt || t)) / 1000); tAnt = t;
  const U = mat.uniforms;
  U.uTempo.value = (t - t0) / 1000;
  U.uDest.value = aproxima(U.uDest.value, destAlvo, dt, 0.35);
  U.uPlanT.value = aproxima(U.uPlanT.value, planAlvo, dt, 0.35);
  U.uLuz.value = aproxima(U.uLuz.value, luzAlvo, dt, 0.22);
  if (giro) {
    giro.t = Math.min(1, giro.t + dt / giro.dur);
    const e = giro.t * giro.t * (3 - 2 * giro.t);
    vista.yaw = giro.de.yaw + giro.dy * e; vista.pitch = giro.de.pitch + (giro.para.pitch - giro.de.pitch) * e;
    vista.fov = giro.de.fov + (giro.para.fov - giro.de.fov) * e;
    if (giro.t >= 1) giro = null;
  }
  moverObjetos(U.uTempo.value);
  renderer.setScissorTest(false);
  renderer.setViewport(0, 0, W, H);
  renderer.clear();
  desenhar(ponto, vista, 0, 0, VW, VH);
  if (janela) desenharJanela();
  for (const r of rotulos) posicionar(r);
  arrumarRotulos();
  for (const o of ondas) posicionarOnda(o);
  posicionarPlanos();
  pedir();
}
// desenha um ponto de observação num retângulo da tela (x, y a partir do canto de cima)
function desenhar(p, v, x, y, w, h, sel = selDest) {
  const [tx, ty] = tans(v, w, h);
  const U = mat.uniforms;
  aplicar(dadosDe(p), p);
  usarSelecao(sel);
  U.uTan.value.set(tx, ty);
  U.uYaw.value = v.yaw; U.uPitch.value = v.pitch;
  U.uRaio.value = (9 * 2 * Math.atan(tx)) / (2 * Math.PI * w);   // 9 px de tela
  renderer.setViewport(x, H - y - h, w, h);
  renderer.setScissor(x, H - y - h, w, h);
  renderer.setScissorTest(true);
  renderer.render(cena, cam);
  if (MOV.pronto) {
    MOV.U.uApaga.value = Math.max(U.uDest.value * MOV.apagaComDestaque, U.uPlanT.value * (U.uPlano.value < 2.5 ? 1 : 0)) * 0.55;
    MOV.U.uLuzG.value = U.uLuz.value;
    MOV.cam.position.fromArray(MOV.dados.olhos[p]);
    MOV.cam.rotation.set(v.pitch, -v.yaw, 0, 'YXZ');
    MOV.cam.updateMatrixWorld(true);
    const n = 0.5, f = 20000;
    MOV.cam.projectionMatrix.makePerspective(-tx * n, tx * n, ty * n, -ty * n, n, f);
    MOV.cam.projectionMatrixInverse.copy(MOV.cam.projectionMatrix).invert();
    renderer.clearDepth();
    renderer.render(MOV.cena, MOV.cam);
  }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) pedir(); });
addEventListener('resize', tamanho);

// ---------------------------------------------------------------- o que se move (veículos e urubus)
const MOV = {
  dados: null, pronto: false, cena: new THREE.Scene(), cam: new THREE.PerspectiveCamera(), veic: [], urubus: [], apagaComDestaque: 1,
  U: { tDist: { value: null }, uOlho: { value: new THREE.Vector3() }, uApaga: { value: 0 }, uLuzG: { value: 1 } },
};
MOV.cam.matrixAutoUpdate = true;
function materialMovel(cor) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, color: cor });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, MOV.U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMundo;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvMundo = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vMundo;
      uniform sampler2D tDist; uniform vec3 uOlho; uniform float uApaga, uLuzG;`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
      {
        // escondido atrás do relevo, das árvores ou das casas: o mapa de distância do panorama diz o que está na frente
        vec3 dd = vMundo - uOlho; float dist = length(dd); vec3 pd = dd / dist;
        vec2 uvp = vec2(0.5 + atan(pd.x, -pd.z) / (2.0 * PI), 0.5 - asin(clamp(pd.y, -1.0, 1.0)) / PI);
        float v = texture2D(tDist, uvp).r;
        float dm = v < 0.003 ? 1.0e9 : exp(v * ${LOG_DIST.toFixed(5)}) - 1.0;
        if (dm < dist * 0.93) discard;
      }`)
      .replace('#include <dithering_fragment>', `#include <dithering_fragment>
      float lumA = dot(gl_FragColor.rgb, vec3(0.2126, 0.7152, 0.0722));
      gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(gl_FragColor.rgb, vec3(lumA), 0.5) * 0.45, uApaga) * uLuzG;`);
  };
  return m;
}
async function carregarMovimento() {
  const [dados, glb] = await Promise.all([
    fetch('./dados/movimento.json').then((r) => r.json()),
    new GLTFLoader().loadAsync('../../modelos/paisagem-moveis.glb'),
  ]);
  MOV.dados = dados;
  const proto = {};
  glb.scene.traverse((o) => { if (o.isMesh) proto[o.name] = o.geometry; });
  const s = MOV.cena;
  s.fog = new THREE.Fog(0xb4c3d1, 800, 14000);
  s.add(new THREE.HemisphereLight(0xdde9ff, 0x6f6650, 1.7));
  const sol = new THREE.DirectionalLight(0xfff0da, 2.2);
  sol.position.fromArray(dados.sol).multiplyScalar(1000);
  s.add(sol, sol.target);
  // estrada: comprimento acumulado de cada ponto
  const pts = dados.estrada.map((p) => new THREE.Vector3(...p));
  const acc = [0];
  for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1] + pts[i].distanceTo(pts[i - 1]));
  MOV.estrada = { pts, acc, L: acc[acc.length - 1] };
  const VEIC = [['carro', 0xa3241c, 15, 0.42, 1], ['onibus', 0x2c5a9c, 11, 0.47, -1], ['caminhonete', 0xe4e4e4, 13, 0.6, 1],
    ['carro', 0x9ea5ad, 16, 0.55, -1], ['carro', 0xd4ad1e, 14, 0.25, 1], ['caminhonete', 0x2f6b3a, 12, 0.75, -1]];
  for (const [nome, cor, vel, s0, sent] of VEIC) {
    const m = new THREE.Mesh(proto[nome], materialMovel(cor));
    m.rotation.order = 'YXZ';
    s.add(m);
    MOV.veic.push({ m, vel, s0: s0 * MOV.estrada.L, sent });
  }
  for (const [i, u] of dados.urubus.entries()) {
    const m = new THREE.Mesh(proto.urubu, materialMovel(0xffffff));
    m.rotation.order = 'YXZ';
    s.add(m);
    MOV.urubus.push({ m, ...u, fase: i * 1.9 });
  }
  MOV.pronto = true;
  if (dadosDe(ponto)) aplicar(dadosDe(ponto), ponto);
}
const _a = new THREE.Vector3(), _b = new THREE.Vector3();
function naEstrada(s) {
  const { pts, acc, L } = MOV.estrada;
  s = ((s % L) + L) % L;
  let lo = 0, hi = acc.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (acc[m] <= s) lo = m; else hi = m; }
  const f = (s - acc[lo]) / Math.max(1e-6, acc[hi] - acc[lo]);
  _a.copy(pts[lo]).lerp(pts[hi], f);
  _b.copy(pts[hi]).sub(pts[lo]).normalize();
  return [_a, _b];
}
function moverObjetos(t) {
  if (!MOV.pronto) return;
  for (const v of MOV.veic) {
    const [p, tg] = naEstrada(v.s0 + v.sent * v.vel * t);
    const dx = tg.x * v.sent, dz = tg.z * v.sent;
    // mão direita: a faixa fica à direita de quem dirige
    v.m.position.set(p.x - dz * 1.8, p.y, p.z + dx * 1.8);
    v.m.rotation.set(0, Math.atan2(-dz, dx), 0);
  }
  for (const u of MOV.urubus) {
    const a = (t / u.volta) * 2 * Math.PI + u.fase;
    u.m.position.set(u.c[0] + u.r * Math.cos(a), u.c[1] + 2 * Math.sin(a * 0.5 + u.fase), u.c[2] + u.r * Math.sin(a));
    // tangente do círculo (sentido anti-horário visto de cima) e asa inclinada para dentro da curva
    u.m.rotation.set(-0.32, Math.atan2(-Math.cos(a), -Math.sin(a)), 0);
  }
}
// onde está, na tela, o objeto que se move mais perto do toque
function movelPerto(px, py) {
  if (!MOV.pronto || ponto === undefined) return null;
  const o = MOV.dados.olhos[ponto];
  let melhor = null, md = 30;
  for (const [id, lista] of [['veiculos', MOV.veic], ['urubus', MOV.urubus]]) {
    for (const x of lista) {
      const p = x.m.position;
      const d = new THREE.Vector3(p.x - o[0], p.y - o[1], -(p.z - o[2])).normalize();
      const s = telaDe(d);
      if (!s) continue;
      const k = Math.hypot(s[0] - px, s[1] - py);
      if (k < md) { md = k; melhor = { id, d, m: x.m }; }
    }
  }
  return melhor;
}
function dirObjeto(m) {
  const o = MOV.dados.olhos[ponto], p = m.position;
  return new THREE.Vector3(p.x - o[0], p.y - o[1], -(p.z - o[2])).normalize();
}
// o objeto desse tipo mais perto do centro da vista (para a etiqueta, que acompanha o objeto)
function objetoMovel(id) {
  if (!MOV.pronto) return null;
  const lista = id === 'veiculos' ? MOV.veic : MOV.urubus;
  const centro = dirDe(VW / 2, VH / 2);
  let melhor = null, md = 1e9;
  for (const x of lista) {
    const d = dirObjeto(x.m);
    const s = telaDe(d);
    const k = naTela(s) ? Math.hypot(s[0] - VW / 2, s[1] - VH / 2) : 1e6 * (2 - d.dot(centro));
    if (k < md) { md = k; melhor = x.m; }
  }
  return melhor;
}

// ---------------------------------------------------------------- arrastar, pinça, roda
const toques = new Map();
let arrasto = null, pinca = null;
palco.addEventListener('pointerdown', (e) => {
  palco.setPointerCapture(e.pointerId);
  toques.set(e.pointerId, [e.clientX, e.clientY]);
  if (toques.size === 1) arrasto = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, moveu: false };
  if (toques.size === 2) { const [a, b] = [...toques.values()]; pinca = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), fov: vista.fov }; arrasto = null; }
});
palco.addEventListener('pointermove', (e) => {
  if (!toques.has(e.pointerId)) return;
  toques.set(e.pointerId, [e.clientX, e.clientY]);
  if (pinca && toques.size === 2) {
    const [a, b] = [...toques.values()];
    vista.fov = THREE.MathUtils.clamp(pinca.fov * pinca.d / Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1])), 30, 90);
    return;
  }
  if (!arrasto) return;
  giro = null;
  const [tx] = tans();
  const k = (2 * Math.atan(tx)) / VW;           // radianos por pixel
  vista.yaw -= (e.clientX - arrasto.x) * k;
  vista.pitch = THREE.MathUtils.clamp(vista.pitch + (e.clientY - arrasto.y) * k, -1.05, 1.05);
  arrasto.x = e.clientX; arrasto.y = e.clientY;
  if (Math.hypot(e.clientX - arrasto.x0, e.clientY - arrasto.y0) > 8) { arrasto.moveu = true; palco.classList.add('arrastando'); }
});
function soltar(e) {
  if (arrasto && !arrasto.moveu && toques.size === 1) tocar(e.clientX, e.clientY);
  toques.delete(e.pointerId);
  if (toques.size < 2) pinca = null;
  if (toques.size === 0) arrasto = null;
  palco.classList.remove('arrastando');
}
palco.addEventListener('pointerup', soltar);
palco.addEventListener('pointercancel', (e) => { toques.delete(e.pointerId); arrasto = null; pinca = null; });
palco.addEventListener('wheel', (e) => { e.preventDefault(); vista.fov = THREE.MathUtils.clamp(vista.fov * (1 + e.deltaY * 0.001), 30, 90); }, { passive: false });

// ---------------------------------------------------------------- o que há em cada direção
function elementoEm(d, pix = dadosDe(ponto).pix) {
  const [u, v] = uvDe(d);
  const x = Math.min(pix.w - 1, Math.floor(((u % 1) + 1) % 1 * pix.w)), y = Math.min(pix.h - 1, Math.floor(v * pix.h));
  // procura num raio pequeno: dedo é maior que pixel
  const cont = {};
  for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
    const xx = (x + dx + pix.w) % pix.w, yy = Math.max(0, Math.min(pix.h - 1, y + dy));
    const i = (yy * pix.w + xx) * 4;
    const c = [pix.d[i], pix.d[i + 1], pix.d[i + 2]];
    let melhor = null, md = 40;
    for (const [id, [cor]] of Object.entries(ELEM)) {
      if (!cor) continue;
      const dd = Math.abs(c[0] - cor[0]) + Math.abs(c[1] - cor[1]) + Math.abs(c[2] - cor[2]);
      if (dd < md) { md = dd; melhor = id; }
    }
    if (melhor) cont[melhor] = (cont[melhor] || 0) + (dx === 0 && dy === 0 ? 4 : 1);
  }
  return Object.entries(cont).sort((a, b) => b[1] - a[1])[0]?.[0] || (d.y > 0.03 ? 'nuvens' : null);
}
function planoEm(d, plan = dadosDe(ponto).plan) {
  const [u, v] = uvDe(d);
  const x = Math.min(plan.w - 1, Math.floor((((u % 1) + 1) % 1) * plan.w)), y = Math.min(plan.h - 1, Math.floor(v * plan.h));
  const i = (y * plan.w + x) * 4;
  const c = [plan.d[i], plan.d[i + 1], plan.d[i + 2]];
  const k = c.indexOf(Math.max(...c));
  return c[k] > 128 ? k : -1;
}

// ---------------------------------------------------------------- destaque de elementos (máscaras suaves)
// quais canais de quais arquivos de máscaras acendem (qualquer número de elementos ao mesmo tempo)
function selecao(dd, ids) {
  const sel = [0, 1, 2, 3].map(() => new THREE.Vector3());
  for (const id of ids) { const r = dd.man.elementos[id]; if (r) sel[r[0]].setComponent(r[1], 1); }
  return sel;
}
function usarSelecao(sel) { const U = mat.uniforms; sel.forEach((v, i) => U[`uS${i}`].value.copy(v)); }
let selDest = selecao({ man: { elementos: {} } }, []);
function mostrarMascara(ids) {
  const dd = dadosDe(ponto);
  MOV.apagaComDestaque = ids.some((id) => id === 'veiculos' || id === 'urubus') ? 0 : 1;
  if (!ids.some((id) => dd.man.elementos[id])) { destAlvo = 0; return; }
  selDest = selecao(dd, ids);
  mat.uniforms.uDest.value = 0;
  destAlvo = 1;
}
function apagarDestaque() { destAlvo = 0; mat.uniforms.uDest.value = 0; limparRotulos(); }
function mostrarPlanos(k) {
  apagarDestaque();
  const U = mat.uniforms;
  U.uPlano.value = k; U.uPlanT.value = 0; planAlvo = 1;
}
function apagarPlanos() { planAlvo = 0; mat.uniforms.uPlanT.value = 0; mat.uniforms.uPlano.value = -1; limparRotulosPlanos(); }

// ---------------------------------------------------------------- etiquetas presas a uma direção
const rotulos = [];
function rotulo(d, classe, html) {
  const el = document.createElement('div');
  el.className = `rot ${classe}`;
  el.innerHTML = `<div class="caixa"><div class="eti"><i></i><span>${html}</span></div><div class="haste"></div><div class="pino"></div></div>`;
  ui.appendChild(el);
  const r = { el, d }; rotulos.push(r); posicionar(r);
  return r;
}
// etiquetas que se sobrepõem: a de baixo abre para baixo do pino; se ainda bater, desliza para o lado
function arrumarRotulos() {
  if (rotulos.length < 2) return;
  const vis = rotulos.filter((r) => r.el.style.display !== 'none');
  const caixas = [];
  for (const r of vis.sort((a, b) => (telaDe(a.d)?.[1] ?? 0) - (telaDe(b.d)?.[1] ?? 0))) {
    const eti = r.el.querySelector('.eti'), caixa = r.el.querySelector('.caixa');
    const bate = () => { const b = eti.getBoundingClientRect(); return caixas.some((c) => b.left < c.right + 4 && b.right > c.left - 4 && b.top < c.bottom + 4 && b.bottom > c.top - 4); };
    if (bate() && !r.el.classList.contains('abaixo')) r.el.classList.add('abaixo');
    if (bate()) {
      const b = eti.getBoundingClientRect();
      const c = caixas.find((k) => b.left < k.right + 4 && b.right > k.left - 4);
      const dx = c ? (b.left + b.right < c.left + c.right ? c.left - 6 - b.right : c.right + 6 - b.left) : 0;
      eti.style.transform = `translateX(${(parseFloat(eti.style.transform.replace(/[^-\d.]/g, '')) || 0) + dx}px)`;
    }
    caixas.push(eti.getBoundingClientRect());
    const cx = caixa.getBoundingClientRect();     // a haste e o pino também não podem ficar cobertos
    caixas.push({ left: cx.left + cx.width / 2 - 8, right: cx.left + cx.width / 2 + 8, top: cx.top, bottom: cx.bottom });
  }
}
function limparRotulos() { rotulos.forEach((r) => r.el.remove()); rotulos.length = 0; }
function posicionar(r, v = vista, ox = 0, oy = 0, w = VW, h = VH) {
  if (r.seguir) r.d = dirObjeto(r.seguir);
  const p = telaDe(r.d, v, w, h);
  const ok = naTela(p, w, h);
  r.el.style.display = ok ? '' : 'none';
  if (!ok) return;
  r.el.style.transform = `translate(${ox + p[0]}px, ${oy + p[1]}px)`;
  r.el.classList.toggle('abaixo', p[1] < 150);     // perto do topo, a etiqueta abre para baixo do pino
  const eti = r.el.querySelector('.eti');
  eti.style.transform = '';
  const b = eti.getBoundingClientRect();
  let dx = 0;
  // ao lado do cartão (computador), a etiqueta não entra embaixo dele
  if (cartao && !cartao.hidden && cartao.classList.contains('lateral') && ox === 0) {
    const c = cartao.getBoundingClientRect();
    if (b.bottom > c.top && b.left < c.right + 8) dx = c.right + 8 - b.left;
  }
  if (b.left + dx < ox + 8) dx = ox + 8 - b.left;
  if (b.right > ox + w - 8) dx = ox + w - 8 - b.right;
  eti.style.transform = `translateX(${dx}px)`;
}
function rotuloElemento(d, id, plano = -1) {
  const [, tipo, nome, sub] = ELEM[id];
  let r;
  if (plano >= 0) r = rotulo(d, `plano${plano}`, `${nome} · ${PLANOS[plano].toLowerCase()}`);
  else {
    const rotTipo = tipo === 'natural' ? (EM ? 'elemento natural' : 'feito pela natureza') : (EM ? 'elemento cultural' : 'feito pelas pessoas');
    r = rotulo(d, tipo, `${nome} · ${rotTipo}${sub ? `<em>${sub}</em>` : ''}`);
  }
  if (id === 'veiculos' || id === 'urubus') r.seguir = objetoMovel(id);
  return r;
}
function atrasDoCartao(x, y, folga = 10) {
  if (!cartao || cartao.hidden || !cartao.classList.contains('lateral')) return false;
  const b = cartao.getBoundingClientRect();
  return x > b.left - folga && x < b.right + folga && y > b.top - folga && y < b.bottom + folga;
}
// ponto do elemento que já aparece na tela (o mais perto do centro da vista); se não aparece, o centro dele no 360
function naVista(id, evitar = []) {
  const cor = ELEM[id][0], pix = dadosDe(ponto).pix;
  if (!cor) return null;
  let melhor = null, md = 1e9;
  for (let y = VH * 0.08; y < VH * 0.95; y += 14) for (let x = VW * 0.04; x < VW * 0.96; x += 14) {
    if (atrasDoCartao(x, y)) continue;
    const d = dirDe(x, y);
    const [u, v] = uvDe(d);
    const i = (Math.min(pix.h - 1, Math.floor(v * pix.h)) * pix.w + Math.min(pix.w - 1, Math.floor(((u % 1) + 1) % 1 * pix.w))) * 4;
    if (Math.abs(pix.d[i] - cor[0]) + Math.abs(pix.d[i + 1] - cor[1]) + Math.abs(pix.d[i + 2] - cor[2]) >= 12) continue;
    let k = Math.hypot(x - VW / 2, (y - VH * 0.5) * 1.5);
    // longe das outras marcas já postas (as ondas não se amontoam)
    if (evitar.length) k -= 1.6 * Math.min(110, ...evitar.map((p) => Math.hypot(p[0] - x, p[1] - y)));
    if (k < md) { md = k; melhor = d; }
  }
  return melhor;
}
function direcaoDe(id) {
  if (id === 'veiculos' || id === 'urubus') { const m = objetoMovel(id); return m ? dirObjeto(m) : null; }
  const v = naVista(id);
  if (v) return v;
  if (id === 'nuvens') { const d = dirDe(VW / 2, VH * 0.12); return d.y > 0.05 ? d : new THREE.Vector3(Math.sin(vista.yaw), 0.35, Math.cos(vista.yaw)).normalize(); }
  return dadosDe(ponto).centros[id] || null;
}
function girarPara(d, fov = vista.fov) {
  let alvo = Math.atan2(d.x, d.z), dy = alvo - vista.yaw;
  dy = Math.atan2(Math.sin(dy), Math.cos(dy));
  giro = { t: 0, dur: 0.9, de: { ...vista }, dy, para: { pitch: THREE.MathUtils.clamp(Math.asin(d.y) + 0.04, -0.6, 0.6), fov } };
}

// ---------------------------------------------------------------- planos: etiquetas sobre cada faixa
const rotPlanos = [];
function limparRotulosPlanos() { rotPlanos.forEach((r) => r.remove()); rotPlanos.length = 0; }
function mostrarRotulosPlanos() {
  for (const j of [0, 1, 2]) {
    const el = document.createElement('div');
    el.className = `rot plano${j}`;
    el.innerHTML = `<div class="caixa"><div class="eti"><i></i><span>${PLANOS[j]}</span></div><div class="haste"></div><div class="pino"></div></div>`;
    el.dataset.plano = j;
    ui.appendChild(el);
    rotPlanos.push(el);
  }
}
function posicionarPlanos() {
  if (!rotPlanos.length) return;
  const colunas = [0.5, 0.42, 0.58, 0.32, 0.68, 0.2, 0.8];
  const y0 = VH * 0.2, y1 = VH * 0.9;
  for (const el of rotPlanos) {
    const j = Number(el.dataset.plano);
    let pos = null;
    for (const cx of colunas) {
      const hits = [];
      for (let y = y0; y < y1; y += 8) if (planoEm(dirDe(VW * cx, y)) === j) hits.push(y);
      if (hits.length >= 4) { pos = [VW * cx, hits[Math.floor(hits.length / 2)]]; break; }
    }
    el.style.display = pos ? '' : 'none';
    if (!pos) continue;
    const desloc = (j - 1) * Math.min(150, VW * 0.28);    // as três etiquetas não se sobrepõem
    el.style.transform = `translate(${pos[0] + desloc}px, ${pos[1]}px)`;
  }
}

// ---------------------------------------------------------------- sons (BigSoundBank, CC0)
// ganho de cada arquivo para igualar o volume; o ambiente toca em laço baixo, o som escolhido por cima
const ARQ_SOM = { rio: 1.5, cachoeira: 0.7, mata: 3, vento: 7, sino: 0.9, caminhao: 1, vaca: 0.3, galo: 0.25 };
const AMBIENTE = { mirante: { vento: 0.5, mata: 0.35, rio: 0.12 }, ponte: { rio: 0.55, cachoeira: 0.45, mata: 0.2 } };
let ac = null, mestre = null, somLigado = true;
try { somLigado = localStorage.getItem('paisagem-som') !== 'off'; } catch (e) { /* modo privado */ }
const buffers = {}, ambiente = {};
let somAtual = null, botaoSom = null;
async function buffer(n) {
  if (!buffers[n]) buffers[n] = fetch(`./sons/${n}.mp3`).then((r) => r.arrayBuffer()).then((b) => ac.decodeAudioData(b));
  return buffers[n];
}
function iniciarAudio() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  try {
    ac = new AudioContext();
    mestre = ac.createGain(); mestre.gain.value = somLigado ? 1 : 0; mestre.connect(ac.destination);
    ajustarAmbiente();
  } catch (e) { ac = null; }
}
async function tocarLaco(n, vol) {
  let a = ambiente[n];
  if (!a) {
    a = ambiente[n] = { g: ac.createGain() };
    a.g.gain.value = 0; a.g.connect(mestre);
    const b = await buffer(n);
    a.src = ac.createBufferSource(); a.src.buffer = b; a.src.loop = true;
    a.src.connect(a.g); a.src.start(0, Math.random() * b.duration);
  }
  a.g.gain.setTargetAtTime(vol * ARQ_SOM[n], ac.currentTime, 0.6);
}
function ajustarAmbiente() {
  if (!ac) return;
  const alvo = AMBIENTE[ponto] || {};
  for (const n of new Set([...Object.keys(ambiente), ...Object.keys(alvo)])) tocarLaco(n, alvo[n] || 0);
}
async function tocarSom(n, vol = 1) {
  iniciarAudio();
  if (!ac) return;
  if (somAtual) { try { somAtual.g.gain.setTargetAtTime(0, ac.currentTime, 0.15); somAtual.src.stop(ac.currentTime + 0.6); } catch (e) { /* já parou */ } }
  const b = await buffer(n);
  const g = ac.createGain(); g.gain.value = vol * ARQ_SOM[n]; g.connect(mestre);
  const src = ac.createBufferSource(); src.buffer = b; src.connect(g); src.start();
  somAtual = { src, g };
}
function alternarSom() {
  somLigado = !somLigado;
  try { localStorage.setItem('paisagem-som', somLigado ? 'on' : 'off'); } catch (e) { /* modo privado */ }
  iniciarAudio();
  if (mestre) mestre.gain.setTargetAtTime(somLigado ? 1 : 0, ac.currentTime, 0.1);
  desenharBotaoSom();
}
function desenharBotaoSom() {
  botaoSom.textContent = somLigado ? 'Som: ligado' : 'Som: desligado';
  botaoSom.setAttribute('aria-pressed', String(somLigado));
}
addEventListener('pointerdown', iniciarAudio, { capture: true });
addEventListener('keydown', iniciarAudio, { capture: true });

// ---------------------------------------------------------------- ondas de som (pergunta 1)
const ONDAS = [['rio', 'rio'], ['mata', 'mata'], ['igreja', 'sino'], ['estrada', 'caminhao']];
const ondas = [];
function mostrarOndas() {
  const postas = [];
  for (const [id, som] of ONDAS) {
    const d = naVista(id, postas) || dadosDe(ponto).centros[id];   // a parte do elemento que está na tela
    if (!d) continue;
    const pt = telaDe(d); if (pt) postas.push(pt);
    const el = document.createElement('button');
    el.className = 'onda';
    el.setAttribute('aria-label', `Ouvir o som que vem daqui (${ELEM[id][2]})`);
    el.innerHTML = '<span></span><span></span><span></span>';
    el.onclick = () => { ondas.forEach((x) => x.el.classList.toggle('ouvida', x.el === el)); tocarSom(som); };
    ui.appendChild(el);
    const o = { el, d };
    ondas.push(o);
    posicionarOnda(o);
  }
}
function posicionarOnda(o) {
  const p = telaDe(o.d);
  const ok = naTela(p);
  o.el.style.display = ok ? '' : 'none';
  if (ok) o.el.style.transform = `translate(${p[0]}px, ${p[1]}px)`;
}
function limparOndas() { ondas.forEach((o) => o.el.remove()); ondas.length = 0; }

// ---------------------------------------------------------------- as oito perguntas
// tipo: marcar (várias certas), uma (uma certa), planos (uma linha por elemento). Cada opção pode apontar para um
// elemento (elem): tocar nele na paisagem marca a opção, e a conferência acende o elemento.
// erro: o que aparece quando a opção errada foi marcada; falta: quando a certa ficou sem marcar.
const PERGUNTAS = [
  {
    id: 'sons', ponto: 'mirante', tipo: 'marcar', ondas: true,
    titulo: EM ? 'Quais destes sons vêm de elementos naturais?' : 'Quais destes sons vêm da natureza?',
    sub: EM ? 'Toque em ▶ ou nas ondas para ouvir. Marque todos os naturais.' : 'Toque em ▶ ou nas ondas para ouvir. Marque todos.',
    opcoes: [
      { id: 'rio', t: 'A água do rio', elem: 'rio', som: 'rio', certo: true },
      { id: 'passaros', t: 'Os pássaros', elem: 'mata', som: 'mata', certo: true },
      { id: 'sino', t: 'O sino da igreja', elem: 'igreja', som: 'sino', cod: 'som-cultural', erro: 'O sino foi feito e é tocado por pessoas.' },
      { id: 'caminhao', t: 'O motor do caminhão', elem: 'estrada', som: 'caminhao', cod: 'som-cultural', erro: EM ? 'Motor e estrada são produção humana.' : 'O caminhão e a estrada foram feitos por pessoas.' },
    ],
    fecho: EM ? 'A paisagem reúne o que os sentidos percebem de um lugar: formas, cores, sons e cheiros.' : 'A paisagem é tudo o que você vê, ouve e sente de um lugar.',
  },
  {
    id: 'natural', ponto: 'mirante', tipo: 'marcar',
    titulo: EM ? 'Marque os elementos naturais.' : 'Marque o que a natureza fez.',
    sub: EM ? 'Formados sem intervenção humana. Você também pode tocar na paisagem.' : 'Você também pode tocar na paisagem.',
    opcoes: [
      { id: 'rio', t: 'O rio', elem: 'rio', certo: true },
      { id: 'serra', t: 'A serra', elem: 'relevo', certo: true },
      { id: 'mata', t: 'A mata', elem: 'mata', certo: true },
      { id: 'estrada', t: 'A estrada', elem: 'estrada', cod: 'cultural-como-natural', erro: EM ? 'A estrada foi aberta pela sociedade: é cultural.' : 'A estrada foi feita por pessoas.' },
      { id: 'casas', t: 'As casas', elem: 'casas', cod: 'cultural-como-natural', erro: EM ? 'As casas são construções: elemento cultural.' : 'As casas foram construídas por pessoas.' },
    ],
    falta: EM ? 'Ainda falta um elemento natural.' : 'Ainda falta algo que a natureza fez.',
    fecho: EM ? 'Rio, serra e mata se formaram sem intervenção humana.' : 'O rio, a serra e a mata estavam aqui antes das pessoas.',
  },
  {
    id: 'cultural', ponto: 'mirante', tipo: 'marcar',
    titulo: EM ? 'Marque os elementos culturais.' : 'Marque o que as pessoas fizeram.',
    sub: EM ? 'Construídos ou modificados pela sociedade. Atenção às áreas verdes.' : 'Cuidado: nem tudo o que é verde nasceu sozinho.',
    opcoes: [
      { id: 'milharal', t: 'O milharal', elem: 'plantacao', certo: true },
      { id: 'igreja', t: 'A igreja', elem: 'igreja', certo: true },
      { id: 'estrada', t: 'A estrada', elem: 'estrada', certo: true },
      { id: 'mata', t: 'A mata', elem: 'mata', cod: 'mata-plantada', erro: EM ? 'A mata nativa se formou sem plantio.' : 'A mata nasceu sozinha.' },
      { id: 'pinheiral', t: 'O pinheiral', elem: 'pinus', certo: true, cod: 'pinheiral-natural', falta: EM ? 'O pinheiral é silvicultura: pinus plantado em fileiras.' : 'O pinheiral parece mata, mas foi plantado em fileiras.' },
    ],
    fecho: EM ? 'Elementos naturais e culturais aparecem juntos na mesma paisagem.' : 'Na paisagem, o que a natureza fez e o que as pessoas fizeram aparecem juntos.',
  },
  {
    id: 'planos', ponto: 'mirante', tipo: 'planos',
    titulo: EM ? 'Em que plano está cada elemento?' : 'Perto, no meio ou longe?',
    sub: EM ? 'Toque no elemento da linha para vê-lo na paisagem.' : 'Toque no nome para ver onde está.',
    linhas: [{ id: 'cerca', t: 'A cerca do mirante', elem: 'mirante' }, { id: 'casas', t: 'As casas', elem: 'casas' }, { id: 'serra', t: 'A serra', elem: 'relevo' }],
    fecho: EM ? 'Primeiro plano, segundo plano e fundo organizam o que se vê do ponto de observação.' : 'Perto, meio e longe: os três planos da paisagem vista do mirante.',
  },
  {
    id: 'movimento', ponto: 'mirante', tipo: 'marcar',
    titulo: EM ? 'O que está em movimento nesta paisagem?' : 'O que se move nesta paisagem?',
    sub: EM ? 'Observe por alguns segundos antes de marcar.' : 'Olhe com calma. Marque todos.',
    opcoes: [
      { id: 'rio', t: 'A água do rio', elem: 'rio', certo: true },
      { id: 'carros', t: 'Os carros na estrada', elem: 'veiculos', certo: true },
      { id: 'nuvens', t: 'As nuvens e as sombras delas', elem: 'nuvens', certo: true },
      { id: 'urubus', t: 'Os urubus no céu', elem: 'urubus', certo: true },
      { id: 'serra', t: 'A serra', elem: 'relevo', cod: 'relevo-em-movimento', erro: EM ? 'O relevo também muda, mas em milhões de anos (erosão).' : 'A serra também muda, mas tão devagar que leva milhões de anos.' },
    ],
    falta: EM ? 'Algo mais está em movimento. Observe o céu e a estrada.' : 'Mais alguma coisa se mexe. Olhe o céu e a estrada.',
    fecho: EM ? 'A paisagem muda ao longo do dia e do ano: ela é dinâmica.' : 'A paisagem muda ao longo do dia e do ano.',
  },
  {
    id: 'cachoeira', ponto: 'ponte', tipo: 'uma',
    titulo: EM ? 'Deste ponto aparece algo que não aparecia do mirante. O quê?' : 'Daqui aparece algo que não aparecia no mirante. O quê?',
    sub: EM ? 'Você desceu até a ponte. Gire a vista se precisar.' : 'Você desceu até a ponte. Gire a vista se precisar.',
    opcoes: [
      { id: 'cachoeira', t: 'A cachoeira', elem: 'cachoeira', certo: true },
      { id: 'igreja', t: 'A igreja', elem: 'igreja', cod: 'ja-vista-do-mirante', erro: EM ? 'A igreja também era visível do mirante.' : 'A igreja também aparecia do mirante.' },
      { id: 'serra', t: 'A serra', elem: 'relevo', cod: 'ja-vista-do-mirante', erro: EM ? 'A serra também era visível do mirante.' : 'A serra também aparecia do mirante.' },
    ],
    fecho: EM ? 'Do mirante, a borda da ravina escondia a cachoeira.' : 'Do mirante, a cachoeira ficava escondida atrás do morro.',
  },
  {
    id: 'cachoeira-plano', ponto: 'ponte', tipo: 'planos',
    titulo: EM ? 'Em que plano a cachoeira aparece daqui?' : 'Daqui, a cachoeira está perto, no meio ou longe?',
    sub: '',
    linhas: [{ id: 'cachoeira', t: 'A cachoeira', elem: 'cachoeira' }],
    fecho: '',
  },
  {
    id: 'ponte', ponto: 'ponte', tipo: 'planos', janela: true,
    titulo: '',      // montado com o plano da ponte vista do mirante
    sub: EM ? 'A janela mostra a vista do mirante. Toque nela para ampliar.' : 'A janela mostra como era no mirante. Toque nela para ampliar.',
    linhas: [{ id: 'ponte', t: EM ? 'A ponte, vista daqui' : 'A ponte, daqui', elem: 'ponte' }],
    fecho: '',
  },
  EM ? {
    id: 'conceito', ponto: 'ponte', tipo: 'uma',
    titulo: 'Qual frase define paisagem?',
    sub: '',
    opcoes: [
      { id: 'paisagem', t: 'A porção do espaço percebida a partir de um ponto de observação.', certo: true },
      { id: 'espaco', t: 'O conjunto das relações entre a sociedade e a natureza, como a estrada e a ponte que ligam o campo à vila.', cod: 'paisagem-espaco', erro: 'Essa é a definição de espaço geográfico, que inclui relações que não cabem numa só vista.' },
      { id: 'lugar', t: 'O espaço com que uma pessoa tem vínculo, como quem mora na vila e frequenta a igreja.', cod: 'paisagem-lugar', erro: 'Essa é a definição de lugar.' },
    ],
    fecho: 'Mudou o ponto de observação, mudou a paisagem; o espaço geográfico continua o mesmo.',
  } : {
    id: 'conceito', ponto: 'ponte', tipo: 'uma',
    titulo: 'Por que a paisagem mudou, se o vale é o mesmo?',
    sub: '',
    opcoes: [
      { id: 'lugar', t: 'Mudou o lugar de onde eu olho.', certo: true },
      { id: 'elementos', t: 'Mudaram os elementos do vale.', cod: 'mudou-elementos', erro: 'A cachoeira já estava lá. Mudou o que dá para ver.' },
      { id: 'hora', t: 'Mudou a hora do dia.', cod: 'mudou-hora', erro: 'A hora também muda a paisagem, mas aqui passaram só segundos.' },
    ],
    fecho: 'A paisagem é o que você percebe de um lugar. Mudou o lugar, mudou a paisagem.',
  },
];
const TOTAL = PERGUNTAS.length;
const erros = [];             // códigos dos erros cometidos, sem repetir: vão na mensagem do fim
const anotar = (cod) => { if (cod && !erros.includes(cod)) erros.push(cod); };

let atual = -1;               // índice da pergunta
let cartao = null, contador = null;
const resultado = PERGUNTAS.map(() => ({ tentativas: 0, certa: false }));
let marcadas = new Set();      // opções marcadas (marcar/uma) ou escolhas por linha (planos: Map)
let escolhas = new Map();
let conferida = false;

function montarUi() {
  contador = document.createElement('div'); contador.className = 'contador'; ui.appendChild(contador);
  botaoSom = document.createElement('button'); botaoSom.className = 'som'; botaoSom.onclick = alternarSom; ui.appendChild(botaoSom);
  desenharBotaoSom();
  cartao = document.createElement('section'); cartao.className = 'cartao'; cartao.setAttribute('aria-live', 'polite');
  ui.appendChild(cartao);
  new ResizeObserver(medirCartao).observe(cartao);
}
// no celular (ou janela estreita) o cartão fica embaixo e a paisagem ocupa só a parte de cima
function medirCartao() {
  const lateral = W >= 900 && W > H;
  if (cartao) cartao.classList.toggle('lateral', lateral);
  VW = W;
  VH = !cartao || lateral || cartao.hidden ? H : Math.max(H * 0.42, H - cartao.offsetHeight + 12);
  ui.style.setProperty('--vh', `${VH}px`);
}

function respostaPlano(linha) {
  const pts = { 'cachoeira-plano': 'ponte', ponte: 'ponte' };
  const p = PERGUNTAS[atual].ponto;
  const k = dadosDe(pts[PERGUNTAS[atual].id] || p).planoDe[linha.elem];
  return k === undefined ? -1 : k;
}

async function irPara(i) {
  atual = i;
  giro = null;
  conferida = false;
  marcadas = new Set(); escolhas = new Map();
  apagarDestaque(); apagarPlanos(); limparOndas(); fecharJanela();
  if (i >= TOTAL) { fim(); return; }
  const P = PERGUNTAS[i];
  if (P.ponto !== ponto) await trocarPonto(P.ponto);
  contador.hidden = false;
  contador.innerHTML = `Pergunta <b>${i + 1}</b> de ${TOTAL}`;
  if (P.janela) abrirJanela();
  if (P.id === 'cachoeira') { const d = dadosDe('ponte').centros.cachoeira; if (d) { vista.yaw = Math.atan2(d.x, d.z); vista.pitch = rad(-2); } }
  desenharPergunta();
  if (P.ondas) mostrarOndas();      // depois do cartão: a área da paisagem já tem o tamanho certo
}

function tituloDe(P) {
  if (P.id !== 'ponte') return P.titulo;
  const k = dadosDe('mirante').planoDe.ponte;
  const onde = PLANOS_FRASE[k] ?? 'longe';
  return EM ? `Do mirante, a ponte aparecia ${onde}. Em que plano ela aparece agora?` : `No mirante, a ponte ficava ${onde}. E daqui?`;
}

function desenharPergunta() {
  const P = PERGUNTAS[atual];
  cartao.hidden = false;
  cartao.innerHTML = '';
  const h = document.createElement('h2'); h.className = 'perg';
  h.innerHTML = `${tituloDe(P)}${P.sub ? `<small>${P.sub}</small>` : ''}`;
  cartao.appendChild(h);
  const lista = document.createElement('div'); lista.className = 'opcoes';
  if (P.tipo === 'planos') {
    for (const ln of P.linhas) {
      const row = document.createElement('div'); row.className = 'linha'; row.dataset.id = ln.id;
      const nome = document.createElement('button'); nome.className = 'nome'; nome.textContent = ln.t;
      nome.onclick = () => verElemento(ln.elem);
      const seg = document.createElement('div'); seg.className = 'seg';
      PLANOS.forEach((pl, k) => {
        const b = document.createElement('button');
        b.innerHTML = `<i style="background:${CORP[k]}"></i>${pl}`;
        b.setAttribute('aria-pressed', 'false');
        b.onclick = () => { escolhas.set(ln.id, k); conferida = false; atualizarMarcas(); };
        seg.appendChild(b);
      });
      const exp = document.createElement('small'); exp.className = 'exp';
      row.append(nome, seg, exp);
      lista.appendChild(row);
    }
  } else {
    for (const op of P.opcoes) {
      const row = document.createElement('div'); row.className = 'linha'; row.dataset.id = op.id;
      const b = document.createElement('button'); b.className = 'op';
      b.setAttribute('role', P.tipo === 'uma' ? 'radio' : 'checkbox');
      b.innerHTML = `<span class="cx" aria-hidden="true"></span><span class="txt">${op.t}<small class="exp"></small></span>`;
      b.onclick = () => alternar(op.id);
      row.appendChild(b);
      if (op.som) {
        const s = document.createElement('button'); s.className = 'ouvir'; s.textContent = '▶';
        s.setAttribute('aria-label', `Ouvir: ${op.t}`);
        s.onclick = () => tocarSom(op.som);
        row.appendChild(s);
      }
      lista.appendChild(row);
    }
  }
  cartao.appendChild(lista);
  const ret = document.createElement('p'); ret.className = 'retorno'; ret.hidden = true; cartao.appendChild(ret);
  const acoes = document.createElement('div'); acoes.className = 'acoes';
  const conf = document.createElement('button'); conf.className = 'conferir'; conf.textContent = 'Conferir';
  conf.onclick = conferir;
  acoes.appendChild(conf);
  cartao.appendChild(acoes);
  atualizarMarcas();
  medirCartao();
}

function alternar(id) {
  const P = PERGUNTAS[atual];
  if (resultado[atual].certa) return;
  if (P.tipo === 'uma') marcadas = marcadas.has(id) ? new Set() : new Set([id]);
  else if (marcadas.has(id)) marcadas.delete(id); else marcadas.add(id);
  conferida = false;
  atualizarMarcas();
}
function atualizarMarcas() {
  const P = PERGUNTAS[atual];
  const resolvida = resultado[atual].certa;
  for (const row of cartao.querySelectorAll('.linha')) {
    const id = row.dataset.id;
    if (P.tipo === 'planos') {
      row.querySelectorAll('.seg button').forEach((b, k) => { const on = escolhas.get(id) === k; b.classList.toggle('ativo', on); b.setAttribute('aria-pressed', String(on)); b.disabled = resolvida; });
    } else {
      const b = row.querySelector('.op');
      b.classList.toggle('marcada', marcadas.has(id));
      b.setAttribute('aria-checked', String(marcadas.has(id)));
    }
    if (!conferida) { row.classList.remove('certa', 'errada', 'faltou'); const e = row.querySelector('.exp'); if (e) e.textContent = ''; }
  }
  const conf = cartao.querySelector('.conferir');
  if (conf && !resolvida) {
    const algo = P.tipo === 'planos' ? escolhas.size === P.linhas.length : marcadas.size > 0;
    conf.disabled = !algo;
    conf.textContent = conferida ? 'Conferir de novo' : 'Conferir';
  }
}

// mostra na paisagem o elemento de uma opção (gira a vista se ele estiver fora da tela)
function verElemento(id, soSeFora = false) {
  const d = direcaoDe(id);
  if (!d) return;
  const p = telaDe(d);
  if (soSeFora && naTela(p) && p[1] > VH * 0.08 && p[1] < VH * 0.92) return;
  girarPara(d);
}

function conferir() {
  const P = PERGUNTAS[atual];
  const R = resultado[atual];
  R.tentativas++;
  conferida = true;
  let tudoCerto = true;
  const linhas = cartao.querySelectorAll('.linha');
  if (P.tipo === 'planos') {
    for (const row of linhas) {
      const ln = P.linhas.find((x) => x.id === row.dataset.id);
      const certa = respostaPlano(ln), esc = escolhas.get(ln.id);
      const ok = esc === certa;
      tudoCerto &&= ok;
      // na ponte, repetir o plano visto do mirante é outro erro
      if (!ok) anotar(P.id === 'ponte' && esc === dadosDe('mirante').planoDe.ponte ? 'plano-fixo' : 'planos-trocados');
      row.classList.toggle('certa', ok); row.classList.toggle('errada', !ok);
      row.querySelector('.exp').textContent = ok ? '' : explicarPlano(ln, esc, certa);
    }
  } else {
    let faltou = false;
    for (const row of linhas) {
      const op = P.opcoes.find((x) => x.id === row.dataset.id);
      const m = marcadas.has(op.id), c = !!op.certo;
      const exp = row.querySelector('.exp');
      row.classList.remove('certa', 'errada', 'faltou');
      if (m && c) row.classList.add('certa');
      else if (m && !c) { row.classList.add('errada'); exp.textContent = op.erro || ''; tudoCerto = false; anotar(op.cod); }
      else if (!m && c) {
        tudoCerto = false; faltou = true; anotar(op.cod);
        if (op.falta) { row.classList.add('faltou'); exp.textContent = op.falta; }
      }
    }
    const ret = cartao.querySelector('.retorno');
    const semExplicacao = faltou && !P.opcoes.some((o) => o.certo && !marcadas.has(o.id) && o.falta);
    ret.hidden = !semExplicacao;
    if (semExplicacao) ret.textContent = P.tipo === 'uma' ? 'Tente outra opção.' : (P.falta || 'Ainda falta marcar uma opção certa.');
  }
  if (tudoCerto) acertou();
  else atualizarMarcas();
}
function explicarPlano(ln, esc, certa) {
  if (certa < 0 || esc === undefined) return '';
  const mais = esc < certa ? (EM ? 'mais distante do que você indicou' : 'mais longe do que você marcou') : (EM ? 'mais próximo do que você indicou' : 'mais perto do que você marcou');
  const nome = ln.t.replace(/, vista daqui|, daqui/, '');
  return `${nome} ${/^(As|Os) /.test(nome) ? 'estão' : 'está'} ${mais}.`;
}

function acertou() {
  const P = PERGUNTAS[atual];
  const R = resultado[atual];
  R.certa = true;
  avisaPai({ evento: 'acerto', id: P.id, primeira: R.tentativas === 1 });
  // na paisagem: os elementos certos acesos e com etiqueta
  limparRotulos();
  if (P.tipo === 'planos') {
    mostrarPlanos(3);
    for (const ln of P.linhas) {
      const d = direcaoDe(ln.elem);
      if (d) rotuloElemento(d, ln.elem, respostaPlano(ln));
    }
    if (P.linhas.length === 1) verElemento(P.linhas[0].elem, true);
  } else {
    const certas = P.opcoes.filter((o) => o.certo && o.elem);
    mostrarMascara(certas.map((o) => o.elem));
    for (const o of certas) {
      const d = direcaoDe(o.elem);
      if (!d) continue;
      if (P.id === 'movimento') {      // aqui importa o que se move, não quem fez
        const [, tipo, nome, sub] = ELEM[o.elem];
        const r = rotulo(d, tipo, `${nome}<em>${sub}</em>`);
        if (o.elem === 'veiculos' || o.elem === 'urubus') r.seguir = objetoMovel(o.elem);
      } else rotuloElemento(d, o.elem);
    }
    if (certas.length === 1) verElemento(certas[0].elem, true);
  }
  const ret = cartao.querySelector('.retorno');
  const fecho = P.id === 'ponte' ? textoPonte() : P.id === 'cachoeira-plano' ? textoCachoeira() : P.fecho;
  ret.hidden = !fecho;
  ret.textContent = fecho;
  ret.classList.add('ok');
  const acoes = cartao.querySelector('.acoes');
  acoes.innerHTML = '';
  const prox = document.createElement('button'); prox.className = 'conferir';
  prox.textContent = atual + 1 >= TOTAL ? 'Terminar' : PERGUNTAS[atual + 1].ponto !== ponto ? 'Descer até a ponte' : 'Próxima';
  prox.onclick = () => irPara(atual + 1);
  acoes.appendChild(prox);
  atualizarMarcas();
  medirCartao();
}
function textoCachoeira() {
  const k = dadosDe('ponte').planoDe.cachoeira;
  return EM ? `Da ponte, a cachoeira aparece ${PLANOS_FRASE[k]}.` : `Da ponte, a cachoeira fica ${PLANOS_FRASE[k]}.`;
}
function textoPonte() {
  const a = PLANOS_FRASE[dadosDe('mirante').planoDe.ponte], b = PLANOS_FRASE[dadosDe('ponte').planoDe.ponte];
  return EM ? `Do mirante, a ponte aparece ${a}; da ponte, ${b}. O plano depende do ponto de observação.`
    : `Do mirante, a ponte ficava ${a}. Em cima dela, fica ${b}. O lugar de onde você olha muda o que fica perto ou longe.`;
}

// ---------------------------------------------------------------- janela com a vista do mirante (pergunta 8)
let janela = null;
function abrirJanela() {
  const a = dadosDe('mirante');
  const d = a.centros.ponte;
  const v = d ? { yaw: Math.atan2(d.x, d.z), pitch: Math.asin(d.y) + 0.07, fov: 30 } : { ...VISTA0.mirante };   // a cerca do deque fica só na borda de baixo
  const el = document.createElement('button'); el.className = 'janela';
  el.setAttribute('aria-label', 'Vista do mirante. Toque para ampliar.');
  el.innerHTML = '<span>Do mirante</span>';
  el.onclick = () => { janela.grande = !janela.grande; el.classList.toggle('grande', janela.grande); };
  ui.appendChild(el);
  janela = { el, v, grande: false };
}
function fecharJanela() { if (janela) { janela.el.remove(); janela = null; } }
function desenharJanela() {
  const b = janela.el.getBoundingClientRect();
  if (!b.width) return;
  const U = mat.uniforms;
  const antes = [U.uDest.value, U.uPlanT.value];
  janela.sel ||= selecao(dadosDe('mirante'), ['ponte']);
  U.uDest.value = 0.8; U.uPlanT.value = 0;
  desenhar('mirante', janela.v, Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height), janela.sel);
  [U.uDest.value, U.uPlanT.value] = antes;
  aplicar(dadosDe(ponto), ponto);
}

// ---------------------------------------------------------------- troca de ponto
async function trocarPonto(p) {
  if (p === ponto && dadosDe(p)) return;
  apagarDestaque();
  luzAlvo = 0;
  const [dd] = await Promise.all([carregarPonto(p), new Promise((r) => setTimeout(r, 260))]);
  ponto = p; vista = vistas[p];
  aplicar(dd, p);
  ajustarAmbiente();
  luzAlvo = 1;
}

// ---------------------------------------------------------------- fim
function fim() {
  atual = TOTAL;
  apagarDestaque(); apagarPlanos(); limparOndas(); fecharJanela();
  contador.hidden = true;
  const certasPrimeira = resultado.filter((r) => r.certa && r.tentativas === 1).length;
  cartao.hidden = false;
  cartao.innerHTML = '';
  const h = document.createElement('h2'); h.className = 'perg';
  h.innerHTML = `${EM ? 'Paisagem é a porção do espaço percebida a partir de um ponto de observação.' : 'A paisagem é o que você percebe de um lugar. Mudou o lugar, mudou a paisagem.'}
    <small>Você acertou ${certasPrimeira} de ${TOTAL} perguntas na primeira tentativa.</small>`;
  cartao.appendChild(h);
  const ul = document.createElement('ul'); ul.className = 'resumo';
  PERGUNTAS.forEach((P, i) => {
    const li = document.createElement('li');
    const r = resultado[i];
    li.className = r.certa && r.tentativas === 1 ? 'primeira' : r.certa ? 'feita' : '';
    li.textContent = P.id === 'ponte' ? (EM ? 'A ponte em dois planos' : 'A ponte, do mirante e de perto') : tituloDe(P);
    ul.appendChild(li);
  });
  cartao.appendChild(ul);
  medirCartao();
  avisaPai({ evento: 'fim', certas: certasPrimeira, total: TOTAL, erros });
}

// toque na cena: marca a opção do elemento tocado, ou só mostra o nome dele
function tocar(px, py) {
  if (!dadosDe(ponto) || py > VH) return;
  if (janela) { const b = janela.el.getBoundingClientRect(); if (px >= b.left && px <= b.right && py >= b.top && py <= b.bottom) return; }
  const d = dirDe(px, py);
  const m = movelPerto(px, py);
  const id = m ? m.id : elementoEm(d);
  limparRotulos();
  const marcar = (r) => { if (m) r.seguir = m.m; return r; };
  if (!id) return;
  const P = PERGUNTAS[atual];
  if (P && !resultado[atual].certa) {
    if (P.tipo === 'planos') {
      const ln = P.linhas.find((x) => x.elem === id);
      marcar(rotulo(m ? m.d : d, 'neutro', ELEM[id][2]));      // nas perguntas de plano a escolha é nos botões
      return;
    }
    const op = P.opcoes.find((o) => o.elem === id);
    if (op) {
      alternar(op.id);
      marcar(rotulo(m ? m.d : d, marcadas.has(op.id) ? 'marcado' : 'neutro', `${ELEM[id][2]}<em>${marcadas.has(op.id) ? 'marcado' : 'desmarcado'}</em>`));
      return;
    }
  }
  marcar(rotulo(m ? m.d : d, 'neutro', ELEM[id][2]));
}

// ---------------------------------------------------------------- início
(async () => {
  const mov = carregarMovimento().catch((e) => console.warn('sem movimento:', e));
  aplicar(await carregarPonto(ponto), ponto);
  montarUi();
  tamanho();
  await mov;
  document.getElementById('carregando').remove();
  carregarPonto(ponto === 'mirante' ? 'ponte' : 'mirante').catch(() => {});   // adianta o outro ponto
  const ini = Math.max(1, Math.min(TOTAL + 1, Number(q.get('pergunta')) || 1)) - 1;
  if (ini > 0 && PERGUNTAS[Math.min(ini, TOTAL - 1)].ponto === 'ponte') await carregarPonto('mirante');
  await irPara(ini);
  pedir();
  window.pronto = true;
  // ?depurar expõe o estado para os testes e os quadros
  if (q.has('depurar')) Object.defineProperty(window, 'vista', { get: () => vista });
  if (q.has('depurar')) Object.assign(window, { mat, renderer, tocar, irPara, trocarPonto, alternar, conferir, escolhas, DADOS, PERGUNTAS, resultado, MOV, girarPara, direcaoDe });
})().catch((e) => { console.error(e); const c = document.getElementById('carregando'); if (c) c.textContent = 'Não foi possível carregar a paisagem.'; });
