// Zoom de escalas (P-6.9-W5 e E10): folhas reais do IBGE sobre a mesa, alfinetes, régua e escala gráfica.
// Unidades: metros. A folha fica deitada em y = 0; Norte da folha = -Z. Design: notas/design/3d-zoom-de-escalas.md
import * as THREE from 'three';
import { criarPalco, carregarModelo, CELULAR } from '../../componentes/visualizador.js';
import { painelMovel, AJUDA_GIRAR } from '../../componentes/painel.js';
import { carrossel } from '../../componentes/carrossel.js';
import { contas } from '../../componentes/contas.js';
import { reguaDupla } from '../../componentes/regua-dupla.js';
import { num, lerNum, sortear, tiposDe, TIPOS } from './conta-escala.js';

const params = new URLSearchParams(location.search);
if (params.has('cena')) {   // erros visíveis para a ferramenta de quadros
  window.__erros = '';
  addEventListener('error', (e) => { window.__erros += e.message + ' | '; });
  addEventListener('unhandledrejection', (e) => { window.__erros += String(e.reason) + ' | '; });
}
const EM = (params.get('etapa') || 'escala').endsWith('-m');
const LAB = 'escala';
const $ = (id) => document.getElementById(id);

const dados = await (await fetch('./dados/folhas.json')).json();
const L = dados.largura_cm, A = dados.altura_cm;

// ---------- palco ----------
// vista de trabalho: quase de cima, com a folha à esquerda do painel (no celular, acima dele)
const CENTRO = CELULAR ? new THREE.Vector3(0, 0, 0.088) : new THREE.Vector3(0.05, 0, 0.012);
const DIST = CELULAR ? 0.6 : 0.37;
const DIR_CAM = CELULAR ? new THREE.Vector3(0, 0.42, 0.165).normalize() : new THREE.Vector3(0, 0.30, 0.108).normalize();
const VISTA = CENTRO.clone().addScaledVector(DIR_CAM, DIST);
const palco = criarPalco($('palco'), { fundo: 0x14100d, camera: VISTA.toArray(), alvo: CENTRO.toArray(), lente: 35 });
const { cena, cam, controles, sol, renderer } = palco;
// papel e madeira com as cores da foto: sem o tom de cinema do visualizador
renderer.toneMapping = THREE.NoToneMapping;
controles.maxPolarAngle = 1.3;
controles.screenSpacePanning = true;
controles.mouseButtons = { LEFT: THREE.MOUSE.PAN, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.ROTATE };
controles.touches = { ONE: THREE.TOUCH.PAN, TWO: THREE.TOUCH.DOLLY_ROTATE };
controles.minDistance = 0.05;
controles.maxDistance = 1.5;
cam.near = 0.005; cam.far = 20; cam.updateProjectionMatrix();
// luz da mesa: a luminária no canto de cima, à esquerda, quente e com sombra macia; o sol só ilumina o relevo
sol.position.set(-0.55, 0.55, -0.35);
sol.intensity = 0.25;
Object.assign(sol.shadow.camera, { left: -0.15, right: 0.15, top: 0.15, bottom: -0.15, near: 0.1, far: 2 });
sol.shadow.camera.updateProjectionMatrix();
sol.shadow.bias = -0.0002; sol.shadow.normalBias = 0.001;
const ceu = cena.children.find((o) => o.isHemisphereLight);
ceu.color.set(0xe8ecf5); ceu.groundColor.set(0x2a2017);
const LUZ_CEU = 0.8, LUZ_LAMPADA = 1.5;
const lampada = new THREE.SpotLight(0xffeedb, LUZ_LAMPADA, 0, 0.6, 0.9, 0);
lampada.position.set(-0.34, 0.5, -0.3);
lampada.target.position.set(0.03, 0, 0.02);
lampada.castShadow = true;
lampada.shadow.mapSize.set(CELULAR ? 1024 : 2048, CELULAR ? 1024 : 2048);
lampada.shadow.bias = -0.0004; lampada.shadow.normalBias = 0.0008; lampada.shadow.radius = 4;
lampada.shadow.camera.near = 0.2; lampada.shadow.camera.far = 1.5;
cena.add(lampada, lampada.target);

const carregar = (url) => new Promise((ok) => new THREE.TextureLoader().load(url, (t) => {
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); ok(t);
}));
const [glb, ...texturas] = await Promise.all([
  carregarModelo(palco, '../../modelos/escala-mesa.glb', { tocar: false }),
  ...dados.folhas.map((f) => carregar(f.imagem)),
  ...dados.folhas.map((f) => carregar(f.escala.imagem)),
]);
const texFolha = texturas.slice(0, 3), texEscala = texturas.slice(3);
glb.scene.traverse((o) => { if (o.isMesh && o.material.transparent) o.castShadow = false; });

const regua = glb.scene.getObjectByName('Regua');
const pinos = [glb.scene.getObjectByName('AlfineteA'), glb.scene.getObjectByName('AlfineteB')];
regua.visible = false;
const bussola = glb.scene.getObjectByName('seadogs_compass');
// a luminária fica fora do quadro: a sombra do braço dela cairia na folha como duas faixas sem explicação
glb.scene.getObjectByName('desk_lamp_arm_01').traverse((o) => { o.castShadow = false; });

// ---------- a folha ----------
const grupo = new THREE.Group();          // folha e escala gráfica: crescem juntas na cópia ampliada
grupo.position.y = 0.0004;
cena.add(grupo);
const matFolha = new THREE.MeshStandardMaterial({ map: texFolha[0], roughness: 0.92, transparent: true });
const folha = new THREE.Mesh(new THREE.PlaneGeometry(L / 100, A / 100).rotateX(-Math.PI / 2), matFolha);
folha.receiveShadow = true;
grupo.add(folha);
// o papel da folha, com margem (mais larga embaixo, como nas folhas do IBGE), e outras duas folhas por baixo
const MARGEM = [0.007, 0.007, 0.007, 0.012];   // esquerda, cima, direita, baixo
function papel(tex, y) {
  const w = L / 100 + MARGEM[0] + MARGEM[2], h = A / 100 + MARGEM[1] + MARGEM[3];
  const g = new THREE.Group();
  const p = new THREE.Mesh(new THREE.BoxGeometry(w, 0.0001, h), new THREE.MeshStandardMaterial({ color: 0xf4f2ec, roughness: 0.95 }));
  p.position.set((MARGEM[2] - MARGEM[0]) / 2, y, (MARGEM[3] - MARGEM[1]) / 2);
  p.castShadow = true; g.add(p);
  if (tex) {
    const m = new THREE.Mesh(folha.geometry, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92 }));
    m.position.y = y + 0.00006; g.add(m);
  }
  return g;
}
grupo.add(papel(null, -0.00015));
const pilha = [papel(texFolha[1], -0.00035), papel(texFolha[2], -0.00025)];
pilha[0].position.set(0.009, 0, -0.007); pilha[0].rotation.y = 0.05;
pilha[1].position.set(-0.007, 0, 0.008); pilha[1].rotation.y = -0.035;
pilha.forEach((p) => { p.position.y = 0.0004; cena.add(p); });

let iFolha = 0;
const F = () => dados.folhas[iFolha];
const local = ([u, v]) => new THREE.Vector3(u / 100 - L / 200, 0, v / 100 - A / 200);
const mundo = (cm) => grupo.localToWorld(local(cm)).setY(0.0004);
const alvo = (k) => mundo(k === 0 ? F().ponte_cm : F().capela_cm);

// escala gráfica recortada da folha: a origem do grupo é o traço do zero
const faixa = new THREE.Group();
const matFaixa = new THREE.MeshStandardMaterial({ map: texEscala[0], roughness: 0.9 });
const faixaMalha = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), matFaixa);
faixaMalha.castShadow = true;
faixa.add(faixaMalha);
grupo.add(faixa);
function montarFaixa(i) {
  const e = dados.folhas[i].escala;
  matFaixa.map = texEscala[i]; matFaixa.needsUpdate = true;
  faixaMalha.scale.set(e.largura_cm / 100, 1, e.altura_cm / 100);
  faixaMalha.position.set(e.largura_cm / 200 - e.zero_cm[0] / 100, 0, e.altura_cm / 200 - e.zero_cm[1] / 100);
}
function faixaNoEstojo() {
  faixa.rotation.y = 0;
  faixa.position.set(-0.045, 0.0003, A / 200 + 0.016);
}
montarFaixa(0); faixaNoEstojo();
faixa.visible = false;

// alfinetes à esquerda da folha (à direita fica o painel); no celular, embaixo dela
const ESTOJO = CELULAR
  ? [new THREE.Vector3(-0.025, 0, A / 200 + 0.02), new THREE.Vector3(0.025, 0, A / 200 + 0.02)]
  : [new THREE.Vector3(-0.112, 0, -0.02), new THREE.Vector3(-0.112, 0, 0.015)];
const fixo = [false, false];
pinos.forEach((p, k) => p.position.copy(ESTOJO[k]));
const pega = pinos.map((p) => {
  const s = new THREE.Mesh(new THREE.SphereGeometry(CELULAR ? 0.016 : 0.011), new THREE.MeshBasicMaterial({ visible: false }));
  s.position.y = 0.012; p.add(s); return s;
});

// ---------- rótulos na tela ----------
const rotulos = [];
function rotulo(texto, pos, cls = '') {
  const el = document.createElement('div');
  el.className = 'rotulo ' + cls; el.textContent = texto;
  $('rotulos').appendChild(el);
  const r = { el, pos: pos.clone() }; rotulos.push(r); return r;
}
function limparRotulos() { rotulos.splice(0).forEach((r) => r.el.remove()); }
const v = new THREE.Vector3();
palco.aoQuadro.push(() => {
  const w = renderer.domElement.clientWidth, h = renderer.domElement.clientHeight;
  for (const r of rotulos) {
    v.copy(r.pos).project(cam);
    r.el.style.left = ((v.x + 1) / 2 * w) + 'px';
    r.el.style.top = ((1 - v.y) / 2 * h) + 'px';
  }
});

// ---------- som ----------
const sons = {};
for (const n of ['confirmation_002', 'error_006', 'select_001', 'open_002']) sons[n] = new Audio(`media/sons/${n}.ogg`);
let somLigado = true;
if (CELULAR) $('som').textContent = 'Som';
const tocar = (n) => { if (!somLigado) return; const a = sons[n].cloneNode(); a.volume = 0.5; a.play().catch(() => {}); };
$('som').onclick = () => { somLigado = !somLigado; $('som').setAttribute('aria-pressed', somLigado); $('som').textContent = somLigado ? (CELULAR ? 'Som' : 'Som ligado') : (CELULAR ? 'Mudo' : 'Som desligado'); };

// ---------- animação simples ----------
const animacoes = [];
function animar(dur, f) {
  return new Promise((ok) => animacoes.push({ t: 0, dur, f, ok }));
}
palco.aoQuadro.push((dt) => {
  for (let i = animacoes.length - 1; i >= 0; i--) {
    const a = animacoes[i]; a.t = Math.min(a.dur, a.t + dt);
    const x = a.t / a.dur, s = x * x * (3 - 2 * x);
    a.f(s);
    if (a.t >= a.dur) { animacoes.splice(i, 1); a.ok(); }
  }
});
const esperar = (s) => new Promise((ok) => setTimeout(ok, s * 1000));

