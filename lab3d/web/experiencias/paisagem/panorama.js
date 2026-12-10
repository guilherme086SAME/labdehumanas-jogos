// Elementos da paisagem: o vale renderizado no Cycles em 360 graus (blender/scripts/paisagem_panorama.py),
// visto de dois pontos de observação (mirante e ponte), em quatro momentos (DESIGN.md, seção 3).
// Para cada ponto há a cena (webp), os elementos (uma cor por elemento), a distância, as máscaras suaves de cada
// elemento e os planos. O aluno só gira a vista: em cada ponto a imagem 360 equivale à cena 3D.
// Orientação das imagens: centro = norte, direita = leste; topo = zênite.
// ?etapa=paisagem | paisagem-m   ·   ?momento=1..4 (para testes e quadros)   ·   ?ponto=mirante | ponte
import * as THREE from 'three';

const q = new URLSearchParams(location.search);
const EM = (q.get('etapa') || 'paisagem') === 'paisagem-m';
const TOTAL = 7;
const avisaPai = (msg) => { try { parent.postMessage(Object.assign({ lab: 'paisagem' }, msg), '*'); } catch (_) {} };

// mesmas cores de ELEM_COR em paisagem_panorama.py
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
  pinus: [[0, 90, 60], 'cultural', 'Pinus', EM ? 'silvicultura: árvores plantadas em fileiras' : 'parece mata, mas foi plantado em fileiras'],
  mirante: [[200, 0, 200], 'cultural', 'Mirante', EM ? 'ponto de observação' : 'de onde você olhava o vale'],
  pasto: [[160, 200, 140], 'cultural', 'Pasto', EM ? 'pecuária: a mata deu lugar ao capim' : 'capim plantado para o gado'],
  gado: [[255, 200, 200], 'cultural', 'Gado', ''],
  veiculos: [[120, 0, 255], 'cultural', 'Carro', ''],
  pessoas: [[255, 0, 150], 'cultural', 'Pessoas', ''],
};
const PLANOS = EM ? ['Primeiro plano', 'Plano intermediário', 'Fundo'] : ['Perto', 'Meio', 'Longe'];
const PLANOS_SUB = EM ? ['mais perto do observador', 'entre o perto e o longe', 'o mais distante, até o horizonte']
  : ['primeiro plano: o que está mais perto de você', 'plano intermediário: o que está no meio', 'fundo: o que está mais longe'];
const PLANOS_FRASE = EM ? ['no primeiro plano', 'no plano intermediário', 'no fundo'] : ['perto', 'no meio', 'longe'];
const CORP = ['#e0730d', '#18935a', '#2f62d8'];
const NOME_PONTO = { mirante: 'Mirante', ponte: 'Ponte' };
// fontes de som do momento 1 (as ondas ficam sobre o elemento)
const SONS = [
  ['rio', EM ? 'Rio · a água correndo nas pedras' : 'Rio · água correndo nas pedras'],
  ['mata', EM ? 'Mata · pássaros e insetos' : 'Mata · pássaros cantando'],
  ['igreja', EM ? 'Igreja · o sino da matriz' : 'Igreja · o sino tocando'],
  ['estrada', EM ? 'Estrada · motor de caminhão' : 'Estrada · um caminhão passando'],
];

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

