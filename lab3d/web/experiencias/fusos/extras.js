// Que horas são lá?: depois do fim. Treino para a prova, com números novos e fora da nota, e cinco assuntos a mais, um por vez.
import { carrossel } from '../../componentes/carrossel.js';
import { contas } from '../../componentes/contas.js';
import { pecas } from './etapas.js';
import { HORA, HORAS, GRAUS, MINUTOS, FUSO, LON, hora, mod, textoLon, meioDiaNoRelogio, sortear, TIPOS, MUDOU, PROVAS } from './tempo.js';

const RIO = { nome: 'Rio de Janeiro · 43° O', lat: -22.9, lon: -43 }, SP = { nome: 'São Paulo · 47° O', lat: -23.6, lon: -47, desce: true };
// para quem quer mais: cada assunto tem título, abertura e cartões
export function assuntos({ cena, conta, tocar }) {
  const { terra } = cena, { situar, numero, aperte } = pecas({ cena, tocar });
  const graus = (a, b, forte = []) => { const l = []; for (let v = a; v <= b; v++) l.push([v, 0xffffff, forte.includes(v) ? 4 : 1.2]); terra.riscar(l); };
  const trecho = (a, b, alfa = 0.5) => cena.faixa(Math.min(a, b), Math.abs(a - b), alfa);
  return {
    trens: { titulo: 'Por que criaram os fusos', texto: 'Antes dos fusos, cada cidade acertava o relógio pelo próprio Sol. Veja o problema que isso deu nos trens.', cartoes: () => {
      const A = [RIO.lat, RIO.lon], B = [SP.lat, SP.lon], partida = 8 + 43 / 15; let trens = null;
      return [
        conta({ t: 'Quantos minutos o Sol leva para passar por 1 grau?', nota: 'Um fuso tem 15° e vale 1 hora, que são 60 minutos. No globo, cada risco é 1 grau.', aoEntrar: async () => { const p = situar({ utc: 15, ver: [-20, -45, 152], noite: 0.6, bordas: 0 }); graus(-52, -38); trecho(-52.5, -37.5, 0.25); await p; }, passos: [
          numero('Reparta 60 minutos por 15 graus.', '60 ÷ 15 =', 4, { ...MINUTOS, erros: [{ v: 1, erro: 'um-minuto-por-grau', t: 'Com 1 minuto por grau, 15° levariam 15 minutos. Eles levam 60.' }], dica: 'Procure o número que, vezes 15, dá 60.', ok: '4 minutos para cada grau.' })],
          ajuda: [{ t: '15 × 2 = 30. Dobre: 15 × ? = 60.' }] }),
        conta({ t: 'Pelo Sol, quantos minutos separam o Rio de São Paulo?', nota: 'Rio: 43° O. São Paulo: 47° O.', aoEntrar: async () => { const p = situar({ utc: partida, cidades: [RIO, { ...SP, segredo: true }], ver: [-24, -45, 146], noite: 0.6, bordas: 0 }); graus(-50, -40, [-43, -47]); terra.grupos.estados.visible = true; await p; }, passos: [
          numero('Quantos graus?', '47 − 43 =', 4, { ...GRAUS, max: 180, erros: [{ v: 90, erro: 'somou-mesmo-lado', t: 'As duas ficam a oeste: tire uma da outra.' }], dica: 'Conte os riscos entre as duas cidades.', ao: () => trecho(-47, -43) }),
          numero('Quantos minutos?', '4 × 4 =', 16, { ...MINUTOS, erros: [{ v: 4, erro: 'um-minuto-por-grau', t: '4 é o número de graus. Cada grau leva 4 minutos.' }], dica: 'São 4 graus, e cada um leva 4 minutos.', ok: 'No Rio o Sol chega 16 minutos antes.', ao: () => { cena.relogio(SP.nome).segredo = false; } })] }),
        conta({ acao: true, t: 'O trem sai do Rio às 8h e viaja 12 horas até São Paulo. Marque a chegada nos dois relógios.', nota: 'Por volta de 1880, cada cidade tinha a hora do próprio Sol.', aoEntrar: async () => { trecho(0, 0, 0); terra.trilho(A, B, 0xd9c9a0); cena.relogio(RIO.nome).segredo = cena.relogio(SP.nome).segredo = true; await cena.passar(partida + 12, 5, { durante: (k) => cena.andar('Trem', A, B, k) }); }, passos: [
          numero('Na chegada, o relógio do Rio marca', '8 + 12 =', 20, { ...HORA, max: 23, dica: 'Ele saiu às 8h e viajou 12 horas.', ao: () => { cena.relogio(RIO.nome).segredo = false; } }),
          { p: 'No mesmo instante, o de São Paulo marca', certo: 20 - 16 / 60, ...HORA, semBarra: true, erros: [{ v: 20, erro: 'mesmo-relogio', t: 'Cada cidade segue o próprio Sol. São Paulo fica 4° a oeste do Rio.' }, { v: 20 + 16 / 60, erro: 'lado-trocado', t: 'São Paulo fica a oeste: lá é mais cedo. Tire os 16 minutos.' }], dica: 'Tire 16 minutos das 20h.', ok: 'O trem não atrasou. Os relógios é que eram diferentes.', ao: () => { cena.relogio(SP.nome).segredo = false; } }] }),
        { t: 'O trem passa por 20 cidades. Escolha o relógio que vai para a tabela de horários.', nota: 'Cada botão é o relógio de uma cidade, todos no mesmo instante.', visual: '<div class="trens" id="trens"></div>',
          aoEntrar: () => { cena.semRota(); terra.trilho(A, B, 0xd9c9a0); cena.porHora(12 + 43 / 15); const l = [...Array(20)].map((_, i) => -43 - 4 * i / 19); terra.pinar(l.map((lo) => [-22.9 - 0.7 * (lo + 43) / -4, lo, 0.6]));
            trens = new Promise((fim) => { const c = document.getElementById('trens'); l.forEach((lo) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = hora(12 + (43 + lo) / 15); b.onclick = () => { [...c.children].forEach((x) => { x.className = x.textContent === b.textContent ? 'ok' : 'nao'; }); fim([...c.children].filter((x) => x.className === 'nao').length); }; c.appendChild(b); }); }); },
          aguarda: async () => { const n = await trens; cena.aviso(`${n} cidades ficaram com o relógio diferente da tabela.`); },
          feito: 'Nenhum relógio serve para todas. As ferrovias precisavam de uma hora combinada. Em 1884, representantes de 25 países se reuniram em Washington, e 22 escolheram o meridiano de Greenwich como 0°. É dele que se contam os fusos. O Brasil e a França não votaram nem a favor nem contra.' }];
    } },
    meridiano: { titulo: 'Quando a divisão não é exata', texto: 'Porto Alegre fica a 51° O, e 51 não é múltiplo de 15. Descubra em que fuso ela cai.', cartoes: () => {
      const P = { nome: 'Porto Alegre · 51° O', lat: -30, lon: -51, semHora: true };
      return [conta({ t: 'Em que fuso cai Porto Alegre, a 51° O?', nota: 'Cada fuso tem uma linha no meio, o meridiano central: 0°, 15°, 30°, 45°, 60°...', aoEntrar: async () => { const p = situar({ utc: 15, cidades: [P], ver: [-24, -47, 205], noite: 0.6, bordas: 0 }); terra.riscar([[-30, 0xffffff, 2], [-45, 0xffffff, 2], [-60, 0xffffff, 2]]); cena.escrito([['30° O', 'numero', -15, -30], ['45° O', 'numero', -15, -45], ['60° O', 'numero', -15, -60]]); await p; }, passos: [
        { p: 'Qual meridiano central está mais perto de 51° O?', certo: 45, opcoes: [[30, '30° O'], [45, '45° O'], [60, '60° O']], erros: [{ v: 60, erro: 'meridiano-errado', t: 'De 51 a 60 são 9°. De 51 a 45 são 6°.' }, { v: 30, erro: 'meridiano-errado', t: 'De 51 a 30 são 21°. Há outro mais perto.' }], ok: 'São 6° até 45° O.', ao: () => trecho(-52.5, -37.5, 0.4) },
        { p: 'Então o fuso é', certo: -3, ...FUSO, erros: [{ v: 3, erro: 'lado-trocado', t: 'O número está certo. A oeste de Greenwich o fuso é negativo.' }, { v: -4, erro: 'meridiano-errado', t: 'O −4 é contado de 60° O. O meridiano mais perto é 45° O.' }], dica: 'Quantas vezes 15 cabe em 45?', ok: '45 ÷ 15 = 3. O fuso −3 vai de 37,5° O a 52,5° O: 7,5° para cada lado da linha do meio.', ao: () => cena.escrito([['37,5° O', 'numero', -14, -37.5], ['45° O', 'numero', -18, -45], ['52,5° O', 'numero', -14, -52.5]]) }] })];
    } },
    sol: { titulo: 'O Sol e o relógio', texto: 'O fuso legal pode adiantar ou atrasar o relógio em relação ao Sol. Meça em dois lugares.', cartoes: () => {
      const U = { nome: 'Uruguaiana · 57° O', lat: -29.8, lon: -57, fuso: -3, segredo: true }, K = { nome: 'Kashgar · 76° L', lat: 39.5, lon: 76, fuso: 8, segredo: true };
      return [
        conta({ t: 'A que horas, pelo relógio, o Sol chega ao ponto mais alto em Uruguaiana?', nota: 'Ela fica a 57° O e usa a hora do meridiano de 45° O. Agora são 12h no relógio, e a linha amarela está em 45° O.', aoEntrar: async () => { const p = situar({ utc: 15, cidades: [U], ver: [-24, -51, 172], noite: 0.6, bordas: 0 }); cena.meioDia(true); terra.grupos.estados.visible = true; graus(-57, -46); await p; }, passos: [
          numero('Quantos graus a linha amarela ainda vai andar?', '57 − 45 =', 12, { ...GRAUS, max: 180, erros: [{ v: 102, erro: 'somou-mesmo-lado', t: 'Os dois ficam a oeste: tire um do outro.' }], dica: 'Tire 45 de 57.', ao: () => trecho(-57, -45) }),
          numero('Quantos minutos?', '12 × 4 =', 48, { ...MINUTOS, max: 600, erros: [{ v: 12, erro: 'um-minuto-por-grau', t: 'Cada grau leva 4 minutos, e não 1.' }], dica: '10 × 4 = 40. Faltam 2 × 4.' }),
          { p: 'O Sol está no ponto mais alto quando o relógio marca', certo: 12.8, ...HORA, semBarra: true, erros: [{ v: 11.2, erro: 'lado-trocado', t: 'Uruguaiana fica a oeste do meridiano. O Sol chega depois, e não antes.' }], dica: 'O Sol chega 48 minutos depois das 12h.', ok: '12h48. Esse é o valor médio: ele varia até 16 minutos durante o ano.', ao: async () => { cena.relogio(U.nome).segredo = false; await cena.passar(12 + 57 / 15, 2.6); } }] }),
        conta({ t: 'A China usa uma hora só, a do meridiano de 120° L. A que horas o Sol fica no ponto mais alto em Kashgar?', nota: 'Kashgar fica a 76° L, no oeste do país. Cada grau são 4 minutos.', aoEntrar: async () => { const p = situar({ utc: 4, cidades: [K], ver: [30, 100, 240], seg: 2, noite: 0.6, bordas: 0 }); terra.grupos.estados.visible = false; terra.grupos.China.visible = true; trecho(0, 0, 0); terra.riscar([[120, 0xffffff, 3], [76, 0xffffff, 2]]); cena.escrito([['120° L', 'numero', 52, 120]]); await p; }, passos: [
          { p: 'Hora no relógio de Kashgar', certo: meioDiaNoRelogio(76, 8), ...HORA, semBarra: true, erros: [{ v: 12 - 44 / 15, erro: 'lado-trocado', t: 'Kashgar fica a oeste do meridiano de 120° L. O Sol chega depois.' }, { v: 12 + 44 / 60, erro: 'um-minuto-por-grau', t: '44 são os graus. Cada grau leva 4 minutos.' }], dica: 'Quantos graus de 76 a 120? Depois, 4 minutos para cada um.', ok: '44° × 4 = 176 minutos, ou 2h56. O Sol chega ao ponto mais alto às 14h56.', ao: async () => { trecho(76, 120); cena.relogio(K.nome).segredo = false; await cena.passar(4 + 44 / 15, 3); } }],
          ajuda: [{ t: 'De 76 a 120 são 44 graus.', ao: () => trecho(76, 120) }, { t: '44 é 15 + 15 + 14. São 2 horas, mais 14 × 4 minutos.' }] })];
    } },
    india: { titulo: 'O fuso de meia hora', texto: 'A Índia inteira usa a hora de um meridiano só, o de 82,5° L.', cartoes: () => [
      conta({ t: 'Que fuso dá o meridiano de 82,5° L?', aoEntrar: async () => { const p = situar({ utc: 6.5, ver: [16, 80, 225], noite: 0.6, bordas: 0.9 }); terra.grupos.India.visible = true; terra.riscar([[82.5, 0xffd23f, 4]]); cena.escrito([['+5', 'numero', -6, 75], ['82,5° L', 'numero', -6, 82.5], ['+6', 'numero', -6, 90]]); await p; }, passos: [
        numero('Divida por 15.', '82,5 ÷ 15 =', 5.5, { ler: (s) => { const m = String(s).trim().match(/^\d+(?:[.,]\d+)?$/); return m ? +m[0].replace(',', '.') : null; }, fmt: (v) => String(v).replace('.', ','), max: 24, erros: [{ v: 5, erro: 'esqueceu-a-sobra', t: '5 × 15 = 75. Ainda sobram 7,5°, que são meio fuso.' }], dica: '75 ÷ 15 = 5, e 90 ÷ 15 = 6. O 82,5 fica no meio.' }),
        { p: 'O que são 5,5 horas?', certo: '30', opcoes: [['50', '5h50'], ['05', '5h05'], ['30', '5h30']], erros: [{ v: '50', erro: 'decimal-minuto', t: 'O 0,5 é meia hora, e meia hora tem 30 minutos.' }, { v: '05', erro: 'decimal-minuto', t: 'O 0,5 é metade de uma hora, e não 5 minutos.' }], ok: '+5h30. A linha cai no limite entre dois fusos, e a lei ficou com a meia hora.' }] })] },
    barco: { titulo: 'A longitude pelo relógio', texto: 'No mar não há placa nem divisa. No século XVIII, os navios passaram a achar a longitude com um relógio.', cartoes: () => [
      conta({ t: 'Para você, no barco, é meio-dia. O relógio com a hora de Greenwich marca 15h. Qual é a sua longitude?', aoEntrar: async () => { const p = situar({ utc: 15, cidades: [{ nome: 'Greenwich', lat: 51.5, lon: 0, fuso: 0 }], ver: [14, -14], bordas: 0.6 }); cena.meioDia(false); cena.zero(0, '0°'); await p; }, passos: [
        numero('Quantas horas de diferença?', '15 − 12 =', 3, { ...HORAS, max: 24, dica: 'De 12h até 15h.' }),
        numero('Quantos graus? Cada fuso tem 15°.', '3 × 15 =', 45, { ...GRAUS, max: 180, erros: [{ v: 3, erro: 'horas-sem-graus', t: '3 é o número de fusos. Cada um tem 15°.' }, { v: 225, erro: 'multiplicou-relogio', t: 'Você multiplicou 15 por 15h. Use só a diferença: 3 horas.' }], dica: '15 + 15 + 15.' }),
        { p: 'De que lado de Greenwich você está?', certo: 'O', opcoes: [['O', 'Oeste'], ['L', 'Leste']], erros: [{ v: 'L', erro: 'lado-trocado', t: 'Em Greenwich já são 15h, mais tarde que aí. Quem está a leste está mais tarde.' }], ok: 'Em Greenwich é mais tarde, então você está a oeste: 45° O.', ao: async () => { cena.meioDia(true); trecho(-45, 0, 0.35); cena.cidades([{ nome: 'Greenwich', lat: 51.5, lon: 0, fuso: 0 }, { nome: 'Seu barco · 45° O', lat: 20, lon: -45, texto: '12h' }]); await cena.olhar(14, -24); } }],
        feito: 'John Harrison, relojoeiro inglês, fez um relógio que não se atrasava com o balanço do mar. Com ele, os navios passaram a achar a longitude assim.' })] },
  };
}

