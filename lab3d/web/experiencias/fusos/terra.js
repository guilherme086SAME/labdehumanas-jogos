// Que horas são lá?: a Terra com o Sol fixo. O dia e a noite saem da hora mundial; as faixas, os limites e a data são pintados por dados reais.
// Escala: 1 unidade = 63,71 km (raio 100). Norte = +Y; longitude 0° = +X; leste para -Z. O Sol não é desenhado: a 11 700 diâmetros da Terra, não caberia na cena. A luz vem da direção real dele, e um aviso diz de que lado.
// Cidades, trem e avião são símbolos de mapa. Nada fica em cima do globo com tamanho de objeto.
import * as THREE from 'three';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { corDaHora } from '../../componentes/fileira-horas.js';
import { lonDoSol } from './tempo.js';

export const R = 100;
const rad = THREE.MathUtils.degToRad, V = (x, y, z) => new THREE.Vector3(x, y, z);
export const naBola = (lat, lon, r = R) => V(Math.cos(rad(lat)) * Math.cos(rad(lon)), Math.sin(rad(lat)), -Math.cos(rad(lat)) * Math.sin(rad(lon))).multiplyScalar(r);
export const daBola = (p) => ({ lat: THREE.MathUtils.radToDeg(Math.asin(THREE.MathUtils.clamp(p.y / p.length(), -1, 1))), lon: THREE.MathUtils.radToDeg(Math.atan2(-p.z, p.x)) });
export const LEGAL = { RO: -4, RR: -4, MT: -4, MS: -4, AM: -4, AC: -5 };   // os outros estados e o DF usam -3
const CORES = { '-2': '#c58bff', '-3': '#ffc24a', '-4': '#4fd0c0', '-5': '#ff8a72' };
export const corDoFuso = (f) => CORES[f] || '#fff';