const mat = new THREE.ShaderMaterial({
  uniforms: {
    tCena: { value: null }, tMasc: { value: null }, tMasc2: { value: null }, tPlan: { value: null }, tLin: { value: null },
    uCanal: { value: new THREE.Vector3() }, uCanal2: { value: new THREE.Vector3() }, uDest: { value: 0 }, uRaio: { value: 0.001 },
    uYaw: { value: 0 }, uPitch: { value: 0 }, uTan: { value: new THREE.Vector2(1, 1) },
    uPlano: { value: -1 }, uPlanT: { value: 0 }, uTempo: { value: 0 }, uLuz: { value: 1 },
  },
  vertexShader: /* glsl */`varying vec2 vNdc; void main(){ vNdc = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
  fragmentShader: /* glsl */`
    precision highp float;
    varying vec2 vNdc;
    uniform sampler2D tCena, tMasc, tMasc2, tPlan, tLin;
    uniform float uYaw, uPitch, uPlano, uPlanT, uTempo, uDest, uRaio, uLuz;
    uniform vec3 uCanal, uCanal2;
    uniform vec2 uTan;
    const float PI = 3.14159265;
    vec2 uvDe(vec3 d){                       // d: x = leste, y = cima, z = norte
      float az = atan(d.x, d.z);
      float el = asin(clamp(d.y, -1.0, 1.0));
      return vec2(0.5 + az / (2.0 * PI), 0.5 - el / PI);
    }
    float masc(vec2 uv){ return clamp(dot(texture2D(tMasc, uv).rgb, uCanal) + dot(texture2D(tMasc2, uv).rgb, uCanal2), 0.0, 1.0); }
    vec3 plan(vec2 uv){ return texture2D(tPlan, uv).rgb; }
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
      if (uDest > 0.001) {
        // destaque como luz: o elemento fica com a cor da foto; o resto escurece e perde cor; halo suave em volta
        float m = masc(uv);
        float b = 0.0;
        for (int i = 0; i < 12; i++) {
          float a = float(i) * 0.5236;
          vec2 o = vec2(cos(a), sin(a) * 2.0);           // a imagem equirretangular é 2:1
          b += masc(uv + o * uRaio) + masc(uv + o * uRaio * 0.5);
        }
        b /= 24.0;
        float halo = smoothstep(0.02, 0.45, b) * (1.0 - m);
        vec3 r = mix(apagar(c), c * 1.08, m);
        float pulso = 0.75 + 0.25 * sin(uTempo * 2.6);
        r += vec3(1.0, 0.96, 0.86) * halo * 0.32 * pulso;
        c = mix(c, r, uDest);
      }
      if (uPlanT > 0.001) {
        // planos: máscaras suaves renderizadas no Cycles (R perto, G meio, B longe; céu em nenhum)
        vec3 p = plan(uv);
        // fronteiras dos planos renderizadas no Blender: só no chão, nas construções e na água (e na mata da
        // serra, ao longe), com espessura constante na tela
        float linha = texture2D(tLin, uv).r;
        vec3 r;
        if (uPlano > 2.5) {
          r = mix(c, vec3(1.0, 0.97, 0.9), linha * 0.8);   // os três: a foto inteira, só as fronteiras marcadas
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
mat.uniforms.tMasc.value = mat.uniforms.tMasc2.value = pretoTex;

// ---------------------------------------------------------------- pontos de observação
const retrato = innerWidth < innerHeight;
const rad = THREE.MathUtils.degToRad;
const VISTA0 = {
  mirante: { yaw: rad(retrato ? 16 : 8), pitch: rad(-7), fov: 72 },
  ponte: { yaw: rad(192), pitch: rad(-3), fov: 72 },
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
  const [tc, tp, tl, pix, plan, ...masc] = await Promise.all([
    carregar(`${pasta}${p}${sufixo}.webp`, true),
    carregar(`${pasta}${p}-planos.png`, false, true),
    carregar(`${pasta}${p}-linhas.png`, false, true),
    pixels(`${pasta}${p}-elementos.png`),
    pixels(`${pasta}${p}-planos.png`),
    ...man.arquivos.map((a) => carregar(`${pasta}${a}`, false, true)),
  ]);
  DADOS[p] = { tc, tp, tl, pix, plan, man, masc, centros: centros(pix) };
  return DADOS[p];
}
const dadosDe = (p) => DADOS[p];
function aplicar(dd) {
  mat.uniforms.tCena.value = dd.tc; mat.uniforms.tPlan.value = dd.tp; mat.uniforms.tLin.value = dd.tl;
}

// direção de cada elemento (onde pôr a onda de som ou a etiqueta da comparação): a coluna da imagem com mais
// pixels do elemento e, nela, a altura mediana
function centros(pix) {
  const B = 128, hist = {}, ys = {};
  const cores = Object.entries(ELEM).map(([id, [c]]) => [id, c]);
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

// ---------------------------------------------------------------- vista (a tela pode estar dividida na comparação)
let W = 1, H = 1;
function tans(v = vista, w = W, h = H) {
  // fov horizontal em paisagem, vertical em retrato (o celular em pé não fica com a vista estreita demais)
  const a = w / h;
  const f = rad(v.fov) / 2;
  if (a >= 1) return [Math.tan(f), Math.tan(f) / a];
  const tv = Math.tan(f * 0.95);
  return [tv * a, tv];
}
function dirDe(px, py, v = vista, w = W, h = H) {
  const [tx, ty] = tans(v, w, h);
  const nx = (px / w) * 2 - 1, ny = 1 - (py / h) * 2;
  let d = new THREE.Vector3(nx * tx, ny * ty, 1).normalize();
  const cp = Math.cos(v.pitch), sp = Math.sin(v.pitch);
  d = new THREE.Vector3(d.x, d.y * cp + d.z * sp, -d.y * sp + d.z * cp);
  const cy = Math.cos(v.yaw), sy = Math.sin(v.yaw);
  return new THREE.Vector3(d.x * cy + d.z * sy, d.y, -d.x * sy + d.z * cy);
}
function telaDe(d, v = vista, w = W, h = H) {
  // inverso de dirDe: direção do mundo → pixel (ou null se atrás)
  const cy = Math.cos(-v.yaw), sy = Math.sin(-v.yaw);
  let e = new THREE.Vector3(d.x * cy + d.z * sy, d.y, -d.x * sy + d.z * cy);
  const cp = Math.cos(-v.pitch), sp = Math.sin(-v.pitch);
  e = new THREE.Vector3(e.x, e.y * cp + e.z * sp, -e.y * sp + e.z * cp);
  if (e.z <= 0.05) return null;
  const [tx, ty] = tans(v, w, h);
  return [((e.x / e.z / tx) + 1) / 2 * w, (1 - (e.y / e.z / ty)) / 2 * h];
}
const uvDe = (d) => [0.5 + Math.atan2(d.x, d.z) / (2 * Math.PI), 0.5 - Math.asin(Math.max(-1, Math.min(1, d.y))) / Math.PI];

function tamanho() {
  W = innerWidth; H = innerHeight;
  renderer.setSize(W, H);
  pedir();
}
let pedido = false, animar = false, t0 = performance.now(), tAnt = 0;
let destAlvo = 0, planAlvo = 0, luzAlvo = 1;
let giro = null;            // animação da vista (aproximar no pinus)
let comparando = false;
function pedir() { if (!pedido) { pedido = true; requestAnimationFrame(quadro); } }
function aproxima(u, alvo, dt, tempo) { return u + Math.sign(alvo - u) * Math.min(Math.abs(alvo - u), dt / tempo); }
function quadro(t) {
  pedido = false;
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
  renderer.setScissorTest(false);
  renderer.clear();
  if (comparando) desenharComparacao();
  else {
    desenhar(vista, 0, 0, W, H);
    posicionarPlanos();
    for (const r of rotulos) posicionar(r);
    for (const o of ondas) posicionarOnda(o);
  }
  const mexendo = Math.abs(U.uPlanT.value - planAlvo) > 0.001 || Math.abs(U.uLuz.value - luzAlvo) > 0.001 || giro;
  if ((animar || mexendo) && !document.hidden) pedir();
}
function desenhar(v, x, y, w, h) {
  const [tx, ty] = tans(v, w, h);
  const U = mat.uniforms;
  U.uTan.value.set(tx, ty);
  U.uYaw.value = v.yaw; U.uPitch.value = v.pitch;
  U.uRaio.value = (9 * 2 * Math.atan(tx)) / (2 * Math.PI * w);   // 9 px de tela
  renderer.setViewport(x, H - y - h, w, h);
  renderer.setScissor(x, H - y - h, w, h);
  renderer.setScissorTest(true);
  renderer.render(cena, cam);
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) pedir(); });
addEventListener('resize', tamanho);

// ---------------------------------------------------------------- arrastar, pinça, roda
const toques = new Map();
let arrasto = null, pinca = null, giroTotal = 0;
palco.addEventListener('pointerdown', (e) => {
  palco.setPointerCapture(e.pointerId);
  toques.set(e.pointerId, [e.clientX, e.clientY]);
  if (toques.size === 1) arrasto = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, moveu: false };
  if (toques.size === 2) { const [a, b] = [...toques.values()]; pinca = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), fov: vista.fov }; arrasto = null; }
});
palco.addEventListener('pointermove', (e) => {
  if (!toques.has(e.pointerId) || comparando) return;
  toques.set(e.pointerId, [e.clientX, e.clientY]);
  if (pinca && toques.size === 2) {
    const [a, b] = [...toques.values()];
    vista.fov = THREE.MathUtils.clamp(pinca.fov * pinca.d / Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1])), 30, 90);
    pedir();
    return;
  }
  if (!arrasto) return;
  giro = null;
  const [tx] = tans();
  const k = (2 * Math.atan(tx)) / W;           // radianos por pixel
  vista.yaw -= (e.clientX - arrasto.x) * k;
  giroTotal += Math.abs(e.clientX - arrasto.x) * k;
  vista.pitch = THREE.MathUtils.clamp(vista.pitch + (e.clientY - arrasto.y) * k, -1.05, 1.05);
  arrasto.x = e.clientX; arrasto.y = e.clientY;
  if (Math.hypot(e.clientX - arrasto.x0, e.clientY - arrasto.y0) > 8) { arrasto.moveu = true; palco.classList.add('arrastando'); }
  if (momento === 1 && etapa1 === 0 && giroTotal > 2 * Math.PI) mostrarOndas();
  pedir();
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
palco.addEventListener('wheel', (e) => { e.preventDefault(); if (comparando) return; vista.fov = THREE.MathUtils.clamp(vista.fov * (1 + e.deltaY * 0.001), 30, 90); pedir(); }, { passive: false });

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
      const dd = Math.abs(c[0] - cor[0]) + Math.abs(c[1] - cor[1]) + Math.abs(c[2] - cor[2]);
      if (dd < md) { md = dd; melhor = id; }
    }
    if (melhor) cont[melhor] = (cont[melhor] || 0) + (dx === 0 && dy === 0 ? 4 : 1);
  }
  return Object.entries(cont).sort((a, b) => b[1] - a[1])[0]?.[0] || null;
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
function mostrarMascara(ids) {
  const dd = dadosDe(ponto);
  const refs = ids.map((id) => dd.man.elementos[id]).filter(Boolean).slice(0, 2);
  if (!refs.length) { destAlvo = 0; return; }
  const canal = (c) => new THREE.Vector3(c === 0 ? 1 : 0, c === 1 ? 1 : 0, c === 2 ? 1 : 0);
  const U = mat.uniforms;
  U.tMasc.value = dd.masc[refs[0][0]]; U.uCanal.value.copy(canal(refs[0][1]));
  if (refs[1]) { U.tMasc2.value = dd.masc[refs[1][0]]; U.uCanal2.value.copy(canal(refs[1][1])); }
  else { U.tMasc2.value = pretoTex; U.uCanal2.value.set(0, 0, 0); }
  U.uDest.value = 0;
  destAlvo = 1;
  animar = true;
  pedir();
}
function apagarDestaque() { destAlvo = 0; mat.uniforms.uDest.value = 0; animar = false; limparRotulos(); pedir(); }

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
function limparRotulos() { rotulos.forEach((r) => r.el.remove()); rotulos.length = 0; }
function posicionar(r, v = vista, ox = 0, oy = 0, w = W, h = H) {
  const p = telaDe(r.d, v, w, h);
  r.el.style.display = p ? '' : 'none';
  if (!p) return;
  r.el.style.transform = `translate(${ox + p[0]}px, ${oy + p[1]}px)`;
  r.el.classList.toggle('abaixo', p[1] < 150);     // perto do topo, a etiqueta abre para baixo do pino
  const eti = r.el.querySelector('.eti');
  eti.style.transform = '';
  const b = eti.getBoundingClientRect();
  let dx = 0;
  if (b.left < ox + 8) dx = ox + 8 - b.left;
  if (b.right > ox + w - 8) dx = ox + w - 8 - b.right;
  eti.style.transform = `translateX(${dx}px)`;
}
function rotuloElemento(d, id, plano = -1) {
  const [, tipo, nome, sub] = ELEM[id];
  const rotTipo = tipo === 'natural' ? (EM ? 'elemento natural' : 'feito pela natureza') : (EM ? 'elemento cultural' : 'feito pelas pessoas');
  if (plano >= 0) return rotulo(d, `plano${plano}`, `${nome} · ${PLANOS[plano].toLowerCase()}<em>${PLANOS_SUB[plano]}</em>`);
  return rotulo(d, tipo, `${nome} · ${rotTipo}${sub ? `<em>${sub}</em>` : ''}`);
}

