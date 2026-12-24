// Que horas são lá?: as telas, em carrossel. Parte 1 (etapas 1 a 4): só o lugar muda a hora. Parte 2 (5 a 7): a viagem, a lei e a data.
// Método: só duas coisas mudam a hora, trocar de lugar ou o tempo passar. Design: notas/design/3d-que-horas-sao-la-3.md. A cena vem de fusos.js.
import { carrossel } from '../../componentes/carrossel.js';
import { contas } from '../../componentes/contas.js';
import { EM, HORA, HORAS, GRAUS, LADOS, MAIS, textoFuso, mod } from './tempo.js';

export const TERMOS = {
  fuso: { nome: 'Fuso horário', cor: '#7fe0ff', formas: ['fuso horário', 'fusos horários'], texto: 'Uma das 24 faixas em que o globo é repartido, de polo a polo. Dentro dela, todos usam a mesma hora.' },
  longitude: { nome: 'Longitude', cor: '#ffb45c', formas: ['longitudes', 'longitude'], texto: 'Quantos graus um lugar está a leste ou a oeste de Greenwich. Vai de 0° a 180° para cada lado.' },
  greenwich: { nome: 'Greenwich', cor: '#7fe0c8', formas: ['Greenwich'], texto: 'Bairro de Londres por onde passa o meridiano de 0°. As longitudes e os fusos são contados a partir dele.' },
  teorico: { nome: 'Fuso teórico', cor: '#9fd0ff', formas: ['fuso teórico', 'fusos teóricos'], texto: 'Faixa reta de 15°, de polo a polo. É a que sai da conta da longitude.' },
  legal: { nome: 'Fuso legal', cor: '#f7a8d8', formas: ['fuso legal', 'fusos legais'], texto: 'O fuso que vale de verdade. O governo decide por lei, e o limite costuma seguir as divisas.' },
  verao: { nome: 'Horário de verão', cor: '#ffd27a', formas: ['horário de verão'], texto: 'O relógio adiantado em 1 hora durante uma parte do ano. A cidade continua no mesmo lugar.' },
  data: { nome: 'Linha internacional da data', cor: '#ff9bb0', formas: ['linha internacional da data', 'linha da data'], texto: 'Linha combinada entre os países, perto do meridiano de 180°. A oeste dela, o calendário está um dia à frente.' },
  solar: { nome: 'Meio-dia solar', cor: '#ffd23f', formas: ['meio-dia solar'], texto: 'O momento em que o Sol está mais alto no céu de um lugar. Cada longitude tem o seu.' },
  utc: { nome: 'UTC e GMT', cor: '#c3ccff', formas: ['UTC', 'GMT'], texto: 'UTC é a hora mundial, a do fuso zero. GMT, a hora média de Greenwich, é o nome antigo. UTC−3 quer dizer 3 horas a menos que no fuso zero.' },
  central: { nome: 'Meridiano central', cor: '#d3b8ff', formas: ['meridiano central'], texto: 'A linha no meio de um fuso. É sempre um múltiplo de 15°. A faixa vai 7,5° para cada lado.' },
};

const { Londres, Lima, Pequim, Recife, Manaus, Apia, Auckland, Honolulu } = EM, Brasilia = EM['Brasília'], SaoPaulo = EM['São Paulo'], RioBranco = EM['Rio Branco'];
const oculta = (c) => ({ ...c, segredo: true }), comDia = (c) => ({ ...c, dia: true }), embaixo = (c) => ({ ...c, desce: true }), curto = (c) => ({ ...c, nome: `${c.nome} (${textoFuso(c.fuso)})`, curto: c.nome });
const nomeLado = (n) => (n > 0 ? 'leste' : 'oeste'), pt = (c) => [c.lat, c.lon];
const ESTADOS = { AC: 'Acre', AL: 'Alagoas', AM: 'Amazonas', AP: 'Amapá', BA: 'Bahia', CE: 'Ceará', DF: 'Distrito Federal', ES: 'Espírito Santo', GO: 'Goiás', MA: 'Maranhão', MG: 'Minas Gerais', MS: 'Mato Grosso do Sul', MT: 'Mato Grosso', PA: 'Pará', PB: 'Paraíba', PE: 'Pernambuco', PI: 'Piauí', PR: 'Paraná', RJ: 'Rio de Janeiro', RN: 'Rio Grande do Norte', RO: 'Rondônia', RR: 'Roraima', RS: 'Rio Grande do Sul', SC: 'Santa Catarina', SE: 'Sergipe', SP: 'São Paulo', TO: 'Tocantins' };
const DIA_ = { dom: 'Domingo', seg: 'Segunda', ter: 'Terça', qua: 'Quarta', qui: 'Quinta', sex: 'Sexta', sab: 'Sábado' };
export const botao = (id, t) => `<button type="button" class="bt prim" id="${id}">${t}</button>`;

// peças de cartão que mexem na cena; extras.js usa as mesmas
export function pecas({ cena, tocar }) {
  const { terra } = cena, $ = (id) => document.getElementById(id);
  const toque = (id) => new Promise((f) => { const b = $(id); b.onclick = () => { b.remove(); f(); }; });
  // um botão dentro de um passo da conta: a promessa termina quando a ação acaba
  const aperte = (t, acao) => (cx) => new Promise((fim) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'conferir'; b.textContent = t; b.onclick = async () => { b.remove(); await acao(); fim(); }; cx.appendChild(b); });
  const lados = (cx, f) => { const d = document.createElement('div'); d.className = 'lados'; for (const [t, v, nome] of LADOS) { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.setAttribute('aria-label', nome); b.onclick = () => f(v); d.appendChild(b); } cx.appendChild(d); };
  // situação nova: a hora mundial, as cidades, a fileira e a vista
  async function situar({ utc, cidades = [], fila, ver, seg = 1.4, noite = 0.4, bordas = 0.6 }) {
    cena.semRota(); cena.aviso(); terra.riscar([]); cena.zero(null); cena.cidades([]); cena.fila(fila || null); if (utc !== undefined) cena.porHora(utc, true); cena.cidades(cidades); cena.noite(noite); cena.bordas(bordas);
    if (ver) await cena.olhar(ver[0], ver[1], ver[2] || 0, seg);
  }
  // andar até um lugar, um fuso por toque: acaba quando o aluno chega
  const andeAte = (p, de, para, o = {}) => ({ p, ...o, fazer: (cx, diz, erra) => new Promise((fim) => {
    const alvo = o.n ?? cena.relogio(para).fuso - cena.relogio(de).fuso; let avisou = false;
    cena.partir({ de, ate: para, n: o.n, graus: o.graus, aoParar: (n) => {
      if (n === alvo) { fim(); return; }
      if (n * alvo < 0) { diz(`Você foi para ${nomeLado(n)}. ${para} fica a ${nomeLado(alvo)} de ${de}.`, 'errado'); if (!avisou) { avisou = true; tocar('error_006'); erra(false, 'lado-trocado'); } }
      else diz(Math.abs(n) > Math.abs(alvo) ? `Você passou de ${para}. Volte.` : '', 'aviso');
    } }); lados(cx, cena.pular);
  }), ao: async () => { await cena.chegar(); await o.ao?.(); } });
  // a hora de outro lugar: os botões andam na fileira e no globo; também se arrasta o alfinete ou se escreve
  const horaLa = (p, de, para, certo, o = {}) => ({ p, certo, ...HORA, semBarra: true, botoes: LADOS, vazio: 'Toque em Oeste ou em Leste, ou escreva a hora.', aoAbrir: (por) => cena.partir({ de, ate: para, n: o.n, semGlobo: o.semGlobo, aoMover: por }), aoBotao: cena.pular, ajudar: cena.ajudar, ...o, ao: async () => { await cena.chegar(); await o.ao?.(); } });
  // o tempo que passa no relógio de uma cidade
  const passaTempo = (p, cidade, horas, certo, o = {}) => ({ p, certo, ...HORA, semBarra: true, vazio: 'Escreva a hora, ou arraste o alfinete azul na fileira.', aoAbrir: (por) => cena.contar({ de: cidade, horas, aoMover: por }), ajudar: cena.ajudar, ...o, ao: async () => { await cena.chegar(); await o.ao?.(); } });
  // sozinho: um alfinete solto, que o aluno leva até a resposta
  const horaSolta = (p, cidade, certo, o = {}) => ({ p, certo, ...HORA, semBarra: true, vazio: 'Escreva a hora, ou arraste o alfinete azul na fileira.', aoAbrir: (por) => cena.soltar({ de: cidade, aoMover: por }), ...o, ao: async () => { cena.soltar(null); await o.ao?.(); } });
  const numero = (p, conta, certo, o = {}) => ({ p, conta, certo, semBarra: true, botoes: MAIS, min: 0, max: 60, ...o });
  const queDia = (certo, opcoes, erros, o = {}) => ({ p: 'De que dia?', certo, opcoes: opcoes.map((k) => [k, DIA_[k]]), erros, ...o });
  // o avião anda e o tempo passa nos relógios; de: hora em que a barra do voo começa na fileira
  async function voar(A, B, h, seg, de) {
    terra.trilho(pt(A), pt(B), 0xffffff); cena.andar('Avião', pt(A), pt(B), 0); tocar('aviao', 0.3);
    await cena.passar(cena.utc + h, seg, { durante: (k) => { cena.andar('Avião', pt(A), pt(B), k); if (de !== undefined) { cena.pulos([{ de, ate: de + h * k, tipo: 'tempo', t: `+${Math.floor(h * k + 1e-6)} h` }]); cena.fileira.seguir(de + h * k); } } }); tocar('aviao', 0);
  }
  return { $, toque, aperte, lados, situar, andeAte, horaLa, passaTempo, horaSolta, numero, queDia, voar };
}

