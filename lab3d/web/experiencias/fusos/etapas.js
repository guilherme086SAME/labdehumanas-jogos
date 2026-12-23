// Que horas são lá?: as telas, em carrossel. Duas partes de três etapas e um treino. A cena vem de fusos.js. Textos: notas/design/3d-que-horas-sao-la.md
import { carrossel } from '../../componentes/carrossel.js';
import { contas } from '../../componentes/contas.js';
import { termos } from '../../componentes/termos.js';
import { hora, duracao, textoLon, textoFuso, lerHora, lerLon, lerFuso, meioDiaNoRelogio, sortear, TIPOS, mod } from './tempo.js';

const HORA = { min: 0, max: 23.75, passo: 0.25, mod: 24, fmt: hora, ler: lerHora, formato: 'Escreva a hora assim: 14h ou 14h12.' };
const GRAUS = { fmt: (v) => String(v).replace('.', ',') + '°' };
const HORAS = { fmt: (v) => duracao(v), ler: (s) => lerHora(String(s).replace(/horas?|min\w*/g, 'h').replace(/h\s*h/, 'h')), formato: 'Escreva assim: 3h ou 2h30.' };
const FUSO = { min: -12, max: 12, v0: 0, fmt: textoFuso, ler: lerFuso, formato: 'Escreva o sinal e o número. Exemplo: +2.' };
const LON = { min: -180, max: 180, v0: 0, fmt: textoLon, ler: lerLon, formato: 'Escreva o número e a letra. Exemplo: 30 L.' };
const RECIFE = { nome: 'Recife · 35° O', lat: -8, lon: -35 }, RIOBRANCO = { nome: 'Rio Branco · 68° O', lat: -10, lon: -68 }, RIO = { nome: 'Rio de Janeiro · 43° O', lat: -22.9, lon: -43 }, SP = { nome: 'São Paulo · 47° O', lat: -23.6, lon: -47 };
const botao = (id, t) => `<button type="button" class="bt prim" id="${id}">${t}</button>`;