// ---------------------------------------------------------------- descobertas
const DESC = {
  som: EM ? 'Percebeu a paisagem pelo som' : 'Ouviu a paisagem',
  natural: EM ? 'Identificou um elemento natural' : 'Achou algo que a natureza fez',
  cultural: EM ? 'Identificou um elemento cultural' : 'Achou algo que as pessoas fizeram',
  pinus: EM ? 'Reconheceu a silvicultura (pinus)' : 'Descobriu que o pinus foi plantado',
  planos: EM ? 'Distinguiu os três planos' : 'Viu perto, meio e longe',
  cachoeira: EM ? 'Achou a cachoeira vista da ponte' : 'Achou a cachoeira lá de baixo',
  ponte2: EM ? 'Viu a ponte mudar de plano' : 'Viu a ponte mudar de plano',
};
const feitas = new Set();
function descobrir(id) {
  if (feitas.has(id)) return;
  feitas.add(id);
  avisaPai({ evento: 'acerto', id });
  atualizarContador();
}

// ---------------------------------------------------------------- interface
let ins, contador, barra, proxima;
const achados = { natural: new Set(), cultural: new Set() };
function instrucao(t, sub = '') { ins.innerHTML = `${t}${sub ? `<small>${sub}</small>` : ''}`; ins.hidden = false; }
function atualizarContador() {
  if (!contador) return;
  contador.hidden = momento === 1 || momento === 5;
  if (momento === 2) contador.innerHTML = `${EM ? 'Naturais' : 'Natureza'} <b>${achados.natural.size}</b> · ${EM ? 'Culturais' : 'Pessoas'} <b>${achados.cultural.size}</b>`;
  else contador.innerHTML = `Descobertas <b>${feitas.size}</b> de ${TOTAL}`;
}
function montarUi() {
  ins = document.createElement('div'); ins.className = 'instrucao'; ins.setAttribute('aria-live', 'polite'); ui.appendChild(ins);
  contador = document.createElement('div'); contador.className = 'contador'; ui.appendChild(contador);
  barra = document.createElement('div'); barra.className = 'barra'; ui.appendChild(barra);
}
function botao(rot, fn, cor) {
  const b = document.createElement('button');
  b.innerHTML = `${cor ? `<i style="background:${cor}"></i>` : ''}${rot}`;
  b.onclick = fn;
  barra.appendChild(b);
  return b;
}
function limparBarra() { barra.innerHTML = ''; proxima = null; barra.hidden = true; }
function mostrarProxima(rot = 'Próxima') {
  if (!proxima) {
    proxima = document.createElement('button');
    proxima.className = 'proxima';
    proxima.onclick = () => irPara(momento + 1);
    barra.appendChild(proxima);
  }
  proxima.textContent = rot;
  barra.hidden = false;
}

