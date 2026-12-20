// Janela de instruções que se arrasta pelo cabeçalho, mais uma linha curta de como mexer na cena.
// Uso: import { painelMovel } from '../../componentes/painel.js'; const ajuda = painelMovel();
// Sem argumento, a ajuda é a da câmera que gira (OrbitControls padrão). Outra cena passa { pc, celular } em HTML;
// a função devolve um trocador, ajuda({ pc, celular }), para quando os comandos mudam no meio da atividade.
// Espera #painel com um .cab (cabeçalho) e um .corpo; a ajuda entra antes dos créditos.
import { CELULAR } from './visualizador.js';

export const AJUDA_GIRAR = {
  celular: '<b>Girar:</b> arraste com um dedo. <b>Aproximar e mover:</b> dois dedos.',
  pc: '<b>Girar:</b> arraste com o botão esquerdo. <b>Mover:</b> Ctrl + arraste, ou o botão direito. <b>Aproximar:</b> roda do mouse.',
};
const JANELA = ' <b>Janela:</b> arraste pela barra de cima; o canto de baixo, à direita, muda o tamanho.';

export function painelMovel(textos = AJUDA_GIRAR) {
  const p = document.getElementById('painel');
  const cab = p.querySelector('.cab');
  if (!p || !cab) return () => {};

  const estilo = document.createElement('style');
  estilo.textContent = `
    #painel .cab { cursor: grab; touch-action: none; user-select: none; }
    #painel .cab .alca { display: inline-block; width: 28px; height: 4px; border-radius: 2px; background: #3b4a66; margin-right: 10px; vertical-align: middle; }
    #painel.solto { right: auto !important; bottom: auto !important; }
    body.arrastando-painel, body.arrastando-painel #painel .cab { cursor: grabbing; }
    #painel .ajuda { font-size: 12px; line-height: 1.45; color: var(--suave, #a9b6cc); margin: 12px 0 0; padding-top: 10px; border-top: 1px solid var(--borda, #26324a); }
    #painel .ajuda b { color: var(--texto, #eef2f8); font-weight: 600; }
    #painel .canto { position: sticky; bottom: -14px; display: block; width: 34px; height: 34px; margin: 0 -16px -14px auto;
      cursor: nwse-resize; touch-action: none; border-bottom-right-radius: 14px;
      background: linear-gradient(135deg, transparent 52%, #5a6c8e 52%, #5a6c8e 58%, transparent 58%, transparent 68%, #5a6c8e 68%, #5a6c8e 74%, transparent 74%); }
    #painel .canto:hover, #painel .canto.ativo { background-color: rgba(127, 224, 255, .12); }`;
  document.head.appendChild(estilo);

  const alca = document.createElement('span');
  alca.className = 'alca'; alca.setAttribute('aria-hidden', 'true');
  cab.firstElementChild?.prepend(alca);
  cab.title = 'Arraste para mudar a janela de lugar';

  const ajuda = document.createElement('p');
  ajuda.className = 'ajuda';
  const trocar = (t) => { ajuda.innerHTML = (CELULAR ? t.celular : t.pc) + JANELA; };
  trocar(textos);
  const creditos = p.querySelector('.creditos');
  (creditos?.parentElement || p.querySelector('.corpo') || p).insertBefore(ajuda, creditos || null);

  let toque = null;
  const prender = () => {   // a barra de cima nunca sai da tela; o resto pode descer para liberar a cena
    const r = p.getBoundingClientRect(), W = innerWidth, H = innerHeight;
    const x = Math.min(Math.max(0, r.left), Math.max(0, W - r.width));
    const y = Math.min(Math.max(0, r.top), Math.max(0, H - 48));
    p.style.left = x + 'px'; p.style.top = y + 'px';
  };
  cab.addEventListener('pointerdown', (ev) => {
    if (ev.target.closest('button')) return;   // o botão Recolher continua sendo botão
    const r = p.getBoundingClientRect();
    p.classList.add('solto');
    p.style.left = r.left + 'px'; p.style.top = r.top + 'px'; p.style.width = r.width + 'px';
    toque = { dx: ev.clientX - r.left, dy: ev.clientY - r.top, id: ev.pointerId };
    cab.setPointerCapture(ev.pointerId);
    document.body.classList.add('arrastando-painel');
    ev.preventDefault();
  });
  cab.addEventListener('pointermove', (ev) => {
    if (!toque || ev.pointerId !== toque.id) return;
    p.style.left = (ev.clientX - toque.dx) + 'px';
    p.style.top = (ev.clientY - toque.dy) + 'px';
    prender();
  });
  const largar = (ev) => {
    if (!toque || ev.pointerId !== toque.id) return;
    toque = null;
    document.body.classList.remove('arrastando-painel');
    prender();
  };
  cab.addEventListener('pointerup', largar);
  cab.addEventListener('pointercancel', largar);
  addEventListener('resize', () => { if (p.classList.contains('solto')) prender(); });

  // canto de baixo: muda largura e altura (no celular, arrastar para cima deixa a janela mais baixa e libera a cena)
  const canto = document.createElement('div');
  canto.className = 'canto'; canto.title = 'Arraste para mudar o tamanho da janela';
  canto.setAttribute('aria-hidden', 'true');
  p.appendChild(canto);
  let tam = null;
  canto.addEventListener('pointerdown', (ev) => {
    const r = p.getBoundingClientRect();
    p.classList.add('solto');
    p.style.left = r.left + 'px'; p.style.top = r.top + 'px';
    p.style.width = r.width + 'px'; p.style.height = r.height + 'px'; p.style.maxHeight = 'none';
    tam = { x: ev.clientX, y: ev.clientY, w: r.width, h: r.height, id: ev.pointerId };
    canto.setPointerCapture(ev.pointerId);
    canto.classList.add('ativo');
    ev.preventDefault();
  });
  canto.addEventListener('pointermove', (ev) => {
    if (!tam || ev.pointerId !== tam.id) return;
    const r = p.getBoundingClientRect();
    p.style.width = Math.min(Math.max(240, tam.w + ev.clientX - tam.x), innerWidth - r.left) + 'px';
    p.style.height = Math.min(Math.max(110, tam.h + ev.clientY - tam.y), innerHeight - r.top) + 'px';
  });
  const soltarCanto = (ev) => { if (tam && ev.pointerId === tam.id) { tam = null; canto.classList.remove('ativo'); } };
  canto.addEventListener('pointerup', soltarCanto);
  canto.addEventListener('pointercancel', soltarCanto);
  // recolher a janela desfaz a altura escolhida, para ela encolher até a barra de cima
  document.getElementById('recolher')?.addEventListener('click', () => { p.style.height = ''; });
  return trocar;
}
