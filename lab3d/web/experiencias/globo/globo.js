// Chamado no mar (P-6.7-W3 e E8): latitude, longitude e o ponto onde as duas se cruzam. O aluno marca no globo a posição que o rádio dá
// e manda o avião, que voa para onde a marca estiver, certa ou errada. O globo fica em terra.js; o mar, em mar.js; as perguntas, em etapas.js.
// Design: notas/design/3d-globo-e-coordenadas.md. Modelos: blender/scripts/globo_modelos.py.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { criarPalco, CELULAR } from '../../componentes/visualizador.js';
import { painelMovel } from '../../componentes/painel.js';
import { enquadrar } from '../../componentes/enquadrar.js';
import { etapas } from './etapas.js';
import { criarGlobo, naBola, daBola, R } from './terra.js';
import { criarMar } from './mar.js';

const params = new URLSearchParams(location.search);
if (params.has('depurar')) {
  window.__erros = '';
  addEventListener('error', (e) => { window.__erros += e.message + ' | '; });
  addEventListener('unhandledrejection', (e) => { window.__erros += String(e.reason) + ' | '; });
}
const EM = (params.get('etapa') || 'coordenadas').endsWith('-m');
const $ = (id) => document.getElementById(id);
const { clamp, lerp } = THREE.MathUtils, rad = THREE.MathUtils.degToRad;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const BARCO = { lat: -20, lon: -30 };   // etapas.js muda o lugar do segundo chamado
const NATAL = [-5.8, -35.2];
const textoLat = (v) => (v === 0 ? '0°' : `${Math.abs(v)}° ${v > 0 ? 'N' : 'S'}`), textoLon = (v) => (v === 0 ? '0°' : Math.abs(v) === 180 ? '180°' : `${Math.abs(v)}° ${v > 0 ? 'L' : 'O'}`);
const falaLat = (v) => (v === 0 ? 'no Equador' : `${Math.abs(v)}° ao ${v > 0 ? 'norte' : 'sul'}`), falaLon = (v) => (v === 0 ? 'em Greenwich' : `${Math.abs(v)}° a ${v > 0 ? 'leste' : 'oeste'}`);

const palco = criarPalco($('palco'), { fundo: 0x04070f, lente: 38, camera: [0, 60, 330] });
const { cam, controles, renderer, aoQuadro } = palco;
renderer.shadowMap.enabled = false;
controles.enablePan = false; controles.rotateSpeed = 0.55;
const quadro = enquadrar(palco);
const tl = new THREE.TextureLoader();
const modelo = (await new GLTFLoader().loadAsync('media/resgate.glb')).scene;
const globo = await criarGlobo({ tl, modelo }), mar = criarMar({ modelo, celular: CELULAR });
const { marca } = globo;

// ---------- estado ----------
let vista = 'globo', podeLat = true, podeLon = false, usaLon = false, pega = null, ocupado = false, veloz = 1, resgatado = false, fatia = 0, fatiaAlvo = 0;
let girou = new Set(), contaQual = 'lat', contaSegue = true, nomesMar = false, voando = null, letras = false, escondido = false, alca = null, tocarEm = null;
const vistas = new Set();   // tamanhos de busca que o aluno já abriu
const ate = (cond) => new Promise((fim) => { const f = () => { if (!cond()) return; queueMicrotask(() => aoQuadro.splice(aoQuadro.indexOf(f), 1)); fim(); }; aoQuadro.push(f); });
// f recebe de 0 a 1; a velocidade do botão vale para todas as animações
const animar = (seg, f) => new Promise((fim) => {
  let k = 0;
  const passo = (dt) => { if (k >= 1) return; k = Math.min(1, k + dt * veloz / seg); f(k); if (k >= 1) { queueMicrotask(() => aoQuadro.splice(aoQuadro.indexOf(passo), 1)); fim(); } };
  aoQuadro.push(passo);
});
const suave = (k) => k * k * (3 - 2 * k);
const caixa = new THREE.Box3(V(-1, -1, -1).multiplyScalar(R * 0.8), V(1, 1, 1).multiplyScalar(R * 0.8));
const longe = () => quadro.vista(V(0, 0, 1), caixa).pos.length() * (innerWidth < 900 ? 1.1 : 1);

