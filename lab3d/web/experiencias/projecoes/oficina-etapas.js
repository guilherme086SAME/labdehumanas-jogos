// Projete o globo, segunda versão: as telas, em carrossel. Prontas as etapas 1 e 2. A cena vem de oficina.js.
// Redação aprovada em 22/12/2026: notas/design/3d-projete-o-globo-2.md
import { carrossel } from '../../componentes/carrossel.js';
import { termos } from '../../componentes/termos.js';

export function etapas({ EM, tocar, avisar, cena, de = 1 }) {
  const $ = (id) => document.getElementById(id);
  const TOTAL = EM ? 5 : 4, PRONTAS = 2;
  let certas = 0, total = 0, etapa = 0;
  const erros = [];
  const marcar = termos({
    projecao: { nome: 'Projeção', cor: '#ffd27a', formas: ['projeção'], texto: 'Regra que leva cada ponto do globo para um lugar no papel.' },
    rumo: { nome: 'Rumo', cor: '#7ee2a0', formas: ['rumo'], texto: 'A direção da viagem, em graus. O norte é 0°, o leste é 90°, o sul é 180° e o oeste é 270°.' },
  });
  const contar = (certa, { primeira, erro }) => {
    if (primeira) total++;
    if (certa && primeira) { certas++; avisar('acerto', { passo: etapa }); }
    if (!certa && erro && !erros.includes(erro)) erros.push(erro);
  };
  const perguntar = carrossel($('opcoes'), { marcar, som: tocar, aoResponder: contar });
  function passo(n, titulo, texto) {
    etapa = n;
    $('passo-n').textContent = `${n} de ${TOTAL}`; $('passo-t').textContent = titulo; $('passo-i').innerHTML = marcar(texto);
    $('barra').style.width = `${((n - 1) / TOTAL) * 100}%`;
  }

  // ---------- 1: do globo ao papel ----------
  async function papel() {
    passo(1, 'Do globo ao papel', 'Você trabalha numa oficina de mapas. O primeiro pedido parece fácil: passar o globo para uma folha de papel.');
    cena.globo();
    await perguntar([
      { t: 'Corte o globo.', nota: 'Ele se abre em 12 tiras, como os gomos de uma laranja.', visual: cena.botao('Cortar'), aguarda: () => cena.cortar(),
        feito: 'Em 1507, Martin Waldseemüller imprimiu um globo assim, em 12 tiras. Foi o primeiro globo impresso com o nome América.' },
      { t: 'Achate as tiras.', nota: 'Depois, olhe os vãos entre elas.', visual: cena.botao('Achatar'), aguarda: () => cena.achatar(),
        feito: 'As tiras estão no papel, mas o mapa ficou cheio de vãos.' },
      { t: 'Por que sobraram vãos?', opcoes: [
        { t: 'A volta da Terra é menor perto dos polos', certa: true, explica: 'Isso. As tiras são largas no Equador e acabam em ponta nos polos.' },
        { t: 'A Terra é achatada nos polos', erro: 'terra-achatada', explica: 'Ela é, mas muito pouco: 21 km em 6.378. Uma bola perfeita deixaria os mesmos vãos.' },
        { t: 'O globo foi cortado em poucas tiras', erro: 'poucas-tiras', ao: () => cena.tiras(24), espera: 'Cortando em 24 tiras…', explica: 'Não. Veja com 24 tiras: os vãos ficam mais finos, mas continuam.' }] },
      { t: 'Estique as tiras para os lados, até fechar os vãos.', visual: cena.controle('esticar', 'Esticar para os lados'), aoEntrar: () => cena.tiras(12), aguarda: () => cena.esticar(),
        feito: 'Você criou uma projeção: uma regra que leva cada ponto do globo para o papel. Ptolomeu conta que Marino de Tiro já fazia mapas assim por volta do ano 100.' },
      EM ? { t: 'Quantas vezes a linha da Groenlândia foi esticada?', visual: cena.conta(), aoEntrar: () => cena.linhas(true),
        nota: 'O Equador, em amarelo, tem 40 mil km. A linha vermelha, que passa pelo sul da Groenlândia, tem 20 mil km. No mapa, as duas ficaram com a mesma largura.',
        aguarda: () => cena.conferirConta({
          certo: 2, contar,
          errado: (n) => (n === 20 || n === 20000 ? ['conta-diferenca', 'Essa é a diferença, em mil km. Pergunte quantas vezes 20 cabe em 40.']
            : n === 0.5 ? ['conta-invertida', 'Você dividiu ao contrário. Faça 40 dividido por 20.']
              : ['conta-esticar', 'Não. A linha vermelha precisa ficar do tamanho da amarela.']) }),
        feito: 'Isso. A 60° de latitude, o mapa estica 2 vezes para os lados.' }
        : { t: 'A linha vermelha foi esticada 2 vezes.', aoEntrar: () => cena.linhas(true),
          nota: 'Ela passa pelo sul da Groenlândia. No globo, tem metade do tamanho do Equador, a linha amarela. No mapa, as duas ficaram iguais.' },
    ]);
    cena.linhas(false);
  }

  // ---------- 2: o mapa do navegador ----------
  async function navegador() {
    passo(2, 'O mapa do navegador', 'Lisboa, século XVI. Um capitão vai à Terra Nova, no Canadá. A carta dele trata o mar como se fosse plano. Ele mede o rumo nela e segue sempre a mesma direção na bússola.');
    await cena.carta();
    await perguntar([
      { t: 'Ligue Lisboa à Terra Nova com uma reta.', nota: 'Toque em Lisboa e arraste até a Terra Nova.', aguarda: () => cena.tracar(),
        feito: 'O rumo é 281°. O rumo se conta em graus, a partir do norte, no sentido do relógio.' },
      { t: 'Ponha a bússola em 281° e solte o navio.', nota: 'Gire a agulha ou digite o número.', visual: cena.bussola(1), aguarda: () => cena.zarpar(1),
        feito: 'O navio passou mais de 250 km ao sul da Terra Nova.' },
      { t: 'O capitão seguiu o rumo da carta. O que deu errado?', nota: 'Compare a reta amarela com o caminho branco do navio.', opcoes: [
        { t: 'A carta esticou os lugares para os lados e mudou os ângulos', certa: true, explica: 'Isso. A direção medida na carta não é a mesma do globo.' },
        { t: 'Ele não seguiu a rota mais curta', erro: 'rota-mais-curta', explica: 'É verdade: rumo constante dá uma volta maior. Mesmo assim, com o ângulo certo, ele chega.' },
        { t: 'O norte da carta não era o do globo', erro: 'norte-da-carta', explica: 'Não. As linhas de norte a sul estão certas. O que mudou foi a inclinação da reta.' }] },
      { t: 'A Islândia ficou larga demais. Estique o mapa para cima.', nota: 'Pare quando ela tiver a mesma forma que tem no globo.', visual: cena.controle('subir', 'Esticar para cima', true),
        aoEntrar: () => cena.islandia(), aguarda: () => cena.subir(),
        feito: 'O português Pedro Nunes estudou os erros dessas cartas em 1537. Em 1569, Gerardo Mercator achou esta saída: onde o mapa já estava 2 vezes mais largo, ele o esticou 2 vezes para cima.' },
      ...(EM ? [{ t: 'Quanto o mapa de Mercator estica?', aoEntrar: () => cena.mundo(), nota: 'O fator é 1 ÷ cos(latitude). A 60°, dá 2 para cada lado, e a área fica 4 vezes maior. No polo, não tem limite, e o mapa é cortado antes dele.' }] : []),
      { t: 'Trace a reta de novo, no mapa novo.', nota: 'Toque em Lisboa e arraste até a Terra Nova.', aoEntrar: () => cena.atlantico(), aguarda: () => cena.tracar(),
        feito: 'O rumo mudou: agora é 286°.' },
      { t: 'Ponha a bússola em 286° e solte o navio.', nota: 'Gire a agulha ou digite o número.', visual: cena.bussola(2), aguarda: () => cena.zarpar(2),
        feito: 'Agora ele chega. O mapa de Mercator conserva os ângulos.' },
    ]);
  }

  return (async () => {
    for (const [i, f] of [papel, navegador].entries()) if (i + 1 >= de) await f();
    $('barra').style.width = `${(PRONTAS / TOTAL) * 100}%`;
    $('passo-t').textContent = 'Fim da parte pronta';
    $('passo-i').textContent = 'As próximas etapas ainda estão sendo feitas. Enquanto isso, mexa no mapa e no globo.';
    $('opcoes').replaceChildren();
    window.resultado = { certas, total, erros };
  })();
}