export async function etapas({ tocar, avisar, cena, marcar, de = 1, guarda }) {
  const TOTAL = 7, { terra } = cena, { $, toque, aperte, lados, situar, andeAte, horaLa, passaTempo, horaSolta, numero, queDia, voar } = pecas({ cena, tocar });
  let certas = 0, total = 0, etapa = 0;
  const erros = [];
  const contar = (certa, { primeira, erro }) => {
    if (primeira) total++;
    if (certa && primeira) { certas++; avisar('acerto', { passo: etapa }); }
    if (!certa && erro && !erros.includes(erro)) erros.push(erro);
  };
  const perguntar = carrossel($('opcoes'), { marcar, som: tocar, aoResponder: contar }), conta = contas({ marcar, som: tocar, aoResponder: contar });
  function passo(n, titulo, texto) {
    etapa = n; $('passo-n').textContent = `${n} de ${TOTAL}`; $('barra').style.width = `${((n - 1) / TOTAL) * 100}%`;
    $('passo-t').textContent = titulo; $('passo-i').innerHTML = marcar(texto); $('painel').scrollTop = 0; cena.limpar(); cena.fila(null);
  }
  const falta = (lon) => mod(cena.lonMeioDia() - lon + 180, 360) - 180;
  const girarAte = async (lon, passou) => { cena.girar(true, lon, passou); await cena.ate(() => cena.solto() && Math.abs(falta(lon)) < 6); cena.girar(false); cena.aviso(); tocar('confirmation_002'); await cena.passar(cena.utc + falta(lon) / 15, 0.4, { junto: true }); };
  const ATLANTICO = [14, -24];   // vista em que cabem as Américas e a Europa

  // ---------- 1: o Sol chega antes a leste ----------
  async function solPrimeiro() {
    passo(1, 'O Sol chega antes a leste', 'Gire a Terra e descubra quem vê o Sol primeiro.');
    const A = { ...Recife, fuso: undefined, palavra: true }, B = { ...RioBranco, fuso: undefined, palavra: true, desce: true }; cena.meioDia(true);
    await perguntar([
      { t: 'Gire a Terra até o Sol ficar no ponto mais alto em Recife.', nota: 'Em Recife ainda é noite. Gire até o alvo vermelho chegar à linha amarela: nela é meio-dia. Arraste a Terra, ou segure o botão.',
        aoEntrar: () => { cena.porHora(7.65); cena.diaNoite(true); cena.cidades([A]); cena.mirar(Recife); return cena.deLado(-4, 0.8); }, aguarda: async () => { await girarAte(-35); cena.mirar(Recife, true); },
        feito: 'Recife saiu da noite, passou pela manhã e chegou ao meio-dia.' },
      { t: 'Continue girando até o meio-dia chegar a Rio Branco.', aoEntrar: () => { cena.cidades([A, B]); cena.mirar(RioBranco); return cena.deLado(-4, 0.6); }, aguarda: async () => { await girarAte(RioBranco.lon); cena.mirar(RioBranco, true); },
        feito: 'O Sol ficou parado. Quem girou foi a Terra, de oeste para leste.' },
      { t: 'Compare a sombra do Hu nas duas cidades.', nota: 'O Hu está nas duas cidades no mesmo instante. Você olha para o norte: o oeste fica à esquerda, e o leste, à direita. A seta amarela é a luz do Sol chegando.', visual: botao('sombra', 'Ver as sombras'),
        aguarda: async () => { await toque('sombra'); cena.doChao([{ nome: 'Rio Branco', lat: RioBranco.lat, lon: RioBranco.lon }, { nome: 'Recife', lat: Recife.lat, lon: Recife.lon }]); cena.mirar(null); await cena.olhar(-6, -84); },
        feito: 'Em Rio Branco é meio-dia: o Sol está quase em cima, e a sombra quase some. Em Recife o Sol já desceu para o oeste, e a sombra cresceu para o leste: é de tarde.' },
      { t: 'É meio-dia em Rio Branco. Por que em Recife já é de tarde?', nota: 'Pense em qual das duas passou primeiro pela linha amarela.', opcoes: [
        { t: 'Recife fica a leste e passou diante do Sol antes', certa: true, explica: 'Isso. Quem está a leste sai do escuro primeiro.' },
        { t: 'Recife fica a leste, e o Sol ainda vai chegar lá', erro: 'leste-mais-cedo', explica: 'Não. Você girou a Terra: Recife passou primeiro.' },
        { t: 'Recife fica mais perto do Equador, e lá o Sol anda mais depressa', erro: 'latitude-muda-hora', explica: 'Não. As duas ficam quase à mesma distância do Equador. O que muda a hora é estar a leste ou a oeste.' }],
        caderno: 'Quem está a leste vê o Sol primeiro. Lá é mais tarde.' },
    ]);
  }

  // ---------- 2: um fuso, uma hora ----------
  async function umFuso() {
    passo(2, 'Um fuso, uma hora', 'Leia a hora de dois lugares. Depois ande pelo mapa e veja quanto ela muda.');
    const nove = { utc: 12, fila: { de: 0, ate: 23, foco: 10 }, ver: ATLANTICO }; let toques = 0;
    await perguntar([
      { t: 'Gire a Terra até Brasília marcar 9h.', nota: 'O anel mostra as 24 horas do dia. O 12h fica no meio do lado claro, e o 0h, no meio do lado escuro. Leve Brasília até a casa de moldura vermelha.',
        aoEntrar: () => { cena.diaNoite(true, false); cena.bordas(0.6); cena.anel(true, 9); cena.porHora(7); cena.cidades([embaixo(Brasilia)]); cena.mirar(Brasilia, false, false); return cena.deLado(-3, 1); },
        aguarda: async () => { await girarAte(0, 'Passou das 9h. Volte um pouco.'); cena.mirar(Brasilia, true); cena.anel(true); },
        feito: 'Brasília saiu do escuro e passou por 6h, 7h e 8h. O anel ficou parado, com a luz.' },
      conta({ t: 'Agora leia: que horas são em Londres?', nota: 'Ache Londres no globo. Siga a faixa clara dela até o anel.',
        aoEntrar: () => { cena.mirar(null); cena.cidades([embaixo(Brasilia), oculta(Londres)]); cena.destaque(-3, 0); return cena.olhar(...ATLANTICO); }, passos: [
          { p: 'Hora em Londres', certo: 12, ...HORA, semBarra: true, vazio: 'Toque na casa do anel ou escreva a hora.', aoAbrir: (por) => cena.tocar((la, lo) => { if (Math.abs(la) < 9) por(mod(Math.round(cena.utc + lo / 15), 24)); }), erros: [{ v: 9, erro: 'mesma-hora', t: 'Essa é a hora de Brasília. Leia na faixa de Londres.' }], dica: 'Londres fica ao norte. Desça pela faixa clara dela até o anel.',
            ok: '12h em Londres e 9h em Brasília, no mesmo instante. Você não fez conta: leu.', ao: async () => { cena.tocar(null); cena.relogio('Londres').segredo = false; await cena.abrirAnel(nove.fila); cena.destaque(); cena.diaNoite(false); cena.noite(0.4); } }],
        feito: 'O anel se abriu e virou a fileira das horas. A ordem é a mesma: oeste à esquerda, leste à direita.' }),
      conta({ acao: true, t: 'Ande de Brasília até Londres, um fuso por vez.', nota: 'Cada faixa do globo é um fuso horário. Dentro dela, todos usam a mesma hora.', aoEntrar: () => situar({ ...nove, cidades: [Brasilia, Londres] }), passos: [andeAte('Toque no lado certo e olhe a fileira.', 'Brasília', 'Londres')], feito: 'Foram 3 fusos para leste: 3 horas a mais.' }),
      conta({ acao: true, t: 'Agora ande de Brasília até Lima, no Peru.', aoEntrar: () => situar({ ...nove, fila: { de: 0, ate: 23, foco: 8 }, cidades: [Brasilia, oculta(Lima)], ver: [2, -50] }), passos: [andeAte('Ache Lima no globo. Ela fica a leste ou a oeste de Brasília?', 'Brasília', 'Lima')], feito: 'Foram 2 fusos para oeste: 2 horas a menos.' }),
      conta({ t: 'São 9h em Brasília. Que horas são em Pequim, na China?', nota: 'Pequim fica 11 fusos a leste.', aoEntrar: () => situar({ ...nove, fila: { de: 0, ate: 23, foco: 13 }, cidades: [Brasilia, oculta(Pequim)] }), passos: [
        horaLa('Hora em Pequim', 'Brasília', 'Pequim', 20, { aoBotao: (d) => { if (++toques === 3) cena.aviso('Contar de um em um demora. São 11 fusos para leste: some 11.'); return cena.pular(d); },
          erros: [{ v: 22, erro: 'lado-trocado', t: 'Você foi para oeste. Pequim fica a leste: o Sol chegou lá antes.' }, { v: 19, erro: 'contou-a-saida', t: 'Faltou 1. O primeiro fuso é o vizinho de Brasília, e não o dela.' }, { v: 11, erro: 'so-a-diferenca', t: '11 é o número de fusos. Some às 9h de Brasília.' }], dica: 'São 11 fusos para leste. Cada um soma 1 hora às 9h.',
          ok: '9 + 11 = 20. Em Pequim já é noite.', ao: async () => { cena.aviso(); await cena.olhar(24, 104); } })],
        caderno: 'Um fuso para leste, 1 hora a mais. Um fuso para oeste, 1 hora a menos.' }),
    ]);
  }

  // ---------- 3: passou da meia-noite ----------
  async function meiaNoite() {
    passo(3, 'Passou da meia-noite', 'Às vezes o caminho atravessa a meia-noite. Aí muda também o dia.');
    const G = { ...EM['Cidade da Guatemala'], curto: 'Guatemala' }, dois = { de: 12, ate: 35, dia0: 0, foco: 23 }, SP = comDia(SaoPaulo), L = comDia(Londres);
    await perguntar([
      conta({ t: 'São 15h em Brasília. Que horas são na Cidade da Guatemala?', nota: 'Conte os fusos no globo.', aoEntrar: () => situar({ utc: 18, cidades: [Brasilia, oculta(G)], fila: { de: 0, ate: 23, foco: 13 }, ver: [4, -66] }), passos: [
        horaLa('Hora na Guatemala', 'Brasília', G.nome, 12, { erros: [{ v: 18, erro: 'lado-trocado', t: 'Você somou. A Guatemala fica a oeste: lá é mais cedo.' }, { v: 11, erro: 'contou-a-saida', t: 'Você contou a faixa de Brasília. Comece pela faixa vizinha.' }], dica: 'Conte as faixas de Brasília até a Guatemala. Para oeste, tire 1 hora em cada uma.', ok: '3 fusos para oeste: 15 − 3 = 12h.' })] }),
      conta({ t: 'São 22h de segunda em São Paulo. Que dia e que horas são em Londres?', aoEntrar: () => situar({ utc: 25, cidades: [SP, oculta(L)], fila: dois, ver: ATLANTICO, noite: 0.5 }), passos: [
        andeAte('Ande até Londres e olhe o nome do dia na fileira.', 'São Paulo', 'Londres'),
        numero('Agora com números. Some os 3 fusos.', '22 + 3 =', 25, { v0: 22, dica: 'Some 3 a 22, mesmo que passe de 24.' }),
        numero('O dia só tem 24 horas. Tire um dia.', '25 − 24 =', 1, { fmt: (v) => `${v}h`, max: 25, erros: [{ v: 25, erro: 'esqueceu-meia-noite', t: 'O relógio volta para 0 à meia-noite. Tire 24.' }], dica: 'Quanto sobra de 25 quando você tira 24?' }),
        queDia('ter', ['dom', 'seg', 'ter'], [{ v: 'seg', erro: 'esqueceu-meia-noite', t: 'Olhe a fileira: você passou pela meia-noite.' }, { v: 'dom', erro: 'lado-trocado', t: 'Para leste é mais tarde: o dia vai para a frente.' }], { ok: '1h de terça.' })],
        ajuda: [{ t: 'Na fileira, cada pulo é 1 hora: 23h, 0h, 1h.' }, { t: 'A linha branca é a meia-noite. Depois dela, o dia é outro.' }] }),
      conta({ t: 'É 1h de terça em Londres. Que dia e que horas são em Lima?', nota: 'Lima fica 5 fusos a oeste.', aoEntrar: () => situar({ utc: 25, cidades: [L, oculta(comDia(Lima))], fila: { ...dois, foco: 22 }, ver: [16, -36], noite: 0.5 }), passos: [
        horaLa('Hora em Lima', 'Londres', 'Lima', 20, { erros: [{ v: 6, erro: 'lado-trocado', t: 'Você somou. Lima fica a oeste: lá é mais cedo.' }, { v: 4, erro: 'virou-a-conta', t: '5 − 1 é a conta ao contrário. De 1h, volte 5 horas.' }, { v: 21, erro: 'contou-a-saida', t: 'Você contou a faixa de Londres. Comece pela faixa vizinha.' }], dica: 'De 1 não dá para tirar 5. Some um dia antes: 1 + 24 = 25.', ok: '1 + 24 = 25, e 25 − 5 = 20h.' }),
        queDia('seg', ['dom', 'seg', 'ter'], [{ v: 'ter', erro: 'esqueceu-meia-noite', t: 'Olhe a fileira: você voltou pela meia-noite.' }, { v: 'dom', erro: 'voltou-demais', t: 'Só há uma meia-noite no caminho: volte um dia só.' }], { ok: '20h de segunda.' })],
        caderno: 'Passou de 24, tire 24: é o dia seguinte. Faltou hora, some 24: é o dia anterior.' }),
    ]);
  }

  // ---------- 4: a prova deu a longitude ----------
  async function longitude() {
    passo(4, 'A prova deu a longitude', 'Muitas questões não dizem o fuso. Dizem só "45° O". Aprenda a passar de graus para fusos.');
    const G = { ...Londres, nome: 'Greenwich' }, em = (nome, lat, lon) => ({ nome, lat, lon, fuso: lon / 15 }), CIANO = 0x4fd8ff, dia = { de: 0, ate: 23 };
    await perguntar([
      conta({ t: 'Quantos graus tem um fuso?', nota: 'Você está em cima do polo Norte. A volta na Terra tem 360° e é repartida em 24 fusos iguais.', aoEntrar: () => situar({ utc: 12, ver: [68, -30], noite: 0.6, bordas: 1 }), passos: [
        numero('Reparta a volta pelos fusos. A faixa azul mostra a sua resposta.', '360 ÷ 24 =', 15, { ...GRAUS, max: 360, botoes: [['− 5°', -5, 'Diminuir 5 graus'], ['+ 5°', 5, 'Aumentar 5 graus']], aoMudar: (v) => cena.faixa(-7.5, Math.min(360, Math.max(0, v))), erros: [{ v: 30, erro: 'dividiu-por-12', t: 'Com 30° caberiam só 12 fusos na volta. O dia tem 24 horas.' }, { v: 24, erro: 'graus-por-hora', t: '24 é o número de fusos. A largura é 360 ÷ 24.' }], dica: 'Comece por um quarto da volta: 90° para 6 fusos.', ok: '15° em cada fuso.', ao: () => cena.faixa(-7.5, 15) })],
        ajuda: [{ t: 'Um quarto da volta tem 90° e 6 fusos. Conte as faixas azuis.', ao: () => cena.faixa(-52.5, 90) }, { t: 'Reparta 90 por 6. 6 × 10 = 60, e ainda faltam 30.' }] }),
      conta({ acao: true, t: 'Ande de Greenwich até 45° O.', nota: 'A longitude conta os graus a partir de Greenwich, em Londres. Cada passo seu anda um fuso, de 15°.', aoEntrar: async () => { const p = situar({ utc: 12, cidades: [G, oculta(em('45° O', -14, -45))], fila: { ...dia, foco: 10 }, ver: ATLANTICO }); cena.zero(0, '0°'); await p; }, passos: [
        andeAte('Olhe os graus mudarem no globo.', 'Greenwich', '45° O', { graus: true }),
        numero('Quantos fusos foram?', '45 ÷ 15 =', 3, { dica: 'Quantas vezes 15 cabe em 45?', ok: '3 fusos a oeste de Greenwich. Por isso o fuso de Brasília é o −3. A leste, o sinal é +.', ao: () => { cena.zero(0, ''); cena.numerar(true, -32); } })] }),
      conta({ t: 'São 9h a 45° O. Que horas são a 30° L?', aoEntrar: async () => { cena.numerar(false); const p = situar({ utc: 12, cidades: [em('45° O', -14, -45), oculta(em('30° L', 22, 30))], fila: { ...dia, foco: 11 }, ver: [6, -8] }); cena.zero(0, 'Greenwich 0°'); terra.riscar([[-45, 0xffffff, 3], [30, 0xffffff, 3]]); await p; }, passos: [
        numero('De 45° O até Greenwich são quantos fusos?', '45 ÷ 15 =', 3, { dica: 'Quantas vezes 15 cabe em 45?', ao: () => cena.faixa(-37.5, 45) }),
        numero('E de Greenwich até 30° L?', '30 ÷ 15 =', 2, { dica: 'Quantas vezes 15 cabe em 30?', ao: () => cena.faixa(-37.5, 75) }),
        horaLa('Que horas são a 30° L?', '45° O', '30° L', 14, { erros: [{ v: 10, erro: 'longe-greenwich', t: 'Com 1 fuso você para a 30° O, no meio do Atlântico. Siga até Greenwich e continue.' }, { v: 4, erro: 'lado-trocado', t: 'Você tirou 5 horas. 30° L fica a leste: some.' }, { v: 12, erro: 'parou-em-greenwich', t: '12h é a hora em Greenwich. Ainda faltam 2 fusos.' }], dica: 'Some os fusos dos dois lados de Greenwich: 3 + 2.', ok: '3 + 2 = 5 fusos para leste. 9 + 5 = 14h.' })] }),
      conta({ t: 'São 12h a 30° O. Que horas são a 75° O?', aoEntrar: async () => { const p = situar({ utc: 14, cidades: [em('30° O', 4, -30), oculta(em('75° O', 4, -75))], fila: { ...dia, foco: 10 }, ver: [8, -48] }); cena.zero(0, 'Greenwich 0°'); terra.riscar([[-30, 0xffffff, 3], [-75, 0xffffff, 3]]); await p; }, passos: [
        horaLa('Hora a 75° O', '30° O', '75° O', 9, { erros: [{ v: 5, erro: 'somou-mesmo-lado', t: 'Os dois ficam a oeste. Conte só o caminho entre eles.' }, { v: 15, erro: 'lado-trocado', t: '75° O fica mais a oeste: lá é mais cedo.' }], dica: '30 ÷ 15 = 2, e 75 ÷ 15 = 5. Quantos fusos há de 2 até 5?', ok: 'De 2 a 5 são 3 fusos para oeste. 12 − 3 = 9h.' })] }),
      conta({ t: 'Enem 2008 (adaptada). A abertura dos Jogos de Pequim foi às 20h08 de lá. Que horas eram no Amapá?', nota: 'Pequim usa o fuso +8, e o Amapá, o −3. Algumas provas escrevem UTC+8 e UTC−3.', aoEntrar: async () => { const p = situar({ utc: 12 + 8 / 60, cidades: [curto(Pequim), oculta(curto({ nome: 'Amapá', lat: 1, lon: -51, fuso: -3 }))], fila: { ...dia, foco: 15 }, ver: [26, 98] }); cena.numerar(true, -14); await p; }, passos: [
        horaLa('Hora no Amapá', 'Pequim (+8)', 'Amapá (−3)', 9 + 8 / 60, { erros: [{ v: 15 + 8 / 60, erro: 'longe-greenwich', t: '8 − 3 não chega ao Amapá. De +8 até 0 são 8 fusos, e ainda faltam 3.' }, { v: 12 + 8 / 60, erro: 'parou-em-greenwich', t: 'Essa é a hora em Greenwich. Ainda faltam 3 fusos até o Amapá.' }, { v: 7 + 8 / 60, erro: 'lado-trocado', t: 'São 11 fusos, mas para oeste: tire.' }, { v: 1 + 8 / 60, erro: 'longe-greenwich', t: 'Você somou 5. O Amapá fica a oeste de Pequim, e são 11 fusos.' }, { v: 4 + 8 / 60, erro: 'lado-trocado', t: 'Você somou 8. O Amapá fica a oeste de Pequim: tire, e tire 11.' }], dica: 'De +8 até 0, e depois de 0 até −3: quantos fusos ao todo?', ok: '8 + 3 = 11 fusos para oeste. 20h08 − 11 horas = 9h08.', ao: () => guarda?.por() })],
        caderno: 'Divida a longitude por 15 para achar os fusos. Se Greenwich fica no meio do caminho, some os dois lados.', pausa: 'Fim da parte 1. Você pode parar aqui: da próxima vez, a atividade oferece a parte 2.', segue: 'Ir para a parte 2 ›' }),
    ]);
  }

  // ---------- 5: a que horas o avião chega? ----------
  async function voo() {
    passo(5, 'A que horas o avião chega?', 'Num voo, duas coisas mudam a hora: o lugar e o tempo que passa. Faça uma conta de cada vez.');
    const SP = comDia(SaoPaulo), L = comDia(Londres), NY = curto(comDia(EM['Nova York'])), SPn = curto(SP), MAO = curto(Manaus), BSB = curto(Brasilia);
    await perguntar([
      conta({ acao: true, t: 'Você vai voar de São Paulo a Londres. Acerte o relógio pela hora de Londres e decole.', nota: 'São 22h de segunda em São Paulo. O voo dura 11 horas.', aoEntrar: () => situar({ utc: 25, cidades: [SP, oculta(L)], fila: { de: 18, ate: 41, dia0: 0, foco: 25 }, ver: ATLANTICO, noite: 0.42, bordas: 0.45 }), passos: [
        andeAte('Mudou de lugar? Ande até Londres.', 'São Paulo', 'Londres', { ok: 'Relógio certo: 1h de terça.' }),
        { p: 'Passou tempo? Decole e olhe os dois alfinetes.', fazer: aperte('Decolar', () => voar(SP, L, 11, 9, 25)) }],
        feito: 'Os dois alfinetes andaram juntos, 11 casas. Londres chegou a 12h de terça, e São Paulo, a 9h.' }),
      conta({ t: 'Na volta, o avião sai de Londres às 12h de terça e voa 11 horas. Que horas são em São Paulo na chegada?', aoEntrar: () => situar({ utc: 36, cidades: [oculta(SP), L], fila: { de: 28, ate: 49, dia0: 0, foco: 38 }, ver: ATLANTICO, noite: 0.42, bordas: 0.45 }), passos: [
        horaLa('Mudou de lugar? Na saída, em São Paulo são', 'Londres', 'São Paulo', 9, { conta: '12 − 3 =', erros: [{ v: 15, erro: 'lado-trocado', t: 'São Paulo fica a oeste: tire os 3 fusos.' }], dica: 'De Londres a São Paulo são 3 fusos para oeste.' }),
        passaTempo('Passou tempo? Some o voo.', 'São Paulo', 11, 20, { conta: '9 + 11 =', erros: [{ v: 23, erro: 'esqueceu-fuso', t: 'Esse relógio ainda é o de Londres.' }], dica: 'Some as 11 horas de voo às 9h.', ok: 'Chegada às 20h de terça, em São Paulo.', ao: () => voar(L, SP, 11, 5) })] }),
      conta({ t: 'Um voo sai de São Paulo (−3) às 23h de sexta e dura 10 horas até Nova York (−5). Que dia e que horas são lá na chegada?', nota: 'Faça as duas perguntas: mudou de lugar? Passou tempo?', aoEntrar: () => situar({ utc: 26, cidades: [SPn, oculta(NY)], fila: { de: 14, ate: 37, dia0: 4, foco: 25 }, ver: [12, -56], noite: 0.42, bordas: 0.45 }), passos: [
        horaSolta('Hora da chegada, em Nova York', SPn.nome, 7, { erros: [{ v: 9, erro: 'esqueceu-fuso', t: '9h é a hora de São Paulo. Falta contar os 2 fusos.' }, { v: 11, erro: 'lado-trocado', t: 'Você somou os 2 fusos. Nova York fica a oeste de São Paulo.' }, { v: 21, erro: 'esqueceu-voo', t: '21h é a hora de Nova York na saída. Falta somar o voo.' }], dica: 'Primeiro o lugar: de −3 a −5. Depois o tempo: 10 horas.', ok: '23 − 2 = 21h. 21 + 10 = 31, e 31 − 24 = 7h.' }),
        queDia('sab', ['sex', 'sab', 'dom'], [{ v: 'sex', erro: 'esqueceu-meia-noite', t: 'Das 21h, com mais 10 horas, você passa pela meia-noite.' }, { v: 'dom', erro: 'voltou-demais', t: 'Só há uma meia-noite no caminho.' }], { ok: '7h de sábado, em Nova York.', ao: async () => { cena.relogio(NY.nome).segredo = false; cena.fixar({ de: 23, ate: 21, tipo: 'lugar' }); await voar(SP, NY, 10, 4, 21); } })],
        ajuda: [{ t: 'Lugar: de −3 a −5 são 2 fusos para oeste. Em Nova York são 21h na saída.', ao: () => cena.pulos([{ de: 23, ate: 21, tipo: 'lugar' }]) }, { t: 'Tempo: conte 10 horas a partir das 21h.', ao: () => cena.pulos([{ de: 23, ate: 21, tipo: 'lugar' }, { de: 21, ate: 31, tipo: 'tempo', t: '+10 h' }]) }] }),
      { t: 'Pelos relógios, a ida a Londres parece durar 14 horas, e a volta, 8. Os dois voos duram 11. Por quê?', nota: 'Ida: das 22h às 12h do dia seguinte. Volta: das 12h às 20h.', aoEntrar: async () => { const p = situar({ utc: 36, fila: { de: 20, ate: 38, dia0: 0, minimo: 18 }, ver: ATLANTICO, noite: 0.42, bordas: 0.45 }); cena.marcos([{ nome: 'Saída de São Paulo', h: 22 }, { nome: 'Chegada a Londres', h: 36 }]); await p; }, opcoes: [
        { t: 'A saída e a chegada foram lidas em relógios de cidades diferentes', certa: true, explica: 'Isso. Na ida os 3 fusos somam: 3 + 11 = 14. Na volta eles tiram: 11 − 3 = 8.', ao: () => cena.pulos([{ de: 22, ate: 25, tipo: 'lugar' }, { de: 25, ate: 36, tipo: 'tempo', t: '+11 h de voo' }]) },
        { t: 'Na ida o vento segura o avião, e na volta empurra', erro: 'vento-muda-fuso', explica: 'O vento muda minutos. Aqui são 6 horas, e os dois voos duraram 11.' },
        { t: 'Na ida o avião voa contra o giro da Terra', erro: 'giro-muda-voo', explica: 'Para Londres ele vai no sentido do giro. E o ar gira junto com a Terra.' }] },
      conta({ t: 'Um voo sai de Manaus (−4) às 14h e chega a Brasília (−3) às 18h. Quanto durou?', aoEntrar: async () => { const p = situar({ utc: 18, cidades: [MAO, { ...oculta(BSB), desce: true }], fila: { de: 6, ate: 23, foco: 16 }, ver: [-10, -54, 190], bordas: 0.5 }); terra.grupos.estados.visible = true; cena.marcos([{ nome: 'Chegada a Brasília', h: 18 }]); terra.trilho(pt(Manaus), pt(Brasilia), 0xffffff); await p; }, passos: [
        numero('Duração do voo', '', 3, { ...HORAS, max: 24, vazio: 'Escreva a duração.', erros: [{ v: 4, erro: 'nao-trocou-relogio', t: '14h é de Manaus, e 18h é de Brasília. Ponha os dois horários no mesmo relógio.' }, { v: 5, erro: 'fuso-ao-contrario', t: 'O fuso foi para o lado errado. Quando são 14h em Manaus, em Brasília já é mais tarde.' }], dica: 'Que horas eram em Brasília quando o avião saiu de Manaus?', ok: '14h em Manaus são 15h em Brasília. De 15h a 18h: 3 horas.', ao: async () => { cena.marcos([]); cena.relogio(BSB.nome).segredo = false; cena.fixar({ de: 14, ate: 15, tipo: 'lugar' }); await voar(Manaus, Brasilia, 3, 3, 15); } })],
        ajuda: [{ t: 'Lugar: 14h em Manaus são 15h em Brasília.', ao: () => { cena.pulos([{ de: 14, ate: 15, tipo: 'lugar' }]); } }, { t: 'Tempo: no relógio de Brasília, conte as casas de 15h até 18h.' }],
        caderno: 'Acerte o relógio na saída. Depois some o voo.' }),
    ]);
  }

  // ---------- 6: quem escolhe o relógio ----------
  async function lei() {
    passo(6, 'Quem escolhe o relógio', 'No mapa, os limites dos fusos fazem curvas. Descubra quem decide.');
    let achou = null, lim = -52.5; const LIMITES = [-37.5, -52.5, -67.5], NOR = curto({ ...EM['Fernando de Noronha'], curto: 'Noronha' }), dia = { de: 0, ate: 23, foco: 12 };
    const legenda = () => cena.escrito([[-2, -8, -31.2], [-3, -13.5, -43.5], [-4, -12.5, -56.5], [-5, -7.6, -72.6]].map(([f, la, lo]) => [textoFuso(f), 'numero', la, lo]));
    await perguntar([
      { t: 'Toque num estado cortado por uma linha entre dois fusos.', nota: 'As linhas brancas grossas separam as faixas retas, de 15° cada uma.', aoEntrar: async () => { const p = situar({ utc: 18, ver: [-14, -53, 185], noite: 0.6, bordas: 1 }); cena.faixas(0.55); cena.numerar(true, -27); terra.grupos.estados.visible = true;
        cena.tocar((la, lo) => { const e = terra.estadoEm(la, lo); if (!e) { cena.aviso('Toque dentro do Brasil.'); return; } const [a, b] = terra.extremos(e); if (LIMITES.some((l) => a < l - 0.1 && b > l + 0.1)) achou = e; else cena.aviso(`${ESTADOS[e]}: a linha não corta esse estado. Procure outro.`); }); await p; },
        aguarda: async () => { await cena.ate(() => achou); cena.tocar(null); cena.aviso(); await cena.olhar(-29.5, -54, 150, 1.2); cena.cidades([{ nome: 'Porto Alegre', lat: -30, lon: -51.2, fuso: -3 }, { nome: 'Uruguaiana', lat: -29.8, lon: -57.1, fuso: -4 }]); },
        feito: 'Esse estado teria duas horas. O Rio Grande do Sul também: 15h em Porto Alegre e 14h em Uruguaiana.' },
      conta({ acao: true, t: 'Puxe a linha até o Rio Grande do Sul inteiro ter a mesma hora.', aoEntrar: () => { cena.faixas(0); cena.numerar(false); terra.pintar('limite', lim); terra.manta.visible = true; terra.riscar([[lim, 0xf7a8d8, 7]]); }, passos: [
        { p: 'Arraste a linha no mapa, ou use os botões.', fazer: (cx, diz) => new Promise((fim) => {
          const por = (v) => { lim = Math.min(-49, Math.max(-61, v)); terra.pintar('limite', lim); terra.riscar([[lim, 0xf7a8d8, 7]]); cena.relogio('Uruguaiana').fuso = lim < -57.1 ? -3 : -4; diz(lim > -52 ? 'Para leste, mais gente fica com a hora de Uruguaiana. Puxe para oeste.' : lim <= -57.7 || lim === -52.5 ? '' : 'Ainda há um pedaço do estado do outro lado.', 'aviso'); if (lim <= -57.7) { cena.puxar(null); setTimeout(fim, 250); } };
          cena.puxar({ perto: (q) => Math.abs(q.lon - lim) < 2.5 && q.lat < -20, mover: (q) => por(Math.round(q.lon * 4) / 4) }); lados(cx, (d) => por(lim + d));
        }), ao: () => { terra.riscar([]); terra.pintar('limite', -60); cena.relogio('Uruguaiana').fuso = -3; } }],
        feito: 'A faixa reta é o fuso teórico. A que segue as divisas é o fuso legal: ela vale por lei.' }),
      conta({ t: 'São 12h em Brasília. Que horas são nos outros três fusos do Brasil?', nota: 'As cores mostram os fusos legais. O número de cada um é contado a partir de Greenwich.', aoEntrar: async () => { const p = situar({ utc: 15, cidades: [curto(Brasilia), oculta(NOR), oculta(curto(Manaus)), { ...oculta(curto(RioBranco)), desce: true }], fila: dia, ver: [-11, -52, 190], noite: 0.7, bordas: 0 }); terra.pintar('legal'); terra.manta.visible = terra.grupos.estados.visible = true; legenda(); await p; }, passos: [
        horaLa('Fernando de Noronha (−2)', 'Brasília (−3)', NOR.nome, 13, { semGlobo: true, erros: [{ v: 11, erro: 'lado-trocado', t: 'Noronha fica a leste de Brasília: o Sol chega lá antes.' }, { v: 10, erro: 'sinal-do-fuso', t: 'Você tirou 2 horas das 12h. O −2 é contado de Greenwich. De −3 a −2 é 1 fuso só.' }], dica: 'De −3 a −2 é 1 fuso, para leste.' }),
        horaLa('Manaus (−4)', 'Brasília (−3)', 'Manaus (−4)', 11, { semGlobo: true, erros: [{ v: 13, erro: 'lado-trocado', t: 'Manaus fica a oeste de Brasília: lá é mais cedo.' }, { v: 8, erro: 'sinal-do-fuso', t: 'Você tirou 4 horas das 12h. O −4 é contado de Greenwich. De −3 a −4 é 1 fuso só.' }], dica: 'De −3 a −4 é 1 fuso, para oeste.' }),
        horaLa('Rio Branco (−5)', 'Brasília (−3)', 'Rio Branco (−5)', 10, { semGlobo: true, erros: [{ v: 14, erro: 'lado-trocado', t: 'Rio Branco fica a oeste de Brasília: lá é mais cedo.' }, { v: 7, erro: 'sinal-do-fuso', t: 'Você tirou 5 horas das 12h. O −5 é contado de Greenwich. De −3 a −5 são 2 fusos.' }], dica: 'De −3 a −5 são 2 fusos, para oeste.', ok: 'O Brasil tem quatro horas ao mesmo tempo: 13h, 12h, 11h e 10h.' })] }),
      conta({ t: 'É julho, verão em Londres. Adiante o relógio de lá em 1 hora.', nota: 'É o horário de verão: o relógio adiantado deixa mais luz para o fim da tarde.', aoEntrar: async () => { cena.escrito([]); terra.manta.visible = terra.grupos.estados.visible = false; terra.declinacao(21); await situar({ utc: 12, cidades: [Brasilia, Londres], fila: { ...dia, foco: 10 }, ver: [18, -24] }); }, passos: [
        { p: 'Olhe o alfinete de Londres na fileira e a cidade no globo.', fazer: aperte('Adiantar 1 hora', async () => { const L = cena.relogio('Londres'); await cena.animar(1, (k) => { L.verao = k; }); }), ok: 'O alfinete andou 1 casa: 13h. A cidade não saiu do lugar.' },
        numero('Quantas horas separam Londres de Brasília agora?', '', 4, { ...HORAS, max: 24, vazio: 'Escreva o número de horas.', erros: [{ v: 3, erro: 'verao-esquecido', t: 'Eram 3 antes. Conte de novo na fileira.' }, { v: 2, erro: 'verao-ao-contrario', t: 'O relógio de Londres se adiantou: a distância cresceu.' }], dica: 'Conte as casas de 9h até 13h.', ok: '9h em Brasília e 13h em Londres. O fuso dá 3 horas, e o horário de verão, mais 1.', ao: () => cena.pulos([{ de: 9, ate: 13, tipo: 'lugar' }]) })] }),
      { t: 'Recife fica a 35° O, no fuso teórico −2, mas a lei usa o −3. A prova pergunta a hora legal em Recife. Que fuso você usa?', aoEntrar: async () => { terra.declinacao(0); const p = situar({ utc: 15, cidades: [Recife, { ...Brasilia, desce: true }], ver: [-11, -41, 185], noite: 0.6, bordas: 1 }); terra.grupos.estados.visible = true; cena.numerar(true, -21); await p; }, opcoes: [
        { t: 'O −3, porque a hora legal vem da lei', certa: true, explica: 'Isso. Recife usa a mesma hora de Brasília.' },
        { t: 'O −2, porque 35° O fica mais perto de 30° O', erro: 'usou-o-teorico', explica: 'Essa conta dá o fuso teórico. A pergunta é sobre a hora legal.' },
        { t: 'O −2 no horário de verão e o −3 no resto do ano', erro: 'verao-muda-fuso', explica: 'O Brasil não tem mais horário de verão desde 2019, e o Nordeste já não usava antes.' }],
        caderno: 'A longitude dá o fuso teórico. A lei dá a hora do relógio.' },
    ]);
  }

  // ---------- 7: o dia que sumiu ----------
  // viagem de 1519 a 1522, em pontos aproximados: [nome, fusos andados desde Cabo Verde, caminho [lat, lon]]
  const VIAGEM = [['Rio de Janeiro', 1, [[15, -23.5], [-8, -31], [-23, -42.5]]], ['Estreito de Magalhães', 3, [[-23, -42.5], [-37, -54], [-52.4, -68], [-53, -74.8]]], ['Filipinas', 14, [[-53, -74.8], [-34, -84], [-14, -130], [4, -175], [13, 146], [10.6, 126]]],
    ['Cabo da Boa Esperança', 21, [[10.6, 126], [0, 125.6], [-10.6, 121], [-37, 80], [-37, 19]]], ['Cabo Verde', 24, [[-37, 19], [-18, -7], [15, -23.5]]]];
  async function data() {
    passo(7, 'O dia que sumiu', 'Em 1519, cinco navios saíram da Espanha para o oeste, em volta do mundo. Três anos depois, faltava um dia no diário de bordo.');
    const CV = comDia(EM['Cabo Verde']), ROSA = 0xff5a7a, SAM = { nome: 'Samoa', lat: -13.8, lon: -172.1, r: 1 }, PAGO = { ...comDia(EM['Pago Pago']), nome: 'Pago Pago, Samoa Americana', curto: 'Pago Pago', desce: true, r: 0.5 }, API = { ...comDia(Apia), nome: 'Apia, Samoa', curto: 'Apia', r: 0.5 }, AKL = curto(comDia(Auckland)), HNL = curto(comDia(Honolulu));
    // a linha da data posta num meridiano: a oeste dela já é terça, a leste ainda é segunda
    const testar = (lon, ver, nomes) => async () => { cena.porHora(12 - lon / 15, true); cena.corte(lon, 1); terra.riscar([[lon, ROSA, 5]]); cena.escrito(nomes.map(([t, la, lo, d]) => [`${t}: ${d}`, d === 'terça' ? 'dia2' : 'dia1', la, lo])); await cena.olhar(...ver); };
    await perguntar([
      conta({ acao: true, t: 'Refaça a viagem e descubra quem errou o dia.', nota: 'Em 9 de julho de 1522, só o navio Victoria voltava. Ele parou em Cabo Verde. No diário de Antonio Pigafetta, que ia a bordo, era quarta-feira. Em terra, era quinta.', aoEntrar: async () => { await situar({ utc: 14, cidades: [CV], fila: { de: -12, ate: 12, dia0: 3, foco: 6 }, ver: [4, -30], noite: 0.45, bordas: 0.45 }); cena.fileira.viajante({ h: 12, casa: 12, nome: 'Victoria' }); }, passos: [
        { p: 'Navegue sempre para oeste. Olhe o relógio do navio na fileira.', fazer: (cx, diz) => new Promise((fim) => {
          let i = 0, v0 = 0; const b = document.createElement('button'); b.type = 'button'; b.className = 'conferir'; b.textContent = '◀ Navegar para oeste'; cx.appendChild(b); const ponto = VIAGEM.map((p) => p[2]);
          b.onclick = async () => {
            b.disabled = true; const [nome, v1] = VIAGEM[i], onde = terra.rota(ponto[i], 0xffffff, 3, true); tocar('select_001');
            await cena.animar(1.2 + 0.24 * (v1 - v0), (k) => { const v = v0 + (v1 - v0) * k, p = onde(k); cena.andar('Victoria', onde, null, k); cena.faixa((-2 - v) * 15 - 7.5, v * 15, 0.32); cena.fileira.mover(12 - v, 12 - Math.round(v)); cena.fileira.pulos([{ de: 12, ate: 12 - v, tipo: 'lugar' }]); cena.porCam(p.lat * 0.45, p.lon); });
            v0 = v1; i++; diz(`${nome}: ${v1} ${v1 === 1 ? 'fuso, 1 hora' : `fusos, ${v1} horas`} a menos.`, 'aviso'); if (i < VIAGEM.length) b.disabled = false; else { b.remove(); setTimeout(fim, 900); }
          };
        }) }], feito: 'Ninguém errou. Cada fuso para oeste tirou 1 hora do relógio do navio. 24 fusos tiraram um dia.' }),
      { t: 'O mundo precisa de uma linha em que o calendário mude de dia. Onde ela atrapalha menos?', nota: 'Escolha um lugar e veja o que acontece dos dois lados.', fixa: true, aoEntrar: async () => { const p = situar({ utc: 14, ver: [10, -30], noite: 0.55, bordas: 0 }); cena.faixa(0, 0, 0); await p; }, opcoes: [
        { t: 'No meio do Atlântico', erro: 'linha-separa-vizinhos', explica: 'Brasil e Europa ficariam sempre em dias diferentes. Há muita gente e muito comércio entre os dois lados.', ao: testar(-30, [10, -30], [['Brasil', -9, -52, 'terça'], ['Europa', 46, 4, 'segunda'], ['África', 8, 8, 'segunda']]) },
        { t: 'No meio da Ásia', erro: 'linha-separa-vizinhos', explica: 'A linha cortaria oito países. A China teria dois dias ao mesmo tempo.', ao: testar(105, [28, 105], [['China', 35, 95, 'terça'], ['China', 30, 113, 'segunda'], ['Rússia', 61, 92, 'terça'], ['Rússia', 61, 122, 'segunda']]) },
        { t: 'No meio do Pacífico', certa: true, explica: 'Isso. A 180°, ela passa quase só por mar. É a linha internacional da data.', ao: testar(180, [4, 180], [['Austrália', -25, 145, 'terça'], ['Nova Zelândia', -45, 160, 'terça'], ['Havaí', 20, -157, 'segunda']]) }] },
      conta({ t: 'Voe de Apia, em Samoa, a Pago Pago, na Samoa Americana.', nota: 'São 10h de segunda em Apia. O voo dura 40 minutos, para leste, e cruza a linha da data.', aoEntrar: async () => { cena.escrito([]); cena.corte(0); const p = situar({ utc: -3, cidades: [API, oculta(PAGO)], fila: { de: -17, ate: 12, dia0: 0, foco: -2 }, ver: [-14, -171.25, 121], noite: 0.5, bordas: 0 }); terra.linhaDaData(1); terra.grupos.Samoa.visible = terra.grupos.Tutuila.visible = true; cena.escrito([['Linha da data', 'dado', -11.9, -171]]); await p; }, passos: [
        { p: 'Cruze a linha.', fazer: aperte('Decolar', () => voar(Apia, EM['Pago Pago'], 40 / 60, 4)), ok: 'Em Pago Pago são 10h40.' },
        queDia('dom', ['dom', 'seg', 'ter'], [{ v: 'ter', erro: 'data-trocada', t: 'A leste da linha, o calendário está um dia atrás. Volte um dia.' }, { v: 'seg', erro: 'so-a-hora', t: 'Os dois lados da linha estão em dias diferentes. O dia precisa mudar.' }], { ok: '10h40 de domingo. A hora do relógio não mudou.', ao: async () => { cena.relogio(PAGO.nome).segredo = false; cena.pulos([{ de: 10 + 40 / 60, ate: -14 + 40 / 60, tipo: 'data', t: 'um dia para trás' }]); await cena.animar(0.4, () => {}); } })],
        feito: 'Cruzou para leste, volte um dia. Cruzou para oeste, pule um dia.' }),
      conta({ t: 'Em 2011, Samoa ficava do outro lado da linha. Passe o país para o lado da Austrália e da Nova Zelândia.', nota: 'Samoa faz comércio com as duas. Mas, quando lá já era sexta, em Samoa ainda era quinta.', aoEntrar: async () => { const viz = (d) => [['Nova Zelândia: ' + d, 'dado', -41, 174], ['Austrália: ' + d, 'dado', -25, 146], ['Linha da data', 'lugar', 12, 180]]; const p = situar({ utc: 6, cidades: [{ ...SAM, texto: 'quinta, 29' }], ver: [-18, -178, 235], noite: 0.5, bordas: 0 }); terra.linhaDaData(0); terra.grupos.Samoa.visible = true; terra.declinacao(-23.2); cena.escrito(viz('sexta, 30')); await p; }, passos: [
        { p: 'É quinta, 29 de dezembro de 2011.', fazer: aperte('Mudar a linha de lugar', async () => { let antes = 0; await cena.animar(3, (k) => { if (k - antes > 0.04 || k === 1) { antes = k; terra.linhaDaData(k); } }); }), ok: 'À meia-noite, Samoa trocou de lado.' },
        { p: 'Que dia veio depois da quinta, 29, em Samoa?', certo: 'sab', opcoes: [['qua', 'Quarta, 28'], ['sex', 'Sexta, 30'], ['sab', 'Sábado, 31']], erros: [{ v: 'sex', erro: 'so-a-hora', t: 'Seria o normal. Mas, à meia-noite, os vizinhos já iam entrar no sábado.' }, { v: 'qua', erro: 'data-trocada', t: 'Samoa foi para o lado que está um dia à frente: o calendário avança.' }], ok: 'A sexta-feira, 30, não existiu em Samoa. Desde então, o país trabalha nos mesmos dias que os dois vizinhos.', ao: () => { cena.relogio('Samoa').texto = 'sábado, 31'; cena.escrito([['Nova Zelândia: sábado, 31', 'dado', -41, 174], ['Austrália: sábado, 31', 'dado', -25, 146], ['Linha da data', 'lugar', 12, 180]]); } }] }),
      conta({ t: 'Um voo sai de Auckland, na Nova Zelândia (+12), às 6h de segunda. São 9 horas para leste, até Honolulu, no Havaí (−10). Que dia e que horas são lá na chegada?', nota: 'Pela linha da data, são 2 fusos para leste.', aoEntrar: async () => { cena.escrito([]); terra.declinacao(0); terra.grupos.Samoa.visible = false; const p = situar({ utc: -6, cidades: [AKL, oculta(HNL)], fila: { de: -17, ate: 16, dia0: 0, foco: 0 }, ver: [-6, -172], noite: 0.45, bordas: 0.45 }); terra.linhaDaData(1); await p; }, passos: [
        horaSolta('Hora da chegada, em Honolulu', AKL.nome, 17, { erros: [{ v: 15, erro: 'esqueceu-fuso', t: '15h é a hora de Auckland. Faltam os 2 fusos.' }, { v: 13, erro: 'lado-trocado', t: 'Você tirou os 2 fusos. Honolulu fica a leste: some.' }, { v: 8, erro: 'esqueceu-voo', t: '8h é a hora de Honolulu na saída. Falta somar o voo.' }], dica: 'Lugar: 6 + 2. Depois, tempo: mais 9 horas.', ok: '6 + 2 = 8h. 8 + 9 = 17h.' }),
        queDia('dom', ['dom', 'seg', 'ter'], [{ v: 'seg', erro: 'so-a-hora', t: 'Você cruzou a linha da data para leste. Volte um dia.' }, { v: 'ter', erro: 'data-trocada', t: 'Para leste, a linha faz o calendário voltar, e não pular.' }], { ok: '17h de domingo. Pelo calendário, você chegou antes de sair.', ao: async () => { cena.relogio(HNL.nome).segredo = false; cena.fixar({ de: 6, ate: 8, tipo: 'lugar' }, { de: 8, ate: -16, tipo: 'data', t: 'um dia para trás' }); await voar(Auckland, Honolulu, 9, 5, -16); } })],
        ajuda: [{ t: 'Lugar: 2 fusos para leste. Às 6h de Auckland, o relógio de Honolulu marca 8h.', ao: () => cena.pulos([{ de: 6, ate: 8, tipo: 'lugar' }]) }, { t: 'Você cruzou a linha para leste: volte um dia.', ao: () => cena.pulos([{ de: 6, ate: 8, tipo: 'lugar' }, { de: 8, ate: -16, tipo: 'data', t: 'um dia para trás' }]) }, { t: 'Tempo: conte 9 horas a partir das 8h.', ao: () => cena.pulos([{ de: 6, ate: 8, tipo: 'lugar' }, { de: 8, ate: -16, tipo: 'data', t: 'um dia para trás' }, { de: -16, ate: -7, tipo: 'tempo', t: '+9 h' }]) }],
        caderno: 'Uma volta inteira muda o dia. A linha da data acerta o calendário.' }),
    ]);
  }

  const lista = [solPrimeiro, umFuso, meiaNoite, longitude, voo, lei, data];
  if (de === 1 && guarda?.ler()) {
    $('passo-t').textContent = 'Que horas são lá?'; $('passo-i').textContent = 'Você já terminou a parte 1 neste aparelho.';
    await perguntar([{ t: 'Por onde começar?', livre: true, fixa: true, segue: 'Começar ›', opcoes: [{ t: 'Parte 2: a viagem, a lei e a data', ao: () => { de = 5; } }, { t: 'Parte 1, outra vez', ao: () => { de = 1; } }] }]);
  }
  for (const f of lista.slice(de - 1)) await f();
  avisar('fim', { certas, total, erros });
  passo(TOTAL, 'Você terminou', 'Estas duas perguntas resolvem qualquer conta de fuso. Na fileira, quatro cidades no mesmo instante.'); $('barra').style.width = '100%';
  await perguntar([{ t: 'Copie o método.', aoEntrar: () => situar({ utc: 12, cidades: [Lima, Brasilia, Londres, Pequim], fila: { de: 0, ate: 23, foco: 11 }, ver: ATLANTICO }),
    caderno: 'Mudou de lugar? Conte os fusos: para leste, some; para oeste, tire. Passou tempo? Some as horas.', segue: 'Treino para a prova ›' }]);
}