// ---------------------------------------------------------------- momentos
let momento = 0, etapa1 = 0, etapa2 = 'natural';
const ondas = [];
let tempo1 = null;

async function irPara(m) {
  momento = m;
  giro = null;
  clearTimeout(tempo1);
  apagarDestaque();
  limparOndas();
  limparRotulosPlanos();
  sairComparacao();
  limparBarra();
  planAlvo = 0; mat.uniforms.uPlanT.value = 0; mat.uniforms.uPlano.value = -1;
  if (m <= 3 && ponto !== 'mirante') await trocarPonto('mirante');
  atualizarContador();
  if (m === 1) {
    etapa1 = 0; giroTotal = 0;
    instrucao(EM ? 'Observe e escute antes de nomear qualquer coisa.' : 'Olhe em volta e escute.', 'Arraste para girar a vista.');
    tempo1 = setTimeout(mostrarOndas, 20000);
  } else if (m === 2) {
    etapa2 = feitas.has('natural') ? 'cultural' : 'natural';
    textoMomento2();
  } else if (m === 3) {
    instrucao(EM ? 'Planos da paisagem.' : 'Perto, meio e longe.',
      EM ? 'Toque num elemento ou escolha um plano na barra.' : 'Toque em algo para ver se está perto, no meio ou longe.');
    barraPlanos();
    carregarPonto('ponte').catch(() => {});   // adianta o segundo ponto
  } else if (m === 4) {
    barraPontos();
    textoMomento4();
  } else if (m === 5) {
    fim();
  }
  pedir();
}