// ---------- régua, linha e círculos ----------
// a régua e a barra começam no alfinete da esquerda, para os números ficarem de pé para quem olha
const ordemPinos = () => (pinos[0].position.x <= pinos[1].position.x ? [0, 1] : [1, 0]);
const NOME_PINO = ['vermelho', 'azul'];
function encostarRegua(r = regua, ps = pinos) {
  const [i, j] = ps[0].position.x <= ps[1].position.x ? [0, 1] : [1, 0];
  const a = ps[i].position, b = ps[j].position;
  r.position.set(a.x, 0.0007, a.z);
  r.rotation.set(0, Math.atan2(-(b.z - a.z), b.x - a.x), 0);
  r.visible = true;
  return a.distanceTo(b) * 100;   // centímetros de papel
}
let linhaCerta = null, circulo = null;
function apagarMarcas() {
  for (const m of [linhaCerta, circulo]) if (m) { cena.remove(m); m.geometry.dispose(); }
  linhaCerta = circulo = null;
}
function desenharLinha() {
  const a = pinos[0].position, b = pinos[1].position, d = a.distanceTo(b);
  linhaCerta = new THREE.Mesh(new THREE.PlaneGeometry(d, 0.0012).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x23b35a }));
  linhaCerta.position.set((a.x + b.x) / 2, 0.0009, (a.z + b.z) / 2);
  linhaCerta.rotation.y = Math.atan2(-(b.z - a.z), b.x - a.x);
  cena.add(linhaCerta);
}
function desenharCirculo(raio) {
  const a = pinos[0].position, w = Math.max(0.0012, raio * 0.012);
  circulo = new THREE.Mesh(new THREE.RingGeometry(raio - w, raio, 160).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xe0433a }));
  circulo.position.set(a.x, 0.0011, a.z);
  cena.add(circulo);
}

// blocos de 1 cm, do lado de baixo da linha, um para cada centímetro que a régua marca
let blocos = null;
function apagarBlocos() {
  if (!blocos) return;
  cena.remove(blocos); blocos.children.forEach((m) => { m.geometry.dispose(); m.material.map.dispose(); m.material.dispose(); }); blocos = null;
}
function etiqueta(texto, cor) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 160;
  const g = c.getContext('2d'); g.fillStyle = cor; g.fillRect(0, 0, 256, 160);
  g.strokeStyle = '#10151f'; g.lineWidth = 6; g.strokeRect(3, 3, 250, 154);
  g.fillStyle = '#10151f'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `800 ${texto.length > 2 ? 74 : 118}px system-ui, sans-serif`; g.fillText(texto, 128, 86);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); return t;
}
async function porBlocos(n, texto, pausa = 0.35) {
  apagarBlocos();
  const [i, j] = ordemPinos(), a = pinos[i].position, b = pinos[j].position, lado = a.distanceTo(b) / n;
  const g = new THREE.Group(); blocos = g;
  g.position.set(a.x, 0.0013, a.z); g.rotation.y = Math.atan2(-(b.z - a.z), b.x - a.x); cena.add(g);
  const alt = n === 3 ? lado * 0.4 : lado * 0.625;
  for (let k = 0; k < n; k++) {
    if (blocos !== g) return;   // outra medida começou
    const m = new THREE.Mesh(new THREE.PlaneGeometry(alt * 1.6, alt).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ map: etiqueta(texto(k), k % 2 ? '#ffffff' : '#ffd23f'), toneMapped: false }));
    m.scale.x = lado / (alt * 1.6);
    m.position.set((k + 0.5) * lado, 0, alt / 2 + (n === 3 ? 0.0055 : 0.0006)); g.add(m);
    if (pausa) { tocar('select_001'); await esperar(pausa); }
  }
}

// ---------- câmera ----------
const dolly = (f) => {
  const d = cam.position.clone().sub(controles.target);
  const n = THREE.MathUtils.clamp(d.length() * f, controles.minDistance, controles.maxDistance);
  cam.position.copy(controles.target).addScaledVector(d.normalize(), n);
};
$('mais').onclick = () => dolly(0.75);
$('menos').onclick = () => dolly(1.33);
// vista de cima (azimutal): a câmera fica a pino sobre a folha, com o norte para o alto da tela
const DE_CIMA = new THREE.Vector3(0, 1, 0.0005).normalize();
const DE_LADO = new THREE.Vector3(0.035, 0.135, 0.165).normalize();
const PERTO = CENTRO.clone().multiplyScalar(0.62);   // para medir: os alfinetes enchem o espaço livre
let porCima = false;
const marcarVista = (cima) => { porCima = cima; $('cima').textContent = cima ? 'Inclinar' : 'De cima'; };
function virarPara(cima, alvoNovo = CENTRO, dist = DIST, dur = 0.9) {
  marcarVista(cima);
  return irParaVista(alvoNovo.clone().addScaledVector(cima ? DE_CIMA : noTerreno ? DE_LADO : DIR_CAM, dist), alvoNovo.clone(), dur);
}
$('cima').onclick = () => virarPara(!porCima, controles.target, cam.position.distanceTo(controles.target));

// ---------- arrastar ----------
const ray = new THREE.Raycaster(), ponteiro = new THREE.Vector2(), chao = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
let arrastaveis = [];   // [{obj, pega, solto(pos)}]
let arrasto = null;
function noChao(ev) {
  const r = renderer.domElement.getBoundingClientRect();
  ponteiro.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ponteiro, cam);
  return ray.ray.intersectPlane(chao, new THREE.Vector3());
}
renderer.domElement.addEventListener('pointerdown', (ev) => {
  const p = noChao(ev);
  const hit = ray.intersectObjects(arrastaveis.map((a) => a.pega), false)[0];
  if (!hit || !p) return;
  const a = arrastaveis.find((x) => x.pega === hit.object);
  // a barra mantém o ponto onde foi pega; a ponta do alfinete vai para baixo do dedo
  const desloc = a.obj === faixa ? grupo.localToWorld(faixa.position.clone()).sub(p) : new THREE.Vector3();
  arrasto = { a, desloc };
  controles.enabled = false;
  renderer.domElement.setPointerCapture(ev.pointerId);
  tocar('select_001');
}, true);
renderer.domElement.addEventListener('pointermove', (ev) => {
  if (!arrasto) return;
  const p = noChao(ev); if (!p) return;
  const alvoPos = p.add(arrasto.desloc);
  if (arrasto.a.obj === faixa) { const l = grupo.worldToLocal(alvoPos); faixa.position.set(l.x, 0.0006, l.z); }
  else arrasto.a.obj.position.set(alvoPos.x, 0.004, alvoPos.z);
});
const soltar = (ev) => {
  if (!arrasto) return;
  const a = arrasto.a; arrasto = null; controles.enabled = true;
  try { renderer.domElement.releasePointerCapture(ev.pointerId); } catch { /* já solto */ }
  if (a.obj !== faixa) a.obj.position.y = 0;
  a.solto();
};
renderer.domElement.addEventListener('pointerup', soltar);
renderer.domElement.addEventListener('pointercancel', soltar);

// ---------- painel ----------
const TOTAL = 5;
let certas = 0, total = 0;
const erros = [];
function passo(n, titulo, instrucao) {
  $('passo-n').textContent = `${n} de ${TOTAL}`;
  $('barra').style.width = ((n - 1) / TOTAL * 100) + '%';
  $('passo-t').textContent = titulo;
  $('passo-i').textContent = instrucao;
  retorno(''); $('frase').textContent = ''; $('conta').textContent = '';
  $('opcoes').innerHTML = ''; $('bt-acao').hidden = true;
}
const instrucao = (t) => { $('passo-i').textContent = t; };
function retorno(t, tipo = '') { const r = $('retorno'); r.textContent = t; r.className = 'retorno ' + tipo; }
function acao(texto, f) {
  const b = $('bt-acao'); b.textContent = texto; b.hidden = false; b.disabled = false; b.classList.add('chama');
  b.onclick = () => { b.hidden = true; b.classList.remove('chama'); f(); };
}
function avisar(evento, extra = {}) { window.parent?.postMessage({ lab: LAB, evento, ...extra }, '*'); }
const aoResponder = (certa, { primeira, erro }) => {
  if (primeira) total++;
  if (certa && primeira) { certas++; avisar('acerto'); }
  if (!certa && erro && !erros.includes(erro)) erros.push(erro);
};
const perguntar = carrossel($('opcoes'), { som: tocar, aoResponder });
const conta = contas({ som: tocar, aoResponder });
// régua dupla no pé da tela: em cima, centímetros no mapa; embaixo, a distância no terreno
const caixaRegua = $('regua2'), regua2 = reguaDupla(caixaRegua);
const AMARELO = '#8a5a00';
function reguaMapa({ cm, vale, un, cheia = true, a = [] }) {   // vale: quanto 1 cm representa, na unidade un
  const marca = (v) => ({ v, cima: num(v), baixo: `${num(+(v * vale).toFixed(6))}`, forte: 1 });
  regua2.cursor(null); regua2.mostrar(true);
  regua2.armar({ de: 0, ate: cm, nomes: ['Centímetros no mapa', (un === 'm' ? 'Metros' : 'Quilômetros') + (EM ? ' no terreno' : ' no lugar de verdade')],
    marcas: cheia ? [...Array(Math.floor(cm) + 1)].map((_, i) => ({ ...marca(i), forte: i === 0 || i === cm ? 2 : 1 })).concat(cm % 1 ? [marca(cm)] : []) : [{ v: 0, cima: '0', baixo: '0', forte: 1 }, ...[...Array(Math.floor(cm))].map((_, i) => ({ v: i + 1, cima: num(i + 1) })), ...a.map(marca)] });
}
function reguaGrupos({ ate, grupo, de, para, n = 0 }) {   // trocar de unidade: grupos de 100 ou de 1 000
  regua2.cursor(null); regua2.mostrar(true);
  const k = ate / grupo;
  regua2.armar({ de: 0, ate, nomes: [de, para], marcas: [...Array(k + 1)].map((_, i) => ({ v: i * grupo, cima: num(i * grupo), baixo: String(i), forte: 1 })) });
  gruposDe({ grupo, n: Math.min(k, n) });
}
const gruposDe = ({ grupo, n }) => regua2.caminhos([...Array(Math.max(0, Math.round(n)))].map((_, i) => ({ de: i * grupo, ate: (i + 1) * grupo - grupo * 0.03, cor: i % 2 ? '#2f6fd6' : '#1d7a45', t: `grupo ${i + 1}` })));
// centímetros de verdade enfileirados na mesa, em tamanho real: 100 deles fazem 1 metro
let fita = null;
function tirarFita() { if (fita) { cena.remove(fita); fita = null; controles.maxDistance = 1.5; limparRotulos(); } }
function porFita(n) {
  if (!fita) {
    fita = new THREE.InstancedMesh(new THREE.BoxGeometry(0.0082, 0.0012, 0.022), new THREE.MeshBasicMaterial(), 100);
    const m = new THREE.Matrix4();
    for (let i = 0; i < 100; i++) { fita.setMatrixAt(i, m.makeTranslation(-0.495 + i * 0.01, 0.001, 0.125)); fita.setColorAt(i, new THREE.Color(Math.floor(i / 10) % 2 ? 0xffffff : 0xffd23f)); }
    fita.frustumCulled = false; cena.add(fita);
    controles.maxDistance = 4; virarPara(true, CELULAR ? new THREE.Vector3(0, 0, 0.75) : new THREE.Vector3(0.24, 0, 0.12), CELULAR ? 3.7 : 1.42, 1.4);
  }
  fita.count = n; limparRotulos();
  if (n) rotulo(n === 100 ? '100 cm = 1 metro' : `${n} cm`, new THREE.Vector3(n === 100 ? 0 : -0.5 + n * 0.01, 0, 0.105), n === 100 ? 'verde' : '');
}
// de perto: a câmera enquadra os dois alfinetes, por menor que seja a distância entre eles
const verDePerto = (dist, k = 0.5) => virarPara(true, pinos[0].position.clone().lerp(pinos[1].position, k).setY(0).add(CENTRO.clone().multiplyScalar(dist / DIST)).add(new THREE.Vector3(0, 0, CELULAR ? 0 : 0.03 * dist / DIST)), dist);
// aposta: o alfinete azul anda pelo mapa, a tantos centímetros da ponte, na direção da capela
function porAposta(cm) { const a = alvo(0), d = alvo(1).sub(a).normalize(); pinos[1].position.copy(a).addScaledVector(d, cm / 100).setY(0); encostarRegua(); }
// quadrado de 1 cm de lado sobre o mapa, para arrastar
let quadros = null;
function porQuadro() {
  quadros = new THREE.Group(); cena.add(quadros);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.01, 0.01).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.75 }));
  m.position.y = 0.0012; quadros.add(m);
  const alca = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 0.03).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ visible: false })); alca.position.y = 0.0012; quadros.add(alca);
  quadros.position.set(-0.03, 0.004, A / 200 + 0.022);
  return { obj: quadros, pega: alca };
}
function quatroQuadros() {   // quatro deles cobrem 1 km²
  for (const [x, z, cor] of [[1, 0, 0xffffff], [0, 1, 0xffffff], [1, 1, 0xffd23f]]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.01, 0.01).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: 0.75 }));
    m.position.set(x * 0.01, 0.0012, z * 0.01); quadros.add(m);
  }
  rotulo('1 km de lado: 1 km²', quadros.position.clone().add(new THREE.Vector3(0.005, 0, -0.005)), 'verde');
}
function tirarQuadros() { if (quadros) { cena.remove(quadros); quadros = null; } }
const botao = (texto) => new Promise((ok) => acao(texto, ok));
$('recolher').onclick = () => {
  document.body.classList.toggle('recolhido');
  $('recolher').textContent = document.body.classList.contains('recolhido') ? 'Abrir ▴' : 'Recolher ▾';
};

