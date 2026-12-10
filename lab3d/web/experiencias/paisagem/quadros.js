// Quadros-chave da experiência "Elementos da paisagem" (para aprovação do professor).
// Mesma cena (cena.js) e a interface que a experiência terá, congeladas em seis momentos.
import * as THREE from 'three';
import { criarMundo, ELEMENTOS } from './cena.js';

const q = new URLSearchParams(location.search);
const N = Number(q.get('quadro') || 1);
const EM = (q.get('etapa') || 'paisagem') === 'paisagem-m';
const ui = document.getElementById('ui');
const palco = document.getElementById('palco');

const TXT = {
  1: EM ? ['Observe e escute antes de nomear qualquer coisa.', 'Gire a vista. Som, cheiro e temperatura também chegam até você.']
        : ['Olhe em volta e escute.', 'O que você percebe deste lugar?'],
  2: EM ? ['Elementos naturais: formados sem intervenção humana.', 'Relevo, hidrografia e vegetação nativa.']
        : ['Toque no que a natureza fez.', 'Rio, serra, morro, mata.'],
  3: EM ? ['Elementos culturais: construídos ou modificados pela sociedade.', 'O pinus parece mata, mas é silvicultura em fileiras.']
        : ['Toque no que as pessoas fizeram.', 'Casas, ponte, estrada, plantações.'],
  4: EM ? ['Planos da paisagem, a partir deste ponto de observação.', 'Primeiro plano, plano intermediário e fundo.']
        : ['Perto, meio e longe.', 'Toque num elemento para ver o plano dele.'],
  5: EM ? ['Novo ponto de observação: a ponte, no fundo do vale.', 'A cachoeira aparece; o mirante vai para o fundo.']
        : ['Agora você está na ponte.', 'Apareceu algo que lá de cima não se via.'],
  6: EM ? ['A paisagem é o que se percebe de um ponto de observação.', 'Mudou o ponto, mudaram os planos.']
        : ['Mesma ponte, dois lugares para olhar.', 'Lá de cima ela estava no meio. Aqui, está perto.'],
};

function instrucao(n) {
  const [a, b] = TXT[n];
  const d = document.createElement('div');
  d.className = 'instrucao';
  d.innerHTML = `${a}<small>${b}</small>`;
  ui.appendChild(d);
  const s = document.createElement('button');
  s.className = 'som'; s.setAttribute('aria-label', 'Som ligado'); s.textContent = '🔊';
  ui.appendChild(s);
}

function rotulo(mundo, id, classe, texto, sub, alvoUi = ui, larguraTela = innerWidth) {
  const p = mundo.projetar(mundo.ancoras[id]);
  if (!p.frente) return;
  const r = document.createElement('div');
  r.className = `rot ${classe}`;
  r.style.left = `${p.x}px`; r.style.top = `${p.y + 6}px`;
  r.innerHTML = `<div class="eti"><i></i><span>${texto}${sub ? `<em>${sub}</em>` : ''}</span></div><div class="haste"></div><div class="pino"></div>`;
  alvoUi.appendChild(r);
  const eti = r.querySelector('.eti');
  const b = eti.getBoundingClientRect(), pai = alvoUi.getBoundingClientRect();
  let dx = 0;
  if (b.left - pai.left < 8) dx = 8 - (b.left - pai.left);
  if (b.right - pai.left > larguraTela - 8) dx = (larguraTela - 8) - (b.right - pai.left);
  if (b.top < 92) { r.style.transform = 'translate(-50%, 0)'; r.style.top = `${p.y - 6}px`; r.insertBefore(r.querySelector('.pino'), eti); r.insertBefore(r.querySelector('.haste'), eti); }
  eti.style.transform = `translateX(${dx}px)`;
}

function onda(mundo, id, icone, texto) {
  const p = mundo.projetar(mundo.ancoras[id]);
  const d = document.createElement('div');
  d.className = 'onda';
  d.style.left = `${p.x}px`; d.style.top = `${p.y}px`;
  d.innerHTML = `<b>${icone}</b>${texto}`;
  ui.appendChild(d);
}

function barra(botoes) {
  const b = document.createElement('div');
  b.className = 'barra';
  b.innerHTML = botoes.map(([t, ativo, cor]) => `<button class="${ativo ? 'ativo' : ''}">${cor ? `<i style="background:${cor}"></i>` : ''}${t}</button>`).join('');
  ui.appendChild(b);
}

function contador(txt) {
  const c = document.createElement('div');
  c.className = 'contador';
  c.innerHTML = txt;
  ui.appendChild(c);
}

const PLANOS = EM ? ['Primeiro plano', 'Plano intermediário', 'Fundo'] : ['Perto · primeiro plano', 'Meio · intermediário', 'Longe · fundo'];
const CORP = ['#e0730d', '#18935a', '#2f62d8'];

