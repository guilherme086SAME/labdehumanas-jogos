// Chamado no mar: as perguntas, em carrossel. Quatro etapas no 6º ano e cinco no EM. A cena vem de globo.js.
// Conteúdo e erros típicos: notas/design/3d-globo-e-coordenadas.md. Antes de cada pergunta, o aluno já fez aparecer o que precisa para responder.
import { carrossel } from '../../componentes/carrossel.js';
import { termos } from '../../componentes/termos.js';

export function etapas({ EM, tocar, avisar, ate, aviso, falaLat, falaLon, textoLat, textoLon, BARCO, cena, de = 1 }) {
  const $ = (id) => document.getElementById(id);
  const TOTAL = EM ? 5 : 4;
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
    cena.aoErrar((la, lo) => void anotar(Math.abs(lo + BARCO.lon) <= 1 ? 'leste-oeste' : Math.abs(lo) <= 1 ? 'sem-longitude' : 'longitude-errada'));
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
      { t: 'O que os 20° medem?', segue: 'Ir para a etapa 3 ›', opcoes: [
        { t: 'A abertura entre as duas linhas, no centro da Terra', certa: true, explica: EM ? 'Isso. A latitude é um ângulo com vértice no centro da Terra, entre o plano do Equador e o lugar.' : 'Isso. O grau mede uma abertura, chamada ângulo. Por isso serve para qualquer lugar do globo.' },
        { t: 'A distância até o Equador, em quilômetros', erro: 'grau-distancia', explica: 'Não. São 20 graus, e não 20 km. Do barco até o Equador há mais de 2.200 km.' },
        { t: 'A profundidade do mar', erro: 'grau-profundidade', explica: 'Não. O mar é uma camada fina demais para aparecer aqui. A parte branca vai até o centro da Terra.' }] },
    ]);
  }

  // ---------- 3: as letras ----------
  const LUGARES = [[-20, -30, 'Barco'], [20, -30, 'Atlântico Norte'], [20, 30, 'Saara, no Sudão'], [-20, 30, 'Zimbábue']].map(([lat, lon, nome]) => ({ lat, lon, nome }));
  async function asLetras() {
    passo(3, 'As letras', 'Cada número vem com uma letra: N, S, L ou O. Veja o que acontece quando ela muda.');
    await cena.fecharDentro();
    const vistos = new Set();
    const olhar = () => {
      const p = LUGARES.find((l) => l.lat === cena.marca.lat && l.lon === cena.marca.lon); if (!p) return;
      vistos.add(p); cena.pinos([...vistos]); aviso(`${textoLat(p.lat)}, ${textoLon(p.lon)}: ${p === LUGARES[0] ? 'o barco' : p.nome}.`, 'certo');
    };
    cena.podeUsar({ lat: false, lon: false, dentro: false }); cena.podeUsar({ mostraLon: true }); cena.contar(''); cena.alcas([0, 46]); cena.letras(true);
    cena.por('lat', -20); cena.por('lon', -30); cena.aoConferir(olhar); olhar(); cena.olhar(4, 0);
    await perguntar([
      { t: 'Troque só as letras.', nota: 'Toque em S, N, O e L, ao lado dos números. O 20 e o 30 não mudam. Passe por quatro lugares.',
        aguarda: () => ate(() => vistos.size === 4), feito: 'Com os mesmos números, você passou por quatro lugares.' },
      { t: 'O avião foi parar no Sudão. O que estava errado?', nota: 'O barco está em 20° S, 30° O. Compare com o lugar do avião.',
        aoEntrar: async () => { cena.letras(false); cena.aoConferir(() => {}); cena.por('lat', 20); cena.por('lon', 30); await cena.voarAte(20, 30); }, opcoes: [
          { t: 'As duas letras', certa: true, explica: 'Isso. O avião recebeu 20° N, 30° L. As duas letras estavam trocadas.' },
          { t: 'Só a letra da latitude', erro: 'norte-sul', explica: 'Não. Com 20° N, 30° O, ele estaria no Atlântico Norte. Veja a marca no globo.' },
          { t: 'Só a letra da longitude', erro: 'leste-oeste', explica: 'Não. Com 20° S, 30° L, ele estaria no Zimbábue. Veja a marca no globo.' }] },
      { t: 'Qual letra serve para o Brasil inteiro?', nota: 'Olhe o Brasil, a linha amarela e a linha azul.', segue: 'Ir para a etapa 4 ›',
        aoEntrar: async () => { cena.semAviao(); cena.pinos([]); aviso(); cena.esconder(true); cena.por('lat', 0); cena.por('lon', 0); await cena.olhar(-4, -38); }, opcoes: [
          { t: 'O, de oeste', certa: true, explica: 'Isso. O Brasil todo fica a oeste de Greenwich.' },
          { t: 'S, de sul', erro: 'brasil-sul', explica: 'Não. O Equador corta o norte do Brasil. Uma parte de Roraima, do Amapá, do Amazonas e do Pará fica acima dele.' },
          { t: 'N, de norte', erro: 'norte-sul', explica: 'Não. A maior parte do Brasil fica abaixo do Equador.' }] },
    ]);
  }

  // ---------- 4: sozinho ----------
  const POA = { lat: -30, lon: -51, nome: 'Porto Alegre' };
  async function sozinho() {
    passo(4, 'Sozinho', 'Outro barco chama. Agora não há dica: confira a letra e o número antes de mandar o avião.');
    cena.esconder(false); cena.chamado(1, -29); cena.alcas(null); cena.contar(''); cena.por('lat', -10); cena.por('lon', 10); cena.podeUsar({ lat: true, lon: true, enviar: true });
    cena.aoErrar((la, lo) => {   // o que foi trocado, depois do voo
      const perto = (a, b) => Math.abs(a - b) <= 1, A = Math.abs(la), O = Math.abs(lo);
      const [erro, dica] = perto(A, 29) && perto(O, 1) ? ['lat-long', 'Você trocou a latitude com a longitude.'] : perto(A, 1) && perto(O, 29) ? (la <= 0 && lo > 0 ? ['duas-letras', 'Confira as duas letras.'] : la <= 0 ? ['norte-sul', 'Confira a letra da latitude.'] : ['leste-oeste', 'Confira a letra da longitude.'])
        : perto(lo, BARCO.lon) ? ['latitude-errada', 'A longitude está certa. Confira a latitude.'] : perto(la, BARCO.lat) && la > 0 ? ['longitude-errada', 'A latitude está certa. Confira a longitude.'] : ['posicao-errada', 'Confira os dois números.'];
      anotar(erro); return `O rádio disse 1° N, 29° O. ${dica}`;
    });
    let tocou = false;
    await perguntar([
      { t: 'Marque e mande o avião.', visual: radio('"Posição: 1 grau norte, 29 graus oeste."'), nota: 'Arraste as duas linhas ou digite os números.', aoEntrar: () => tocar('radio', 0.35),
        aguarda: async () => { await ate(() => cena.resgatado() && cena.pronta()); cena.podeUsar({ enviar: false, lat: false, lon: false }); },
        feito: 'Você achou o barco sozinho. Ele estava perto do Arquipélago de São Pedro e São Paulo, ilhas do Brasil a cerca de mil quilômetros de Natal.' },
      { t: 'Agora leia uma posição.', nota: 'Toque em Porto Alegre, no globo.',
        aoEntrar: async () => { await cena.voltar(); aviso(); cena.esconder(true); cena.por('lat', 0); cena.por('lon', 0); cena.pinos([{ ...POA, tocar: () => { if (tocou) return; tocou = true; tocar('select_001'); } }]); cena.olhar(-8, -30); },
        aguarda: async () => { await ate(() => tocou); cena.pinos([POA]); cena.podeUsar({ mostraLon: true }); cena.por('lat', POA.lat); cena.por('lon', POA.lon); cena.contar('ambas'); },
        feito: 'As linhas brancas mostram a contagem. Cada bolinha vale 10 graus.' },
      { t: 'Qual é a posição de Porto Alegre?', nota: 'Conte as bolinhas a partir da linha amarela e a partir da linha azul.', segue: EM ? 'Ir para a etapa 5 ›' : 'Terminar ›', opcoes: [
        { t: '30° S, 51° O', certa: true, explica: 'Isso. São 30° ao sul do Equador e 51° a oeste de Greenwich.' },
        { t: '51° S, 30° O', erro: 'lat-long', explica: 'Não. Você trocou as duas. Do Equador até a cidade há três bolinhas: 30°.' },
        { t: '30° S, 51° L', erro: 'leste-oeste', explica: 'Não. Os números estão certos. A cidade fica à esquerda da linha azul, a oeste.' }] },
    ]);
    cena.esconder(false); cena.pinos([]); cena.contar('');
  }

  // ---------- 5: precisão (só EM) ----------
  async function precisao() {
    passo(5, 'Precisão', 'Um grau é grande demais para achar um barco. Por isso ele se divide em minutos e segundos.');
    cena.esconder(true); cena.podeUsar({ lat: false, lon: false, precisao: true });
    let polo = false;
    await perguntar([
      { t: 'Veja o tamanho da busca.', nota: '1 grau tem 60 minutos. 1 minuto tem 60 segundos. Toque em 1 grau, 1 minuto e 1 segundo.', aguarda: () => ate(() => cena.buscas() === 3 && cena.pronta()), feito: 'De 111 km para 31 m. Com segundos, o avião chega direto ao barco.' },
      { t: 'O rádio diz 0° 55′ N. O que são os 55 minutos?', opcoes: [
        { t: '55 partes de um grau dividido em 60', certa: true, explica: 'Isso. Falta pouco para 1 grau, que tem 60 minutos.' },
        { t: 'O tempo de voo até o barco', erro: 'minuto-tempo', explica: 'Não. Aqui o minuto mede ângulo. O nome é igual porque a hora também se divide em 60.' },
        { t: '55 quilômetros', erro: 'minuto-km', explica: 'Não. Cada minuto de latitude vale 1,85 km. São 55 × 1,85, cerca de 102 km.' }] },
      { t: 'Quanto é 0° 30′ em graus com vírgula?', nota: 'Divida os minutos por 60.', opcoes: [
        { t: '0,5°', certa: true, explica: 'Isso. 30 ÷ 60 = 0,5. Trinta minutos são meio grau.' },
        { t: '0,3°', erro: 'minuto-decimal', explica: 'Não. O grau se divide em 60, e não em 100. Faça 30 ÷ 60.' },
        { t: '30°', erro: 'minuto-grau', explica: 'Não. Trinta minutos são menos que 1 grau. Faça 30 ÷ 60.' }] },
      { t: 'Leve a linha do Equador até um polo.', nota: 'Os meridianos lilás estão a 10 graus um do outro. Veja o que acontece com 1 grau de longitude.',
        aoEntrar: async () => { await cena.voltar(); aviso(); cena.podeUsar({ precisao: false, lat: true, lon: false }); cena.esconder(false); cena.contar(''); cena.alcas([-12, 0]); cena.largura(true); cena.por('lat', 0); await cena.olhar(22, -35); },
        aguarda: () => ate(() => { polo ||= Math.abs(cena.marca.lat) >= 87; return polo && cena.pronta(); }), feito: 'No Equador, 1° de longitude tem 111 km. No polo, os meridianos se encontram, e sobra zero.' },
      { t: 'Quanto vale 1° de longitude em Porto Alegre, a 30° S?', nota: 'Leve a linha até 30° S e leia.', opcoes: [
        { t: 'Cerca de 96 km', certa: true, explica: 'Isso. Quanto mais longe do Equador, mais perto um meridiano fica do outro.' },
        { t: '111 km, como no Equador', erro: 'grau-longitude-fixo', explica: 'Não. Os meridianos se aproximam até os polos. Leve a linha até 30° S e leia o número.' },
        { t: 'Cerca de 30 km', erro: 'latitude-km', explica: 'Não. 30 é a latitude, em graus. Leve a linha até 30° S e leia o número.' }] },
      { t: 'Qual é a distância norte-sul entre Porto Alegre e Manaus?', nota: 'Entre dois paralelos, 1° de latitude vale cerca de 111 km em qualquer lugar. Primeiro ache a diferença em graus. Depois multiplique.', segue: 'Terminar ›',
        aoEntrar: async () => { cena.largura(false); cena.podeUsar({ lat: false }); cena.esconder(true); cena.por('lat', 0); cena.pinos([{ ...POA, nome: 'Porto Alegre, 30° S' }, { lat: -3, lon: -60, nome: 'Manaus, 3° S' }]); await cena.olhar(-12, -50); }, opcoes: [
          { t: 'Cerca de 3.000 km', certa: true, explica: 'Isso. 30° − 3° = 27°, e 27 × 111 dá quase 3.000 km.' },
          { t: 'Cerca de 3.700 km', erro: 'soma-latitudes', explica: 'Não. Você somou: 30 + 3. As duas cidades estão ao sul do Equador, então é preciso diminuir: 30 − 3.' },
          { t: '27 km', erro: 'grau-distancia', explica: 'Não. 27 é a diferença em graus. Falta multiplicar por 111 km.' }] },
    ]);
    cena.pinos([]); cena.esconder(false); cena.alcas(null);
  }

  return (async () => {
    for (const f of [umNumero, segundoNumero, asLetras, sozinho, ...(EM ? [precisao] : [])].slice(de - 1)) await f();
    passo(TOTAL, 'Você terminou', 'Agora explore: mude as duas linhas e mande o avião para onde quiser.');
    $('barra').style.width = '100%';
    $('frase').innerHTML = marcar('A latitude diz quanto ao norte ou ao sul do Equador. A longitude diz quanto a leste ou a oeste de Greenwich. Só as duas juntas marcam um ponto.');
    cena.por('lat', BARCO.lat); cena.por('lon', BARCO.lon); cena.contar('lon'); await cena.olhar(-5, -25); cena.aoErrar(() => {}); cena.podeUsar({ lat: true, lon: true, seguir: true, enviar: true, dentro: true }); cena.nomesMar(true);
    avisar('fim', { certas, total, erros });
  })();
}
