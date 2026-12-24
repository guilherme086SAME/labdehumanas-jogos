// Que horas são lá? (E9, fusos horários, EM): a cena. As telas ficam em etapas.js e extras.js; as contas, em tempo.js; a Terra, em terra.js.
// Design: notas/design/3d-que-horas-sao-la-3.md. A vista do chão fica em chao.js. Dados: referencias/preparar_fusos.py.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { criarPalco } from '../../componentes/visualizador.js';
import { painelMovel } from '../../componentes/painel.js';
import { enquadrar } from '../../componentes/enquadrar.js';
import { fileiraHoras, diaDaSemana } from '../../componentes/fileira-horas.js';
import { termos } from '../../componentes/termos.js';
import { etapas, TERMOS } from './etapas.js';
import { extras } from './extras.js';
import { criarTerra, naBola, daBola, R, corDoFuso } from './terra.js';
import { criarChao } from './chao.js';
import { mod, lonDoSol, hora, textoFuso, textoLon, GRAUS_POR_HORA } from './tempo.js';

const params = new URLSearchParams(location.search), $ = (id) => document.getElementById(id);
const depurar = params.has('depurar');
if (depurar) { window.__erros = ''; addEventListener('error', (e) => { window.__erros += e.message + ' | '; }); addEventListener('unhandledrejection', (e) => { window.__erros += String(e.reason?.stack || e.reason) + ' | '; }); }
const { clamp, lerp, degToRad } = THREE.MathUtils, V = (x, y, z) => new THREE.Vector3(x, y, z);
const LONGE = 17, PERTO = 38;   // lentes: a longa enxerga quase metade da Terra; a curta é para as vistas de perto
const palco = criarPalco($('palco'), { fundo: 0x04070f, lente: LONGE, camera: [0, 60, 800] }), { cam, controles, renderer, aoQuadro } = palco;
renderer.shadowMap.enabled = false; controles.enablePan = false; controles.rotateSpeed = 0.5; controles.minPolarAngle = 0.35; controles.maxPolarAngle = Math.PI - 0.35;
cam.near = 5; cam.far = 4000; cam.updateProjectionMatrix();
const caixaFila = $('fileira'), caixaChao = $('chao'), fila = fileiraHoras(caixaFila);
// pixels que a fileira ou a vista do chão ocupam no pé da cena; a mudança é suave, para a Terra não pular
const alvoPe = () => (!caixaChao.hidden ? caixaChao.offsetHeight + 24 : caixaFila.hidden ? 0 : caixaFila.offsetHeight + 24); let pe = 0;
const quadro = enquadrar(palco, undefined, () => pe);
const tl = new THREE.TextureLoader(), gl = new GLTFLoader().setDRACOLoader(new DRACOLoader().setDecoderPath('../../vendor/three-0.170.0/addons/libs/draco/gltf/'));
const terra = await criarTerra({ tl, lugares: await (await fetch('dados/lugares.json')).json() });
palco.outraCena = terra.cena;