// ---------- câmera do globo ----------
function camera(lat, lon, dist) { cam.position.copy(naBola(clamp(lat, -80, 80), lon, dist)); controles.target.set(0, 0, 0); cam.lookAt(0, 0, 0); }
async function olhar(lat, lon, { seg = 1.5, dist = longe() } = {}) {
  const de = daBola(cam.position), d0 = cam.position.length(); let dl = ((lon - de.lon + 540) % 360) - 180;
  controles.enabled = false;
  await animar(seg, (k) => { k = suave(k); camera(lerp(de.lat, lat, k), de.lon + dl * k, lerp(d0, dist, k)); });
  controles.enabled = true;
}
function irGlobo() {
  vista = 'globo'; palco.outraCena = globo.cena; cam.fov = 38; cam.near = 5; cam.far = 4000; cam.updateProjectionMatrix();
  const d = longe(); controles.minDistance = 130; controles.maxDistance = d * 1.5; controles.maxPolarAngle = Math.PI; controles.enableDamping = true;
  som('mar', 0); som('aviao', 0); globo.quadrado.visible = false; botoes();
}

// ---------- rótulos sobre a cena ----------
const rotulos = [], proj = V(0, 0, 0);
function rotulo(texto, classe, pos, vale) { const el = document.createElement('span'); el.className = 'rotulo ' + classe; el.textContent = texto; $('rotulos').appendChild(el); const r = { el, pos, vale }; rotulos.push(r); return r; }
const naFrente = (p) => p.dot(cam.position) > p.length() * p.length() * 1.02;   // o lado de trás do globo não mostra rótulo
const noGlobo = () => vista === 'globo' && fatia < 1;
const camLL = { lat: 0, lon: 0 };
rotulo('Equador 0°', 'equador', () => naBola(0, camLL.lon - 34, R * 1.02), noGlobo);
rotulo('Greenwich 0°', 'greenwich', () => naBola(clamp(camLL.lat + 34, 20, 62), 0, R * 1.02), () => noGlobo() && usaLon);
const rLat = rotulo('', 'marca', () => globo.pegaLat.position, () => noGlobo() && !escondido && globo.linhaLat.visible), rLon = rotulo('', 'marca', () => globo.pegaLon.position, () => noGlobo() && usaLon && !escondido);
const rKm = rotulo('', 'largura', () => naBola(clamp(marca.lat, -84, 84), -35, R * 1.02), () => noGlobo() && globo.malha.visible);
const rBusca = rotulo('', 'largura', () => (vista === 'mar' ? V(0, 2, mar.lado / 2) : naBola(BARCO.lat - 0.5, BARCO.lon, R)), () => busca > 0 && (vista === 'mar' || globo.quadrado.visible));
let busca = 0, pinosTela = [];
function pinos(l) {   // lugares marcados com nome; com tocar, o nome vira botão
  pinosTela.forEach((r) => { r.el.remove(); rotulos.splice(rotulos.indexOf(r), 1); }); globo.pinos(l.map((p) => [p.lat, p.lon]));
  pinosTela = l.map((p) => {
    const r = rotulo(p.nome, 'pino', () => naBola(p.lat, p.lon, R * 1.016), noGlobo);
    if (p.tocar) { r.el.classList.add('toca'); r.el.tabIndex = 0; r.el.setAttribute('role', 'button'); r.el.onclick = p.tocar; r.el.onkeydown = (e) => { if (e.key === 'Enter') p.tocar(); }; tocarEm = p; }
    return r;
  });
  if (!l.some((p) => p.tocar)) tocarEm = null;
}
for (const [n, la, lo] of [['Brasil', -11, -54], ['África', 6, 21], ['Austrália', -26, 134]]) rotulo(n, 'lugar', () => naBola(la, lo, R), noGlobo);
const OCEANOS = [['Atlântico', -29, -18], ['Índico', -29, 77], ['Pacífico', -29, -125]].map(([n, la, lo]) => rotulo('Oceano ' + n, 'mar', () => naBola(la, lo, R), () => noGlobo() && nomesMar));
rotulo('Natal', 'lugar', () => naBola(...NATAL, R), () => noGlobo() && (!!voando || globo.quadrado.visible));
rotulo('Barco', 'barco', () => mar.pontoBarco(V(0, 0, 0)), () => vista === 'mar' && mar.temBarco);
rotulo('Centro da Terra', 'eu', () => globo.pontoDentro(0, 1), () => fatia > 60);
const rAng = rotulo('20°', 'angulo', () => globo.pontoDentro(marca.lat / 2, R * 0.42), () => fatia > 60);
const rDentro = rotulo('', 'marca', () => globo.pontoDentro(marca.lat, R * 1.04), () => fatia > 60);
rotulo('Equador 0°', 'equador', () => globo.pontoDentro(0, R * 1.04), () => fatia > 60);

