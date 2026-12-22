// Um mapa para o Hu: o que se põe em cima do mapa. Símbolos (ponto, linha e área), título, legenda, seta do norte e escala,
// a foto do mapa pronto e a folha aberta no chão, que o aluno gira. Metros; Leste = +X, Norte = -Z.
import * as THREE from 'three';
import { FOLHA } from './orla.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), $ = (id) => document.getElementById(id);
const PRETO = 0x14181f, AZUL = 0x2f7fd0, CINZA = 0x737a88, ENCONTRO = [-80, -120];
// paradas de ônibus do OpenStreetMap que cabem na folha: x, y (norte)
export const PARADAS = [[40, 70], [64, -102], [117, 149], [45, 5], [211, -75]];
export const SIMBOLOS = {
  chamine: ['Chaminé', '<i class="p"></i>'], encontro: ['Ponto de encontro', '<i class="e">★</i>'], ruas: ['Rua', '<i class="l"></i>'],
  lago: ['Lago', '<i class="a" style="background:#6db4dc"></i>'], pracas: ['Área verde', '<i class="a" style="background:#a6cd8b"></i>'], usina: ['Usina', '<i class="a" style="background:#b5482f"></i>'],
};

const OUTROS = { predios: ['Prédio', '<i class="a" style="background:#dcbfa9"></i>'], arvores: ['Árvore', '<i class="a" style="background:#3d8b4c"></i>'], paradas: ['Parada de ônibus', '<i class="p azul"></i>'] };

