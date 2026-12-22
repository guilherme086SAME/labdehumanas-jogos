// Um mapa para o Hu (P-6.8-W4 e E7): o aluno sobe da orla até olhar reto para baixo, vira a vista em mapa, escolhe o que fica nele e
// manda o Hu, que anda com o mapa que recebeu. A cena está em orla.js, o mascote em hu.js e as perguntas em etapas.js.
// Design: notas/design/3d-da-vista-ao-mapa.md. Metros; Leste = +X, Norte = -Z.
import * as THREE from 'three';
import { criarPalco } from '../../componentes/visualizador.js';
import { painelMovel, AJUDA_GIRAR } from '../../componentes/painel.js';
import { enquadrar } from '../../componentes/enquadrar.js';
import { criarOrla, FOLHA } from './orla.js';
import { criarHu } from './hu.js';
import { criarFolha, SIMBOLOS } from './folha.js';
import { etapas } from './etapas.js';

const params = new URLSearchParams(location.search), EM = (params.get('etapa') || 'mapear').endsWith('-m');
const $ = (id) => document.getElementById(id), V = (x, y, z) => new THREE.Vector3(x, y, z), rad = THREE.MathUtils.degToRad;
const { lerp, clamp } = THREE.MathUtils, suave = (k) => k * k * (3 - 2 * k), estreita = () => innerWidth < 900;

const palco = criarPalco($('palco'), { fundo: 0x9cc0e0, lente: 50, camera: [-100, 3, 125] });
const { cena, cam, controles, renderer, aoQuadro } = palco, quadro = enquadrar(palco), tela = renderer.domElement;
controles.enablePan = true; controles.screenSpacePanning = false;
const orla = await criarOrla({ palco }), hu = await criarHu({ gl: orla.gl, tl: orla.tl, cena, aoQuadro });

// ---------- som, aviso e tempo ----------
let comSom = true, rapido = 1;
const audios = {};
function som(nome, vol = 0.5) { if (!comSom) return; const a = (audios[nome] ??= new Audio(`media/sons/${nome}.ogg`)); a.currentTime = 0; a.volume = vol; a.play().catch(() => {}); }
$('som').onclick = () => { comSom = !comSom; $('som').textContent = comSom ? 'Som ligado' : 'Som desligado'; $('som').setAttribute('aria-pressed', comSom); };
const aviso = (t = '', c = 'aviso') => { $('recado').textContent = t; $('recado').className = 'retorno ' + c; };
$('veloz').onclick = () => { rapido = rapido === 1 ? 2 : rapido === 2 ? 4 : 1; $('veloz').textContent = `Acelerar ${rapido}×`; $('veloz').setAttribute('aria-pressed', rapido > 1); };
const fila = [];
const animar = (seg, f) => new Promise((r) => fila.push({ t: 0, seg, f, r }));
const pausa = (seg) => animar(seg, () => {});
aoQuadro.push((dt) => { for (const a of [...fila]) { a.t += dt * rapido; const k = Math.min(1, a.t / a.seg); a.f(k); if (k >= 1) { fila.splice(fila.indexOf(a), 1); a.r(); } } });
const ate = (f) => new Promise((r) => { const v = () => (f() ? r() : setTimeout(v, 120)); v(); });
const avisar = (evento, x = {}) => parent !== window && parent.postMessage({ lab: 'mapear', evento, ...x }, '*');