// momento 1: ver e ouvir
function mostrarOndas() {
  if (momento !== 1 || etapa1 !== 0) return;
  etapa1 = 1;
  instrucao(EM ? 'O que se percebe deste ponto além do que se vê?' : 'O que você ouviria daqui?',
    EM ? 'Toque numa onda de som.' : 'Toque numa onda para saber de onde vem o som.');
  const c = dadosDe('mirante').centros;
  for (const [id, texto] of SONS) {
    if (!c[id]) continue;
    const el = document.createElement('button');
    el.className = 'onda';
    el.setAttribute('aria-label', texto);
    el.innerHTML = '<span></span><span></span><span></span>';
    el.onclick = () => ouvir(o);
    ui.appendChild(el);
    const o = { el, d: c[id], id, texto };
    ondas.push(o);
    posicionarOnda(o);
  }
  pedir();
}
function posicionarOnda(o) {
  const p = telaDe(o.d);
  o.el.style.display = p ? '' : 'none';
  if (p) o.el.style.transform = `translate(${p[0]}px, ${p[1]}px)`;
}
function limparOndas() { ondas.forEach((o) => o.el.remove()); ondas.length = 0; }
function ouvir(o) {
  limparRotulos();
  ondas.forEach((x) => x.el.classList.toggle('ouvida', x === o));
  const [, tipo] = ELEM[o.id];
  const [nome, resto] = o.texto.split(' · ');
  rotulo(o.d, tipo, `${nome}<em>${resto}</em>`);
  descobrir('som');
  etapa1 = 2;
  instrucao(EM ? 'A paisagem reúne o que os sentidos percebem de um lugar: formas, cores, sons e cheiros.'
    : 'Tudo o que você vê, ouve e sente daqui é a paisagem.', 'Toque em Próxima.');
  mostrarProxima();
}

// momento 2: natural e cultural
function textoMomento2(aviso) {
  if (aviso) { instrucao(...aviso); return; }
  if (etapa2 === 'natural') {
    instrucao(EM ? 'Toque nos elementos naturais.' : 'Toque no que a natureza fez.',
      EM ? 'Formados sem intervenção humana.' : 'Arraste para olhar em volta.');
  } else if (!feitas.has('cultural')) {
    instrucao(EM ? 'Toque nos elementos culturais.' : 'Toque no que as pessoas fizeram.',
      EM ? 'Construídos ou modificados pela sociedade.' : 'Arraste para olhar em volta.');
  } else if (!feitas.has('pinus')) {
    instrucao(EM ? 'Uma das áreas verdes do vale não é vegetação nativa. Qual?' : 'Uma das manchas verdes do vale foi plantada por pessoas. Qual?',
      EM ? 'Procure o plantio em fileiras.' : 'Procure árvores em fileiras.');
    mostrarProxima();
  } else {
    instrucao(EM ? 'Elementos naturais e culturais aparecem juntos na mesma paisagem.'
      : 'Na paisagem, o que a natureza fez e o que as pessoas fizeram aparecem juntos.', 'Toque em Próxima.');
    mostrarProxima();
  }
}
function tocarMomento2(d, id) {
  const tipo = ELEM[id][1];
  achados[tipo].add(id);
  descobrir(tipo);
  let aviso = null;
  if (id === 'pinus') {
    descobrir('pinus');
    aproximar(d, 34);
  }
  if (etapa2 === 'natural') {
    if (tipo === 'cultural') {
      aviso = EM ? ['Elemento cultural: também faz parte da paisagem.', 'Agora procure um elemento natural.']
        : ['Isso foi feito por pessoas. Também faz parte da paisagem.', 'Agora procure algo que a natureza fez.'];
    } else etapa2 = 'cultural';
  } else if (tipo === 'natural' && !feitas.has('cultural')) {
    aviso = EM ? ['Elemento natural.', 'Procure um elemento cultural.'] : ['Isso a natureza fez.', 'Procure algo que as pessoas fizeram.'];
  }
  textoMomento2(aviso);
  atualizarContador();
}
function aproximar(d, fov) {
  let alvo = Math.atan2(d.x, d.z), dy = alvo - vista.yaw;
  dy = Math.atan2(Math.sin(dy), Math.cos(dy));
  giro = { t: 0, dur: 1.1, de: { ...vista }, dy, para: { pitch: Math.asin(d.y), fov } };
  pedir();
}