export function criarFolha({ palco, orla, naTela, estreita }) {
  const { cena, cam, renderer } = palco;
  const mat = (cor, ordem) => [new THREE.MeshBasicMaterial({ color: cor, toneMapped: false, depthTest: false, transparent: true, fog: false, side: THREE.DoubleSide }), ordem];
  const malha = (geo, [m, ordem]) => { const o = new THREE.Mesh(geo, m); o.renderOrder = ordem; return o; };
  const disco = (x, y, r, cor) => { const g = new THREE.Group(); for (const [k, c, n] of [[r * 1.35, 0xffffff, 6], [r, cor, 7]]) { const o = malha(new THREE.CircleGeometry(k, 32).rotateX(-Math.PI / 2), mat(c, n)); g.add(o); } g.position.set(x, 2, -y); g.userData.ponto = true; return g; };
  const mancha = (pontos, cor) => { const o = malha(new THREE.ShapeGeometry(new THREE.Shape(pontos.map(([x, y]) => new THREE.Vector2(x, y)))).rotateX(-Math.PI / 2), mat(cor, 5)); o.position.y = 2; return o; };
  const linha = (a, b, larg, cor) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), nx = -dy / L * larg / 2, ny = dx / L * larg / 2; return mancha([[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]], cor); };
  const circulo = (x, y, r) => Array.from({ length: 40 }, (_, i) => [x + Math.cos(i * Math.PI / 20) * r, y + Math.sin(i * Math.PI / 20) * r]);

  const desenhos = new THREE.Group(), partes = {}; cena.add(desenhos);
  const COMO = {
    ruas: { ponto: () => [[190, 142], [93, 101], [88, 82], [114, 15], [64, -70], [40, 40], [20, -20], [70, 110], [170, 30], [230, 60], [180, -90]].map(([x, y]) => disco(x, y, 6, CINZA)), linha: () => [], area: () => [mancha([[60, 125], [255, 195], [280, 190], [280, -60], [130, -170], [30, -170], [-5, -60]], CINZA)] },
    lago: { ponto: () => [disco(-150, 10, 9, AZUL)], linha: () => [linha([-160, 170], [-160, -170], 9, AZUL)], area: () => [] },
    chamine: { ponto: () => [disco(0, 0, 8, PRETO)], linha: () => [linha([0, 0], [95, -40], 8, PRETO)], area: () => [mancha(circulo(0, 0, 45), PRETO)] },
    encontro: { ponto: () => [disco(...ENCONTRO, 8, PRETO)], maior: () => [disco(...ENCONTRO, 15, PRETO)], linha: () => [linha([ENCONTRO[0], ENCONTRO[1] - 35], [ENCONTRO[0], ENCONTRO[1] + 35], 9, AZUL)], estrela: () => [] },
    paradas: { ponto: () => PARADAS.map(([x, y]) => disco(x, y, 7, AZUL)) },
  };
  function desenhar(coisa, como) {   // sem o segundo valor, apaga
    if (partes[coisa]) desenhos.remove(partes[coisa]);
    delete partes[coisa]; if (!como) return;
    const g = (partes[coisa] = new THREE.Group()); COMO[coisa][como]().forEach((o) => g.add(o)); desenhos.add(g);
    if (coisa === 'ruas') orla.ligar('ruas', como === 'linha'); if (coisa === 'lago') orla.ligar('lago', como === 'area');
  }

  // ---------- o que fica na margem da folha ----------
  const mostra = { titulo: '', norte: false, escala: false, legenda: null };
  function legenda(sabidos) {   // null some com ela; o que ainda não foi tocado aparece com "?"
    mostra.legenda = sabidos; $('f-legenda').hidden = !sabidos; if (!sabidos) return;
    $('f-legenda').innerHTML = '<b>Legenda</b>' + Object.entries(SIMBOLOS).map(([k, [n, s]]) => `<span>${s}${sabidos.includes(k) ? n : '?'}</span>`).join('');
  }
  function legendaDe(m) { $('f-legenda').hidden = false; $('f-legenda').innerHTML = '<b>Legenda</b>' + Object.entries({ ...SIMBOLOS, ...OUTROS }).filter(([k]) => m[k]).map(([, [n, s]]) => `<span>${s}${n}</span>`).join(''); }   // só com o que está no mapa
  function margem(o) { Object.assign(mostra, o); $('f-titulo').textContent = mostra.titulo; $('f-titulo').hidden = !mostra.titulo; $('f-norte').hidden = !mostra.norte; $('f-escala').hidden = !mostra.escala; if ('legenda' in o) legenda(o.legenda); }
  function arrumar(visivel) {
    const el = $('folha'); el.style.opacity = visivel ? 1 : 0; if (!visivel) return;
    const a = naTela(V(FOLHA.x0, 0, FOLHA.z0)), b = naTela(V(FOLHA.x1, 0, FOLHA.z1)), W = innerWidth, H = estreita() ? $('painel').getBoundingClientRect().top : innerHeight;
    const x0 = Math.max(0, a[0]), y0 = Math.max(0, a[1]), x1 = Math.min(W, b[0]), y1 = Math.min(H, b[1]);
    Object.assign(el.style, { left: x0 + 'px', top: y0 + 'px', width: x1 - x0 + 'px', height: y1 - y0 + 'px' });
    $('f-barra').style.width = (b[0] - a[0]) / (FOLHA.x1 - FOLHA.x0) * 100 + 'px';
  }

  // ---------- foto do mapa, tirada de cima ----------
  function foto({ x0, x1, z0, z1 } = FOLHA, larg = 512, grande = []) {   // grande: símbolos aumentados, para a miniatura
    const pontos = [...grande]; if (larg < 512) desenhos.traverse((o) => { if (o.userData.ponto) pontos.push(o); }); pontos.forEach((o) => o.scale.set(2.2, 1, 2.2));
    const o = new THREE.OrthographicCamera((x0 - x1) / 2, (x1 - x0) / 2, (z1 - z0) / 2, (z0 - z1) / 2, 1, 2000); o.position.set((x0 + x1) / 2, 900, (z0 + z1) / 2); o.up.set(0, 0, -1); o.lookAt(o.position.x, 0, o.position.z);
    const dom = renderer.domElement, W = dom.clientWidth, H = dom.clientHeight, prop = (z1 - z0) / (x1 - x0), w = Math.min(W, H / prop), h = w * prop, pr = renderer.getPixelRatio();
    renderer.setViewport(0, H - h, w, h); renderer.render(cena, o);
    const c = Object.assign(document.createElement('canvas'), { width: larg, height: Math.round(larg * prop) }); c.getContext('2d').drawImage(dom, 0, 0, w * pr, h * pr, 0, 0, c.width, c.height);
    pontos.forEach((o) => o.scale.set(1, 1, 1)); renderer.setViewport(0, 0, W, H); renderer.render(cena, cam); return c;
  }

  // ---------- a folha aberta no chão ----------
  const LADO = 4.8, RECORTE = { x0: -140, x1: 60, z0: -75, z1: 125 };   // o Hu está embaixo, no meio, e a Usina fica em cima
  const papel = new THREE.Mesh(new THREE.PlaneGeometry(LADO, LADO).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ toneMapped: false, fog: false }));
  const beira = new THREE.Mesh(new THREE.BoxGeometry(LADO + 0.24, 0.04, LADO + 0.24), new THREE.MeshLambertMaterial({ color: 0xf4eee0 })); beira.position.y = -0.03; papel.add(beira);
  const noPapel = (x, z) => V((x - (RECORTE.x0 + RECORTE.x1) / 2) / 200 * LADO, 0.05, (z - (RECORTE.z0 + RECORTE.z1) / 2) / 200 * LADO);
  const seta = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([[-0.09, -0.9], [0.09, -0.9], [0.09, 0.35], [0.28, 0.35], [0, 0.85], [-0.28, 0.35], [-0.09, 0.35]].map(([x, y]) => new THREE.Vector2(x, y)))).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x14181f, toneMapped: false, fog: false }));
  seta.position.set(-1.65, 0.04, 0.7); seta.visible = false; papel.add(seta); papel.visible = false; cena.add(papel);
  function imprimir() { const t = new THREE.CanvasTexture(foto(RECORTE, 1024)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; papel.material.map?.dispose(); papel.material.map = t; papel.material.needsUpdate = true; }
  return { desenhos, desenhar, margem, legenda, legendaDe, arrumar, foto, papel, seta, noPapel, imprimir, ENCONTRO };
}