export async function extras({ tocar, avisar, cena, marcar, abrir = '' }) {
  const $ = (id) => document.getElementById(id); let tipo = '';
  const nota = (certa, { primeira, erro }) => { if (primeira || erro) avisar('treino', { tipo, certa, ...(erro ? { erro } : {}) }); };
  const conta = contas({ marcar, som: tocar, aoResponder: nota }), perguntar = carrossel($('opcoes'), { marcar, som: tocar, aoResponder: nota }), TEMAS = assuntos({ cena, conta, tocar }), { numero } = pecas({ cena, tocar });
  const titulo = (cab, t, texto) => { $('painel').scrollTop = 0; $('cab-etapa').textContent = cab; $('passo-t').textContent = t; $('passo-i').innerHTML = marcar(texto); };
  const PORQUE = { 'dois-lugar': 'Houve uma viagem: o tempo também passou.', 'dois-tempo': 'A chegada é em outro lugar: conte os fusos também.', 'lugar-dois': 'Os dois relógios são lidos no mesmo instante: nenhum tempo passou.', 'lugar-tempo': 'Nenhum tempo passou: os dois relógios são lidos no mesmo instante.', 'tempo-lugar': 'Ninguém saiu da cidade.', 'tempo-dois': 'Ninguém saiu da cidade: só o tempo passou.' };
  const mudou = (q) => ({ p: 'O que mudou?', certo: q.mudou, opcoes: Object.entries(MUDOU), erros: Object.keys(MUDOU).filter((k) => k !== q.mudou).map((k) => ({ v: k, erro: 'treino-mudou', t: PORQUE[`${q.mudou}-${k}`] })) });
  const globo = () => { cena.limpar(); cena.fila(null); cena.noite(0.45); cena.bordas(0.8); cena.numerar(true, -4); return cena.olhar(10, -40); };
  // os lugares da conta no globo, sem a hora. Quando os dois não cabem na mesma vista, a câmera fica do lado da saída
  let vista = [10, -40];
  const nosLugares = (q) => {
    cena.limpar(); cena.fila(null); cena.noite(0.45); cena.bordas(0.8); cena.numerar(true); if (q.lon) cena.zero(0, 'Greenwich 0°');
    const [a, b = a] = q.onde || [['', 0, 12, -30]], d = mod(b[3] - a[3] + 180, 360) - 180; vista = [(a[2] + b[2]) * 0.3 + 4, a[3] + Math.sign(d) * Math.min(Math.abs(d) / 2, 62)];
    if (q.onde) cena.cidades(q.onde.map(([nome, , lat, lon]) => ({ nome, lat, lon, semHora: true })));
    return cena.olhar(...vista, 0, 1);
  };
  // a resolução desenhada na fileira: os pulos do lugar em azul e a barra do tempo em laranja
  const dias = (k) => ({ '-1': 'Dia anterior', 0: 'Mesmo dia', 1: 'Dia seguinte' })[k] || (k > 0 ? `${k} dias depois` : `${-k} dias antes`);
  async function desenhar(q, tudo = true) {
    if (q.lon && tudo) { cena.faixa(Math.min(0, q.certo), Math.abs(q.certo)); cena.cidades([{ nome: `Você · ${textoLon(q.certo)}`, lat: 8, lon: q.certo, texto: '12h' }]); await cena.olhar(8, q.certo / 2, 0, 1); }
    if (q.fila) { cena.fila(q.fila); cena.marcos(q.marcos); cena.pulos(q.pulos); await cena.olhar(...vista, 0, 0.6); return; }
    if (q.h === undefined) return;
    const b = q.h + q.lugar, c = b + q.tempo, [ida, volta = ida] = q.onde; let de = Math.floor(Math.min(q.h, b, c)) - 2, ate = Math.ceil(Math.max(q.h, b, c)) + 2; while (ate - de < 23) { if (ate - de < 22) de--; ate++; }
    cena.fila({ de, ate, dia0: 0, nomes: dias, foco: Math.round((q.h + c) / 2) }); cena.marcos([{ nome: ida[0], h: q.h }, ...(tudo ? [{ nome: volta === ida ? 'Fim' : volta[0], h: c }] : [])]);
    cena.pulos([...(q.lugar ? [{ de: q.h, ate: b, tipo: 'lugar' }] : []), ...(q.tempo && (tudo || !q.lugar) ? [{ de: b, ate: c, tipo: 'tempo', t: `+${q.tempo} h` }] : [])]); await cena.olhar(...vista, 0, 0.6);
  }
  function resposta(q) {
    if (q.lon) return { p: 'Sua resposta', certo: q.certo, ...LON, passo: 15, erros: q.erros, dica: 'Quantas horas de diferença? Cada uma são 15°. De que lado?', erro: 'treino-outro' };
    if (q.duracao) return numero('Duração do voo', '', q.certo, { ...HORAS, max: 24, vazio: 'Escreva a duração.', erros: q.erros, dica: 'Ponha os dois horários no mesmo relógio.', erro: 'treino-outro' });
    return { p: 'Sua resposta', certo: q.certo, ...HORA, semBarra: true, erros: q.erros, dica: 'Mudou de lugar? Conte os fusos. Passou tempo? Some as horas.', erro: 'treino-outro' };
  }
  for (;;) {
    await globo(); titulo('Depois do fim', 'Treino e assuntos a mais', 'Escolha. O treino tem números novos a cada vez e não entra na nota.');
    const escolha = abrir in TIPOS || abrir in TEMAS || abrir === 'provas' ? abrir : await new Promise((f) => {
      const g = document.createElement('div'); g.className = 'tipos';
      for (const [nome, l] of [['Treino para a prova', [...Object.entries(TIPOS), ['provas', 'Questões do Enem e da UFU']]], ['Para ir além', Object.entries(TEMAS).map(([k, v]) => [k, v.titulo])]]) {
        g.appendChild(Object.assign(document.createElement('h3'), { textContent: nome }));
        for (const [k, t] of l) { const b = document.createElement('button'); b.type = 'button'; b.className = 'bt'; b.textContent = t; b.onclick = () => f(k); g.appendChild(b); }
      }
      $('opcoes').replaceChildren(g);
    });
    abrir = ''; $('frase').textContent = ''; tipo = escolha;
    if (TEMAS[escolha]) { cena.limpar(); cena.fila(null); titulo('Para ir além', TEMAS[escolha].titulo, TEMAS[escolha].texto); await perguntar(TEMAS[escolha].cartoes()); continue; }
    if (escolha === 'provas') {
      titulo('Treino para a prova', 'Questões de prova', 'Questões reais, com o texto encurtado.');
      await perguntar(PROVAS.map((q) => conta({ t: q.t, nota: q.nota, aoEntrar: () => nosLugares(q), passos: [mudou(q), { ...resposta(q), p: 'Hora da chegada' }, { p: 'De que dia?', certo: q.dia.certo, opcoes: q.dia.opcoes.map((d) => [d, d]), erros: q.dia.opcoes.filter((d) => d !== q.dia.certo).map((d) => ({ v: d, erro: 'treino-dia', t: q.dia.t })), ok: q.passos.join(' '), ao: () => desenhar(q) }], ajuda: q.passos.slice(0, 2).map((t) => ({ t })) })));
      continue;
    }
    titulo('Treino para a prova', TIPOS[escolha], '');
    for (let outra = true; outra;) {
      const q = sortear(escolha), r = resposta(q);
      await perguntar([conta({ t: q.t, aoEntrar: () => nosLugares(q), passos: [mudou(q), { ...r, ok: q.passos.join(' '), ao: () => desenhar(q) }], ajuda: q.passos.map((t, i) => ({ t, ao: () => { if (!q.lon) desenhar(q, i > 0); } })) })]); outra = false;
      await perguntar([{ t: 'E agora?', livre: true, fixa: true, segue: 'Ir ›', opcoes: [{ t: 'Outra conta', ao: () => { outra = true; } }, { t: 'Voltar à lista', ao: () => { outra = false; } }] }]);
    }
  }
}
