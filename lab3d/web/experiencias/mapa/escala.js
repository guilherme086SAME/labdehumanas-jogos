// Zoom de escalas (P-6.9-W5 e E10): folhas reais do IBGE sobre a mesa, alfinetes, régua e escala gráfica.
// Unidades: metros. A folha fica deitada em y = 0; Norte da folha = -Z. Design: notas/design/3d-zoom-de-escalas.md
import * as THREE from 'three';
import { criarPalco, carregarModelo, CELULAR } from '../../componentes/visualizador.js';
import { painelMovel, AJUDA_GIRAR } from '../../componentes/painel.js';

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
controles.enableRotate = false;
controles.screenSpacePanning = true;
controles.mouseButtons = { LEFT: THREE.MOUSE.PAN, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.PAN };
controles.touches = { ONE: THREE.TOUCH.PAN, TWO: THREE.TOUCH.DOLLY_PAN };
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
const cm1 = (x) => x.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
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

// ---------- câmera ----------
function irPara(alvoNovo, dist, dur = 0.8) {
  const de = controles.target.clone(), dirCam = cam.position.clone().sub(controles.target);
  const dist0 = dirCam.length(); dirCam.normalize();
  return animar(dur, (s) => {
    controles.target.lerpVectors(de, alvoNovo, s);
    cam.position.copy(controles.target).addScaledVector(dirCam, dist0 + (dist - dist0) * s);
  });
}
const dolly = (f) => {
  const d = cam.position.clone().sub(controles.target);
  const n = THREE.MathUtils.clamp(d.length() * f, controles.minDistance, controles.maxDistance);
  cam.position.copy(controles.target).addScaledVector(d.normalize(), n);
};
$('mais').onclick = () => dolly(0.75);
$('menos').onclick = () => dolly(1.33);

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
  $('opcoes').innerHTML = ''; $('bt-acao').hidden = true; $('bt-proxima').hidden = true;
}
const instrucao = (t) => { $('passo-i').textContent = t; };
function retorno(t, tipo = '') { const r = $('retorno'); r.textContent = t; r.className = 'retorno ' + tipo; }
function acao(texto, f) {
  const b = $('bt-acao'); b.textContent = texto; b.hidden = false; b.disabled = false; b.classList.add('chama');
  b.onclick = () => { b.hidden = true; b.classList.remove('chama'); f(); };
}
function proxima(f, texto = 'Próxima etapa') {
  const b = $('bt-proxima'); b.textContent = texto; b.hidden = false; b.onclick = () => { b.hidden = true; f(); };
}
function avisar(evento, extra = {}) { window.parent?.postMessage({ lab: LAB, evento, ...extra }, '*'); }
// escolha entre opções: cada uma {t, certa, explica, ao?}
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
        erros.push(o.erro); retorno(o.explica, 'errado'); o.ao?.();
      }
    };
    caixa.appendChild(b);
  }
}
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
  celular: '<b>Mover a vista:</b> arraste com um dedo. <b>Aproximar:</b> dois dedos, ou os botões + e −.',
  pc: '<b>Mover a vista:</b> arraste o fundo com o mouse. <b>Aproximar:</b> roda do mouse, ou os botões + e −.',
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
function irParaVista(pos, alvoNovo, dur) {
  const p0 = cam.position.clone(), a0 = controles.target.clone();
  return animar(dur, (s) => { cam.position.lerpVectors(p0, pos, s); controles.target.lerpVectors(a0, alvoNovo, s); });
}
async function verTerreno() {
  if (noTerreno) return;
  noTerreno = true;
  const t = await terreno(iFolha), den = t.f.denominador;
  guardado = {
    cam: cam.position.clone(), alvo: controles.target.clone(), arr: arrastaveis, rot: rotulos.splice(0),
    pinos: pinos.map((p) => p.position.clone()), faixa: faixa.visible, regua: regua.visible, linha: linhaCerta?.visible,
  };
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
  controles.enableRotate = true;
  controles.mouseButtons = { LEFT: THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.PAN };
  controles.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN };
  controles.maxPolarAngle = 1.4; controles.minDistance = 0.02;
  trocarAjuda(AJUDA_GIRAR);
}
async function voltarMesa() {
  if (!noTerreno || !guardado) return;
  const t = terrenos[iFolha];
  limparRotulos(); fios.splice(0).forEach((m) => { cena.remove(m); m.geometry.dispose(); });
  controles.enableRotate = false; controles.maxPolarAngle = Math.PI; controles.minDistance = 0.05;
  controles.mouseButtons = { LEFT: THREE.MOUSE.PAN, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.PAN };
  controles.touches = { ONE: THREE.TOUCH.PAN, TWO: THREE.TOUCH.DOLLY_PAN };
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
  guardado = null; noTerreno = false;
  $('terreno').textContent = 'Terreno'; $('terreno').setAttribute('aria-pressed', 'false');
}
$('terreno').onclick = () => (noTerreno ? voltarMesa() : verTerreno());
palco.aoQuadro.push(() => {   // as marcas pulsam devagar, para o olho achar
  const s = 1 + 0.18 * Math.sin(performance.now() / 260);
  for (const m of marcas) if (m) m.scale.set(s, 1, s);
});
function etapaMedir() {
  passo(1, 'Medir no mapa', 'Esta é uma folha de mapa do IBGE, de Florianópolis. As duas marcas mostram a Ponte Hercílio Luz e a Capela do Bom Jesus. Arraste o alfinete vermelho até a marca vermelha.');
  LUGAR.forEach((nome, k) => { marcarLugar(k); rotulo(nome, alvo(k), 'lugar'); });
  const dicas = [
    'Solte o alfinete vermelho dentro da marca vermelha, na ponte.',
    'Solte o alfinete azul dentro da marca azul, na capela.',
  ];
  const fim = () => {
    arrastaveis = [];
    instrucao('Os dois alfinetes estão no lugar. Toque em "Encostar a régua".');
    acao('Encostar a régua', () => {
      const cm = encostarRegua();
      tocar('open_002');
      retorno(`A régua marca ${cm1(cm)} cm de papel entre a ponte e a capela.`, 'certo');
      proxima(etapaGrafica);
    });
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
          instrucao('Agora arraste o alfinete azul até a marca azul, na capela.');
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
function pontoNaFaixa(xcm) {   // um traço da barra, em coordenadas do mundo
  const e = F().escala;
  const d = (xcm - e.zero_cm[0]) / 100, s = THREE.MathUtils.degToRad(e.inclinacao);
  const p = new THREE.Vector3(d * Math.cos(s), 0.001, d * Math.sin(s));
  faixa.updateMatrixWorld(true);
  return faixa.localToWorld(p);
}
function etapaGrafica() {
  passo(2, 'Escala gráfica', 'Embaixo da folha está a escala gráfica, recortada da mesma folha. Arraste a barra para cima da linha entre os alfinetes.');
  regua.visible = false;
  limparRotulos();   // os alfinetes já marcam os lugares; os nomes sairiam por cima dos quilômetros
  faixa.visible = true;
  arrastaveis = [{
    obj: faixa, pega: faixaMalha,
    solto: async () => {
      const zero = grupo.localToWorld(faixa.position.clone());
      const meio = pinos[0].position.clone().add(pinos[1].position).multiplyScalar(0.5);
      const perto = pinos.some((p) => zero.distanceTo(p.position) < 0.035);
      if (!perto && zero.distanceTo(meio) > 0.045) {
        retorno('Solte a barra mais perto da linha entre os dois alfinetes.', 'aviso'); return;
      }
      arrastaveis = [];
      await encaixarFaixa();
      tocar('confirmation_002');
      const [i, j] = ordemPinos();
      instrucao(`O zero da barra ficou no alfinete ${NOME_PINO[i]}. Conte os trechos até o ${NOME_PINO[j]}.`);
      const tracos = F().escala.tracos;
      for (const t of tracos) {
        await esperar(0.6);
        rotulo(`${t.metros / 1000} km`, pontoNaFaixa(t.x_cm), 'verde');
        tocar('select_001');
      }
      retorno(`Cabem ${tracos.length} trechos de 1 000 m entre os alfinetes: 3 km em linha reta.`, 'certo');
      await esperar(0.8);
      instrucao('Agora veja o lugar que esta folha representa.');
      acao('Ver o terreno', async () => {
        await verTerreno();
        $('terreno').hidden = false;
        instrucao(EM
          ? 'A mesma área da folha, com imagem de satélite e relevo, na escala da folha. Os alfinetes ficaram na ponte e na capela. Gire a vista para olhar o terreno.'
          : 'Este é o lugar que a folha mostra, numa foto de satélite com o relevo. Os alfinetes ficaram na ponte e na capela. Gire a vista para olhar.');
        retorno(EM
          ? 'A linha verde mede 3 km no terreno e 6 cm na folha. O relevo tem exagero vertical de 3 vezes.'
          : 'A linha verde tem 3 km no terreno e 6 cm na folha. O relevo está 3 vezes mais alto que o real, para aparecer melhor.', 'certo');
        acao('Voltar à mesa', async () => {
          await voltarMesa();
          instrucao('O botão "Terreno", no alto da tela, mostra o lugar de novo quando você quiser.');
          retorno('');
          proxima(EM ? etapaNumericaEM : etapaNumerica);
        });
      });
    },
  }];
}

// ---------- etapa 3: escala numérica ----------
function etapaNumerica() {
  passo(3, 'Escala numérica', 'No canto da folha está escrito "Escala 1:50 000": 1 cm no papel vale 50 000 cm no terreno. A régua marcou 6 cm. Qual é a distância real da ponte até a capela?');
  limparRotulos();
  faixa.visible = false;
  encostarRegua();
  const papel = (km) => km * 100000 / 50000 / 100;   // raio no papel, em metros
  opcoes([
    { t: '3 km', certa: true, explica: 'Certo. A reta verde mede 3 km no terreno.' },
    { t: '300 m', erro: 'zero-a-menos', explica: '300 m seriam só 0,6 cm nesta folha: o círculo nem chega à capela. Faltou um zero: 6 × 50 000 = 300 000 cm, e 300 000 cm são 3 000 m.',
      ao: () => { apagarMarcas(); desenharCirculo(papel(0.3)); } },
    { t: '30 km', erro: 'zero-a-mais', explica: '30 km seriam 60 cm nesta folha: o círculo passa da borda da mesa. 300 000 cm são 3 000 m, ou 3 km.',
      ao: () => { apagarMarcas(); desenharCirculo(papel(30)); irPara(CENTRO.clone().multiplyScalar(2), CELULAR ? 1.4 : 1.05); } },
    { t: '300 km', erro: 'sem-converter', explica: '300 km nem cabem na mesa: seriam 6 metros de papel. 300 000 é a conta em centímetros; ainda falta passar para metros e quilômetros.',
      ao: () => { apagarMarcas(); } },
  ], () => {
    apagarMarcas(); desenharLinha();
    irPara(CENTRO, DIST);
    $('conta').textContent = '6 cm × 50 000 = 300 000 cm = 3 000 m = 3 km';
    proxima(etapaAfastar);
  });
}

// ---------- etapa 4: afastar ----------
async function trocarFolha(i) {
  if (noTerreno) await voltarMesa();
  matFolha.opacity = 1;
  await animar(0.25, (s) => { matFolha.opacity = 1 - s * 0.85; });
  iFolha = i; matFolha.map = texFolha[i]; matFolha.needsUpdate = true;
  montarFaixa(i);
  const de = pinos.map((p) => p.position.clone());
  const para = [alvo(0).setY(0), alvo(1).setY(0)];
  await animar(0.45, (s) => {
    matFolha.opacity = 0.15 + 0.85 * s;
    pinos.forEach((p, k) => p.position.lerpVectors(de[k], para[k], s));
  });
  $('selo').textContent = 'Folha 1:' + F().denominador.toLocaleString('pt-BR').replace(/\./g, ' ');
  return encostarRegua();
}
function etapaAfastar() {
  passo(4, 'Afastar', 'Toque em "Afastar" para trocar a folha por outra, do mesmo lugar, em escala menor.');
  apagarMarcas();
  const textos = [
    null,
    (cm) => `Folha 1:250 000. A mesma reta mede ${cm1(cm)} cm. A ponte virou um traço, e aparecem as cidades vizinhas. Toque em "Terreno" para ver quanto lugar cabe nesta folha.`,
    (cm) => `Folha 1:1 000 000. A mesma reta mede ${cm1(cm)} cm. Florianópolis virou uma mancha amarela. Toque em "Terreno" e procure a folha 1:250 000 dentro desta.`,
  ];
  const afastar = async () => {
    if (noTerreno) await voltarMesa();
    const cm = await trocarFolha(iFolha + 1);
    retorno(textos[iFolha](cm), 'aviso');
    if (iFolha < 2) acao('Afastar', afastar);
    else pergunta();
  };
  acao('Afastar', afastar);
  const pergunta = () => {
    instrucao('As três folhas têm o mesmo tamanho de papel. Qual destas escalas é maior?');
    opcoes([
      { t: '1:50 000', certa: true, explica: 'Certo. Na 1:50 000 a reta tem 6 cm e cabe muito detalhe. Escala grande mostra pouca área com muito detalhe; escala pequena mostra muita área com pouco detalhe.' },
      { t: '1:1 000 000', erro: 'numero-maior', explica: '1 000 000 é o número maior, mas a escala é uma fração: 1/1 000 000 é bem menor que 1/50 000. Veja a primeira folha de novo: lá a mesma reta tinha 6 cm.',
        ao: async () => { await trocarFolha(0); } },
      { t: 'São iguais, só muda o papel', erro: 'escalas-iguais', explica: 'O papel tem o mesmo tamanho, mas a mesma reta mediu 6 cm, 1,2 cm e 0,3 cm. A escala é a relação entre o papel e o terreno, e ela mudou de uma folha para outra.' },
    ], async () => {
      if (iFolha !== 0) await trocarFolha(0);
      proxima(etapaAmpliar);
    });
  };
}

// ---------- EM, etapa 3: a conta com lacunas ----------
const numero = (t) => Number(String(t).trim().replace(/[\s.]/g, '').replace(',', '.'));
function etapaNumericaEM() {
  passo(3, 'Escala numérica', 'No canto da folha está escrito "Escala 1:50 000". Complete a conta da distância real entre a ponte e a capela e toque em "Conferir".');
  limparRotulos();
  faixa.visible = false;
  encostarRegua();
  const campo = (id, rot) => `<input id="${id}" inputmode="decimal" autocomplete="off" aria-label="${rot}">`;
  $('opcoes').innerHTML = `<div class="lacunas">${campo('l-cm', 'Centímetros na folha')} cm × ${campo('l-den', 'Denominador da escala')}
    = ${campo('l-res', 'Resultado em centímetros')} cm = ${campo('l-km', 'Distância em quilômetros')} km</div>`;
  total++;
  let errou = false;
  const papel = (km) => km * 100000 / 50000 / 100;
  const errar = (id, codigo, texto, ao) => {
    errou = true; if (!erros.includes(codigo)) erros.push(codigo);
    $(id).classList.add('errado'); $(id).focus(); tocar('error_006'); retorno(texto, 'errado'); ao?.();
  };
  const b = $('bt-acao'); b.textContent = 'Conferir'; b.hidden = false; b.classList.add('chama');
  b.onclick = () => {
    document.querySelectorAll('.lacunas input').forEach((x) => x.classList.remove('errado'));
    const cm = numero($('l-cm').value), den = numero($('l-den').value), res = numero($('l-res').value), km = numero($('l-km').value);
    if (Math.abs(cm - 6) > 0.05) return errar('l-cm', 'leitura-regua', 'Comece pela régua: ela marca 6,0 cm de papel entre os alfinetes.');
    if (den !== 50000) return errar('l-den', 'denominador', 'Na escala 1:50 000, o número depois dos dois-pontos é o denominador: 1 cm da folha vale 50 000 cm do terreno.');
    if (res !== 300000) return errar('l-res', 'multiplicacao', 'Confira a multiplicação: 6 × 50 000 = 300 000.');
    if (km === 3) {
      b.hidden = true; b.classList.remove('chama');
      document.querySelectorAll('.lacunas input').forEach((x) => { x.disabled = true; x.classList.add('certo'); });
      tocar('confirmation_002');
      if (!errou) { certas++; avisar('acerto'); }
      apagarMarcas(); desenharLinha();
      irPara(CENTRO, DIST);
      retorno('Certo. A reta verde mede 3 km no terreno.', 'certo');
      $('conta').textContent = '6 cm × 50 000 = 300 000 cm = 3 000 m = 3 km';
      proxima(etapaAfastarEM);
      return;
    }
    if (km === 0.3) return errar('l-km', 'zero-a-menos', '0,3 km são 300 m, que nesta folha dariam só 0,6 cm: o círculo nem chega à capela. 100 000 cm formam 1 km, então 300 000 cm são 3 km.',
      () => { apagarMarcas(); desenharCirculo(papel(0.3)); });
    if (km === 30) return errar('l-km', 'zero-a-mais', '30 km dariam 60 cm nesta folha: o círculo passa da borda da mesa. 300 000 cm ÷ 100 000 = 3 km.',
      () => { apagarMarcas(); desenharCirculo(papel(30)); irPara(CENTRO.clone().multiplyScalar(2), CELULAR ? 1.4 : 1.05); });
    if (km === 300 || km === 3000 || km === 300000) return errar('l-km', 'sem-converter', 'Esse número ainda não está em quilômetros. Divida os centímetros por 100 para ter metros e os metros por 1 000 para ter quilômetros.', () => apagarMarcas());
    return errar('l-km', 'conversao', 'Para passar de centímetros a quilômetros, divida por 100 000 (100 cm em 1 m, 1 000 m em 1 km).');
  };
}

// ---------- EM, etapa 4: duas folhas lado a lado ----------
const grupo2 = new THREE.Group();
const matFolha2 = new THREE.MeshStandardMaterial({ map: texFolha[1], roughness: 0.92, transparent: true, opacity: 0 });
const folha2 = new THREE.Mesh(folha.geometry, matFolha2);
folha2.receiveShadow = true;
grupo2.add(folha2);
grupo2.position.copy(CELULAR ? new THREE.Vector3(0, 0.0004, A / 100 + 0.035) : new THREE.Vector3(L / 100 + 0.025, 0.0004, 0));
grupo2.visible = false;
cena.add(grupo2);
const pinos2 = pinos.map((p) => { const c = p.clone(); c.visible = false; cena.add(c); return c; });
const regua2 = regua.clone(); regua2.visible = false; cena.add(regua2);
function etapaAfastarEM() {
  passo(4, 'Duas folhas', 'Toque em "Abrir a outra folha" para pôr ao lado uma folha do mesmo lugar, em escala 1:250 000.');
  apagarMarcas();
  acao('Abrir a outra folha', async () => {
    if (noTerreno) await voltarMesa();
    $('terreno').hidden = true;
    tocar('open_002');
    const f2 = dados.folhas[1];
    grupo2.visible = true;
    pinos2.forEach((p, k) => { p.visible = true; p.position.copy(grupo2.localToWorld(local(k === 0 ? f2.ponte_cm : f2.capela_cm)).setY(0)); });
    // as duas folhas à esquerda do painel (no celular, acima dele)
    const meio = grupo2.position.clone().setY(0).multiplyScalar(0.5).add(CELULAR ? new THREE.Vector3(0, 0, 0.12) : new THREE.Vector3(0.1, 0, 0.01));
    irPara(meio, CELULAR ? 1.05 : 0.6, 1.0);
    await animar(1.0, (s) => { matFolha2.opacity = s; });
    rotulo('1:50 000', mundo([1.6, 0.4]));
    rotulo('1:250 000', grupo2.localToWorld(local([1.8, 0.4])));
    const cm2 = encostarRegua(regua2, pinos2);
    retorno(`Na folha 1:250 000 a mesma reta mede ${cm1(cm2)} cm: 1,2 cm × 250 000 = 300 000 cm = 3 km. A distância real é a mesma; no papel ela ocupa um quinto do espaço.`, 'aviso');
    instrucao('Qual das duas folhas está na escala maior?');
    opcoes([
      { t: '1:50 000', certa: true, explica: 'Certo: 1/50 000 é uma fração maior que 1/250 000. A escala grande cobre área pequena com mais detalhe. Na escala pequena o IBGE simplifica o desenho, apaga ruas e junta quadras: é a generalização cartográfica.' },
      { t: '1:250 000', erro: 'numero-maior', explica: '250 000 é o número maior, mas a escala é a fração 1/250 000, menor que 1/50 000. A mesma reta ocupa 6 cm numa folha e 1,2 cm na outra.' },
      { t: 'As duas, porque a distância real é a mesma', erro: 'escalas-iguais', explica: 'A distância real é a mesma, 3 km, mas ocupa 6 cm numa folha e 1,2 cm na outra. Escala é essa relação entre o papel e o terreno, e ela muda de uma folha para outra.' },
    ], () => proxima(() => {
      grupo2.visible = false; regua2.visible = false; pinos2.forEach((p) => { p.visible = false; });
      limparRotulos();
      irPara(CENTRO, DIST);
      etapaAmpliar();
    }));
  });
}

// ---------- etapa 5: ampliar a folha ----------
async function etapaAmpliar() {
  if (noTerreno) await voltarMesa();
  $('terreno').hidden = true;
  passo(5, 'Ampliar a folha', 'Uma cópia a 200% dobra o tamanho de tudo o que está impresso na folha, a escala gráfica também. Toque em "Ampliar a folha".');
  regua.visible = false;
  faixa.visible = true;
  encaixarFaixa();
  acao('Ampliar a folha', async () => {
    tocar('open_002');
    irPara(CENTRO.clone().multiplyScalar(1.9).add(new THREE.Vector3(-0.01, 0, 0.01)), CELULAR ? 0.9 : 0.62, 1.0);
    const b0 = bussola.position.clone(), b1 = b0.clone().add(new THREE.Vector3(-0.03, 0, -0.1));
    await animar(1.0, (s) => {
      bussola.position.lerpVectors(b0, b1, s);   // a cópia cresce e a bússola sai de cima dela
      grupo.scale.setScalar(1 + s);
      pinos.forEach((p, k) => p.position.copy(alvo(k).setY(0)));
    });
    const cm = encostarRegua();
    retorno(`A régua agora marca ${cm1(cm)} cm. No canto da cópia continua escrito "Escala 1:50 000".`, 'aviso');
    // a régua sai de cima da barra, e os trechos da barra ampliada aparecem
    await esperar(2.5);
    regua.visible = false;
    for (const t of F().escala.tracos) { rotulo(`${t.metros / 1000} km`, pontoNaFaixa(t.x_cm), 'verde'); }
    if (EM) {
      instrucao('A cópia tem o dobro do tamanho da folha. Qual é a escala numérica da cópia?');
      opcoes([
        { t: '1:25 000', certa: true, explica: 'Certo. Os 12 cm da cópia valem os mesmos 3 km, ou 300 000 cm, e 300 000 ÷ 12 = 25 000. Ampliar o mapa aumenta a escala: o denominador cai pela metade.' },
        { t: '1:100 000', erro: 'denominador-dobrado', explica: 'O mapa dobrou, mas o denominador vai no sentido contrário. Com 1:100 000, os 12 cm dariam 12 km. Se 3 km cabem em 12 cm, 1 cm vale 25 000 cm.' },
        { t: '1:50 000', erro: 'numerica-na-copia', explica: '12 cm × 50 000 = 600 000 cm = 6 km, o dobro dos 3 km reais. O "1:50 000" impresso só vale no tamanho original da folha; a barra, sim, cresceu junto.' },
      ], () => { $('conta').textContent = '300 000 cm ÷ 12 cm = 25 000 → 1:25 000'; terminar(); });
      return;
    }
    instrucao('Qual escala ainda dá a distância certa da ponte até a capela?');
    opcoes([
      { t: 'A escala gráfica (a barra)', certa: true, explica: 'Certo. A barra cresceu junto com o mapa: entre os alfinetes ainda cabem 3 trechos de 1 000 m, 3 km.' },
      { t: 'A escala numérica (1:50 000)', erro: 'numerica-na-copia', explica: 'Pela numérica: 12 cm × 50 000 = 600 000 cm = 6 km, o dobro dos 3 km de verdade. O "1:50 000" só vale no tamanho em que a folha foi impressa.' },
      { t: 'As duas', erro: 'numerica-na-copia', explica: 'A barra continua certa, mas a numérica não: 12 cm × 50 000 dá 6 km, o dobro da distância real.' },
    ], terminar);
  });
}

function terminar() {
  $('barra').style.width = '100%';
  $('frase').textContent = EM
    ? 'Escala é a razão entre o papel e o terreno. Quanto menor o denominador, maior a escala e mais detalhe numa área menor. Numa cópia ampliada ou reduzida, só a escala gráfica acompanha o mapa.'
    : 'Escala é a relação entre o tamanho no papel e o tamanho no terreno. A régua mede a linha reta; o caminho pelas ruas é mais longo, como no vale.';
  avisar('fim', { certas, total, erros });
}

if (EM) $('selo').textContent = 'Folha 1:50 000 · EM';
etapaMedir();

// ?cena=<nome>: faz sozinho as ações até um ponto da experiência, para os quadros de revisão
// espera uma condição (a cena pesada anda mais devagar que o relógio quando a janela não aparece)
const quando = (f, max = 30) => new Promise((ok) => { const t0 = performance.now(); const v = () => (f() || performance.now() - t0 > max * 1000 ? ok() : setTimeout(v, 100)); v(); });
const visivel = (id) => quando(() => !$(id).hidden);
async function simular(ate) {
  const ordem = ['medida', 'grafica', 'terreno', 'mesa', 'erro30', 'numerica', 'afastar1', 'terreno250', 'afastar2', 'terreno1m', 'ampliar', 'fim'];
  const soltarEm = (obj, pos) => { const a = arrastaveis.find((x) => x.obj === obj); obj.position.copy(pos); return a.solto(); };
  const clicar = (texto) => [...document.querySelectorAll('#opcoes button')].find((b) => b.textContent === texto).click();
  const passos = [
    ['medida', async () => {
      soltarEm(pinos[0], alvo(0).add(new THREE.Vector3(0.001, 0, 0.001))); await esperar(0.3);
      soltarEm(pinos[1], alvo(1)); await esperar(0.3); $('bt-acao').click(); await esperar(0.3);
    }],
    ['grafica', async () => {
      $('bt-proxima').click();
      const l = grupo.worldToLocal(pinos[0].position.clone()); faixa.position.set(l.x + 0.01, 0.0006, l.z + 0.008);
      await arrastaveis[0].solto(); await esperar(1.0);
    }],
    ['terreno', async () => { await visivel('bt-acao'); $('bt-acao').click(); await visivel('bt-acao'); await esperar(0.3); }],
    ['mesa', async () => { $('bt-acao').click(); await visivel('bt-proxima'); }],
    ['erro30', async () => { $('bt-proxima').click(); clicar('30 km'); await esperar(1.0); }],
    ['numerica', async () => { $('bt-proxima').click(); clicar('3 km'); await esperar(1.0); }],
    ['afastar1', async () => { $('bt-proxima').click(); $('bt-acao').click(); await quando(() => iFolha === 1 && !$('bt-acao').hidden); await esperar(0.5); }],
    ['terreno250', async () => { $('terreno').click(); await quando(() => noTerreno && fios.length); await esperar(0.3); }],
    ['afastar2', async () => { $('bt-acao').click(); await quando(() => iFolha === 2 && $('opcoes').children.length); await esperar(0.5); }],
    ['terreno1m', async () => { $('terreno').click(); await quando(() => noTerreno && fios.length); await esperar(0.3); }],
    ['ampliar', async () => { clicar('1:50 000'); await visivel('bt-proxima'); $('bt-proxima').click(); await visivel('bt-acao'); $('bt-acao').click(); await quando(() => $('opcoes').children.length); await esperar(0.5); }],
    ['fim', async () => { clicar('A escala gráfica (a barra)'); await esperar(0.3); }],
  ];
  if (EM) {
    const preencher = (km) => {
      [['l-cm', '6'], ['l-den', '50 000'], ['l-res', '300 000'], ['l-km', km]].forEach(([i, x]) => { $(i).value = x; });
      $('bt-acao').click();
    };
    ordem.splice(4, ordem.length - 4, 'lacunas30', 'numerica', 'lado', 'ampliar', 'fim');
    passos.splice(4, passos.length - 4,
      ['lacunas30', async () => { $('bt-proxima').click(); preencher('30'); await esperar(1.0); }],
      ['numerica', async () => { $('bt-proxima').click(); preencher('3'); await esperar(1.0); }],
      ['lado', async () => { $('bt-proxima').click(); $('bt-acao').click(); await quando(() => $('opcoes').children.length); await esperar(0.8); }],
      ['ampliar', async () => { clicar('1:50 000'); await visivel('bt-proxima'); $('bt-proxima').click(); await visivel('bt-acao'); $('bt-acao').click(); await quando(() => $('opcoes').children.length); await esperar(0.5); }],
      ['fim', async () => { clicar('1:25 000'); await esperar(0.3); }]);
  }
  const ultimo2 = ordem.indexOf(ate);
  for (const [nome, f] of passos) {
    if (ordem.indexOf(nome) > ultimo2) continue;
    if (nome === 'lacunas30' && ate !== 'lacunas30') continue;
    if (nome === 'erro30' && ate !== 'erro30') continue;
    if (['terreno250', 'terreno1m'].includes(nome) && ate !== nome) continue;
    await f();
  }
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
  window.__escala = {
    pino: (k) => tela(pinos[k].position.clone().setY(0.016)), alvo: (k) => tela(alvo(k)),
    faixa: () => tela(grupo.localToWorld(faixa.position.clone()).add(new THREE.Vector3(0.02, 0, 0))),
    texto: () => $('passo-i').textContent + ' || ' + $('retorno').textContent,
    // ponto da mesa (y = 0) que aparece num ponto da tela, em frações da largura e da altura
    mesa: (fx, fy) => { ray.setFromCamera(new THREE.Vector2(fx * 2 - 1, 1 - fy * 2), cam); const p = new THREE.Vector3(); ray.ray.intersectPlane(chao, p); return [+p.x.toFixed(3), +p.z.toFixed(3)]; },
  };
}
window.pronto = true;