// ---------- etapa 1: medir ----------
// os dois lugares vêm marcados: a etapa é medir, não procurar nome miúdo numa cidade desconhecida
const LUGAR = ['Ponte Hercílio Luz', 'Capela do Bom Jesus'];
const COR_PINO = [0xe0433a, 0x2f6fd6];
const marcas = [];
function marcarLugar(k) {
  const m = new THREE.Mesh(new THREE.RingGeometry(0.0042, 0.006, 48).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: COR_PINO[k], transparent: true, opacity: 0.9, depthWrite: false }));
  // contorno branco: o anel vermelho some sobre o vermelho da cidade na folha
  const borda = new THREE.Mesh(new THREE.RingGeometry(0.0034, 0.0068, 48).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95, depthWrite: false }));
  borda.position.y = -0.0002;
  m.renderOrder = 3; borda.renderOrder = 2;   // depois da folha, que também é transparente
  m.add(borda);
  m.position.copy(alvo(k)).setY(0.0012);
  cena.add(m);
  marcas[k] = m;
}
function apagarMarca(k) { if (marcas[k]) { cena.remove(marcas[k]); marcas[k] = null; } }

// ---------- o terreno debaixo da folha ----------
// Mesmo retângulo da folha, com a imagem de satélite e o relevo (dados de escala_terreno.py). A maquete fica na
// escala da folha: 1 cm de maquete = 1 cm de papel. O relevo sobe 3 vezes mais que o real, nas três folhas.
const EXAGERO = 3;
const GX = 256, GY = 192;
const terrenos = [];   // por folha: { malha, alt (Float32Array, metros) }
async function lerRelevo(url) {
  const bmp = await createImageBitmap(await (await fetch(url)).blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
  const c = document.createElement('canvas'); c.width = bmp.width; c.height = bmp.height;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(bmp, 0, 0);
  const px = g.getImageData(0, 0, c.width, c.height).data, alt = new Float32Array(c.width * c.height);
  for (let i = 0; i < alt.length; i++) alt[i] = (px[i * 4] * 256 + px[i * 4 + 1]) / 10;
  return alt;
}
const matTerreno = (tex) => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95, transparent: true, opacity: 0, depthWrite: true });
async function terreno(i) {
  if (terrenos[i]) return terrenos[i];
  const f = dados.folhas[i];
  const [alt, tex] = await Promise.all([lerRelevo(`dados/relevo-${f.id}.png`), carregar(`media/terreno-${f.id}.webp`)]);
  const geo = new THREE.PlaneGeometry(L / 100, A / 100, GX, GY).rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let k = 0; k < pos.count; k++) pos.setY(k, alt[k] * EXAGERO / f.denominador);
  geo.computeVertexNormals();
  // paredes da maquete: descem da borda do relevo até a mesa, em cor de terra
  const borda = [];
  for (let x = 0; x <= GX; x++) borda.push(x);
  for (let y = 1; y <= GY; y++) borda.push(y * (GX + 1) + GX);
  for (let x = GX - 1; x >= 0; x--) borda.push(GY * (GX + 1) + x);
  for (let y = GY - 1; y >= 0; y--) borda.push(y * (GX + 1));
  const pv = [], idx = [];
  borda.forEach((k, n) => {
    pv.push(pos.getX(k), pos.getY(k), pos.getZ(k), pos.getX(k), -0.0004, pos.getZ(k));
    if (n) { const a = (n - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  });
  const gp = new THREE.BufferGeometry();
  gp.setAttribute('position', new THREE.Float32BufferAttribute(pv, 3)); gp.setIndex(idx); gp.computeVertexNormals();
  const malha = new THREE.Mesh(geo, matTerreno(tex));
  const parede = new THREE.Mesh(gp, new THREE.MeshStandardMaterial({ color: 0x6b4a32, roughness: 1, side: THREE.DoubleSide, transparent: true, opacity: 0 }));
  malha.add(parede);
  malha.position.y = 0.0002; malha.scale.y = 0.001; malha.visible = false;
  malha.castShadow = malha.receiveShadow = true;
  grupo.add(malha);
  return (terrenos[i] = { malha, parede, alt, f });
}
// altura da maquete (metros de cena, já com o exagero) num ponto da folha dado em centímetros
function alturaEm(t, [u, v]) {
  const x = THREE.MathUtils.clamp(u / L * GX, 0, GX - 0.001), y = THREE.MathUtils.clamp(v / A * GY, 0, GY - 0.001);
  const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0, W = GX + 1, a = t.alt;
  const h = (a[y0 * W + x0] * (1 - fx) + a[y0 * W + x0 + 1] * fx) * (1 - fy) + (a[(y0 + 1) * W + x0] * (1 - fx) + a[(y0 + 1) * W + x0 + 1] * fx) * fy;
  return h * EXAGERO / t.f.denominador * t.malha.scale.y;
}
const cmDe = (p) => { const l = grupo.worldToLocal(p.clone()); return [(l.x + L / 200) * 100, (l.z + A / 200) * 100]; };
// linha que acompanha o chão entre dois pontos da folha (em cm), um pouco acima dele
function fioNoChao(t, de, ate, raio, cor) {
  const pts = [];
  for (let n = 0; n <= 80; n++) {
    const s = n / 80, cm = [de[0] + (ate[0] - de[0]) * s, de[1] + (ate[1] - de[1]) * s];
    pts.push(mundo(cm).setY(0.0004 + alturaEm(t, cm) + raio * 1.5));
  }
  const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, raio, 6), new THREE.MeshBasicMaterial({ color: cor }));
  cena.add(m); return m;
}
const AJUDA_MESA = {
  celular: '<b>Mover:</b> um dedo. <b>Aproximar e girar:</b> dois dedos. <b>De cima:</b> o botão no alto da tela.',
  pc: '<b>Mover:</b> arraste com o botão esquerdo. <b>Girar:</b> botão direito. <b>Aproximar:</b> roda do mouse. <b>De cima:</b> o botão no alto da tela.',
};
let trocarAjuda = () => {};
let noTerreno = false, guardado = null;
const fios = [];
// no terreno, cada alfinete sobe numa haste da cor dele: um marcador alto, visível de longe
const HASTE = 0.022;
const hastes = pinos.map((p, k) => {
  const h = new THREE.Mesh(new THREE.CylinderGeometry(0.0005, 0.0005, HASTE, 10).translate(0, HASTE / 2, 0),
    new THREE.MeshStandardMaterial({ color: COR_PINO[k], roughness: 0.5 }));
  h.visible = false; h.castShadow = true; cena.add(h); return h;
});
let viagem = 0;   // só o último movimento pedido mexe na câmera
function irParaVista(pos, alvoNovo, dur) {
  const esta = ++viagem;
  const p0 = cam.position.clone(), a0 = controles.target.clone();
  return animar(dur, (s) => { if (esta !== viagem) return; cam.position.lerpVectors(p0, pos, s); controles.target.lerpVectors(a0, alvoNovo, s); });
}
async function verTerreno() {
  if (noTerreno) return;
  noTerreno = true;
  const t = await terreno(iFolha), den = t.f.denominador;
  guardado = {
    cam: cam.position.clone(), alvo: controles.target.clone(), arr: arrastaveis, rot: rotulos.splice(0),
    pinos: pinos.map((p) => p.position.clone()), faixa: faixa.visible, regua: regua.visible, linha: linhaCerta?.visible, cima: porCima, blocos,
  };
  if (blocos) blocos.visible = false;
  marcarVista(false);
  guardado.rot.forEach((r) => { r.el.hidden = true; });
  arrastaveis = []; faixa.visible = false; regua.visible = false; if (linhaCerta) linhaCerta.visible = false;
  $('terreno').textContent = 'Folha'; $('terreno').setAttribute('aria-pressed', 'true');
  tocar('open_002');
  // 1. a foto de satélite aparece por cima da folha
  t.malha.visible = true;
  await animar(0.9, (s) => { t.malha.material.opacity = s; });
  t.malha.material.transparent = false;
  // 2. o relevo sobe, e a câmera desce para olhar de lado
  const cmPinos = [alvo(0), alvo(1)].map(cmDe);
  const meio = mundo([(cmPinos[0][0] + cmPinos[1][0]) / 2, (cmPinos[0][1] + cmPinos[1][1]) / 2]);
  // a maquete inteira, vista do sul e um pouco do leste; ao lado do painel (no celular, acima dele)
  const foco = CELULAR ? new THREE.Vector3(0, 0.004, 0.075) : new THREE.Vector3(0.042, 0.004, 0.008);
  const vista = foco.clone().add(new THREE.Vector3(0.035, 0.135, 0.165).multiplyScalar(CELULAR ? 2.3 : 1));
  cam.near = 0.001; cam.updateProjectionMatrix();
  irParaVista(vista, foco, 2.2);
  await animar(2.2, (s) => {
    t.malha.scale.y = Math.max(0.001, s);
    t.parede.material.opacity = s;
    sol.intensity = 0.25 + 1.55 * s; lampada.intensity = LUZ_LAMPADA * (1 - 0.75 * s); ceu.intensity = LUZ_CEU - 0.1 * s;
    pinos.forEach((p, k) => {
      const chao = alturaEm(t, cmPinos[k]);
      p.position.copy(alvo(k)).setY(chao + HASTE * s);
      hastes[k].position.set(p.position.x, chao, p.position.z); hastes[k].scale.y = Math.max(0.001, s); hastes[k].visible = true;
    });
  });
  // 3. a reta entre os alfinetes, agora sobre o terreno, e o contorno da folha anterior
  const raio = 0.00028;
  fios.push(fioNoChao(t, cmPinos[0], cmPinos[1], raio, 0x2bd46a));
  // na folha 1:50 000 cada alfinete tem nome; nas outras os dois ficam juntos e o "3 km" vai para baixo da reta
  if (iFolha === 0) LUGAR.forEach((n, k) => rotulo(n, pinos[k].position.clone().setY(pinos[k].position.y + 0.005), 'lugar'));
  const mR = pinos[0].position.clone().lerp(pinos[1].position, 0.5).setY(0.004);
  rotulo(iFolha === 0 ? '3 km' : 'ponte e capela: 3 km', iFolha === 0 ? mR : mR.add(new THREE.Vector3(0, -0.002, 0.009)), 'verde');
  if (iFolha > 0) {   // a área da folha mais detalhada, desenhada dentro desta
    const ant = dados.folhas[iFolha - 1], k = ant.denominador / den;
    const p0 = t.f.ponte_cm, a0 = ant.ponte_cm;
    const canto = (u, v) => [p0[0] + (u - a0[0]) * k, p0[1] + (v - a0[1]) * k];
    const c = [canto(0, 0), canto(L, 0), canto(L, A), canto(0, A)];
    for (let n = 0; n < 4; n++) fios.push(fioNoChao(t, c[n], c[(n + 1) % 4], raio * 0.8, 0xffd75a));
    rotulo('folha 1:' + ant.denominador.toLocaleString('pt-BR').replace(/\./g, ' '), mundo(c[0]).setY(0.004), 'amarelo');
  }
  if (t.f.id === '50mil' && !CELULAR) {   // onde fica cada parte de Florianópolis (no celular não cabe junto dos nomes)
    rotulo('Ilha de Santa Catarina', mundo([14.4, 5.6]).setY(0.006), 'regiao');
    rotulo('Continente', mundo([1.6, 5.2]).setY(0.006), 'regiao');
  }
  controles.mouseButtons = { LEFT: THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.PAN };
  controles.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN };
  controles.maxPolarAngle = 1.4; controles.minDistance = 0.02;
  trocarAjuda(AJUDA_GIRAR);
}
async function voltarMesa() {
  if (!noTerreno || !guardado) return;
  const t = terrenos[iFolha];
  limparRotulos(); fios.splice(0).forEach((m) => { cena.remove(m); m.geometry.dispose(); });
  controles.maxPolarAngle = 1.3; controles.minDistance = 0.05;
  controles.mouseButtons = { LEFT: THREE.MOUSE.PAN, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.ROTATE };
  controles.touches = { ONE: THREE.TOUCH.PAN, TWO: THREE.TOUCH.DOLLY_ROTATE };
  trocarAjuda(AJUDA_MESA);
  const pin0 = pinos.map((p) => p.position.clone());
  irParaVista(guardado.cam, guardado.alvo, 1.6);
  await animar(1.6, (s) => {
    t.malha.scale.y = Math.max(0.001, 1 - s); t.parede.material.opacity = 1 - s;
    sol.intensity = 1.8 - 1.55 * s; lampada.intensity = LUZ_LAMPADA * (0.25 + 0.75 * s); ceu.intensity = LUZ_CEU - 0.1 + 0.1 * s;
    pinos.forEach((p, k) => p.position.lerpVectors(pin0[k], guardado.pinos[k], s));
    hastes.forEach((h, k) => { h.scale.y = Math.max(0.001, 1 - s); h.position.y = pin0[k].y - HASTE; });
  });
  hastes.forEach((h) => { h.visible = false; });
  t.malha.material.transparent = true;
  await animar(0.6, (s) => { t.malha.material.opacity = 1 - s; });
  t.malha.visible = false;
  cam.near = 0.005; cam.updateProjectionMatrix();
  arrastaveis = guardado.arr; faixa.visible = guardado.faixa; regua.visible = guardado.regua;
  if (linhaCerta) linhaCerta.visible = guardado.linha;
  guardado.rot.forEach((r) => { r.el.hidden = false; rotulos.push(r); });
  if (guardado.blocos && guardado.blocos === blocos) blocos.visible = true;
  marcarVista(guardado.cima);
  guardado = null; noTerreno = false;
  $('terreno').textContent = 'Terreno'; $('terreno').setAttribute('aria-pressed', 'false');
}
let virando = false;   // um toque de cada vez: a maquete leva alguns segundos para subir ou descer
$('terreno').onclick = async () => { if (virando) return; virando = true; await (noTerreno ? voltarMesa() : verTerreno()); virando = false; };
palco.aoQuadro.push(() => {   // as marcas pulsam devagar, para o olho achar
  const s = 1 + 0.18 * Math.sin(performance.now() / 260);
  for (const m of marcas) if (m) m.scale.set(s, 1, s);
});
// nomes dos lugares: a ponte em cima e a capela embaixo, longe da linha entre as duas
function nomearLugares() {
  rotulo(LUGAR[0], alvo(0), 'lugar acima'); rotulo(LUGAR[1], alvo(1), 'lugar abaixo');
}
function etapaMedir() {
  passo(1, 'Medir no mapa', 'Leve o alfinete vermelho até a marca vermelha: é a Ponte Hercílio Luz, em Florianópolis.');
  LUGAR.forEach((nome, k) => marcarLugar(k));
  nomearLugares();
  const dicas = ['Solte o alfinete bem dentro da marca vermelha.', 'Solte o alfinete bem dentro da marca azul.'];
  const fim = async () => {
    arrastaveis = [];
    instrucao('Agora vamos medir a distância entre os dois alfinetes no mapa.');
    await botao('Encostar a régua');
    limparRotulos();
    await virarPara(true, PERTO, DIST * 0.62);
    encostarRegua(); tocar('open_002');
    instrucao('Cada bloco colorido tem 1 centímetro (1 cm).');
    await porBlocos(6, (k) => String(k + 1));
    await perguntar([
      { t: 'Quantos centímetros há entre os alfinetes?', opcoes: [
        { t: '6 cm', certa: true, explica: 'Isso. No mapa, da ponte até a capela são 6 cm.' },
        { t: '7 cm', erro: 'leitura-regua', explica: 'Conte os blocos coloridos de novo, do 1 até o último.' },
        { t: '30 cm', erro: 'leitura-regua', explica: '30 cm é a régua inteira. Conte só os blocos entre os alfinetes.' }] },
      { t: 'O que os 6 cm mostram?', segue: 'Próxima etapa ›', opcoes: [
        { t: 'A distância no papel, que representa outra maior no terreno', certa: true, explica: 'Isso. O mapa é o lugar encolhido. A escala diz quanto ele encolheu.' },
        { t: 'A distância no terreno, em linha reta', erro: 'mapa-tamanho-real', explica: 'No terreno são quilômetros. A escala faz essa passagem.' },
        { t: 'O caminho a pé, com as curvas das ruas', erro: 'regua-caminho', explica: 'A régua mede em linha reta.' }] },
    ]);
    etapaGrafica();
  };
  const pino = (k) => ({
    obj: pinos[k], pega: pega[k],
    solto: () => {
      const d = pinos[k].position.distanceTo(alvo(k)) * 100;
      if (d < 0.6) {
        const fim0 = pinos[k].position.clone(), destino = alvo(k).setY(0);
        animar(0.15, (s) => pinos[k].position.lerpVectors(fim0, destino, s));
        fixo[k] = true; tocar('confirmation_002'); retorno(''); apagarMarca(k);
        if (k === 0) {
          instrucao('Agora leve o alfinete azul até a marca azul: é a Capela do Bom Jesus.');
          arrastaveis = [pino(1)];
        } else fim();
      } else retorno(dicas[k], 'aviso');
    },
  });
  arrastaveis = [pino(0)];
}