// ---------- as três alturas ----------
const CHAMINE = [V(0, 1, 0), V(0, 116, 0)];
let vista = 'rua', visitadas = new Set(['rua']), ocupado = false, perto = false;
const caixaMapa = new THREE.Box3(V(FOLHA.x0, 0, FOLHA.z0), V(FOLHA.x1, 1, FOLHA.z1));
// o que cada etapa liga e desliga
const est = { nomes: true, encontro: false, simbolo: 'estrela', inteiro: false, folha: false, regra: null, sabe: true, lista: ['lago', 'ruas', 'usina', 'pracas', 'predios', 'arvores', 'carros', 'sombras'] };
const caixaRota = new THREE.Box3(V(-125, 0, -165), V(205, 1, 150));
function lugar(v) {
  const e = estreita();
  if (v === 'rua') return { pos: V(-104, 3.2, 128), alvo: V(-22, 52, -6), fov: e ? 82 : 56 };
  if (v === 'folha') return vistaFolha();
  const antes = cam.fov, fov = v === 'lado' ? 38 : 7; cam.fov = fov;
  const w = v === 'lado' ? quadro.vista(V(-0.42, 0.62, 0.72), new THREE.Box3(V(-95, 0, -75), V(75, 70, 70)), 1) : quadro.vista(V(0, 1, 0.0006), e && !est.inteiro ? caixaRota : caixaMapa, 1);
  cam.fov = antes; return { pos: w.pos, alvo: w.alvo, fov };
}
const alturaDe = (l) => l.pos.distanceTo(l.alvo) * 2 * Math.tan(rad(l.fov) / 2);
function porCam(l) { cam.fov = l.fov; cam.position.copy(l.pos); controles.target.copy(l.alvo); cam.lookAt(l.alvo); limites(); }
function limites() { controles.minDistance = 0; controles.maxDistance = Infinity; controles.minPolarAngle = 0; controles.maxPolarAngle = vista === 'rua' ? 2.2 : 1.45; }
async function mover(l, seg = 2.6) {   // a lente fecha enquanto a câmera sobe: lá no alto a vista fica reta, como no mapa
  controles.enabled = false;
  const de = { alvo: controles.target.clone(), pos: cam.position.clone(), fov: cam.fov }, h0 = Math.log(alturaDe(de)), h1 = Math.log(alturaDe(l));
  const d0 = de.pos.clone().sub(de.alvo).normalize(), d1 = l.pos.clone().sub(l.alvo).normalize(), t0 = Math.log(Math.tan(rad(de.fov) / 2)), t1 = Math.log(Math.tan(rad(l.fov) / 2));
  await animar(seg, (k) => { k = suave(k); const t = Math.exp(lerp(t0, t1, k)); cam.fov = 2 * Math.atan(t) * 180 / Math.PI; controles.target.lerpVectors(de.alvo, l.alvo, k);
    cam.position.lerpVectors(d0, d1, k).normalize().multiplyScalar(Math.exp(lerp(h0, h1, k)) / (2 * t)).add(controles.target); cam.position.y = Math.max(cam.position.y, 2); cam.lookAt(controles.target); });
  porCam(l); controles.enabled = true;
}
aoQuadro.push(() => {
  const d = cam.position.distanceTo(controles.target); cam.near = perto ? 0.3 : vista === 'rua' && d < 400 ? 0.5 : clamp(d * 0.25, 1, 4000); cam.updateProjectionMatrix();
  if (cam.position.y < 1) cam.position.y = 1;
  cena.fog.near = 900 + (d > 1500 ? 60000 : 0); cena.fog.far = 15000 + (d > 1500 ? 90000 : 0);   // no alto a lente fecha e a câmera fica longe: sem névoa
});
async function ocupar(f) { if (ocupado) return; ocupado = true; botoes(); try { await f(); } finally { ocupado = false; botoes(); } }
const irPara = (v) => ocupar(async () => { aviso(); vista = v; visitadas.add(v); som('open_002', 0.3); await mover(lugar(v)); });