export async function etapas({ tocar, avisar, cena, de = 1, guarda }) {
  const $ = (id) => document.getElementById(id), TOTAL = 6;
  const { regua: R, terra } = cena, { VERM, AZUL, VERDE, ROXO } = R;
  let certas = 0, total = 0, etapa = 0;
  const erros = [];
  const marcar = termos({
    solar: { nome: 'Meio-dia solar', cor: '#ffd23f', formas: ['meio-dia solar'], texto: 'O momento do dia em que o Sol está mais alto no céu de um lugar. Cada longitude tem o seu.' },
    longitude: { nome: 'Longitude', cor: '#ffb45c', formas: ['longitudes', 'longitude'], texto: 'Quantos graus um lugar está a leste ou a oeste de Greenwich. Vai de 0° a 180° para cada lado.' },
    greenwich: { nome: 'Greenwich', cor: '#7fe0ff', formas: ['Greenwich'], texto: 'Bairro de Londres por onde passa o meridiano de 0°. As longitudes e os fusos são contados a partir dele.' },
    central: { nome: 'Meridiano central', cor: '#d3b8ff', formas: ['meridiano central'], texto: 'A linha no meio de um fuso. É sempre um múltiplo de 15°. A faixa vai 7,5° para cada lado.' },
    teorico: { nome: 'Fuso teórico', cor: '#7fe0c8', formas: ['fuso teórico', 'faixa teórica', 'fusos teóricos'], texto: 'Faixa reta de 15°, de polo a polo, em que todos usariam a mesma hora.' },
    legal: { nome: 'Fuso legal', cor: '#f7a8d8', formas: ['fuso legal', 'fusos legais'], texto: 'A hora que vale de verdade. O governo decide por lei, e o limite costuma seguir as divisas.' },
    utc: { nome: 'UTC', cor: '#9fd0ff', formas: ['UTC', 'GMT'], texto: 'A hora mundial, igual à do fuso zero. UTC é o nome atual. GMT é a hora média de Greenwich, o nome antigo, que ainda aparece em provas.' },
    verao: { nome: 'Horário de verão', cor: '#ffd27a', formas: ['horário de verão'], texto: 'O relógio adiantado em 1 hora durante uma parte do ano. O fuso do lugar continua o mesmo.' },
    data: { nome: 'Linha internacional da data', cor: '#ff9bb0', formas: ['linha internacional da data', 'linha da data'], texto: 'Linha combinada entre os países, perto do meridiano de 180°. De um lado dela é um dia; do outro, o dia seguinte.' },
  });
  const contar = (certa, { primeira, erro }) => {
    if (primeira) total++;
    if (certa && primeira) { certas++; avisar('acerto', { passo: etapa }); }
    if (!certa && erro && !erros.includes(erro)) erros.push(erro);
  };
  const perguntar = carrossel($('opcoes'), { marcar, som: tocar, aoResponder: contar }), conta = contas({ marcar, som: tocar, aoResponder: contar });
  function passo(n, titulo, texto) {
    etapa = n; $('passo-n').textContent = `${n} de ${TOTAL}`; $('barra').style.width = `${((n - 1) / TOTAL) * 100}%`;
    $('passo-t').textContent = titulo; $('passo-i').innerHTML = marcar(texto);
  }
  const toque = (id) => new Promise((f) => { const b = $(id); b.onclick = () => { b.remove(); f(); }; });
  const girarAte = async (lon, folga = 4) => { cena.girar(true, lon); await cena.ate(() => cena.solto() && Math.abs(mod(cena.lonMeioDia() - lon + 180, 360) - 180) < folga); cena.girar(false); cena.aviso(); tocar('confirmation_002'); await cena.passar(cena.utc + (mod(cena.lonMeioDia() - lon + 180, 360) - 180) / 15, 0.4, { junto: true }); };
  // caminho na régua do mundo: uma peça, ou duas quando Greenwich está no meio
  const trilha = (a, b) => (a * b < 0 ? [{ de: a, ate: 0, cor: AZUL, t: Math.abs(a) + '°' }, { de: 0, ate: b, cor: ROXO, t: Math.abs(b) + '°' }] : [{ de: a, ate: b, cor: AZUL, t: Math.abs(a - b) + '°' }]);
  const noGlobo = (l, lat = 0) => terra.caminhos(l.map((c) => ({ de: c.de, ate: c.ate, cor: c.cor === ROXO ? 0xc58bff : 0x4fd8ff, lat })));

  // ---------- 1: o meio-dia anda ----------
  async function meioDia() {
    passo(1, 'O meio-dia anda', 'Descubra por que, na mesma hora, os relógios do mundo marcam horas diferentes.');
    cena.limpar(); R.mostrar(false);
    await perguntar([
      { t: 'Gire a Terra até o Sol ficar no ponto mais alto em Recife.', nota: 'Em Recife ainda é noite. Gire até o alvo vermelho chegar à linha amarela. Nela, o Sol está no ponto mais alto. Arraste a Terra, ou segure o botão.',
        aoEntrar: () => { cena.porHora(7.65); cena.diaNoite(true); cena.cidades([{ ...RECIFE, redondo: 1 }]); cena.mirar(RECIFE); return cena.deLado(-4, 0.8); }, aguarda: async () => { await girarAte(-35); cena.mirar(RECIFE, true); },
        feito: 'Recife saiu da noite, viu o Sol nascer e chegou ao meio-dia. Meio-dia solar é o momento em que o Sol está mais alto no céu.' },
      { t: 'Continue girando até o meio-dia chegar a Rio Branco.', aoEntrar: () => { cena.cidades([{ ...RECIFE, segredo: true }, { ...RIOBRANCO, segredo: true, desce: true }]); cena.mirar(RIOBRANCO); return cena.deLado(-4, 0.6); }, aguarda: async () => { await girarAte(-68); cena.mirar(RIOBRANCO, true); },
        feito: 'A luz veio sempre do mesmo lado: o Sol ficou parado. Quem girou foi a Terra, de oeste para leste.' },
      { t: 'Compare a sombra do Hu nas duas cidades.', nota: 'O Hu está nas duas cidades no mesmo instante. Você olha para o norte: o oeste fica à esquerda, e o leste, à direita. A seta amarela é a luz do Sol chegando.', visual: botao('sombra', 'Ver as sombras'),
        aguarda: async () => { await toque('sombra'); cena.doChao([{ nome: 'Rio Branco', lat: RIOBRANCO.lat, lon: RIOBRANCO.lon }, { nome: 'Recife', lat: RECIFE.lat, lon: RECIFE.lon }]); cena.mirar(null); await cena.olhar(-6, -84); },
        feito: 'Em Rio Branco é meio-dia: o Sol está quase em cima, e a sombra quase some. Em Recife o Sol já desceu para o oeste, e a sombra cresceu para o leste: é de tarde.' },
      { t: 'É meio-dia em Rio Branco. Por que em Recife já é de tarde?', nota: 'Pense em qual das duas passou primeiro pela linha amarela.', opcoes: [
        { t: 'Recife fica a leste e passou diante do Sol antes', certa: true, explica: 'Isso. A leste é sempre mais tarde.' },
        { t: 'Recife fica a leste, e o Sol ainda vai chegar lá', erro: 'leste-mais-cedo', explica: 'Não. Você girou a Terra: Recife passou primeiro.' },
        { t: 'Recife fica mais perto do Equador, e lá o Sol anda mais depressa', erro: 'latitude-muda-hora', explica: 'Não. As duas ficam quase à mesma distância do Equador. O que muda a hora é estar a leste ou a oeste.' }] },
    ]);
  }

  // ---------- 2: a régua das horas ----------
  async function aRegua() {
    passo(2, 'A régua das horas', 'Monte uma régua que transforma graus em horas.');
    cena.limpar(); cena.diaNoite(true); R.volta(); await cena.deLado(-4, 0.8);
    const M = [{ v: 180, cima: '180°', baixo: '12h', forte: 1 }, { v: 90, cima: '90°', baixo: '6h', forte: 1 }];
    const meia = (v) => R.regua.caminhos([{ de: 0, ate: v, cor: AZUL, t: '' }]);
    await perguntar([
      { t: 'Gire a Terra uma volta inteira.', nota: 'A régua enche enquanto ela gira. O botão "Dar a volta" faz o giro por você.', visual: botao('volta', 'Dar a volta'),
        aoEntrar: () => { R.volta(); cena.girar(true); $('volta').onclick = async () => { const falta = 24 - Math.max(0, cena.girado()) / 15, g0 = Math.max(0, cena.girado()); cena.girar(false); $('volta').remove(); await cena.passar(cena.utc + falta, 9, { junto: true, durante: (k) => meia(Math.min(360, g0 + falta * 15 * k)) }); cheia = true; }; },
        aguarda: async () => { await cena.ate(() => { if (!cheia) meia(Math.min(360, Math.max(0, cena.girado()))); return cheia || (cena.girado() >= 358 && cena.solto()); }); cena.girar(false); $('volta')?.remove(); meia(360); cena.aviso(); },
        feito: 'Uma volta tem 360° e leva 24 horas. Esta é a sua régua: em cima, os graus; embaixo, as horas.' },
      conta({ acao: true, t: 'Marque meia volta na régua.', passos: [
        { p: 'Quantos graus tem meia volta?', certo: 180, min: 0, max: 360, passo: 5, ...GRAUS, aoMudar: meia, dica: 'A volta inteira tem 360°. Pegue a metade.', ao: () => meia(180) },
        { p: 'Quantas horas leva meia volta?', certo: 12, min: 0, max: 24, ...HORAS, dica: 'A volta inteira leva 24 horas. Pegue a metade.', ok: 'Dividiu os graus por 2, dividiu as horas por 2.', ao: () => R.regua.marcar(M[0]) }] }),
      conta({ acao: true, t: 'Agora marque um quarto de volta.', passos: [
        { p: 'Quantos graus?', certo: 90, min: 0, max: 360, passo: 5, ...GRAUS, aoMudar: meia, dica: 'Um quarto é a metade da metade. A metade era 180°.', ao: () => meia(90) },
        { p: 'Quantas horas?', certo: 6, min: 0, max: 24, ...HORAS, dica: 'Meia volta leva 12 horas. Pegue a metade.', ok: 'Os graus e as horas diminuem juntos, na mesma proporção.', ao: () => R.regua.marcar(M[1]) }] }),
      conta({ t: 'Quantos graus a Terra gira em 1 hora?', nota: 'Você já sabe: ela gira 90° em 6 horas.', passos: [
        { p: 'De 6 horas para 1 hora, divide-se por quanto?', certo: 6, min: 1, max: 24, dica: '6 dividido por qual número dá 1?' },
        { p: 'Faça o mesmo com os graus.', conta: '90 ÷ 6 =', certo: 15, min: 0, max: 90, ...GRAUS, aoMudar: meia, erros: [{ v: 30, erro: 'dividiu-por-12', t: '30° seria a volta dividida por 12. O relógio de ponteiros dá duas voltas por dia; a Terra leva 24 horas para dar uma.' }], dica: 'Reparta 90 em 6 partes iguais.',
          ok: '15° em 1 hora. É o mesmo que 360 ÷ 24.', ao: () => { R.regua.marcas([...Array(25)].map((_, i) => ({ v: i * 15, cima: i * 15 + '°', baixo: i + 'h', forte: i % 6 === 0 || i === 1 ? 1 : 0 }))); meia(15); } }],
        ajuda: [{ t: 'Na régua, 90° ficam em cima de 6 horas.', ao: () => meia(90) }, { t: 'Reparta esse pedaço em 6 partes iguais. Cada parte é 1 hora.', ao: () => R.regua.caminhos([...Array(6)].map((_, i) => ({ de: i * 15, ate: i * 15 + 15, cor: i % 2 ? AZUL : ROXO }))) }, { t: '6 × 10 = 60. Faltam 30 para chegar a 90. 6 × 5 = 30.' }] }),
      { t: 'Por que se divide 360 por 24?', opcoes: [
        { t: 'Para repartir a volta inteira pelas 24 horas que ela leva', certa: true, explica: 'Isso. Cada hora fica com 15°.' },
        { t: 'Para descobrir quantas horas a Terra leva em cada grau', erro: 'divisao-trocada', explica: 'Não. Essa conta seria 24 ÷ 360. Aqui queremos os graus de uma hora.' },
        { t: 'Porque o globo tem 24 meridianos desenhados', erro: 'meridianos-desenhados', explica: 'Não. O desenho muda de um globo para outro. O giro é sempre o mesmo.' }] },
      conta({ t: 'Quantos minutos a Terra leva para girar 1°?', nota: 'A régua foi aproximada: 1 hora tem 60 minutos e ocupa 15°.', aoEntrar: () => { R.hora1(); R.regua.caminhos([{ de: 0, ate: 1, cor: VERM }]); }, passos: [
        { p: 'Reparta 60 minutos por 15 graus.', conta: '60 ÷ 15 =', certo: 4, min: 0, max: 30, fmt: (v) => `${v} min`, erros: [{ v: 1, erro: 'um-minuto-por-grau', t: 'Com 1 minuto por grau, 15° levariam 15 minutos. Eles levam 60.' }], dica: 'Procure o número que, vezes 15, dá 60.', ok: '4 minutos para cada grau. 15 × 4 = 60.',
          ao: () => R.regua.marcas([...Array(16)].map((_, i) => ({ v: i, cima: i + '°', baixo: String(i * 4), forte: i % 15 === 0 || i === 1 ? 1 : 0 }))) }],
        ajuda: [{ t: 'A régua tem 15 espaços. Cada um é 1°.' }, { t: 'Os 15 espaços juntos somam 60 minutos.', ao: () => R.regua.caminhos([{ de: 0, ate: 15, cor: AZUL, t: '15° = 60 minutos' }]) }, { t: '15 × 2 = 30. Dobre: 15 × ? = 60.' }] }),
      conta({ acao: true, t: 'Veja uma conta inteira.', nota: 'São 12h a 30° O. Que horas são a 75° O, pelo Sol?', aoEntrar: () => { R.mundo(-90, 15, [{ v: -30, h: '12h' }, { v: -75, h: '?' }]); cena.cidades([{ nome: '30° O', lat: 0, lon: -30 }, { nome: '75° O', lat: 0, lon: -75, segredo: true, desce: true }]); return Promise.all([cena.passar(14, 1.2), cena.olhar(-4, -74)]); }, passos: [
        { p: 'Quantos graus?', pronto: 'De 30 até 75 são 45°. Conta: 75 − 30 = 45.', ao: () => { const t = trilha(-30, -75); R.passos(t); noGlobo(t); } },
        { p: 'Quantas horas?', pronto: 'Cada 15° é 1 hora. 45 ÷ 15 = 3 horas.', ao: () => R.passos([0, 1, 2].map((i) => ({ de: -30 - i * 15, ate: -45 - i * 15, cor: i % 2 ? ROXO : AZUL, t: '1 h' }))) },
        { p: 'Mais tarde ou mais cedo?', pronto: '75° O fica a oeste. O Sol ainda não chegou lá: é mais cedo.' },
        { p: 'Que horas são lá?', pronto: '12 − 3 = 9h.', ao: () => { R.ponto({ v: -75, h: '9h' }); cena.relogio('75° O').segredo = false; } }], feito: 'Toda conta de fuso usa essas perguntas: quantos graus, quantas horas, mais tarde ou mais cedo.' }),
      conta({ t: 'Complete a conta.', nota: 'São 9h a 60° O. Que horas são a 75° L, pelo Sol?', aoEntrar: () => { terra.caminhos([]); R.mundo(-75, 90, [{ v: -60, h: '9h' }, { v: 75, h: '?' }]); cena.zero(0, 'Greenwich 0°'); cena.cidades([{ nome: '60° O', lat: 0, lon: -60 }, { nome: '75° L', lat: 0, lon: 75, segredo: true }]); return Promise.all([cena.passar(13, 1.2), cena.olhar(8, 6)]); }, passos: [
        { p: 'Quantos graus? Ande de 60° O até Greenwich e continue até 75° L.', conta: '60 + 75 =', certo: 135, min: 0, max: 180, passo: 5, ...GRAUS, erros: [{ v: 15, erro: 'longe-greenwich', t: '75 − 60 deixa um buraco no caminho. Você precisa ir de 60° O até 0° e depois até 75° L.', ao: () => R.passos([{ de: -60, ate: -45, cor: VERM, t: '15°' }]) }], dica: 'Some os dois pedaços do caminho.', ao: () => { const t = trilha(-60, 75); R.passos(t); noGlobo(t); } },
        { p: 'Quantas horas?', conta: '135 ÷ 15 =', certo: 9, min: 0, max: 24, ...HORAS, dica: 'Conte de 15 em 15 até 135. Dica: 15 × 10 = 150.' },
        { p: 'A 75° L é mais tarde ou mais cedo?', certo: 'tarde', opcoes: [['tarde', 'Mais tarde'], ['cedo', 'Mais cedo']], erros: [{ v: 'cedo', erro: 'lado-trocado', t: '75° L fica a leste. Quem está a leste passa pelo Sol primeiro.' }] },
        { p: 'Que horas são a 75° L?', conta: '9 + 9 =', certo: 18, ...HORA, erros: [{ v: 0, erro: 'lado-trocado', t: 'Você tirou 9 horas. A leste é mais tarde: some.' }, { v: 10, erro: 'longe-greenwich', t: 'Você contou só 15° de caminho. São 135°, ou 9 horas.' }], dica: 'Some as 9 horas de diferença às 9h do relógio.', ok: 'Confira no globo: a 75° L o Sol já está baixo.', ao: () => { R.ponto({ v: 75, h: '18h' }); cena.relogio('75° L').segredo = false; } }] }),
      { t: 'Quando se somam as duas longitudes?', opcoes: [
        { t: 'Quando Greenwich fica no meio do caminho', certa: true, explica: 'Isso. Você anda até 0° e continua do outro lado.' },
        { t: 'Quando o segundo lugar fica a leste do primeiro', erro: 'somou-mesmo-lado', explica: 'Não. De 75° O para 30° O também se vai para leste, e a distância é 45°.' },
        { t: 'Quando os dois lugares ficam a oeste', erro: 'somou-mesmo-lado', explica: 'Não. Aí um pedaço do caminho se repete, e é preciso subtrair.' }] },
      conta({ t: 'Quanto tempo o meio-dia levou de Recife a Rio Branco?', nota: 'Recife: 35° O. Rio Branco: 68° O. Agora é com você. Se precisar, peça ajuda.', aoEntrar: () => { terra.caminhos([]); cena.zero(null); R.mundo(-90, 0, [{ v: -35 }, { v: -68 }]); cena.cidades([{ ...RECIFE, segredo: true }, { ...RIOBRANCO, segredo: true, desce: true }]); return cena.olhar(-4, -70); }, passos: [
        { p: 'Horas e minutos', certo: 2.2, min: 0, max: 8, passo: 1 / 60, ...HORAS, erros: [{ v: 2 + 20 / 60, erro: 'decimal-minuto', t: '33 ÷ 15 dá 2,2 horas. Esse 0,2 é um pedaço de hora: 0,2 × 60 = 12 minutos.' }, { v: 2.05, erro: 'um-minuto-por-grau', t: 'As 2 horas estão certas. Sobram 3°, e cada grau leva 4 minutos.' }, { v: 103 / 15, erro: 'somou-mesmo-lado', t: 'Você somou as longitudes. As duas ficam a oeste: subtraia.' }], dica: 'Ache os graus, tire as horas inteiras e transforme o que sobrou em minutos.',
          ok: '33° são duas vezes 15°, mais 3°. Duas horas, mais 3 × 4 minutos: 2h12. Veja no globo.', ao: async () => { R.passos([{ de: -35, ate: -50, cor: AZUL, t: '1 h' }, { de: -50, ate: -65, cor: ROXO, t: '1 h' }, { de: -65, ate: -68, cor: VERM }]); cena.relogio(RECIFE.nome).segredo = cena.relogio(RIOBRANCO.nome).segredo = false; await cena.passar(12 + 35 / 15, 1); await cena.passar(12 + 68 / 15, 2.5); } }],
        ajuda: [{ t: 'No globo, conte o caminho entre as duas cidades.', ao: () => noGlobo(trilha(-35, -68), -9) }, { t: 'Na régua, o caminho vai de 35 a 68: são 33°.', ao: () => R.passos(trilha(-35, -68)) }, { t: '33 = 15 + 15 + 3. Cada 15° é 1 hora, e cada grau que sobra são 4 minutos.' }] }),
    ]);
  }
  let cheia = false;

  // ---------- 3: um relógio para cada faixa ----------
  async function faixa() {
    passo(3, 'Um relógio para cada faixa', 'A hora do Sol funcionava bem até surgirem os trens. Descubra o problema e conserte.');
    cena.limpar(); terra.grupos.estados.visible = true;
    const A = [-22.9, -43], B = [-23.6, -47], partida = 8 + 43 / 15;
    cena.porHora(partida); cena.noite(0.55); R.mundo(-50, -40, [{ v: -43 }, { v: -47 }]); cena.cidades([RIO, { ...SP, desce: true }]); cena.relogio(SP.nome).segredo = true;
    let trens = null;
    await cena.olhar(-24, -45, 146, 1.6);
    await perguntar([
      conta({ t: 'Quantos minutos de diferença há entre Rio e São Paulo, pelo Sol?', nota: 'Para lembrar: 15° são 1 hora, e 1° são 4 minutos. Rio: 43° O. São Paulo: 47° O.', passos: [
        { p: 'Diferença em minutos', certo: 16, min: 0, max: 60, fmt: (v) => `${v} min`, erros: [{ v: 4, erro: 'um-minuto-por-grau', t: '4 é o número de graus. Cada grau leva 4 minutos.' }, { v: 360, erro: 'somou-mesmo-lado', t: 'As duas cidades ficam a oeste: subtraia as longitudes.' }], dica: 'Quantos graus? Depois, 4 minutos para cada um.', ok: '4° × 4 minutos = 16 minutos.', ao: () => { R.passos(trilha(-43, -47)); cena.relogio(SP.nome).segredo = false; } }],
        ajuda: [{ t: 'Veja no globo como as duas cidades ficam perto.' }, { t: 'De 43 a 47 são 4 graus.', ao: () => R.passos(trilha(-43, -47)) }, { t: '4 graus × 4 minutos.' }] }),
      conta({ acao: true, t: 'Marque a chegada do trem nos dois relógios.', nota: 'Por volta de 1880, cada cidade acertava o relógio pelo próprio Sol. O trem sai do Rio às 8h e viaja 12 horas.', aoEntrar: async () => {
        terra.trilho(A, B, 0xd9c9a0); cena.relogio(RIO.nome).segredo = cena.relogio(SP.nome).segredo = true; await cena.passar(partida, 0.6); await cena.passar(partida + 12, 5, { durante: (k) => cena.andar('Trem', A, B, k) }); }, passos: [
        { p: 'Na chegada, o relógio do Rio marca', certo: 20, ...HORA, dica: 'Ele saiu às 8h e viajou 12 horas.', ao: () => { cena.relogio(RIO.nome).segredo = false; } },
        { p: 'No mesmo instante, o de São Paulo marca', certo: 20 - 16 / 60, ...HORA, min: 19, max: 21, v0: 20, passo: 1 / 60, erros: [{ v: 20, erro: 'mesmo-relogio', t: 'Cada cidade segue o próprio Sol. São Paulo fica 4° a oeste do Rio.' }, { v: 20 + 16 / 60, erro: 'lado-trocado', t: 'São Paulo fica a oeste: lá é mais cedo. Tire os 16 minutos.' }], dica: 'A diferença entre as duas é de 16 minutos.', ok: 'O trem não atrasou: cada cidade usava o próprio Sol.', ao: () => { cena.relogio(SP.nome).segredo = false; } }] }),
      { t: 'O trem passa por 20 cidades. Escolha o relógio que vai para a tabela de horários.', nota: 'É meio-dia numa das pontas da linha. Cada botão é o relógio de uma cidade.', visual: '<div class="trens" id="trens"></div>',
        aoEntrar: () => { cena.semRota(); terra.trilho(A, B, 0xd9c9a0); cena.porHora(12 + 43 / 15); const l = [...Array(20)].map((_, i) => -43 - 4 * i / 19); cena.cidades([RIO, { ...SP, desce: true }]); terra.pinar(l.map((lo) => [-22.9 - 0.7 * (lo + 43) / -4, lo, 0.6]));
          trens = new Promise((fim) => { const c = $('trens'); l.forEach((lo) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = hora(12 + (43 + lo) / 15); b.onclick = () => { [...c.children].forEach((x) => { x.className = x.textContent === b.textContent ? 'ok' : 'nao'; }); fim([...c.children].filter((x) => x.className === 'nao').length); }; c.appendChild(b); }); }); },
        aguarda: async () => { const n = await trens; cena.aviso(`${n} cidades ficaram com o relógio diferente da tabela.`); },
        feito: 'Nenhum relógio serve para todas. As ferrovias precisavam de uma hora combinada.' },
      conta({ t: 'Pinte uma faixa em que todos usem a mesma hora.', nota: 'Quantos graus ela precisa ter para valer 1 hora?', aoEntrar: () => { cena.aviso(); terra.trilho(null); cena.faixa(-46, 2, 0.5); cena.cidades([{ ...RIO, semHora: true }, { ...SP, semHora: true, desce: true }]); terra.grupos.estados.visible = false; R.mundo(-75, 0); R.passos([{ de: -46, ate: -44, cor: VERM }]); return cena.olhar(-12, -42); }, passos: [
        { p: 'Largura da faixa', certo: 15, min: 2, max: 40, ...GRAUS, aoMudar: (v) => { cena.faixa(-45 - v / 2, v, 0.5); R.passos([{ de: -45 - v / 2, ate: -45 + v / 2, cor: VERM, t: duracao(v / 15) }]); }, erros: [{ v: 30, erro: 'dividiu-por-12', t: 'Uma faixa de 30° vale 2 horas. O dia tem 24 horas, não 12.' }, { v: 24, erro: 'graus-por-hora', t: '24 é o número de faixas. A largura é 360 ÷ 24.' }], dica: 'Veja na régua quanto tempo a faixa vale.', ok: '15°, ou 1 hora.' }],
        feito: 'Sandford Fleming, engenheiro de ferrovias no Canadá, defendeu essa ideia a partir de 1876: 24 faixas de uma hora.' }),
      { t: 'De onde começar a contar as faixas?', nota: 'Toque num lugar e veja a régua mudar. Pode trocar.', livre: true, aoEntrar: () => { cena.faixa(0, 0, 0); cena.cidades([]); return cena.olhar(20, -18); }, opcoes: [['Greenwich, em Londres', 0, 'Greenwich'], ['Paris', 2.3, 'Paris'], ['Rio de Janeiro', -43, 'Rio de Janeiro']].map(([t, lon, n]) => ({ t, ao: () => { cena.zero(lon, `${n} 0°`); R.mundo(-75, 45); R.regua.marcas([-4, -3, -2, -1, 0, 1, 2, 3].map((i) => ({ v: lon + i * 15, cima: Math.abs(i * 15) + '°', baixo: i ? `${i > 0 ? '+' : '−'}${Math.abs(i)}h` : n, forte: i === 0 ? 2 : 0 })).filter((m) => m.v >= -75 && m.v <= 45)); },
        explica: 'A conta funciona com qualquer um. Em 1884, representantes de 25 países se reuniram em Washington para decidir, e 22 escolheram Greenwich, em Londres. O Brasil e a França não votaram nem a favor nem contra.' })) },
      conta({ t: 'Encaixe a primeira faixa em Greenwich.', nota: 'Londres fica em cima da linha de 0°. A cidade inteira precisa ter uma hora só, com espaço igual dos dois lados.', aoEntrar: () => { cena.zero(0, 'Greenwich 0°'); cena.cidades([{ nome: 'Londres', lat: 51.5, lon: 0, semHora: true }]); R.mundo(-30, 30); cena.faixa(0, 15); R.passos([{ de: 0, ate: 15, cor: VERM, t: '1 hora' }]); return cena.olhar(38, 2, 250); }, passos: [
        { p: 'Onde a faixa de 15° começa?', certo: -7.5, min: -15, max: 0, passo: 0.5, v0: 0, fmt: textoLon, ler: lerLon, formato: LON.formato, aoMudar: (v) => { cena.faixa(v, 15); R.passos([{ de: v, ate: v + 15, cor: VERM, t: '1 hora' }]); }, erros: [{ v: 0, erro: 'comeca-no-meridiano', t: 'Se a faixa começa em 0°, metade de Londres fica nela e metade na vizinha.' }, { v: -15, erro: 'comeca-no-meridiano', t: 'Se a faixa termina em 0°, metade de Londres fica nela e metade na vizinha.' }], dica: 'Deixe o mesmo tanto de cada lado da linha. Metade de 15 é quanto?', ok: '7,5° para cada lado.' }],
        feito: 'O meridiano fica no meio da faixa. Ele é o meridiano central do fuso.' }),
      conta({ acao: true, t: 'Repita a faixa em volta da Terra.', aoEntrar: () => cena.olhar(12, -10), passos: [
        { p: 'São 24 faixas de 15°.', botao: 'Repetir', pronto: 'Para leste, os números sobem: +1, +2, +3. Lá é mais tarde.', ao: () => { cena.faixa(0, 0, 0); cena.faixas(1, true, -18); R.mundo(-68, 68); R.regua.marcas([-4, -3, -2, -1, 0, 1, 2, 3, 4].map((i) => ({ v: i * 15, cima: Math.abs(i * 15) + '°', baixo: i > 0 ? '?' : i < 0 ? '?' : '0', forte: i ? 0 : 2 }))); } },
        { p: 'Para oeste, como ficam os números?', certo: 'menos', opcoes: [['menos', '−1, −2, −3'], ['mais', '+1, +2, +3']], erros: [{ v: 'mais', erro: 'lado-trocado', t: 'A oeste o Sol chega depois. Lá é mais cedo: o relógio tem horas a menos.' }], ok: 'O −3 quer dizer 3 horas a menos que a faixa zero.', ao: () => R.regua.marcas([-4, -3, -2, -1, 0, 1, 2, 3, 4].map((i) => ({ v: i * 15, cima: Math.abs(i * 15) + '°', baixo: textoFuso(i), forte: i ? 1 : 2 }))) }],
        feito: 'A hora da faixa zero é a hora mundial, chamada UTC. Nas provas, ela também aparece como GMT.' }),
      conta({ t: 'Em que fuso cai Porto Alegre, a 51° O?', aoEntrar: () => { cena.cidades([{ nome: 'Porto Alegre · 51° O', lat: -30, lon: -51, semHora: true }]); R.mundo(-68, -22, [{ v: -51 }]); cena.zero(null); cena.faixas(1, false); return cena.olhar(-24, -47, 200); }, passos: [
        { p: 'Qual meridiano central está mais perto de 51° O?', certo: 45, opcoes: [[30, '30° O'], [45, '45° O'], [60, '60° O']], erros: [{ v: 60, erro: 'meridiano-errado', t: 'De 51 a 60 são 9°. De 51 a 45 são 6°.' }, { v: 30, erro: 'meridiano-errado', t: 'De 51 a 30 são 21°. Há outro mais perto.' }], ao: () => { R.regua.marcar({ v: -52.5, cima: '52,5° O', forte: 1, cor: AZUL }, { v: -37.5, cima: '37,5° O', forte: 1, cor: AZUL }); R.passos([{ de: -52.5, ate: -37.5, cor: VERDE, t: '1 fuso' }]); cena.destaque(-3); } },
        { p: 'Então o fuso é', certo: -3, ...FUSO, erros: [{ v: 3, erro: 'lado-trocado', t: 'O número está certo. A oeste de Greenwich o fuso é negativo.' }, { v: -4, erro: 'meridiano-errado', t: 'O −4 é contado de 60° O. O meridiano mais perto é 45° O.' }], dica: 'Quantas vezes 15 cabe em 45?', ok: '45 ÷ 15 = 3. O fuso é −3 e vai de 37,5° O a 52,5° O.', ao: () => cena.faixas(1, true, -14) }],
        ajuda: [{ t: 'No globo, veja em que faixa a cidade está.' }, { t: 'Os meridianos centrais são 0°, 15°, 30°, 45°, 60°.', ao: () => R.regua.marcar({ v: -45, cima: '45° O', forte: 1 }) }, { t: 'O fuso é o meridiano central dividido por 15, com o sinal do lado.' }] }),
      { t: 'O que mudou quando as cidades passaram a usar o fuso?', opcoes: [
        { t: 'Cidades da mesma faixa ganharam a mesma hora, mesmo com o Sol em posições um pouco diferentes', certa: true, explica: 'Isso. O relógio ficou prático e deixou de seguir o Sol de cada rua.' },
        { t: 'O meio-dia solar passou a acontecer junto na faixa toda', erro: 'sol-segue-relogio', explica: 'Não. O Sol continua passando de leste para oeste. Só o relógio foi combinado.' },
        { t: 'Cada cidade passou a usar a hora de Greenwich', erro: 'todos-greenwich', explica: 'Não. Greenwich é o zero da contagem. Cada faixa soma ou subtrai a partir dele.' }] },
      { t: 'Fim da parte 1.', nota: 'Você pode parar aqui e voltar outro dia: a atividade abre direto na parte 2. Leve as três perguntas: quantos graus? Quantas horas? Mais tarde ou mais cedo?', segue: 'Ir para a parte 2 ›', aoEntrar: () => guarda?.por() },
    ]);
  }

  // ---------- 4: a linha que faz curva ----------
  async function curva() {
    passo(4, 'A linha que faz curva', 'Ponha os fusos sobre o Brasil e descubra por que os limites do mapa são tortos.');
    cena.limpar(); cena.noite(0.6); cena.faixas(0.7, true, -34); cena.cidades([{ nome: 'Faixa −3', lat: -10, lon: -45, fuso: -3, semPino: true }, { nome: 'Faixa −5', lat: -10, lon: -75, fuso: -5, segredo: true, semPino: true, desce: true }]);
    R.mundo(-85, -25); R.regua.marcar(...[-5, -4, -3, -2].map((f) => ({ v: f * 15, cima: `${-f * 15}° O`, baixo: textoFuso(f), forte: 1 })));
    cena.porHora(18); const vistos = new Set(); let achou = null;
    await cena.olhar(-12, -56, 0, 1);
    await perguntar([
      conta({ t: 'São 15h na faixa −3. Que horas são na faixa −5?', nota: 'Para lembrar: cada faixa é 1 hora.', passos: [
        { p: 'Hora na faixa −5', certo: 13, ...HORA, erros: [{ v: 17, erro: 'lado-trocado', t: 'A faixa −5 fica a oeste da −3. Lá é mais cedo.' }, { v: 10, erro: 'sinal-do-fuso', t: 'Você tirou 5 horas. Conte só de −3 até −5.' }, { v: 7, erro: 'sinal-do-fuso', t: 'Você tirou 8 horas. Conte só de −3 até −5.' }], dica: 'Quantas faixas há de −3 até −5?', ok: 'Duas faixas a oeste: 15 − 2 = 13h.', ao: () => { R.passos([{ de: -45, ate: -60, cor: AZUL, t: '1 h' }, { de: -60, ate: -75, cor: ROXO, t: '1 h' }]); cena.relogio('Faixa −5').segredo = false; } }],
        ajuda: [{ t: 'No globo, a faixa −5 fica mais a oeste.' }, { t: 'De −3 a −5 são duas faixas.', ao: () => R.passos([{ de: -45, ate: -60, cor: AZUL, t: '1 h' }, { de: -60, ate: -75, cor: ROXO, t: '1 h' }]) }, { t: '15 − ? = 13.' }] }),
      { t: 'Toque num estado cortado por uma linha entre duas faixas.', nota: 'As linhas brancas grossas são os limites das faixas retas.', aoEntrar: () => { R.passos([]); cena.cidades([]); terra.grupos.estados.visible = true; cena.faixas(1, true, 5); cena.tocar((la, lo) => { const e = terra.estadoEm(la, lo); if (!e) { cena.aviso('Toque dentro do Brasil.'); return; } const [a, b] = terra.extremos(e); if ([-37.5, -52.5, -67.5].some((l) => a < l - 0.2 && b > l + 0.2)) achou = e; else cena.aviso(`${e} fica inteiro numa faixa. Procure um estado com a linha no meio.`); }); return cena.olhar(-14, -53, 185); },
        aguarda: async () => { await cena.ate(() => achou); cena.tocar(null); cena.aviso(); await cena.olhar(-29, -54, 150, 1.2); cena.cidades([{ nome: 'Porto Alegre', lat: -30, lon: -51.2, fuso: -3 }, { nome: 'Uruguaiana', lat: -29.8, lon: -57.1, fuso: -4 }]); },
        feito: 'Esse estado é cortado. O Rio Grande do Sul também: a linha de 52,5° O passa por ele. Porto Alegre e Uruguaiana teriam horas diferentes.' },
      conta({ acao: true, t: 'Puxe o limite até o Rio Grande do Sul inteiro ficar com uma hora só.', aoEntrar: () => { cena.faixas(0.45, false); terra.pintar('limite', -52.5); terra.manta.visible = true; R.mundo(-68, -45, [{ v: -57 }]); }, passos: [
        { p: 'Limite dentro do estado', certo: -58, aceita: (v) => v <= -57.7 && v >= -61, min: -61, max: -52.5, passo: 0.5, v0: -52.5, fmt: textoLon, ler: lerLon, formato: LON.formato, aoMudar: (v) => { terra.pintar('limite', v); cena.relogio('Uruguaiana').fuso = v < -57.1 ? -3 : -4; R.passos([{ de: -52.5, ate: v, cor: VERM }]); }, dica: 'Ainda há um pedaço do estado do outro lado. Continue para oeste, até a fronteira.', ok: 'Agora o estado inteiro usa −3.', ao: () => { terra.pintar('limite', -60); cena.relogio('Uruguaiana').fuso = -3; } }],
        feito: 'A faixa reta é o fuso teórico. A que segue as divisas é o fuso legal, decidido por lei.' }),
      { t: 'Toque nos quatro fusos legais do Brasil.', nota: 'Toque nos números sobre o mapa.', aoEntrar: () => { terra.pintar('legal'); cena.cidades([]); cena.faixas(0); R.mostrar(false);
        const T = { '-2': '−2: ilhas do Atlântico, como Fernando de Noronha.', '-3': '−3: hora de Brasília. Vale na maior parte do país.', '-4': '−4: parte do Norte e do Centro-Oeste.', '-5': '−5: Acre e sudoeste do Amazonas.' }, ver = (f) => { vistos.add(f); tocar('select_001'); cena.aviso(T[f], 'certo'); rs[-2 - f].el.classList.add('visto'); };
        const rs = cena.escrito([[-2, -3.85, -32.4], [-3, -12, -44], [-4, -9, -59], [-5, -9, -70.5]].map(([f, la, lo]) => [textoFuso(f), 'fuso', la, lo, { tocar: () => ver(f) }])); rs.forEach((r, i) => { r.el.style.background = cena.corDoFuso(-2 - i); r.el.setAttribute('aria-label', `Fuso ${textoFuso(-2 - i)}`); }); terra.pinar([[-3.85, -32.4, 0.9, 0xc58bff]]);
        cena.tocar((la, lo) => { const f = terra.legalEm(la, lo); if (f) ver(f); }); return cena.olhar(-12, -51, 190); }, aguarda: async () => { await cena.ate(() => vistos.size === 4); cena.tocar(null); },
        feito: 'Os limites seguem as divisas quase sempre. No Amazonas, uma linha reta separa o sudoeste do resto do estado.' },
      conta({ t: 'A que horas, pelo relógio, o Sol chega ao ponto mais alto em Uruguaiana?', nota: 'Ela fica a 57° O e usa a hora do meridiano de 45° O.', aoEntrar: () => { cena.aviso(); cena.escrito([]); terra.pinar([]); R.mundo(-68, -37, [{ v: -45, h: '12h' }, { v: -57, h: '?' }]); cena.cidades([{ nome: 'Uruguaiana · 57° O', lat: -29.8, lon: -57, fuso: -3, segredo: true }]); terra.pintar('limite', -60); cena.porHora(15); return cena.olhar(-24, -50, 175); }, passos: [
        { p: 'Quantos graus até o meridiano da hora?', conta: '57 − 45 =', certo: 12, min: 0, max: 40, ...GRAUS, erros: [{ v: 102, erro: 'somou-mesmo-lado', t: 'Os dois ficam a oeste: subtraia.' }], dica: 'Tire 45 de 57.', ao: () => R.passos(trilha(-45, -57)) },
        { p: 'Quantos minutos?', conta: '12 × 4 =', certo: 48, min: 0, max: 60, fmt: (v) => `${v} min`, erros: [{ v: 12, erro: 'um-minuto-por-grau', t: 'Cada grau leva 4 minutos, não 1.' }], dica: '10 × 4 = 40. Faltam 2 × 4.' },
        { p: 'O Sol está no ponto mais alto quando o relógio marca', certo: 12.8, ...HORA, min: 11, max: 14, v0: 12, passo: 1 / 60, erros: [{ v: 11.2, erro: 'lado-trocado', t: 'Uruguaiana fica a oeste do meridiano. O Sol chega depois, não antes.' }, { v: 12.2, erro: 'um-minuto-por-grau', t: 'São 48 minutos: 12 graus vezes 4.' }], dica: 'O Sol chega 48 minutos depois das 12h.', ok: 'O Sol chega depois: 12h48. Esse é o valor médio; ele varia até 16 minutos durante o ano.', ao: async () => { cena.relogio('Uruguaiana · 57° O').segredo = false; R.ponto({ v: -57, h: '12h48' }); await cena.passar(12 + 57 / 15, 1.5); } }],
        ajuda: [{ t: 'Às 12h do relógio, a linha amarela está em 45° O. Ela ainda vai chegar a Uruguaiana.' }, { t: 'Na régua, de 45 a 57 são 12°.', ao: () => R.passos(trilha(-45, -57)) }, { t: '12h mais 12 × 4 minutos.' }] }),
      conta({ acao: true, t: 'A China usa uma hora só, a do meridiano de 120° L. A que horas o Sol fica no ponto mais alto em Kashgar?', nota: 'Kashgar fica a 76° L, no oeste do país.', aoEntrar: () => { terra.manta.visible = terra.grupos.estados.visible = false; terra.grupos.China.visible = true; R.mundo(65, 135, [{ v: 120, h: '12h' }, { v: 76, h: '?' }]); cena.cidades([{ nome: 'Kashgar · 76° L', lat: 39.5, lon: 76, fuso: 8, segredo: true }]); cena.porHora(4); return cena.olhar(30, 100, 240, 2.4); }, passos: [
        { p: 'Hora no relógio de Kashgar', certo: meioDiaNoRelogio(76, 8), ...HORA, min: 8, max: 17, v0: 12, passo: 1 / 60, erros: [{ v: 12 - 44 / 15, erro: 'lado-trocado', t: 'Kashgar fica a oeste do meridiano de 120° L. O Sol chega depois.' }, { v: 12 + 44 / 60, erro: 'um-minuto-por-grau', t: '44 são os graus. Cada grau leva 4 minutos.' }], dica: 'Quantos graus de 76 a 120? Depois, 4 minutos para cada um.', ok: '44° × 4 = 176 minutos, ou 2h56. O Sol chega ao ponto mais alto perto das 15h.', ao: async () => { R.passos(trilha(120, 76)); R.ponto({ v: 76, h: '14h56' }); cena.relogio('Kashgar · 76° L').segredo = false; await cena.passar(4 + 44 / 15, 2.5); } }],
        ajuda: [{ t: 'Às 12h do relógio, a linha amarela está em 120° L. Kashgar fica longe dela, a oeste.' }, { t: 'De 76 a 120 são 44°.', ao: () => R.passos(trilha(120, 76)) }, { t: '44° são duas vezes 15°, mais 14°. Duas horas, mais 14 × 4 minutos.' }] }),
      conta({ acao: true, t: 'O meridiano da Índia é 82,5° L. Que fuso dá?', aoEntrar: () => { terra.grupos.China.visible = false; terra.grupos.India.visible = true; cena.cidades([]); cena.faixas(0.8, true, 4); R.mundo(60, 110, [{ v: 82.5 }]); R.regua.marcar({ v: 75, cima: '75° L', baixo: '+5', forte: 1 }, { v: 90, cima: '90° L', baixo: '+6', forte: 1 }); return cena.olhar(16, 80, 225); }, passos: [
        { p: 'Divida por 15', conta: '82,5 ÷ 15 =', certo: 5.5, min: 0, max: 12, passo: 0.5, fmt: (v) => String(v).replace('.', ','), dica: 'Na régua, 82,5 fica no meio, entre 75 (5 horas) e 90 (6 horas).' },
        { p: 'O que é 5,5 horas?', certo: '30', opcoes: [['50', '5h50'], ['05', '5h05'], ['30', '5h30']], erros: [{ v: '50', erro: 'decimal-minuto', t: 'O 0,5 é meia hora, e meia hora tem 30 minutos.' }, { v: '05', erro: 'decimal-minuto', t: 'O 0,5 é metade de uma hora, não 5 minutos.' }], ok: '+5h30. Alguns países usam fusos de meia hora.', ao: () => R.ponto({ v: 82.5, h: '+5h30' }) }] }),
      conta({ acao: true, t: 'Ligue o horário de verão em Portugal.', nota: 'Pela longitude, quase todo o país fica na faixa −1. Por lei, ele usa a hora da faixa 0.', aoEntrar: () => { terra.grupos.India.visible = false; terra.grupos.Portugal.visible = true; terra.declinacao(20); cena.porHora(17); cena.faixas(0.8, true, 25); cena.cidades([{ nome: 'Lisboa', lat: 38.7, lon: -9.1, fuso: 0 }]); R.mundo(-30, 30); R.regua.marcar({ v: 0, cima: '0°', baixo: '0', forte: 2 }); return cena.olhar(36, -6, 180, 2); }, passos: [
        { p: 'Olhe o relógio de Lisboa.', botao: 'Ligar', pronto: 'O relógio andou 1 hora para a frente. Isso se faz nos meses de verão, para usar melhor a luz do fim da tarde.', ao: () => { cena.relogio('Lisboa').verao = 1; } }, { p: 'A faixa saiu do lugar?', certo: 'nao', opcoes: [['sim', 'Sim'], ['nao', 'Não']], erros: [{ v: 'sim', erro: 'verao-muda-fuso', t: 'Olhe o globo: a faixa e o Sol estão no mesmo lugar. Só o relógio mudou.' }], ok: 'Só o relógio andou. O Brasil deixou de usar o horário de verão em 2019.' }] }),
      { t: 'Recife fica a 35° O, na faixa teórica −2, mas usa −3. O que isso mostra?', aoEntrar: () => { terra.declinacao(0); terra.grupos.Portugal.visible = false; terra.grupos.estados.visible = true; cena.cidades([{ ...RECIFE, fuso: -3 }]); cena.faixas(0.8, true, -22); R.mundo(-68, -15, [{ v: -35 }]); R.regua.marcar({ v: -37.5, cima: '37,5° O', forte: 1, cor: AZUL }); return cena.olhar(-12, -42, 185, 2); }, opcoes: [
        { t: 'O governo pode juntar lugares de faixas vizinhas na mesma hora', certa: true, explica: 'Isso. A longitude dá a base, e a lei decide o limite.' },
        { t: 'A conta de 15° por hora não vale perto do Equador', erro: 'latitude-muda-hora', explica: 'Não. A Terra inteira gira junta: são 15° por hora em qualquer latitude.' },
        { t: 'Recife usa horário de verão o ano inteiro', erro: 'verao-muda-fuso', explica: 'Não. No horário de verão o relógio se adianta. Aqui, ele está atrasado em relação à faixa teórica.' }] },
    ]);
  }

  // ---------- 5: a que horas o avião chega? ----------
  async function voo() {
    passo(5, 'A que horas o avião chega?', 'Você vai buscar uma pessoa no aeroporto. O bilhete mostra a hora da saída, e você precisa achar a da chegada.');
    const S = [-23.6, -46.6], L = [38.7, -9.1], dias = ['segunda', 'terça', 'quarta'], C = (s = false, l = false) => cena.cidades([{ nome: 'São Paulo (−3)', lat: S[0], lon: S[1], fuso: -3, dias, segredo: s, desce: true }, { nome: 'Lisboa (0)', lat: L[0], lon: L[1], fuso: 0, dias, segredo: l }]);
    const dois = () => { R.mundo(-68, 15); R.regua.marcas([-4, -3, -2, -1, 0].map((f) => ({ v: f * 15, cima: textoFuso(f), baixo: f === -3 ? 'São Paulo' : f === 0 ? 'Lisboa' : '', forte: f === -3 || f === 0 ? 2 : 0 }))); }, tres = () => R.passos([-45, -30, -15].map((v, i) => ({ de: v, ate: v + 15, cor: i % 2 ? ROXO : AZUL, t: '1 h' })));
    cena.limpar(); cena.porHora(25); cena.noite(0.42); C(false, true); dois();
    await cena.olhar(8, -28, 0, 1.2);
    await perguntar([
      conta({ t: 'São 22h de segunda em São Paulo. Que horas são em Lisboa?', nota: 'São Paulo usa o fuso −3, e Lisboa, o 0.', passos: [
        { p: 'Hora em Lisboa', certo: 1, ...HORA, erros: [{ v: 19, erro: 'lado-trocado', t: 'Lisboa fica a leste. Lá é mais tarde: some 3 horas.' }], dica: 'De −3 a 0 são 3 horas. Quando a conta passa de 24, tire 24.', ok: '22 + 3 = 25, e 25 − 24 = 1.', ao: tres },
        { p: 'De que dia?', certo: 'ter', opcoes: [['seg', 'Segunda'], ['ter', 'Terça']], erros: [{ v: 'seg', erro: 'esqueceu-meia-noite', t: 'A conta passou de 24h. Depois da meia-noite, o dia é outro.' }], ok: '1h de terça.', ao: () => C() }],
        ajuda: [{ t: 'No globo, Lisboa fica a leste de São Paulo.' }, { t: 'Na régua, são três faixas de −3 a 0.', ao: tres }, { t: '22 + 3 = 25. O dia tem 24 horas.' }] }),
      { t: 'Leve o avião até Lisboa.', nota: 'Ele sai às 22h, hora de São Paulo, e voa 10 horas. Olhe os dois relógios.', visual: botao('decolar', 'Decolar'), aguarda: async () => { await toque('decolar'); terra.trilho(S, L, 0xffffff); tocar('aviao', 0.3); await cena.passar(35, 9, { durante: (k) => { cena.andar('Avião', S, L, k); cena.aviso(`${Math.floor(k * 10 + 1e-6)} h de voo`); } }); tocar('aviao', 0); cena.aviso(); },
        feito: 'O avião pousou. Passaram 10 horas nos dois relógios.' },
      conta({ t: 'Agora faça a conta sem ver os relógios.', nota: 'Saída às 22h de São Paulo. Voo de 10 horas. Que horas são em Lisboa na chegada?', aoEntrar: () => { C(true, true); R.passos([]); }, passos: [
        { p: 'Quanto tempo passou? Some o voo, no relógio de São Paulo.', conta: '22 + 10 =', certo: 32, min: 20, max: 40, dica: 'Some 10 a 22.' },
        { p: 'Passou de 24. Que horas são em São Paulo?', conta: '32 − 24 =', certo: 8, ...HORA, dica: 'Tire um dia inteiro: 24 horas.', ok: '8h de terça, em São Paulo.', ao: () => { cena.relogio('São Paulo (−3)').segredo = false; } },
        { p: 'Que horas são em Lisboa?', conta: '8 + 3 =', certo: 11, ...HORA, erros: [{ v: 8, erro: 'esqueceu-fuso', t: 'Essa é a hora de São Paulo. Falta trocar de fuso.' }, { v: 5, erro: 'lado-trocado', t: 'Lisboa fica a leste: some as 3 horas.' }], dica: 'Some as 3 horas do fuso.', ao: tres },
        { p: 'De que dia?', certo: 'ter', opcoes: [['seg', 'Segunda'], ['ter', 'Terça']], erros: [{ v: 'seg', erro: 'esqueceu-meia-noite', t: 'O avião saiu às 22h de segunda e voou 10 horas. A meia-noite ficou no caminho.' }], ok: 'Chegada às 11h de terça, em Lisboa.', ao: () => { cena.relogio('Lisboa (0)').segredo = false; } }] }),
      conta({ acao: true, t: 'Confira na outra ordem: primeiro o fuso, depois o voo.', passos: [
        { p: 'Na saída, são 22h em São Paulo. Em Lisboa são', certo: 1, ...HORA, erros: [{ v: 19, erro: 'lado-trocado', t: 'Lisboa fica a leste: some 3 horas.' }], dica: 'Você já fez essa: 22 + 3 e tire 24.' },
        { p: 'Some as 10 horas de voo', conta: '1 + 10 =', certo: 11, ...HORA, dica: '1 mais 10.', ok: 'Deu 11h outra vez. Use uma ordem para conferir a outra.' }] }),
      conta({ t: 'Na volta, o avião sai de Lisboa às 12h e voa 10 horas. Que horas são em São Paulo na chegada?', aoEntrar: () => { cena.porHora(36); C(true, false); R.passos([]); cena.semRota(); terra.trilho(L, S, 0xffffff); cena.andar('Avião', L, S, 0); }, passos: [
        { p: 'Hora da chegada, em São Paulo', certo: 19, ...HORA, erros: [{ v: 22, erro: 'esqueceu-fuso', t: '22h é a hora de Lisboa. Falta passar para a de São Paulo.' }, { v: 1, erro: 'lado-trocado', t: 'São Paulo fica a oeste: tire as 3 horas.' }, { v: 9, erro: 'esqueceu-voo', t: 'Você trocou de fuso, mas esqueceu as 10 horas de voo.' }], dica: 'Some o voo. Depois, troque de fuso.', ok: '12 + 10 = 22h em Lisboa. 22 − 3 = 19h em São Paulo.', ao: async () => { cena.relogio('São Paulo (−3)').segredo = false; tocar('aviao', 0.3); await cena.passar(46, 5, { durante: (k) => cena.andar('Avião', L, S, k) }); tocar('aviao', 0); } }],
        ajuda: [{ t: 'No globo, São Paulo fica a oeste de Lisboa.' }, { t: 'Na régua, são três faixas para a esquerda.', ao: tres }, { t: '12 + 10 = 22. Agora o fuso.' }] }),
      { t: 'Pelos relógios, a ida parece durar 13 horas e a volta, 7. Por quê?', nota: 'Ida: das 22h às 11h. Volta: das 12h às 19h.', opcoes: [
        { t: 'Na ida o fuso soma 3 horas; na volta, tira 3', certa: true, explica: 'Isso. 10 + 3 = 13 e 10 − 3 = 7. Os dois voos duraram 10 horas.' },
        { t: 'Na ida o avião voa contra o giro da Terra', erro: 'giro-muda-voo', explica: 'Não. Para Lisboa ele vai para leste, o mesmo sentido do giro. A diferença vem dos relógios.' },
        { t: 'Na volta o avião acompanha o Sol e ganha tempo de voo', erro: 'giro-muda-voo', explica: 'Não. O tempo de voo foi o mesmo. Só a hora do lugar mudou.' }] },
      conta({ t: 'Um voo sai de Manaus às 14h e chega a Brasília às 18h. Quanto durou?', nota: 'Manaus usa −4, e Brasília, −3.', aoEntrar: () => { cena.semRota(); terra.grupos.estados.visible = true; cena.porHora(18); cena.cidades([{ nome: 'Manaus (−4)', lat: -3.1, lon: -60, fuso: -4 }, { nome: 'Brasília (−3)', lat: -15.8, lon: -47.9, fuso: -3, segredo: true, desce: true }]); terra.trilho([-3.1, -60], [-15.8, -47.9], 0xffffff); cena.andar('Avião', [-3.1, -60], [-15.8, -47.9], 0.05); R.mundo(-75, -30); R.regua.marcas([-4, -3].map((f) => ({ v: f * 15, cima: textoFuso(f), baixo: f === -4 ? 'Manaus' : 'Brasília', forte: 2 }))); return cena.olhar(-12, -53, 185); }, passos: [
        { p: 'Duração do voo', certo: 3, min: 0, max: 12, passo: 0.5, ...HORAS, erros: [{ v: 4, erro: 'nao-trocou-relogio', t: 'Você comparou dois relógios diferentes. Ponha os dois horários no relógio de Manaus.' }, { v: 5, erro: 'fuso-ao-contrario', t: 'Quando são 18h em Brasília, em Manaus é mais cedo.' }], dica: 'Que horas são em Manaus quando são 18h em Brasília?', ok: '18h em Brasília são 17h em Manaus. De 14h a 17h são 3 horas.', ao: async () => { cena.relogio('Brasília (−3)').segredo = false; await cena.passar(21, 3, { durante: (k) => cena.andar('Avião', [-3.1, -60], [-15.8, -47.9], 0.05 + 0.9 * k) }); } }],
        ajuda: [{ t: 'No globo, Brasília fica a leste de Manaus.' }, { t: 'Na régua, há uma faixa entre elas.', ao: () => R.passos([{ de: -60, ate: -45, cor: AZUL, t: '1 h' }]) }, { t: '18h em Brasília são 18 − 1 em Manaus.' }] }),
      conta({ t: 'Você está num barco. Para você é meio-dia solar, e o relógio com a hora de Greenwich marca 15h. Qual é a sua longitude?', aoEntrar: () => { cena.semRota(); terra.grupos.estados.visible = false; cena.cidades([{ nome: 'Greenwich', lat: 51.5, lon: 0, fuso: 0 }]); cena.porHora(15); cena.meioDia(false); cena.zero(0, 'Greenwich 0°'); R.mundo(-90, 90); return cena.olhar(10, -8); }, passos: [
        { p: 'Longitude do barco', certo: -45, ...LON, erros: [{ v: 45, erro: 'lado-trocado', t: 'Os graus estão certos. Em Greenwich é mais tarde: você está a leste ou a oeste dele?' }, { v: -3, erro: 'horas-sem-graus', t: '3 é a diferença em horas. Cada hora são 15°.' }, { v: -225, erro: 'multiplicou-relogio', t: 'Você multiplicou 15 por 15h. Use só a diferença entre os relógios: 3 horas.' }, { v: 225, erro: 'multiplicou-relogio', t: 'Você multiplicou 15 por 15h. Use só a diferença entre os relógios: 3 horas.' }], dica: 'Quantas horas de diferença? Quantos graus? De que lado?', aoMudar: (v) => { if (Math.abs(v) <= 90) R.passos([{ de: 0, ate: v, cor: AZUL }]); }, ok: '15 − 12 = 3 horas. 3 × 15 = 45°. Em Greenwich é mais tarde, então você está a oeste: 45° O.', ao: () => { cena.meioDia(true); R.passos(trilha(0, -45)); cena.cidades([{ nome: 'Greenwich', lat: 51.5, lon: 0, fuso: 0 }, { nome: 'Seu barco · 45° O', lat: 20, lon: -45 }]); } }],
        ajuda: [{ t: 'No seu barco são 12h. Em Greenwich, 15h.' }, { t: 'São 3 horas de diferença. Na régua, 3 pedaços de 15°.' }, { t: '3 × 15 = 45. Falta o lado: a oeste é mais cedo.' }], feito: 'John Harrison, relojoeiro inglês do século XVIII, fez um relógio que funcionava no balanço do mar. Com ele, os navios passaram a achar a longitude assim.' }),
    ]);
  }

  // ---------- 6: o dia que sumiu ----------
  async function data() {
    passo(6, 'O dia que sumiu', 'Em Samoa, um país de ilhas no Pacífico, a sexta-feira 30 de dezembro de 2011 não existiu. Descubra como.');
    cena.limpar(); const dias = ['segunda', 'terça', 'quarta']; cena.porHora(25); cena.noite(0.42);
    cena.cidades([{ nome: 'Brasília (−3)', lat: -15.8, lon: -47.9, fuso: -3, dias, desce: true }, { nome: 'Tóquio (+9)', lat: 35.7, lon: 139.8, fuso: 9, dias, segredo: true }]);
    R.mundo(-60, 150); R.regua.marcas([...Array(14)].map((_, i) => ({ v: (i - 4) * 15, cima: textoFuso(i - 4), baixo: i === 1 ? 'Brasília' : i === 13 ? 'Tóquio' : '', forte: i === 1 || i === 13 ? 2 : 0 })));
    const A = [6, -168], B = [2, 168]; let lado = null;
    await cena.olhar(4, -20, 0, 1.4);
    await perguntar([
      conta({ t: 'São 22h de segunda em Brasília. Que dia e que hora são em Tóquio?', nota: 'Brasília usa −3, e Tóquio, +9.', passos: [
        { p: 'Quantas horas há de −3 a +9?', conta: '3 + 9 =', certo: 12, min: 0, max: 24, ...HORAS, erros: [{ v: 6, erro: 'longe-greenwich', t: '9 − 3 esquece um pedaço. Vá de −3 até 0 e depois de 0 até +9.' }], dica: 'De −3 até 0, e depois até +9.', ao: () => { R.passos([{ de: -45, ate: 0, cor: AZUL, t: '3 h' }, { de: 0, ate: 135, cor: ROXO, t: '9 h' }]); cena.olhar(22, 110, 0, 3); } },
        { p: 'Hora em Tóquio', conta: '22 + 12 =', certo: 10, ...HORA, dica: '34 passa de 24. Tire um dia: 34 − 24.', ok: '34 − 24 = 10h.' },
        { p: 'De que dia?', certo: 'ter', opcoes: [['dom', 'Domingo'], ['seg', 'Segunda'], ['ter', 'Terça']], erros: [{ v: 'seg', erro: 'esqueceu-meia-noite', t: 'A conta passou de 24h: é o dia seguinte.' }, { v: 'dom', erro: 'lado-trocado', t: 'Tóquio fica a leste: lá o dia novo chega antes.' }], ok: '10h de terça.', ao: () => { cena.relogio('Tóquio (+9)').segredo = false; } }] }),
      { t: 'Siga a meia-noite: gire a Terra até metade dela estar na terça.', nota: 'A linha azul-clara é a meia-noite. O laranja é onde já é terça.', aoEntrar: () => { R.mostrar(false); cena.cidades([]); cena.porHora(12.2); cena.noite(0.8); cena.dia(1); cena.escrito([['Terça', 'dia2', 20, 171], ['Segunda', 'dia1', 20, -165]]); return cena.olhar(12, 172, 0, 1.8); }, aguarda: async () => { cena.girar(true); await cena.ate(() => cena.utc >= 24 && cena.solto()); cena.girar(false); cena.aviso(); await cena.olhar(12, 172, 0, 1.6); },
        feito: 'A meia-noite traz o dia novo para um lugar depois do outro. Mas o laranja para de repente numa linha. Onde esse dia começou?' },
      conta({ acao: true, t: 'Saia de Greenwich pelos dois lados e pare onde os caminhos se encontram.', aoEntrar: () => { cena.noite(0.42); cena.dia(0); cena.escrito([]); cena.zero(0, 'Greenwich 0°'); R.mundo(-180, 180); R.regua.marcas([-12, -9, -6, -3, 0, 3, 6, 9, 12].map((f) => ({ v: f * 15, cima: Math.abs(f * 15) + '°', baixo: f ? '' : '0', forte: f % 12 ? 0 : 2 }))); return cena.olhar(48, 0, 0, 1.6); }, passos: [
        { p: 'Para leste, somando. Em 180° o fuso é', certo: 12, ...FUSO, min: 0, dica: '180 ÷ 15 =', aoMudar: (v) => { leste = v; anda(); }, ao: () => { leste = 12; anda(); R.regua.marcar({ v: 180, cima: '180°', baixo: '+12', forte: 2 }); return cena.olhar(48, 90, 0, 1.4); } },
        { p: 'Para oeste, subtraindo. Em 180° o fuso é', certo: -12, ...FUSO, max: 0, erros: [{ v: 12, erro: 'lado-trocado', t: 'Para oeste as horas diminuem: o sinal é menos.' }], dica: '180 ÷ 15, com o sinal do oeste.', aoMudar: (v) => { oeste = v; anda(); }, ao: () => { oeste = -12; anda(); R.regua.marcar({ v: -180, cima: '180°', baixo: '−12', forte: 2 }); return cena.olhar(30, 180, 0, 1.8); } },
        { p: 'De −12 a +12, quantas horas há?', certo: 24, min: 0, max: 30, ...HORAS, erros: [{ v: 0, erro: 'mesma-hora-mesmo-dia', t: 'O relógio marca a mesma hora, mas um lado somou 12 e o outro tirou 12.' }, { v: 12, erro: 'longe-greenwich', t: 'De −12 até 0 são 12. Falta ir de 0 até +12.' }], dica: 'De −12 até 0, e depois até +12.', ok: 'Um dia inteiro. O relógio marca a mesma hora dos dois lados, em dias diferentes.' }] }),
      conta({ acao: true, t: 'Atravesse a linha e acerte o calendário.', nota: 'No avião são 10h de segunda. Você vai para oeste.', aoEntrar: () => { terra.caminhos([]); cena.zero(null); terra.linhaDaData(1); R.mostrar(false); cena.porHora(22); terra.trilho(A, B, 0xffffff); cena.andar('Avião', A, B, 0.02); cena.escrito([['Linha da data', 'dado', 28, 180], ['← Oeste', 'lugar', -12, 160], ['Leste →', 'lugar', -12, -160]]); return cena.olhar(6, 180, 250, 1.4); }, passos: [
        { p: 'De leste para oeste', botao: 'Atravessar', pronto: 'Você cruzou a linha.', ao: () => cena.animar(4, (k) => cena.andar('Avião', A, B, 0.02 + 0.96 * k)) },
        { p: 'O calendário agora marca', certo: 'ter', opcoes: [['dom', 'Domingo'], ['seg', 'Segunda'], ['ter', 'Terça']], erros: [{ v: 'dom', erro: 'data-trocada', t: 'Do lado oeste da linha ficam os fusos +12, que somaram horas. Lá o dia está adiantado.' }, { v: 'seg', erro: 'so-a-hora', t: 'Entre os dois lados há 24 horas. O dia precisa mudar.' }], ok: 'Terça. Para oeste, o calendário avança um dia.' },
        { p: 'Agora volte para leste', botao: 'Voltar', pronto: 'Você cruzou de novo.', ao: () => cena.animar(4, (k) => cena.andar('Avião', B, A, 0.02 + 0.96 * k)) },
        { p: 'Era terça. O calendário marca', certo: 'seg', opcoes: [['seg', 'Segunda'], ['ter', 'Terça'], ['qua', 'Quarta']], erros: [{ v: 'qua', erro: 'data-trocada', t: 'Desse lado ficam os fusos −11 e −12, que tiraram horas. O dia está atrasado.' }, { v: 'ter', erro: 'so-a-hora', t: 'Entre os dois lados há 24 horas. O dia precisa mudar.' }], ok: 'Segunda. Para leste, volta um dia.' }], feito: 'Essa é a linha internacional da data.' }),
      { t: 'Para leste o relógio se adianta. Por que, ao cruzar a linha para leste, o calendário volta um dia?', opcoes: [
        { t: 'Para descontar as 24 horas somadas numa volta completa', certa: true, explica: 'Isso. Sem a linha, quem desse a volta chegaria com um dia a mais.' },
        { t: 'Porque o Sol passa a nascer mais tarde nos lugares a leste', erro: 'leste-mais-cedo', explica: 'Não. A leste ele nasce sempre antes. O dia volta por acordo, para fechar a conta da volta.' },
        { t: 'Porque a meia-noite sempre acontece em cima da linha', erro: 'meia-noite-na-linha', explica: 'Não. A meia-noite passa pela Terra toda. A linha fica parada.' }] },
      conta({ acao: true, t: 'Passe Samoa para o outro lado da linha.', nota: 'Samoa fazia mais negócios com a Austrália e a Nova Zelândia. Mas lá já era sábado quando em Samoa ainda era sexta.', aoEntrar: () => { cena.semRota(); terra.linhaDaData(0); terra.declinacao(-23.2); terra.grupos.Samoa.visible = true; cena.escrito([['Nova Zelândia', 'lugar', -40, 174], ['Austrália', 'lugar', -25, 146], ['Linha da data', 'dado', 14, 180]]); cena.cidades([{ nome: 'Samoa', lat: -13.8, lon: -172.1, fuso: -11, semHora: true, r: 1 }]); return cena.olhar(-18, -178, 235, 1.6); }, passos: [
        { p: 'Era quinta, 29 de dezembro de 2011.', botao: 'Mudar a linha', pronto: 'Samoa trocou o fuso −11 pelo +13.', ao: async () => { let antes = 0; await cena.animar(3, (k) => { if (k - antes > 0.04 || k === 1) { antes = k; terra.linhaDaData(k); } }); cena.relogio('Samoa').fuso = 13; } },
        { p: 'De −11 a +13, quantas horas são?', conta: '11 + 13 =', certo: 24, min: 0, max: 30, ...HORAS, erros: [{ v: 2, erro: 'longe-greenwich', t: 'De −11 até 0 são 11 horas. Depois, mais 13.' }], dica: 'De −11 até 0, e depois até +13.', ok: '24 horas: um dia inteiro.' },
        { p: 'Depois da quinta, 29, o calendário foi para', certo: 'sab', opcoes: [['sex', 'Sexta, 30'], ['sab', 'Sábado, 31'], ['qua', 'Quarta, 28']], erros: [{ v: 'sex', erro: 'so-a-hora', t: 'Sexta seria o normal. Mas Samoa pulou 24 horas à meia-noite.' }, { v: 'qua', erro: 'data-trocada', t: 'Samoa foi para o lado adiantado da linha: o calendário avança.' }], ok: 'Sábado, 31. A sexta-feira 30 não existiu lá.' }] }),
      { t: 'Por que a linha da data faz curvas?', aoEntrar: () => cena.olhar(4, 180, 0, 1.4), opcoes: [
        { t: 'Para um país não ficar com dois dias ao mesmo tempo', certa: true, explica: 'Isso. É o motivo do limite no Rio Grande do Sul.' },
        { t: 'Porque o meridiano de 180° muda de lugar conforme a estação', erro: 'meridiano-anda', explica: 'Não. O meridiano é fixo. Quem se desvia é a linha.' },
        { t: 'Porque ela marca onde o Sol nasce primeiro', erro: 'sol-na-linha', explica: 'Não. O nascer do Sol passa por todos os lugares. A linha é um acordo.' }] },
    ]);
  }
  let leste = 0, oeste = 0; const anda = () => { const l = [{ de: 0, ate: leste * 15, cor: AZUL }, { de: 0, ate: oeste * 15, cor: ROXO }]; R.passos(l.filter((c) => c.ate)); noGlobo(l); };

  const lista = [meioDia, aRegua, faixa, curva, voo, data];
  if (de === 1 && guarda?.ler()) {
    passo(1, 'Que horas são lá?', 'Você já terminou a parte 1 neste aparelho.');
    await perguntar([{ t: 'Por onde começar?', livre: true, fixa: true, segue: 'Começar ›', opcoes: [{ t: 'Parte 2: a hora dos mapas e das viagens', ao: () => { de = 4; } }, { t: 'Parte 1, outra vez', ao: () => { de = 1; } }] }]);
  }
  for (const f of lista.slice(de - 1)) await f();
  $('barra').style.width = '100%'; $('passo-t').textContent = 'Você terminou'; $('passo-i').innerHTML = ''; $('opcoes').innerHTML = '';
  $('frase').innerHTML = marcar('A Terra gira 15° por hora: a leste é mais tarde, a oeste é mais cedo, e cada governo decide os limites do seu fuso.');
  avisar('fim', { certas, total, erros });
}

