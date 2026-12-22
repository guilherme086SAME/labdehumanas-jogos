// Um mapa para o Hu: as perguntas, em carrossel. Prontas as etapas 1 e 2, do 6º ano e do EM. A cena vem de mapear.js.
// Conteúdo e erros típicos: notas/design/3d-da-vista-ao-mapa.md. Antes de cada pergunta, o aluno já fez aparecer o que precisa para responder.
import { carrossel } from '../../componentes/carrossel.js';
import { termos } from '../../componentes/termos.js';

export function etapas({ EM, tocar, avisar, ate, aviso, cena, de = 1 }) {
  const $ = (id) => document.getElementById(id);
  const TOTAL = 2;
  let certas = 0, total = 0;
  const erros = [];
  const anotar = (erro) => { if (erro && !erros.includes(erro)) erros.push(erro); };
  const marcar = termos({
    obliqua: { nome: 'Vista oblíqua', cor: '#ffb45c', formas: ['vista oblíqua', 'oblíqua'], texto: 'Vista de cima e de lado, como a de uma janela alta. Aparecem o topo e uma parte da frente das coisas.' },
    vertical: { nome: 'Vista vertical', cor: '#7ee2a0', formas: ['vista vertical', 'vertical'], texto: 'Vista de cima, olhando reto para baixo. Só o topo das coisas aparece. É a vista que o mapa usa.' },
    ...(EM ? { generalizacao: { nome: 'Generalização cartográfica', cor: '#d3b8ff', formas: ['generalização cartográfica', 'generalização'], texto: 'Escolher o que entra no mapa e simplificar o desenho, conforme a escala e a finalidade do mapa.' } } : {}),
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
        aoEntrar: () => { cena.aoErrar(anotar); cena.podeUsar({ mandar: true }); },
        aguarda: async () => { await ate(() => cena.tentou() && cena.pronta()); cena.podeUsar({ mandar: false }); }, feito: 'O Hu se perdeu. O mapa mostra coisas que atrapalham.' },
      { t: 'Deixe no mapa só o que ajuda o Hu a chegar.', nota: 'Desmarque o que atrapalha. Depois, mande o Hu de novo.',
        aoEntrar: async () => { cena.podeUsar({ coisas: true, mandar: true }); if (!cena.mapa()) await cena.voltarAoMapa(); },
        aguarda: async () => { await ate(() => cena.chegou() && cena.pronta()); cena.podeUsar({ coisas: false, mandar: false }); }, feito: 'O Hu chegou! O mapa mostrou o que ele precisava saber.' },
      { t: 'Por que os carros atrapalham no mapa?', opcoes: [
        { t: 'Eles saem do lugar', certa: true, explica: 'Isso. Quando o Hu chegou, o carro já não estava lá.' },
        { t: 'Eles são pequenos', erro: 'tamanho', explica: 'Não. A chaminé também é pequena no mapa e ajuda o Hu.' },
        { t: 'Eles não aparecem de cima', erro: 'nao-aparece', explica: 'Não. Você viu os carros de cima.' }] },
      { t: 'Outra pessoa vai chegar de barco. O que não pode faltar no mapa dela?', segue: EM ? undefined : 'Terminar ›', opcoes: [
        { t: 'A beira do lago', certa: true, explica: 'Isso. Ela precisa saber onde pode parar o barco. Cada mapa mostra o que a pessoa precisa.' },
        { t: 'Os carros da rua', erro: 'finalidade-carros', explica: 'Não. Os carros saem do lugar e não ajudam quem vem pela água.' },
        { t: 'As sombras', erro: 'finalidade-sombras', explica: 'Não. As sombras mudam durante o dia.' }] },
      ...(EM ? [{ t: 'Que nome tem a escolha do que entra no mapa e a simplificação do desenho?', segue: 'Terminar ›', opcoes: [
        { t: 'Generalização cartográfica', certa: true, explica: 'Isso. Ela depende da escala e do uso do mapa.' },
        { t: 'Projeção cartográfica', erro: 'generalizacao-projecao', explica: 'Não. A projeção passa a superfície curva da Terra para o plano.' },
        { t: 'Escala cartográfica', erro: 'generalizacao-escala', explica: 'Não. A escala diz quantas vezes o lugar foi reduzido.' }] }] : []),
    ]);
  }

  return (async () => {
    for (const f of [deCima, oQueEntra].slice(de - 1)) await f();
    passo(TOTAL, 'Você terminou', 'Agora explore: mude o mapa e mande o Hu de novo.'); $('barra').style.width = '100%';
    $('frase').innerHTML = marcar(EM ? 'O mapa mostra o lugar na vista vertical. Quem faz o mapa escolhe o que mostrar, conforme o uso.' : 'O mapa mostra o lugar visto de cima, só com o que a pessoa precisa saber.');
    cena.aoErrar(() => {}); cena.podeUsar({ coisas: true, mandar: true, vistas: false, virar: true });
    avisar('fim', { certas, total, erros });
  })();
}