// ---------- vira mapa ----------
let mapa = false, mudou = false, falha = null;   // falha: o último tropeço do Hu; mudou: se o mapa já foi mexido depois dele
const NOMES = { lago: 'Lago', ruas: 'Ruas', usina: 'Usina', pracas: 'Praças', predios: 'Prédios', arvores: 'Árvores', carros: 'Carros', sombras: 'Sombras', paradas: 'Paradas de ônibus' };
const virarMapa = () => ocupar(async () => { aviso(); if (vista !== 'alto') { vista = 'alto'; await mover(lugar('alto'), 1.6); } som('open_002'); await animar(2.4, (k) => orla.virar(suave(k))); mapa = true; });
for (const [k, n] of Object.entries(NOMES)) {
  const b = Object.assign(document.createElement('button'), { type: 'button', className: 'bt coisa' }); b.dataset.coisa = k; b.setAttribute('aria-pressed', 'true');
  b.innerHTML = `<i aria-hidden="true"></i>${n}`; b.onclick = () => trocar(k); $('coisas').appendChild(b);
}
function trocar(k) {
  if (ocupado || !mapa || !pode.coisas) return;
  const s = !orla.noMapa[k]; orla.ligar(k, s); mudou = true; if (k === 'paradas') fl.desenhar('paradas', s && 'ponto'); if (est.auto) fl.legendaDe(orla.noMapa); som('select_001'); apagarTrilha(); aviso(); botoes();
}

// ---------- o caminho do Hu, por ruas e calçadas reais (OpenStreetMap) ----------
const P = (l) => l.map(([x, y]) => V(x, 0, -y));
const ROTA = P([[190, 142], [140, 121], [93, 101], [88, 82], [101, 50], [114, 15], [112, -1], [83, -11], [24, -31], [-9, -41], [-41, -51], [-74, -63], [-79, -92], [-80, -120]]);
const DESVIO = P([[-41, -51], [-56, -28], [-66, -17], [-90, -17]]);   // atrás da sombra, até a beira do lago
const SEM_LEGENDA = { erro: 'sem-legenda', rota: [...ROTA.slice(0, 9), V(5, 0, 14)], ver: [0, 0], texto: 'O Hu escolheu o ponto errado. Os dois pontos são iguais.', pino: 'Cadê você?' };
const parte = (i) => ROTA.slice(0, i + 1);
// o que faz o Hu se perder, na ordem em que ele encontra
const TROPECOS = [
  { erro: 'sem-ruas', conserto: 'Ponha as ruas de volta.', se: (m) => !m.ruas, rota: ROTA.slice(0, 2), curta: 0.2, texto: 'O Hu não sabe por onde andar.', pino: 'Por onde eu vou?' },
  { erro: 'carro-no-mapa', conserto: 'Tire o que não fica sempre no mesmo lugar.', se: (m) => m.carros, rota: parte(2), texto: 'O Hu procurou o carro vermelho do mapa. O carro já foi embora.', pino: 'Cadê o carro do mapa?' },
  { erro: 'sem-usina', conserto: 'Ponha a Usina de volta.', ver: [0, 0], se: (m) => !m.usina, rota: parte(8), texto: 'O Hu vê a Usina, mas não a acha no mapa. Ele não sabe onde está.', pino: 'Que lugar é este?' },
  { erro: 'sombra-no-mapa', conserto: 'Tire o que parece caminho, mas não é.', ver: [-300, -40], se: (m) => m.sombras, rota: [...parte(10), ...DESVIO.slice(1)], tarde: true, texto: 'O Hu pensou que a sombra da chaminé era um caminho.', pino: 'Cadê o caminho do mapa?' },
  { erro: 'sem-lago', conserto: 'Ponha o lago de volta.', ver: [-300, -90], se: (m) => !m.lago, rota: parte(11), texto: 'O Hu chegou ao lago, mas o mapa não mostra o lago. Ele acha que errou.', pino: 'Lago? No mapa não tem.' },
  { erro: 'arvores-no-mapa', conserto: 'Tire o que esconde o caminho.', se: (m) => m.arvores, rota: parte(12), texto: 'As árvores cobriram o caminho no mapa.', pino: 'Por onde eu sigo?' },
];
const ponto = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 1, 32), new THREE.MeshBasicMaterial({ color: 0xc4201a, toneMapped: false, depthTest: false, transparent: true })); ponto.renderOrder = 12;
const borda = new THREE.Mesh(new THREE.CylinderGeometry(8, 8, 1, 32), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, depthTest: false, transparent: true })); borda.renderOrder = 11;
const meta = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 5 : 12, a = i * Math.PI / 5; return new THREE.Vector2(Math.sin(a) * r, Math.cos(a) * r); }))).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x7a1fa2, toneMapped: false, depthTest: false, transparent: true }));
meta.renderOrder = 10; meta.position.copy(ROTA.at(-1)).setY(2); cena.add(ponto, borda, meta);
let trilha = null;
function apagarTrilha() { if (trilha) { cena.remove(trilha); trilha.geometry.dispose(); trilha = null; } porPonto(ROTA[0]); }
function porPonto(p) { ponto.position.set(p.x, 3, p.z); borda.position.set(p.x, 2.5, p.z); }
function tracar(l) {
  const c = new THREE.CurvePath(); for (let i = 0; i + 1 < l.length; i++) c.add(new THREE.LineCurve3(l[i], l[i + 1]));
  const n = Math.max(20, Math.round(c.getLength() / 3)), g = new THREE.TubeGeometry(c, n, 1.7, 5);
  trilha = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xc4201a, toneMapped: false, depthTest: false, transparent: true, opacity: 0.85 })); trilha.renderOrder = 9; trilha.position.y = 2; cena.add(trilha);
  return { c, ate: (k) => { g.setDrawRange(0, Math.floor(k * n) * 5 * 6); porPonto(c.getPointAt(k)); } };
}
porPonto(ROTA[0]);

