// Anatomia da Terra: o aluno abre a Terra, desce com a sonda e encontra a camada líquida.
import * as THREE from 'three';
import { criarPalco, carregarModelo, CELULAR } from '../../componentes/visualizador.js';
import { painelMovel } from '../../componentes/painel.js';
import { carrossel } from '../../componentes/carrossel.js';
import { termos } from '../../componentes/termos.js';
import { CAMADAS, RAIO_KM, KOLA_KM, dadosEm, tabelaTemperatura } from './camadas.js';

const etapaURL = new URLSearchParams(location.search).get('etapa') || 'anatomia';
const params = new URLSearchParams(location.search);
if (params.has('cena')) {   // erros visíveis para a ferramenta de quadros
  window.__erros = '';
  addEventListener('error', (e) => { window.__erros += e.message + ' | '; });
  addEventListener('unhandledrejection', (e) => { window.__erros += String(e.reason) + ' | '; });
}
const EM = etapaURL.endsWith('-m');
document.body.classList.toggle('cel', CELULAR);
document.body.classList.toggle('em', EM);

const avisaPai = (msg) => { try { parent.postMessage(Object.assign({ lab: 'anatomia-da-terra' }, msg), '*'); } catch (e) {} };
const $ = (id) => document.getElementById(id);
const fmt = (n, c = 0) => n.toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c });

// Eixos: o GLB vem do Blender com o polo Norte em +Y. Converte (lat, lon) para o three.js.
function direcao(lat, lon) {
  const la = THREE.MathUtils.degToRad(lat), lo = THREE.MathUtils.degToRad(lon);
  return new THREE.Vector3(Math.cos(la) * Math.cos(lo), Math.sin(la), -Math.cos(la) * Math.sin(lo));
}
const DIR_CUNHA = direcao(45, -15);
const ABERTA = 9;

// ---------- palco ----------
const palco = criarPalco($('palco'), { fundo: 0x05070d, lente: 38 });
const { cena, cam, controles, renderer, sol } = palco;
renderer.toneMappingExposure = 1.05;
// O painel fica à direita (tela larga) ou embaixo (celular). A câmera gira em torno do centro da Terra;
// para o globo ficar no espaço livre, desloca-se só a imagem (setViewOffset).
function enquadrar(reposicionar = true) {
  const w = innerWidth, h = innerHeight, largo = w >= 900;
  const t = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)), R = 6.6;
  let d, dx = 0, dy = 0;
  if (largo) {
    const util = (w - 412) / w; // largura sem o painel
    d = Math.max((R * 1.15) / t, (R * 1.15) / (t * (w / h) * util));
    dx = 206;
  } else {
    const livre = 0.46; // o painel ocupa até 52% da altura
    d = Math.max((R * 1.12) / (livre * t), (R * 1.08) / (t * (w / h)));
    dy = (0.5 - livre / 2) * h;
  }
  cam.setViewOffset(w, h, dx, dy, w, h);
  cam.updateProjectionMatrix();
  controles.maxDistance = Math.max(45, d * 1.4);
  if (reposicionar) cam.position.copy(direcao(18, -38).multiplyScalar(d));
  controles.target.set(0, 0, 0);
}
enquadrar();
controles.minDistance = 9;
controles.enablePan = false;
cena.children.filter((o) => o.isHemisphereLight).forEach((h) => { h.intensity = 0.55; });
sol.intensity = 2.6;
sol.position.copy(direcao(30, -70).multiplyScalar(30));
sol.castShadow = false;
const preenchimento = new THREE.DirectionalLight(0xbcd2ff, 0.5);
preenchimento.position.copy(direcao(-10, 40).multiplyScalar(30));
cena.add(preenchimento);

