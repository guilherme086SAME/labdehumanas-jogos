// Que horas são lá? (E9, fusos horários, EM): cena, relógios e régua. As telas ficam em etapas.js; as contas, em tempo.js; a Terra, em terra.js.
// Design: notas/design/3d-que-horas-sao-la.md. A vista do chão fica em chao.js. Dados: referencias/preparar_fusos.py.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { criarPalco } from '../../componentes/visualizador.js';
import { painelMovel } from '../../componentes/painel.js';
import { enquadrar } from '../../componentes/enquadrar.js';
import { reguaDupla } from '../../componentes/regua-dupla.js';
import { etapas, treino } from './etapas.js';
import { criarTerra, naBola, daBola, R, corDoFuso } from './terra.js';
import { criarChao } from './chao.js';
import { mod, lonDoSol, hora, textoFuso, GRAUS_POR_HORA } from './tempo.js';

const params = new URLSearchParams(location.search), $ = (id) => document.getElementById(id);
const depurar = params.has('depurar');
if (depurar) { window.__erros = ''; addEventListener('error', (e) => { window.__erros += e.message + ' | '; }); addEventListener('unhandledrejection', (e) => { window.__erros += String(e.reason?.stack || e.reason) + ' | '; }); }
const { clamp, lerp } = THREE.MathUtils, V = (x, y, z) => new THREE.Vector3(x, y, z);
const palco = criarPalco($('palco'), { fundo: 0x04070f, lente: 38, camera: [0, 60, 330] }), { cam, controles, renderer, aoQuadro } = palco;
renderer.shadowMap.enabled = false; controles.enablePan = false; controles.rotateSpeed = 0.5; controles.minPolarAngle = 0.35; controles.maxPolarAngle = Math.PI - 0.35;
cam.near = 5; cam.far = 4000; cam.updateProjectionMatrix();
const caixaRegua = $('regua'), caixaChao = $('chao'), quadro = enquadrar(palco, undefined, () => (caixaChao.hidden ? (caixaRegua.hidden ? 0 : caixaRegua.offsetHeight + 40) : caixaChao.offsetHeight + 24)), regua = reguaDupla(caixaRegua);
const tl = new THREE.TextureLoader(), gl = new GLTFLoader().setDRACOLoader(new DRACOLoader().setDecoderPath('../../vendor/three-0.170.0/addons/libs/draco/gltf/'));
const terra = await criarTerra({ tl, lugares: await (await fetch('dados/lugares.json')).json() });
palco.outraCena = terra.cena;

// ---------- tempo e animação ----------
let utc = 15, girando = false, soOlhar = false, animando = 0, mexendo = false, veloz = 1, girado = 0, aoTocar = null, relogios = [];
const ate = (cond) => new Promise((fim) => { const f = () => { if (!cond()) return; queueMicrotask(() => aoQuadro.splice(aoQuadro.indexOf(f), 1)); fim(); }; aoQuadro.push(f); });
const animar = async (seg, f) => { animando++; controles.enabled = false; await new Promise((fim) => { let k = 0; const p = (dt) => { if (k >= 1) return; k = Math.min(1, k + dt * veloz / seg); f(k); if (k >= 1) { queueMicrotask(() => aoQuadro.splice(aoQuadro.indexOf(p), 1)); fim(); } }; aoQuadro.push(p); }); animando--; controles.enabled = !animando; };
const suave = (k) => k * k * (3 - 2 * k), volta180 = (d) => mod(d + 180, 360) - 180;
const caixa = new THREE.Box3(V(-80, -80, -80), V(80, 80, 80)), longe = () => quadro.vista(V(0, 0, 1), caixa).pos.length() * (innerWidth < 900 ? 1.05 : 1);
const porCam = (lat, lon, d) => { cam.position.copy(naBola(clamp(lat, -68, 68), lon, d)); controles.target.set(0, 0, 0); cam.lookAt(0, 0, 0); ultimaLon = lon; };
let ultimaLon = 0;
async function olhar(lat, lon, dist = 0, seg = 1.4) {   // dist: 0 mostra a Terra inteira; outro valor é a parte dessa distância
  const de = daBola(cam.position), d0 = cam.position.length(), d1 = dist ? Math.min(longe(), innerWidth < 900 ? R + (dist - R) * 2.1 : dist) : longe(), dl = volta180(lon - de.lon), alvo0 = controles.target.clone();   // na tela estreita, sobe mais para caber a mesma largura
  controles.minDistance = 118; controles.maxDistance = longe() * 1.4; await animar(seg, (k) => { k = suave(k); porCam(lerp(de.lat, lat, k), de.lon + dl * k, lerp(d0, d1, k)); if (alvo0.lengthSq() > 1) { controles.target.copy(alvo0).multiplyScalar(1 - k); cam.lookAt(controles.target); } });
}
// a câmera fica a oeste do meio-dia: o Sol vem da direita, e a noite e o amanhecer ficam à esquerda. A Terra gira da esquerda para a direita
// com a cidade no escuro, ela olha mais de lado (62°); quando a cidade chega ao meio-dia, 45°: metade do caminho entre a cidade e a noite, para as duas aparecerem
// lente longa: a câmera vai para trás e enxerga quase metade da Terra, com a noite e o meio-dia na mesma vista
const lente = (g) => { if (cam.fov === g) return; cam.fov = g; cam.updateProjectionMatrix(); quadro.aplicar(); controles.maxDistance = longe() * 1.4; cam.position.setLength(longe()); };
const lado = () => (alvo ? 45 + 17 * suave(clamp(volta180(lonDoSol(utc) - alvo.lon) / 95, 0, 1)) : 54), deLado = (lat = -4, seg = 1.4) => olhar(lat, lonDoSol(utc) - lado(), 0, seg);
const porHora = (h) => { utc = h; terra.hora(utc); };
// leva a hora mundial até h; com junto, a câmera acompanha o Sol e a Terra é que parece girar
async function passar(h, seg = 2.5, { junto = false, durante } = {}) {
  const u0 = utc, c = daBola(cam.position), d = cam.position.length();
  await animar(seg, (k) => { const q = suave(k); porHora(lerp(u0, h, q)); if (junto) porCam(c.lat, c.lon - (utc - u0) * GRAUS_POR_HORA, d); durante?.(q); });
}