const apagarEAcender = async (f) => { $('palco').classList.add('some'); $('rotulos').classList.add('some'); await new Promise((r) => setTimeout(r, 260)); f(); await new Promise((r) => setTimeout(r, 90)); $('palco').classList.remove('some'); $('rotulos').classList.remove('some'); };
let ficouEm = null, chegou = false, tentou = false, resultado = null, aoErrar = () => {};
function dePerto(p, dir, ver) {   // a câmera acha um lado sem parede nem árvore entre ela e o Hu
  const fim = p.clone().addScaledVector(dir, 2.6), y = orla.alturaDoChao(fim.x, fim.z), alvo = V(fim.x, y + 0.95, fim.z), frente = ver ? Math.atan2(fim.x - ver[0], fim.z + ver[1]) : Math.atan2(dir.x, dir.z);   // ver: o que precisa aparecer atrás do Hu
  let pos = null;
  for (const g of [...(ver ? [12, -12, 0] : []), 28, -28, 50, -50, 0, 75, -75, 110, -110, 150, 180]) { const a = frente + rad(g), q = V(fim.x + Math.sin(a) * 5.4, y + 2, fim.z + Math.cos(a) * 5.4); if (orla.livre(alvo, q) && orla.livre(alvo, q.clone().addScaledVector(q.clone().sub(alvo), 0.6))) { pos = q; break; } pos ??= q; }
  return { y, l: { pos, alvo, fov: estreita() ? 66 : 46 } };
}
const mandar = () => ocupar(async () => {
  aviso(); $('dica').hidden = true; apagarTrilha(); hu.g.visible = false; chegou = tentou = false;
  const t = est.folha ? (est.sabe ? null : SEM_LEGENDA) : TROPECOS.find((x) => x.se(orla.noMapa)), rota = t ? t.rota : ROTA;
  // do mapa para o lugar de verdade, um pouco mais tarde: os carros já saíram e o Sol andou
  orla.porSol('tarde'); orla.carros.forEach((m, i) => { m.userData.fora = i % 3 === 0; });
  await animar(1.6, (k) => { orla.virar(1 - suave(k)); orla.carros.forEach((m) => { if (m.userData.fora) m.visible = false; }); }); mapa = false; orla.porSol('tarde'); botoes();
  const f = tracar(rota), L = f.c.getLength() * (t?.curta ?? 1);
  await animar(clamp(L / 75, 0.8, 8), (k) => f.ate(suave(k) * (t?.curta ?? 1)));
  await pausa(0.4);
  const p = f.c.getPointAt(t?.curta ?? 1), dir = f.c.getTangentAt(t?.curta ?? 1).setY(0).normalize(), c = dePerto(p, dir, t ? t.ver : [-20, 0]);
  await apagarEAcender(() => {
    perto = true; trilha.visible = ponto.visible = borda.visible = meta.visible = false; hu.cara(t ? 1 : 0); hu.g.position.set(p.x, c.y, p.z); hu.g.visible = true; vista = 'perto'; porCam(c.l); sombraPerto(hu.g.position);
    controles.minDistance = 2.5; controles.maxDistance = 14; controles.maxPolarAngle = 1.55; controles.enabled = true; ficouEm = t ? { pino: t.pino, em: c.l.alvo.clone() } : { pino: 'Cheguei!', em: c.l.alvo.clone() }; botoes();
  });
  await hu.andar(dir, 2.6);
  if (t) { const s = V(-dir.z, 0, dir.x); for (const q of [1, -1]) { await hu.virar(hu.g.position.x + s.x * q + dir.x * 0.5, hu.g.position.z + s.z * q + dir.z * 0.5); await pausa(0.4); } }
  await hu.virar(cam.position.x, cam.position.z);
  resultado = t ? t.erro : 'chegou'; falha = (!est.folha && t) || null; mudou = false; tentou = true;
  if (t) { som('error_006'); aviso(t.texto, 'errado'); if (!est.folha) aoErrar(t.erro); } else { som('confirmation_002'); aviso('O Hu chegou à estrela.', 'certo'); chegou = true; }
});
function sombraPerto(p) {
  const c = palco.sol.shadow.camera, L = p ? 40 : 330, A = p ? 40 : 300, alvo = p || V(50, 0, 0), d = palco.sol.position.clone().sub(palco.sol.target.position);
  palco.sol.target.position.copy(alvo); palco.sol.target.updateMatrixWorld(); palco.sol.position.copy(alvo).add(d);
  Object.assign(c, { left: -L, right: L, top: A, bottom: -A }); c.updateProjectionMatrix(); palco.sol.shadow.normalBias = p ? 0.03 : 0.4; palco.sol.shadow.bias = p ? -0.00004 : -0.0006; renderer.shadowMap.needsUpdate = true;
}
aoQuadro.push(() => { if (perto && ocupado) renderer.shadowMap.needsUpdate = true; });
const voltarAoMapa = () => ocupar(async () => {
  aviso(); if (est.folha) apagarTrilha();
  await apagarEAcender(() => {
    perto = false; hu.g.visible = false; ficouEm = null; fl.papel.visible = false; sombraPerto(null); orla.porSol('manha'); orla.carros.forEach((m) => { m.userData.fora = false; }); orla.virar(0);
    vista = 'alto'; porCam(lugar('alto'));
  });
  await new Promise((r) => setTimeout(r, 120)); await animar(1, (k) => orla.virar(suave(k))); mapa = true;
});