// ---------- treino: contas com números novos; fica fora da nota ----------
export async function treino({ tocar, avisar, cena }) {
  const $ = (id) => document.getElementById(id); let tipo = '';
  const nota = (certa, { primeira, erro }) => { if (primeira || erro) avisar('treino', { tipo, certa, ...(erro ? { erro } : {}) }); };
  const conta = contas({ som: tocar, aoResponder: nota }), perguntar = carrossel($('opcoes'), { som: tocar });
  cena.limpar(); cena.regua.mostrar(false); cena.faixas(0.6, true, 0); cena.olhar(8, -40, 0, 1.6);
  for (;;) {
    $('cab-etapa').textContent = 'Treino para a prova'; $('passo-t').textContent = 'Treino para a prova'; $('passo-i').textContent = 'Escolha um tipo de conta. Os números mudam a cada vez. O treino é opcional e não entra na nota.';
    tipo = await new Promise((f) => { const g = document.createElement('div'); g.className = 'tipos'; for (const [k, t] of Object.entries(TIPOS)) { const b = document.createElement('button'); b.type = 'button'; b.className = 'bt'; b.textContent = t; b.onclick = () => f(k); g.appendChild(b); } $('opcoes').replaceChildren(g); });
    $('frase').textContent = ''; $('passo-t').textContent = TIPOS[tipo]; $('passo-i').textContent = '';
    for (let outra = true; outra;) {
      const q = sortear(tipo), forma = q.lon ? { ...LON, passo: 15 } : tipo === 'duracao' ? { min: 0, max: 24, passo: 0.5, ...HORAS } : HORA;
      await perguntar([conta({ t: q.t, passos: [{ p: 'Sua resposta', certo: q.certo, ...forma, erros: q.erros, dica: 'Refaça as perguntas: quantos graus ou faixas? Quantas horas? Mais tarde ou mais cedo?', erro: 'treino-outro', ok: q.passos.join(' ') }], ajuda: q.passos.map((t) => ({ t })), segue: 'Continuar ›' })]);
      outra = false;
      await perguntar([{ t: 'E agora?', livre: true, fixa: true, segue: 'Ir ›', opcoes: [{ t: 'Outra conta deste tipo', ao: () => { outra = true; } }, { t: 'Escolher outro tipo', ao: () => { outra = false; } }] }]);
    }
  }
}