// ---------- etapa 2: escala gráfica ----------
function encaixarFaixa() {
  const [i, j] = ordemPinos();
  const a = grupo.worldToLocal(pinos[i].position.clone()), b = grupo.worldToLocal(pinos[j].position.clone());
  const alfa = Math.atan2(b.z - a.z, b.x - a.x), s = THREE.MathUtils.degToRad(F().escala.inclinacao);
  const de = faixa.position.clone(), r0 = faixa.rotation.y, r1 = s - alfa;
  return animar(0.35, (t) => {
    faixa.position.lerpVectors(de, new THREE.Vector3(a.x, 0.0006, a.z), t);
    faixa.rotation.y = r0 + (r1 - r0) * t;
  });
}
const trechosKm = (pausa) => porBlocos(3, (k) => `${k + 1} km`, pausa);   // a barra de 3 km, um bloco por quilômetro
function etapaGrafica() {
  passo(2, 'A barra do mapa', 'Todo mapa bem feito traz uma barra que mostra as distâncias: a escala gráfica. Arraste a barra até a linha verde.');
  regua.visible = false; apagarBlocos(); limparRotulos();
  desenharLinha();
  virarPara(true);
  faixa.visible = true;
  arrastaveis = [{
    obj: faixa, pega: faixaMalha,
    solto: async () => {
      const zero = grupo.localToWorld(faixa.position.clone());
      const meio = pinos[0].position.clone().add(pinos[1].position).multiplyScalar(0.5);
      const perto = pinos.some((p) => zero.distanceTo(p.position) < 0.035);
      if (!perto && zero.distanceTo(meio) > 0.045) { retorno('Chegue mais perto da linha verde.', 'aviso'); return; }
      arrastaveis = []; retorno('');
      await encaixarFaixa();
      apagarMarcas();
      tocar('confirmation_002');
      await virarPara(true, PERTO, DIST * 0.62);
      instrucao('Cada pedaço da barra vale 1 quilômetro (1 km) no lugar de verdade.');
      await trechosKm(0.6);
      await perguntar([{ t: 'Qual é a distância de verdade da ponte até a capela?', segue: 'Ver o lugar ›', opcoes: [
        { t: '3 km', certa: true, explica: 'Isso: 3 pedaços de 1 km. A pé, 3 km levam uns 45 minutos.' },
        { t: '1 km', erro: 'um-trecho', explica: '1 km é só um pedaço da barra. Conte quantos há entre os alfinetes.' },
        { t: '6 km', erro: 'cm-por-km', explica: '6 eram os centímetros da régua. Agora conte os pedaços de 1 km.' }] }]);
      apagarBlocos();
      instrucao('Este é o lugar de verdade, numa foto de satélite. Gire a vista para olhar.');
      await verTerreno();
      $('terreno').hidden = false;
      await perguntar([{ t: '6 cm no mapa, 3 km no lugar de verdade', nota: 'A linha verde é a mesma. O relevo está 3 vezes mais alto que o real, para aparecer melhor.', segue: 'Voltar ao mapa ›' }]);
      await voltarMesa();
      etapaNumerica();
    },
  }];
}