// ---------- tempo e animação ----------
let utc = 15, desvio = 0, inteiras = false, girando = false, soOlhar = false, animando = 0, longas = 0, mexendo = false, veloz = 1, girado = 0, aoTocar = null, aoPuxar = null, relogios = [];
const lonLuz = () => lonDoSol(utc + desvio);   // desvio: a luz desliza até a hora nova quando a tela muda de situação
const ate = (cond) => new Promise((fim) => { const f = () => { if (!cond()) return; queueMicrotask(() => aoQuadro.splice(aoQuadro.indexOf(f), 1)); fim(); }; aoQuadro.push(f); });
const animar = async (seg, f) => {
  const longa = seg >= 2.4; animando++; controles.enabled = false; if (longa) { longas++; $('veloz').hidden = false; }
  await new Promise((fim) => { let k = 0; const p = (dt) => { if (k >= 1) return; k = Math.min(1, k + dt * veloz / seg); f(k); if (k >= 1) { queueMicrotask(() => aoQuadro.splice(aoQuadro.indexOf(p), 1)); fim(); } }; aoQuadro.push(p); });
  if (longa && !--longas) $('veloz').hidden = true; animando--; controles.enabled = !animando;
};
const suave = (k) => k * k * (3 - 2 * k), volta180 = (d) => mod(d + 180, 360) - 180;
const caixa = new THREE.Box3(V(-80, -80, -80), V(80, 80, 80));
const longe = (g = cam.fov) => { const p0 = pe, g0 = cam.fov; pe = alvoPe(); cam.fov = g; const d = quadro.vista(V(0, 0, 1), caixa).pos.length(); pe = p0; cam.fov = g0; return d * (innerWidth < 900 ? 1.05 : 1); };
let ultimaLon = 0;
const porCam = (lat, lon, d = cam.position.length()) => { cam.position.copy(naBola(clamp(lat, -68, 68), lon, d)); controles.target.set(0, 0, 0); cam.lookAt(0, 0, 0); ultimaLon = lon; };
// dist: 0 mostra a Terra inteira, com a lente longa; outro valor é a distância ao centro, com a lente curta
async function olhar(lat, lon, dist = 0, seg = 1.4) {
  const g0 = cam.fov, g1 = dist ? PERTO : LONGE, de = daBola(cam.position), d1 = dist ? Math.min(longe(g1), innerWidth < 900 ? R + (dist - R) * 2.1 : dist) : longe(g1), dl = volta180(lon - de.lon);   // na tela estreita, sobe mais para caber a mesma largura
  const tam = (d, g) => Math.log((d - R) * Math.tan(degToRad(g / 2))), t0 = tam(Math.max(cam.position.length(), R + 5), g0), t1 = tam(d1, g1);
  controles.minDistance = 105; controles.maxDistance = 4000;
  await animar(seg, (k) => { k = suave(k); cam.fov = lerp(g0, g1, k); quadro.aplicar(); porCam(lerp(de.lat, lat, k), de.lon + dl * k, R + Math.exp(lerp(t0, t1, k)) / Math.tan(degToRad(cam.fov / 2))); });
  controles.minDistance = dist ? 118 : R + 170; controles.maxDistance = longe(g1) * 1.4;
}
// a câmera fica a oeste do meio-dia: o Sol vem da direita, e a noite e o amanhecer ficam à esquerda. A Terra gira da esquerda para a direita
// com a cidade no escuro, ela olha mais de lado (62°); quando a cidade chega ao meio-dia, 45°: metade do caminho entre a cidade e a noite, para as duas aparecerem
const lado = () => (alvo ? 45 + 17 * suave(clamp(volta180(lonLuz() - alvo.lon) / 95, 0, 1)) : 54), deLado = (lat = -4, seg = 1.4) => olhar(lat, lonLuz() - lado(), 0, seg);
const porHora = (h, desliza = false) => { desvio = desliza ? volta180((utc + desvio - h) * 15) / 15 : 0; utc = h; };
// o tempo passa: leva a hora mundial até h; com junto, a câmera acompanha o Sol e a Terra é que parece girar
async function passar(h, seg = 2.5, { junto = false, durante } = {}) {
  const u0 = utc, c = daBola(cam.position), d = cam.position.length(); inteiras = Math.abs(h - u0) >= 2;
  await animar(seg, (k) => { const q = suave(k); porHora(lerp(u0, h, q)); if (junto) porCam(c.lat, c.lon - (utc - u0) * GRAUS_POR_HORA, d); durante?.(q); }); inteiras = false;
}