export async function criarTerra({ tl, lugares }) {
  const cena = new THREE.Scene(); cena.background = new THREE.Color(0x04070f);
  const [mapa, luzes, nuvens] = await Promise.all([tl.loadAsync('../globo/media/terra-4096.webp'), tl.loadAsync('media/luzes-3072.webp'), tl.loadAsync('../globo/media/nuvens-mar.webp')]);
  mapa.colorSpace = THREE.SRGBColorSpace; mapa.anisotropy = 8;
  const U = { uMapa: { value: mapa }, uLuzes: { value: luzes }, uNuvens: { value: nuvens }, uSol: { value: V(1, 0, 0) }, uFaixa: { value: new THREE.Vector3(0, 0, 0) }, uCorFaixa: { value: new THREE.Color(0x5fd4ff) }, uBandas: { value: 0 }, uBordas: { value: 0 }, uDest: { value: new THREE.Vector2(99, 99) }, uDia: { value: 0 }, uCorte: { value: new THREE.Vector2(0, 0) }, uUtc: { value: 0 }, uNoite: { value: 0.3 } };
  const bola = new THREE.Mesh(new THREE.SphereGeometry(R, 160, 96), new THREE.ShaderMaterial({ uniforms: U, toneMapped: false, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 40,
    vertexShader: 'varying vec3 vP, vN; varying vec2 vU; void main(){ vU = uv; vP = position; vN = normalize(normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec3 vP, vN; varying vec2 vU; uniform sampler2D uMapa, uNuvens, uLuzes; uniform vec3 uSol, uFaixa, uCorFaixa; uniform vec2 uDest, uCorte; uniform float uBandas, uBordas, uDia, uUtc, uNoite;
      void main(){ vec3 n = normalize(vN), v = normalize(cameraPosition - vP); float d = dot(n, uSol), lon = degrees(atan(-vP.z, vP.x));
        float mar = texture2D(uNuvens, vU).g; vec3 c = texture2D(uMapa, vU).rgb; c = mix(c * 1.4, c * 1.25 + vec3(0.0, 0.015, 0.035), mar);
        float z = floor((lon + 7.5) / 15.0), par = mod(z, 2.0);
        vec3 tinta = par < 0.5 ? vec3(1.0, 0.72, 0.22) : vec3(0.16, 0.66, 0.78);
        float borda = abs(fract((lon + 7.5) / 15.0 + 0.5) - 0.5) * 15.0, fio = 1.0 - smoothstep(0.10, 0.28, borda);
        c = mix(c, c * tinta * 1.5 + tinta * 0.10, uBandas * 0.75); c = mix(c, vec3(1.0), max(uBandas, uBordas) * fio * 0.9);
        if (abs(z - uDest.x) < 0.5 || abs(z - uDest.y) < 0.5) c = mix(c, vec3(1.0, 0.92, 0.55), 0.38);
        float f = mod(lon - uFaixa.x, 360.0); if (f < uFaixa.y) c = mix(c, uCorFaixa, uFaixa.z);
        vec3 lado = mod(lon - uCorte.x, 360.0) < 180.0 ? vec3(0.34, 0.48, 1.0) : vec3(1.0, 0.60, 0.18); c = mix(c, c * lado * 1.7 + lado * 0.16, uCorte.y);   // data: a leste da linha, um dia; a oeste, o seguinte
        float dia = floor((uUtc + lon / 15.0) / 24.0); c = mix(c, dia < 0.5 ? vec3(0.30, 0.42, 0.85) : vec3(1.0, 0.60, 0.18), uDia * 0.55);
        float claro = smoothstep(-0.10, 0.10, d), escura = 1.0 - smoothstep(0.2, 0.4, uNoite);   // o crepúsculo civil acaba com o Sol 6° abaixo do horizonte
        c *= mix(mix(vec3(uNoite), vec3(0.75, 0.9, 1.35) * uNoite, escura), vec3(mix(0.58 + 0.62 * sqrt(max(d, 0.0)), 0.12 + 1.18 * max(d, 0.0), escura)), claro);
        c += vec3(1.0, 0.76, 0.42) * texture2D(uLuzes, vU).r * 1.1 * escura * (1.0 - smoothstep(-0.10, 0.02, d));   // cidades acesas, só onde é noite
        c = mix(c, vec3(0.35, 0.62, 1.0), pow(1.0 - max(dot(n, v), 0.0), 4.0) * 0.32 * smoothstep(-0.15, 0.35, d));
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }` }));
  const ar = new THREE.Mesh(new THREE.SphereGeometry(R * 1.02, 128, 80), new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec3 vP; void main(){ vec3 d = normalize(vP - cameraPosition); float r = length(cross(cameraPosition, d)) / 100.0;
      gl_FragColor = vec4(vec3(0.28, 0.58, 1.0) * pow(clamp(1.0 - (r - 1.0) / 0.02, 0.0, 1.0), 2.0) * 0.7, 1.0);
      #include <colorspace_fragment>
    }` }));
  cena.add(bola, ar);   // sem estrelas: com a exposição que mostra o lado iluminado da Terra, elas não aparecem

  // ---------- tubos e linhas ----------
  const cor = (c, extra) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false, ...extra });
  const meridiano = (lon, r = R * 1.005, ate = 90) => Array.from({ length: 61 }, (_, i) => naBola(-ate + 2 * ate * i / 60, lon, r));
  const paralelo = (lat, de, ate, r = R * 1.006) => { const n = Math.max(3, Math.ceil(Math.abs(ate - de) / 3)); return Array.from({ length: n + 1 }, (_, i) => naBola(lat, de + (ate - de) * i / n, r)); };
  // linhas de referência: a largura é em pixels, para não engordarem de perto
  const fio = (pts, c, px, extra) => { const s = []; for (let i = 0; i + 1 < pts.length; i++) s.push(...pts[i].toArray(), ...pts[i + 1].toArray()); const o = new LineSegments2(new LineSegmentsGeometry().setPositions(s), new LineMaterial({ color: c, linewidth: px, toneMapped: false, ...extra })); o.frustumCulled = false; return o; };
  const equador = fio(paralelo(0, -180, 180, R * 1.005), 0xffffff, 2.5, { transparent: true, opacity: 0.8 }); cena.add(equador);
  const solar = new THREE.Group(); cena.add(solar);   // gira com a hora: linha do meio-dia e linha da meia-noite
  const linhaMeioDia = fio(meridiano(0, R * 1.005, 88), 0xffd23f, 5), linhaMeiaNoite = fio(meridiano(180, R * 1.005, 88), 0x8fa6ff, 5);
  linhaMeiaNoite.visible = false; solar.add(linhaMeioDia, linhaMeiaNoite);

  // ---------- anel das horas: um mostrador rente ao Equador, parado com a luz; 12h fica no meio do lado claro ----------
  const RA = R * 1.009, PEDACOS = 96, telaA = document.createElement('canvas'); telaA.width = 3072; telaA.height = 104; const pa = telaA.getContext('2d');
  const texA = new THREE.CanvasTexture(telaA); texA.colorSpace = THREE.SRGBColorSpace; texA.anisotropy = 8;
  const geoA = new THREE.BufferGeometry(), posA = new Float32Array((PEDACOS + 1) * 6), uvA = [], idA = [];
  for (let i = 0; i <= PEDACOS; i++) { uvA.push(i / PEDACOS, 0, i / PEDACOS, 1); if (i < PEDACOS) { const k = i * 2; idA.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } }
  geoA.setAttribute('position', new THREE.BufferAttribute(posA, 3)); geoA.setAttribute('uv', new THREE.Float32BufferAttribute(uvA, 2)); geoA.setIndex(idA);
  const anel = new THREE.Mesh(geoA, new THREE.MeshBasicMaterial({ map: texA, side: THREE.DoubleSide, toneMapped: false, transparent: true })); anel.visible = false; anel.frustumCulled = false; cena.add(anel);
  function desenharAnel(marca = null) {   // marca: hora com moldura vermelha
    for (let h = 0; h < 24; h++) { const [fundo, texto] = corDaHora(h), x = h * 128; pa.fillStyle = '#10151f'; pa.fillRect(x, 0, 128, 104); pa.fillStyle = fundo; pa.fillRect(x + 3, 5, 122, 94); pa.fillStyle = texto; pa.font = '800 62px system-ui, sans-serif'; pa.textAlign = 'center'; pa.textBaseline = 'middle'; pa.fillText(h + 'h', x + 64, 55);
      if (h === marca) { pa.strokeStyle = '#ff4a2e'; pa.lineWidth = 13; pa.strokeRect(x + 7, 8, 114, 88); } }
    texA.needsUpdate = true;
  }
  desenharAnel();
  const lerpV = (a, b, k) => a.clone().lerp(b, k), base = (t, y, n) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(t, y, n));
  // k: 0 é o anel em volta da Terra; 1 é a fita reta pousada no alvo { centro (casa das 12h), casa (vetor até a casa vizinha), cam }
  function dobrarAnel(k, lonSol, alvo) {
    const n0 = naBola(0, lonSol, 1), o0 = n0.clone().multiplyScalar(RA), q0 = base(naBola(0, lonSol + 90, 1), V(0, 1, 0), n0), casa0 = RA * rad(15), alt = R * Math.sin(rad(6.1)), q = alvo ? q0.clone().slerp(alvo.giro, k) : q0;
    const o = alvo ? lerpV(o0, alvo.centro, k) : o0, c = alvo ? 1 + (alvo.casa / casa0 - 1) * k : 1, ca = alvo ? 1 + (alvo.alto / (2 * alt) - 1) * k : 1, curva = (1 - k) / RA, p = V(0, 0, 0);
    for (let i = 0; i <= PEDACOS; i++) {
      const s = (i / PEDACOS * 24 - 12.5) * casa0, x = curva > 1e-6 ? Math.sin(curva * s) / curva : s, z = curva > 1e-6 ? (Math.cos(curva * s) - 1) / curva : 0;
      for (const j of [0, 1]) { p.set(x * c, (j ? alt : -alt) * ca, z * c).applyQuaternion(q).add(o); p.toArray(posA, (i * 2 + j) * 3); }
    }
    geoA.attributes.position.needsUpdate = true;
  }

  const grupos = {};   // conjuntos de linhas finas, ligados por nome
  function linhas(nome, listas, c, largura = 2, r = R * 1.004) {
    grupos[nome]?.removeFromParent(); const seg = [];
    for (const l of listas) for (let i = 0; i + 1 < l.length; i++) { if (Math.abs(l[i][0] - l[i + 1][0]) > 90) continue; seg.push(...naBola(l[i][1], l[i][0], r).toArray(), ...naBola(l[i + 1][1], l[i + 1][0], r).toArray()); }
    const o = new LineSegments2(new LineSegmentsGeometry().setPositions(seg), new LineMaterial({ color: c, linewidth: largura, toneMapped: false })); o.frustumCulled = false; grupos[nome] = o; cena.add(o); return o;
  }
  const pares = (a) => { const p = []; for (let i = 0; i < a.length; i += 2) p.push([a[i] / 100, a[i + 1] / 100]); return p; };
  const UF = Object.fromEntries(Object.entries(lugares.uf).map(([k, v]) => [k, v.map(pares)])), PAIS = Object.fromEntries(Object.entries(lugares.pais).map(([k, v]) => [k, v.map(pares)]));
  linhas('estados', Object.values(UF).flat(), 0xffffff, 1.4); grupos.estados.visible = false;
  // contorno de um conjunto de estados: só os trechos que pertencem a um estado só
  const volta = (ufs) => { const c = new Map(); for (const u of ufs) for (const a of UF[u]) a.forEach((p, i) => { const q = a[(i + 1) % a.length], k = [p, q].map(String).sort().join(); if (String(p) !== String(q)) c.set(k, c.has(k) ? null : [p, q]); }); return [...c.values()].filter(Boolean); };
  linhas('brasil', volta(Object.keys(UF)), 0xffffff, 1.6, R * 1.0045); linhas('nordeste', volta(['MA', 'PI', 'CE', 'RN', 'PB', 'PE', 'AL', 'SE', 'BA']), 0xffffff, 3.2, R * 1.0045); grupos.brasil.visible = grupos.nordeste.visible = false;
  for (const [k, v] of Object.entries(PAIS)) { linhas(k, v, 0xffffff, 2.2); grupos[k].visible = false; }
  const dentro = (aneis, lon, lat) => aneis.some((a) => { let d = false; for (let i = 0, j = a.length - 1; i < a.length; j = i++) if ((a[i][1] > lat) !== (a[j][1] > lat) && lon < (a[j][0] - a[i][0]) * (lat - a[i][1]) / (a[j][1] - a[i][1]) + a[i][0]) d = !d; return d; });
  const estadoEm = (lat, lon) => Object.keys(UF).find((k) => dentro(UF[k], lon, lat)) || null;
  const extremos = (k) => { const x = UF[k].flat().map((p) => p[0]); return [Math.min(...x), Math.max(...x)]; };

  // linha internacional da data: a de hoje e a de antes de 2011, que deixava Samoa a leste
  const data = lugares.data.map(pares), pacifico = data.reduce((a, b) => (b.length > a.length ? b : a)), i0 = pacifico.findIndex(([x, y]) => x === -169.4 && y === -5.84), i1 = pacifico.findIndex(([x, y]) => x === -172.5 && y === -15);
  function linhaDaData(k) {   // k: 0 antes de 30/12/2011, 1 depois
    const n = i1 - i0, nova = pacifico.map((p, i) => { if (i <= i0 || i >= i1) return p; const t = (i - i0) / n, a = t < 0.5 ? [-169.4 - 10 * t * 2, -5.84] : [-179.4 + 6.9 * (t * 2 - 1), -5.84 - 9.16 * (t * 2 - 1)]; return [a[0] + (p[0] - a[0]) * k, a[1] + (p[1] - a[1]) * k]; });
    linhas('data', data.map((l) => (l === pacifico ? nova : l)), 0xff5a7a, 5, R * 1.01);
  }

  // ---------- fusos legais do Brasil: um pedaço de esfera com as cores de cada estado ----------
  const CX = [-75, -28], CY = [-35, 7], tela = document.createElement('canvas'); tela.width = 1175; tela.height = 1050; const px = tela.getContext('2d');
  const tex = new THREE.CanvasTexture(tela); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const manta = new THREE.Mesh(new THREE.SphereGeometry(R * 1.002, 48, 48, rad(CX[0] + 180), rad(CX[1] - CX[0]), rad(90 - CY[1]), rad(CY[1] - CY[0])), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.72, depthWrite: false, toneMapped: false }));
  manta.visible = false; cena.add(manta);
  const xy = ([lo, la]) => [(lo - CX[0]) / (CX[1] - CX[0]) * tela.width, (CY[1] - la) / (CY[1] - CY[0]) * tela.height];
  const caminho = (aneis) => { px.beginPath(); for (const a of aneis) { a.forEach((p, i) => px[i ? 'lineTo' : 'moveTo'](...xy(p))); px.closePath(); } };
  const pinta = (aneis, c) => { px.fillStyle = c; caminho(aneis); px.fill(); };
  // modo 'limite': só o Rio Grande do Sul, dividido em lim; modo 'legal': os fusos em vigor
  function pintar(modo, lim = -52.5) {
    px.clearRect(0, 0, tela.width, tela.height);
    if (modo === 'limite') { pinta(UF.RS, CORES['-4']); px.save(); caminho(UF.RS); px.clip(); px.fillStyle = CORES['-3']; const [x] = xy([lim, 0]); px.fillRect(x, 0, tela.width, tela.height); px.fillStyle = '#fff'; px.fillRect(x - 3, 0, 6, tela.height); px.restore(); }
    else {
      for (const k in UF) pinta(UF[k], CORES[LEGAL[k] || -3]);
      px.save(); caminho(UF.AM); px.clip(); px.fillStyle = CORES['-5']; px.beginPath(); [[-69.94, -4.25], [-67.53, -9.59], [-67.5, -14], [-76, -14], [-76, -4.25]].forEach((p, i) => px[i ? 'lineTo' : 'moveTo'](...xy(p))); px.fill(); px.restore();
    }
    tex.needsUpdate = true;
  }
  const legalEm = (lat, lon) => { const k = estadoEm(lat, lon); if (!k) return null; if (k === 'AM' && lat < -4.25 && lon < -69.94 + (lat + 4.25) / (-9.59 + 4.25) * 2.41) return -5; return LEGAL[k] || -3; };

  // ---------- meridiano zero, caminhos no Equador, pinos ----------
  const zero = new THREE.Group(); zero.add(fio(meridiano(0, R * 1.0055, 88), 0x4fd8ff, 5)); zero.visible = false; cena.add(zero);
  // alvo: o meridiano do lugar em que a linha do meio-dia deve parar
  const alvo = new THREE.Group(); alvo.add(fio(meridiano(0, R * 1.005, 88), 0xff6a4d, 4, { transparent: true, opacity: 0.95, dashed: true, dashSize: 3, gapSize: 2.4 })); alvo.children[0].computeLineDistances(); alvo.visible = false; cena.add(alvo);
  const mirar = (lon) => { alvo.visible = lon !== null; if (lon !== null) alvo.rotation.y = rad(lon); };
  const arcos = new THREE.Group(); cena.add(arcos);
  const limpa = (g) => { g.children.forEach((o) => o.geometry.dispose()); g.clear(); };
  const caminhos = (l) => { limpa(arcos); for (const { de, ate, cor: c, lat = 0 } of l) if (Math.abs(ate - de) > 0.5) arcos.add(fio(paralelo(lat, de, ate, R * 1.005), c, 7)); };
  // meridianos escolhidos: uma linha da data em teste, ou os graus de um trecho
  const meridianos = new THREE.Group(); cena.add(meridianos);
  const riscar = (l) => { limpa(meridianos); for (const [lon, c = 0xffffff, px = 2, a = 88] of l) meridianos.add(fio(meridiano(lon, R * 1.0055, a), c, px)); };
  const pinos = new THREE.Group(); cena.add(pinos);
  const pinar = (l) => { limpa(pinos); for (const [la, lo, r = 1.5, c = 0xff3b30] of l) { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), cor(c)); o.position.copy(naBola(la, lo)); pinos.add(o); } };

  // ---------- rotas: linha com largura em pixels, rente ao chão ----------
  let rastros = []; const tirarRastros = () => { for (const o of rastros) { o.removeFromParent(); o.geometry.dispose(); } rastros = []; }, porRastro = (o) => { rastros.push(o); cena.add(o); };
  const entre = (a, b, k) => { const u = naBola(...a, 1), w = naBola(...b, 1), t = u.angleTo(w), q = Math.sin(t); return t < 1e-4 ? u : u.multiplyScalar(Math.sin((1 - k) * t) / q).addScaledVector(w, Math.sin(k * t) / q); };
  const trilho = (a, b, c = 0xffffff, px = 3) => { tirarRastros(); if (a) porRastro(fio(Array.from({ length: 60 }, (_, i) => entre(a, b, i / 59).multiplyScalar(R * 1.004)), c, px)); };
  // rota por vários pontos: pontoEm(k) devolve o lugar depois da parte k do caminho; mantem: as rotas anteriores continuam desenhadas
  function rota(pts, c = 0xffffff, px = 3, mantem = false) {
    const l = pts.flatMap((p, i) => (i + 1 < pts.length ? Array.from({ length: 24 }, (_, j) => entre(p, pts[i + 1], j / 24)) : [naBola(...p, 1)])), soma = [0]; for (let i = 1; i < l.length; i++) soma.push(soma[i - 1] + l[i - 1].angleTo(l[i]));
    if (!mantem) tirarRastros(); porRastro(fio(l.map((p) => p.clone().multiplyScalar(R * 1.004)), c, px));
    return (k) => { const alvo = k * soma.at(-1); let i = soma.findIndex((s) => s >= alvo); i = Math.max(1, i); const t = (alvo - soma[i - 1]) / (soma[i] - soma[i - 1] || 1); return daBola(l[i - 1].clone().lerp(l[i], t)); };
  }

  let decl = 0;
  return {
    cena, U, mirar, anel, desenharAnel, dobrarAnel, riscar, rota, solar, linhaMeioDia, linhaMeiaNoite, zero, equador, grupos, manta, caminhos, pinar, pintar, legalEm, estadoEm, extremos, linhaDaData, trilho, entre,
    declinacao: (v) => { decl = v; },   // latitude em que o Sol passa a pino: 0 no equinócio
    hora(utc, luz = utc) { const l = lonDoSol(luz);   // luz: hora usada só para a posição da luz
      U.uUtc.value = utc; U.uSol.value.copy(naBola(decl, l, 1)); solar.rotation.y = rad(l); },
    passar: (cam) => { for (const o of pinos.children) o.scale.setScalar(Math.min(1, Math.max(0.2, (cam.position.length() - R) / 210))); },
  };
}