// ---------- botões ----------
const pode = { subir: false, vistas: false, virar: false, coisas: false, mandar: false, entregar: false, girar: false };
const ORDEM = ['rua', 'lado', 'alto'];
function botoes() {
  const b = (id, mostra, trava = false) => { $(id).hidden = !mostra; $(id).disabled = ocupado || trava; };
  b('subir', pode.subir && vista !== 'alto' && !mapa); b('virar', pode.virar && !mapa && vista !== 'perto'); b('mandar', pode.mandar && (mapa || vista === 'folha'), !!falha && !mudou); b('entregar', pode.entregar && mapa, !!falha && !mudou); b('girar-e', pode.girar && vista === 'folha'); b('girar-d', pode.girar && vista === 'folha'); b('arrumar', vista === 'perto' && pode.mandar);
  $('vistas').hidden = !(pode.vistas && !mapa && vista !== 'perto'); document.querySelectorAll('[data-vista]').forEach((x) => { x.disabled = ocupado || !visitadas.has(x.dataset.vista); x.setAttribute('aria-pressed', x.dataset.vista === vista); });
  $('coisas').hidden = $('coisas-t').hidden = !(pode.coisas && mapa);
  const agora = pode.entregar && !ocupado && mapa ? (mudou ? 'Pronto? Toque em "Entregar o mapa".' : falha?.conserto || '') : !pode.mandar || ocupado || !pode.coisas ? '' : vista === 'perto' ? (falha ? 'Toque em "Voltar ao mapa".' : '') : mapa && falha && !mudou ? falha.conserto : mapa ? 'Agora toque em "Mandar o Hu".' : '';
  $('agora').textContent = agora; $('agora').hidden = !agora; document.querySelectorAll('[data-coisa]').forEach((x) => { x.hidden = !est.lista.includes(x.dataset.coisa); x.disabled = ocupado; x.setAttribute('aria-pressed', orla.noMapa[x.dataset.coisa]); });
  $('selo').textContent = vista === 'perto' || vista === 'folha' ? 'No lugar de verdade' : mapa ? 'Seu mapa' : { rua: 'Da calçada', lado: 'De cima e de lado', alto: 'Reto para baixo' }[vista]; 
}
$('subir').onclick = () => irPara(ORDEM[ORDEM.indexOf(vista) + 1]);
document.querySelectorAll('[data-vista]').forEach((x) => { x.onclick = () => irPara(x.dataset.vista); });
$('virar').onclick = virarMapa; $('mandar').onclick = () => (vista === 'folha' ? mandarFolha() : mandar()); $('entregar').onclick = entregar; $('girar-e').onclick = () => girar(30); $('girar-d').onclick = () => girar(-30); $('arrumar').onclick = voltarAoMapa;

