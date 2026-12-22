// Um mapa para o Hu: as perguntas, em carrossel. São 4 etapas no 6º ano e 5 no EM. A cena vem de mapear.js.
// Conteúdo e erros típicos: notas/design/3d-da-vista-ao-mapa.md. Antes de cada pergunta, o aluno já fez aparecer o que precisa para responder.
import { carrossel } from '../../componentes/carrossel.js';
import { termos } from '../../componentes/termos.js';

export function etapas({ EM, tocar, avisar, ate, aviso, cena, de = 1 }) {
  const $ = (id) => document.getElementById(id);
  const TOTAL = EM ? 5 : 4;
  let certas = 0, total = 0;
  const erros = [];
  const anotar = (erro) => { if (erro && !erros.includes(erro)) erros.push(erro); };
  const marcar = termos({
    obliqua: { nome: 'Vista oblíqua', cor: '#ffb45c', formas: ['vista oblíqua', 'oblíqua'], texto: 'Vista de cima e de lado, como a de uma janela alta. Aparecem o topo e uma parte da frente das coisas.' },
    vertical: { nome: 'Vista vertical', cor: '#7ee2a0', formas: ['vista vertical', 'vertical'], texto: 'Vista de cima, olhando reto para baixo. Só o topo das coisas aparece. É a vista que o mapa usa.' },
    legenda: { nome: 'Legenda', cor: '#7fe0ff', formas: ['legenda'], texto: 'Quadro que diz o que cada símbolo do mapa representa.' },
    ...(EM ? { implantacao: { nome: 'Modos de implantação', cor: '#ff9ecb', formas: ['modos de implantação', 'modo de implantação'], texto: 'O jeito de pôr uma informação no mapa: pontual (ponto), linear (linha) ou zonal (área).' },
      tematico: { nome: 'Mapa temático', cor: '#ffd27a', formas: ['mapa temático'], texto: 'Mapa que trata de um assunto, como clima, população ou transporte.' },
      generalizacao: { nome: 'Generalização cartográfica', cor: '#d3b8ff', formas: ['generalização cartográfica', 'generalização'], texto: 'Escolher o que entra no mapa e simplificar o desenho, conforme a escala e a finalidade do mapa.' } } : {}),
  });
  const perguntar = carrossel($('opcoes'), {
    marcar, som: tocar,
    aoResponder: (certa, { primeira, erro }) => {
      if (primeira) total++;
      if (certa && primeira) { certas++; avisar('acerto'); }
      if (!certa) anotar(erro);
    },
  });
  function passo(n, titulo, texto) {
    $('passo-n').textContent = `${n} de ${TOTAL}`;
    $('barra').style.width = ((n - 1) / TOTAL * 100) + '%';
    $('passo-t').textContent = titulo; $('passo-i').innerHTML = marcar(texto); $('frase').textContent = ''; $('opcoes').innerHTML = '';
  }
  // espera o aluno tocar na chaminé, estando na altura pedida
  const acharChamine = (vista, engano) => new Promise((pronto) => {
    cena.aoTocar((c) => {
      if (cena.vista() !== vista) { aviso('Primeiro toque em "Subir".'); return; }
      if (c === 'chamine') { cena.aoTocar(() => {}); cena.marcar(true); aviso(); pronto(); } else { aviso(engano(c)); if (vista === 'alto') anotar('chamine-de-cima'); }
    });
  });

  // ---------- 1: de frente e de cima ----------
  async function deCima() {
    passo(1, 'De frente e de cima', 'O Hu chega hoje a Porto Alegre e vai encontrar você na orla do Gasômetro. Ele não conhece o lugar. Você vai fazer um mapa para ele.');
    cena.podeUsar({ subir: false, vistas: false });
    await perguntar([
      { t: 'Ache a chaminé da Usina e toque nela.', nota: 'Ela tem 117 metros. É a coisa mais alta da orla.',
        aguarda: () => acharChamine('rua', () => 'A chaminé é a torre alta e fina, ao lado do prédio da Usina.'), feito: 'Daqui você vê a chaminé de frente, do pé até a ponta.' },
      { t: 'Suba e ache a chaminé de novo.', nota: 'Toque em "Subir". Depois, toque na chaminé.',
        aoEntrar: () => { cena.marcar(false); cena.podeUsar({ subir: true }); },
        aguarda: async () => { await ate(() => cena.vista() === 'lado'); cena.podeUsar({ subir: false }); await acharChamine('lado', () => 'Procure a torre alta e fina, ao lado do prédio da Usina.'); },
        feito: 'Você vê os telhados e ainda um pouco das paredes. De cima e de lado, a vista se chama oblíqua.' },
      { t: 'Suba mais, até olhar reto para baixo. Cadê a chaminé?', nota: 'Toque em "Subir". Depois, toque na chaminé.',
        aoEntrar: () => { cena.marcar(false); cena.podeUsar({ subir: true }); },
        aguarda: async () => { await ate(() => cena.vista() === 'alto'); await acharChamine('alto', (c) => (c === 'usina' ? 'Esse é o telhado da Usina. A chaminé fica do lado de fora, perto do canto de baixo, à direita.' : 'A chaminé fica junto da Usina, o prédio grande perto do lago. Não procure uma torre: de cima ela tem outra forma.')); cena.podeUsar({ vistas: true }); },
        feito: 'Achou. A coisa mais alta da orla virou um círculo pequeno.' },
      { t: 'Por que a chaminé virou um círculo?', nota: 'Se quiser, volte às outras vistas e compare.', opcoes: [
        { t: 'Porque a vista é vertical, e nela só aparece o topo das coisas', certa: true, explica: 'Isso. Olhando reto para baixo, a altura some e fica só o contorno.' },
        { t: 'Porque a vista é oblíqua, e nela as coisas altas perdem a altura', erro: 'obliqua-vertical', explica: 'Não. Na oblíqua, você ainda via a chaminé de pé.' },
        { t: 'Porque você está mais longe, e a distância esconde a altura', erro: 'distancia', explica: 'Não. A distância diminui o tamanho. O que escondeu a altura foi olhar reto para baixo.' }] },
      ...(EM ? [{ t: 'Por que o mapa usa a vista vertical, e não a oblíqua?', opcoes: [
        { t: 'Porque nela a escala é a mesma em toda a folha, e uma coisa não esconde a outra', certa: true, explica: 'Isso. Por isso dá para medir distâncias e achar a posição de cada coisa.' },
        { t: 'Porque nela dá para comparar a altura dos prédios', erro: 'altura-de-cima', explica: 'Não. Na vertical, a altura não aparece.' },
        { t: 'Porque na oblíqua as ruas não aparecem', erro: 'obliqua-ruas', explica: 'Não. Elas aparecem, mas as mais distantes ficam menores e podem ficar escondidas.' }] }] : []),
      { t: 'O que a vista de cima mostra melhor que a vista da calçada?', segue: 'Ir para a etapa 2 ›', opcoes: [
        { t: 'A posição de um lugar em relação aos outros', certa: true, explica: 'Isso. É disso que o Hu precisa para achar o caminho.' },
        { t: 'A altura e a largura dos prédios', erro: 'altura-largura', explica: 'Não. A largura aparece. A altura, não.' },
        { t: 'As subidas e as descidas do terreno', erro: 'relevo-de-cima', explica: 'Não. De cima, o terreno parece plano. O mapa precisa de cores ou curvas para mostrar o relevo.' }] },
    ]);
  }

  // ---------- 2: o que entra no mapa ----------
  async function oQueEntra() {
    passo(2, 'Faça um mapa para o Hu', 'Um mapa mostra só o que a pessoa precisa saber do lugar. Faça um mapa que ajude o Hu a chegar até você.');
    cena.aoTocar(() => {}); cena.podeUsar({ subir: false, vistas: false, virar: true });
    await perguntar([
      { t: 'Primeiro, transforme a paisagem em mapa.', nota: 'Toque em "Virar mapa".',
        aguarda: async () => { await ate(() => cena.mapa() && cena.pronta()); cena.podeUsar({ virar: false }); },
        feito: 'Pronto. Este mapa ainda mostra tudo: ruas, prédios, carros e até sombras.' },
      { t: 'Será que este mapa ajuda o Hu?', nota: 'O Hu é o ponto vermelho. Você é a estrela. Toque em "Mandar o Hu".',
        aoEntrar: () => { cena.novoTeste(); cena.aoErrar(anotar); cena.podeUsar({ mandar: true }); },
        aguarda: async () => { await ate(() => cena.tentou() && cena.pronta()); cena.podeUsar({ mandar: false }); }, feito: 'O Hu se perdeu. O mapa mostra coisas que atrapalham.' },
      { t: 'Deixe no mapa só o que ajuda o Hu a chegar.', nota: 'Desmarque o que atrapalha. Depois, mande o Hu de novo.',
        aoEntrar: async () => { cena.podeUsar({ coisas: true, mandar: true }); if (!cena.mapa()) await cena.voltarAoMapa(); },
        aguarda: async () => { await ate(() => cena.chegou() && cena.pronta()); cena.podeUsar({ coisas: false, mandar: false }); }, feito: 'O Hu chegou! O mapa mostrou o que ele precisava saber.' },
      { t: 'Por que os carros ficaram fora do mapa do Hu?', opcoes: [
        { t: 'Porque mudam de lugar, e o mapa precisa servir também depois', certa: true, explica: 'Isso. Quando o Hu chegou, o carro já não estava lá.' },
        { t: 'Porque são pequenos demais para aparecer no mapa', erro: 'tamanho', explica: 'Não. A chaminé também é pequena vista de cima e entrou, porque ajuda o Hu.' },
        { t: 'Porque o mapa mostra a natureza, e não o que as pessoas fizeram', erro: 'mapa-natureza', explica: 'Não. As ruas e a Usina foram feitas por pessoas e estão no mapa.' }] },
      { t: 'Outra pessoa vai chegar de barco. Qual mapa ajuda mais?', segue: EM ? undefined : 'Ir para a etapa 3 ›', opcoes: [
        { t: 'Um que destaque a margem e os lugares para parar o barco', certa: true, explica: 'Isso. Cada mapa mostra o que a pessoa precisa.' },
        { t: 'O mesmo do Hu, porque o lugar é o mesmo', erro: 'mesmo-mapa', explica: 'Não. O lugar é o mesmo, mas o uso mudou.' },
        { t: 'Um com todas as ruas e prédios, porque é mais completo', erro: 'mapa-completo', explica: 'Não. Mais coisas não deixam o mapa mais útil. Falta destacar a margem.' }] },
      ...(EM ? [{ t: 'Num mapa de escala menor, as ruas pequenas somem e a margem do lago fica mais simples. Como se chama esse processo?', segue: 'Ir para a etapa 3 ›', opcoes: [
        { t: 'Generalização cartográfica', certa: true, explica: 'Isso. Ela depende da escala e do uso do mapa.' },
        { t: 'Projeção cartográfica', erro: 'generalizacao-projecao', explica: 'Não. A projeção passa a superfície curva da Terra para o plano.' },
        { t: 'Redução da escala', erro: 'generalizacao-escala', explica: 'Não. A redução é a causa. Selecionar e simplificar tem outro nome.' }] }] : []),
    ]);
  }

  // ---------- 3: símbolos e legenda ----------
  const BASE = ['usina', 'pracas'], PRONTO = ['lago', 'ruas', 'usina', 'pracas'];
  async function simbolos() {
    passo(3, 'Símbolos e legenda', 'No mapa, cada coisa vira um símbolo. A legenda diz o que cada símbolo é. Faça os dois.');
    cena.podeUsar({ coisas: false, mandar: false, virar: false, vistas: false }); cena.chamine(false);
    await cena.abrirMapa(BASE, { folha: true, sabe: false, encontro: false, simbolo: 'ponto', nomes: true });
    const sabidos = [];
    await perguntar([
      { t: 'Como mostrar as ruas no mapa?', nota: 'As ruas saíram do mapa. Toque numa opção e veja como fica.', opcoes: [
        { t: 'Com linhas', certa: true, ao: () => cena.desenhar('ruas', 'linha'), explica: 'Isso. A rua é comprida e estreita. A linha mostra por onde ela passa.' },
        { t: 'Com pontos', erro: 'rua-ponto', ao: () => cena.desenhar('ruas', 'ponto'), explica: 'Não. Os pontos não mostram por onde a rua continua.' },
        { t: 'Com uma área pintada', erro: 'rua-area', ao: () => cena.desenhar('ruas', 'area'), explica: 'Não. A área pintada juntou todas as ruas. Não dá para ver nenhuma.' }] },
      { t: 'Como mostrar o lago?', nota: 'O lago também saiu do mapa.', opcoes: [
        { t: 'Com uma área pintada', certa: true, ao: () => cena.desenhar('lago', 'area'), explica: 'Isso. A área mostra o tamanho do lago e onde fica a beira.' },
        { t: 'Com um ponto', erro: 'lago-ponto', ao: () => cena.desenhar('lago', 'ponto'), explica: 'Não. O ponto não mostra até onde vai a água.' },
        { t: 'Com uma linha', erro: 'lago-linha', ao: () => cena.desenhar('lago', 'linha'), explica: 'Não. Assim o lago parece uma rua.' }] },
      { t: 'E a chaminé, como mostrar?', nota: 'Vista de cima, ela é bem pequena.', opcoes: [
        { t: 'Com um ponto', certa: true, ao: () => cena.desenhar('chamine', 'ponto'), explica: EM ? 'Isso. O ponto marca o lugar de uma coisa pequena. Ponto, linha e área são os três modos de implantação: pontual, linear e zonal.' : 'Isso. O ponto marca o lugar de uma coisa pequena.' },
        { t: 'Com uma linha', erro: 'chamine-linha', ao: () => cena.desenhar('chamine', 'linha'), explica: 'Não. De cima, a chaminé não é comprida. Assim ela parece uma rua.' },
        { t: 'Com uma área pintada', erro: 'chamine-area', ao: () => cena.desenhar('chamine', 'area'), explica: 'Não. A área cobriu a avenida e parte da Usina. A chaminé é bem menor.' }] },
      { t: 'O Hu consegue achar você com este mapa?', nota: 'Um ponto preto é a chaminé. O outro é você. Toque em "Mandar o Hu".',
        aoEntrar: () => { cena.novoTeste(); cena.desenhar('encontro', 'ponto'); cena.estado({ encontro: true, nomes: false }); cena.aoErrar(anotar); cena.podeUsar({ mandar: true }); },
        aguarda: async () => { await ate(() => cena.tentou() && cena.pronta()); cena.podeUsar({ mandar: false }); }, feito: 'O Hu foi até a chaminé. O mapa não diz o que é cada ponto.' },
      { t: 'Qual símbolo evita a confusão com a chaminé?', nota: 'Troque o símbolo do lugar onde você espera.', aoEntrar: () => cena.voltarAoMapa(), opcoes: [
        { t: 'Uma estrela roxa', certa: true, ao: () => { cena.desenhar('encontro', 'estrela'); cena.estado({ simbolo: 'estrela' }); }, explica: 'Isso. A forma e a cor são diferentes das outras.' },
        { t: 'Um ponto preto maior', erro: 'simbolo-tamanho', ao: () => cena.desenhar('encontro', 'maior'), explica: 'Não. A forma e a cor são as mesmas. O tamanho só faz parecer mais importante.' },
        { t: 'Um ponto azul', erro: 'simbolo-cor', ao: () => cena.desenhar('encontro', 'azul'), explica: 'Não. A forma é a mesma da chaminé, e o azul já indica o lago.' }] },
      { t: 'Agora monte a legenda.', nota: 'Toque em cada símbolo no mapa. O nome dele entra na legenda.',
        aoEntrar: () => { cena.legenda(sabidos); cena.podeUsar({}); },
        aguarda: () => new Promise((pronto) => {
          cena.aoTocar((c) => {
            if (!cena.SIMBOLOS[c]) { aviso('Aqui não há símbolo. Procure os que estão com "?" na legenda.'); return; }
            if (!sabidos.includes(c)) { sabidos.push(c); tocar('select_001'); }
            cena.legenda(sabidos); const falta = Object.keys(cena.SIMBOLOS).length - sabidos.length;
            aviso(`${cena.SIMBOLOS[c][0]}. ${falta ? `Faltam ${falta}.` : ''}`.replace('Faltam 1.', 'Falta 1.'), 'certo');
            if (!falta) { cena.aoTocar(() => {}); aviso(); pronto(); }
          });
        }), feito: 'Pronto. Agora dá para saber o que é cada símbolo.' },
      { t: 'Mande o Hu com a legenda.', nota: 'Toque em "Mandar o Hu".',
        aoEntrar: () => { cena.novoTeste(); cena.estado({ sabe: true }); cena.podeUsar({ mandar: true }); },
        aguarda: async () => { await ate(() => cena.chegou() && cena.pronta()); cena.podeUsar({ mandar: false }); }, feito: 'O Hu leu a legenda e achou a estrela.' },
      { t: 'Para que serve a legenda?', segue: EM ? undefined : 'Ir para a etapa 4 ›', opcoes: [
        { t: 'Para explicar o que os símbolos e as cores representam', certa: true, explica: 'Isso. Sem ela, cada pessoa pode entender o símbolo de um jeito.' },
        { t: 'Para informar o lugar e o assunto do mapa', erro: 'legenda-titulo', explica: 'Não. Isso é o título.' },
        { t: 'Para indicar quantas vezes o lugar foi reduzido', erro: 'legenda-escala', explica: 'Não. Isso é a escala.' }] },
      ...(EM ? [{ t: 'Um mapa pinta cada município conforme a densidade da população. Qual é o modo de implantação?', segue: 'Ir para a etapa 4 ›', opcoes: [
        { t: 'Zonal', certa: true, explica: 'Isso. A cor preenche a área de cada município.' },
        { t: 'Pontual', erro: 'implantacao-pontual', explica: 'Não. Seria pontual com um símbolo em cada cidade.' },
        { t: 'Linear', erro: 'implantacao-linear', explica: 'Não. O linear serve para rios, estradas e limites.' }] }] : []),
    ]);
  }

  // ---------- 4: o norte e o título ----------
  async function norte() {
    passo(4, 'O norte e o título', 'O Hu quer ir da orla até a Usina. Para o mapa ajudar, ele precisa ficar virado como o lugar.');
    cena.podeUsar({ mandar: false }); cena.chamine(false); cena.desenhar('chamine', 'ponto'); cena.desenhar('encontro', 'estrela');
    const tudo = Object.keys(cena.SIMBOLOS || {});
    await cena.abrirMapa(PRONTO, { folha: true, sabe: true, encontro: true, simbolo: 'estrela', nomes: false });
    await cena.abrirFolha();
    await perguntar([
      { t: 'Gire o mapa até ele ficar como o lugar.', nota: 'A Usina do mapa tem de ficar do lado da Usina de verdade. Arraste o mapa ou use os botões. Depois, toque em "Mandar o Hu".',
        aoEntrar: () => { cena.aoErrar(anotar); cena.podeUsar({ girar: true, mandar: true }); },
        aguarda: async () => { await ate(() => cena.combinou() && cena.pronta()); cena.podeUsar({ girar: false, mandar: false }); }, feito: 'Agora o mapa e o lugar combinam. A Usina está na frente, e o lago, à esquerda.' },
      { t: 'O Hu está de frente para a Usina, que fica ao norte. Para que lado dele fica o leste?', opcoes: [
        { t: 'À direita', certa: true, ao: () => cena.seta(0), explica: 'Isso. De frente para o norte, o leste fica à direita. A seta do norte já está no mapa.' },
        { t: 'À esquerda', erro: 'leste-oeste', explica: 'Não. À esquerda fica o oeste, onde está o lago.' },
        { t: 'Atrás', erro: 'leste-sul', explica: 'Não. Atrás fica o sul, o lado contrário do norte.' }] },
      { t: 'Qual é o melhor título para este mapa?', nota: 'O Hu tem outros mapas na mochila. Ele precisa saber qual é este.', segue: EM ? 'Ir para a etapa 5 ›' : 'Terminar ›',
        aoEntrar: async () => { await cena.abrirMapa(PRONTO, { inteiro: true }); cena.margem({ norte: true, escala: true, legenda: tudo }); }, opcoes: [
        { t: 'Caminho a pé até a orla do Gasômetro', certa: true, ao: () => cena.margem({ titulo: 'Caminho a pé até a orla do Gasômetro' }), explica: 'Isso. O título diz o lugar e para que serve o mapa.' },
        { t: 'Mapa da cidade de Porto Alegre', erro: 'titulo-amplo', ao: () => cena.margem({ titulo: 'Mapa da cidade de Porto Alegre' }), explica: 'Não. O mapa mostra só um trecho da cidade.' },
        { t: 'Pontos turísticos de Porto Alegre', erro: 'titulo-assunto', ao: () => cena.margem({ titulo: 'Pontos turísticos de Porto Alegre' }), explica: 'Não. O assunto é outro: o mapa mostra um caminho.' }] },
    ]);
  }

  // ---------- 5: um lugar, três mapas (só EM) ----------
  const regra = (nome, precisa, sobra) => [...precisa.map(([k, texto, conserto]) => ({ erro: `${nome}-sem-${k}`, se: (m) => !m[k], texto, conserto })), { erro: `${nome}-arvores`, se: (m) => m.arvores, texto: sobra, conserto: 'Tire o que não ajuda.' }];
  async function tresMapas() {
    passo(5, 'Um lugar, três mapas', 'O mapa do Hu serve para quem anda a pé. Outras pessoas precisam de outros mapas do mesmo lugar.');
    const LISTA = ['lago', 'ruas', 'usina', 'pracas', 'predios', 'arvores', 'paradas'];
    cena.podeUsar({ mandar: false }); cena.chamine(false); cena.desenhar('chamine', 'ponto'); cena.desenhar('encontro', 'estrela'); cena.aoErrar(anotar);
    await cena.abrirMapa(PRONTO, { folha: true, encontro: true, simbolo: 'estrela', nomes: false, inteiro: true, lista: LISTA });
    cena.tirarFoto('hu');
    const pedido = (t, nota, titulo, r, feito, nome) => ({ t, nota, feito,
      aoEntrar: async () => { cena.desenhar('encontro'); cena.desenhar('chamine'); await cena.abrirMapa(PRONTO, { encontro: false, regra: r, auto: true }); cena.margem({ titulo, norte: true, escala: true }); cena.podeUsar({ coisas: true, entregar: true }); },
      aguarda: async () => { await ate(() => cena.entregue() && cena.pronta()); cena.podeUsar({ coisas: false, entregar: false }); cena.tirarFoto(nome); } });
    await perguntar([
      pedido('Faça o mapa do motorista do ônibus.', 'Ele precisa saber por onde andar e onde parar. Marque ou desmarque. Depois, toque em "Entregar o mapa".', 'Ônibus no Gasômetro',
        regra('onibus', [['ruas', 'O motorista não sabe por onde andar.', 'Ponha as ruas de volta.'], ['paradas', 'O motorista não sabe onde parar.', 'Marque os lugares onde o ônibus para.']], 'As árvores enchem o mapa e não ajudam quem dirige.'), 'O motorista sabe por onde andar e onde parar.', 'onibus'),
      pedido('Faça o mapa da equipe que cuida da enchente.', 'Ela precisa saber de onde vem a água, onde há pessoas e por onde sair. Depois, toque em "Entregar o mapa".', 'Enchente no Gasômetro',
        regra('enchente', [['lago', 'A equipe não sabe de onde vem a água.', 'Ponha o lago de volta.'], ['predios', 'A equipe não sabe onde há pessoas.', 'Marque os lugares onde as pessoas moram e trabalham.'], ['ruas', 'A equipe não sabe por onde sair.', 'Ponha as ruas de volta.']], 'As árvores enchem o mapa e não ajudam no resgate.'), 'A equipe vê a água, os prédios e as ruas de saída.', 'enchente'),
      { t: 'O lugar é o mesmo. Por que os três mapas são diferentes?', get visual() { return `<div class="tres">${[['hu', 'Quem anda a pé'], ['onibus', 'Motorista do ônibus'], ['enchente', 'Equipe da enchente']].map(([k, n]) => `<div><img src="${cena.foto(k)}" alt="">${n}</div>`).join('')}</div>`; }, opcoes: [
        { t: 'Porque cada um tem uma finalidade', certa: true, explica: 'Isso. A finalidade decide o que entra no mapa.' },
        { t: 'Porque cada um está numa escala', erro: 'tres-escala', explica: 'Não. A escala dos três é a mesma.' },
        { t: 'Porque cada um usa uma projeção', erro: 'tres-projecao', explica: 'Não. A projeção não mudou. Mudou a escolha do que aparece.' }] },
      { t: 'Como se classifica o mapa das paradas de ônibus?', opcoes: [
        { t: 'Temático, porque destaca um assunto sobre uma base', certa: true, explica: 'Isso. As paradas são o assunto. As ruas e o lago são a base.' },
        { t: 'De base, porque mostra ruas e o lago', erro: 'tematico-base', explica: 'Não. As ruas e o lago são o apoio. O assunto são as paradas.' },
        { t: 'Político, porque mostra o que as pessoas construíram', erro: 'tematico-politico', explica: 'Não. O mapa político mostra limites, como os de países, estados e municípios.' }] },
      { t: 'Imagine um mapa oficial que deixa de fora uma comunidade da beira do lago, mas mostra os prédios vizinhos. O que isso indica?', segue: 'Terminar ›', opcoes: [
        { t: 'Que a escolha do que aparece pode refletir interesses de quem fez o mapa', certa: true, explica: 'Isso. Por isso, ao ler um mapa, pergunte quem fez e para quê.' },
        { t: 'Que a escala não permite mostrar construções', erro: 'omissao-escala', explica: 'Não. Os prédios vizinhos aparecem na mesma escala.' },
        { t: 'Que o mapa é neutro, porque é oficial', erro: 'mapa-neutro', explica: 'Não. Todo mapa resulta de escolhas, também o oficial.' }] },
    ]);
  }

  return (async () => {
    for (const f of [deCima, oQueEntra, simbolos, norte, ...(EM ? [tresMapas] : [])].slice(de - 1)) await f();
    passo(TOTAL, 'Você terminou', EM ? 'Agora explore: marque e desmarque o que aparece no mapa.' : 'Este é o mapa que você fez. Aproxime para ver de perto.'); $('barra').style.width = '100%';
    $('frase').innerHTML = marcar(EM ? 'Todo mapa seleciona e simplifica. O que entra nele depende de para que ele serve e de quem o faz.' : 'O mapa mostra o lugar visto de cima, só com o que a pessoa precisa saber. Os símbolos ficam no lugar das coisas, e a legenda explica cada um.');
    cena.aoErrar(() => {}); cena.podeUsar({ coisas: EM, mandar: false, vistas: false, virar: false });
    avisar('fim', { certas, total, erros });
  })();
}
