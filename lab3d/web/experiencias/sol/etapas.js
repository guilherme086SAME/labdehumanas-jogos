// O Sol no céu: as perguntas, em carrossel, do 6º ano (4 etapas) e do EM (5 etapas). A cena vem de sol.js.
// Conteúdo e erros típicos: notas/design/3d-sol-no-ceu.md, seções 1 e 2. Frases curtas, uma ideia por cartão.
import { carrossel } from '../../componentes/carrossel.js';
import { termos } from '../../componentes/termos.js';

export function etapas({ EM, tocar, avisar, vista, hora, mes, manaus, hu, trilhas, livre }) {
  const $ = (id) => document.getElementById(id);
  const TOTAL = EM ? 5 : 4;
  let certas = 0, total = 0;
  const erros = [];
  const marcar = termos({
    nascente: { nome: 'Nascente', cor: '#ffb45c', formas: ['nascente'], texto: 'O lado do horizonte onde o Sol nasce. É o lado leste.' },
    poente: { nome: 'Poente', cor: '#ff8f7a', formas: ['poente'], texto: 'O lado do horizonte onde o Sol se põe. É o lado oeste.' },
    ...(EM ? {
      solsticio: { nome: 'Solstício', cor: '#9fd3ff', formas: ['solstício'], texto: 'Dia em que o Sol nasce mais longe do ponto leste. Acontece em junho e em dezembro. No hemisfério sul, o de junho tem o dia mais curto do ano, e o de dezembro, o mais longo.' },
      equinocio: { nome: 'Equinócio', cor: '#ffe066', formas: ['equinócio'], texto: 'Dia em que o Sol nasce exatamente no leste, e o dia e a noite duram cerca de 12 horas. Acontece em março e em setembro.' },
      pino: { nome: 'Sol a pino', cor: '#7ee2a0', formas: ['a pino'], texto: 'O Sol bem em cima da cabeça. Um poste em pé fica sem sombra. Só acontece entre os trópicos.' },
      tropico: { nome: 'Trópico de Capricórnio', cor: '#f7a8d8', formas: ['Trópico de Capricórnio', 'Trópico'], texto: 'Linha a 23° de latitude sul. No solstício de dezembro, o Sol fica a pino nela. Passa pela cidade de São Paulo.' },
    } : {}),
  });
  const perguntar = carrossel($('opcoes'), {
    marcar, som: tocar,
    aoResponder: (certa, { primeira, erro }) => {
      if (primeira) total++;
      if (certa && primeira) { certas++; avisar('acerto'); }
      if (!certa && erro && !erros.includes(erro)) erros.push(erro);
    },
  });
  function passo(n, titulo, texto) {
    $('passo-n').textContent = `${n} de ${TOTAL}`;
    $('barra').style.width = ((n - 1) / TOTAL * 100) + '%';
    $('passo-t').textContent = titulo; $('passo-i').innerHTML = marcar(texto); $('frase').textContent = ''; $('opcoes').innerHTML = '';
  }
  const verNascer = { espera: 'Olhe o nascer do Sol…', ao: async () => { await vista('orla'); await hora(6.5); } };
  const verPor = { espera: 'Olhe o pôr do sol…', ao: async () => { await vista('orla'); await hora(17.8); } };

  // ---------- 1: o dia ----------
  async function dia() {
    passo(1, 'O Sol passa pelo céu', 'Você está na orla do Guaíba, perto da Usina do Gasômetro.');
    await perguntar([
      { t: 'Veja o caminho do Sol.', nota: 'Toque em "Ver o dia passar" ou arraste o Sol, do nascer ao pôr.', segue: 'Já vi ›' },
      { t: 'De que lado o Sol nasce?', opcoes: [
        { t: 'Do lado do Centro', certa: true, ...verNascer, explica: 'Isso. O Centro fica a leste. O lado onde o Sol nasce se chama nascente.' },
        { t: 'Do lado do Guaíba', erro: 'nasce-no-poente', ...verNascer, explica: 'Não. O Sol nasceu atrás dos prédios. No Guaíba ele se põe.' },
        { t: 'Atrás da Usina', erro: 'nasce-no-norte', ...verNascer, explica: 'Não. O Sol passa por cima da Usina no fim da manhã. Ele nasceu atrás dos prédios.' }] },
      { t: 'De que lado ele se põe?', opcoes: [
        { t: 'Do lado do Guaíba', certa: true, ...verPor, explica: 'Isso. O Guaíba fica a oeste. O lado onde o Sol se põe se chama poente.' },
        { t: 'Do lado do Centro', erro: 'poe-no-nascente', ...verPor, explica: 'Não. No Centro ele nasceu. Agora ele desceu do outro lado.' },
        { t: 'Não se põe: só apaga', erro: 'apaga', ...verPor, explica: 'Não. Ele desce até sumir atrás do horizonte.' }] },
      { t: EM ? 'Por que o Sol parece ir de leste para oeste?' : 'O Sol gira em volta da Terra?', nota: 'A vista de cima mostra o caminho que nós vemos daqui da Terra.',
        aoEntrar: async () => { await vista('cima'); await hora(7, 0); hora(17, 7); },
        opcoes: EM ? [
          { t: 'A Terra gira de oeste para leste', certa: true, explica: 'Isso. É a rotação da Terra. O movimento do Sol no céu é aparente.' },
          { t: 'O Sol dá uma volta na Terra por dia', erro: 'geocentrismo', explica: 'Não. Quem gira é a Terra. O Sol só parece andar.' },
          { t: 'A Terra dá uma volta no Sol por dia', erro: 'rotacao-translacao', explica: 'Não. Essa volta é a translação e leva um ano.' }] : [
          { t: 'Não. A Terra gira, e o Sol parece andar', certa: true, explica: 'Isso. A Terra gira em torno do próprio eixo e completa uma volta por dia.' },
          { t: 'Sim. Ele dá uma volta por dia', erro: 'geocentrismo', explica: 'Não. Parece que sim, porque nós giramos junto com a Terra.' }] },
    ]);
  }

  // ---------- 2: o meio-dia e a sombra ----------
  async function meioDia() {
    passo(2, 'Meio-dia', EM ? 'Hora solar: meio-dia é quando o Sol está mais alto. No relógio de Porto Alegre, isso ocorre entre 12h10 e 12h40.'
      : 'Meio-dia é a hora em que o Sol está mais alto.');
    const verNorte = { espera: 'Olhe o ponto no chão, embaixo do Sol…', ao: async () => { await vista('cima'); await hora(12); } };
    const sombra = { espera: 'Olhe a sombra…', ao: async () => { await vista('chamine'); await hora(12); } };
    await perguntar([
      { t: 'Ao meio-dia, de que lado está o Sol?', nota: 'Dica: toque em "Ver de cima". O ponto laranja no chão fica embaixo do Sol e deixa uma linha vermelha por onde passa.',
        aoEntrar: async () => { await vista('orla'); hora(12); }, opcoes: [
          { t: 'Do lado norte', certa: true, ...verNorte, explica: 'Isso. Em Porto Alegre, ao meio-dia, o Sol fica do lado norte.' },
          { t: 'Do lado sul', erro: 'meiodia-sul', ...verNorte, explica: 'Não. O ponto embaixo do Sol está do lado da letra N.' },
          { t: 'Bem em cima da cabeça', erro: 'a-pino', ...verNorte, explica: 'Não. A linha vermelha no chão não passa por você: ela fica do lado norte. Em Porto Alegre, o Sol nunca chega bem em cima da cabeça.' }] },
      { t: 'Para onde aponta a sombra da chaminé?', nota: 'É meio-dia. O Sol está do lado norte.', aoEntrar: sombra.ao, opcoes: [
        { t: 'Para o sul', certa: true, ...sombra, explica: 'Isso. A sombra fica do lado oposto ao Sol.' },
        { t: 'Para o norte', erro: 'sombra-para-o-sol', ...sombra, explica: 'Não. O norte é o lado do Sol. A sombra fica do lado oposto.' },
        { t: 'Para o oeste', erro: 'sombra-oeste', ...sombra, explica: 'Não. Ela aponta para o oeste de manhã, quando o Sol está a leste.' }] },
      { t: 'Quando a sombra é mais curta?', nota: 'Mude a hora e olhe a sombra da chaminé.', opcoes: [
        { t: 'Ao meio-dia', certa: true, ...sombra, explica: 'Isso. Sol mais alto, sombra mais curta.' },
        { t: 'De manhã cedo', erro: 'sombra-curta', espera: 'Olhe a sombra…', ao: () => hora(7.6), explica: 'Não. Com o Sol baixo, a sombra fica comprida.' },
        { t: 'No fim da tarde', erro: 'sombra-curta', espera: 'Olhe a sombra…', ao: () => hora(16.4), explica: 'Não. Com o Sol baixo, a sombra fica comprida.' }] },
      ...(EM ? [{ t: 'Qual é a altura do Sol nesse meio-dia?', nota: 'É o equinócio de março: o Sol fica a pino no Equador. Regra: altura = 90° − latitude. Porto Alegre está a 30° de latitude sul.',
        fixa: true, aoEntrar: sombra.ao, opcoes: [
          { t: '30°', erro: 'altura-latitude', explica: 'Não. 30° é a latitude. Falta fazer 90° − 30°.' },
          { t: '60°', certa: true, explica: 'Isso. 90° − 30° = 60°.' },
          { t: '90°', erro: 'a-pino', explica: 'Não. 90° é o Sol a pino. Nesse dia, isso só acontece no Equador.' }] }] : []),
    ]);
  }

  // ---------- 3: os braços ----------
  async function bracos() {
    passo(3, 'Ache o norte com os braços', 'O Hu quer achar o norte. Ele só sabe onde o Sol nasce e onde se põe.');
    const olha = (az) => ({ espera: 'Olhe o Hu…', ao: async () => { await vista('hu'); await hu.virar(az); } });
    await perguntar([
      { t: 'Para onde ele aponta o braço direito?', aoEntrar: async () => { hu.letras(false); await vista('hu'); hora(8); }, opcoes: [
        { t: 'Para onde o Sol nasce', certa: true, ...olha(0), explica: 'Isso. Braço direito no nascente, o leste.' },
        { t: 'Para onde o Sol se põe', erro: 'braco-trocado', ...olha(180), explica: 'Não. Assim ele fica de costas para o norte.' },
        { t: 'Para a Usina', erro: 'braco-usina', ...olha(297), explica: 'Não. O braço direito tem que apontar para o leste. A Usina não está no leste.' }] },
      { t: 'Braço direito no leste. O que fica à frente do Hu?', aoEntrar: () => hu.virar(0), opcoes: [
        { t: 'O norte', certa: true, ao: async () => { hu.letras(true); }, explica: 'Isso. Norte à frente e sul atrás.' },
        { t: 'O sul', erro: 'frente-sul', explica: 'Não. O sul fica atrás dele.' },
        { t: 'O oeste', erro: 'frente-oeste', explica: 'Não. O oeste é onde o Sol se põe: do lado do braço esquerdo.' }] },
      { t: EM ? 'Uma pessoa vê o Sol se pôr à sua esquerda. Para onde ela olha?' : 'O que o braço esquerdo aponta?', opcoes: EM ? [
        { t: 'Para o norte', certa: true, explica: 'Isso. Oeste à esquerda, norte à frente.' },
        { t: 'Para o sul', erro: 'esquerda-sul', explica: 'Não. Olhando para o sul, o oeste fica à direita.' },
        { t: 'Para o oeste', erro: 'esquerda-oeste', explica: 'Não. Olhando para o oeste, o Sol estaria à frente.' }] : [
        { t: 'O oeste', certa: true, explica: 'Isso. O oeste é o poente, onde o Sol se põe.' },
        { t: 'O leste', erro: 'esquerda-leste', explica: 'Não. O leste está no braço direito.' },
        { t: 'O sul', erro: 'esquerda-sul', explica: 'Não. O sul fica atrás dele.' }] },
    ]);
  }

  // ---------- 4: o ano ----------
  async function ano() {
    passo(4, 'O ano todo', EM ? 'Março tem equinócio. Junho e dezembro têm solstício.' : 'Você viu um dia de março. Agora veja outros meses.');
    const ver = (m) => ({ espera: 'Olhe o nascer nesse mês…', ao: async () => { await vista('cima'); await hora(6, 0); mes(m); await hora({ junho: 9, dezembro: 8 }[m], 3); } });
    await perguntar([
      { t: EM ? 'No solstício de junho, onde o Sol nasce?' : 'Em junho, onde o Sol nasce?', nota: 'A linha amarela é o caminho de março. Nela, o Sol nasce bem no leste.',
        aoEntrar: async () => { mes('marco'); await vista('cima'); hora(6.3, 0); }, opcoes: [
          { t: 'Entre o leste e o norte', certa: true, ...ver('junho'), explica: 'Isso. A linha azul é junho: o Sol nasce mais para o norte.' },
          { t: 'Bem no leste, como em março', erro: 'mesmo-ponto', ...ver('junho'), explica: 'Não. A linha azul é junho. O ponto do nascer mudou.' },
          { t: 'Entre o leste e o sul', erro: 'estacao-invertida', ...ver('junho'), explica: 'Não. Olhe a linha azul: ela começa do outro lado, mais perto do norte.' }] },
      { t: EM ? 'E no solstício de dezembro?' : 'E em dezembro?', opcoes: [
        { t: 'Entre o leste e o sul', certa: true, ...ver('dezembro'), explica: 'Isso. A linha roxa é dezembro: o Sol nasce mais para o sul.' },
        { t: 'Bem no leste, como em março', erro: 'mesmo-ponto', ...ver('dezembro'), explica: 'Não. A linha roxa é dezembro. O ponto do nascer mudou de novo.' },
        { t: 'Entre o leste e o norte', erro: 'estacao-invertida', ...ver('dezembro'), explica: 'Não. Esse é o nascer de junho, a linha azul.' }] },
      { t: 'Em que mês o dia é mais longo?', nota: 'Compare as três linhas. Linha mais comprida, mais horas de Sol.', opcoes: [
        { t: 'Dezembro', certa: true, explica: 'Isso. São cerca de 14 horas de Sol. É verão.' },
        { t: 'Março', erro: 'dia-longo', explica: 'Não. Em março são cerca de 12 horas de Sol.' },
        { t: 'Junho', erro: 'dia-longo', explica: 'Não. Junho tem a linha mais curta: cerca de 10 horas de Sol. É inverno.' }] },
      ...(EM ? [{ t: 'Por que o caminho do Sol muda durante o ano?', opcoes: [
        { t: 'O eixo da Terra é inclinado', certa: true, explica: 'Isso. Com o eixo inclinado, a volta em torno do Sol muda a posição dele no nosso céu.' },
        { t: 'A Terra fica mais perto do Sol no verão', erro: 'distancia-estacoes', explica: 'Não. A distância muda pouco. E, quando é verão aqui, é inverno no hemisfério norte.' },
        { t: 'A Terra gira mais devagar no inverno', erro: 'rotacao-lenta', explica: 'Não. A rotação dura o mesmo tempo o ano todo.' }] }] : []),
      { t: 'O que não muda o ano todo?', segue: EM ? 'Continuar ›' : 'Terminar ›', opcoes: [
        { t: 'O Sol nasce do lado leste', certa: true, explica: 'Isso. O lado é sempre o mesmo. O ponto exato muda.' },
        { t: 'O ponto exato onde ele nasce', erro: 'mesmo-ponto', explica: 'Não. São três linhas, com três pontos de nascer.' },
        { t: 'O tamanho do dia', erro: 'dia-igual', explica: 'Não. O dia é mais longo em dezembro e mais curto em junho.' }] },
    ]);
  }

  // ---------- 5 (EM): Porto Alegre e Manaus ----------
  async function duasCidades() {
    passo(5, 'Porto Alegre e Manaus', 'Compare as duas cidades no solstício de dezembro.');
    const verManaus = { espera: 'Olhe o caminho do Sol em Manaus…', ao: async () => { await vista('cima'); await hora(8, 0); manaus(true); await hora(12, 3); } };
    await perguntar([
      { t: 'Qual cidade fica ao norte do Trópico?', nota: 'Nesse dia, o Sol fica a pino no Trópico de Capricórnio, a 23° sul. Manaus: 3° sul. Porto Alegre: 30° sul.',
        aoEntrar: async () => { mes('dezembro'); trilhas(['dezembro']); await vista('cima'); hora(12); }, opcoes: [
          { t: 'Manaus', certa: true, explica: 'Isso. 3° sul está mais perto do Equador do que 23° sul.' },
          { t: 'Porto Alegre', erro: 'latitude', explica: 'Não. 30° sul está mais longe do Equador: fica ao sul do Trópico.' },
          { t: 'As duas', erro: 'latitude', explica: 'Não. 30° sul é maior que 23° sul: Porto Alegre fica ao sul do Trópico.' }] },
      { t: 'Em Manaus, ao meio-dia, de que lado está o Sol?', nota: 'O Sol está a pino no Trópico. Manaus fica ao norte dele.', opcoes: [
        { t: 'Do lado sul', certa: true, ...verManaus, explica: 'Isso. O ponto embaixo do Sol está do lado da letra S. A linha verde é o caminho dele em Manaus.' },
        { t: 'Do lado norte', erro: 'sempre-norte', ...verManaus, explica: 'Não. Isso vale para Porto Alegre. Em Manaus, o ponto embaixo do Sol está do lado da letra S.' },
        { t: 'Bem em cima da cabeça', erro: 'a-pino', ...verManaus, explica: 'Não. Nesse dia, o Sol só fica a pino no Trópico. Em Manaus, o ponto embaixo dele está do lado da letra S.' }] },
      { t: 'E a sombra de um poste em Manaus?', opcoes: [
        { t: 'Aponta para o norte', certa: true, explica: 'Isso. Sol ao sul, sombra para o norte.' },
        { t: 'Aponta para o sul', erro: 'sombra-sempre-sul', explica: 'Não. O sul é o lado do Sol nesse dia. A sombra fica do lado oposto.' },
        { t: 'Não existe', erro: 'a-pino', explica: 'Não. Só não há sombra com o Sol a pino.' }] },
      { t: 'Qual é a altura do Sol em Manaus nesse meio-dia?', nota: 'Regra: 90° menos a distância até o Trópico. De 3° a 23° são 20°.', fixa: true, segue: 'Terminar ›', opcoes: [
        { t: '20°', erro: 'altura-distancia', explica: 'Não. 20° é a distância até o Trópico. Falta fazer 90° − 20°.' },
        { t: '70°', certa: true, explica: 'Isso. 90° − 20° = 70°.' },
        { t: '87°', erro: 'altura-latitude', explica: 'Não. Você tirou a latitude, 3°. Nesse dia, a conta usa a distância até o Trópico.' }] },
    ]);
    manaus(false); trilhas(['marco', 'junho', 'dezembro']);
  }

  return (async () => {
    await dia(); await meioDia(); await bracos(); await ano(); if (EM) await duasCidades();
    passo(TOTAL, 'Você terminou', 'Agora explore: mude o mês, a hora e a vista.');
    $('barra').style.width = '100%';
    $('frase').innerHTML = marcar('O Sol nasce do lado leste, mas não sempre no mesmo ponto.');
    livre();
    avisar('fim', { certas, total, erros });
  })();
}
