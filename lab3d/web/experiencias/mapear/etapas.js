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
    passo(2, 'O que entra no mapa', 'Você vai fazer o mapa e testar se o Hu consegue andar com ele.');
    cena.aoTocar(() => {}); cena.podeUsar({ subir: false, vistas: false, virar: true });
    await perguntar([
      { t: 'Transforme a vista num mapa.', nota: 'Toque em "Virar mapa".',
        aguarda: async () => { await ate(() => cena.mapa() && cena.pronta()); cena.podeUsar({ virar: false }); },
        feito: 'As cores ficaram lisas e as alturas sumiram. O mapa ainda tem tudo o que estava na vista.' },
      { t: 'O Hu está no ponto vermelho. Você espera por ele na estrela.', nota: 'Toque em "Mandar o Hu" e veja se ele chega com este mapa.',
        aoEntrar: () => { cena.aoErrar(anotar); cena.podeUsar({ mandar: true }); },
        aguarda: async () => { await ate(() => cena.tentou() && cena.pronta()); cena.podeUsar({ mandar: false }); }, feito: 'Ele não chegou. O mapa precisa de conserto.', segue: 'Consertar o mapa ›' },
      { t: 'Conserte o mapa até o Hu chegar à estrela.', nota: 'Ele pode parar mais de uma vez. A cada parada, conserte uma coisa e mande de novo.',
        aoEntrar: async () => { cena.podeUsar({ coisas: true, mandar: true }); if (!cena.mapa()) await cena.voltarAoMapa(); },
        aguarda: async () => { await ate(() => cena.chegou() && cena.pronta()); cena.podeUsar({ coisas: false, mandar: false }); }, feito: 'Seu mapa tinha o que ele precisava.' },
      { t: 'Por que os carros não servem para o mapa?', opcoes: [
        { t: 'Eles saem do lugar', certa: true, explica: 'Isso. O mapa guarda o que continua no mesmo lugar quando alguém vai usá-lo.' },
        { t: 'Eles são pequenos demais', erro: 'tamanho', explica: 'Não. A chaminé também fica pequena de cima e ajuda muito, porque não sai do lugar.' },
        { t: 'Eles não aparecem de cima', erro: 'nao-aparece', explica: 'Não. Eles apareciam na vista de cima. Só que depois foram embora.' }] },
      { t: 'O que o mapa tem de diferente da vista do alto?', segue: EM ? undefined : 'Terminar ›', opcoes: [
        { t: 'Mostra só o que interessa', certa: true, explica: 'Isso. A vista mostra tudo o que está ali. No mapa, alguém escolheu.' },
        { t: 'Mostra tudo, em tamanho menor', erro: 'mapa-foto', explica: 'Não. Com tudo dentro, o Hu se perdeu. O mapa ficou útil quando você tirou coisas.' },
        { t: 'Mostra o lugar de lado', erro: 'obliqua-vertical', explica: 'Não. Os dois mostram o lugar de cima, olhando reto para baixo.' }] },
      ...(EM ? [{ t: 'Escolher o que entra e simplificar o desenho: como se chama esse processo?', segue: 'Terminar ›', opcoes: [
        { t: 'Generalização cartográfica', certa: true, explica: 'Isso. Ela depende da escala e da finalidade do mapa. Aqui, a finalidade era guiar quem anda a pé.' },
        { t: 'Projeção cartográfica', erro: 'generalizacao-projecao', explica: 'Não. A projeção passa a superfície curva da Terra para o plano.' },
        { t: 'Escala cartográfica', erro: 'generalizacao-escala', explica: 'Não. A escala diz quantas vezes o lugar foi reduzido. Ela influencia a escolha, mas não é a escolha.' }] }] : []),
    ]);
  }

  return (async () => {
    for (const f of [deCima, oQueEntra].slice(de - 1)) await f();
    passo(TOTAL, 'Você terminou', 'Agora explore: mude o mapa e mande o Hu de novo.'); $('barra').style.width = '100%';
    $('frase').innerHTML = marcar(EM ? 'O mapa usa a vista vertical e mostra só o que interessa. Quem faz o mapa seleciona e simplifica.' : 'O mapa mostra o lugar visto de cima, mas só com o que interessa.');
    cena.aoErrar(() => {}); cena.podeUsar({ coisas: true, mandar: true, vistas: false, virar: true });
    avisar('fim', { certas, total, erros });
  })();
}