// ---------- relógios e rótulos ----------
const rotulos = [], proj = V(0, 0, 0);
function rotulo(texto, classe, pos, { vale = () => true, tocar } = {}) {
  const el = document.createElement(tocar ? 'button' : 'span'); el.className = 'rotulo ' + classe; el.textContent = texto; if (tocar) { el.type = 'button'; el.onclick = tocar; }
  $('rotulos').appendChild(el); const r = { el, pos, vale, classe }; rotulos.push(r); return r;
}
const tira = (r) => { r.el.remove(); const i = rotulos.indexOf(r); if (i >= 0) rotulos.splice(i, 1); };
// cidade: { nome, lat, lon, fuso (sem ele, hora do Sol), segredo, dias, desce }
function cidades(l) {
  relogios.forEach((c) => tira(c.r)); terra.pinar(l.filter((c) => !c.semPino).map((c) => [c.lat, c.lon, c.r || 1.5]));
  relogios = l.map((c) => { const o = { ...c }; o.r = rotulo('', 'cidade' + (c.desce ? ' desce' : ''), () => naBola(o.lat, o.lon, R * 1.02)); o.r.el.innerHTML = `<small></small><b></b>`; o.r.el.firstChild.textContent = c.nome; return o; });
  escrever(); return relogios;
}
const horaDe = (c) => utc + (c.fuso ?? c.lon / GRAUS_POR_HORA) + (c.verao || 0);
function escrever() {
  for (const c of relogios) { const h = horaDe(c), m = Math.round(h * 60) / 60, t = c.segredo ? '?' : c.semHora ? '' : hora(c.redondo ? Math.round(h * 60 / c.redondo) * c.redondo / 60 : m) + (c.dias ? ` · ${c.dias[clamp(Math.floor(m / 24 + 1e-6), 0, c.dias.length - 1)]}` : ''); if (c.t !== t) { c.t = t; c.r.el.lastChild.textContent = t; } }
}
const avulsos = []; const escrito = (l) => { avulsos.forEach(tira); avulsos.length = 0; for (const [t, classe, lat, lon, o] of l) avulsos.push(rotulo(t, classe, () => naBola(lat, lon, R * 1.02), o)); return avulsos; };
const rMeioDia = rotulo('Meio-dia', 'meiodia', () => naBola(clamp(daBola(cam.position).lat + 38, 25, 62), lonDoSol(utc), R * 1.02), { vale: () => terra.linhaMeioDia.visible });
rotulo('Meia-noite', 'meianoite', () => naBola(clamp(daBola(cam.position).lat + 34, 20, 58), lonDoSol(utc) + 180, R * 1.02), { vale: () => terra.linhaMeiaNoite.visible });
// de que lado vem a luz: escrito fora do globo, porque o Sol está longe demais para caber na cena
const luz = $('luz'), centro = V(0, 0, 0), borda = V(0, 0, 0), dirSol = V(0, 0, 0); let ladoLuz = [1, 0];
function mostrarLuz(w, h) {
  dirSol.copy(terra.U.uSol.value); const paraMim = dirSol.dot(proj.copy(cam.position).normalize()), q = cam.quaternion, x = dirSol.dot(proj.set(1, 0, 0).applyQuaternion(q)), y = dirSol.dot(proj.set(0, 1, 0).applyQuaternion(q)), n = Math.hypot(x, y);
  if (n > 0.12) ladoLuz = [x / n, y / n];
  const d = cam.position.length();
  centro.set(0, 0, 0).project(cam); borda.set(0, 1, 0).applyQuaternion(q).multiplyScalar(R / Math.sqrt(1 - (R / d) ** 2)).project(cam);
  const cx = (centro.x + 1) / 2 * w, cy = (1 - centro.y) / 2 * h, r = Math.abs(centro.y - borda.y) / 2 * h, t = paraMim > 0.93 ? 'O Sol está atrás de você' : paraMim < -0.93 ? 'O Sol está do outro lado da Terra' : 'Luz do Sol';
  const livreX = w < 900 ? w : w - 386; luz.hidden = semLuz || r > livreX * 0.62; if (luz.hidden) return;   // de perto, a luz não tem lado
  if (luz.dataset.t !== t) { luz.dataset.t = t; luz.lastElementChild.textContent = t; luz.firstElementChild.style.display = t === 'Luz do Sol' ? '' : 'none'; }
  const mx = luz.offsetWidth / 2 + 3, pe = !caixaChao.hidden ? caixaChao.offsetHeight + 30 : caixaRegua.hidden ? 20 : caixaRegua.offsetHeight + 30, chaoY = w < 900 ? h * 0.56 - pe : h - pe;
  let x0 = cx + ladoLuz[0] * (r + mx + 5), y0 = cy - ladoLuz[1] * (r + 26);
  if (t !== 'Luz do Sol' || x0 < mx || x0 > livreX - mx || y0 < 84 || y0 > chaoY - 16) { const direita = t === 'Luz do Sol' && ladoLuz[0] > 0; x0 = direita ? livreX - mx - 6 : mx + 12; y0 = w < 900 ? (direita ? 74 : 50) : 92; }   // sem espaço ao lado do globo, vai para o canto do mesmo lado
  luz.firstElementChild.style.transform = `rotate(${Math.atan2(ladoLuz[1], -ladoLuz[0])}rad)`;   // a seta aponta do Sol para a Terra
  luz.style.transform = `translate(${x0.toFixed(1)}px, ${y0.toFixed(1)}px) translate(-50%, -50%)`;
}
let semLuz = false;
// alvo grande em volta da cidade que deve chegar ao meio-dia
let alvo = null; const rAlvo = rotulo('', 'alvo', () => alvo && naBola(alvo.lat, alvo.lon, R * 1.006), { vale: () => !!alvo }); rAlvo.el.innerHTML = '<i></i>';
const mirar = (c, ok = false) => { alvo = c; terra.mirar(c && !ok ? c.lon : null); rAlvo.el.classList.toggle('ok', ok); relogios.forEach((o) => { o.r.noAlvo = !!c; }); };
// dia, noite e amanhecer escritos na Terra
let comLuz = false; const latLuz = () => clamp(daBola(cam.position).lat - 34, -50, 40);
for (const [t, d, classe] of [['Dia', 24, 'dia'], ['Amanhecer', -90, 'aurora'], ['Noite', -112, 'noite'], ['Noite', 180, 'noite'], ['Noite', 120, 'noite'], ['Anoitecer', 90, 'aurora']]) rotulo(t, classe, () => naBola(latLuz() + (classe === 'noite' ? -9 : 9), lonDoSol(utc) + d, R * 1.01), { vale: () => comLuz });
// símbolo de mapa que anda numa rota: um ponto e o nome
let viagem = null; const rViagem = rotulo('', 'viagem', () => viagem && terra.entre(viagem.a, viagem.b, viagem.k).multiplyScalar(R * 1.004), { vale: () => !!viagem }); rViagem.el.innerHTML = '<i></i><span></span>';
const andar = (nome, a, b, k) => { viagem = nome ? { a, b, k } : null; if (nome) rViagem.el.lastChild.textContent = nome; };
let nomeZero = 'Greenwich 0°', lonZero = 0; const rZero = rotulo(nomeZero, 'zero', () => naBola(-32, lonZero, R * 1.02), { vale: () => terra.zero.visible });
let numeros = []; // números das faixas
const faixas = (alfa, comNumeros = true, centro = null) => {
  terra.U.uBandas.value = alfa; numeros.forEach(tira); numeros = [];
  if (alfa && comNumeros) for (let f = -11; f <= 12; f++) numeros.push(rotulo(f === 12 ? '±12' : textoFuso(f), 'numero', () => naBola(centro ?? clamp(daBola(cam.position).lat - 26, -52, 40), f * 15, R * 1.01)));
};