// ---------- relógios e rótulos ----------
const rotulos = [], proj = V(0, 0, 0);
function rotulo(texto, classe, pos, { vale = () => true, tocar } = {}) {
  const el = document.createElement(tocar ? 'button' : 'span'); el.className = 'rotulo ' + classe; el.textContent = texto; if (tocar) { el.type = 'button'; el.onclick = tocar; }
  $('rotulos').appendChild(el); const r = { el, pos, vale, classe }; rotulos.push(r); return r;
}
const tira = (r) => { r.el.remove(); const i = rotulos.indexOf(r); if (i >= 0) rotulos.splice(i, 1); };
// cidade: { nome, lat, lon, fuso (sem ele, hora do Sol), segredo (mostra ?), dia (escreve o dia da semana), palavra (noite, manhã... no lugar da hora), texto, semHora, curto, desce }
// quem tem fuso ganha também um alfinete na fileira
function cidades(l) {
  relogios.forEach((c) => tira(c.r)); terra.pinar(l.filter((c) => !c.semPino).map((c) => [c.lat, c.lon, c.r || 1.5]));
  relogios = l.map((c) => { const o = { ...c }; o.r = rotulo('', 'cidade' + (c.desce ? ' desce' : ''), () => naBola(o.lat, o.lon, R * 1.02)); o.r.el.innerHTML = '<small></small><b></b>'; o.r.el.firstChild.textContent = c.nome; return o; });
  fila.pinos(naFila().map(([nome, h]) => ({ nome, h }))); escrever(); return relogios;
}
const horaDe = (c) => utc + (c.fuso ?? c.lon / GRAUS_POR_HORA) + (c.verao || 0), relogio = (n) => relogios.find((c) => c.nome === n);
const naFila = () => relogios.filter((c) => c.fuso !== undefined && !c.semHora).map((c) => [c.curto || c.nome, c.segredo ? null : Math.round(horaDe(c) * 1e4) / 1e4]);
const parte = (h) => { h = mod(h, 24); return h < 6 || h >= 18 ? 'noite' : h < 11.5 ? 'manhã' : h <= 12.5 ? 'meio-dia' : 'tarde'; };
function escrever() {
  for (const c of relogios) {
    const h = horaDe(c), m = inteiras ? Math.floor(h + 1e-6) : Math.round(h * 60) / 60, t = c.segredo ? '?' : c.texto ?? (c.semHora ? '' : c.palavra ? parte(h) : hora(m) + (c.dia ? ` · ${diaDaSemana(m, fila.dia0 ?? 0)}` : ''));
    if (c.t !== t) { c.t = t; c.r.el.lastChild.textContent = t; }
  }
  fila.por(Object.fromEntries(naFila()));
}
const avulsos = []; const escrito = (l) => { avulsos.forEach(tira); avulsos.length = 0; for (const [t, classe, lat, lon, o] of l) avulsos.push(rotulo(t, classe, () => naBola(lat, lon, R * 1.02), o)); return avulsos; };
rotulo('Meio-dia', 'meiodia', () => naBola(clamp(daBola(cam.position).lat + 38, 25, 62), lonLuz(), R * 1.02), { vale: () => terra.linhaMeioDia.visible });
rotulo('Meia-noite', 'meianoite', () => naBola(clamp(daBola(cam.position).lat + 34, 20, 58), lonLuz() + 180, R * 1.02), { vale: () => terra.linhaMeiaNoite.visible });
// de que lado vem a luz: escrito fora do globo, porque o Sol está longe demais para caber na cena
const luz = $('luz'), centro = V(0, 0, 0), borda = V(0, 0, 0), dirSol = V(0, 0, 0); let ladoLuz = [1, 0], semLuz = false;
function mostrarLuz(w, h) {
  dirSol.copy(terra.U.uSol.value); const paraMim = dirSol.dot(proj.copy(cam.position).normalize()), q = cam.quaternion, x = dirSol.dot(proj.set(1, 0, 0).applyQuaternion(q)), y = dirSol.dot(proj.set(0, 1, 0).applyQuaternion(q)), n = Math.hypot(x, y);
  if (n > 0.12) ladoLuz = [x / n, y / n];
  const d = cam.position.length();
  centro.set(0, 0, 0).project(cam); borda.set(0, 1, 0).applyQuaternion(q).multiplyScalar(R / Math.sqrt(1 - (R / d) ** 2)).project(cam);
  const cx = (centro.x + 1) / 2 * w, cy = (1 - centro.y) / 2 * h, r = Math.abs(centro.y - borda.y) / 2 * h, cel = w < 900, t = paraMim > 0.86 ? (cel ? 'Sol atrás de você' : 'O Sol está atrás de você') : paraMim < -0.86 ? (cel ? 'Sol do outro lado' : 'O Sol está do outro lado da Terra') : 'Luz do Sol';
  const livreX = w < 900 ? w : w - 386; luz.hidden = semLuz || r > livreX * 0.62; if (luz.hidden) return;   // de perto, a luz não tem lado
  if (luz.dataset.t !== t) { luz.dataset.t = t; luz.lastElementChild.textContent = t; luz.firstElementChild.style.display = t === 'Luz do Sol' ? '' : 'none'; }
  const mx = luz.offsetWidth / 2 + 3, chaoY = w < 900 ? h * 0.56 - pe : h - pe;
  let x0 = cx + ladoLuz[0] * (r + mx + 5), y0 = cy - ladoLuz[1] * (r + 26);
  if (t !== 'Luz do Sol' || x0 < mx || x0 > livreX - mx || y0 < 84 || y0 > chaoY - 16) { const direita = t === 'Luz do Sol' && ladoLuz[0] > 0; x0 = direita ? livreX - mx - 6 : mx + 12; y0 = w < 900 ? (direita ? 74 : 50) : 92; }   // sem espaço ao lado do globo, vai para o canto do mesmo lado
  luz.firstElementChild.style.transform = `rotate(${Math.atan2(ladoLuz[1], -ladoLuz[0])}rad)`;   // a seta aponta do Sol para a Terra
  luz.style.transform = `translate(${x0.toFixed(1)}px, ${y0.toFixed(1)}px) translate(-50%, -50%)`;
}
// alvo grande em volta da cidade que deve chegar ao lugar pedido; com linha, o meridiano dela fica tracejado
let alvo = null; const rAlvo = rotulo('', 'alvo', () => alvo && naBola(alvo.lat, alvo.lon, R * 1.006), { vale: () => !!alvo }); rAlvo.el.innerHTML = '<i></i>';
const mirar = (c, ok = false, linha = true) => { alvo = c; terra.mirar(c && !ok && linha ? c.lon : null); rAlvo.el.classList.toggle('ok', ok); relogios.forEach((o) => { o.r.noAlvo = !!c; }); };
// dia, noite e amanhecer escritos na Terra
let comLuz = false; const latLuz = () => clamp(daBola(cam.position).lat - 34, -50, 40);
for (const [t, d, classe] of [['Dia', 24, 'dia'], ['Amanhecer', -90, 'aurora'], ['Noite', -112, 'noite'], ['Noite', 180, 'noite'], ['Noite', 120, 'noite'], ['Anoitecer', 90, 'aurora']]) rotulo(t, classe, () => naBola(latLuz() + (classe === 'noite' ? -9 : 9), lonLuz() + d, R * 1.01), { vale: () => comLuz && !abrindo });
// símbolo de mapa que anda numa rota: um ponto e o nome. a e b são [lat, lon]; ou a é uma função que devolve o lugar { lat, lon }
let viagem = null; const rViagem = rotulo('', 'viagem', () => viagem && (typeof viagem.a === 'function' ? naBola(viagem.a(viagem.k).lat, viagem.a(viagem.k).lon) : terra.entre(viagem.a, viagem.b, viagem.k).multiplyScalar(R)).multiplyScalar(1.004), { vale: () => !!viagem }); rViagem.el.innerHTML = '<i></i><span></span>';
const andar = (nome, a, b, k) => { viagem = nome ? { a, b, k } : null; if (nome) rViagem.el.lastChild.textContent = nome; };
let nomeZero = 'Greenwich 0°', lonZero = 0; const rZero = rotulo(nomeZero, 'zero', () => naBola(clamp(daBola(cam.position).lat - 40, -60, 30), lonZero, R * 1.02), { vale: () => terra.zero.visible && !!nomeZero });
let numeros = []; const numerar = (sim, lat = null, texto = (f) => (f === 12 ? '±12' : textoFuso(f))) => { numeros.forEach(tira); numeros = []; if (sim) for (let f = -11; f <= 12; f++) numeros.push(rotulo(texto(f), 'numero', () => naBola(lat ?? clamp(daBola(cam.position).lat - 26, -52, 40), f * 15, R * 1.01))); };

