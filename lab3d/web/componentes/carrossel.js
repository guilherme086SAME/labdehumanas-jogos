// Perguntas curtas em cartões que passam em ordem, um por vez, com caixas de marcar.
// Uso: const girar = carrossel(document.getElementById('opcoes'), { marcar, som, aoResponder });
//      await girar([{ t: 'Pergunta?', opcoes: [{ t: 'Sim', certa: true, explica: '...' }, ...] }, ...]);
// Cartão: t (frase ou pergunta), nota (lembrete), visual (HTML), opcoes, livre (qualquer resposta vale), fixa (não embaralha),
//   aoEntrar(). Opção: t, certa, explica, erro (código), ao() (pode demorar: as caixas esperam a cena terminar).
// Cartão de ação: aguarda() devolve uma promessa; o botão de seguir só aparece quando o aluno faz o que foi pedido, com a frase feito.
// caderno: frase que aparece no cartão depois da resposta certa, para o aluno copiar; pausa: aviso embaixo dela.
// Sem opcoes, o cartão é só leitura. Os pontos e a seta voltam aos cartões já vistos.
const escapar = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const CSS = `
  .carrossel { overflow: hidden; width: 100%; }
  .carrossel .cartao { background: #131c2c; border: 1px solid #2b3956; border-radius: 12px; padding: 12px; }
  .carrossel .cartao.vem { animation: cartao-vem .35s ease-out; }
  .carrossel .cartao.volta { animation: cartao-volta .35s ease-out; }
  @keyframes cartao-vem { from { transform: translateX(100%); opacity: 0; } }
  @keyframes cartao-volta { from { transform: translateX(-100%); opacity: 0; } }
  .carrossel .perg { margin: 0 0 8px; font-size: 16px; line-height: 1.4; font-weight: 700; }
  .carrossel .nota { margin: 0 0 10px; font-size: 14px; line-height: 1.45; color: #cfd9ea; }
  .carrossel .visual { margin: 0 0 10px; }
  .carrossel label { display: flex; align-items: center; gap: 10px; min-height: 44px; box-sizing: border-box; padding: 7px 10px; margin: 0 0 7px;
    border: 1px solid #3b4a66; border-radius: 10px; background: #18233a; font-size: 15px; line-height: 1.3; cursor: pointer; }
  .carrossel label:hover { border-color: #7fe0ff; }
  .carrossel input { appearance: none; flex: 0 0 22px; width: 22px; height: 22px; margin: 0; border: 2px solid #8fa3c4; border-radius: 6px; background: #0b1422;
    display: grid; place-items: center; cursor: inherit; font: 800 16px/1 system-ui, sans-serif; color: #0b1422; }
  .carrossel input:focus-visible { outline: 3px solid #7fe0ff; outline-offset: 2px; }
  .carrossel label.marcada { border-color: #7fe0ff; } .carrossel label.marcada input { background: #7fe0ff; border-color: #7fe0ff; }
  .carrossel label.certa { border-color: #3f9d63; background: #173726; } .carrossel label.certa input { background: #7ee2a0; border-color: #7ee2a0; }
  .carrossel label.errada { border-color: #a5493f; background: #3a1d1b; } .carrossel label.errada input { background: #ff9b8a; border-color: #ff9b8a; }
  .carrossel label.marcada input::before, .carrossel label.certa input::before { content: '✓'; }
  .carrossel label.errada input::before { content: '×'; }
  .carrossel label.parada { cursor: default; opacity: .5; } .carrossel label.certa.parada, .carrossel label.errada.parada, .carrossel label.marcada.parada { opacity: 1; }
  .carrossel .explica { margin: 2px 0 8px; font-size: 15px; line-height: 1.4; }
  .carrossel .explica:empty { display: none; }
  .carrossel .explica.certo { color: #7ee2a0; } .carrossel .explica.errado { color: #ffb3a5; } .carrossel .explica.espera { color: #ffd27a; }
  .carrossel .caderno { margin: 10px 0 4px; padding: 10px 12px; border-left: 4px solid #ffd27a; background: #221d10; border-radius: 0 8px 8px 0; color: #ffe6b0; font-size: 16px; line-height: 1.45; font-weight: 700; } .carrossel .caderno small { display: block; font-size: 12px; font-weight: 600; color: #d8c08a; margin-bottom: 2px; }
  .carrossel .pe { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 44px; margin-top: 8px; }
  .carrossel .pontos { display: flex; gap: 7px; }
  .carrossel .pontos i { width: 9px; height: 9px; border-radius: 50%; background: #33425f; }
  .carrossel .pontos i.feito { background: #7ee2a0; } .carrossel .pontos i.aqui { background: #7fe0ff; box-shadow: 0 0 0 3px rgba(127, 224, 255, .25); }
  .carrossel .volta-bt { min-width: 44px; min-height: 44px; border: 1px solid #3b4a66; border-radius: 10px; background: none; color: #eef2f8; font-size: 20px; cursor: pointer; }
  .carrossel .segue-bt { min-height: 44px; padding: 0 16px; border: 1px solid #49a3c8; border-radius: 10px; background: #2c7da0; color: #fff; font: 700 15px system-ui, sans-serif; cursor: pointer; }
  .carrossel .pe:has(.volta-bt[disabled]):has(.segue-bt.some):not(:has(i)) { display: none; }
  .carrossel [disabled].volta-bt, .carrossel .some { visibility: hidden; }
  @media (prefers-reduced-motion: reduce) { .carrossel .cartao { animation: none !important; } }`;