// ---------- toque e giro ----------
renderer.domElement.addEventListener('pointerdown', (ev) => { mexendo = true; toque = [ev.clientX, ev.clientY]; }); let toque = null;
addEventListener('pointerup', (ev) => {
  if (toque && aoTocar && Math.hypot(ev.clientX - toque[0], ev.clientY - toque[1]) < 7 && ev.target === renderer.domElement) {
    const b = renderer.domElement.getBoundingClientRect(), raio = new THREE.Raycaster(), p = V(0, 0, 0);
    raio.setFromCamera(new THREE.Vector2((ev.clientX - b.left) / b.width * 2 - 1, 1 - (ev.clientY - b.top) / b.height * 2), cam);
    if (raio.ray.intersectSphere(new THREE.Sphere(V(0, 0, 0), R), p)) { const q = daBola(p); aoTocar(q.lat, q.lon); }
  }
  mexendo = false; toque = null;
});
addEventListener('pointercancel', () => { mexendo = false; toque = null; });
let empurra = 0, deVolta = 0;
for (const [id, s] of [['gira-l', 1], ['gira-o', -1]]) {
  const b = $(id); b.addEventListener('pointerdown', (e) => { empurra = s; mexendo = true; b.setPointerCapture(e.pointerId); });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, () => { empurra = 0; mexendo = false; });
  b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); rodar(s * 3); } }); b.addEventListener('contextmenu', (e) => e.preventDefault());
}
const rodar = (graus) => { const c = daBola(cam.position), d = cam.position.length(); cam.position.copy(naBola(c.lat, c.lon - graus, d)); };
$('olhar').onclick = () => { soOlhar = !soOlhar; $('olhar').setAttribute('aria-pressed', soOlhar); $('olhar').textContent = soOlhar ? 'Voltar a girar a Terra' : 'Só olhar em volta'; };
let destino = null;
const girar = (sim, ate = null) => { girando = sim; destino = ate; girado = 0; deVolta = 0; soOlhar = false; $('olhar').textContent = 'Só olhar em volta'; $('olhar').setAttribute('aria-pressed', false); $('giro').hidden = !sim; ultimaLon = daBola(cam.position).lon; };
$('veloz').onclick = () => { veloz = veloz === 1 ? 2 : veloz === 2 ? 4 : 1; $('veloz').textContent = `Acelerar ${veloz}×`; $('veloz').setAttribute('aria-pressed', veloz > 1); };
const aviso = (t = '', tipo = 'aviso') => { if ($('recado').textContent !== t) { $('recado').textContent = t; $('recado').className = 'retorno ' + tipo; } };