// ---------- andar: cada toque é uma casa na fileira e uma faixa acesa no globo ----------
let pas = null, fixos = [], segue = false;   // fixos: pulos já resolvidos, que ficam desenhados
const rPas = rotulo('', 'viagem voce', () => pas && naBola(pas.lat, pas.lon, R * 1.004), { vale: () => pas?.tipo === 'lugar' && !pas.semGlobo }); rPas.el.innerHTML = '<i></i><span></span>';
const faixa = (de, larg, alfa = 0.36) => terra.U.uFaixa.value.set(de, Math.min(360, larg), alfa);
// lugar: de e ate são nomes de cidades; n é o número de fusos quando o caminho não é o mais curto entre os dois números. graus: escreve a longitude no lugar da hora; semGlobo: só a fileira
function partir({ de, ate: para, n, graus = false, semGlobo = false, aoMover, aoParar }) {
  const a = relogio(de), b = relogio(para);
  pas = { tipo: 'lugar', a, b, f0: a.fuso, h0: horaDe(a), n: 0, v: 0, alvo: n ?? b.fuso - a.fuso, graus, semGlobo, aoMover, aoParar }; comecar();
}
// tempo: a partir da hora de uma cidade, contam-se as horas que passam
function contar({ de, horas, aoMover }) { const a = relogio(de); pas = { tipo: 'tempo', a, h0: horaDe(a), n: 0, v: 0, alvo: horas, aoMover }; comecar(); }
// solto: um alfinete que vai a qualquer casa, sem mostrar o caminho; null tira
function soltar(o) { if (!o) { parar(); return; } const a = relogio(o.de); pas = { tipo: 'solto', a, h0: horaDe(a), n: 0, v: 0, alvo: 0, aoMover: o.aoMover }; comecar(); }
function comecar() { fila.viajante({ h: pas.h0, casa: Math.floor(pas.h0 + 1e-6), nome: { lugar: 'Você', tempo: 'Relógio', solto: 'Chegada' }[pas.tipo], aoMover: (h) => { if (!pas) return; irAte(h - Math.floor(pas.h0 + 1e-6)); pas.aoMover?.(pas.h0 + pas.n); } }); mostrarPasso(); }
function irAte(n) { n = clamp(n, -24, 24); if (n === pas.n) return; pas.n = n; segue = pas.tipo === 'lugar'; som('select_001', 0.35); }
const pular = (d) => { irAte(pas.n + d); return pas.h0 + pas.n; };
// ajuda: um fuso por vez na direção certa; no tempo, conta todas as horas
const ajudar = () => { irAte(pas.tipo === 'tempo' ? pas.alvo : pas.n + Math.sign(pas.alvo - pas.n)); return [pas.h0 + pas.n, pas.n === pas.alvo]; };
function mostrarPasso() {
  const h = pas.h0 + pas.v, q = Math.round(pas.v); fila.mover(h, Math.floor(pas.h0 + 1e-6) + q);
  if (pas.tipo !== 'solto') fila.pulos([...fixos, { de: pas.h0, ate: h, tipo: pas.tipo, t: `+${q} h` }]); if (pas.tipo !== 'lugar' || pas.semGlobo) return;
  pas.lon = (pas.f0 + pas.v) * 15; pas.lat = lerp(pas.a.lat, pas.b.lat, clamp(pas.v / pas.alvo, 0, 1)); faixa(pas.v > 0 ? pas.f0 * 15 + 7.5 : (pas.f0 + pas.v) * 15 - 7.5, Math.abs(pas.v) * 15);   // só as faixas andadas: três pulos, três faixas
  rPas.el.lastChild.textContent = pas.graus ? textoLon(volta180((pas.f0 + q) * 15)) : hora(pas.h0 + q); rPas.el.lastChild.hidden = !q;   // na saída, a cidade já mostra a hora
}
// termina o caminho certo, mesmo que a resposta tenha sido escrita: os pulos ficam na fileira, e a cidade mostra a hora
async function chegar() {
  if (!pas) return; irAte(pas.alvo); segue = pas.tipo === 'lugar'; const p = pas; await ate(() => pas !== p || p.v === p.n); if (pas !== p) return;
  fixos.push({ de: p.h0, ate: p.h0 + p.alvo, tipo: p.tipo, t: `+${p.alvo} h` }); pas = null; fila.viajante(null); fila.pulos(fixos); if (p.b) p.b.segredo = false;
}
const parar = () => { pas = null; fixos = []; segue = false; fila.viajante(null); fila.pulos([]); faixa(0, 0, 0); };
const fixar = (...l) => { fixos.push(...l); fila.pulos(fixos); }, marcos = (l) => fila.pinos([...naFila().map(([nome, h]) => ({ nome, h })), ...l]);   // marcos: alfinetes que não são cidades do globo
// arma a fileira; null esconde. { de, ate, dia0, foco }
const porFila = (o) => { parar(); if (o) fila.armar(o); fila.mostrar(!!o); };
// o anel das horas sai do globo, estica e pousa em cima da fileira
async function abrirAnel(o, seg = 2.8) {
  caixaFila.style.transition = 'none'; caixaFila.style.opacity = 0; porFila(o); const c0 = daBola(cam.position); await olhar(c0.lat, c0.lon, 0, 0.8); const W = renderer.domElement.clientWidth, H = renderer.domElement.clientHeight, frente = V(0, 0, 0);
  const ponto = (x, y, d) => { const p = V(x / W * 2 - 1, 1 - y / H * 2, 0.5).unproject(cam).sub(cam.position); return p.multiplyScalar(d / p.dot(cam.getWorldDirection(frente))).add(cam.position); };
  abrindo = true;
  await animar(seg, (k) => { cam.updateMatrixWorld(); const l = fila.lugar(12), d = cam.position.length() * 0.6, c = ponto(l.x, l.y, d); terra.dobrarAnel(suave(k), lonLuz(), { centro: c, casa: ponto(l.x + l.w, l.y, d).distanceTo(c), alto: ponto(l.x, l.y + l.h, d).distanceTo(c), giro: cam.quaternion.clone() }); });
  caixaFila.style.transition = 'opacity .3s'; caixaFila.style.opacity = 1; await animar(0.35, () => {}); terra.anel.visible = abrindo = false;
}
let abrindo = false;