// momento 3: planos
let planoAtivo = -1;
const vistosPlanos = new Set();
function barraPlanos() {
  const botoes = [];
  PLANOS.forEach((p, i) => botoes.push(botao(p, () => escolherPlano(i), CORP[i])));
  botoes.push(botao(EM ? 'Os três' : 'Todos', () => escolherPlano(3)));
  barra.hidden = false;
  barra.dataset.planos = '1';
  barraPlanos.botoes = botoes;
}
function escolherPlano(k, d = null, id = null) {
  apagarDestaque();
  const U = mat.uniforms;
  if (U.uPlano.value !== k) U.uPlanT.value = 0;
  U.uPlano.value = k; planAlvo = 1; planoAtivo = k;
  (barraPlanos.botoes || []).forEach((b, i) => b.classList.toggle('ativo', i === k));
  limparRotulosPlanos();
  if (d && id) rotuloElemento(d, id, k);
  else mostrarRotulosPlanos(k);
  if (k < 3) vistosPlanos.add(k);
  if (vistosPlanos.size === 3 && !feitas.has('planos')) {
    descobrir('planos');
    instrucao(EM ? 'Primeiro plano, plano intermediário e fundo: a paisagem vista do mirante.'
      : 'Perto, meio e longe: os três planos da paisagem vista do mirante.', 'Toque em Próxima.');
    mostrarProxima();
  }
  pedir();
}
const rotPlanos = [];
function limparRotulosPlanos() { rotPlanos.forEach((r) => r.remove()); rotPlanos.length = 0; limparRotulos(); }
function mostrarRotulosPlanos(k) {
  const quais = k > 2.5 ? [0, 1, 2] : [k];
  for (const j of quais) {
    const el = document.createElement('div');
    el.className = `rot plano${j}`;
    el.innerHTML = `<div class="caixa"><div class="eti"><i></i><span>${PLANOS[j]}${quais.length === 1 ? `<em>${PLANOS_SUB[j]}</em>` : ''}</span></div><div class="haste"></div><div class="pino"></div></div>`;
    el.dataset.plano = j;
    ui.appendChild(el);
    rotPlanos.push(el);
  }
}
function posicionarPlanos() {
  if (!rotPlanos.length) return;
  const colunas = [0.5, 0.42, 0.58, 0.32, 0.68, 0.2, 0.8];
  const y0 = H * 0.2, y1 = H * 0.78;
  for (const el of rotPlanos) {
    const j = Number(el.dataset.plano);
    let pos = null;
    for (const cx of colunas) {
      const hits = [];
      for (let y = y0; y < y1; y += 8) if (planoEm(dirDe(W * cx, y)) === j) hits.push(y);
      if (hits.length >= 4) { pos = [W * cx, hits[Math.floor(hits.length / 2)]]; break; }
    }
    el.style.display = pos ? '' : 'none';
    if (!pos) continue;
    // as três etiquetas não se sobrepõem: deslocamento horizontal por plano
    const desloc = rotPlanos.length > 1 ? (j - 1) * Math.min(150, W * 0.28) : 0;
    el.style.transform = `translate(${pos[0] + desloc}px, ${pos[1]}px)`;
  }
}