// ---------- etapa 3: escala numérica ----------
// Ninguém precisa lembrar de conversão: cada cartão troca uma medida só e diz como se troca.
const corta = (inteiro, zeros, de, resultado, para) => `<span class="troca"><b>${inteiro}<s>${zeros}</s> ${de}</b><i>→</i><b>${resultado} ${para}</b></span>`;
const LV = EM ? 'no terreno' : 'no lugar de verdade';
const N = { fmt: num, ler: lerNum, formato: 'Escreva só o número.' };
const un = (u) => ({ ...N, fmt: (v) => `${num(v)} ${u}` });
async function etapaNumerica() {
  passo(3, 'Os números do mapa', 'O mapa diz 1:50 000. Descubra quanto vale cada centímetro dele.');
  limparRotulos();
  $('terreno').hidden = true;
  faixa.visible = false;
  const mesaDeMedir = () => { tirarFita(); encostarRegua(); return virarPara(true, PERTO, DIST * 0.62); };
  mesaDeMedir();
  porBlocos(6, (k) => String(k + 1), 0);
  const papel = (km) => km * 100000 / 50000 / 100;   // raio no papel, em metros
  const verCirculo = (km) => {
    apagarMarcas(); desenharCirculo(papel(km));
    return km > 3 ? virarPara(true, CENTRO.clone().multiplyScalar(2), CELULAR ? 1.4 : 1.05) : virarPara(true, PERTO, DIST * 0.62);
  };
  const chegou = () => { apagarMarcas(); return virarPara(true, PERTO, DIST * 0.62); };
  const marcaRegua = (cm) => () => { regua2.marcar({ v: cm, cima: num(cm), baixo: num(cm * 500), forte: 1 }); regua2.caminhos([{ de: 0, ate: cm, cor: '#1d7a45', t: `${cm} vezes 500 m` }]); };
  await perguntar([
    EM ? { t: '1:50 000 quer dizer:', opcoes: [
      { t: '1 cm no mapa vale 50 000 cm no terreno', certa: true, explica: 'Isso. Os dois números estão sempre na mesma unidade.' },
      { t: '1 cm no mapa vale 50 000 m no terreno', erro: 'unidade-escala', explica: 'A unidade é a mesma dos dois lados: centímetro com centímetro.' },
      { t: '50 000 cm no mapa valem 1 cm no terreno', erro: 'escala-invertida', explica: 'Está invertido: o terreno é o maior.' }] }
      : { t: '1:50 000 quer dizer:', nota: '1 cm no mapa vale 50 000 cm no lugar de verdade. O mapa encolheu tudo 50 mil vezes. Mas 50 000 cm é muito ou pouco? Vamos descobrir.' },
    conta({ t: 'Junte 100 centímetros na mesa.', nota: 'Cada quadradinho tem 1 cm, em tamanho real. Uma cor muda a cada 10.', acao: true, aoEntrar: () => { regua.visible = false; apagarBlocos(); porFita(10); },
      passos: [{ p: 'Quantos centímetros na fila?', ...un('cm'), min: 10, max: 100, passo: 10, certo: 100, aoMudar: (v) => porFita(Math.min(100, Math.max(0, Math.round(v)))), dica: 'Ainda não são 100. Continue juntando.', ok: 'Cem centímetros viraram 1 metro.' }],
      feito: 'Trocar de unidade é formar grupos. A distância é a mesma, contada em pedaços maiores.' }),
    conta({ t: 'Agora são 500 cm. Forme grupos de 100.', acao: true, aoEntrar: () => { mesaDeMedir(); porBlocos(6, (k) => String(k + 1), 0); reguaGrupos({ ate: 500, grupo: 100, de: 'Centímetros', para: 'Metros' }); },
      passos: [{ p: 'Quantos grupos de 100 cabem em 500?', conta: '500 ÷ 100 =', ...N, min: 0, max: 10, passo: 1, certo: 5, aoMudar: (v) => gruposDe({ grupo: 100, n: Math.min(5, v) }),
        erros: [{ v: 50, erro: 'zero-a-menos', t: '50 grupos de 100 são 5 000 cm. Olhe a régua: os 500 cm acabam bem antes.' }], dica: 'Conte os grupos na régua. O último termina em 500.', ok: '5 grupos de 100 cm são 5 metros.' }] }),
    { t: 'Por que dá para cortar zeros', nota: 'Dividir por 100 tira dois zeros do fim do número. Por isso 500 cm viram 5 m. O corte é a divisão feita depressa.', visual: corta('5', '00', 'cm', '5', 'm'), segue: 'Agora eu ›' },
    conta({ t: '50 000 cm são quantos metros?', nota: 'É a mesma conta, com um número maior: grupos de 100.', passos: [{ p: 'Divida por 100.', conta: '50 000 ÷ 100 =', ...un('m'), min: 50, max: 5000, passo: 50, certo: 500,
      erros: [{ v: 5000, erro: 'zero-a-mais', t: 'Você cortou um zero só. Isso é dividir por 10. Um metro tem 100 cm: corte dois.' }, { v: 50, erro: 'zero-a-menos', t: 'Você cortou três zeros. Isso é dividir por 1 000. Um metro tem 100 cm: corte dois.' }],
      dica: 'Corte dois zeros de 50 000.', ok: EM ? 'Cada centímetro do mapa vale 500 m no terreno.' : 'Cada centímetro do mapa vale 500 m. É como andar 5 quadras.' }],
      ajuda: [{ t: 'Um metro tem 100 cm. A pergunta é quantos grupos de 100 cabem em 50 000.' }, { t: 'Com 500 cm deu 5 m: saíram dois zeros.' }, { t: 'Risque os dois últimos zeros de 50 000.' }] }),
    conta({ t: 'Monte a régua deste mapa: 1 cm, 500 m.', nota: 'Em cima, os centímetros do mapa. Embaixo, a distância ' + LV + '.', acao: true,
      aoEntrar: () => { reguaMapa({ cm: 6, vale: 500, un: 'm', cheia: false, a: [1] }); return porBlocos(6, () => '500 m', 0.2); },
      passos: [
        { p: 'Quanto valem 2 cm?', conta: '2 × 500 =', ...un('m'), min: 500, max: 4000, passo: 500, certo: 1000, ao: marcaRegua(2), dica: 'São 2 blocos de 500 m. Some um de cada vez.', ok: 'Dobrou em cima, dobrou embaixo.' },
        { p: 'E 4 cm?', conta: '4 × 500 =', ...un('m'), min: 500, max: 4000, passo: 500, certo: 2000, ao: marcaRegua(4), erros: [{ v: 1500, erro: 'um-bloco-a-menos', t: 'Isso são 3 blocos. Conte 4.' }], dica: '2 cm valem 1 000 m. Com 4 cm, é o dobro.', ok: 'Dobrou de novo.' },
        { p: 'E os 6 cm entre a ponte e a capela?', conta: '6 × 500 =', ...un('m'), min: 500, max: 4000, passo: 500, certo: 3000, ao: marcaRegua(6),
          erros: [{ v: 2500, erro: 'um-bloco-a-menos', t: 'Isso são 5 blocos. No mapa há 6.' }, { v: 300, erro: 'zero-a-menos', t: 'Faltou um zero. 6 × 5 = 30, e os dois zeros do 500 voltam para o fim.' }], dica: 'Conte os blocos do mapa: são 6, de 500 m cada.', ok: 'Os 6 cm valem 3 000 m.' }],
      feito: 'As duas medidas crescem juntas. É assim que a escala funciona.' }),
    conta({ t: '3 000 m são quantos quilômetros?', nota: '1 quilômetro tem 1 000 metros' + (EM ? '.' : ', umas 10 quadras.'), aoEntrar: () => reguaGrupos({ ate: 3000, grupo: 1000, de: 'Metros', para: 'Quilômetros', n: 0 }),
      passos: [{ p: 'Forme grupos de 1 000.', conta: '3 000 ÷ 1 000 =', ...un('km'), min: 0, max: 30, passo: 1, certo: 3, aoMudar: (v) => gruposDe({ grupo: 1000, n: Math.min(3, v) }), ao: chegou,
        erros: [{ v: 30, erro: 'zero-a-mais', t: 'O círculo vermelho mostra 30 km: ele sai do mapa. Você cortou dois zeros. Mil tem três.', ao: () => verCirculo(30) }, { v: 0.3, erro: 'zero-a-menos', t: 'Você cortou zeros demais: 0,3 km são 300 m.' }],
        dica: 'Conte os grupos de 1 000 na régua.', ok: 'A barra do mapa tinha dado o mesmo: 3 km.' },
      ...(EM ? [{ p: 'E 1 cm, que vale 500 m? Quantos quilômetros são?', conta: '500 ÷ 1 000 =', ...un('km'), min: 0, max: 5, passo: 0.05, certo: 0.5, aoEntrar: () => gruposDe({ grupo: 1000, n: 0 }),
        erros: [{ v: 5, erro: 'zero-a-mais', t: '5 km são 5 000 m. Aqui são 500 m, menos de 1 km.' }, { v: 0.05, erro: 'zero-a-menos', t: '0,05 km são 50 m. Pense: 500 m é metade de 1 000 m.' }], dica: '500 m não chegam a formar um grupo de 1 000. São metade dele.', ok: 'Meio quilômetro. Confira: 6 × 0,5 = 3 km.' }] : [])],
      ajuda: [{ t: 'Cada grupo de 1 000 m é 1 km.' }, { t: 'Na régua, 3 000 fica no fim de três grupos.' }, { t: 'Dividir por 1 000 tira três zeros.' }] }),
    EM ? { t: 'Por que se cortam cinco zeros de centímetro para quilômetro?', nota: 'É o atalho da prova: 50 000 cm = 0,5 km e 300 000 cm = 3 km.', segue: 'Próxima etapa ›', opcoes: [
      { t: 'Porque 1 km tem 100 000 cm: 100 vezes 1 000', certa: true, explica: 'Isso. Dividir por 100 000 tira cinco zeros. Quando faltam zeros, a vírgula anda cinco casas.' },
      { t: 'Porque 50 000 tem cinco algarismos', erro: 'conta-algarismos', explica: 'Não. Você corta cinco zeros em qualquer número, porque a divisão é sempre por 100 000.' },
      { t: 'Porque são 100 cm e 1 000 m, e 100 + 1 000 dá cinco zeros', erro: 'soma-grupos', explica: 'Não. Os grupos se multiplicam: 100 × 1 000 = 100 000.' }] }
      : { t: 'O caminho inteiro', nota: '50 000 cm são 500 m. Cada centímetro do mapa vale 500 m. Seis centímetros valem 3 000 m, que são 3 km.', visual: corta('3', ' 000', 'm', '3', 'km'), segue: 'Próxima etapa ›' },
  ]);
  etapaAfastar();
}

