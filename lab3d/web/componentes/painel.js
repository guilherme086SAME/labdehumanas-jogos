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
const JANELA = ' <b>Janela:</b> arraste pela barra de cima.';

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
    #painel .ajuda b { color: var(--texto, #eef2f8); font-weight: 600; }`;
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
  return trocar;
}
