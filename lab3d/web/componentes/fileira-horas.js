// Fileira das horas: as horas lado a lado, claras de dia e escuras de noite. A meia-noite separa um dia do outro.
// Para a direita é leste, mais tarde; para a esquerda é oeste, mais cedo.
// Uso: const f = fileiraHoras(elemento);
//   f.armar({ de, ate, dia0, foco, nomes });    mostra as casas de até; dia0 (0 = segunda) escreve os nomes dos dias; nomes(k) troca o nome do dia k; minimo: largura mínima da casa
//   f.pinos([{ nome, h }]); f.por({ Nome: h });   alfinetes das cidades, que andam uma casa por hora
//   f.viajante({ h, nome, aoMover });           alfinete que o aluno arrasta, ou leva com um toque na casa; null tira
//   f.pulos([{ de, ate, tipo, t }]);            'lugar': um pulo por casa; 'tempo' e 'data': uma barra com o texto t
// As horas contam desde 0h do dia 0: 25 é 1h do dia seguinte, e -4 é 20h do dia anterior.
const N = 'http://www.w3.org/2000/svg';
const no = (n, a = {}, t) => { const e = document.createElementNS(N, n); for (const k in a) e.setAttribute(k, a[k]); if (t !== undefined) e.textContent = t; return e; };
const mod = (a, n) => ((a % n) + n) % n;
export const DIAS = ['segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado', 'domingo'];
export const diaDaSemana = (h, dia0 = 0) => DIAS[mod(dia0 + Math.floor(h / 24 + 1e-6), 7)];
// fundo e texto de cada hora, num dia em que o Sol nasce às 6h e se põe às 18h
export function corDaHora(h) {
  h = mod(h, 24);
  if (h === 12) return ['#ffd23f', '#10151f'];
  if (h === 6 || h === 18) return ['#eda46c', '#10151f'];
  return h > 6 && h < 18 ? ['#ffeab0', '#10151f'] : ['#1d2b60', '#eaf0ff'];
}
export const LUGAR = '#5fd4ff', TEMPO = '#ffab4a', DATA = '#ff9bb0';