async function quadroSimples() {
  const mundo = await criarMundo(palco);
  mundo.tamanho(innerWidth, innerHeight);
  const t = 2.0;
  if (N <= 4) mundo.irPara('mirante');
  else mundo.irPara('ponte');
  if (N === 2) mundo.destacar(['rio', 'relevo', 'morro', 'mata']);
  if (N === 3) mundo.destacar(['ponte', 'estrada', 'casas', 'igreja', 'plantacao', 'pinus']);
  if (N === 4) mundo.destacarPlano(3);
  mundo.render(t);
  instrucao(N);
  if (N === 1) {
    onda(mundo, 'rio', '≋', 'água correndo');
    onda(mundo, 'igreja', '♪', 'sino');
    onda(mundo, 'mata', '♫', 'pássaros');
    onda(mundo, 'estrada', '◦', 'motor');
  }
  if (N === 2) {
    rotulo(mundo, 'relevo', 'natural', 'Serra', EM ? 'relevo: escarpas e pães de açúcar de granito' : 'relevo: as partes altas do terreno');
    rotulo(mundo, 'morro', 'natural', 'Morro', 'relevo');
    rotulo(mundo, 'mata', 'natural', 'Mata', EM ? 'vegetação nativa (Mata Atlântica)' : 'vegetação que nasceu sozinha');
    rotulo(mundo, 'rio', 'natural', 'Rio', EM ? 'hidrografia' : 'água que corre no vale');
    contador('Natural <b>4</b> · Cultural <b>0</b>');
  }
  if (N === 3) {
    rotulo(mundo, 'igreja', 'cultural', 'Igreja');
    rotulo(mundo, 'casas', 'cultural', 'Casas');
    rotulo(mundo, 'ponte', 'cultural', 'Ponte');
    rotulo(mundo, 'estrada', 'cultural', 'Estrada');
    rotulo(mundo, 'plantacao', 'cultural', 'Milharal', EM ? 'agricultura' : 'plantação');
    rotulo(mundo, 'pinus', 'cultural', 'Pinus', EM ? 'silvicultura: árvores plantadas em fileiras' : 'parece mata, mas foi plantado em fileiras');
    contador('Natural <b>4</b> · Cultural <b>6</b>');
  }
  if (N === 4) {
    rotulo(mundo, 'perto', 'plano0', PLANOS[0], EM ? 'guarda-corpo, capim e arbustos da encosta' : 'o guarda-corpo e o capim');
    rotulo(mundo, 'casas', 'plano1', PLANOS[1], EM ? 'rio, ponte, cidade, plantações' : 'rio, ponte, cidade');
    rotulo(mundo, 'relevo', 'plano2', PLANOS[2], 'a serra');
    barra(PLANOS.map((t, i) => [t, false, CORP[i]]));
  }
  if (N === 5) {
    rotulo(mundo, 'cachoeira', 'natural', 'Cachoeira', EM ? 'oculta pela ravina quando vista do mirante' : 'lá de cima ela ficava escondida');
    rotulo(mundo, 'mirante', 'neutro', 'Mirante', EM ? 'antes ponto de observação, agora fundo' : 'você estava lá em cima');
    barra([['Mirante', false], ['Ponte', true]]);
  }
  window.quadroPronto = true;
}

// Quadro 6: as duas vistas lado a lado, com os planos de cada uma
async function quadroComparar() {
  const W = Math.floor(innerWidth / 2), Hh = innerHeight;
  const esq = document.createElement('div'); esq.className = 'metade';
  const dir = document.createElement('div'); dir.className = 'metade dir';
  palco.append(esq, dir);
  const mundo = await criarMundo(esq);
  mundo.tamanho(W, Hh);
  mundo.camera.fov = 62; mundo.camera.updateProjectionMatrix();
  mundo.destacarPlano(3);
  mundo.irPara('mirante', { olhar: [60, 100, 20] });
  mundo.render(2);
  const uiE = document.createElement('div'); uiE.className = 'metade'; ui.appendChild(uiE);
  rotulo(mundo, 'ponte', 'plano1', 'Ponte', EM ? 'plano intermediário' : 'no meio', uiE, W);
  const t1 = document.createElement('div'); t1.className = 'titulo-metade'; t1.innerHTML = `Do mirante<small>a 430 m da ponte, 81 m acima do rio</small>`; uiE.appendChild(t1);
  // copia a imagem da esquerda e renderiza a vista da ponte no mesmo mundo
  const img = new Image(); img.src = mundo.renderer.domElement.toDataURL('image/png');
  img.style.cssText = 'width:100%;height:100%;display:block';
  await img.decode();
  esq.replaceChildren(img);
  dir.appendChild(mundo.renderer.domElement);
  mundo.irPara('ponte', { olhar: [90, 260, 8] });
  mundo.render(2);
  const uiD = document.createElement('div'); uiD.className = 'metade dir'; ui.appendChild(uiD);
  rotulo(mundo, 'ponteNorte', 'plano0', 'Ponte', EM ? 'primeiro plano' : 'perto', uiD, W);
  const t2 = document.createElement('div'); t2.className = 'titulo-metade'; t2.innerHTML = `Da ponte<small>no fundo do vale, de frente para a cidade</small>`; uiD.appendChild(t2);
  instrucao(6);
  window.quadroPronto = true;
}

(N === 6 ? quadroComparar() : quadroSimples()).catch((e) => { console.error(e); document.body.insertAdjacentHTML('beforeend', `<pre style="color:#fff">${e.stack}</pre>`); });
