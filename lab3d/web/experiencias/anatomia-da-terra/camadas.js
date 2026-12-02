// Dados das camadas da Terra. Profundidades em km.
// Fontes:
//  [PREM] Dziewonski, A. M.; Anderson, D. L. Preliminary reference Earth model. Physics of the Earth and Planetary
//         Interiors, 25, p. 297-356, 1981. Fronteiras, densidade e pressão.
//  [ANZ]  Anzellini, S. et al. Melting of iron at Earth's inner core boundary based on fast X-ray diffraction.
//         Science, 340, p. 464-466, 2013. Temperatura na fronteira do núcleo interno (cerca de 6.000 K).
//  [KOLA] Poço superprofundo de Kola (SG-3), Rússia: 12.262 m em 1989, o furo mais fundo já feito.
// Temperaturas abaixo de ~200 km são estimativas (margem de algumas centenas de graus).

export const RAIO_KM = 6371;
export const KOLA_KM = 12.262;

export const CAMADAS = [
  {
    id: 'crosta', nome: 'Crosta', topo: 0, base: 35,
    estado: 'sólida', composicao: 'rochas como o granito (nos continentes) e o basalto (no fundo do mar)',
    densidade: [2.6, 2.9],
    texto: 'A camada onde vivemos. É rocha fria e dura. Tem uns 7 km sob o oceano e até 70 km sob as montanhas; o modelo usa 35 km, a média dos continentes.',
    textoEM: 'Crosta continental (granítica, 30 a 70 km) e oceânica (basáltica, 5 a 10 km). Termina na descontinuidade de Mohorovičić (Moho). Junto com o topo do manto, forma a litosfera rígida.',
  },
  {
    id: 'manto_superior', nome: 'Manto superior', topo: 35, base: 660,
    estado: 'sólido', composicao: 'rocha chamada peridotito, rica em olivina (silicato de magnésio e ferro)',
    densidade: [3.4, 4.0],
    texto: 'Rocha sólida e muito quente. Entre 100 e 350 km de profundidade ela está perto de derreter e se deforma devagar, alguns centímetros por ano. É sobre essa parte que as placas da crosta deslizam.',
    textoEM: 'Inclui a base da litosfera e a astenosfera (≈100 a 350 km), sólida, com fusão parcial pequena e comportamento plástico. Entre 410 e 660 km fica a zona de transição, onde a olivina muda de estrutura cristalina.',
  },
  {
    id: 'manto_inferior', nome: 'Manto inferior', topo: 660, base: 2891,
    estado: 'sólido', composicao: 'minerais de silicato comprimidos (bridgmanita e ferropericlásio)',
    densidade: [4.4, 5.6],
    texto: 'A camada mais grossa da Terra. A rocha é sólida, mas sobe e desce muito devagar: leva centenas de milhões de anos para dar uma volta. Esse movimento ajuda a mover as placas lá em cima.',
    textoEM: 'Sólido, com convecção em estado sólido (fluência) que leva calor do núcleo para a superfície. Na base, a camada D″ e a descontinuidade de Gutenberg (2.891 km) separam o manto do núcleo.',
  },
  {
    id: 'nucleo_externo', nome: 'Núcleo externo', topo: 2891, base: 5150,
    estado: 'líquido', composicao: 'ferro e níquel derretidos, com um pouco de enxofre e oxigênio',
    densidade: [9.9, 12.2],
    texto: 'A única camada líquida da Terra: metal derretido. O ferro líquido se mexe sem parar, e esse movimento cria o campo magnético que faz a bússola apontar para o norte.',
    textoEM: 'Líquido: as ondas sísmicas S, que não atravessam líquidos, não passam por ele. A convecção do ferro líquido mantém o geodínamo, origem do campo magnético terrestre.',
  },
  {
    id: 'nucleo_interno', nome: 'Núcleo interno', topo: 5150, base: 6371,
    estado: 'sólido', composicao: 'ferro e níquel',
    densidade: [12.8, 13.1],
    texto: 'Uma bola de metal com 2.442 km de diâmetro, 70% do tamanho da Lua. É o lugar mais quente da Terra e, mesmo assim, é sólido: a pressão é tão grande que o ferro não consegue derreter.',
    textoEM: 'Sólido apesar de ~5.700 °C, porque a pressão (330 a 364 GPa) eleva o ponto de fusão do ferro. A fronteira com o núcleo externo é a descontinuidade de Lehmann (5.150 km).',
  },
];

// Pressão em GPa nas profundidades do PREM (interpolação linear entre os pontos: valor aproximado).
const PRESSAO = [[0, 0], [35, 1.0], [100, 3.1], [400, 13.4], [660, 23.8], [2891, 135.8], [5150, 328.9], [6371, 363.9]];
// Temperatura em °C (estimativas).
const TEMPERATURA = [[0, 15], [35, 600], [100, 1300], [410, 1500], [660, 1600], [2700, 2300], [2891, 3700], [5150, 5700], [6371, 5800]];

function interpolar(tabela, p) {
  for (let i = 1; i < tabela.length; i++) {
    const [p0, v0] = tabela[i - 1], [p1, v1] = tabela[i];
    if (p <= p1) return v0 + (v1 - v0) * (p - p0) / (p1 - p0);
  }
  return tabela[tabela.length - 1][1];
}

export function camadaEm(prof) {
  return CAMADAS.find((c) => prof <= c.base) || CAMADAS[CAMADAS.length - 1];
}

export function dadosEm(prof) {
  prof = Math.max(0, Math.min(RAIO_KM, prof));
  const c = camadaEm(prof);
  const f = (prof - c.topo) / (c.base - c.topo);
  return {
    prof,
    camada: c,
    temperatura: interpolar(TEMPERATURA, prof),
    pressaoGPa: interpolar(PRESSAO, prof),
    densidade: c.densidade[0] + (c.densidade[1] - c.densidade[0]) * f,
  };
}

// Para o shader: temperatura em pontos igualmente espaçados (textura de 1 linha).
export function tabelaTemperatura(n = 256) {
  return Array.from({ length: n }, (_, i) => interpolar(TEMPERATURA, (i / (n - 1)) * RAIO_KM));
}
