// Conceitos da aula destacados no texto do painel: cada um com a sua cor e uma janela própria, que abre ao toque,
// se arrasta pela barra de cima e fecha no ×.
// Uso: const marcar = termos({ erosao: { nome: 'Erosão', cor: '#ff9b5c', formas: ['erosão'], texto: '...' }, ... });
//      el.innerHTML = marcar('texto simples');   // escapa o texto e marca a primeira vez que cada conceito aparece
const escapar = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function termos(dic) {
  const estilo = document.createElement('style');
  estilo.textContent = `
    button.termo { all: unset; color: var(--c); font-weight: 700; border-bottom: 2px dotted var(--c); cursor: pointer; padding: 0 3px;
      background: color-mix(in srgb, var(--c) 16%, transparent); border-radius: 4px 4px 0 0; }
    button.termo:focus-visible { outline: 2px solid var(--c); outline-offset: 2px; border-radius: 3px; }
    .janela-termo { position: fixed; z-index: 20; width: min(300px, calc(100vw - 24px)); background: #0d121b; color: #eef2f8;
      border: 1px solid #3b4a66; border-top: 5px solid var(--c); border-radius: 12px; box-shadow: 0 10px 30px rgba(0, 0, 0, .45);
      font: 15px/1.45 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
    .janela-termo .cab-termo { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 6px 6px 0 14px;
      cursor: grab; touch-action: none; user-select: none; }
    .janela-termo h3 { margin: 0; font-size: 17px; color: var(--c); }
    .janela-termo .fechar { all: unset; min-width: 44px; min-height: 44px; text-align: center; font-size: 22px; color: #a9b6cc; cursor: pointer; border-radius: 8px; }
    .janela-termo .fechar:focus-visible { outline: 2px solid var(--c); }
    .janela-termo p { margin: 0; padding: 0 14px 14px; text-align: justify; hyphens: auto; }`;
  document.head.appendChild(estilo);

  const formas = [];
  for (const [k, t] of Object.entries(dic)) for (const f of t.formas) formas.push([f, k]);
  formas.sort((a, b) => b[0].length - a[0].length);
  const acha = new RegExp(`(?<!\\p{L})(${formas.map(([f]) => f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?!\\p{L})`, 'giu');
  const chave = (s) => formas.find(([f]) => f.toLowerCase() === s.toLowerCase())?.[1];

  function marcar(texto) {
    const vistos = new Set();
    return escapar(texto).replace(acha, (m) => {
      const k = chave(m);
      if (!k || vistos.has(k)) return m;
      vistos.add(k);
      return `<button type="button" class="termo" data-termo="${k}" style="--c:${dic[k].cor}" aria-label="${escapar(m)}: abrir explicação">${m}</button>`;
    });
  }

  const abertas = {};
  let z = 20;
  function abrir(k, perto) {
    const t = dic[k];
    let j = abertas[k];
    if (!j) {
      j = document.createElement('div');
      j.className = 'janela-termo'; j.setAttribute('role', 'dialog'); j.setAttribute('aria-label', t.nome);
      j.style.setProperty('--c', t.cor);
      j.innerHTML = `<div class="cab-termo"><h3>${escapar(t.nome)}</h3><button type="button" class="fechar" aria-label="Fechar">×</button></div><p lang="pt-BR">${escapar(t.texto)}</p>`;
      document.body.appendChild(j);
      abertas[k] = j;
      j.querySelector('.fechar').onclick = () => { j.remove(); delete abertas[k]; perto?.focus(); };
      arrastavel(j, j.querySelector('.cab-termo'));
      // perto da palavra tocada, sem sair da tela; outras janelas abertas ficam escalonadas
      const r = perto?.getBoundingClientRect() ?? { left: 40, bottom: 80 };
      const n = Object.keys(abertas).length - 1;
      const w = Math.min(300, innerWidth - 24);
      const x = Math.min(Math.max(12, r.left - w - 16), innerWidth - w - 12);
      j.style.left = (innerWidth < 900 ? (innerWidth - w) / 2 : x) + 'px';
      j.style.top = Math.min(Math.max(12, (innerWidth < 900 ? 70 : r.bottom - 60) + n * 28), innerHeight - 160) + 'px';
    }
    j.style.zIndex = ++z;
    j.querySelector('.fechar').focus();
  }
  document.addEventListener('click', (ev) => {
    const b = ev.target.closest('button.termo');
    if (b) abrir(b.dataset.termo, b);
  });
  document.addEventListener('keydown', (ev) => {
    if (ev.key !== 'Escape') return;
    const ultima = Object.entries(abertas).sort((a, b) => b[1].style.zIndex - a[1].style.zIndex)[0];
    ultima?.[1].querySelector('.fechar').click();
  });
  return marcar;
}

function arrastavel(j, alca) {
  let t = null;
  alca.addEventListener('pointerdown', (ev) => {
    if (ev.target.closest('button')) return;
    const r = j.getBoundingClientRect();
    t = { dx: ev.clientX - r.left, dy: ev.clientY - r.top, id: ev.pointerId };
    alca.setPointerCapture(ev.pointerId);
    ev.preventDefault();
  });
  alca.addEventListener('pointermove', (ev) => {
    if (!t || ev.pointerId !== t.id) return;
    j.style.left = Math.min(Math.max(0, ev.clientX - t.dx), innerWidth - 60) + 'px';
    j.style.top = Math.min(Math.max(0, ev.clientY - t.dy), innerHeight - 48) + 'px';
  });
  const largar = (ev) => { if (t && ev.pointerId === t.id) t = null; };
  alca.addEventListener('pointerup', largar);
  alca.addEventListener('pointercancel', largar);
}