aoQuadro.push((dt) => {
  if (empurra && !animando) {   // com destino, o botão para sozinho quando o meio-dia chega à cidade
    const g = empurra * dt * 34, falta = destino === null || soOlhar ? 1e3 : volta180(lonDoSol(utc) - destino);
    if (Math.abs(falta) > 0.05) rodar(falta * g > 0 && Math.abs(g) > Math.abs(falta) ? falta : g);
  }
  if (cam.position.length() < 110) cam.position.setLength(110);
  const lon = daBola(cam.position).lon, dl = volta180(lon - ultimaLon); ultimaLon = lon;
  if (girando && !soOlhar && !animando && dl) {   // girar a Terra com o Sol parado é o mesmo que andar com a câmera e o Sol juntos
    const lado0 = lado(); utc -= dl / GRAUS_POR_HORA;
    if (comLuz && alvo) { cam.position.applyAxisAngle(V(0, 1, 0), THREE.MathUtils.degToRad(lado0 - lado())); cam.lookAt(controles.target); ultimaLon = daBola(cam.position).lon; }
    girado -= dl; deVolta = dl > 0 ? deVolta + dl : Math.max(0, deVolta + dl * 2);
    const passou = destino === null ? 0 : -volta180(lonDoSol(utc) - destino);
    if (passou > 5 && passou < 60) aviso('O alvo passou da linha. Volte um pouco.'); else if ($('recado').textContent.startsWith('O alvo passou')) aviso();
    if (deVolta > 12 && !(passou > 0 && passou < 60)) { aviso('Assim o Sol nasceria no oeste. A Terra gira de oeste para leste: arraste para a direita.'); deVolta = 12; } else if (deVolta === 0 && $('recado').textContent.startsWith('Assim')) aviso();
  }
  terra.hora(utc); terra.passar(cam); terra.zero.rotation.y = THREE.MathUtils.degToRad(lonZero); escrever();
  const w = renderer.domElement.clientWidth, h = renderer.domElement.clientHeight; cam.updateMatrixWorld(); mostrarLuz(w, h);
  for (const r of rotulos) {
    const p = r.vale() && r.pos(); let ver = !!p;
    if (ver) { const f = p.dot(cam.position); ver = f > R * R * 1.01; }
    if (ver && /^(dia|noite|aurora)$/.test(r.classe)) ver = p.dot(cam.position) > (r.classe === 'aurora' ? 0.4 : 0.24) * p.length() * cam.position.length();   // na beirada ficariam por cima do contorno
    if (ver && r.classe === 'numero') ver = p.dot(cam.position) > 0.5 * p.length() * cam.position.length();   // na beirada os números se amontoam
    if (ver) { proj.copy(p).project(cam); const x = (proj.x + 1) / 2 * w, y = (1 - proj.y) / 2 * h; ver = proj.z < 1 && y > 24 && y < h - 6 && x > -40 && x < w + 40; if (ver) { const m = r.el.offsetWidth / 2 + 4; r.el.style.transform = `translate(${clamp(x, m, w - m).toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, ${/desce/.test(r.el.className) ? (r.noAlvo ? '34px' : '10px') : /cidade/.test(r.el.className) ? `calc(-100% - ${r.noAlvo ? 34 : 9}px)` : '-50%'})`; } }
    if (r.ver !== ver) { r.ver = ver; r.el.style.visibility = ver ? 'visible' : 'hidden'; }
  }
});

