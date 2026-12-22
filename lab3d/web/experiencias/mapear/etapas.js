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
        { t: 'De cima só aparece o topo dela', certa: true, explica: EM ? 'Isso. Olhando reto para baixo, a altura some e fica só o contorno.' : 'Isso. Olhando reto para baixo, a altura some e fica só o contorno. Essa vista se chama vertical.' },
        { t: 'Ela ficou mais baixa', erro: 'altura-mudou', explica: 'Não. Ela continua com 117 metros. Quem mudou de lugar foi você.' },
        { t: 'Ela está longe demais', erro: 'distancia', explica: 'Não. De longe ela ficaria menor, mas ainda de pé. Compare com a vista de lado.' }] },
      ...(EM ? [{ t: 'Que vista o mapa usa?', opcoes: [
        { t: 'Vertical', certa: true, explica: 'Isso. Na vista vertical, cada coisa aparece na posição certa, e nenhuma esconde a outra.' },
        { t: 'Oblíqua', erro: 'obliqua-vertical', explica: 'Não. Na vista oblíqua, o que está na frente esconde o que está atrás. Compare com "De lado".' },
        { t: 'Frontal', erro: 'frontal-vertical', explica: 'Não. Da calçada, a Usina esconde as ruas que ficam atrás dela.' }] }] : []),
      { t: 'O que ficou mais fácil de ver lá do alto?', segue: 'Ir para a etapa 2 ›', opcoes: [
        { t: 'O desenho das ruas e da beira do lago', certa: true, explica: 'Isso. É disso que o Hu precisa para achar o caminho.' },
        { t: 'As janelas da Usina', erro: 'fachada-de-cima', explica: 'Não. De cima aparece o telhado. As janelas só aparecem da calçada ou de lado.' },
        { t: 'A altura dos prédios', erro: 'altura-de-cima', explica: 'Não. Olhando reto para baixo, um prédio alto e um baixo se parecem.' }] },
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
      { t: 'Por que os carros atrapalham no mapa?', opcoes: [
        { t: 'Eles saem do lugar', certa: true, explica: 'Isso. Quando o Hu chegou, o carro já não estava lá.' },
        { t: 'Eles são pequenos', erro: 'tamanho', explica: 'Não. A chaminé também é pequena no mapa e ajuda o Hu.' },
        { t: 'Eles não aparecem de cima', erro: 'nao-aparece', explica: 'Não. Você viu os carros de cima.' }] },
      { t: 'Outra pessoa vai chegar de barco. O que não pode faltar no mapa dela?', segue: EM ? undefined : 'Ir para a etapa 3 ›', opcoes: [
        { t: 'A beira do lago', certa: true, explica: 'Isso. Ela precisa saber onde pode parar o barco. Cada mapa mostra o que a pessoa precisa.' },
        { t: 'Os carros da rua', erro: 'finalidade-carros', explica: 'Não. Os carros saem do lugar e não ajudam quem vem pela água.' },
        { t: 'As sombras', erro: 'finalidade-sombras', explica: 'Não. As sombras mudam durante o dia.' }] },
      ...(EM ? [{ t: 'Que nome tem a escolha do que entra no mapa e a simplificação do desenho?', segue: 'Ir para a etapa 3 ›', opcoes: [
        { t: 'Generalização cartográfica', certa: true, explica: 'Isso. Ela depende da escala e do uso do mapa.' },
        { t: 'Projeção cartográfica', erro: 'generalizacao-projecao', explica: 'Não. A projeção passa a superfície curva da Terra para o plano.' },
        { t: 'Escala cartográfica', erro: 'generalizacao-escala', explica: 'Não. A escala diz quantas vezes o lugar foi reduzido.' }] }] : []),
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
      { t: 'Troque o símbolo do lugar onde você espera.', nota: 'Ele não pode ser confundido com a chaminé.', aoEntrar: () => cena.voltarAoMapa(), opcoes: [
        { t: 'Uma estrela roxa', certa: true, ao: () => { cena.desenhar('encontro', 'estrela'); cena.estado({ simbolo: 'estrela' }); }, explica: 'Isso. A forma e a cor são diferentes das outras.' },
        { t: 'Um ponto preto maior', erro: 'simbolo-parecido', ao: () => cena.desenhar('encontro', 'maior'), explica: 'Não. Ele ainda parece o ponto da chaminé.' },
        { t: 'Uma linha azul', erro: 'simbolo-linha', ao: () => cena.desenhar('encontro', 'linha'), explica: 'Não. Uma linha azul parece um rio.' }] },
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
        { t: 'Para dizer o que cada símbolo é', certa: true, explica: 'Isso. Sem ela, cada pessoa pode entender o símbolo de um jeito.' },
        { t: 'Para dizer onde fica o norte', erro: 'legenda-norte', explica: 'Não. Quem mostra o norte é a seta. Você vai usar a seta na próxima etapa.' },
        { t: 'Para contar a história do lugar', erro: 'legenda-historia', explica: 'Não. A legenda só explica os símbolos.' }] },
      ...(EM ? [{ t: 'Um rio estreito aparece como linha. Que modo de implantação é esse?', segue: 'Ir para a etapa 4 ›', opcoes: [
        { t: 'Linear', certa: true, explica: 'Isso. Serve para o que é comprido e estreito, como rios, ruas e limites.' },
        { t: 'Pontual', erro: 'implantacao-pontual', explica: 'Não. O modo pontual marca um lugar só, como a chaminé.' },
        { t: 'Zonal', erro: 'implantacao-zonal', explica: 'Não. O modo zonal pinta uma área, como o lago.' }] }] : []),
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
      { t: 'A Usina fica ao norte daqui. Para onde aponta a seta do norte?', nota: 'Toque numa opção e veja a seta no mapa.', opcoes: [
        { t: 'Para a Usina', certa: true, ao: () => cena.seta(0), explica: 'Isso. A seta mostra para que lado fica o norte. Com ela, qualquer pessoa vira o mapa do jeito certo.' },
        { t: 'Para o lago', erro: 'norte-lago', ao: () => cena.seta(90), explica: 'Não. O lago fica a oeste daqui.' },
        { t: 'Para a avenida', erro: 'norte-avenida', ao: () => cena.seta(-90), explica: 'Não. A avenida fica a leste daqui.' }] },
      { t: 'Falta o título. Qual ajuda mais?', nota: 'O Hu tem outros mapas na mochila. Ele precisa saber qual é este.', segue: EM ? 'Ir para a etapa 5 ›' : 'Terminar ›',
        aoEntrar: async () => { await cena.abrirMapa(PRONTO, { inteiro: true }); cena.margem({ norte: true, escala: true, legenda: tudo }); }, opcoes: [
        { t: 'Caminho até a orla do Gasômetro', certa: true, ao: () => cena.margem({ titulo: 'Caminho até a orla do Gasômetro' }), explica: 'Isso. O título diz o lugar e para que serve o mapa.' },
        { t: 'Mapa', erro: 'titulo-vago', ao: () => cena.margem({ titulo: 'Mapa' }), explica: 'Não. Todos os outros também são mapas.' },
        { t: 'O passeio do Hu', erro: 'titulo-sem-lugar', ao: () => cena.margem({ titulo: 'O passeio do Hu' }), explica: 'Não. Ele não diz qual é o lugar.' }] },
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
      { t: 'Qual destes três mapas é o certo?', get visual() { return `<div class="tres">${[['hu', 'Quem anda a pé'], ['onibus', 'Motorista do ônibus'], ['enchente', 'Equipe da enchente']].map(([k, n]) => `<div><img src="${cena.foto(k)}" alt="">${n}</div>`).join('')}</div>`; }, opcoes: [
        { t: 'Os três, cada um para um uso', certa: true, explica: 'Isso. O lugar é o mesmo. O que muda é a finalidade do mapa.' },
        { t: 'O que mostra mais coisas', erro: 'mapa-completo', explica: 'Não. Mais coisas podem atrapalhar. O Hu se perdeu com o mapa cheio.' },
        { t: 'O do Hu, que foi o primeiro', erro: 'mapa-unico', explica: 'Não. O mapa do Hu não mostra as paradas de que o motorista precisa.' }] },
      { t: 'O mapa das paradas trata de um assunto só. Que tipo de mapa é esse?', opcoes: [
        { t: 'Mapa temático', certa: true, explica: 'Isso. O mapa temático mostra um assunto sobre um mapa de base.' },
        { t: 'Mapa de base', erro: 'tematico-base', explica: 'Não. O mapa de base traz o que serve de apoio, como ruas e margem do lago. As paradas foram postas por cima.' },
        { t: 'Mapa físico', erro: 'tematico-fisico', explica: 'Não. O mapa físico mostra a natureza do lugar, como relevo e rios.' }] },
      { t: 'Quem decide o que aparece num mapa?', segue: 'Terminar ›', opcoes: [
        { t: 'Quem faz o mapa', certa: true, explica: 'Isso. Por isso, ao ler um mapa, pergunte quem fez e para quê.' },
        { t: 'O próprio lugar', erro: 'mapa-neutro', explica: 'Não. O lugar era o mesmo, e você fez três mapas diferentes.' },
        { t: 'A foto tirada de cima', erro: 'mapa-foto', explica: 'Não. A foto mostra tudo o que está ali. Escolher é trabalho de quem faz o mapa.' }] },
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