// atmosfera: brilho azul na borda (só renderização)
const atmosfera = new THREE.Mesh(
  new THREE.SphereGeometry(6.371 * 1.035, 96, 48),
  new THREE.ShaderMaterial({
    side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vN = normalize(normalMatrix*normal); vec4 p = modelViewMatrix*vec4(position,1.); vV = normalize(-p.xyz); gl_Position = projectionMatrix*p; }',
    fragmentShader: 'varying vec3 vN; varying vec3 vV; void main(){ float f = pow(clamp(1.0 + dot(vN, vV) * -1.0, 0., 1.), 3.0); float b = pow(clamp(dot(-vN, vV), 0., 1.), 6.0); gl_FragColor = vec4(vec3(0.35,0.6,1.0) * b * 1.1, b); }',
  }),
);
cena.add(atmosfera);

// ---------- material do corte ----------
const tabT = tabelaTemperatura(256);
const texT = new THREE.DataTexture(new Float32Array(tabT), 256, 1, THREE.RedFormat, THREE.FloatType);
texT.minFilter = texT.magFilter = THREE.LinearFilter;
texT.needsUpdate = true;
const relogio = { t: 0 };
palco.aoQuadro.push((dt) => { relogio.t += dt; });

const COR = {
  crosta: 0x6b5a4a, manto_superior: 0xb4471a, manto_inferior: 0x8e2a12, nucleo_externo: 0xe08a1e, nucleo_interno: 0xf3d98a,
};
const FLUXO = { crosta: 0, manto_superior: 0.015, manto_inferior: 0.008, nucleo_externo: 0.22, nucleo_interno: 0 };