// ---------- tocar na cena: achar a chaminé ----------
let aoTocar = null, baixo = null;
const naTela = (p) => { const v = p.clone().project(cam); return [(v.x + 1) / 2 * tela.clientWidth, (1 - v.y) / 2 * tela.clientHeight, v.z]; };
function naChamine(x, y) {
  const [a, b] = CHAMINE.map(naTela), dx = b[0] - a[0], dy = b[1] - a[1], k = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
  return Math.hypot(x - a[0] - k * dx, y - a[1] - k * dy) < (vista === 'alto' ? 22 : 26);
}
tela.addEventListener('pointerdown', (e) => { baixo = [e.clientX, e.clientY]; });
tela.addEventListener('pointerup', (e) => {
  if (!baixo || Math.hypot(e.clientX - baixo[0], e.clientY - baixo[1]) > 7 || ocupado) return;
  const r = tela.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
  const o = orla.apontar(new THREE.Vector2(x / r.width * 2 - 1, 1 - y / r.height * 2));
  if (aoTocar) aoTocar(est.encontro && Math.hypot(...naTela(meta.position).slice(0, 2).map((v, i) => v - [x, y][i])) < 26 ? 'encontro' : naChamine(x, y) ? 'chamine' : o?.coisa);
});

const fl = criarFolha({ palco, orla, naTela, estreita });

