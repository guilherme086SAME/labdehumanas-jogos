// Chamado no mar: as perguntas, em carrossel. Etapas 1 e 2, do 6º ano e do EM. A cena vem de globo.js.
// Conteúdo e erros típicos: notas/design/3d-globo-e-coordenadas.md. Antes de cada pergunta, o aluno já fez aparecer o que precisa para responder.
import { carrossel } from '../../componentes/carrossel.js';
import { termos } from '../../componentes/termos.js';

export function etapas({ EM, tocar, avisar, ate, aviso, falaLat, falaLon, BARCO, cena }) {
  const $ = (id) => document.getElementById(id);
  const TOTAL = 2;
  let certas = 0, total = 0;
  const erros = [];
  const anotar = (erro) => { if (erro && !erros.includes(erro)) erros.push(erro); };
  const marcar = termos({
    latitude: { nome: 'Latitude', cor: '#ff9b8a', formas: ['latitude'], texto: 'Quantos graus um lugar está ao norte ou ao sul do Equador. Vai de 0°, no Equador, a 90°, nos polos.' },
    longitude: { nome: 'Longitude', cor: '#ffb45c', formas: ['longitude'], texto: 'Quantos graus um lugar está a leste ou a oeste de Greenwich. Vai de 0° a 180° para cada lado.' },
    equador: { nome: 'Equador', cor: '#ffd23f', formas: ['Equador'], texto: 'A linha que fica à mesma distância dos dois polos. Separa o norte do sul. A latitude começa nela.' },
    greenwich: { nome: 'Greenwich', cor: '#7fe0ff', formas: ['Greenwich'], texto: 'A linha que vai de polo a polo e passa por Greenwich, em Londres. Separa o leste do oeste. A longitude começa nela.' },
    ...(EM ? {
      paralelo: { nome: 'Paralelo', cor: '#7ee2a0', formas: ['paralelos', 'paralelo'], texto: 'Círculo que dá a volta na Terra na mesma direção do Equador. Todos os pontos dele têm a mesma latitude.' },
      meridiano: { nome: 'Meridiano', cor: '#d3b8ff', formas: ['meridianos', 'meridiano'], texto: 'Meia volta que liga o polo norte ao polo sul. Todos os pontos dele têm a mesma longitude.' },
      hemisferio: { nome: 'Hemisfério', cor: '#f7a8d8', formas: ['hemisférios', 'hemisfério'], texto: 'Metade da Terra. O Equador separa o norte do sul. Greenwich e a linha de 180° separam o ocidental, a oeste, do oriental, a leste.' },
    } : {}),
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
  const radio = (t) => `<p class="radio"><b>Rádio</b> ${t}</p>`;

  // ---------- 1: a latitude ----------
  async function umNumero() {
    passo(1, 'Um número só', 'Você está no centro de resgate. Um barco pede socorro no meio do mar, onde não há rua nem placa.');
    cena.podeUsar({ lat: true, lon: false });
    cena.aoConferir(() => {
      const v = cena.marca.lat;
      if (Math.abs(v - BARCO.lat) <= 1) return;
      aviso(v > 0 ? `Sua linha está ${falaLat(v)}. O rádio disse sul: passe para baixo da linha amarela.` : v === 0 ? 'Sua linha está em cima do Equador. O rádio disse 20° ao sul.' : `Sua linha está ${falaLat(v)}. Faltam ${Math.abs(v - BARCO.lat)}° para ${v > BARCO.lat ? 'baixo' : 'cima'}.`);
    });
    await perguntar([
      { t: 'Marque onde o barco disse que está.', visual: radio('"Estamos a 20 graus ao sul do Equador."'), nota: 'Arraste a linha vermelha até 20° S. A contagem começa na linha amarela, o Equador.',
        aoEntrar: () => tocar('radio', 0.35),
        aguarda: async () => { await ate(() => cena.pronta() && Math.abs(cena.marca.lat - BARCO.lat) <= 1); cena.aoConferir(() => {}); cena.por('lat', BARCO.lat); cena.podeUsar({ lat: false }); },
        feito: 'Isso. Sua linha está 20° ao sul do Equador. Essa medida se chama latitude.' },
      { t: 'Veja por onde essa linha passa.', nota: 'Toque em "Seguir a linha", ou gire você o globo até dar a volta.',
        aoEntrar: () => { cena.zerarVolta(); cena.podeUsar({ seguir: true }); },
        aguarda: () => ate(() => cena.deuVolta() && cena.pronta()), feito: 'A linha deu a volta no mundo.' },
      { t: 'Por quais oceanos ela passa?', opcoes: [
        { t: 'Atlântico, Índico e Pacífico', certa: true, explica: 'Isso. A mesma linha cruza os três.' },
        { t: 'Só o Atlântico', erro: 'linha-curta', explica: 'Não. Ela continua do outro lado da África e do outro lado da América. Siga a linha de novo.' },
        { t: 'Atlântico e Ártico', erro: 'norte-sul', explica: 'Não. O Ártico fica em volta do polo norte. Sua linha está ao sul do Equador.' }] },
      ...(EM ? [{ t: 'O que todos os pontos desse paralelo têm em comum?', opcoes: [
        { t: 'A latitude', certa: true, explica: 'Isso. Todos estão a 20° S. O que muda de um para outro é a longitude.' },
        { t: 'A longitude', erro: 'lat-long', explica: 'Não. A longitude muda ao longo da linha: ela passa a leste e a oeste de Greenwich.' },
        { t: 'O clima', erro: 'latitude-clima', explica: 'Não. A linha passa por deserto na Namíbia e por floresta em Madagascar. A latitude influencia o clima, mas não o decide sozinha.' }] }] : []),
      { t: 'Já dá para mandar o avião?', segue: 'Ir para a etapa 2 ›', opcoes: [
        { t: 'Não. O barco pode estar em qualquer ponto da linha', certa: true, explica: 'Isso. Um número só dá uma linha inteira. Falta outro.' },
        { t: 'Sim. O rádio já disse 20° sul', erro: 'linha-ponto', explica: 'Não. 20° sul é a linha toda, e ela dá a volta no mundo.' },
        { t: 'Sim. É só procurar no Atlântico', erro: 'linha-ponto', explica: 'Não. Entre o Brasil e a África, essa linha tem mais de 5 mil km. É mar demais para procurar.' }] },
    ]);
  }

  // ---------- 2: a longitude, o resgate e o grau ----------
  async function segundoNumero() {
    passo(2, 'O segundo número', 'O barco volta a chamar. Agora ele diz também quanto está para o lado.');
    cena.podeUsar({ lat: false, lon: true, seguir: false, enviar: true }); cena.nomesMar(false); cena.contar('lon'); cena.olhar(4, -8);
    cena.aoErrar((la, lo) => anotar(Math.abs(lo + BARCO.lon) <= 1 ? 'leste-oeste' : Math.abs(lo) <= 1 ? 'sem-longitude' : 'longitude-errada'));
    cena.aoConferir(() => {
      const v = cena.marca.lon; if (Math.abs(v - BARCO.lon) <= 1) return;
      aviso(`Sua linha está ${falaLon(v)}${v ? ' de Greenwich' : ''}. O rádio disse 30° a oeste.`);
    });
    await perguntar([
      { t: 'Marque o lugar e mande o avião.', visual: radio('"20 graus ao sul do Equador, 30 graus a oeste de Greenwich."'), nota: 'Arraste a linha vermelha de pé. A contagem começa na linha azul, Greenwich. O avião vai aonde você marcar.',
        aoEntrar: () => tocar('radio', 0.35),
        aguarda: async () => { await ate(() => cena.resgatado() && cena.pronta()); cena.aoConferir(() => {}); cena.podeUsar({ enviar: false }); },
        feito: 'Você achou o barco: 20° S, 30° O. A segunda medida se chama longitude.' },
      { t: 'O que resolveu o resgate?', aoEntrar: async () => { await cena.voltar(); aviso(); cena.podeUsar({ lon: true }); }, nota: 'Olhe as duas linhas vermelhas no globo.', opcoes: [
        { t: 'As duas linhas se cruzam num ponto só', certa: true, explica: 'Isso. Uma linha dá a volta no mundo. A outra vai de polo a polo. O barco estava no cruzamento.' },
        { t: 'A linha de pé já mostra o lugar sozinha', erro: 'linha-ponto', explica: 'Não. Ela vai do polo norte ao polo sul. Sozinha, também é uma linha inteira.' },
        { t: 'O número 30 é maior que o 20', erro: 'numero-maior', explica: 'Não. O tamanho do número não importa. Importa ter os dois.' }] },
      EM ? { t: 'Em quais hemisférios está o ponto 20° S, 30° O?', opcoes: [
        { t: 'Sul e ocidental', certa: true, explica: 'Isso. Ao sul do Equador e a oeste de Greenwich.' },
        { t: 'Sul e oriental', erro: 'leste-oeste', explica: 'Não. Oriental é o lado leste de Greenwich. O barco está a oeste.' },
        { t: 'Norte e ocidental', erro: 'norte-sul', explica: 'Não. Quem separa o norte do sul é o Equador, e o barco está abaixo dele.' }] }
        : { t: 'Qual linha separa o leste do oeste?', opcoes: [
          { t: 'Greenwich, a azul', certa: true, explica: 'Isso. O barco está do lado oeste dela.' },
          { t: 'O Equador, a amarela', erro: 'greenwich-equador', explica: 'Não. O Equador separa o norte do sul.' },
          { t: 'A linha vermelha do barco', erro: 'greenwich-equador', explica: 'Não. Ela só passa pelo barco. A contagem começa em Greenwich.' }] },
      { t: 'E o que é um grau?', nota: 'Toque em "Ver por dentro". O globo abre até o centro da Terra.', aoEntrar: () => cena.podeUsar({ lon: false, dentro: true }),
        aguarda: () => ate(() => cena.aberta() && cena.pronta()), feito: 'Olhe a parte branca, entre a linha amarela e a vermelha.' },
      { t: 'O que os 20° medem?', segue: 'Terminar ›', opcoes: [
        { t: 'A abertura entre as duas linhas, no centro da Terra', certa: true, explica: EM ? 'Isso. A latitude é um ângulo com vértice no centro da Terra, entre o plano do Equador e o lugar.' : 'Isso. O grau mede uma abertura, chamada ângulo. Por isso serve para qualquer lugar do globo.' },
        { t: 'A distância até o Equador, em quilômetros', erro: 'grau-distancia', explica: 'Não. São 20 graus, e não 20 km. Do barco até o Equador há mais de 2.200 km.' },
        { t: 'A profundidade do mar', erro: 'grau-profundidade', explica: 'Não. O mar é uma camada fina demais para aparecer aqui. A parte branca vai até o centro da Terra.' }] },
    ]);
  }

  return (async () => {
    await umNumero(); await segundoNumero();
    passo(TOTAL, 'Você terminou', 'Agora explore: mude as duas linhas e mande o avião para onde quiser.');
    $('barra').style.width = '100%';
    $('frase').innerHTML = marcar('A latitude diz quanto ao norte ou ao sul do Equador. A longitude diz quanto a leste ou a oeste de Greenwich. Só as duas juntas marcam um ponto.');
    await cena.fecharDentro(); await cena.olhar(-5, -25); cena.aoErrar(() => {}); cena.podeUsar({ lat: true, lon: true, seguir: true, enviar: true, dentro: true }); cena.nomesMar(true);
    avisar('fim', { certas, total, erros });
  })();
}
