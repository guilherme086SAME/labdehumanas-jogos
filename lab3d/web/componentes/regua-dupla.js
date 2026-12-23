// Régua dupla: duas medidas que crescem juntas, uma em cima e outra embaixo (graus e horas; centímetros e quilômetros).
// Uso: const r = reguaDupla(elemento); r.armar({ de, ate, nomes: ['Graus', 'Horas'], marcas: [{ v, cima, baixo, forte }] });
//   r.caminhos([{ de, ate, cor, t }]);  r.cursor({ v, passo, aoMudar, fim, t: (v) => 'texto' });  r.cursor(null);  r.mostrar(sim)
// As marcas aparecem com o texto quando há espaço; as fortes têm prioridade.
const N = 'http://www.w3.org/2000/svg';
const no = (n, a, t) => { const e = document.createElementNS(N, n); for (const k in a) e.setAttribute(k, a[k]); if (t !== undefined) e.textContent = t; return e; };

export function reguaDupla(caixa) {
  const est = document.createElement('style');
  est.textContent = `.regua2 { background: #f4ead0; border: 1px solid #c9b88a; border-radius: 10px; box-shadow: 0 4px 18px rgba(0,0,0,.45); user-select: none; -webkit-user-select: none; }
    .regua2 svg { display: block; width: 100%; height: 100%; overflow: visible; } .regua2 text { font: 700 13px system-ui, sans-serif; fill: #2a2418; }
    .regua2 .nome { font-size: 11px; font-weight: 600; fill: #6a5a34; } .regua2 .cam { fill: #fff; font-size: 13px; } .regua2 .pega { cursor: grab; touch-action: none; }`;
  document.head.appendChild(est); caixa.classList.add('regua2');
  const svg = no('svg', {}); caixa.appendChild(svg);
  let o = { de: 0, ate: 1, nomes: ['', ''], marcas: [] }, cam = [], cur = null, arr = null;
  const MARGEM = 26, W = () => caixa.clientWidth || 600, H = () => caixa.clientHeight || 92;
  const x = (v) => MARGEM + (v - o.de) / (o.ate - o.de) * (W() - 2 * MARGEM), dex = (px) => o.de + (px - MARGEM) / (W() - 2 * MARGEM) * (o.ate - o.de);
  function desenhar() {
    const h = H(), meio = h / 2 + 2, F = 11; svg.replaceChildren();
    svg.append(no('text', { x: 8, y: 12, class: 'nome' }, o.nomes[0]), no('text', { x: 8, y: h - 4, class: 'nome' }, o.nomes[1]));
    svg.append(no('rect', { x: MARGEM, y: meio - F, width: Math.max(1, W() - 2 * MARGEM), height: 2 * F, fill: '#e2d3a6' }));
    for (const c of cam) {
      const a = x(Math.min(c.de, c.ate)), b = x(Math.max(c.de, c.ate));
      svg.append(no('rect', { x: a, y: meio - F, width: Math.max(2, b - a), height: 2 * F, fill: c.cor || '#c4201a', rx: 3 }));
      if (c.t && b - a > c.t.length * 7 + 6) svg.append(no('text', { x: (a + b) / 2, y: meio + 5, class: 'cam', 'text-anchor': 'middle' }, c.t));
    }
    const postas = [[], []], cabe = (l, px, t) => { const w = String(t).length * 4 + 5; if (px - w < -3 || px + w > W() + 3 || postas[l].some(([p, q]) => Math.abs(p - px) < w + q)) return false; postas[l].push([px, w]); return true; };
    for (const m of [...o.marcas].sort((a, b) => (b.forte || 0) - (a.forte || 0))) {
      const px = x(m.v), alto = m.forte ? 7 : 4, cor = m.cor || '#2a2418';
      svg.append(no('path', { d: `M${px} ${meio - F - alto}V${meio - F}M${px} ${meio + F}V${meio + F + alto}`, stroke: cor, 'stroke-width': m.forte ? 2.5 : 1.2 }));
      if (m.forte) svg.append(no('path', { d: `M${px} ${meio - F}V${meio + F}`, stroke: cor, 'stroke-width': 1, opacity: .5 }));
      if (m.cima && cabe(0, px, m.cima)) svg.append(no('text', { x: px, y: meio - F - 10, 'text-anchor': 'middle', style: `fill:${cor}` }, m.cima));
      if (m.baixo && cabe(1, px, m.baixo)) svg.append(no('text', { x: px, y: meio + F + 19, 'text-anchor': 'middle', style: `fill:${cor}` }, m.baixo));
    }
    if (cur) {
      const px = x(cur.v), g = no('g', { class: 'pega' }), t = cur.t?.(cur.v), w = t ? t.length * 7.6 + 18 : 0, tx = Math.min(Math.max(px, w / 2), W() - w / 2);
      g.append(no('rect', { x: px - 24, y: 0, width: 48, height: h, fill: 'transparent' }), no('path', { d: `M${px} ${meio - F - 9}V${meio + F + 9}`, stroke: '#c4201a', 'stroke-width': 4 }), no('circle', { cx: px, cy: meio, r: 12, fill: '#c4201a', stroke: '#fff', 'stroke-width': 3 }));
      if (t) g.append(no('rect', { x: tx - w / 2, y: -30, width: w, height: 26, rx: 7, fill: '#c4201a' }), no('text', { x: tx, y: -12, 'text-anchor': 'middle', style: 'fill:#fff;font-size:14px' }, t));
      svg.append(g);
    }
  }
  const mover = (ev) => { const b = caixa.getBoundingClientRect(), p = cur.passo || 1, v = Math.min(o.ate, Math.max(o.de, Math.round(dex(ev.clientX - b.left) / p) * p)); if (v !== cur.v) { cur.v = v; desenhar(); cur.aoMudar?.(v); } };
  caixa.addEventListener('pointerdown', (ev) => { if (!cur || cur.preso) return; arr = ev.pointerId; caixa.setPointerCapture(arr); mover(ev); ev.preventDefault(); });
  caixa.addEventListener('pointermove', (ev) => { if (arr === ev.pointerId && cur) mover(ev); });
  const solta = (ev) => { if (arr !== ev.pointerId) return; arr = null; cur?.fim?.(cur.v); };
  caixa.addEventListener('pointerup', solta); caixa.addEventListener('pointercancel', solta);
  caixa.style.touchAction = 'none'; new ResizeObserver(desenhar).observe(caixa);
  return {
    armar(n) { o = { ...o, ...n }; cam = []; desenhar(); }, marcas(l) { o.marcas = l; desenhar(); }, marcar(...l) { o.marcas = [...o.marcas.filter((m) => !l.some((q) => q.v === m.v)), ...l]; desenhar(); },
    caminhos(l = []) { cam = l; desenhar(); }, cursor(c) { cur = c; desenhar(); }, por(v) { if (cur) { cur.v = v; desenhar(); } }, mostrar(s) { caixa.hidden = !s; if (s) desenhar(); }, get v() { return cur?.v; }, limites: () => [o.de, o.ate],
  };
}
