// Conta em passos, dentro de um cartão do carrossel. Cada linha é uma pergunta curta com um número, que se arrasta ou se digita.
// Uso: const conta = contas({ marcar, som, aoResponder }); cartoes = [conta({ t, nota, passos, ajuda, feito })]
// Passo: p (pergunta curta), pronto (texto que só aparece: exemplo resolvido) ou certo + min, max, passo, fmt(v), ler(texto);
//   conta (começo da conta, lacuna depois), erros [{ v, erro, t }], dica (erro sem explicação própria), ok (frase do acerto), ao(v) (cena), aoMudar(v);
//   formato: aviso quando não dá para ler o que foi escrito (texto, ou função do que foi escrito);
//   aceita(v) troca a comparação exata; livre: true aceita qualquer número (aposta). acao: true no cartão: não conta como pergunta.
//   semBarra: sem a barra de arrastar; botoes [[texto, valor, nome]] no lugar dela: somam o valor, ou usam o que aoBotao(valor) devolver;
//   aoAbrir(por): recebe a função que escreve na caixa (a cena responde por ela); ajudar() faz um pedaço na cena e devolve [valor, acabou].
//   fazer(caixa, diz, erra): ação na cena, no lugar da resposta; a linha acaba quando a promessa termina.
//   ou opcoes [[valor, texto]], certo, erros. ajuda: até três { t, ao }, da cena para a conta. Os números com mod dão a volta (horas do dia).
const escapar = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const CSS = `
  .conta .lin { padding: 8px 0; border-top: 1px solid #2b3956; } .conta .lin:first-child { border-top: 0; }
  .conta .p { margin: 0 0 6px; font-size: 15px; font-weight: 700; color: #7fe0ff; } .conta .txt { margin: 0; font-size: 16px; line-height: 1.45; }
  .conta .campo { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; } .conta .campo .ini { font-size: 17px; font-weight: 700; white-space: nowrap; }
  .carrossel .conta input[type=text] { flex: 0 0 auto; display: block; width: 92px; height: 44px; min-height: 44px; box-sizing: border-box; text-align: center; font: 800 19px system-ui, sans-serif; color: #fff; background: #18233a; border: 2px solid #7fe0ff; border-radius: 9px; }
  .conta .barra { display: flex; gap: 6px; align-items: center; margin-top: 6px; } .conta .barra button:not(.termo) { min-width: 44px; padding: 0; font-size: 20px; }
  .carrossel .conta input[type=range] { appearance: auto; border: 0; background: none; width: auto; height: 40px; flex: 1; min-width: 0; min-height: 36px; margin: 2px 0 0; accent-color: #7fe0ff; }
  .conta button:not(.termo) { min-height: 44px; padding: 0 14px; border-radius: 10px; border: 1px solid #3b4a66; background: #18233a; color: #eef2f8; font: 600 15px system-ui, sans-serif; cursor: pointer; }
  .conta .lados { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 8px; margin: 0 0 8px; } .conta .lados button:not(.termo) { min-height: 48px; font-size: 16px; font-weight: 700; border-color: #5fd4ff; } .conta .lados.mm button:not(.termo) { font-size: 22px; min-height: 44px; } .conta .um { margin-top: 8px; }
  .conta .campo .conferir { background: #2c7da0; border-color: #49a3c8; color: #fff; margin-left: auto; } .conta .ops { display: flex; flex-wrap: wrap; gap: 8px; } .conta .ops button.errada { border-color: #a5493f; background: #3a1d1b; }
  .conta .r { margin: 6px 0 0; font-size: 15px; line-height: 1.4; } .conta .r:empty { display: none; } .conta .r.errado { color: #ffb3a5; } .conta .r.certo { color: #7ee2a0; } .conta .r.aviso { color: #ffd27a; }
  .conta .feita { font-size: 17px; font-weight: 700; color: #7ee2a0; margin: 0; } .conta .aj { margin-top: 8px; } .conta .aj p { margin: 6px 0 0; font-size: 15px; line-height: 1.4; color: #ffd27a; }`;
let estilo = false, conta_n = 0;