// ---------- toque e giro ----------
const raio = new THREE.Raycaster(), esfera = new THREE.Sphere(V(0, 0, 0), R);
const noGlobo = (ev) => { const b = renderer.domElement.getBoundingClientRect(), p = V(0, 0, 0); raio.setFromCamera(new THREE.Vector2((ev.clientX - b.left) / b.width * 2 - 1, 1 - (ev.clientY - b.top) / b.height * 2), cam); return raio.ray.intersectSphere(esfera, p) ? daBola(p) : null; };
let toque = null, puxando = false;
renderer.domElement.addEventListener('pointerdown', (ev) => { mexendo = true; segue = false; toque = [ev.clientX, ev.clientY]; const q = aoPuxar && noGlobo(ev); if (q && aoPuxar.perto(q)) { puxando = true; controles.enabled = false; aoPuxar.mover(q); } }, true);
addEventListener('pointermove', (ev) => { if (!puxando) return; const q = noGlobo(ev); if (q) aoPuxar?.mover(q); });
addEventListener('pointerup', (ev) => {
  if (toque && aoTocar && Math.hypot(ev.clientX - toque[0], ev.clientY - toque[1]) < 7 && ev.target === renderer.domElement) { const q = noGlobo(ev); if (q) aoTocar(q.lat, q.lon); }
  largar();
});
const largar = () => { mexendo = puxando = false; toque = null; controles.enabled = !animando; }; addEventListener('pointercancel', largar);
let empurra = 0, deVolta = 0;
for (const [id, s] of [['gira-l', 1], ['gira-o', -1]]) {
  const b = $(id); b.addEventListener('pointerdown', (e) => { empurra = s; mexendo = true; b.setPointerCapture(e.pointerId); });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, () => { empurra = 0; mexendo = false; });
  b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); rodar(s * 3); } }); b.addEventListener('contextmenu', (e) => e.preventDefault());
}
const rodar = (graus) => { const c = daBola(cam.position), d = cam.position.length(); cam.position.copy(naBola(c.lat, c.lon - graus, d)); };
const olharEmVolta = (s) => { soOlhar = s; $('olhar').setAttribute('aria-pressed', s); $('olhar').textContent = s ? 'Voltar a girar a Terra' : 'Só olhar em volta'; }; $('olhar').onclick = () => olharEmVolta(!soOlhar);
let destino = null, passouDe = '';   // destino: longitude em que o meio-dia deve parar
const girar = (sim, para = null, aviso1 = 'O alvo passou da linha. Volte um pouco.') => { girando = sim; destino = para; passouDe = aviso1; girado = 0; deVolta = 0; olharEmVolta(false); $('giro').hidden = !sim; ultimaLon = daBola(cam.position).lon; };
$('veloz').onclick = () => { veloz = veloz === 1 ? 2 : veloz === 2 ? 4 : 1; $('veloz').textContent = `Acelerar ${veloz}×`; $('veloz').setAttribute('aria-pressed', veloz > 1); };
const aviso = (t = '', tipo = 'aviso') => { if ($('recado').textContent !== t) { $('recado').textContent = t; $('recado').className = 'retorno ' + tipo; } };