// ---------- etapa 4: afastar ----------
async function trocarFolha(i, aposta = false) {   // aposta: o alfinete azul fica onde estava, sem mostrar o lugar certo
  if (noTerreno) await voltarMesa();
  apagarBlocos(); apagarMarcas(); regua.visible = false;
  matFolha.opacity = 1;
  await animar(0.25, (s) => { matFolha.opacity = 1 - s * 0.85; });
  iFolha = i; matFolha.map = texFolha[i]; matFolha.needsUpdate = true;
  montarFaixa(i);
  const de = pinos.map((p) => p.position.clone());
  const para = [alvo(0).setY(0), alvo(1).setY(0)];
  if (aposta) para[1].copy(para[0]).addScaledVector(alvo(1).sub(alvo(0)).normalize(), 0.06).setY(0);
  await animar(0.45, (s) => {
    matFolha.opacity = 0.15 + 0.85 * s;
    pinos.forEach((p, k) => p.position.lerpVectors(de[k], para[k], s));
  });
  if (aposta) porAposta(6);
  $('selo').textContent = 'Mapa 1:' + F().denominador.toLocaleString('pt-BR').replace(/\./g, ' ');
}
async function etapaAfastar() {
  passo(4, 'Outras escalas', 'Este mapa é 1:50 000. Primeiro, uma conta para lembrar. Depois, outro mapa.');
  virarPara(true, PERTO, DIST * 0.62);
  apagarMarcas(); apagarBlocos(); encostarRegua();
  await perguntar([conta({ t: 'No mapa de 1:50 000, quanto valem 4 cm?', aoEntrar: () => { regua2.mostrar(false); return porBlocos(6, (k) => String(k + 1), 0); }, passos: [
    { p: 'Cada centímetro vale 500 m. Quantos metros?', conta: '4 × 500 =', ...un('m'), min: 0, max: 4000, passo: 100, certo: 2000, erros: [{ v: 200, erro: 'zero-a-menos', t: 'Faltou um zero. 4 × 5 = 20, e os dois zeros do 500 voltam para o fim.' }, { v: 3000, erro: 'repetiu-medida', t: '3 000 m são os 6 cm da ponte até a capela. Aqui são 4 cm.' }], dica: 'São 4 blocos de 500 m.' },
    { p: 'E em quilômetros?', conta: '2 000 ÷ 1 000 =', ...un('km'), min: 0, max: 20, passo: 0.5, certo: 2, erros: [{ v: 20, erro: 'zero-a-mais', t: '20 km são 20 000 m. Corte três zeros de 2 000.' }, { v: 0.2, erro: 'zero-a-menos', t: '0,2 km são 200 m. Corte só três zeros de 2 000.' }], dica: 'Cada 1 000 m são 1 km.', ok: 'Faz sentido: é menos que os 3 km dos 6 cm.' }],
    ajuda: [{ t: 'Olhe os blocos do mapa e conte só 4.' }, { t: 'A régua de baixo mostra o valor de cada centímetro.', ao: () => reguaMapa({ cm: 6, vale: 500, un: 'm' }) }, { t: 'Dois blocos dão 1 000 m. Quatro são o dobro.' }], segue: 'Outro mapa ›' })]); $('opcoes').replaceChildren();
  regua2.mostrar(false); instrucao('Agora vamos trocar por outro mapa, do mesmo tamanho de papel.');
  virarPara(true);
  await botao('Trocar para 1:250 000');
  await trocarFolha(1, true);
  instrucao('Mapa 1:250 000. A ponte continua marcada. A capela ainda não.');
  let palpite = 6;
  const pinoNaCapela = async () => {
    const de = pinos[1].position.clone(), para = alvo(1).setY(0);
    rotulo(`Sua aposta: ${num(palpite)} cm`, de.clone(), 'abaixo');
    await verDePerto(0.2);
    await animar(0.9, (t) => pinos[1].position.lerpVectors(de, para, t)); encostarRegua(); desenharLinha(); rotulo('1,2 cm', alvo(1), 'verde acima');
  };
  const cursorNaRegua = () => { reguaMapa({ cm: 4, vale: 2.5, un: 'km' }); regua2.cursor({ v: 0, passo: 0.1, t: (v) => `${num(v)} cm`, aoMudar: (v) => { const b = [...document.querySelectorAll('.conta input[type=range]')].at(-1); if (b) { b.value = v; b.oninput(); } } }); };
  const errosDoMapa = [{ v: 7.5, erro: 'multiplicou-escala', t: '7,5 veio de 3 × 2,5. Se 1 cm já vale 2,5 km, 7,5 cm seriam quase 19 km.' }, { v: 6, erro: 'repetiu-medida', t: '6 cm era a medida no outro mapa. Aqui cada centímetro vale mais, então cabem menos.' }];
  await perguntar([
    conta({ t: 'Quanto vale 1 cm neste mapa?', acao: true, passos: [
      { p: '250 000 cm são quantos metros?', conta: '250 000 ÷ 100 =', ...un('m'), min: 500, max: 25000, passo: 500, certo: 2500, erros: [{ v: 25000, erro: 'zero-a-mais', t: 'Você cortou um zero só. Um metro tem 100 cm: corte dois.' }, { v: 250, erro: 'zero-a-menos', t: 'Você cortou três zeros. Um metro tem 100 cm: corte dois.' }], dica: 'Corte dois zeros de 250 000.' },
      { p: 'E em quilômetros?', conta: '2 500 ÷ 1 000 =', ...un('km'), min: 0, max: 25, passo: 0.5, certo: 2.5, erros: [{ v: 25, erro: 'zero-a-mais', t: '25 km são 25 000 m. Aqui são 2 500.' }, { v: 0.25, erro: 'zero-a-menos', t: '0,25 km são 250 m. Aqui são 2 500.' }], dica: '2 000 m são 2 km. Sobram 500 m, que são meio quilômetro.', ok: '2 quilômetros e meio em cada centímetro.' }],
      ajuda: [{ t: '1:250 000 quer dizer: 1 cm no mapa vale 250 000 cm ' + LV + '.' }, { t: 'Para metros, divida por 100.' }, { t: '2 500 m são 2 grupos de 1 000 e mais meio grupo.' }] }),
    conta({ t: 'A ponte e a capela ficam a 3 km. Quantos centímetros haverá entre elas aqui?', nota: 'Antes da conta, aposte. O alfinete azul anda pelo mapa.', acao: true, aoEntrar: () => { verDePerto(0.3); porAposta(6); },
      passos: [{ p: 'Sua aposta', livre: true, ...un('cm'), min: 0.5, max: 8, passo: 0.5, v0: 6, certo: 1, aoMudar: (v) => { palpite = Math.min(8, Math.max(0.1, v)); porAposta(palpite); }, ok: 'Aposta marcada. Agora confira com a conta.' }] }),
    EM ? conta({ t: '3 km neste mapa são quantos centímetros?', nota: 'Cada centímetro vale 2,5 km. Quantos pedaços de 2,5 km cabem em 3 km?', aoEntrar: () => reguaMapa({ cm: 4, vale: 2.5, un: 'km' }),
      passos: [{ p: 'Divida.', conta: '3 ÷ 2,5 =', ...un('cm'), min: 0, max: 8, passo: 0.1, certo: 1.2, erros: errosDoMapa, dica: '1 cm vale 2,5 km e 2 cm valem 5 km. Os 3 km ficam entre 1 e 2 cm.', ao: pinoNaCapela, ok: 'A régua confirma: 1,2 cm.' }],
      ajuda: [{ t: 'Na régua, procure os 3 km na linha de baixo. Eles ficam logo depois de 2,5.' }, { t: '1 cm cobre 2,5 km. Falta meio quilômetro.' }, { t: 'Meio quilômetro é um quinto de 2,5 km. Um quinto de 1 cm é 0,2 cm. Some com 1 cm.' }],
      feito: 'Do terreno para o mapa, divida: a pergunta é quantos pedaços cabem.' })
      : conta({ t: 'Ache os 3 km na régua.', nota: '1 cm vale 2,5 km. 2 cm valem 5 km. Os 3 km ficam em algum lugar da linha de baixo.', aoEntrar: cursorNaRegua,
        passos: [{ p: 'Arraste a marca vermelha até os 3 km. Quantos centímetros são?', ...un('cm'), min: 0, max: 4, passo: 0.1, certo: 1.2, aceita: (v) => Math.abs(v - 1.2) < 0.151, aoMudar: (v) => regua2.por(Math.min(4, Math.max(0, v))),
          erros: [{ v: 3, erro: 'cm-por-km', t: 'Você achou o 3 dos centímetros, na linha de cima. Procure os 3 km na linha de baixo.' }, ...errosDoMapa], dica: 'Os 3 km ficam depois de 2,5 e antes de 5, bem mais perto de 2,5.', ao: () => { regua2.cursor(null); regua2.marcar({ v: 1.2, cima: '1,2', baixo: '3', forte: 2, cor: '#c4201a' }); return pinoNaCapela(); }, ok: 'A régua confirma: 1,2 cm, um pouco mais que 1 cm.' }],
        ajuda: [{ t: 'Olhe só a linha de baixo: 0, depois 2,5, depois 5.' }, { t: '3 vem logo depois de 2,5.' }, { t: 'Em cima do 2,5 está 1 cm. A resposta é um pouco mais que 1 cm.' }],
        feito: 'Os mesmos 3 km ocupam menos papel, porque cada centímetro vale mais.' }),
  ]);
  regua2.mostrar(false); regua.visible = false; limparRotulos(); virarPara(true); $('terreno').hidden = false;
  instrucao('Os alfinetes estão na ponte e na capela, como no primeiro mapa.');
  await perguntar([{ t: 'O que mudou no mapa?', segue: 'Mais um mapa ›', opcoes: [
    { t: 'Cabe mais lugar, com menos detalhe', certa: true, explica: 'Isso. Apareceram as cidades vizinhas, e as ruas sumiram.' },
    { t: 'Cabe mais lugar, com mais detalhe', erro: 'mais-detalhe', explica: 'Procure as ruas: elas sumiram.' },
    { t: 'Cabe o mesmo lugar, desenhado menor', erro: 'mesmo-lugar', explica: 'Olhe as bordas: apareceram as cidades vizinhas.' }] }]);
  await trocarFolha(2);
  desenharLinha();
  instrucao('Mapa 1:1 000 000 (um milhão). Florianópolis virou uma mancha. O botão "Terreno" mostra o quanto coube.');
  await perguntar([
    ...(EM ? [conta({ t: 'E neste mapa? A ponte e a capela continuam a 3 km.', nota: 'A escala é 1:1 000 000. Faça os dois passos sozinho.', passos: [
      { p: '1 cm vale quantos quilômetros?', conta: '1 000 000 ÷ 100 000 =', ...un('km'), min: 0, max: 100, passo: 1, certo: 10, erros: [{ v: 100, erro: 'zero-a-mais', t: 'Você cortou quatro zeros. De centímetro para quilômetro são cinco.' }, { v: 1, erro: 'zero-a-menos', t: 'Você cortou seis zeros. De centímetro para quilômetro são cinco.' }], dica: 'Corte cinco zeros de 1 000 000.' },
      { p: 'Quantos centímetros há entre elas?', conta: '3 ÷ 10 =', ...un('cm'), min: 0, max: 5, passo: 0.1, certo: 0.3, erros: [{ v: 30, erro: 'multiplicou-escala', t: '30 veio de 3 × 10. Isso é mais largo que a folha inteira. Quantos pedaços de 10 km cabem em 3 km?' }, { v: 3.3, erro: 'dividiu-ao-contrario', t: 'Você dividiu 10 por 3. São os 3 km que se repartem em pedaços de 10 km.' }, { v: 3, erro: 'cm-por-km', t: '3 cm valeriam 30 km. Aqui são 3 km, menos que um centímetro.' }],
        dica: '1 cm já vale 10 km. Os 3 km ocupam menos de 1 cm.', ao: async () => { if (noTerreno) await voltarMesa(); await verDePerto(0.12); encostarRegua(); }, ok: '0,3 cm são 3 milímetros. Por isso os alfinetes quase se encostam.' }],
      ajuda: [{ t: '1 cm vale 1 000 000 cm. Passe para quilômetros.' }, { t: 'Na régua, 1 cm fica em cima de 10 km. Os 3 km ficam antes dele.', ao: () => reguaMapa({ cm: 2, vale: 10, un: 'km' }) }, { t: '3 dividido por 10: a vírgula anda uma casa. Fica 0,3.' }] })] : []),
    { t: 'Em qual mapa dá para ver as ruas?', fixa: true, aoEntrar: () => { regua2.mostrar(false); regua.visible = false; if (!noTerreno) virarPara(true); }, opcoes: [
      { t: '1:50 000', certa: true, explica: 'Isso. Ele mostra um lugar pequeno, com muito detalhe.' },
      { t: '1:250 000', erro: 'detalhe', explica: 'Nele as ruas já tinham sumido.' },
      { t: '1:1 000 000', erro: 'detalhe', explica: 'Olhe a mesa: neste mapa a cidade inteira é uma mancha.' }] },
    { t: 'Pense numa pizza', nota: 'Dividida em 4, cada pedaço é grande. Dividida em 100, cada pedaço é um farelo. Com a escala é igual: quanto maior o número depois dos dois-pontos, menor o desenho.' },
    { t: 'Qual escala é maior, a que deixa o desenho maior?', fixa: true, segue: 'Próxima etapa ›', opcoes: [
      { t: '1:50 000', certa: true, explica: 'Isso. O lugar foi dividido por um número menor, e o desenho ficou maior.' + (EM ? ' Escala grande: área pequena, muito detalhe. Na escala pequena o desenho é simplificado: é a generalização cartográfica.' : '') },
      { t: '1:250 000', erro: 'numero-maior', explica: 'O número maior divide mais, e o desenho fica menor.' },
      { t: '1:1 000 000', erro: 'numero-maior', explica: 'O número é o maior, mas ele divide. É a pizza cortada em um milhão de pedaços.' }] },
  ]);
  await trocarFolha(0);
  etapaAmpliar();
}