export function contas({ marcar = escapar, som = () => {}, aoResponder = () => {} } = {}) {
  if (!estilo) { const e = document.createElement('style'); e.textContent = CSS; document.head.appendChild(e); estilo = true; }
  return (c) => {
    const id = 'conta-' + (++conta_n);
    return { ...c, nota: '', visual: `${c.nota ? `<p class="nota">${marcar(c.nota)}</p>` : ''}<div class="conta" id="${id}"></div>`, aguarda: () => fazer(document.getElementById(id), c) };
  };
  async function fazer(raiz, c) {
    let errou = false, contou = false; const vale = c.passos.some((p) => !p.pronto);
    const responder = (certa, erro) => { if (c.acao) { if (!certa) aoResponder(false, { primeira: false, erro }); return; } aoResponder(certa, { primeira: !contou, erro }); contou = true; if (!certa) errou = true; };
    const linhas = document.createElement('div'); raiz.replaceChildren(linhas);
    if (c.ajuda?.length) {
      const aj = document.createElement('div'), b = document.createElement('button'); let k = 0; aj.className = 'aj'; b.type = 'button'; b.textContent = 'Me ajude';
      b.onclick = () => { const a = c.ajuda[k++], p = document.createElement('p'); p.innerHTML = marcar(a.t); aj.appendChild(p); a.ao?.(); som('select_001'); b.textContent = 'Mais ajuda'; if (k >= c.ajuda.length) b.remove(); p.scrollIntoView({ block: 'nearest' }); };
      aj.appendChild(b); raiz.appendChild(aj);
    }
    for (const [i, p] of c.passos.entries()) await linha(linhas, p, i, (certa, erro) => { if (!certa) responder(false, erro); });
    if (vale && !errou) responder(true); else if (vale && !c.acao) aoResponder(true, { primeira: false });
    raiz.querySelector('.aj button')?.remove();
  }
  function linha(pai, p, i, erra) { return new Promise((fim) => {
    const el = document.createElement('div'); el.className = 'lin'; el.passo = p; pai.appendChild(el);   // el.passo serve aos testes
    if (p.p) { const q = document.createElement('p'); q.className = 'p'; q.innerHTML = marcar(p.p); el.appendChild(q); }
    p.aoEntrar?.();
    const r = document.createElement('p'); r.className = 'r'; r.setAttribute('role', 'status');
    const diz = (t, k) => { r.innerHTML = marcar(t); r.className = 'r ' + k; r.scrollIntoView({ block: 'nearest' }); };
    if (p.pronto) {   // exemplo resolvido: uma linha por toque
      const b = document.createElement('button'); b.type = 'button'; b.textContent = p.botao || 'Ver'; el.appendChild(b);
      b.onclick = async () => { b.remove(); const t = document.createElement('p'); t.className = 'txt'; t.innerHTML = marcar(p.pronto); el.appendChild(t); som('select_001'); await p.ao?.(); fim(); };
      el.scrollIntoView({ block: 'nearest' }); return;
    }
    if (p.fazer) {   // ação na cena
      const cx = document.createElement('div'); el.append(cx, r); el.scrollIntoView({ block: 'nearest' });
      Promise.resolve(p.fazer(cx, diz, erra)).then(async () => { cx.remove(); som('confirmation_002'); diz(p.ok || '', 'certo'); await p.ao?.(); fim(); }); return;
    }
    const pronto = async (t) => { if (el.dataset.feita) return; el.dataset.feita = 1; [...el.querySelectorAll('.campo, .ops, .barra, .lados, .um')].forEach((e) => e.remove()); const f = document.createElement('p'); f.className = 'feita'; f.textContent = t; el.insertBefore(f, r); som('confirmation_002'); diz(p.ok || '', 'certo'); await p.ao?.(p.certo); fim(); };
    const igual = (a, b) => typeof a !== 'number' ? a === b : Math.abs(a - b) < 1e-3 || (!!p.mod && Math.abs(Math.abs(a - b) % p.mod - (Math.abs(a - b) % p.mod > p.mod / 2 ? p.mod : 0)) < 1e-3);
    const errado = (v) => { const e = p.erros?.find((q) => igual(q.v, v)); som('error_006'); diz(e?.t || p.dica || 'Ainda não. Olhe a régua e tente de novo.', 'errado'); (e?.ao || p.aoErrar)?.(v); erra(false, e?.erro || p.erro); };
    if (p.opcoes) {
      const g = document.createElement('div'); g.className = 'ops';
      for (const [v, t] of p.opcoes) { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = () => { if (v === p.certo) pronto(t); else { b.classList.add('errada'); b.disabled = true; errado(v); } }; g.appendChild(b); }
      el.append(g, r); el.scrollIntoView({ block: 'nearest' }); return;
    }
    const fmt = p.fmt || String, ler = p.ler || ((s) => { const m = String(s).trim().match(/^[−-]?\d+(?:[.,]\d+)?/); return m ? +m[0].replace('−', '-').replace(',', '.') : null; });
    const g = document.createElement('div'); g.className = 'campo';
    g.innerHTML = `${p.conta ? `<span class="ini">${escapar(p.conta)}</span>` : ''}<input type="text" autocomplete="off" aria-label="${escapar(p.p || 'Resposta')}"><button type="button" class="conferir">Conferir</button>`;
    const x = g.querySelector('input'), b = g.querySelector('.conferir'), s = document.createElement('input'); s.type = 'range'; s.min = p.min; s.max = p.max; s.step = p.passo || 1; s.value = p.v0 ?? p.min ?? 0; s.setAttribute('aria-label', 'Arraste para mudar o número');
    const por = (v) => { x.value = fmt(v); r.textContent = ''; }, dado = () => ler(x.value) ?? p.v0 ?? p.min ?? 0;
    const barra = document.createElement('div'), passo1 = (d, t, nome) => { const k = document.createElement('button'); k.type = 'button'; k.textContent = t; k.setAttribute('aria-label', nome); k.onclick = () => { s.value = +s.value + d * +s.step; s.oninput(); }; return k; };
    barra.className = 'barra'; barra.append(passo1(-1, '‹', 'Diminuir'), s, passo1(1, '›', 'Aumentar')); x.placeholder = '?'; el.append(g); if (!p.semBarra) el.append(barra);
    if (p.botoes) {
      const d = document.createElement('div'); d.className = 'lados' + (p.aoBotao ? '' : ' mm'); el.insertBefore(d, g);
      for (const [t, v, nome] of p.botoes) { const k = document.createElement('button'); k.type = 'button'; k.textContent = t; if (nome) k.setAttribute('aria-label', nome); d.appendChild(k);
        k.onclick = () => { const n = p.aoBotao ? p.aoBotao(v) : Math.min(p.max ?? 1e9, Math.max(p.min ?? 0, dado() + v)); if (n !== undefined) { por(n); if (!p.aoBotao) p.aoMudar?.(n); } }; }
    }
    if (p.ajudar) {
      const d = document.createElement('div'), k = document.createElement('button'); d.className = 'um'; k.type = 'button'; k.textContent = 'Me ajude'; d.appendChild(k); el.append(d);
      k.onclick = async () => { k.disabled = true; som('select_001'); const [v, acabou] = await p.ajudar(); if (!k.isConnected) return; k.disabled = false; k.textContent = 'Mais ajuda'; if (v !== undefined) por(v); if (acabou) d.remove(); };
    }
    el.append(r); p.aoAbrir?.(por);
    s.oninput = () => { x.value = fmt(+s.value); r.textContent = ''; p.aoMudar?.(+s.value); };
    x.oninput = () => { const v = ler(x.value); if (v !== null && !p.aoBotao) { s.value = v; p.aoMudar?.(v); } };
    const conferir = () => { if (!x.value.trim()) { diz(p.vazio || (p.semBarra ? 'Escreva o número.' : 'Arraste a barra ou escreva o número.'), 'aviso'); return; } const v = ler(x.value); if (v === null) { diz((typeof p.formato === 'function' ? p.formato(x.value) : p.formato) || 'Escreva só o número.', 'aviso'); return; } if (p.livre) { p.certo = v; pronto(fmt(v)); return; } if (p.aceita ? p.aceita(v) : igual(v, p.certo)) pronto(`${p.conta ? p.conta + ' ' : ''}${fmt(p.certo)}`); else errado(v); };
    b.onclick = conferir; x.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); conferir(); } };
    el.scrollIntoView({ block: 'nearest' });
  }); }
}