function mostrar() {
  $('lat-txt').textContent = textoLat(marca.lat); $('lon-txt').textContent = textoLon(marca.lon);
  rKm.el.textContent = `1° aqui: ${Math.round(111 * Math.cos(rad(marca.lat)))} km`;
  document.querySelectorAll('[data-anda]').forEach((b) => { const [l, s] = b.dataset.anda.split(' '); b.classList.toggle('letra', letras); if (letras) b.setAttribute('aria-pressed', marca[l] * +s > 0); else b.removeAttribute('aria-pressed'); });
  rLat.el.textContent = rDentro.el.textContent = textoLat(marca.lat); rLon.el.textContent = textoLon(marca.lon); rAng.el.textContent = Math.abs(marca.lat) + '°';
  $('selo').hidden = escondido; $('selo').textContent = usaLon ? `Sua marca: ${textoLat(marca.lat)}, ${textoLon(marca.lon)}` : `Sua linha: ${textoLat(marca.lat)}`;
}
const aviso = (t = '', tipo = 'aviso') => { $('recado').textContent = t; $('recado').className = 'retorno ' + tipo; };
let conferir = () => {};   // etapas.js diz o que comentar quando o aluno solta a linha
function por(qual, v, solto = true) {
  if (qual === 'lat') marca.lat = clamp(Math.round(v), -90, 90); else { v = Math.round(v); marca.lon = v > 180 ? v - 360 : v < -180 ? v + 360 : v; }
  for (const l of ['lat', 'lon']) { $(l + '-dig').hidden = true; $(l + '-txt').hidden = false; }
  if (contaSegue) contaQual = qual; $('dica').hidden = true; if (solto) aviso(); mostrar(); if (solto) conferir(qual);
}

// ---------- arrastar as linhas ----------
const mira = new THREE.Raycaster(), pt = new THREE.Vector2(), esfera = new THREE.Sphere(V(0, 0, 0), R * 1.014), toca = V(0, 0, 0);
function noDedo(ev, sempre) {
  const b = renderer.domElement.getBoundingClientRect(); pt.set((ev.clientX - b.left) / b.width * 2 - 1, 1 - (ev.clientY - b.top) / b.height * 2);
  mira.setFromCamera(pt, cam);
  if (mira.ray.intersectSphere(esfera, toca)) return daBola(toca);
  if (!sempre) return null;
  mira.ray.closestPointToPoint(esfera.center, toca); return daBola(toca);   // fora do disco: a beirada mais próxima
}
const naTela = (p) => { proj.copy(p).project(cam); const c = renderer.domElement; return [(proj.x + 1) / 2 * c.clientWidth, (1 - proj.y) / 2 * c.clientHeight]; };
function qualLinha(ev) {
  if (vista !== 'globo' || ocupado || fatia > 0) return null;
  const b = renderer.domElement.getBoundingClientRect(), folga = ev.pointerType === 'mouse' ? 16 : 30, x = ev.clientX - b.left, y = ev.clientY - b.top, q = noDedo(ev);
  const perto = (p) => { const [a, c] = naTela(p); return Math.hypot(a - x, c - y); };
  const dLat = podeLat ? Math.min(perto(globo.pegaLat.position) - 12, q ? perto(naBola(marca.lat, q.lon, R * 1.014)) : 1e3) : 1e3;
  const dLon = podeLon ? Math.min(perto(globo.pegaLon.position) - 12, q ? perto(naBola(q.lat, marca.lon, R * 1.014)) : 1e3) : 1e3;
  return Math.min(dLat, dLon) > folga ? null : dLat < dLon ? 'lat' : 'lon';
}
// a captura vem antes do OrbitControls: quem pega uma linha não gira o globo
$('palco').addEventListener('pointerdown', (ev) => {
  if (tocarEm && noGlobo()) { const b = renderer.domElement.getBoundingClientRect(), [x, y] = naTela(naBola(tocarEm.lat, tocarEm.lon, R * 1.016)); if (Math.hypot(ev.clientX - b.left - x, ev.clientY - b.top - y) < 28) { ev.stopPropagation(); tocarEm.tocar(); return; } }
  const l = qualLinha(ev); if (!l || pega) return;
  ev.stopPropagation(); ev.preventDefault(); pega = { l, id: ev.pointerId }; document.body.classList.add('arrastando-linha'); som('select_001');
}, true);
addEventListener('pointermove', (ev) => {
  if (!pega) { if (ev.pointerType === 'mouse' && ev.target === renderer.domElement) renderer.domElement.style.cursor = qualLinha(ev) ? 'grab' : ''; return; }
  if (ev.pointerId !== pega.id) return;
  const q = noDedo(ev, true); por(pega.l, q[pega.l], false);
});
const solta = (ev) => { if (pega?.id !== ev.pointerId) return; const l = pega.l; pega = null; document.body.classList.remove('arrastando-linha'); aviso(); conferir(l); };
addEventListener('pointerup', solta); addEventListener('pointercancel', solta);

