// O Sol no céu: as perguntas, em carrossel, do 6º ano (4 etapas) e do EM (5 etapas). A cena vem de sol.js.
// Conteúdo e erros típicos: notas/design/3d-sol-no-ceu.md, seções 1 e 2. Frases curtas, uma ideia por cartão.
// Regra: antes de cada pergunta, a cena já mostra (ou o aluno já fez aparecer) o que é preciso para responder sem chutar.
import { carrossel } from '../../componentes/carrossel.js';
import { termos } from '../../componentes/termos.js';

export function etapas({ EM, tocar, avisar, vista, hora, mes, manaus, hu, trilhas, meses, ate, ve, livre }) {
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
    $('passo-t').textContent = titulo; $('passo-i').innerHTML = marcar(texto); $('frase').textContent = ''; $('opcoes').innerHTML = ''; meses(false);
  }
  const verNascer = { espera: 'Olhe o nascer do Sol…', ao: async () => { await vista('orla'); await hora(6.5); } };
  const verPor = { espera: 'Olhe o pôr do sol…', ao: async () => { await vista('orla'); await hora(17.8); } };

  // ---------- 1: o dia ----------
  async function dia() {
    passo(1, 'O Sol passa pelo céu', 'Você está na orla do Guaíba, perto da Usina do Gasômetro.');
    await perguntar([
      { t: 'Veja o dia inteiro.', nota: 'Toque em "Ver o dia passar" ou arraste o Sol, do nascer ao pôr.', aguarda: () => ate(() => ve.ateHora() > 17.6), feito: 'Pronto. Você viu o Sol nascer e se pôr.' },
      { t: 'De que lado o Sol nasce?', opcoes: [
        { t: 'Do lado do Centro', certa: true, ...verNascer, explica: 'Isso. O Centro fica a leste. O lado onde o Sol nasce se chama nascente.' },
        { t: 'Do lado do Guaíba', erro: 'nasce-no-poente', ...verNascer, explica: 'Não. O Sol nasceu atrás dos prédios. No Guaíba ele se põe.' },
        { t: 'Atrás da Usina', erro: 'nasce-no-norte', ...verNascer, explica: 'Não. O Sol passa por cima da Usina no fim da manhã. Ele nasceu atrás dos prédios.' }] },
      { t: 'De que lado ele se põe?', opcoes: [
        { t: 'Do lado do Guaíba', certa: true, ...verPor, explica: 'Isso. O Guaíba fica a oeste. O lado onde o Sol se põe se chama poente.' },
        { t: 'Do lado do Centro', erro: 'poe-no-nascente', ...verPor, explica: 'Não. No Centro ele nasceu. Agora ele desceu do outro lado.' },
        { t: 'Atrás da Usina', erro: 'poe-no-norte', ...verPor, explica: 'Não. A Usina fica ao norte. O Sol desceu sobre a água.' }] },
      { t: EM ? 'Por que o Sol parece ir de leste para oeste?' : 'O Sol gira em volta da Terra?', nota: 'Esta é a Terra vista do espaço. Siga o ponto branco, que é Porto Alegre.',
        aoEntrar: () => vista('terra'),
        opcoes: EM ? [
          { t: 'A Terra gira de oeste para leste', certa: true, explica: 'Isso. É a rotação da Terra. O movimento do Sol no céu é aparente.' },
          { t: 'O Sol dá uma volta na Terra por dia', erro: 'geocentrismo', explica: 'Não. Quem gira é a Terra. O Sol só parece andar.' },
          { t: 'A Terra dá uma volta no Sol por dia', erro: 'rotacao-translacao', explica: 'Não. Essa volta é a translação e leva um ano.' }] : [
          { t: 'Não. A Terra gira, e o Sol parece andar', certa: true, explica: 'Isso. A Terra gira em torno do próprio eixo e completa uma volta por dia.' },
          { t: 'Sim. Ele dá uma volta por dia', erro: 'geocentrismo', explica: 'Não. Parece que sim, porque nós giramos junto com a Terra.' },
          { t: 'Não. A Terra dá uma volta no Sol por dia', erro: 'rotacao-translacao', explica: 'Não. Essa volta leva um ano.' }] },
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
        { t: 'Às três da tarde, a hora mais quente', erro: 'sombra-calor', espera: 'Olhe a sombra…', ao: () => hora(15), explica: 'Não. Às três, o Sol já está mais baixo do que ao meio-dia.' }] },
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
    const olha = (az) => ({ espera: 'Olhe para onde o Hu ficou virado…', ao: async () => { await vista('hu'); hu.letras(true); await hu.virar(az); } });
    await perguntar([
      { t: 'Ache o Sol.', nota: 'Arraste a cena para olhar em volta do Hu. O Sol acabou de nascer.', aoEntrar: async () => { hu.letras(true); await vista('hu'); hora(7, 0); },
        aguarda: () => ate(ve.sol), feito: 'Achou. O Sol está do lado da letra L, o leste.' },
      { t: 'O Hu quer ficar de frente para o norte. Para onde ele aponta o braço direito?', nota: 'Olhe as letras no chão. Marque uma opção, e o Hu faz o movimento.', opcoes: [
        { t: 'Para onde o Sol nasce', certa: true, ...olha(0), explica: 'Isso. Braço direito no nascente, o leste, e ele fica de frente para a letra N.' },
        { t: 'Para onde o Sol se põe', erro: 'braco-trocado', ...olha(180), explica: 'Não. Assim ele fica de frente para a letra S, o sul.' },
        { t: 'Para a Usina', erro: 'braco-usina', ...olha(297), explica: 'Não. Assim ele não fica de frente para a letra N. Olhe para onde ele virou.' }] },
      { t: 'Agora sem as letras. Braço direito no leste: o que fica atrás do Hu?', aoEntrar: async () => { await hu.virar(0); hu.letras(false); }, opcoes: [
        { t: 'O sul', certa: true, ao: async () => { hu.letras(true); }, explica: 'Isso. Norte à frente e sul atrás.' },
        { t: 'O norte', erro: 'frente-sul', explica: 'Não. O norte fica à frente dele.' },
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
    const visto = { junho: false, dezembro: false };
    // o aluno troca o mês e arrasta o Sol: só depois vem a pergunta
    const explorar = (m, nome, cor) => ({ t: `Vá para ${nome}.`, nota: `Toque no botão ${nome[0].toUpperCase() + nome.slice(1)}. Depois arraste o Sol, ou toque em "Ver o dia passar", e olhe de onde ele sai.`,
      aoEntrar: async () => { meses(true); await vista('cima'); },
      aguarda: () => ate(() => ve.mes() === m && ve.ateHora() > 10), feito: `Pronto. A linha ${cor} é o caminho de ${nome}. A amarela é a de março.` });
    await perguntar([
      { t: 'Em março, o Sol nasce bem no leste.', nota: 'Veja: a linha amarela começa na letra L.', aoEntrar: async () => { mes('marco'); await vista('cima'); hora(6.3, 0); } },
      explorar('junho', 'junho', 'azul'),
      { t: EM ? 'No solstício de junho, onde o Sol nasce?' : 'Em junho, onde o Sol nasce?', nota: 'Olhe onde a linha azul começa.', opcoes: [
        { t: 'Entre o leste e o norte', certa: true, explica: 'Isso. Em junho o Sol nasce mais para o norte.' },
        { t: 'Bem no leste, como em março', erro: 'mesmo-ponto', explica: 'Não. A linha amarela começa na letra L. A azul começa em outro ponto.' },
        { t: 'Entre o leste e o sul', erro: 'estacao-invertida', explica: 'Não. Olhe as letras: a linha azul começa entre o L e o N.' }] },
      explorar('dezembro', 'dezembro', 'roxa'),
      { t: EM ? 'No solstício de dezembro, onde o Sol nasce?' : 'Em dezembro, onde o Sol nasce?', nota: 'Olhe onde a linha roxa começa.', opcoes: [
        { t: 'Entre o leste e o sul', certa: true, explica: 'Isso. Em dezembro o Sol nasce mais para o sul.' },
        { t: 'Bem no leste, como em março', erro: 'mesmo-ponto', explica: 'Não. A linha amarela começa na letra L. A roxa começa em outro ponto.' },
        { t: 'Entre o leste e o norte', erro: 'estacao-invertida', explica: 'Não. Essa é a linha azul, de junho. A roxa começa entre o L e o S.' }] },
      { t: 'Por que o ponto do nascer muda?', nota: 'Agora você vê a Terra e o Sol do espaço. Toque em Junho e em Dezembro. Olhe a linha vermelha, que é o eixo da Terra.',
        aoEntrar: async () => { mes('marco'); await vista('terra'); }, aguarda: () => ate(() => { if (ve.mes() in visto) visto[ve.mes()] = true; return visto.junho && visto.dezembro; }),
        feito: 'Viu? O eixo é inclinado e aponta sempre para o mesmo lado. Quem muda de lugar é a Terra.' },
      { t: 'Em junho, que metade da Terra está mais virada para o Sol?', aoEntrar: () => mes('junho'), opcoes: [
        { t: 'A metade norte', certa: true, explica: 'Isso. O Sol fica sobre a metade norte. Nós, no sul, vemos o Sol mais para o norte.' },
        { t: 'A metade sul', erro: 'estacao-invertida', explica: 'Não. Olhe a letra que está mais perto do Sol: é a ponta norte do eixo.' },
        { t: 'As duas, por igual', erro: 'eixo-reto', explica: 'Não. Isso acontece em março. Em junho, a ponta norte do eixo fica inclinada para o Sol.' }] },
      { t: 'E em dezembro?', aoEntrar: () => mes('dezembro'), opcoes: [
        { t: 'A metade sul', certa: true, explica: 'Isso. O Sol fica sobre a metade sul. Por isso ele nasce mais para o sul.' },
        { t: 'A metade norte', erro: 'estacao-invertida', explica: 'Não. Agora é a ponta sul do eixo que está inclinada para o Sol.' },
        { t: 'As duas, por igual', erro: 'eixo-reto', explica: 'Não. Isso acontece em março. Em dezembro, a ponta sul fica inclinada para o Sol.' }] },
      { t: 'Em que mês o dia é mais longo em Porto Alegre?', nota: 'Porto Alegre dá uma volta por dia na linha colorida: amarela é dia, azul é noite. Troque o mês e compare.', opcoes: [
        { t: 'Dezembro', certa: true, explica: 'Isso. São cerca de 14 horas de Sol. É verão.' },
        { t: 'Março', erro: 'dia-longo', explica: 'Não. Em março a linha é metade amarela, metade azul: 12 horas de Sol.' },
        { t: 'Junho', erro: 'dia-longo', explica: 'Não. Em junho a parte amarela é a menor: cerca de 10 horas de Sol. É inverno.' }] },
      ...(EM ? [{ t: 'Por que o caminho do Sol muda durante o ano?', opcoes: [
        { t: 'O eixo da Terra é inclinado', certa: true, explica: 'Isso. Com o eixo inclinado, a translação muda a metade da Terra que recebe mais luz.' },
        { t: 'A Terra fica mais perto do Sol no verão', erro: 'distancia-estacoes', explica: 'Não. A distância muda pouco. E, quando é verão aqui, é inverno no hemisfério norte.' },
        { t: 'O eixo muda de inclinação a cada estação', erro: 'eixo-balanca', explica: 'Não. O eixo aponta sempre para o mesmo lado. Quem muda de lugar é a Terra.' }] }] : []),
      { t: 'O que não muda o ano todo?', nota: 'Compare as três linhas.', aoEntrar: async () => { await vista('cima'); hora(12); }, segue: EM ? 'Continuar ›' : 'Terminar ›', opcoes: [
        { t: 'O Sol nasce do lado leste', certa: true, explica: 'Isso. O lado é sempre o mesmo. O ponto exato muda.' },
        { t: 'O ponto exato onde ele nasce', erro: 'mesmo-ponto', explica: 'Não. São três linhas, com três pontos de nascer.' },
        { t: 'O tamanho do dia', erro: 'dia-igual', explica: 'Não. O dia é mais longo em dezembro e mais curto em junho.' }] },
    ]);
  }

  // ---------- 5 (EM): Porto Alegre e Manaus ----------
  async function duasCidades() {
    passo(5, 'Porto Alegre e Manaus', 'Compare as duas cidades no solstício de dezembro.');
    await perguntar([
      { t: 'Qual cidade fica ao norte do Trópico?', nota: 'Nesse dia, o Sol fica a pino no Trópico de Capricórnio, a 23° sul. Manaus: 3° sul. Porto Alegre: 30° sul.',
        aoEntrar: async () => { mes('dezembro'); trilhas(['dezembro']); await vista('cima'); hora(12); }, opcoes: [
          { t: 'Manaus', certa: true, explica: 'Isso. 3° sul está mais perto do Equador do que 23° sul.' },
          { t: 'Porto Alegre', erro: 'latitude', explica: 'Não. 30° sul está mais longe do Equador: fica ao sul do Trópico.' },
          { t: 'Nenhuma, porque as duas ficam no hemisfério sul', erro: 'hemisferio-tropico', explica: 'Não. Manaus fica no hemisfério sul, mas entre o Equador e o Trópico.' }] },
      { t: 'Em Manaus, ao meio-dia, de que lado está o Sol?', nota: 'Agora a cena mostra o Sol em Manaus. Olhe o ponto no chão, embaixo dele.',
        aoEntrar: async () => { await vista('cima'); await hora(8, 0); manaus(true); hora(12, 3); }, opcoes: [
        { t: 'Do lado sul', certa: true, explica: 'Isso. Nesse dia o Sol está a pino no Trópico de Capricórnio, e o Trópico fica ao sul de Manaus.' },
        { t: 'Do lado norte', erro: 'sempre-norte', explica: 'Não. Isso vale para Porto Alegre. Em Manaus, o ponto embaixo do Sol está do lado da letra S.' },
        { t: 'Bem em cima da cabeça', erro: 'a-pino', explica: 'Não. O ponto embaixo do Sol não está sobre Manaus. Ele está do lado da letra S.' }] },
      { t: 'E a sombra de um poste em Manaus?', opcoes: [
        { t: 'Aponta para o norte', certa: true, explica: 'Isso. Sol ao sul, sombra para o norte.' },
        { t: 'Aponta para o sul', erro: 'sombra-sempre-sul', explica: 'Não. O sul é o lado do Sol nesse dia. A sombra fica do lado oposto.' },
        { t: 'Não existe, porque Manaus fica perto do Equador', erro: 'a-pino', explica: 'Não. Só não há sombra com o Sol a pino, e nesse dia ele está a pino no Trópico.' }] },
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
    $('frase').innerHTML = marcar(EM ? 'Em Porto Alegre, o Sol do meio-dia fica sempre ao norte; em Manaus, ele muda de lado ao longo do ano.'
      : 'O Sol nasce do lado leste, mas não sempre no mesmo ponto.');
    livre();
    avisar('fim', { certas, total, erros });
  })();
}