// ---------- etapa 5: ampliar a folha ----------
async function etapaAmpliar() {
  $('terreno').hidden = true; limparRotulos();
  passo(5, 'Ampliar o mapa', 'Vamos copiar este mapa com zoom de 200%. Tudo o que está no papel dobra de tamanho.');
  regua.visible = false;
  faixa.visible = true;
  virarPara(true);
  encaixarFaixa();
  await botao('Ampliar o mapa');
  tocar('open_002');
  virarPara(true, CENTRO.clone().multiplyScalar(1.7), CELULAR ? 0.95 : 0.6, 1.0);
  const b0 = bussola.position.clone(), b1 = b0.clone().add(new THREE.Vector3(-0.03, 0, -0.1));
  await animar(1.0, (s) => {
    bussola.position.lerpVectors(b0, b1, s);   // a cópia cresce e a bússola sai de cima dela
    grupo.scale.setScalar(1 + s);
    pinos.forEach((p, k) => p.position.copy(alvo(k).setY(0)));
  });
  instrucao('Mapa ampliado: o dobro do tamanho.');
  const medir = () => { faixa.visible = false; encostarRegua(); return porBlocos(12, (k) => String(k + 1), 0.12); };
  const barra = () => { regua.visible = false; faixa.visible = true; return trechosKm(0.3); };
  const reguaCopia = (cheia) => reguaMapa({ cm: 12, vale: 250, un: 'm', cheia, a: [12] });
  const paraEscala = async (k) => {
    const k0 = grupo.scale.x, c0 = controles.target.clone(); apagarBlocos(); regua.visible = false; faixa.visible = false; tocar('open_002');
    pilha.forEach((p) => { p.visible = k >= 1; });
    virarPara(true, k < 1 ? CENTRO.clone().multiplyScalar(0.62) : c0.copy(CENTRO), k < 1 ? DIST * 0.62 : DIST);
    await animar(1.0, (t) => { grupo.scale.setScalar(k0 + (k - k0) * t); pinos.forEach((p, i) => p.position.copy(alvo(i).setY(0))); });
  };
  const reduzir = async () => { regua2.mostrar(false); instrucao('Cópia reduzida: metade do tamanho do mapa original.'); await paraEscala(0.5); encostarRegua(); return porBlocos(3, (n) => String(n + 1), 0.2); };
  const original = async () => { instrucao('Mapa original, 1:50 000.'); await paraEscala(1); };
  const largarQuadro = () => new Promise((ok) => {
    const q = porQuadro();
    arrastaveis = [{ ...q, solto: async () => {
      const p = q.obj.position;
      if (Math.abs(p.x) > L / 200 - 0.004 || Math.abs(p.z) > A / 200 - 0.004) { retorno('Solte o quadrado em cima do mapa.', 'aviso'); return; }
      arrastaveis = []; p.setY(0.0004); retorno(''); ok();
      virarPara(true, p.clone().setY(0).add(CENTRO.clone().multiplyScalar(0.4)), DIST * 0.4);
    } }];
  });
  await perguntar([
    { t: 'A régua marca 12 cm na cópia. O que isso quer dizer?', aoEntrar: medir, opcoes: [
      { t: 'O desenho dobrou, e a distância real continua 3 km', certa: true, explica: 'Isso. Mudou o papel; o lugar, não.' },
      { t: 'A distância real dobrou para 6 km', erro: 'distancia-mudou', explica: 'Só o papel aumentou. A ponte e a capela não saíram do lugar.' },
      { t: 'A distância real caiu pela metade', erro: 'distancia-metade', explica: 'A ponte e a capela não saíram do lugar. Só o papel aumentou.' }] },
    { t: 'A barra ainda dá a distância certa na cópia?', aoEntrar: barra, opcoes: [
      { t: 'Sim, porque cresceu junto com o mapa', certa: true, explica: 'Isso. A barra é parte do desenho, então cresce com ele.' },
      { t: 'Sim, porque a escala não muda numa cópia', erro: 'escala-fixa', explica: 'A escala mudou. A barra acompanhou o desenho.' },
      { t: 'Não, porque cada pedaço agora vale 2 km', erro: 'grafica-na-copia', explica: 'Entre os alfinetes ainda há 3 pedaços, e a distância é 3 km.' }] },
    ...(EM ? [
      { t: 'O número 1:50 000 serve para a cópia?', opcoes: [
        { t: 'Não, porque daria 6 km, o dobro da distância real', certa: true, explica: 'Isso. 12 cm × 0,5 km = 6 km, e a distância real é 3 km.' },
        { t: 'Não, porque daria 1,5 km, a metade da distância real', erro: 'conta-copia', explica: 'Faça a conta: 12 cm × 0,5 km.' },
        { t: 'Sim, porque a escala de um mapa não muda', erro: 'numerica-na-copia', explica: 'Ela muda quando o desenho muda de tamanho.' }] },
    ] : [
      { t: 'Pelo número 1:50 000, os 12 cm dariam 6 km. Por que não dá certo?', nota: 'A distância real é 3 km.', opcoes: [
        { t: 'Porque esse número só vale no tamanho original', certa: true, explica: 'Isso. Num mapa ampliado, confie na barra: ela cresce junto.' },
        { t: 'Porque a conta está errada: 12 × 500 m são 3 km', erro: 'conta-copia', explica: 'A conta dá 6 000 m. O número é que não serve mais.' },
        { t: 'Porque a barra foi esticada e ficou errada', erro: 'grafica-na-copia', explica: 'A barra é a que continua certa.' }] },
    ]),
    conta({ t: 'Na cópia, 12 cm valem 3 km. Quanto vale 1 cm?', nota: '3 km são 3 000 m. Reparta entre os 12 centímetros.', aoEntrar: () => { reguaCopia(false); return medir(); }, segue: EM ? undefined : 'Terminar ›',
      passos: [{ p: 'Divida.', conta: '3 000 ÷ 12 =', ...un('m'), min: 0, max: 1000, passo: 50, certo: 250, ao: () => reguaCopia(true),
        erros: [{ v: 500, erro: 'numerica-na-copia', t: '500 m era o valor de 1 cm no mapa original. Na cópia o desenho cresceu, e cada centímetro cobre menos.' }, { v: 36000, erro: 'multiplicou-escala', t: '36 000 veio de 3 000 × 12. O valor de 1 cm é uma parte dos 3 000 m, então é menor.' }, { v: 25, erro: 'zero-a-menos', t: '12 × 25 dão só 300 m. Faltou um zero.' }],
        dica: 'Some o valor 12 vezes: precisa dar 3 000 m.', ok: 'Metade dos 500 m de antes, porque o desenho dobrou.' }],
      ajuda: [{ t: 'São 12 blocos iguais, e juntos eles somam 3 000 m.' }, { t: '4 cm são um terço dos 12 cm. Um terço de 3 000 m são 1 000 m.', ao: () => regua2.marcar({ v: 4, cima: '4', baixo: '1\u00a0000', forte: 1 }) }, { t: 'Se 4 cm valem 1 000 m, divida 1 000 por 4.' }] }),
    ...(EM ? [
      conta({ t: 'Qual é a escala da cópia?', nota: '1 cm na cópia vale 250 m no terreno. Escreva a escala.', aoEntrar: () => regua2.mostrar(false), passos: [
        { p: 'Os dois lados precisam estar em centímetros.', conta: '1 :', ...N, min: 5000, max: 200000, passo: 5000, certo: 25000,
          erros: [{ v: 250, erro: 'deixou-em-metros', t: '250 está em metros. Passe para centímetros: 1 m tem 100 cm.' }, { v: 100000, erro: 'denominador-dobrado', t: 'Foi para o lado contrário. O desenho ficou maior, então 1 cm cobre menos terreno: o denominador diminui.' }, { v: 50000, erro: 'numerica-na-copia', t: 'Essa era a escala antes de ampliar. O desenho agora é maior.' }, { v: 2500, erro: 'zero-a-menos', t: 'Faltou um zero: 250 × 100 tem dois zeros a mais que 250.' }],
          dica: 'Quantos centímetros há em 250 m?', ok: 'O desenho dobrou, e o denominador caiu pela metade.' }],
        ajuda: [{ t: '1:25 quer dizer 1 cm para 25 cm. A unidade é a mesma dos dois lados.' }, { t: '250 m precisam virar centímetros.' }, { t: 'Cada metro tem 100 cm: faça 250 × 100.' }], segue: 'Outra cópia ›' }),
      conta({ t: 'Agora uma cópia reduzida. Qual é a escala dela?', nota: 'Os mesmos 3 km medem 3 cm nesta cópia.', aoEntrar: reduzir, passos: [
        { p: '1 cm vale quantos quilômetros?', conta: '3 ÷ 3 =', ...un('km'), min: 0, max: 9, passo: 0.5, certo: 1, erros: [{ v: 9, erro: 'multiplicou-escala', t: 'Você multiplicou. Os 3 km se repartem entre os 3 centímetros.' }, { v: 0.5, erro: 'numerica-na-copia', t: '0,5 km era o valor no mapa original. Nesta cópia o desenho é menor, e 1 cm cobre mais.' }], dica: 'Reparta 3 km entre 3 centímetros.' },
        { p: 'Escreva a escala.', conta: '1 :', ...N, min: 5000, max: 200000, passo: 5000, certo: 100000, erros: [{ v: 25000, erro: 'denominador-dobrado', t: '1:25 000 era a cópia ampliada. Nesta, o desenho é menor, e o denominador aumenta.' }, { v: 1000, erro: 'deixou-em-metros', t: '1 000 está em metros. Falta passar para centímetros.' }, { v: 50000, erro: 'numerica-na-copia', t: 'Essa era a escala do mapa original.' }, { v: 10000, erro: 'zero-a-menos', t: 'Faltou um zero: 1 km tem 1 000 m, e cada metro tem 100 cm.' }],
          dica: 'Quantos centímetros há em 1 km?', ok: 'O desenho caiu pela metade, e o denominador dobrou: de 50 000 para 100 000.' }],
        ajuda: [{ t: 'Primeiro, quanto vale 1 cm. Depois, passe para centímetros.' }, { t: 'São 3 blocos para 3 km: 1 km em cada um.' }, { t: '1 km são 1 000 m, e 1 000 × 100 = ?' }], segue: 'Voltar ao original ›' }),
      { t: 'Ponha o quadrado amarelo no mapa.', nota: 'O mapa voltou para 1:50 000. O quadrado tem 1 cm de lado. Arraste até qualquer lugar da folha.', aoEntrar: original, aguarda: largarQuadro, feito: 'Ele cobre um pedaço quadrado de Florianópolis.' },
      conta({ t: 'Qual é a área desse quadrado no terreno?', nota: 'Área de quadrado: lado vezes lado. No mapa de 1:50 000, 1 cm vale 0,5 km.', segue: 'Terminar ›', passos: [
        { p: 'Quanto mede cada lado, no terreno?', ...un('km'), min: 0, max: 5, passo: 0.1, certo: 0.5, erros: [{ v: 5, erro: 'zero-a-mais', t: '5 km seriam 10 cm no mapa. O lado tem 1 cm.' }, { v: 1, erro: 'cm-por-km', t: '1 é a medida em centímetros. No mapa de 1:50 000, 1 cm vale meio quilômetro.' }], dica: 'O lado tem 1 cm. Quanto vale 1 cm neste mapa?' },
        { p: 'E a área?', conta: '0,5 × 0,5 =', ...un('km²'), min: 0, max: 2, passo: 0.05, certo: 0.25, ao: quatroQuadros, erros: [{ v: 0.5, erro: 'um-lado-so', t: '0,5 km² é o dobro. Você aumentou um lado só. Os dois lados medem 0,5 km.' }, { v: 1, erro: 'somou-lados', t: 'Você somou os lados. Área é lado vezes lado.' }, { v: 2.5, erro: 'zero-a-mais', t: 'A vírgula andou só uma casa. 5 × 5 = 25, e são duas casas decimais: 0,25.' }],
          dica: 'Metade de meio quilômetro quadrado.', ok: 'Quatro desses quadrados cobrem 1 km². Com 1 km de lado cabem 2 na largura e 2 na altura.' }],
        ajuda: [{ t: 'Na área, os dois lados crescem com a escala.' }, { t: 'Cada lado tem 0,5 km.' }, { t: 'Meio de meio é um quarto: 0,25.' }] }),
    ] : []),
  ]);
  tirarQuadros(); limparRotulos(); regua2.mostrar(false); virarPara(true);
  terminar();
}