export function fileiraHoras(caixa) {
  const est = document.createElement('style');
  est.textContent = `.fileira { background: #0d121b; border: 1px solid #33425f; border-radius: 12px; box-shadow: 0 4px 18px rgba(0,0,0,.45); overflow: hidden; user-select: none; -webkit-user-select: none; touch-action: none; cursor: grab; }
    .fileira svg { display: block; width: 100%; height: 100%; } .fileira text { font: 700 13px system-ui, sans-serif; text-anchor: middle; } .fileira .pe { font-size: 12px; font-weight: 600; fill: #cfd9ea; }`;
  document.head.appendChild(est); caixa.classList.add('fileira');
  const svg = no('svg'), casas = no('g'), vivo = no('g'); svg.append(casas, vivo); caixa.appendChild(svg);
  let o = { de: 0, ate: 23, dia0: null }, pinos = [], via = null, pulos = [], w = 36, x0 = 0, rumo = 0, pedido = 0;
  const W = () => caixa.clientWidth || 600, H = () => caixa.clientHeight || 165;
  // de cima para baixo: nome do dia, dois níveis de alfinetes, casas, pulos, barra e os dois lados. A altura da caixa sai daqui
  const medida = () => { const d = o.dia0 === null ? 14 : 0; return W() < 600 ? { y: 65 - d, h: 27, nivel: 22, alt: 19, barra: 21, pe: 61 } : { y: 76 - d, h: 30, nivel: 24, alt: 21, barra: 23, pe: 62 }; };
  const px = (h) => (h + 0.5 - x0) * w, casa = (h) => { const i = Math.floor(h + 1e-6), f = Math.max(0, h - i); return i + f ** 6; };   // o alfinete fica na casa e pula perto da hora cheia

  function montar() {   // largura das casas e as casas em si
    const n = o.ate - o.de + 1, minimo = o.minimo || (W() < 600 ? 30 : 24), dias = o.dia0 !== null; w = Math.max(minimo, Math.min(58, W() / n));
    const m = medida(), a = dias ? o.de - 26 : o.de, b = dias ? o.ate + 26 : o.ate; casas.replaceChildren(); caixa.style.height = `${m.y + m.h + m.pe}px`;
    for (let h = a; h <= b; h++) {
      const [fundo, cor] = corDaHora(h), t = w < 18 && mod(h, 6) ? '' : mod(h, 24) + (w >= 29 ? 'h' : '');   // casa estreita: só 0, 6, 12 e 18
      casas.append(no('rect', { x: h * w + 1, y: m.y, width: w - 2, height: m.h, rx: Math.min(5, w / 5), fill: fundo }), no('text', { x: (h + 0.5) * w, y: m.y + m.h / 2 + 5, style: `fill:${cor};font-size:${w < 27 ? 12 : 13}px` }, t));
      if (dias && mod(h, 24) === 0) casas.append(no('path', { d: `M${h * w} 3V${m.y + m.h + 5}`, stroke: '#fff', 'stroke-width': 3 }));
    }
    rumo = x0 = ajustar(null);
    if (o.foco !== undefined && n * w > W() + 1) rumo = x0 = o.foco + 0.5 - W() / w / 2;
    desenhar();
  }
  const ajustar = (v) => (v ?? o.de - (W() / w - (o.ate - o.de + 1)) / 2);
  const cabe = () => (o.ate - o.de + 1) * w <= W() + 1;
  function seguir(h, folga = 2) { if (cabe() && h >= o.de && h <= o.ate) return; const n = W() / w; if (h - rumo < folga) rumo = h - folga; else if (h + 1 - rumo > n - folga) rumo = h + 1 + folga - n; anima(); }
  function anima() { if (pedido) return; const f = () => { x0 += (rumo - x0) * 0.2; if (Math.abs(rumo - x0) < 0.01) { x0 = rumo; pedido = 0; } else pedido = requestAnimationFrame(f); desenhar(); }; pedido = requestAnimationFrame(f); }

  const larg = (t) => t.length * 7.3 + 14;
  function alfinetes(m) {
    // quem ficou fora da vista aparece na beirada, com uma seta para o lado em que está
    const um = (nome, x, eu) => { const fora = x < 0 ? -1 : x > W() ? 1 : 0, t = fora < 0 ? `◂ ${nome}` : fora ? `${nome} ▸` : nome; return { t, x: Math.min(W(), Math.max(0, x)), w: larg(t), eu, fora }; };
    const l = pinos.filter((p) => p.h !== null && p.h !== undefined).map((p) => um(p.nome, px(casa(p.h)))); if (via) l.push(um(via.nome, px(via.h), true));
    l.sort((a, b) => a.x - b.x || (a.eu ? 1 : -1));
    // vizinhos que se tocariam viram bandeiras: os de fora embaixo, os de dentro em cima
    for (let i = 0; i < l.length;) {
      let j = i; while (j + 1 < l.length && l[j + 1].x - l[j].x < (l[j].w + l[j + 1].w) / 2 + 4) j++;
      const n = j - i + 1;
      for (let k = i; k <= j; k++) { const e = k - i, d = j - k; l[k].n = Math.min(e, d, 1); l[k].lado = n === 1 || e === d ? 0 : e < d ? -1 : 1; if (n === 3 && e === 1) l[k].n = 1; }
      i = j + 1;
    }
    const fim = [-1e9, -1e9];   // onde acaba o último nome de cada nível: na beirada da caixa, quem encostaria sobe ou desce
    for (const p of l) {
      const xa = p.lado < 0 ? p.x - p.w + 2 : p.lado > 0 ? p.x - 2 : p.x - p.w / 2, x = Math.min(Math.max(xa, 3), W() - p.w - 3); if (x < fim[p.n] - 6) { if (x >= fim[1 - p.n] - 6) p.n = 1 - p.n; else if (p.fora) continue; } fim[p.n] = Math.max(fim[p.n], x + p.w);
      const alto = m.y - 9 - m.alt - p.n * m.nivel, cor = p.eu ? LUGAR : '#fff', g = no('g');
      if (!p.fora) g.append(no('path', { d: `M${p.x} ${alto + m.alt - 1}V${m.y - 3}`, stroke: cor, 'stroke-width': 3 }), no('path', { d: `M${p.x - 5} ${m.y - 7}h10l-5 7z`, fill: cor }));
      g.append(no('rect', { x, y: alto, width: p.w, height: m.alt, rx: 5, fill: p.eu ? LUGAR : '#10151f', stroke: cor, 'stroke-width': 1.5 }), no('text', { x: x + p.w / 2, y: alto + m.alt - 6, style: `fill:${p.eu ? '#10151f' : '#fff'}` }, p.t));
      vivo.append(g);
    }
    if (via) { const c = via.casa ?? Math.floor(via.h + 1e-6); vivo.prepend(no('rect', { x: px(c) - w / 2 + 1, y: m.y - 1, width: w - 2, height: m.h + 2, rx: 6, fill: 'none', stroke: LUGAR, 'stroke-width': 3 })); }
  }
  function arcos(m) {
    const y = m.y + m.h + 3;
    for (const p of pulos) {
      if (Math.abs(p.ate - p.de) < 0.02) continue; const s = Math.sign(p.ate - p.de);
      if (p.tipo !== 'lugar') {   // barra com ponta para o lado em que a hora anda
        const a = px(p.de), b = px(p.ate), alt = m.alt - 6, yb = y + m.barra, x1 = Math.min(a, b), x2 = Math.max(a, b); if (x2 - x1 < 10) continue;
        vivo.append(no('path', { d: `M${a} ${yb}H${b - 8 * s}l${8 * s} ${alt / 2}l${-8 * s} ${alt / 2}H${a}z`, fill: p.tipo === 'data' ? DATA : TEMPO }));
        const v1 = Math.max(x1, 0), v2 = Math.min(x2, W()); if (p.t && v2 - v1 > p.t.length * 7.4 + 12) vivo.append(no('text', { x: (v1 + v2) / 2 - 3, y: yb + alt - 3.5, style: 'fill:#10151f' }, p.t));
        continue;
      }
      for (let i = 0; i < Math.abs(p.ate - p.de) - 0.02; i++) {
        const q = Math.min(1, Math.abs(p.ate - p.de) - i), a = px(p.de + s * i), b = px(p.de + s * (i + q)); if (Math.max(a, b) < 0 || Math.min(a, b) > W()) continue;
        vivo.append(no('path', { d: `M${a} ${y}C${a} ${y + 11} ${b} ${y + 11} ${b} ${y + 1}`, fill: 'none', stroke: LUGAR, 'stroke-width': 2.5 }), no('path', { d: `M${b - 4.5} ${y + 5}h9l-4.5 -7z`, fill: LUGAR }));
        if (q === 1) vivo.append(no('text', { x: (a + b) / 2, y: y + (m.h < 30 ? 18 : 20), style: `fill:${LUGAR};font-size:12px` }, s > 0 ? '+1' : '−1'));
      }
    }
  }
  const nomeDia = (k) => { if (o.nomes) return o.nomes(k); const d = diaDaSemana(k * 24, o.dia0); return d + (/^(sáb|dom)/.test(d) ? '' : '-feira'); };
  function desenhar() {
    if (caixa.hidden) return; const m = medida(); casas.setAttribute('transform', `translate(${(-x0 * w).toFixed(2)} 0)`); vivo.replaceChildren();
    if (o.dia0 !== null) for (let k = Math.floor(x0 / 24); k * 24 < x0 + W() / w; k++) {
      const a = (k * 24 - x0) * w, b = a + 24 * w, v1 = Math.max(a, 0), v2 = Math.min(b, W()), t = nomeDia(k), l = t.length * 7.2; if (v2 - v1 < l + 14) continue;
      vivo.append(no('text', { x: a >= 0 ? a + 10 + l / 2 : b <= W() ? b - 10 - l / 2 : (v1 + v2) / 2, y: 14, style: 'fill:#fff' }, t));
    }
    alfinetes(m); arcos(m);
    vivo.append(no('text', { x: 10, y: H() - 7, class: 'pe', style: 'text-anchor:start' }, '◀ Oeste: mais cedo'), no('text', { x: W() - 10, y: H() - 7, class: 'pe', style: 'text-anchor:end' }, 'Leste: mais tarde ▶'));
  }

  // toque numa casa leva o alfinete até ela; perto dele, arrasta; longe dele, arrasta a fileira
  let t = null;
  caixa.addEventListener('pointerdown', (ev) => { const x = ev.clientX - caixa.getBoundingClientRect().left; t = { id: ev.pointerId, x, r0: rumo, leva: !!via?.aoMover && Math.abs(x - px(via.h)) < Math.max(26, w), andou: false }; caixa.setPointerCapture(ev.pointerId); ev.preventDefault(); });
  caixa.addEventListener('pointermove', (ev) => {
    if (!t || ev.pointerId !== t.id) return; const x = ev.clientX - caixa.getBoundingClientRect().left; if (Math.abs(x - t.x) > 5) t.andou = true; if (!t.andou) return;
    if (t.leva) { const h = Math.floor(x0 + x / w); if (via && h !== t.h) { t.h = h; via.aoMover?.(h); } } else if (!cabe()) { rumo = x0 = t.r0 - (x - t.x) / w; desenhar(); }
  });
  const solta = (ev) => { if (!t || ev.pointerId !== t.id) return; if (!t.andou && ev.type === 'pointerup') via?.aoMover?.(Math.floor(x0 + t.x / w)); t = null; };
  caixa.addEventListener('pointerup', solta); caixa.addEventListener('pointercancel', solta);
  new ResizeObserver(() => { if (!caixa.hidden) montar(); }).observe(caixa);

  return {
    armar(n) { o = { dia0: null, foco: undefined, nomes: null, minimo: 0, ...n }; pulos = []; via = null; montar(); },
    pinos(l) { pinos = l.map((p) => ({ ...p })); desenhar(); }, por(horas) { let mudou = false; for (const p of pinos) if (p.nome in horas && p.h !== horas[p.nome]) { p.h = horas[p.nome]; mudou = true; } if (mudou) desenhar(); },
    viajante(v) { via = v && { nome: 'Você', ...v }; desenhar(); }, mover(h, casa) { if (!via || via.h === h) return; via.h = h; via.casa = casa; if (!t?.leva) seguir(Math.round(h)); desenhar(); },
    pulos(l) { pulos = l; desenhar(); }, seguir, mostrar(s) { if (caixa.hidden !== !s) { caixa.hidden = !s; if (s) montar(); } },
    get dia0() { return o.dia0; }, limites: () => [o.de, o.ate],
    // onde a casa h está na página: serve para o anel do globo pousar em cima da fileira
    lugar(h) { const b = caixa.getBoundingClientRect(), m = medida(); return { x: b.left + px(h), y: b.top + m.y + m.h / 2, w, h: m.h }; },
  };
}
