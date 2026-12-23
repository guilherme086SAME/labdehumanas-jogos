// Projete o globo, segunda versão: as telas, em carrossel. A cena vem de oficina.js. Desenho: notas/design/3d-projete-o-globo-2.md
import { carrossel } from '../../componentes/carrossel.js';
import { termos } from '../../componentes/termos.js';

export function etapas({ EM, tocar, avisar, cena, de = 1 }) {
  const $ = (id) => document.getElementById(id);
  const TOTAL = EM ? 5 : 4;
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

  // ---------- 3: o mapa dos tamanhos ----------
  const SEM_DEFORMAR = { t: 'Um site anuncia um mapa-múndi plano sem nenhuma deformação. O que você responde?', nota: 'Lembre das tiras do começo: o que você precisou fazer para fechar os vãos?', opcoes: [
    { t: 'Não existe: para virar papel, o globo estica ou rasga', certa: true, explica: 'Isso. Você viu nas tiras: ou ficam vãos, ou o mapa estica.' },
    { t: 'Existe, se ele for feito com imagens de satélite', erro: 'satelite', explica: 'Não. A imagem também mostra uma Terra redonda e passa por uma projeção.' },
    { t: 'Existe: é o que mostra os tamanhos certos', erro: 'areas-sem-deformar', explica: 'Não. Ele acerta os tamanhos, mas você viu a África ficar comprida.' }] };
  async function tamanhos() {
    passo(3, 'O mapa dos tamanhos', 'Agora o pedido vem de uma escola. Ela quer um mapa para comparar o tamanho dos lugares. O de Mercator serve?');
    await cena.tamanhos();
    await perguntar([
      { t: 'Arraste a Groenlândia para cima da África.', nota: 'A Groenlândia é a ilha em azul. A África é o continente em laranja. No globo pequeno, a ilha anda junto, no tamanho de verdade.', aguarda: () => cena.arrastarIlha(),
        feito: 'No mapa, as duas parecem do mesmo tamanho. No globo, cabem 14 Groenlândias na África.' },
      { t: 'Por que a Groenlândia ficou tão grande no mapa?', nota: 'A ilha voltou para o lugar dela. Compare os dois quadrados: no globo, eles são iguais.', aoEntrar: () => cena.voltarIlha(), opcoes: [
        { t: 'Ela fica perto do polo, onde o mapa estica mais', certa: true, explica: 'Isso. A África fica no Equador, onde ele quase não estica.' },
        { t: 'O mapa diminuiu a África', erro: 'africa-diminuiu', explica: 'Não. Olhe o quadrado do Equador: ali, o tamanho quase não muda.' },
        { t: 'O contorno do mapa inclui o mar congelado em volta dela', erro: 'mar-congelado', explica: 'Não. É o mesmo contorno do globo, só com terra firme.' }] },
      { t: 'Aperte o mapa de cima para baixo, até a Groenlândia ficar do tamanho certo.', nota: 'No globo, ela tem 7% do tamanho da África.', visual: cena.controle('apertar', 'Apertar de cima para baixo', { ate: 1.8, passo: 0.01 }),
        aoEntrar: () => cena.apertarInicio(), aguarda: () => cena.apertar(),
        feito: 'Este é o mapa de Gall-Peters. O pastor escocês James Gall o mostrou em 1855. Em 1973, o historiador alemão Arno Peters o apresentou de novo, como um mapa mais justo com a África e a América do Sul.' },
      EM ? { t: 'Por que a escolha entre Mercator e Peters também é uma discussão política?', nota: 'No de Mercator, a Europa e a América do Norte parecem maiores do que são. No de Peters, a África e a América do Sul ganham espaço.', aoEntrar: () => cena.voltarIlha(), opcoes: [
        { t: 'O tamanho no mapa influencia a importância que damos a cada lugar', certa: true, explica: 'Isso. Era o argumento de Peters. Muitos cartógrafos responderam que já havia outros mapas com áreas certas.' },
        { t: 'Só o mapa de Peters usa as medidas corretas dos continentes', erro: 'peters-medidas', explica: 'Não. Os dois partem das mesmas medidas. Muda a regra que leva o globo para o papel.' },
        { t: 'Mercator aumentou a Europa para mostrar o poder dela', erro: 'mercator-intencao', explica: 'Não. A regra aumenta tudo o que está longe do Equador, até a Antártida. Ela foi feita para navegar.' }] }
        : { t: 'Este mapa acertou os tamanhos. O que ele estragou?', nota: 'Compare a África e os quadrados do mapa com os do globo pequeno.', aoEntrar: () => cena.voltarIlha(true), opcoes: [
          { t: 'As formas dos lugares', certa: true, explica: 'Isso. A África ficou comprida, e os quadrados viraram retângulos.' },
          { t: 'O tamanho dos lugares perto do polo', erro: 'peters-polo', explica: 'Não. A Groenlândia agora está na proporção certa.' },
          { t: 'Os paralelos, que deixaram de ser linhas retas', erro: 'peters-paralelos', explica: 'Não. Eles continuam retos. Só o espaço entre eles mudou.' }] },
    ]);
  }

  // ---------- 4: onde o papel encosta ----------
  async function papelEncosta() {
    passo(4, 'Onde o papel encosta', 'Chegaram dois pedidos de mapas menores: um do Ártico, a região em volta do Polo Norte, e outro da Europa.');
    await cena.prepararPapel();
    await perguntar([
      { t: 'Enrole o mapa de Mercator em volta do globo.', visual: cena.botao('Enrolar'), aguarda: () => cena.enrolarPapel(),
        feito: 'Enrolado, ele é um cilindro. A linha vermelha é onde o papel encosta no globo. Ali o mapa não estica nada. Longe dela, ele estica cada vez mais.' },
      { t: 'Escolha o papel para o mapa do Ártico.', nota: 'Experimente os três e fique com o que menos estica. O Ártico está colorido: verde quer dizer que ele quase não estica.', visual: cena.papeis('artico'), aguarda: () => cena.pedido('artico'),
        feito: 'O plano encosta no Polo Norte, bem no meio do Ártico.' },
      { t: 'Agora escolha o papel para o mapa da Europa.', nota: 'No cone, a barra muda o lugar onde ele encosta.', visual: cena.papeis('europa'), aguarda: () => cena.pedido('europa'),
        feito: 'O cone encosta no meio da Europa. O matemático Johann Lambert publicou a regra deste mapa em 1772. Curvar as linhas é ideia mais antiga: Ptolomeu, um estudioso de Alexandria, no Egito, já fazia isso por volta do ano 150.' },
      { t: 'Onde o papel deve encostar?', nota: 'O plano, que toca o polo, serviu para o Ártico. O cone, que tocou a Europa, serviu para a Europa.', opcoes: [
        { t: 'Na região que o mapa vai mostrar', certa: true, explica: 'Isso. Perto do contato, o mapa estica pouco. Pelo papel, a projeção se chama cilíndrica, cônica ou plana (azimutal).' },
        { t: 'No Equador, a maior linha do globo', erro: 'contato-equador', explica: 'Não. Você viu o Ártico no cilindro: longe do Equador, ele estica muito.' },
        { t: 'No polo, onde os meridianos se encontram', erro: 'contato-polo', explica: 'Não. Serve para o Ártico, mas a Europa fica longe do contato.' }] },
      ...(EM ? [] : [SEM_DEFORMAR]),
    ]);
  }

  // ---------- 5: o carimbo (EM) ----------
  async function carimbo() {
    passo(5, 'O carimbo', 'A oficina recebeu quatro mapas sem nome. Um carimbo redondo mostra o que cada um conserva.');
    await cena.globoCarimbo();
    await perguntar([
      { t: 'Carimbe o globo três vezes.', nota: 'Toque nos três pontos que piscam: no Equador, a 45° e a 60° de latitude.', aguarda: () => cena.carimbar(),
        feito: 'No globo, os três círculos são iguais: mesma forma e mesma área.' },
      { t: 'Abra o Mapa A e o Mapa B e siga os seus carimbos.', nota: 'O número diz a área de cada carimbo, comparada com a do carimbo do Equador.', visual: cena.mapasAB(), aguarda: () => cena.verAB(),
        feito: 'No A, eles continuam redondos e crescem. No B, eles perdem a forma, e a área não muda. Troque de mapa quantas vezes quiser.' },
      { t: 'Que tipo de projeção é cada um?', nota: 'Conforme: guarda os ângulos e a forma dos lugares pequenos. Equivalente: guarda as áreas. Equidistante: guarda algumas distâncias.', opcoes: [
        { t: 'A é conforme, e B é equivalente', certa: true, explica: 'Isso. A é o de Mercator e guarda os ângulos. B é o de Gall-Peters e guarda as áreas.' },
        { t: 'A é equivalente, e B é conforme', erro: 'conforme-equivalente', explica: 'Trocou. Equivalente guarda a área: compare o número escrito nos carimbos.' },
        { t: 'A é equidistante, e B é equivalente', erro: 'mercator-equidistante', explica: 'B está certo. Mas em A a distância muda: os carimbos cresceram.' }] },
      { t: 'Este é o Mapa C, o da bandeira da ONU. Meça distâncias nele.', nota: 'Toque em dois pontos. Meça uma vez a partir do Polo Norte e outra entre duas cidades.', visual: cena.medida, aoEntrar: () => cena.mapaC(), aguarda: () => cena.medirDistancias(),
        feito: 'Você já tem uma medida que bate com a do globo e outra que não bate.' },
      { t: 'Que distâncias este mapa conserva?', nota: 'O Polo Norte é o centro do mapa.', opcoes: [
        { t: 'As que partem do centro', certa: true, explica: 'Isso. É uma projeção azimutal equidistante, com centro no Polo Norte.' },
        { t: 'As que ligam dois lugares quaisquer', erro: 'equidistante-todas', explica: 'Não. A medida entre as duas cidades não bateu com a do globo.' },
        { t: 'As que seguem os paralelos', erro: 'equidistante-paralelos', explica: 'Não. Longe do centro, os paralelos ficam compridos demais.' }] },
      { t: 'Abra o Mapa D e siga os carimbos.', nota: 'O geógrafo Arthur Robinson, dos Estados Unidos, criou este mapa em 1963. O atlas escolar do IBGE usa a projeção dele nos planisférios.', visual: cena.botao('Abrir'), aguarda: () => cena.mapaD(),
        feito: 'Desta vez, os carimbos mudam um pouco de forma e um pouco de tamanho.' },
      { t: 'Por que um atlas escolhe este mapa?', nota: 'Compare com o Mapa A, em que o carimbo de 60° ficou com 4 vezes a área, e com o B, em que ele perdeu a forma.', opcoes: [
        { t: 'Ele reparte as deformações e não exagera nenhuma: é afilático', certa: true, explica: 'Isso. Não guarda ângulos, áreas nem distâncias. Os carimbos se chamam indicatrizes de Tissot, nome do matemático francês que teve a ideia no século XIX.' },
        { t: 'Ele guarda as áreas de todos os países: é equivalente', erro: 'robinson-equivalente', explica: 'Não. A área escrita nos carimbos muda.' },
        { t: 'Ele guarda as formas de todos os países: é conforme', erro: 'robinson-conforme', explica: 'Não. Longe do Equador, os carimbos deixam de ser redondos.' }] },
      SEM_DEFORMAR,
    ]);
  }

  return (async () => {
    for (const f of [papel, navegador, tamanhos, papelEncosta, ...(EM ? [carimbo] : [])].slice(de - 1)) await f();
    passo(TOTAL, 'Você terminou', 'Agora explore: gire o globo e mexa no mapa à vontade.');
    $('barra').style.width = '100%';
    $('opcoes').replaceChildren();
    $('frase').innerHTML = marcar(EM ? 'Todo mapa plano deforma alguma coisa: a projeção conforme guarda as formas, e a equivalente guarda as áreas.'
      : 'Todo mapa plano deforma alguma coisa: Mercator guarda as formas, Gall-Peters guarda as áreas.');
    cena.fim();
    window.resultado = { certas, total, erros };
    avisar('fim', { certas, total, erros });
  })();
}