// momento 4: dois pontos de observação
const planoDaPonte = {};
let botoesPonto = {};
function barraPontos() {
  botoesPonto = {
    mirante: botao('Mirante', () => trocarPonto('mirante')),
    ponte: botao('Ponte', () => trocarPonto('ponte')),
    comparar: botao('Comparar', () => (comparando ? sairComparacao() : comparar())),
  };
  barra.hidden = false;
  marcarPonto();
}
function marcarPonto() {
  for (const [k, b] of Object.entries(botoesPonto)) b.classList.toggle('ativo', k === 'comparar' ? comparando : (!comparando && k === ponto));
}
function textoMomento4() {
  if (feitas.has('cachoeira') && feitas.has('ponte2')) {
    const a = PLANOS_FRASE[planoDaPonte.mirante], b = PLANOS_FRASE[planoDaPonte.ponte];
    instrucao(EM ? `Do mirante, a ponte aparece ${a}; da ponte, ${b}.` : `Do mirante, a ponte ficava ${a}. Em cima dela, fica ${b}.`,
      'Toque em Comparar para ver as duas vistas, ou em Terminar.');
    mostrarProxima('Terminar');
  } else if (ponto === 'mirante') {
    instrucao(EM ? 'Mude o ponto de observação.' : 'Mude de lugar: desça até a ponte.',
      feitas.has('ponte2') || planoDaPonte.mirante === undefined
        ? (EM ? 'Toque na ponte daqui e de lá. Em que plano ela aparece?' : 'Toque na ponte daqui e de lá. Ela fica perto, no meio ou longe?')
        : 'Toque em Ponte, na barra.');
  } else if (!feitas.has('cachoeira')) {
    instrucao(EM ? 'O que aparece deste ponto e não aparecia do mirante?' : 'Daqui de baixo aparece algo que o mirante não mostrava. O que é?',
      EM ? 'Toque no elemento.' : 'Gire a vista e toque nele.');
  } else {
    instrucao(EM ? 'Toque na ponte nos dois pontos.' : 'Toque na ponte daqui e do mirante.',
      EM ? 'Em que plano ela aparece em cada um?' : 'Ela fica perto, no meio ou longe?');
  }
  if (!feitas.has('cachoeira') || !feitas.has('ponte2')) { if (proxima) { proxima.remove(); proxima = null; } }
}
function tocarMomento4(d, id) {
  const k = planoEm(d);
  mostrarMascara([id]);
  rotuloElemento(d, id, id === 'ponte' || id === 'cachoeira' || id === 'mirante' ? k : -1);
  if (id === 'cachoeira' && ponto === 'ponte') descobrir('cachoeira');
  if (id === 'ponte' && k >= 0) {
    planoDaPonte[ponto] = k;
    if (planoDaPonte.mirante !== undefined && planoDaPonte.ponte !== undefined && planoDaPonte.mirante !== planoDaPonte.ponte) descobrir('ponte2');
  }
  textoMomento4();
}
async function trocarPonto(p) {
  sairComparacao();
  if (p === ponto && dadosDe(p)) { marcarPonto(); return; }
  apagarDestaque();
  luzAlvo = 0; pedir();
  const [dd] = await Promise.all([carregarPonto(p), new Promise((r) => setTimeout(r, 230))]);
  ponto = p; vista = vistas[p];
  aplicar(dd);
  luzAlvo = 1;
  marcarPonto();
  if (momento === 4) textoMomento4();
  pedir();
}

// comparação: as duas vistas lado a lado (em pé: uma sobre a outra), planos marcados e a ponte em destaque
let cmp = null;
async function comparar() {
  const [a, b] = await Promise.all([carregarPonto('mirante'), carregarPonto('ponte')]);
  apagarDestaque();
  comparando = true;
  // do mirante: a vista aponta para a ponte, mais fechada; da ponte: a vista de chegada, com o tabuleiro na frente
  const d = a.centros.ponte;
  const vm = d ? { yaw: Math.atan2(d.x, d.z), pitch: Math.asin(d.y) + 0.06, fov: 46 } : { ...VISTA0.mirante };
  const vp = { ...VISTA0.ponte, pitch: rad(-12) };
  const lado = W >= H, w = lado ? Math.floor(W / 2) : W, h = lado ? H : Math.floor(H / 2);
  cmp = [['mirante', a, vm], ['ponte', b, vp]].map(([p, dd, v]) => {
    const el = document.createElement('div'); el.className = 'cmp-titulo'; el.textContent = p === 'mirante' ? 'Do mirante' : 'Do alto da ponte';
    ui.appendChild(el);
    // a etiqueta vai num ponto da ponte que aparece nesta metade da tela
    const hits = [];
    for (let y = h * 0.25; y < h * 0.95; y += 6) for (let x = w * 0.1; x < w * 0.9; x += 6) {
      const dir = dirDe(x, y, v, w, h);
      if (elementoEm(dir, dd.pix) === 'ponte') hits.push(dir);
    }
    hits.sort((p1, p2) => p2.y - p1.y);
    const dir = hits.length ? hits[Math.floor(hits.length * (p === 'ponte' ? 0.15 : 0.5))] : null;
    const k = dir ? planoEm(dir, dd.plan) : -1;
    const r = dir ? rotulo(dir, `plano${Math.max(0, k)}`, `Ponte · ${k >= 0 ? PLANOS[k].toLowerCase() : ''}`) : null;
    return { p, dd, v, el, r };
  });
  ins.hidden = true; contador.hidden = true;
  const div = document.createElement('div'); div.className = 'cmp-divisor'; ui.appendChild(div); cmp.div = div;
  marcarPonto();
  animar = true;
  pedir();
}
function sairComparacao() {
  if (!comparando) return;
  comparando = false;
  cmp.forEach((c) => { c.el.remove(); if (c.r) { c.r.el.remove(); rotulos.splice(rotulos.indexOf(c.r), 1); } });
  cmp.div.remove();
  cmp = null;
  ins.hidden = false; atualizarContador();
  animar = false;
  aplicar(dadosDe(ponto));
  marcarPonto();
  pedir();
}
function desenharComparacao() {
  const lado = W >= H;
  const w = lado ? Math.floor(W / 2) : W, h = lado ? H : Math.floor(H / 2);
  const U = mat.uniforms;
  cmp.forEach((c, i) => {
    const x = lado ? i * w : 0, y = lado ? 0 : i * h;
    aplicar(c.dd);
    const ref = c.dd.man.elementos.ponte;
    if (ref) {
      U.tMasc.value = c.dd.masc[ref[0]]; U.uCanal.value.set(ref[1] === 0 ? 1 : 0, ref[1] === 1 ? 1 : 0, ref[1] === 2 ? 1 : 0);
      U.tMasc2.value = pretoTex; U.uCanal2.value.set(0, 0, 0);
      U.uDest.value = 0.75;
    }
    U.uPlano.value = 3; U.uPlanT.value = 1;
    desenhar(c.v, x, y, w, h);
    c.el.style.transform = `translate(${x + 12}px, ${y + 12}px)`;
    if (c.r) posicionar(c.r, c.v, x, y, w, h);
  });
  cmp.div.className = `cmp-divisor ${lado ? 'vertical' : 'horizontal'}`;
  U.uDest.value = 0; U.uPlano.value = -1; U.uPlanT.value = 0;
}