// ---------- a régua: volta inteira (graus e horas) ou pedaço do mundo (longitude e hora) ----------
const VERM = '#c4201a', AZUL = '#1f6f9c', VERDE = '#2d7d46', ROXO = '#6b4fa0';
let faixaR = null;
const naRegua = {
  VERM, AZUL, VERDE, ROXO, regua,
  mostrar: (s) => { regua.mostrar(s); quadro.aplicar(); },
  volta(marcas = []) { naRegua.mostrar(true); regua.armar({ de: 0, ate: 360, nomes: ['Graus', 'Horas'], marcas: [{ v: 0, cima: '0°', baixo: '0h', forte: 1 }, { v: 360, cima: '360°', baixo: '24h', forte: 1 }, ...marcas] }); },
  hora1() { naRegua.mostrar(true); regua.armar({ de: 0, ate: 15, nomes: ['Graus', 'Minutos'], marcas: [...Array(16)].map((_, i) => ({ v: i, cima: i === 0 || i === 15 ? i + '°' : '', baixo: i === 0 ? '0' : i === 15 ? '60' : '', forte: i % 15 === 0 ? 1 : 0 })) }); },
  // pontos: [{ v, h (texto da hora), nome }]
  mundo(de, ate, pontos = []) {
    naRegua.mostrar(true); faixaR = [de, ate]; const t = []; for (let v = Math.ceil(de / 15) * 15; v <= ate; v += 15) t.push({ v, cima: v === 0 ? '0°' : Math.abs(v) + '°' + (v < 0 ? ' O' : ' L'), baixo: '' });
    regua.armar({ de, ate, nomes: ['← Oeste · longitude · Leste →', 'Hora'], marcas: t }); pontos.forEach((p) => naRegua.ponto(p));
  },
  ponto: ({ v, h = '', cor = VERM }) => regua.marcar({ v, cima: String(Math.abs(v)).replace('.', ',') + (v === 0 ? '°' : v < 0 ? '° O' : '° L'), baixo: h, forte: 2, cor }),
  passos: (l) => regua.caminhos(l),
};