function materialCorte(ud) {
  const m = new THREE.MeshStandardMaterial({ color: COR[ud.camada], roughness: 0.92, metalness: 0 });
  const u = {
    uRExt: { value: ud.raio_ext }, uRInt: { value: ud.raio_int },
    uDTopo: { value: CAMADAS.find((c) => c.id === ud.camada).topo },
    uDBase: { value: CAMADAS.find((c) => c.id === ud.camada).base },
    uTemp: { value: texT }, uTempo: { get value() { return relogio.t; } }, uFluxo: { value: FLUXO[ud.camada] },
    uDestaque: { value: 0 },
  };
  m.userData.u = u;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vPosObj;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPosObj = position;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vPosObj;
        uniform float uRExt, uRInt, uDTopo, uDBase, uTempo, uFluxo, uDestaque;
        uniform sampler2D uTemp;
        float h3(vec3 p){ p = fract(p*0.3183099+.1); p *= 17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
        float ruido(vec3 x){ vec3 i = floor(x); vec3 f = fract(x); f = f*f*(3.0-2.0*f);
          return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
                     mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
        vec3 incandescencia(float T){
          vec3 c = mix(vec3(0.0), vec3(0.45,0.04,0.0), smoothstep(500.,1000.,T));
          c = mix(c, vec3(1.0,0.28,0.02), smoothstep(1000.,1800.,T));
          c = mix(c, vec3(1.0,0.55,0.12), smoothstep(1800.,3500.,T));
          c = mix(c, vec3(1.0,0.82,0.45), smoothstep(3500.,5500.,T));
          return c; }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float r = length(vPosObj);
        float f = clamp((uRExt - r) / max(uRExt - uRInt, 1e-4), 0., 1.);
        float prof = mix(uDTopo, uDBase, f);
        float T = texture2D(uTemp, vec2(prof / ${RAIO_KM}.0, 0.5)).r;
        vec3 q = vPosObj * 1.6;
        float n = 0.0;
        if (uFluxo > 0.0) {
          float ang = uTempo * uFluxo;
          q.xz = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * q.xz;
          n = ruido(q + vec3(0.0, uTempo * uFluxo * 2.0, 0.0)) * 0.6 + ruido(q * 2.7) * 0.4;
        } else {
          n = ruido(vPosObj * 9.0) * 0.5 + ruido(vPosObj * 31.0) * 0.5;
        }
        float brilho = 0.55 + 0.6 * n;
        totalEmissiveRadiance += incandescencia(T) * brilho * 0.34;
        diffuseColor.rgb *= 0.8 + 0.3 * n;
        // linha escura nas fronteiras entre camadas
        float w = fwidth(r) * 1.6;
        float borda = 1.0 - smoothstep(0.0, w, uRExt - r);
        if (uRInt > 0.0) borda = max(borda, 1.0 - smoothstep(0.0, w, r - uRInt));
        diffuseColor.rgb *= 1.0 - 0.85 * borda;
        totalEmissiveRadiance *= 1.0 - 0.85 * borda;
        diffuseColor.rgb *= 1.0 + 0.18 * uDestaque;
        totalEmissiveRadiance *= 1.0 + 0.3 * uDestaque;`);
  };
  return m;
}

// ---------- modelo ----------
const g = await carregarModelo(palco, '../../modelos/anatomia-da-terra.glb', { tocar: false });
const terra = g.scene.getObjectByName('terra');
const cunha = g.scene.getObjectByName('cunha');
const grupos = {
  real: [g.scene.getObjectByName('escala_real'), g.scene.getObjectByName('cunha_real')],
  ampliada: [g.scene.getObjectByName('escala_ampliada'), g.scene.getObjectByName('cunha_ampliada')],
};
const porCamada = {};
function naCunha(o) { for (; o; o = o.parent) if (o === cunha) return true; return false; }
terra.traverse((o) => {
  if (!o.isMesh) return;
  const dono = o.userData.camada ? o : o.parent;
  const ud = dono.userData;
  o.castShadow = o.receiveShadow = false;
  if (o.material.name.startsWith('corte_')) {
    o.material = materialCorte(ud);
    (porCamada[ud.camada] ||= []).push(o.material);
  } else if (o.material.map) {
    if (naCunha(o)) o.material = o.material.clone(); // a cunha pisca sozinha no passo 1
    o.material.map.anisotropy = renderer.capabilities.getMaxAnisotropy();
    o.material.roughness = 0.75;
  }
});

let escala = 'ampliada';
function mostrarEscala(e) {
  escala = e;
  grupos.real.forEach((o) => { o.visible = e === 'real'; });
  grupos.ampliada.forEach((o) => { o.visible = e === 'ampliada'; });
  $('selo-escala').textContent = e === 'real' ? 'Crosta em escala real' : 'Crosta ampliada 10 vezes';
  $('bt-escala').textContent = e === 'real' ? 'Ampliar a crosta' : 'Ver a crosta em escala real';
}
mostrarEscala('ampliada');

// ---------- rótulos no corte ----------
const rotulos = CAMADAS.map((c) => {
  const el = document.createElement('div');
  el.className = 'rotulo';
  el.textContent = c.nome;
  $('rotulos').appendChild(el);
  return { c, el };
});
function posRotulo(c) {
  // na versão ampliada a crosta vai até 350 km e o manto superior começa ali
  const topo = escala === 'ampliada' && c.id === 'manto_superior' ? 350 : c.topo;
  const meio = c.id === 'crosta' ? (innerWidth < 600 ? -700 : -300) : (topo + c.base) / 2; // o nome da crosta fica do lado de fora
  const r = (RAIO_KM - meio) / 1000;
  return planoRotulos.lat === null
    ? direcao(0, -15).multiplyScalar(r).addScaledVector(planoRotulos.normal, 0.05)
    : direcao(planoRotulos.lat, planoRotulos.lon).multiplyScalar(r).addScaledVector(planoRotulos.normal, 0.05);
}
// três faces de corte: equador (normal para cima) e os meridianos de 60° O e 30° L
const PLANOS = [
  { lat: null, lon: -15, normal: new THREE.Vector3(0, 1, 0) },
  { lat: 38, lon: -60, normal: direcao(0, 30) },
  { lat: 38, lon: 30, normal: direcao(0, 120).negate() },
];
let planoRotulos = PLANOS[1];
const olho = new THREE.Vector3();
const v = new THREE.Vector3();
palco.aoQuadro.push(() => {
  olho.copy(cam.position).normalize();
  planoRotulos = PLANOS.reduce((a, b) => (b.normal.dot(olho) > a.normal.dot(olho) ? b : a));
  const mostrar = abertura > ABERTA * 0.6 && $('nomes').checked;
  rotulos.forEach(({ c, el }) => {
    v.copy(posRotulo(c)).project(cam);
    el.style.display = mostrar && v.z < 1 ? 'block' : 'none';
    el.style.transform = `translate(-50%, -50%) translate(${(v.x * 0.5 + 0.5) * innerWidth}px, ${(-v.y * 0.5 + 0.5) * innerHeight}px)`;
  });
});

// ---------- cunha: arrastar para abrir ----------
let abertura = 0, alvoAbertura = 0, arrastando = false;
palco.aoQuadro.push((dt) => {
  if (!arrastando) abertura += (alvoAbertura - abertura) * Math.min(1, dt * 5);
  cunha.position.copy(DIR_CUNHA).multiplyScalar(abertura);
  cunha.visible = abertura < ABERTA * 0.85; // aberta, a cunha sai de cena e não atrapalha a sonda
  const pulsa = estado.passo === 0 && abertura < 0.5 ? 0.5 + 0.5 * Math.sin(relogio.t * 4) : 0;
  cunha.traverse((o) => { if (o.isMesh && o.material.emissive && !o.material.name.startsWith('corte_')) o.material.emissive.setRGB(pulsa * 0.09, pulsa * 0.07, pulsa * 0.02); });
});
function abrir(sim) {
  alvoAbertura = sim ? ABERTA : 0;
  $('bt-abrir').textContent = sim ? 'Fechar a Terra' : 'Abrir a Terra';
  if (sim) setTimeout(() => cumprir('abriu'), 700);
}

const raio = new THREE.Raycaster();
const ponteiro = new THREE.Vector2();
function tocar(ev, semCunha = false) {
  const r = renderer.domElement.getBoundingClientRect();
  ponteiro.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
  raio.setFromCamera(ponteiro, cam);
  const visivel = (o) => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
  return raio.intersectObject(terra, true).find((h) => visivel(h.object) && !(semCunha && naCunha(h.object)));
}

let inicio = null;
const tela = renderer.domElement;
tela.addEventListener('pointerdown', (ev) => {
  inicio = { x: ev.clientX, y: ev.clientY, t: performance.now() };
  const h = tocar(ev);
  if (h && naCunha(h.object) && alvoAbertura === 0) {
    arrastando = true;
    controles.enabled = false;
    tela.setPointerCapture(ev.pointerId);
    const o = new THREE.Vector3().project(cam), d = DIR_CUNHA.clone().project(cam);
    const r = tela.getBoundingClientRect();
    inicio.eixo = new THREE.Vector2((d.x - o.x) * r.width / 2, -(d.y - o.y) * r.height / 2);
    inicio.ab = abertura;
  }
});
tela.addEventListener('pointermove', (ev) => {
  if (!arrastando) return;
  const e = inicio.eixo, m = new THREE.Vector2(ev.clientX - inicio.x, ev.clientY - inicio.y);
  abertura = THREE.MathUtils.clamp(inicio.ab + m.dot(e) / e.lengthSq(), 0, ABERTA);
});
tela.addEventListener('pointerup', (ev) => {
  if (arrastando) {
    arrastando = false;
    controles.enabled = true;
    abrir(abertura > 1.5);
    return;
  }
  if (!inicio || Math.hypot(ev.clientX - inicio.x, ev.clientY - inicio.y) > 8 || performance.now() - inicio.t > 600) return;
  const h = tocar(ev, abertura > 1);
  if (h) sondar(h);
});

// ---------- sonda ----------
const sonda = new THREE.Group();
sonda.add(new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 12), new THREE.MeshBasicMaterial({ color: 0x7fe0ff })));
const anel = new THREE.Mesh(new THREE.RingGeometry(0.22, 0.32, 40), new THREE.MeshBasicMaterial({ color: 0x7fe0ff, side: THREE.DoubleSide, transparent: true }));
sonda.add(anel);
sonda.visible = false;
cena.add(sonda);
palco.aoQuadro.push(() => {
  const k = 1 + 0.25 * Math.sin(relogio.t * 5);
  anel.scale.setScalar(k);
  anel.material.opacity = 0.9 - 0.4 * (k - 1) * 4;
});

function profundidadeDoToque(h) {
  let dono = h.object;
  while (dono && !dono.userData.camada) dono = dono.parent;
  if (!dono) return null;
  const local = h.object.worldToLocal(h.point.clone());
  const ud = dono.userData;
  const c = CAMADAS.find((x) => x.id === ud.camada);
  const f = (ud.raio_ext - local.length()) / (ud.raio_ext - ud.raio_int);
  return { prof: c.topo + THREE.MathUtils.clamp(f, 0, 1) * (c.base - c.topo), corte: h.object.material.name?.startsWith('corte_') || !!h.object.material.userData.u };
}

function mostrarDados(d) {
  const c = d.camada;
  $('dados').hidden = false;
  $('d-camada').textContent = c.nome;
  $('d-prof').textContent = d.prof < 1 ? 'superfície' : `${fmt(d.prof)} km de profundidade`;
  $('d-estado').textContent = c.estado;
  $('d-estado').className = 'estado ' + (c.estado === 'líquido' ? 'liq' : 'sol');
  $('d-temp').textContent = `≈ ${fmt(Math.round(d.temperatura / 50) * 50)} °C`;
  const atm = d.pressaoGPa * 9869;
  $('d-pressao').textContent = d.pressaoGPa < 0.001 ? '1 atmosfera' : EM ? `≈ ${fmt(d.pressaoGPa, d.pressaoGPa < 10 ? 1 : 0)} GPa` :
    atm >= 1e6 ? `≈ ${fmt(atm / 1e6, 1)} milhões de vezes a do ar` : `≈ ${fmt(Math.round(atm / 1000))} mil vezes a do ar`;
  $('d-dens').textContent = `${fmt(d.densidade, 1)} g/cm³`;
  $('d-comp').textContent = 'Do que é feita: ' + c.composicao + '.';
  $('d-texto').textContent = EM ? c.textoEM : c.texto;
  $('regua-marca').style.left = `${(d.prof / RAIO_KM) * 100}%`;
  $('regua-marca').hidden = false;
  Object.entries(porCamada).forEach(([id, ms]) => ms.forEach((m) => { m.userData.u.uDestaque.value = id === c.id ? 1 : 0; }));
}

function sondar(h) {
  const r = profundidadeDoToque(h);
  if (!r) return;
  if (!r.corte && abertura > 1) {
    retorno('Esse é o lado de fora. Toque na parte cortada.', 'aviso');
    return;
  }
  if (estado.passo < 1) return;
  sonda.visible = true;
  sonda.position.copy(h.point);
  const n = h.face ? h.face.normal.clone().transformDirection(h.object.matrixWorld) : new THREE.Vector3(0, 1, 0);
  anel.lookAt(anel.getWorldPosition(new THREE.Vector3()).add(n));
  sonda.position.addScaledVector(n, 0.02);
  const d = dadosEm(r.prof);
  mostrarDados(d);
  aoSondar(d);
}

// ---------- missão ----------
const ERROS = EM ? {
  crosta: 'A crosta é sólida e rígida: faz parte da litosfera.',
  manto_superior: 'A astenosfera tem fusão parcial pequena, mas as ondas S a atravessam: o manto é sólido.',
  manto_inferior: 'As ondas S atravessam o manto inferior. A pressão mantém o silicato sólido.',
  nucleo_interno: 'O núcleo interno é sólido: as ondas P mudam de velocidade ali (Lehmann, 1936).',
} : {
  crosta: 'A crosta é rocha fria e dura. O líquido está bem mais fundo.',
  manto_superior: 'Muita gente acha que o manto é lava. Ele é rocha sólida: quente, mas apertada demais para derreter.',
  manto_inferior: 'Ainda é rocha sólida. Quanto mais fundo, maior o peso que aperta a rocha.',
  nucleo_interno: 'É o lugar mais quente, mas é sólido: a pressão não deixa o ferro derreter.',
};
const estado = { passo: 0, sondadas: new Set() };
const feitas = new Map();   // ações que a etapa espera: nome → quem avisar
const esperar = (nome) => new Promise((fim) => feitas.set(nome, fim));
function cumprir(nome) { const f = feitas.get(nome); feitas.delete(nome); f?.(); }

function retorno(txt, tipo = '') {
  const el = $('retorno');
  el.textContent = txt;
  el.className = 'retorno ' + tipo;
}
let certas = 0, total = 0;
const erros = [];
const marcar = termos({
  crosta: { nome: 'Crosta', cor: '#e0b48a', formas: ['crosta'], texto: 'A camada de fora, de rocha fria e dura. É onde vivemos. Tem de 5 a 70 km.' },
  manto: { nome: 'Manto', cor: '#ff9b6a', formas: ['manto'], texto: 'A camada mais grossa. É de rocha sólida e muito quente, que se move bem devagar.' },
  nucleo: { nome: 'Núcleo', cor: '#ffe08a', formas: ['núcleo'], texto: 'O centro da Terra, de ferro e níquel. A parte externa é líquida, e a interna é sólida.' },
  ...(EM ? { ondas: { nome: 'Ondas S', cor: '#9fd3ff', formas: ['ondas S'], texto: 'Ondas de terremoto que só atravessam material sólido. Num líquido, elas param.' } } : {}),
});
const perguntar = carrossel($('opcoes'), {
  marcar,
  aoResponder: (certa, { primeira, erro }) => {
    if (primeira) total++;
    if (certa && primeira) { certas++; avisaPai({ evento: 'acerto', passo: estado.passo + 1 }); }
    if (!certa && erro && !erros.includes(erro)) erros.push(erro);
  },
});
const TOTAL = 4;
function mostrarPasso(n, titulo, texto) {
  estado.passo = n;
  $('passo-n').textContent = `${n + 1} de ${TOTAL}`;
  $('passo-t').textContent = titulo;
  $('passo-i').innerHTML = marcar(texto);
  $('barra').style.width = `${(n / TOTAL) * 100}%`;
  $('bt-abrir').hidden = false;
  $('bt-escala').hidden = n < 3;
  $('ctl-nomes').hidden = n < 1;
  retorno('');
}
const RELER = 'Se precisar, toque de novo no corte e leia os números.';
const pressaoNucleo = { t: 'O núcleo interno é o mais quente. Por que ele é sólido?', nota: 'Toque no centro e veja a pressão.', opcoes: [
  { t: 'A pressão não deixa o ferro derreter', certa: true, explica: 'Isso. Todo o peso da Terra aperta o ferro ali.' },
  { t: 'Ele já esfriou', erro: 'nucleo-frio', explica: 'Não. Toque no centro: a temperatura é a maior de todas.' },
  { t: 'Ele é feito de rocha', erro: 'nucleo-rocha', explica: 'Não. Ele é de ferro e níquel. Toque no centro e leia do que ele é feito.' }] };

async function missao() {
  mostrarPasso(0, 'A Terra por dentro', 'Você vai abrir a Terra e ver as camadas.');
  $('bt-abrir').classList.add('chama');
  await perguntar([
    { t: 'Abra a Terra.', nota: 'Arraste para fora o pedaço que brilha, ou toque em "Abrir a Terra".', aguarda: () => esperar('abriu').then(() => $('bt-abrir').classList.remove('chama')), feito: 'Pronto. Agora dá para ver as camadas.' },
    { t: 'Em que camada nós pisamos?', nota: 'Leia os nomes no corte, de fora para dentro.', opcoes: [
      { t: 'Crosta', certa: true, explica: 'Isso. A crosta é a camada de fora.' },
      { t: 'Manto superior', erro: 'pisa-manto', explica: 'Não. O manto fica embaixo da crosta.' },
      { t: 'Núcleo externo', erro: 'pisa-nucleo', explica: 'Não. O núcleo externo fica muito fundo, a 2.900 km.' }] },
    { t: 'Que camada fica bem no centro?', opcoes: [
      { t: 'Núcleo interno', certa: true, explica: 'Isso. O centro fica a 6.371 km de profundidade.' },
      { t: 'Manto inferior', erro: 'centro-manto', explica: 'Não. O manto inferior fica em volta do núcleo.' },
      { t: 'Núcleo externo', erro: 'centro-externo', explica: 'Quase. O núcleo externo fica em volta do núcleo interno.' }] },
  ]);

  mostrarPasso(1, 'Desça com a sonda', 'A sonda mede cada camada.');
  await perguntar([
    { t: 'Toque em duas camadas do corte.', nota: 'Leia os números que aparecem. Compare a temperatura e a pressão.', aguarda: () => esperar('sondou'), feito: 'Pronto. Você mediu duas camadas.' },
    { t: 'O que acontece com a temperatura quando a sonda desce?', nota: RELER, opcoes: [
      { t: 'Aumenta', certa: true, explica: 'Isso. Quanto mais fundo, mais quente.' },
      { t: 'Diminui', erro: 'esfria-fundo', explica: 'Não. Toque perto da superfície e depois perto do centro. Compare.' },
      { t: 'Fica igual', erro: 'temperatura-igual', explica: 'Não. Toque em duas camadas e compare os números.' }] },
    { t: 'E com a pressão?', nota: RELER, opcoes: [
      { t: 'Aumenta', certa: true, explica: 'Isso. Quanto mais fundo, mais material pesa em cima.' },
      { t: 'Diminui', erro: 'pressao-diminui', explica: 'Não. No fundo há mais material pesando em cima.' },
      { t: 'Fica igual', erro: 'pressao-igual', explica: 'Não. Toque em duas camadas e compare os números.' }] },
    ...(EM ? [{ t: 'Por que o núcleo é mais denso que o manto?', nota: 'Toque nas duas camadas e leia do que cada uma é feita.', opcoes: [
      { t: 'É feito de ferro e níquel', certa: true, explica: 'Isso. O metal é mais denso que a rocha do manto e se concentrou no centro.' },
      { t: 'É mais quente', erro: 'densidade-calor', explica: 'Não. O calor sozinho deixaria o material menos denso.' },
      { t: 'É mais antigo', erro: 'densidade-idade', explica: 'Não. A densidade depende do material e da pressão.' }] }] : []),
  ]);

  mostrarPasso(2, 'A camada líquida', 'Só uma camada da Terra é líquida.');
  await perguntar([
    { t: EM ? 'As ondas S não atravessam líquidos. Toque na camada que barra essas ondas.' : 'Toque na camada líquida.', nota: 'Toque nas camadas e leia o estado de cada uma: sólido ou líquido.', aguarda: () => esperar('liquida'),
      feito: EM ? 'Isso. O núcleo externo é líquido: as ondas S param ali.' : 'Isso. O núcleo externo é de ferro e níquel derretidos.' },
    { t: 'O manto é feito de quê?', nota: 'Toque no manto e leia.', opcoes: [
      { t: 'Rocha sólida e muito quente', certa: true, explica: 'Isso. A rocha é apertada demais para derreter.' },
      { t: 'Lava líquida', erro: 'manto-lava', explica: 'Não. Muita gente pensa isso. Toque no manto: o estado dele é sólido.' },
      { t: 'Metal derretido', erro: 'manto-metal', explica: 'Não. O metal derretido está no núcleo externo.' }] },
    pressaoNucleo,
  ]);

  mostrarPasso(3, 'A crosta de verdade', 'Até aqui, a crosta estava 10 vezes mais grossa, para aparecer.');
  $('bt-escala').classList.add('chama');
  await perguntar([
    { t: 'Veja o tamanho real.', nota: 'Toque em "Ver a crosta em escala real".', aguarda: () => esperar('escala').then(() => $('bt-escala').classList.remove('chama')), feito: 'A crosta quase some. Se a Terra fosse um ovo, ela seria mais fina que a casca.' },
    { t: `O furo mais fundo já feito tem ${fmt(KOLA_KM, 1)} km. Até onde ele chegou?`, nota: 'A crosta dos continentes tem cerca de 35 km.', opcoes: [
      { t: 'Ainda está na crosta', certa: true, explica: `Isso. O furo de Kola, na Rússia, passou só de ${Math.round((KOLA_KM / 35) * 100)}% da crosta.` },
      { t: 'Chegou ao manto', erro: 'furo-manto', explica: `Não. ${fmt(KOLA_KM, 1)} km é menos que 35 km.` },
      { t: 'Chegou ao núcleo', erro: 'furo-nucleo', explica: 'Não. O núcleo começa a 2.900 km.' }], segue: EM ? undefined : 'Terminar ›' },
    ...(EM ? [{ t: 'Ninguém foi até o núcleo. Como sabemos que ele existe?', nota: 'Lembre o que barrou as ondas S.', segue: 'Terminar ›', opcoes: [
      { t: 'Pelas ondas dos terremotos', certa: true, explica: 'Isso. Elas mudam de velocidade e de caminho em cada camada.' },
      { t: 'Por furos até o centro', erro: 'como-furos', explica: 'Não. O furo mais fundo nem saiu da crosta.' },
      { t: 'Por fotos de satélite', erro: 'como-satelite', explica: 'Não. O satélite fotografa a superfície.' }] }] : []),
  ]);

  mostrarPasso(3, 'Você terminou', 'Agora explore: toque nas camadas e mude a escala da crosta.');
  $('opcoes').replaceChildren();
  $('barra').style.width = '100%';
  $('frase').innerHTML = marcar(EM ? 'A Terra tem crosta, manto e núcleo. Só o núcleo externo é líquido, e sabemos disso pelas ondas sísmicas.' : 'A Terra tem crosta, manto e núcleo. Quanto mais fundo, mais quente. Só o núcleo externo é líquido.');
  avisaPai({ evento: 'fim', certas, total, erros });
}

function aoSondar(d) {
  estado.sondadas.add(d.camada.id);
  if (feitas.has('sondou')) { if (estado.sondadas.size >= 2) cumprir('sondou'); else retorno('Agora toque em outra camada.', 'aviso'); }
  else if (feitas.has('liquida')) {
    if (d.camada.id === 'nucleo_externo') { retorno(''); cumprir('liquida'); } else retorno(ERROS[d.camada.id], 'errado');
  } else retorno('');
  if (!feitas.has('sondou') && estado.passo === 1) retorno('');
}

$('bt-abrir').addEventListener('click', () => abrir(alvoAbertura === 0));
$('bt-escala').addEventListener('click', () => {
  mostrarEscala(escala === 'real' ? 'ampliada' : 'real');
  if (escala === 'real') cumprir('escala');
});
$('recolher').addEventListener('click', () => { const r = document.body.classList.toggle('recolhido'); $('recolher').textContent = r ? 'Abrir ▴' : 'Recolher ▾'; });
addEventListener('resize', () => enquadrar(false));

// régua de profundidade
CAMADAS.forEach((c) => {
  const s = document.createElement('span');
  s.style.flex = String(c.base - c.topo);
  s.style.background = '#' + COR[c.id].toString(16).padStart(6, '0');
  s.title = c.nome;
  $('regua-faixas').appendChild(s);
});

painelMovel({
  pc: '<b>Girar:</b> arraste. <b>Medir:</b> clique no corte. <b>Aproximar:</b> roda do mouse.',
  celular: '<b>Girar:</b> arraste com um dedo. <b>Medir:</b> toque no corte. <b>Aproximar:</b> dois dedos.',
});
missao();
window.pronto = true;
window.lab = { abrir, mostrarEscala, estado, dadosEm, cam, controles, cena, terra, sondarProf: (p) => { const d = dadosEm(p); mostrarDados(d); aoSondar(d); } };