// fim
function fim() {
  limparBarra();
  Object.assign(vista, VISTA0[ponto]);      // a frase final fica sobre a vista inteira do ponto, não sobre um detalhe
  const k = feitas.size;
  instrucao(EM ? 'Paisagem é a porção do espaço percebida a partir de um ponto de observação. O espaço geográfico inclui as relações que não cabem numa só vista.'
    : 'A paisagem é o que você percebe de um lugar. Mudou o lugar, mudou a paisagem.',
  `Você fez ${k} de ${TOTAL} descobertas.`);
  const caixa = document.createElement('div'); caixa.className = 'fim';
  caixa.innerHTML = `<ul>${Object.entries(DESC).map(([id, t]) => `<li class="${feitas.has(id) ? 'feita' : ''}">${t}</li>`).join('')}</ul>`;
  if (EM) {
    const frases = [
      ['Paisagem: o que se percebe deste ponto.', null],
      ['Espaço geográfico: as relações, como a estrada e a ponte que ligam o campo à vila.', ['estrada', 'ponte']],
      ['Lugar: o vínculo de quem vive aqui com a vila, a igreja e as casas.', ['casas', 'igreja']],
    ];
    const f = document.createElement('div'); f.className = 'frases';
    for (const [t, ids] of frases) {
      const b = document.createElement('button'); b.textContent = t;
      b.onclick = () => {
        f.querySelectorAll('button').forEach((x) => x.classList.toggle('ativo', x === b));
        if (ids) { planAlvo = 0; mat.uniforms.uPlanT.value = 0; mostrarMascara(ids); }
        else { apagarDestaque(); mat.uniforms.uPlano.value = 3; mat.uniforms.uPlanT.value = 0; planAlvo = 1; }
        pedir();
      };
      f.appendChild(b);
    }
    caixa.prepend(f);
  }
  ui.appendChild(caixa);
  avisaPai({ evento: 'fim', certas: k, total: TOTAL });
  atualizarContador();
}

// toque na cena: depende do momento
function tocar(px, py) {
  if (!dadosDe(ponto) || comparando) return;
  const d = dirDe(px, py);
  if (momento === 3) {
    const k = planoEm(d);
    if (k < 0) return;
    escolherPlano(k, d, elementoEm(d));
    return;
  }
  if (momento !== 2 && momento !== 4) return;
  const id = elementoEm(d);
  limparRotulos();
  if (!id) { apagarDestaque(); return; }
  if (momento === 2) {
    mostrarMascara([id]);
    rotuloElemento(d, id);
    tocarMomento2(d, id);
  } else tocarMomento4(d, id);
}

// ---------------------------------------------------------------- início
(async () => {
  aplicar(await carregarPonto(ponto));
  montarUi();
  tamanho();
  document.getElementById('carregando').remove();
  await irPara(Math.max(1, Math.min(5, Number(q.get('momento')) || 1)));
  window.pronto = true;
  // para os testes e os quadros
  Object.defineProperty(window, 'vista', { get: () => vista });
  Object.assign(window, { tocar, pedir, irPara, trocarPonto, comparar, mostrarOndas, feitas, DADOS, planoDaPonte });
})().catch((e) => { console.error(e); const c = document.getElementById('carregando'); if (c) c.textContent = 'Não foi possível carregar a paisagem.'; });