aoQuadro.push((dt) => {
  if (empurra && !animando) {   // com destino, o botão para sozinho quando o meio-dia chega ao lugar
    const g = empurra * dt * 34, falta = destino === null || soOlhar ? 1e3 : volta180(lonLuz() - destino);
    if (Math.abs(falta) > 0.05) rodar(falta * g > 0 && Math.abs(g) > Math.abs(falta) ? falta : g);
  }
  if (Math.abs(alvoPe() - pe) > 0.5) { pe += (alvoPe() - pe) * Math.min(1, dt * 7); quadro.aplicar(); } else if (pe !== alvoPe()) { pe = alvoPe(); quadro.aplicar(); }
  if (cam.position.length() < 110) cam.position.setLength(110);
  if (desvio) { desvio *= Math.exp(-dt * 5); if (Math.abs(desvio) < 0.01) desvio = 0; }
  if (pas && pas.v !== pas.n) {
    const d = pas.n - pas.v, a = dt * (Math.abs(d) > 2 ? 2 + Math.abs(d) * 1.5 : 3.2); pas.v = Math.abs(d) <= a ? pas.n : pas.v + Math.sign(d) * a; mostrarPasso();
    if (pas.v === pas.n) { const p = pas; queueMicrotask(() => p.aoParar?.(p.n)); }
  }
  if (segue && !animando) {   // a câmera acompanha quem anda, quando ele se afasta do meio
    const c = daBola(cam.position), dl = volta180((pas ? pas.lon : c.lon) - c.lon), sobra = Math.abs(dl) - 38; if (sobra > 0.2) porCam(c.lat, c.lon + Math.sign(dl) * sobra * Math.min(1, dt * 6)); else if (!pas || pas.v === pas.n) segue = false;
  }
  const lon = daBola(cam.position).lon, dl = volta180(lon - ultimaLon); ultimaLon = lon;
  if (girando && !soOlhar && !animando && dl) {   // girar a Terra com o Sol parado é o mesmo que andar com a câmera e o Sol juntos
    const lado0 = lado(), f0 = destino === null ? 0 : volta180(lonLuz() - destino); utc -= dl / GRAUS_POR_HORA;
    const f1 = destino === null ? 0 : volta180(lonLuz() - destino);
    if (!empurra && f0 * f1 < 0 && Math.abs(f0) < 90 && Math.abs(f1) < 90) { rodar(f1); utc += f1 / GRAUS_POR_HORA; ultimaLon = daBola(cam.position).lon; controles._sphericalDelta.set(0, 0, 0); if (mexendo) controles.enabled = false; }   // o meio-dia cruzou o alvo: a Terra para ali, sem inércia, até o aluno soltar
    if (comLuz && alvo) { cam.position.applyAxisAngle(V(0, 1, 0), degToRad(lado0 - lado())); cam.lookAt(controles.target); ultimaLon = daBola(cam.position).lon; }
    girado -= dl; deVolta = dl > 0 ? deVolta + dl : Math.max(0, deVolta + dl * 2);
    const passou = destino === null ? 0 : -volta180(lonLuz() - destino);
    if (passou > 5 && passou < 60) aviso(passouDe); else if ($('recado').textContent === passouDe) aviso();
    if (deVolta > 12 && !(passou > 0 && passou < 60)) { aviso('Assim o Sol nasceria no oeste. A Terra gira de oeste para leste: arraste para a direita.'); deVolta = 12; } else if (deVolta === 0 && $('recado').textContent.startsWith('Assim')) aviso();
  }
  terra.hora(utc, utc + desvio); terra.passar(cam); terra.zero.rotation.y = degToRad(lonZero); if (terra.anel.visible && !abrindo) terra.dobrarAnel(0, lonLuz()); escrever();
  const w = renderer.domElement.clientWidth, h = renderer.domElement.clientHeight, livre = w < 900 ? w : w - 386; cam.updateMatrixWorld(); mostrarLuz(w, h);
  for (const r of rotulos) {
    const p = r.vale() && r.pos(); let ver = !!p;
    if (ver) { const f = p.dot(cam.position); ver = f > R * R * 1.01; }
    if (ver && /^(dia|noite|aurora)$/.test(r.classe)) ver = p.dot(cam.position) > (r.classe === 'aurora' ? 0.4 : 0.24) * p.length() * cam.position.length();   // na beirada ficariam por cima do contorno
    if (ver && r.classe === 'numero') ver = p.dot(cam.position) > 0.5 * p.length() * cam.position.length();   // na beirada os números se amontoam
    if (ver) { proj.copy(p).project(cam); const x = (proj.x + 1) / 2 * w, y = (1 - proj.y) / 2 * h; ver = proj.z < 1 && y > 24 && y < h - 6 && x > -40 && x < w + 40; if (ver) { const m = r.el.offsetWidth / 2 + 4; r.el.style.transform = `translate(${clamp(x, m, (x < livre ? livre : w) - m).toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, ${/desce/.test(r.el.className) ? (r.noAlvo ? '34px' : '10px') : /cidade/.test(r.el.className) ? `calc(-100% - ${r.noAlvo ? 34 : 9}px)` : '-50%'})`; } }
    if (r.ver !== ver) { r.ver = ver; r.el.style.visibility = ver ? 'visible' : 'hidden'; }
  }
});

