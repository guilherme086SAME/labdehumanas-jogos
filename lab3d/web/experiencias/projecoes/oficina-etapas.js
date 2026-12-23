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
    cartografo: { nome: 'Cartógrafo', cor: '#c9b2ff', formas: ['cartógrafo'], texto: 'Pessoa que faz mapas.' },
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
        feito: 'Há 500 anos já se fazia assim. Em 1507, o cartógrafo alemão Martin Waldseemüller imprimiu um globo em 12 tiras, para recortar e colar numa bola.' },
      { t: 'Achate as tiras.', visual: cena.botao('Achatar'), aguarda: () => cena.achatar(),
        feito: 'Os espaços em rosa são os vãos: pedaços do papel que ficaram vazios, sem nenhum lugar da Terra.' },
      { t: 'Suba a linha do Equador até perto do Polo Norte.', nota: 'A linha dá uma volta na Terra. O amarelo é a parte que passa pela Terra. O rosa é a parte que passa pelos vãos.',
        visual: cena.controle('linha', 'Subir a linha', { ate: 85, passo: 1, antes: cena.soma }), aoEntrar: () => cena.medir(), aguarda: () => cena.subirLinha(),
        feito: 'No Equador, eram 40 mil km de Terra e nenhum vão. Aqui em cima, são 3 mil km de Terra e 37 mil km de vãos.' },
      { t: 'Por que os vãos aumentam perto dos polos?', nota: 'Olhe a linha amarela no globo pequeno. No Equador, ela dava a volta mais larga da Terra. E agora?', opcoes: [
        { t: 'A volta da Terra diminui até o polo, e a largura do papel não', certa: true, explica: 'Isso. O papel tem a mesma largura de cima a baixo. Onde a volta da Terra é menor, sobra papel vazio.' },
        { t: 'A Terra é achatada nos polos', erro: 'terra-achatada', explica: 'Ela é, mas muito pouco: 21 km em 6.378. Uma bola perfeita deixaria os mesmos vãos.' },
        { t: 'O globo foi cortado em poucas tiras', erro: 'poucas-tiras', ao: () => cena.tiras(24), espera: 'Cortando em 24 tiras…', explica: 'Não. Com 24 tiras, cada vão fica mais fino, mas há mais vãos. A soma deles é a mesma.' }] },
      { t: 'Estique as tiras para os lados, até fechar os vãos.', visual: cena.controle('esticar', 'Esticar para os lados'), aoEntrar: () => cena.juntar(), aguarda: () => cena.esticar(),
        feito: 'Você criou uma projeção: uma regra que leva cada ponto do globo para o papel. Ela é antiga. Há 1.900 anos, Marino, um geógrafo da cidade de Tiro, no atual Líbano, já desenhava mapas assim.' },
      EM ? { t: 'Quantas vezes a linha da Groenlândia foi esticada?', visual: cena.conta(), aoEntrar: () => cena.enrolar(),
        nota: 'O mapa voltou a ser globo. O elástico vermelho passa pelo sul da Groenlândia e mede 20 mil km. O Equador, em amarelo, mede 40 mil km. No mapa, os dois ficaram com a mesma largura.',
        aguarda: () => cena.conferirConta({
          certo: 2, contar,
          errado: (n) => (n === 20 || n === 20000 ? ['conta-diferenca', 'Essa é a diferença, em mil km. Pergunte quantas vezes 20 cabe em 40.']
            : n === 0.5 ? ['conta-invertida', 'Você dividiu ao contrário. Faça 40 dividido por 20.']
              : ['conta-esticar', 'Não. O elástico vermelho precisa encostar na parede amarela.']) }),
        feito: 'Isso. A 60° de latitude, o mapa estica 2 vezes para os lados. A Groenlândia foi junto e ficou larga demais.' }
        : { t: 'Puxe o elástico vermelho até ele ficar do tamanho do Equador.', visual: cena.controle('elastico', 'Puxar o elástico', { de: 1, ate: 2.6, passo: 0.02 }),
          nota: 'O mapa voltou a ser globo. Quando você fechou os vãos, foi isto que aconteceu com a linha da Groenlândia.', aoEntrar: () => cena.enrolar(), aguarda: () => cena.puxar(),
          feito: 'A linha esticou 2 vezes, e a Groenlândia foi junto. Por isso ela fica larga demais nesse mapa.' },
    ]);
  }

  // ---------- 2: o mapa do navegador ----------
  async function navegador() {
    passo(2, 'O mapa do navegador', 'Lisboa, há 500 anos. Um capitão vai à Terra Nova, uma ilha do Canadá. O mapa dele foi feito como o seu, esticado para os lados. Ele mede o rumo no mapa e segue sempre essa direção na bússola.');
    await cena.carta();
    await perguntar([
      { t: 'Ligue Lisboa à Terra Nova com uma reta.', nota: 'Toque em Lisboa e arraste até a Terra Nova.', aguarda: () => cena.tracar(),
        feito: 'O rumo é 281°. O rumo se conta em graus, a partir do norte, no sentido do relógio.' },
      { t: 'Ponha a bússola em 281° e solte o navio.', nota: 'Gire a agulha ou digite o número.', visual: cena.bussola(1), aguarda: () => cena.zarpar(1),
        feito: 'O capitão olhou em volta e só viu água. A Terra Nova ficou 285 km ao norte. É mais do que a distância de Florianópolis a Curitiba.' },
      { t: 'Refaça a viagem e veja onde o erro começa.', nota: 'O ponto amarelo mostra onde o capitão achava que estava, pelo mapa. O branco mostra onde o navio estava de verdade.',
        visual: cena.controle('viagem', 'Avançar a viagem', { ini: 0.15 }), aguarda: () => cena.seguir(),
        feito: 'O erro começou pequeno e cresceu a viagem inteira. A direção já saiu errada de Lisboa.' },
      { t: 'Estique este quadrado de mar, como o mapa do capitão fez.', nota: 'No globo pequeno, os lados do quadrado são iguais, e a seta aponta 45° a partir do norte. Veja o que acontece com ela.',
        visual: cena.controle('lados', 'Esticar para os lados'), aoEntrar: () => cena.quadrado(), aguarda: () => cena.deitar(),
        feito: 'O quadrado virou retângulo, e a seta deitou: foi de 45° para 63°.' },
      { t: 'O capitão seguiu o rumo do mapa. O que deu errado?', nota: 'Pense na seta do quadrado. A reta do capitão estava no mesmo mapa esticado.', opcoes: [
        { t: 'O mapa esticou o mar para os lados e mudou os ângulos', certa: true, explica: 'Isso. A reta deitou, como a seta. O capitão navegou para oeste demais e passou ao sul da ilha.' },
        { t: 'Ele não seguiu a rota mais curta', erro: 'rota-mais-curta', explica: 'É verdade: rumo constante dá uma volta maior. Mesmo assim, com o ângulo certo, ele chega.' },
        { t: 'O norte do mapa não era o do globo', erro: 'norte-da-carta', explica: 'Não. As linhas de norte a sul estão certas. O que mudou foi a inclinação da reta.' }] },
      { t: 'Conserte o mapa: estique também para cima.', nota: 'Pare quando a Islândia, a ilha em rosa, tiver a mesma forma que tem no globo pequeno.', visual: cena.controle('subir', 'Esticar para cima', { ate: 1.35 }),
        aoEntrar: () => cena.islandia(), aguarda: () => cena.subir(),
        feito: 'A seta voltou a 45°. É como aumentar uma foto: se ela cresce igual para os dois lados, nada entorta. Gerardo Mercator, um cartógrafo nascido na atual Bélgica, publicou um mapa com essa regra em 1569.' },
      { t: 'O que o mapa de Mercator conservou?', nota: 'No globo, os dois quadrados são iguais: um no Equador e outro no norte. Compare com os do mapa.', aoEntrar: () => cena.comparar(), opcoes: [
        { t: 'Os ângulos: as duas setas marcam 45°', certa: true, explica: 'Isso. A direção medida no mapa vale no mar. Mas o tamanho mudou: o quadrado do norte ficou com 4 vezes a área do outro.' },
        { t: 'As áreas: os dois quadrados ocupam o mesmo espaço', erro: 'mercator-areas', explica: 'No globo, sim. No mapa, o do norte ficou bem maior que o do Equador.' },
        { t: 'As distâncias: os lados dos dois quadrados têm a mesma medida', erro: 'mercator-distancias', explica: 'No globo, sim. No mapa, os lados do quadrado do norte ficaram 2 vezes maiores.' }] },
      ...(EM ? [{ t: 'Quanto o mapa de Mercator estica?', nota: 'O fator é 1 ÷ cos(latitude). A 60°, dá 2 para cada lado, e 2 × 2 = 4 vezes a área. No polo, o fator não tem limite, e o mapa é cortado antes dele.' }] : []),
      { t: 'Trace a reta de novo, no mapa novo.', nota: 'Toque em Lisboa e arraste até a Terra Nova.', aoEntrar: () => cena.atlantico(), aguarda: () => cena.tracar(),
        feito: 'O rumo mudou: agora é 286°.' },
      { t: 'Ponha a bússola em 286° e solte o navio.', nota: 'Gire a agulha ou digite o número.', visual: cena.bussola(2), aguarda: () => cena.zarpar(2),
        feito: 'Agora ele chega. O mapa conservou os ângulos, e o rumo medido no papel valeu no mar.' },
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