// ---------- sons ----------
let comSom = true; const sons = {};
function som(n, volume) { const a = sons[n] ||= new Audio(`media/sons/${n}.ogg`); if (volume === 0) { a.pause(); return; } if (!comSom || document.hidden) return; a.volume = volume ?? 0.5; a.currentTime = 0; a.play().catch(() => {}); }
$('som').onclick = () => { comSom = !comSom; $('som').textContent = comSom ? 'Som ligado' : 'Som desligado'; $('som').setAttribute('aria-pressed', comSom); if (!comSom) Object.values(sons).forEach((a) => a.pause()); };
document.addEventListener('visibilitychange', () => { if (document.hidden) Object.values(sons).forEach((a) => a.pause()); });
$('recolher').addEventListener('click', () => { const r = document.body.classList.toggle('recolhido'); $('recolher').textContent = r ? 'Abrir ▴' : 'Recolher ▾'; });
painelMovel({ pc: '<b>Girar:</b> arraste a Terra. <b>Aproximar:</b> roda do mouse. <b>Número:</b> arraste a barra ou escreva na caixa.', celular: '<b>Girar:</b> arraste a Terra com um dedo. <b>Aproximar:</b> dois dedos. <b>Número:</b> arraste a barra ou escreva na caixa.' });

const chao = await criarChao(caixaChao, { tl, gl });
const doChao = (l) => { chao.mostrar(l, utc); quadro.aplicar(); };
const cena = {
  olhar, deLado, mirar, passar, andar, doChao, diaNoite: (s) => { comLuz = s; terra.grupos.brasil.visible = terra.grupos.nordeste.visible = s; terra.U.uNoite.value = s ? 0.09 : 0.3; lente(s ? 17 : 38); }, animar, girar, cidades, escrito, faixas, regua: naRegua, terra, aviso, som, corDoFuso, lerp,
  get utc() { return utc; }, porHora, relogio: (n) => relogios.find((c) => c.nome === n), girado: () => girado, solto: () => !mexendo && !animando,
  ate, tocar: (f) => { aoTocar = f; }, zero: (lon, nome) => { terra.zero.visible = lon !== null; if (lon !== null) { lonZero = lon; rZero.el.textContent = nomeZero = nome; } },
  faixa: (de, larg, alfa = 0.5) => terra.U.uFaixa.value.set(de, larg, alfa), destaque: (f) => { terra.U.uDest.value = f ?? 99; }, dia: (a) => { terra.U.uDia.value = a; terra.linhaMeiaNoite.visible = a > 0; },
  noite: (v) => { terra.U.uNoite.value = v; }, meioDia: (s) => { terra.linhaMeioDia.visible = s; semLuz = !s; }, lonMeioDia: () => lonDoSol(utc), semRota: () => { andar(null); terra.trilho(null); },
  limpar() { girar(false); aoTocar = null; cidades([]); escrito([]); faixas(0); cena.faixa(0, 0, 0); cena.destaque(null); cena.dia(0); cena.zero(null); cena.noite(0.14); cena.meioDia(true); terra.declinacao(0); doChao(null); mirar(null); comLuz = terra.grupos.brasil.visible = terra.grupos.nordeste.visible = false; lente(38); cena.semRota(); terra.caminhos([]); terra.manta.visible = false; for (const g in terra.grupos) terra.grupos[g].visible = false; aviso(); regua.caminhos([]); },
};
porHora(7.65); porCam(-4, lonDoSol(utc) - 62, longe()); naRegua.mostrar(false);
addEventListener('resize', () => { if (!animando) quadro.aplicar(); });
const guarda = { ler: () => { try { return localStorage.getItem('lab3d-fusos') === '2'; } catch { return false; } }, por: () => { try { localStorage.setItem('lab3d-fusos', '2'); } catch { /* sem armazenamento */ } } };
const avisar = (evento, extra = {}) => window.parent?.postMessage({ lab: 'fusos', evento, ...extra }, '*');
if (depurar) window.__cena = Object.assign(cena, { cam, naBola, daBola, porCam });
setTimeout(() => { window.pronto = true; $('carga').remove(); }, 60);
const de = +(params.get('de') || (params.get('parte') === '2' ? 4 : 1));
if (params.has('treino')) await treino({ tocar: som, avisar, cena });
else { await etapas({ EM: true, tocar: som, avisar, cena, de, guarda }); await treino({ tocar: som, avisar, cena }); }