// ---------- botões de 1 grau e número digitado ----------
document.querySelectorAll('[data-anda]').forEach((b) => {
  const [l, s] = b.dataset.anda.split(' '); let t = null;
  if (+s) b.dataset.letra = b.textContent;
  const parar = () => { if (t) { clearTimeout(t); t = null; conferir(l); } };
  b.addEventListener('pointerdown', () => { const vai = (espera) => { if (ocupado) return; if (letras) { por(l, Math.abs(marca[l]) * +s); som('select_001'); return; } por(l, marca[l] + +s, false); t = setTimeout(vai, espera, 70); }; aviso(); vai(420); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((n) => b.addEventListener(n, parar));
  b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!ocupado) por(l, letras ? Math.abs(marca[l]) * +s : marca[l] + +s); } });
});
// aceita "20 S", "20° sul", "30 O", "30 oeste". Sem a letra, o número serve a dois lugares: a tela pede a letra
function ler(l, s) {
  const m = s.trim().match(/^(\d{1,3})\s*(?:°|º|graus)?\s*(?:ao|a)?\s*([a-zà-ú]*)$/i); if (!m) return { erro: l === 'lat' ? 'Escreva o número e a letra. Exemplo: 15 N.' : 'Escreva o número e a letra. Exemplo: 15 L.' };
  const n = +m[1], c = m[2].toLowerCase(), max = l === 'lat' ? 90 : 180;
  if (n > max) return { erro: l === 'lat' ? 'A latitude vai de 0° a 90°.' : 'A longitude vai de 0° a 180°.' };
  if (n === 0) return { v: 0 };
  const sinal = l === 'lat' ? (/^(n|norte)$/.test(c) ? 1 : /^(s|sul)$/.test(c) ? -1 : 0) : (/^(l|e|leste)$/.test(c) ? 1 : /^(o|w|oeste)$/.test(c) ? -1 : 0);
  return sinal ? { v: n * sinal } : { erro: l === 'lat' ? `${n}° N ou ${n}° S? Escreva a letra também.` : `${n}° L ou ${n}° O? Escreva a letra também.` };
}
for (const l of ['lat', 'lon']) {
  const b = $(l + '-txt'), i = $(l + '-dig');
  const trava = () => ocupado || vista !== 'globo' || fatiaAlvo > 0 || !(letras || (l === 'lat' ? podeLat : podeLon));
  const abrir = () => { if (trava()) return; b.hidden = true; i.hidden = false; i.value = b.textContent; i.focus(); i.select(); };
  const fechar = (vale) => {
    if (i.hidden) return;
    const r = ler(l, i.value); if (letras && !r.erro && Math.abs(r.v) !== Math.abs(marca[l])) r.erro = `Aqui só a letra muda. O número continua ${Math.abs(marca[l])}.`;
    if (vale && r.erro) { aviso(r.erro); i.select(); return; }
    i.hidden = true; b.hidden = false; aviso(); if (vale) por(l, r.v);
  };
  b.addEventListener('dblclick', abrir); b.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); abrir(); } });
  i.addEventListener('keydown', (e) => { if (e.key === 'Enter') fechar(true); else if (e.key === 'Escape') fechar(false); });
  i.addEventListener('blur', () => fechar(!ler(l, i.value).erro));
}