function terminar() {
  passo(5, 'Você terminou', '');
  $('barra').style.width = '100%';
  $('frase').textContent = EM
    ? 'A escala diz quantas vezes o terreno foi reduzido para caber no papel. Denominador menor, escala maior e mais detalhe. Toda conta começa pelo valor de 1 cm: do mapa para o terreno, multiplique; do terreno para o mapa, divida. Numa cópia ampliada ou reduzida, só a escala gráfica continua certa.'
    : 'A escala diz quanto o lugar encolheu para caber no papel. Neste mapa, 1 cm vale 500 m. Se o mapa mudar de tamanho, confie na barra.';
  avisar('fim', { certas, total, erros });
  acao('Treinar para a prova', treino);
}

if (EM) $('selo').textContent = 'Mapa 1:50 000 · EM';

// ---------- treino: contas com números novos; fica fora da nota ----------
async function treino() {
  let tipo = '';
  const nota = (certa, { primeira, erro }) => { if (primeira || erro) avisar('treino', { tipo, certa, ...(erro ? { erro } : {}) }); };
  const contaT = contas({ som: tocar, aoResponder: nota }), perguntarT = carrossel($('opcoes'), { som: tocar });
  if (noTerreno) await voltarMesa();
  $('terreno').hidden = true; $('bt-acao').hidden = true; $('frase').textContent = ''; $('passo-n').textContent = 'Treino'; $('barra').style.width = '100%'; $('selo').textContent = 'Treino para a prova';
  apagarBlocos(); apagarMarcas(); limparRotulos(); virarPara(true);
  for (;;) {
    regua2.mostrar(false);
    $('passo-t').textContent = 'Treino para a prova'; instrucao('Escolha um tipo de conta. Os números mudam a cada vez. O treino é opcional e não entra na nota.');
    tipo = await new Promise((f) => { const g = document.createElement('div'); g.className = 'tipos'; for (const k of tiposDe(EM)) { const b = document.createElement('button'); b.type = 'button'; b.className = 'bt'; b.textContent = TIPOS[k]; b.onclick = () => f(k); g.appendChild(b); } $('opcoes').replaceChildren(g); });
    $('passo-t').textContent = TIPOS[tipo]; instrucao('');
    for (let outra = true; outra;) {
      regua2.mostrar(false);
      const q = sortear(tipo, EM), forma = q.un === '1:' ? { ...N, conta: '1 :' } : un(q.un), metros = q.regua.km / q.regua.cm;
      await perguntarT([contaT({ t: q.t, passos: [{ p: 'Sua resposta', ...forma, min: q.min, max: q.max, passo: q.passo, certo: q.certo, erros: q.erros, erro: 'treino-outro',
        dica: q.un === 'cm' ? 'O papel é sempre menor que o lugar. Quantos pedaços cabem?' : 'Comece pelo valor de 1 cm e confira os zeros.', ok: q.passos.at(-1).replace('?', num(q.certo) + (q.un === '1:' ? '' : ' ' + q.un)) + '.' }],
        ajuda: q.passos.map((t, i) => ({ t, ao: i === 1 ? () => reguaMapa({ cm: q.regua.cm, vale: metros, un: 'km' }) : undefined })) })]);
      await perguntarT([{ t: 'E agora?', livre: true, fixa: true, segue: 'Ir ›', opcoes: [{ t: 'Outra conta deste tipo', ao: () => { outra = true; } }, { t: 'Escolher outro tipo', ao: () => { outra = false; } }] }]);
    }
  }
}
const DE = params.has('depurar') ? +params.get('de') : 0;   // testes: começa numa etapa adiante
if (params.has('treino')) treino();
else if (DE > 2) { pinos.forEach((p, k) => p.position.copy(alvo(k).setY(0))); [etapaNumerica, etapaAfastar, etapaAmpliar][DE - 3](); }
else etapaMedir();

// ?cena=<nome>: faz sozinho as ações até um ponto da experiência, para os quadros de revisão
// espera uma condição (a cena pesada anda mais devagar que o relógio quando a janela não aparece)
const quando = (f, max = 30) => new Promise((ok) => { const t0 = performance.now(); const v = () => (f() || performance.now() - t0 > max * 1000 ? ok() : setTimeout(v, 100)); v(); });
const visivel = (id) => quando(() => !$(id).hidden);
async function simular(ate) {
  const soltarEm = (obj, pos) => { const a = arrastaveis.find((x) => x.obj === obj); obj.position.copy(pos); return a.solto(); };
  const bt = async () => { await quando(() => !$('bt-acao').hidden); $('bt-acao').click(); };
  const marca = async (texto) => {
    const acha = () => [...document.querySelectorAll('.carrossel label')].find((l) => l.textContent === texto && !l.querySelector('input').disabled);
    await quando(acha, 60); const l = acha(); l.querySelector('input').click();
    await quando(() => l.matches('.certa, .errada')); await esperar(0.2);
  };
  const segue = async () => { await quando(() => document.querySelector('.segue-bt:not(.some)'), 60); document.querySelector('.segue-bt').click(); await esperar(0.1); };
  const cartao = () => quando(() => $('opcoes').children.length, 60);
  const passos = [
    ['alfinetes', async () => {}],
    ['medida', async () => {
      soltarEm(pinos[0], alvo(0).add(new THREE.Vector3(0.001, 0, 0.001))); await esperar(0.3);
      soltarEm(pinos[1], alvo(1)); await bt(); await cartao(); await esperar(0.5);
    }],
    ['grafica', async () => {
      await marca('6 cm'); await segue(); await marca('A distância no papel, que representa outra maior no terreno'); await segue(); await quando(() => arrastaveis.length);
      const l = grupo.worldToLocal(pinos[1].position.clone()); faixa.position.set(l.x + 0.01, 0.0006, l.z + 0.008);
      arrastaveis[0].solto(); await cartao(); await esperar(0.5);
    }],
    ['terreno', async () => { await marca('3 km'); await segue(); await quando(() => noTerreno && fios.length); await esperar(1); }],
    ['numeros', async () => { await segue(); await quando(() => $('passo-n').textContent.startsWith('3')); await cartao(); await esperar(1.2); }],
  ];
  for (const [nome, f] of passos) { await f(); if (nome === ate) break; }
}
trocarAjuda = painelMovel(AJUDA_MESA);
// abertura: a câmera começa baixa, do lado de quem senta à mesa, e desce até a vista de trabalho
// (?intro deixa parada no começo, para o quadro de revisão)
if (!params.has('cena') && !params.has('depurar')) {
  cam.position.set(...(CELULAR ? [0.1, 0.26, 0.42] : [0.16, 0.15, 0.33])); controles.target.set(-0.04, 0.0, -0.04);
  controles.enabled = false;
  if (!params.has('intro')) esperar(0.5).then(() => irParaVista(VISTA, CENTRO, 3.0)).then(() => { controles.enabled = true; });
}
if (params.get('cena')) await simular(params.get('cena'));
// ?depurar: posição na tela de um alfinete e do lugar certo dele, para testar o arrasto de verdade
if (params.has('depurar')) {
  const tela = (p) => { const q = p.clone().project(cam); const r = renderer.domElement.getBoundingClientRect();
    return [r.left + (q.x + 1) / 2 * r.width, r.top + (1 - q.y) / 2 * r.height]; };
  window.__erros = ''; addEventListener('error', (e) => { window.__erros += e.message + ' | '; }); addEventListener('unhandledrejection', (e) => { window.__erros += String(e.reason) + ' | '; });
  window.__escala = {
    quadro: () => quadros && tela(quadros.position.clone()), meio: () => tela(new THREE.Vector3(0.02, 0, 0.01)),
    pino: (k) => tela(pinos[k].position.clone().setY(0.016)), alvo: (k) => tela(alvo(k)),
    faixa: () => tela(grupo.localToWorld(faixa.position.clone()).add(new THREE.Vector3(0.02, 0, 0))),
    texto: () => $('passo-i').textContent + ' || ' + $('retorno').textContent,
    // ponto da mesa (y = 0) que aparece num ponto da tela, em frações da largura e da altura
    mesa: (fx, fy) => { ray.setFromCamera(new THREE.Vector2(fx * 2 - 1, 1 - fy * 2), cam); const p = new THREE.Vector3(); ray.ray.intersectPlane(chao, p); return [+p.x.toFixed(3), +p.z.toFixed(3)]; },
  };
}
window.pronto = true;