// ---------- rótulos ----------
const rotulos = [];
function rotulo(texto, classe, pos, vale) { const el = document.createElement('div'); el.className = 'rotulo ' + classe; el.textContent = texto; $('rotulos').appendChild(el); rotulos.push({ el, pos, vale }); return el; }
let marcou = false;
const deLonge = () => vista === 'alto' || vista === 'lado', noAlto = () => vista === 'alto';
rotulo('Chaminé', 'chamine', () => (noAlto() ? V(0, 2, 0) : V(0, 118, 0)), () => marcou && vista !== 'perto' && !mapa);
rotulo('Usina', 'lugar', () => V(-26, noAlto() ? 5 : 40, -26), () => deLonge() && est.nomes && (!mapa || orla.noMapa.usina));
rotulo('Guaíba', 'agua', () => (estreita() && noAlto() ? V(-88, 0, 42) : V(-135, 0, 20)), () => deLonge() && est.nomes && (!mapa || orla.noMapa.lago));
rotulo('Rua dos Andradas', 'via', () => V(238, 1, -166), () => noAlto() && est.nomes && pode.mandar && !estreita() && (!mapa || orla.noMapa.ruas));
rotulo('Hu', 'eu', () => ponto.position, () => noAlto() && pode.mandar);
rotulo('Você', 'meta', () => meta.position, () => noAlto() && est.nomes && pode.mandar);
rotulo('Usina', 'lugar', () => V(-30, 14, -6), () => vista === 'folha');
rotulo('Usina no mapa', 'nomapa', () => fl.papel.localToWorld(fl.noPapel(-30, -26)), () => vista === 'folha');
rotulo('N', 'nomapa', () => fl.seta.localToWorld(V(0, 0, -1.7)), () => vista === 'folha' && fl.seta.visible);
const elPino = rotulo('', 'pino', () => ficouEm.em.clone().add(V(0, 0.62, 0)), () => vista === 'perto' && !!ficouEm);
aoQuadro.push(() => {
  ponto.visible = borda.visible = pode.mandar && noAlto(); meta.visible = (pode.mandar || est.encontro) && noAlto() && est.simbolo === 'estrela'; if (trilha) trilha.visible = noAlto();
  fl.desenhos.visible = noAlto() && (mapa || est.folha); fl.arrumar(noAlto() && mapa);
  if (ficouEm) elPino.textContent = ficouEm.pino;
  cam.updateMatrixWorld();
  for (const r of rotulos) {
    const ok = r.vale(); if (!ok) { r.el.style.opacity = 0; continue; }
    const [x, y, z] = naTela(r.pos()), fora = z > 1 || x < 0 || y < 0 || x > tela.clientWidth || y > tela.clientHeight, cima = /eu|meta|pino|chamine/.test(r.el.className);
    r.el.style.opacity = fora ? 0 : 1; r.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, ${cima ? -170 : -50}%)`;
  }
});

// ---------- a folha no chão: girar até combinar com o lugar ----------
const AQUI = V(-40, 0, 110);
let giro = 150, pegou = null, combinou = false;
const vistaFolha = () => ({ pos: V(AQUI.x, AQUI.y + 5.6, AQUI.z + 11), alvo: V(AQUI.x, AQUI.y + 3.1, AQUI.z), fov: estreita() ? 82 : 50 })   // cabem a folha inteira e a Usina de verdade;
function porGiro(g) { giro = ((g + 540) % 360) - 180; fl.papel.rotation.y = rad(giro); }
const girar = (g) => ocupar(async () => { aviso(); som('select_001'); const de = giro; await animar(0.3, (k) => porGiro(de + g * suave(k))); porGiro(Math.round((de + g) / 5) * 5); });
const anguloEm = (e) => { const r = tela.getBoundingClientRect(), c = new THREE.Raycaster(), p = V(0, 0, 0); c.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam); if (!c.ray.intersectPlane(new THREE.Plane(V(0, 1, 0), -fl.papel.position.y), p)) return null; const d = p.sub(fl.papel.position); return d.length() < 3.8 ? Math.atan2(-d.z, d.x) * 180 / Math.PI : null; };
tela.addEventListener('pointerdown', (e) => { if (vista !== 'folha' || !pode.girar || ocupado) return; const a = anguloEm(e); if (a === null) return; pegou = { a, g: giro }; controles.enabled = false; aviso(); }, true);
addEventListener('pointermove', (e) => { if (!pegou) return; const a = anguloEm(e); if (a !== null) porGiro(pegou.g + a - pegou.a); });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { if (pegou) { pegou = null; controles.enabled = true; } });
const porHu = () => { hu.g.position.set(AQUI.x, orla.alturaDoChao(AQUI.x, AQUI.z - 3.4), AQUI.z - 3.4); hu.g.rotation.y = 0; };
const abrirFolha = () => ocupar(async () => {
  aviso(); apagarTrilha(); ponto.visible = borda.visible = false; fl.imprimir();
  await apagarEAcender(() => {
    orla.virar(0); mapa = false; perto = true; vista = 'folha'; AQUI.y = orla.alturaDoChao(AQUI.x, AQUI.z); fl.papel.position.set(AQUI.x, AQUI.y + 0.12, AQUI.z); fl.papel.visible = true; porGiro(150);
    hu.cara(0); porHu(); hu.g.visible = true; ficouEm = null; porCam(vistaFolha()); sombraPerto(AQUI); Object.assign(controles, { minDistance: 4, maxDistance: 20, maxPolarAngle: 1.5, enabled: true });
  });
});
const mandarFolha = () => ocupar(async () => {   // o Hu anda para onde a Usina do mapa aponta
  aviso(); const certo = Math.abs(giro) <= 20, a = rad(certo ? 0 : giro), d = V(-Math.sin(a), 0, -Math.cos(a));
  await hu.virar(hu.g.position.x + d.x, hu.g.position.z + d.z); await hu.andar(d, 3.4, 1.4);
  if (certo) { porGiro(0); combinou = true; som('confirmation_002'); aviso('O Hu foi para o lado da Usina.', 'certo'); return; }
  hu.cara(1); som('error_006'); aviso('O Hu foi para o lado errado. O mapa não estava virado como o lugar.', 'errado'); aoErrar('mapa-virado'); await pausa(1.6); hu.cara(0); porHu();
});

// ---------- mapas para outras pessoas ----------
const fotos = {};
let entregue = false;
function entregar() {
  const t = est.regra.find((x) => x.se(orla.noMapa)); mudou = false; falha = t || null;
  if (t) { som('error_006'); aviso(t.texto, 'errado'); aoErrar(t.erro); } else { som('confirmation_002'); aviso(); entregue = true; }
  botoes();
}
async function abrirMapa(ligadas, x = {}) {   // deixa o mapa na tela, só com o que a etapa pede
  await ate(() => !ocupado);
  if (vista === 'perto' || vista === 'folha') await voltarAoMapa(); else if (!mapa) { visitadas.add('alto'); await virarMapa(); }
  Object.assign(est, x); falha = null; mudou = entregue = false; apagarTrilha();
  for (const k of Object.keys(orla.noMapa)) if (orla.noMapa[k] !== ligadas.includes(k)) orla.ligar(k, ligadas.includes(k));
  fl.desenhar('paradas', orla.noMapa.paradas && 'ponto'); if (est.auto) fl.legendaDe(orla.noMapa); if (noAlto()) await ocupar(() => mover(lugar('alto'), 0.6)); botoes();
}
addEventListener('resize', () => { if (!ocupado && vista !== 'perto') setTimeout(() => porCam(lugar(vista)), 60); });

// ---------- começo ----------
const ajuda = painelMovel(AJUDA_GIRAR);
porCam(lugar('rua')); controles.enabled = true; botoes(); $('dica').hidden = true;
await new Promise((r) => setTimeout(r, 200)); $('carga').remove();
etapas({
  EM, de: params.has('depurar') ? +(params.get('de') || 1) : 1, tocar: som, avisar, ate, aviso,
  cena: {
    podeUsar: (x) => { Object.assign(pode, x); botoes(); }, pronta: () => !ocupado, vista: () => vista, mapa: () => mapa, irPara, virarMapa, voltarAoMapa,
    aoTocar: (f) => { aoTocar = f; }, marcar: (s) => { marcou = s; }, chegou: () => chegou, tentou: () => tentou, mandar, novoTeste: () => { chegou = tentou = false; }, aoErrar: (f) => { aoErrar = f; }, abrirMapa, estado: (x) => Object.assign(est, x), chamine: orla.chamine, desenhar: fl.desenhar, margem: fl.margem, legenda: fl.legenda, SIMBOLOS,
    abrirFolha, combinou: () => combinou, seta: (g) => { fl.seta.visible = true; fl.seta.rotation.y = rad(g); }, entregue: () => entregue,
    tirarFoto: (n) => { fotos[n] = fl.foto(undefined, 360, [meta]).toDataURL('image/webp', 0.8); }, foto: (n) => fotos[n],
  },
});
if (params.has('depurar')) window.__m = { fl, est, girar, get giro() { return giro; }, meta, orla, cam, controles, hu, irPara, virarMapa, mandar, voltarAoMapa, trocar, naTela, get vista() { return vista; }, get ocupado() { return ocupado; }, get resultado() { return resultado; }, rapido: (v) => { rapido = v; }, lugar, renderer };
window.pronto = true;