// ---------- sons ----------
let comSom = true; const sons = {};
function som(n, volume) { const a = sons[n] ||= new Audio(`media/sons/${n}.ogg`); if (volume === 0) { a.pause(); return; } if (!comSom || document.hidden) return; a.volume = volume ?? 0.5; a.currentTime = 0; a.play().catch(() => {}); }
$('som').onclick = () => { comSom = !comSom; $('som').textContent = comSom ? 'Som ligado' : 'Som desligado'; $('som').setAttribute('aria-pressed', comSom); if (!comSom) Object.values(sons).forEach((a) => a.pause()); };
document.addEventListener('visibilitychange', () => { if (document.hidden) Object.values(sons).forEach((a) => a.pause()); });
$('recolher').addEventListener('click', () => { const r = document.body.classList.toggle('recolhido'); $('recolher').textContent = r ? 'Abrir ▴' : 'Recolher ▾'; });
painelMovel({ pc: '<b>Girar:</b> arraste a Terra. <b>Aproximar:</b> roda do mouse. <b>Hora:</b> toque em Oeste ou Leste, arraste o alfinete da fileira ou escreva na caixa.', celular: '<b>Girar:</b> arraste a Terra com um dedo. <b>Aproximar:</b> dois dedos. <b>Hora:</b> toque em Oeste ou Leste, toque numa casa da fileira ou escreva na caixa.' }, { fechado: true });