let comEstilo = false;
export function carrossel(caixa, { marcar = escapar, som = () => {}, aoResponder = () => {} } = {}) {
  if (!comEstilo) { const e = document.createElement('style'); e.textContent = CSS; document.head.appendChild(e); comEstilo = true; }
  return (cartoes) => new Promise((fim) => {
    const raiz = document.createElement('div'); raiz.className = 'carrossel';
    caixa.replaceChildren(raiz);
    let atual = -1, longe = -1;   // cartão na tela e o mais avançado já aberto
    const feitos = cartoes.map(() => false), telas = [];

    function montar(c, i) {
      const el = document.createElement('div'); el.className = 'cartao';
      el.innerHTML = `<p class="perg">${marcar(c.t)}</p>${c.visual ? `<div class="visual">${c.visual}</div>` : ''}${c.nota ? `<p class="nota">${marcar(c.nota)}</p>` : ''}
        <div class="lista" role="group" aria-label="${escapar(c.t)}"></div><p class="explica" role="status"></p>
        <div class="pe"><button type="button" class="volta-bt" aria-label="Cartão anterior">‹</button>
        <span class="pontos" aria-label="Cartão ${i + 1} de ${cartoes.length}"></span><button type="button" class="segue-bt some"></button></div>`;
      const explica = el.querySelector('.explica'), segue = el.querySelector('.segue-bt'), volta = el.querySelector('.volta-bt');
      volta.disabled = i === 0;
      volta.onclick = () => ir(i - 1);
      const liberar = () => {
        if (!feitos[i] && c.caderno) { const k = document.createElement('div'); k.className = 'caderno'; k.innerHTML = `<small>Para o caderno</small>${marcar(c.caderno)}`; el.insertBefore(k, el.querySelector('.pe')); if (c.pausa) el.insertBefore(Object.assign(document.createElement('p'), { className: 'nota', textContent: c.pausa }), el.querySelector('.pe')); }
        feitos[i] = true;
        segue.textContent = c.segue || 'Continuar ›'; segue.classList.remove('some'); pontos(el, i);
      };
      segue.onclick = () => (i + 1 < cartoes.length ? ir(i + 1) : fim());
      if (c.aguarda) {
        el.fazer = async () => {
          await c.aguarda();
          explica.innerHTML = marcar(c.feito || ''); explica.className = 'explica certo'; som('confirmation_002'); liberar();
          segue.scrollIntoView({ block: 'nearest' });
        };
        return el;
      }
      if (!c.opcoes) { liberar(); return el; }
      const lista = c.fixa || c.livre ? c.opcoes : [...c.opcoes].sort(() => Math.random() - 0.5);
      let errou = false, ocupado = false;
      const linhas = lista.map((o) => {
        const l = document.createElement('label'), x = document.createElement('input');
        x.type = 'checkbox'; l.append(x, Object.assign(document.createElement('span'), { textContent: o.t }));
        el.querySelector('.lista').appendChild(l);
        x.onchange = async () => {
          if (ocupado) return;
          if (c.livre) {   // qualquer resposta vale e pode ser trocada: só uma caixa fica marcada
            linhas.forEach((q) => { q.l.classList.toggle('marcada', q.o === o); q.x.checked = q.o === o; });
            som('select_001'); o.ao?.(); explica.textContent = o.explica || ''; explica.className = 'explica'; liberar(); return;
          }
          ocupado = true;
          linhas.forEach((q) => { q.x.disabled = true; q.l.classList.add('parada'); });
          if (o.ao) {
            l.classList.add('marcada'); som('select_001'); volta.disabled = true;
            explica.textContent = o.espera || ''; explica.className = 'explica espera';
            await o.ao();
            l.classList.remove('marcada'); volta.disabled = i === 0;
          }
          l.classList.add(o.certa ? 'certa' : 'errada');
          explica.innerHTML = marcar(o.explica || ''); explica.className = 'explica ' + (o.certa ? 'certo' : 'errado');
          som(o.certa ? 'confirmation_002' : 'error_006');
          aoResponder(!!o.certa, { primeira: !errou, erro: o.erro });
          if (o.certa) liberar();
          else {
            errou = true; ocupado = false;
            linhas.forEach((q) => { if (!q.l.classList.contains('errada')) { q.x.disabled = false; q.x.checked = false; q.l.classList.remove('parada'); } });
          }
          (o.certa ? segue : explica).scrollIntoView({ block: 'nearest' });
        };
        return { l, x, o };
      });
      return el;
    }
    function pontos(el, i) {
      el.querySelector('.pontos').innerHTML = cartoes.length < 2 ? '' : cartoes.map((_, k) => `<i class="${k === i ? 'aqui' : feitos[k] ? 'feito' : ''}"></i>`).join('');
    }
    function ir(i) {
      const tras = i < atual, nova = i > longe;
      atual = i;
      if (nova) { longe = i; telas[i] = montar(cartoes[i], i); }
      const el = telas[i];
      el.classList.remove('vem', 'volta'); void el.offsetWidth; el.classList.add(tras ? 'volta' : 'vem');
      pontos(el, i);
      raiz.replaceChildren(el);
      if (nova) Promise.resolve(cartoes[i].aoEntrar?.()).then(() => el.fazer?.());
      raiz.scrollIntoView({ block: 'nearest' });
    }
    ir(0);
  });
}