// ---------- o que os botões fazem ----------
const pode = { seguir: false, enviar: false, dentro: false, precisao: false };
function botoes() {
  $('seguir').hidden = !pode.seguir || vista !== 'globo'; $('enviar').hidden = !pode.enviar || vista !== 'globo'; $('dentro').hidden = !pode.dentro || vista !== 'globo'; $('voltar').hidden = vista !== 'mar';
  for (const n of ['seguir', 'enviar', 'dentro', 'voltar']) $(n).disabled = ocupado;
  $('dentro').textContent = fatiaAlvo ? 'Fechar o globo' : 'Ver por dentro';
  $('precisao').hidden = !pode.precisao; document.querySelectorAll('[data-busca]').forEach((b) => { b.disabled = ocupado; });
  document.querySelectorAll('[data-anda]').forEach((b) => { b.disabled = ocupado || vista !== 'globo' || fatiaAlvo > 0 || !(letras || (b.dataset.anda.startsWith('lat') ? podeLat : podeLon)); });
}
const ocupar = async (f) => { if (ocupado) return; ocupado = true; botoes(); try { await f(); } finally { ocupado = false; botoes(); } };

const seguirLinha = () => ocupar(async () => {
  aviso(); nomesMar = true; if (fatiaAlvo) await abrir(false);
  const l0 = daBola(cam.position).lon; await olhar(clamp(marca.lat * 0.7, -30, 30), l0, { seg: 0.7 }); controles.enabled = false;
  const de = daBola(cam.position), d = cam.position.length();
  await animar(14, (k) => camera(de.lat, de.lon + 360 * k, d)); controles.enabled = true;
});
async function abrir(sim) {
  fatiaAlvo = sim ? 100 : 0; botoes(); const de = fatia;
  if (sim) { globo.abrirEm(marca.lat); som('open_002'); olhar(6, 42, { seg: 2.2, dist: longe() * 0.98 }); }
  await animar(2.2, (k) => { fatia = lerp(de, fatiaAlvo, suave(k)); globo.fatia(fatia); });
  controles.enabled = true;
}
async function apagarEAcender(f) { $('palco').classList.add('some'); $('rotulos').classList.add('some'); await new Promise((r) => setTimeout(r, 350)); f(); await new Promise((r) => setTimeout(r, 90)); $('palco').classList.remove('some'); $('rotulos').classList.remove('some'); }
const certa = () => Math.abs(marca.lat - BARCO.lat) <= 1 && Math.sign(marca.lat) === Math.sign(BARCO.lat) && Math.abs(marca.lon - BARCO.lon) <= 1;
let aoErrar = () => {};
const enviar = () => ocupar(async () => {
  aviso(); if (fatiaAlvo) await abrir(false);
  const ok = certa(), la = marca.lat, lo = marca.lon; if (ok) { marca.lat = BARCO.lat; marca.lon = BARCO.lon; mostrar(); }
  const ang = globo.partir(NATAL, [la, lo]); voando = true; som('aviao', 0.35);
  const meio = naBola(...NATAL, 1).add(naBola(la, lo, 1)); const c = meio.length() > 0.2 ? daBola(meio) : { lat: la, lon: lo };
  await olhar(c.lat, c.lon, { seg: 1.2, dist: longe() * (ang > 1 ? 1 : 0.86) });
  const d = cam.position.length();
  await animar(clamp(2.2 + ang * 1.8, 2.6, 6), (k) => { globo.voar(suave(k)); const q = suave(k); camera(lerp(c.lat, la, q), c.lon + (((lo - c.lon + 540) % 360) - 180) * q, lerp(d, d * 0.62, q)); });
  if (!globo.ehMar(la, lo)) {
    aviso(`O avião chegou a ${textoLat(la)}, ${textoLon(lo)}. Aqui é terra firme: não há barco. ${aoErrar(la, lo) || ''}`, 'errado'); som('error_006');
    await new Promise((r) => setTimeout(r, 1800)); globo.semAviao(); voando = null; som('aviao', 0); await olhar(-5, -25); return;
  }
  await apagarEAcender(() => {
    irMar(ok); mar.chegada(cam, controles.target, cam.aspect < 0.9); som('mar', 0.4); botoes();
  });
  await ate(() => mar.chegada(cam, controles.target, cam.aspect < 0.9));
  controles.minDistance = 22; controles.maxDistance = 260; controles.maxPolarAngle = Math.PI / 2 - 0.05; controles.enabled = true;
  if (ok) { resgatado = true; som('confirmation_002'); aviso(`Barco encontrado em ${textoLat(la)}, ${textoLon(lo)}.`, 'certo'); return; }
  aviso(`O avião chegou a ${textoLat(la)}, ${textoLon(lo)}. Só há mar: o barco não está aqui. ${aoErrar(la, lo) || ''}`, 'errado'); som('error_006');
});
function irMar(ok, jaChegou) {
  busca = 0; $('dica').hidden = true; vista = 'mar'; palco.outraCena = mar.cena; mar.temBarco = ok; mar.preparar(ok, jaChegou); globo.semAviao(); voando = null; cam.fov = 45; cam.near = 0.5; cam.far = 20000; cam.updateProjectionMatrix();
  controles.enabled = false; controles.minDistance = 0; controles.maxDistance = 1e9;
}
// voo de demonstração: vai até o lugar e fica lá, sem descer
const voarAte = (la, lo) => ocupar(async () => {
  const ang = globo.partir(NATAL, [la, lo]); voando = true; som('aviao', 0.3); await animar(clamp(2 + ang * 1.6, 2.4, 5), (k) => globo.voar(suave(k))); som('aviao', 0);
});
// tamanho da busca com 1 grau, 1 minuto e 1 segundo de precisão (111 km, 111 ÷ 60 e 1.850 ÷ 60), no sentido norte-sul
const BUSCAS = { grau: [111000, '1 grau: 111 km'], minuto: [1850, '1 minuto: 1,85 km'], segundo: [31, '1 segundo: 31 m'] };
const verBusca = (q) => ocupar(async () => {
  aviso(); const [lado, texto] = BUSCAS[q]; document.querySelectorAll('[data-busca]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.busca === q));
  if (q === 'grau') {
    if (vista === 'mar') await apagarEAcender(() => { irGlobo(); camera(BARCO.lat, BARCO.lon, 200); });
    controles.minDistance = 104; globo.cercar(BARCO.lat, BARCO.lon); globo.quadrado.visible = true; await olhar(BARCO.lat - 2, BARCO.lon - 1.5, { seg: 1.8, dist: innerWidth < 900 ? 152 : 134 });
  } else {
    const h = lado / 2, cx = new THREE.Box3(V(-h, 0, -h), V(h, Math.min(8, h), h)), dir = V(0.35, 0.75, 1);
    if (vista !== 'mar') await apagarEAcender(() => { irMar(true, true); const w = quadro.vista(dir, cx, 1.8); cam.position.copy(w.pos); controles.target.copy(w.alvo); cam.lookAt(w.alvo); som('mar', 0.35); botoes(); });
    mar.cercar(lado); mar.lado = lado; const w = quadro.vista(dir, cx, 1.08), p0 = cam.position.clone(), a0 = controles.target.clone(), l0 = Math.log(p0.length()), l1 = Math.log(w.pos.length()), d0 = p0.clone().normalize(), d1 = w.pos.clone().normalize();
    await animar(2.4, (k) => { k = suave(k); cam.position.lerpVectors(d0, d1, k).normalize().multiplyScalar(Math.exp(lerp(l0, l1, k))); controles.target.lerpVectors(a0, w.alvo, k); cam.lookAt(controles.target); });
    controles.minDistance = 20; controles.maxDistance = lado > 100 ? 4200 : 300; controles.maxPolarAngle = Math.PI / 2 - 0.05; controles.enabled = true;
  }
  busca = lado; rBusca.el.textContent = texto; vistas.add(q); som('open_002');
  aviso({ grau: 'Com 1 grau de precisão, a busca tem 111 km de lado.', minuto: '111 km ÷ 60 = 1,85 km.', segundo: '1.850 m ÷ 60 = 31 m.' }[q], 'certo');
});
document.querySelectorAll('[data-busca]').forEach((b) => { b.onclick = () => verBusca(b.dataset.busca); });
const voltar = async () => { if (vista !== 'mar') return; await apagarEAcender(() => { irGlobo(); camera(-5, -25, longe()); }); };
$('seguir').onclick = seguirLinha; $('enviar').onclick = enviar; $('voltar').onclick = () => ocupar(voltar);
$('dentro').onclick = () => ocupar(() => abrir(!fatiaAlvo));
$('veloz').onclick = () => { veloz = veloz === 1 ? 2 : veloz === 2 ? 4 : 1; $('veloz').textContent = `Acelerar ${veloz}×`; $('veloz').setAttribute('aria-pressed', veloz > 1); };
$('recolher').addEventListener('click', () => { const r = document.body.classList.toggle('recolhido'); $('recolher').textContent = r ? 'Abrir ▴' : 'Recolher ▾'; });

// ---------- sons ----------
let comSom = true; const sons = {};
function som(n, volume) {
  const a = sons[n] ||= Object.assign(new Audio(`media/sons/${n}.ogg`), { loop: n === 'mar' });
  if (volume === 0) { a.pause(); return; }
  if (!comSom || document.hidden) return;
  a.volume = volume ?? 0.5; a.currentTime = 0; a.play().catch(() => {});
}
$('som').addEventListener('click', () => {
  comSom = !comSom; $('som').textContent = comSom ? 'Som ligado' : 'Som desligado'; $('som').setAttribute('aria-pressed', comSom);
  if (!comSom) Object.values(sons).forEach((a) => a.pause()); else if (vista === 'mar') som('mar', 0.4);
});
document.addEventListener('visibilitychange', () => { if (document.hidden) Object.values(sons).forEach((a) => a.pause()); else if (vista === 'mar') som('mar', 0.4); });

// ---------- quadro a quadro ----------
aoQuadro.push((dt) => {
  if (vista === 'globo') {
    Object.assign(camLL, daBola(cam.position)); girou.add(Math.floor((camLL.lon + 180) / 30));
    const lado = CELULAR ? 20 : 26;
    globo.desenhar(contaQual, alca ? alca[0] : camLL.lon + lado, alca ? alca[1] : clamp(camLL.lat + 24, -70, 70)); globo.passar(dt, cam);
    const aberto = fatia > 1;
    globo.greenwich.visible = usaLon && !aberto; globo.linhaLon.visible = globo.pegaLon.visible = usaLon && !aberto; globo.cruz.visible = usaLon && !aberto;
    globo.linhaLat.visible = !globo.quadrado.visible && !(escondido && marca.lat === 0); globo.pegaLat.visible = !aberto && !escondido && globo.linhaLat.visible; if (globo.quadrado.visible) globo.linhaLon.visible = globo.pegaLon.visible = globo.cruz.visible = globo.equador.visible = false; else globo.equador.visible = true;
    if (escondido) globo.pegaLon.visible = false; if (escondido && marca.lon === 0) globo.linhaLon.visible = globo.cruz.visible = false;
    for (const l of ['lat', 'lon']) globo.contas[l].g.visible = !aberto && globo.contas[l].vale; globo.pontos.visible = !aberto;
    OCEANOS.forEach((r) => { const p = r.pos(); r.el.classList.toggle('aceso', Math.abs((((daBola(p).lon - camLL.lon + 540) % 360) - 180)) < 40); });
  } else mar.passar(dt * (veloz > 1 && ocupado ? veloz : 1), cam);
  const w = renderer.domElement.clientWidth, h = renderer.domElement.clientHeight;
  cam.updateMatrixWorld();
  for (const r of rotulos) {
    const p = r.vale() && r.pos(), some = !p || (vista === 'globo' && fatia < 1 && !naFrente(p));
    if (some) { r.el.style.opacity = 0; continue; }
    const [x, y] = naTela(p), ver = proj.z < 1 && y > 30 && y < h && x > -60 && x < w + 60;
    r.el.style.opacity = ver ? 1 : 0;
    const meio = /marca|equador|greenwich|aceso|largura|pino/.test(r.el.className) ? r.el.offsetWidth / 2 + 4 : 0;   // estes ficam presos à borda, para serem lidos inteiros
    if (ver) r.el.style.transform = `translate(${(meio ? clamp(x, meio, w - meio) : x).toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, ${/lugar|mar|angulo/.test(r.el.className) && !/marca/.test(r.el.className) ? -50 : /pino|largura/.test(r.el.className) ? 45 : -150}%)`;
  }
  if (!$('dica').hidden) { const [x, y] = naTela(globo.pegaLat.position); $('dica').style.transform = `translate(${clamp(x, 100, w - 100)}px, ${y}px) translate(-50%, 24px)`; }
});

const ajuda = painelMovel({
  pc: '<b>Marcar:</b> arraste a linha vermelha, ou clique duas vezes no número e digite. <b>Girar:</b> arraste o globo. <b>Aproximar:</b> roda do mouse.',
  celular: '<b>Marcar:</b> arraste a linha vermelha, ou toque duas vezes no número e digite. <b>Girar:</b> arraste o globo. <b>Aproximar:</b> dois dedos.',
});
irGlobo(); camera(8, -35, longe()); mostrar();
addEventListener('resize', () => { if (vista === 'globo' && !ocupado) cam.position.setLength(longe()); });

etapas({
  EM, de: params.has('depurar') ? +(params.get('de') || 1) : 1, tocar: som, textoLat, textoLon, avisar: (evento, extra = {}) => window.parent?.postMessage({ lab: 'coordenadas', evento, ...extra }, '*'), ate, aviso, falaLat, falaLon, BARCO,
  cena: {
    marca, podeUsar: (x) => { if ('lat' in x) podeLat = x.lat; if ('lon' in x) podeLon = usaLon = x.lon; if ('mostraLon' in x) usaLon = x.mostraLon; Object.assign(pode, Object.fromEntries(Object.entries(x).filter(([k]) => k in pode))); $('linha-lon').hidden = !usaLon; mostrar(); botoes(); },
    pronta: () => !pega && !ocupado, aoConferir: (f) => { conferir = f; }, aoErrar: (f) => { aoErrar = f; }, contar: (q) => { contaQual = q; contaSegue = q === 'lat' || q === 'lon'; }, por,
    letras: (s) => { letras = s; mostrar(); botoes(); }, esconder: (s) => { escondido = s; $('numeros').hidden = s; mostrar(); }, alcas: (a) => { alca = a; }, pinos, voarAte, semAviao: () => { globo.semAviao(); voando = null; },
    chamado: (la, lo) => { BARCO.lat = la; BARCO.lon = lo; resgatado = false; }, buscas: () => vistas.size, largura: (s) => { globo.malha.visible = s; }, naTerra: () => vista === 'globo',
    zerarVolta: () => { girou = new Set(); nomesMar = true; }, deuVolta: () => girou.size >= 12, resgatado: () => resgatado, vista: () => vista, aberta: () => fatia > 95,
    fecharDentro: async () => { if (fatiaAlvo) await ocupar(() => abrir(false)); }, voltar: () => ocupar(voltar), olhar, nomesMar: (s) => { nomesMar = s; },
  },
});
if (params.has('depurar')) window.__mar = { palco, globo, mar, por, enviar, seguirLinha, abrir, verBusca, olhar, cam, controles, get vista() { return vista; }, get fatia() { return fatia; }, naTela, pega: () => naTela(globo.pegaLat.position), pegaLon: () => naTela(globo.pegaLon.position), rapido: (v) => { veloz = v; } };
setTimeout(() => { window.pronto = true; $('carga').remove(); }, 60);