const chao = await criarChao(caixaChao, { tl, gl });
const doChao = (l) => { chao.mostrar(l, utc); };
const cena = {
  olhar, deLado, mirar, passar, andar, doChao, animar, girar, cidades, escrito, numerar, terra, aviso, som, corDoFuso, lerp, relogio, porHora, faixa, partir, contar, soltar, fixar, marcos, pular, ajudar, chegar, parar, abrirAnel, ate, porCam,
  fila: porFila, fileira: fila, pulos: (l) => fila.pulos([...fixos, ...l]), diaNoite: (s, nordeste = s) => { comLuz = s; terra.grupos.brasil.visible = s; terra.grupos.nordeste.visible = nordeste; terra.U.uNoite.value = s ? 0.09 : 0.3; },
  get utc() { return utc; }, get andou() { return pas ? pas.n : 0; }, girado: () => girado, solto: () => !mexendo && !animando, lonMeioDia: () => lonDoSol(utc),
  tocar: (f) => { aoTocar = f; }, puxar: (f) => { aoPuxar = f; if (!f) largar(); }, zero: (lon, nome) => { terra.zero.visible = lon !== null; if (lon !== null) { lonZero = lon; rZero.el.textContent = nomeZero = nome; } },
  faixas: (a) => { terra.U.uBandas.value = a; }, bordas: (a) => { terra.U.uBordas.value = a; }, destaque: (a = 99, b = 99) => { terra.U.uDest.value.set(a ?? 99, b ?? 99); }, corte: (lon, a = 0) => { terra.U.uCorte.value.set(lon, a); },
  anel: (s, marca = null) => { terra.anel.visible = s; if (s) terra.desenharAnel(marca); }, noite: (v) => { terra.U.uNoite.value = v; }, meioDia: (s) => { terra.linhaMeioDia.visible = s; }, luz: (s) => { semLuz = !s; }, semRota: () => { andar(null); terra.trilho(null); },
  limpar() {
    girar(false); aoTocar = null; cena.puxar(null); cidades([]); escrito([]); numerar(false); cena.faixas(0); cena.bordas(0); cena.destaque(); cena.corte(0); cena.anel(false); cena.zero(null); cena.noite(0.3); cena.meioDia(false); cena.luz(true);
    terra.declinacao(0); doChao(null); mirar(null); comLuz = false; cena.semRota(); terra.caminhos([]); terra.riscar([]); terra.manta.visible = false; for (const g in terra.grupos) terra.grupos[g].visible = false; aviso(); parar();
  },
};
porHora(7.65); cam.fov = LONGE; porCam(-4, lonDoSol(utc) - 62, longe());
addEventListener('resize', () => { if (!animando) quadro.aplicar(); });
const comTermos = termos(TERMOS);
const guarda = { ler: () => { try { return localStorage.getItem('lab3d-fusos-3') === '2'; } catch { return false; } }, por: () => { try { localStorage.setItem('lab3d-fusos-3', '2'); } catch { /* sem armazenamento */ } } };
const avisar = (evento, extra = {}) => window.parent?.postMessage({ lab: 'fusos', evento, ...extra }, '*');
if (depurar) window.__cena = Object.assign(cena, { cam, naBola, daBola });
setTimeout(() => { window.pronto = true; $('carga').remove(); }, 60);
const de = +(params.get('de') || (params.get('parte') === '2' ? 5 : 1)), jogo = { tocar: som, avisar, cena, guarda, marcar: (t) => comTermos(String(t).replace(/° ([OL])(?![\wà-ú])/g, '°\u00a0$1').replace(/\d\S* [+−÷×] \d\S*(?: horas)? = (?=\S)/g, (m) => m.replace(/ /g, '\u00a0'))) };
if (!params.has('treino') && !params.has('alem')) await etapas({ ...jogo, de });
await extras({ ...jogo, abrir: params.get('treino') || params.get('alem') || '' });
