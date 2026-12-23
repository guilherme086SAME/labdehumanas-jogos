// Que horas são lá?: a Terra com o Sol fixo. O dia e a noite saem da hora mundial; as faixas, os limites e a data são pintados por dados reais.
// Escala: 1 unidade = 63,71 km (raio 100). Norte = +Y; longitude 0° = +X; leste para -Z. O Sol fica sobre o Equador (dia de equinócio), perto demais e grande demais: fora de escala.
import * as THREE from 'three';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { lonDoSol } from './tempo.js';

export const R = 100;
const rad = THREE.MathUtils.degToRad, V = (x, y, z) => new THREE.Vector3(x, y, z);
export const naBola = (lat, lon, r = R) => V(Math.cos(rad(lat)) * Math.cos(rad(lon)), Math.sin(rad(lat)), -Math.cos(rad(lat)) * Math.sin(rad(lon))).multiplyScalar(r);
export const daBola = (p) => ({ lat: THREE.MathUtils.radToDeg(Math.asin(THREE.MathUtils.clamp(p.y / p.length(), -1, 1))), lon: THREE.MathUtils.radToDeg(Math.atan2(-p.z, p.x)) });
export const LEGAL = { RO: -4, RR: -4, MT: -4, MS: -4, AM: -4, AC: -5 };   // os outros estados e o DF usam -3
const CORES = { '-2': '#c58bff', '-3': '#ffc24a', '-4': '#4fd0c0', '-5': '#ff8a72' };
export const corDoFuso = (f) => CORES[f] || '#fff';

export async function criarTerra({ tl, gl, lugares }) {
  const cena = new THREE.Scene(); cena.background = new THREE.Color(0x04070f);
  const [mapa, nuvens, modelo, trem, huArq, rosto] = await Promise.all([tl.loadAsync('../globo/media/terra-4096.webp'), tl.loadAsync('../globo/media/nuvens-mar.webp'), gl.loadAsync('../globo/media/resgate.glb'), gl.loadAsync('media/trem.glb'),
    gl.loadAsync('../../modelos/hu-parado.glb'), tl.loadAsync('../../modelos/hu-rosto-1.webp')]);
  mapa.colorSpace = rosto.colorSpace = THREE.SRGBColorSpace; mapa.anisotropy = 8; rosto.flipY = false;
  const ceu = new THREE.HemisphereLight(0xffffff, 0x8899bb, 1.6), luz = new THREE.DirectionalLight(0xffffff, 2.6); cena.add(ceu, luz);
  const U = { uMapa: { value: mapa }, uNuvens: { value: nuvens }, uSol: { value: V(1, 0, 0) }, uFaixa: { value: new THREE.Vector3(0, 0, 0) }, uBandas: { value: 0 }, uDest: { value: 99 }, uDia: { value: 0 }, uUtc: { value: 0 }, uNoite: { value: 0.3 } };
  const bola = new THREE.Mesh(new THREE.SphereGeometry(R, 160, 96), new THREE.ShaderMaterial({ uniforms: U, toneMapped: false,
    vertexShader: 'varying vec3 vP, vN; varying vec2 vU; void main(){ vU = uv; vP = position; vN = normalize(normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec3 vP, vN; varying vec2 vU; uniform sampler2D uMapa, uNuvens; uniform vec3 uSol, uFaixa; uniform float uBandas, uDest, uDia, uUtc, uNoite;
      void main(){ vec3 n = normalize(vN), v = normalize(cameraPosition - vP); float d = dot(n, uSol), lon = degrees(atan(-vP.z, vP.x));
        float mar = texture2D(uNuvens, vU).g; vec3 c = texture2D(uMapa, vU).rgb; c = mix(c * 1.4, c * 1.25 + vec3(0.0, 0.015, 0.035), mar);
        float z = floor((lon + 7.5) / 15.0), par = mod(z, 2.0);
        vec3 tinta = par < 0.5 ? vec3(1.0, 0.72, 0.22) : vec3(0.16, 0.66, 0.78);
        float borda = abs(fract((lon + 7.5) / 15.0 + 0.5) - 0.5) * 15.0, fio = 1.0 - smoothstep(0.10, 0.28, borda);
        c = mix(c, tinta, uBandas * 0.34); c = mix(c, vec3(1.0), uBandas * fio * 0.9);
        if (abs(z - uDest) < 0.5) c = mix(c, vec3(1.0, 0.92, 0.55), 0.35);
        float f = mod(lon - uFaixa.x, 360.0); if (f < uFaixa.y) c = mix(c, vec3(1.0, 0.45, 0.30), uFaixa.z);
        float dia = floor((uUtc + lon / 15.0) / 24.0); c = mix(c, dia < 0.5 ? vec3(0.30, 0.42, 0.85) : vec3(1.0, 0.60, 0.18), uDia * 0.55);
        c *= mix(uNoite, 1.12, smoothstep(-0.10, 0.22, d));
        c = mix(c, vec3(0.35, 0.62, 1.0), pow(1.0 - max(dot(n, v), 0.0), 3.0) * 0.5 * smoothstep(-0.4, 0.4, d));
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }` }));
  const ar = new THREE.Mesh(new THREE.SphereGeometry(R * 1.07, 96, 60), new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec3 vP; void main(){ vec3 d = normalize(vP - cameraPosition); float r = length(cross(cameraPosition, d)) / 100.0;
      gl_FragColor = vec4(vec3(0.28, 0.58, 1.0) * pow(clamp(1.0 - (r - 1.0) / 0.07, 0.0, 1.0), 3.0) * 0.6, 1.0);
      #include <colorspace_fragment>
    }` }));
  const est = new Float32Array(1400 * 3);
  for (let i = 0; i < 1400; i++) { const z = Math.random() * 2 - 1, a = Math.random() * 6.283, q = Math.sqrt(1 - z * z); est.set([q * Math.cos(a) * 1500, z * 1500, q * Math.sin(a) * 1500], i * 3); }
  const eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.BufferAttribute(est, 3));
  cena.add(bola, ar, new THREE.Points(eg, new THREE.PointsMaterial({ color: 0xaebbd6, size: 1.3, sizeAttenuation: false, toneMapped: false })));

  // ---------- tubos e linhas ----------
  const cor = (c, extra) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false, ...extra });
  const tubo = (pts, r, m) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), Math.max(8, pts.length * 2), r, 8), m);
  const meridiano = (lon, r = R * 1.012, ate = 90) => Array.from({ length: 61 }, (_, i) => naBola(-ate + 2 * ate * i / 60, lon, r));
  const paralelo = (lat, de, ate, r = R * 1.014) => { const n = Math.max(3, Math.ceil(Math.abs(ate - de) / 3)); return Array.from({ length: n + 1 }, (_, i) => naBola(lat, de + (ate - de) * i / n, r)); };
  // linhas de referência: a largura é em pixels, para não engordarem de perto
  const fio = (pts, c, px, extra) => { const s = []; for (let i = 0; i + 1 < pts.length; i++) s.push(...pts[i].toArray(), ...pts[i + 1].toArray()); const o = new LineSegments2(new LineSegmentsGeometry().setPositions(s), new LineMaterial({ color: c, linewidth: px, toneMapped: false, ...extra })); o.frustumCulled = false; return o; };
  const equador = fio(paralelo(0, -180, 180, R * 1.008), 0xffffff, 2.5, { transparent: true, opacity: 0.8 }); cena.add(equador);
  const solar = new THREE.Group(); cena.add(solar);   // gira com a hora: Sol, linha do meio-dia e linha da meia-noite
  const linhaMeioDia = fio(meridiano(0, R * 1.013, 88), 0xffd23f, 6), linhaMeiaNoite = fio(meridiano(180, R * 1.013, 88), 0x8fa6ff, 6), sol = new THREE.Mesh(new THREE.SphereGeometry(9, 32, 20), cor(0xfff1b8));
  const halo = new THREE.Mesh(new THREE.SphereGeometry(20, 32, 20), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec3 vN, vV; void main(){ vec4 q = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-q.xyz); gl_Position = projectionMatrix * q; }',
    fragmentShader: 'varying vec3 vN, vV; void main(){ gl_FragColor = vec4(vec3(1.0, 0.78, 0.35) * pow(max(dot(vN, vV), 0.0), 3.0) * 0.8, 1.0); }' }));
  sol.position.set(R * 1.5, 0, 0); halo.position.copy(sol.position); linhaMeiaNoite.visible = false; solar.add(linhaMeioDia, linhaMeiaNoite, sol, halo);

  const grupos = {};   // conjuntos de linhas finas, ligados por nome
  function linhas(nome, listas, c, largura = 2, r = R * 1.004) {
    grupos[nome]?.removeFromParent(); const seg = [];
    for (const l of listas) for (let i = 0; i + 1 < l.length; i++) { if (Math.abs(l[i][0] - l[i + 1][0]) > 90) continue; seg.push(...naBola(l[i][1], l[i][0], r).toArray(), ...naBola(l[i + 1][1], l[i + 1][0], r).toArray()); }
    const o = new LineSegments2(new LineSegmentsGeometry().setPositions(seg), new LineMaterial({ color: c, linewidth: largura, toneMapped: false })); o.frustumCulled = false; grupos[nome] = o; cena.add(o); return o;
  }
  const pares = (a) => { const p = []; for (let i = 0; i < a.length; i += 2) p.push([a[i] / 100, a[i + 1] / 100]); return p; };
  const UF = Object.fromEntries(Object.entries(lugares.uf).map(([k, v]) => [k, v.map(pares)])), PAIS = Object.fromEntries(Object.entries(lugares.pais).map(([k, v]) => [k, v.map(pares)]));
  linhas('estados', Object.values(UF).flat(), 0xffffff, 1.4); grupos.estados.visible = false;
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
  const zero = new THREE.Group(); zero.add(fio(meridiano(0, R * 1.014, 88), 0x4fd8ff, 5)); zero.visible = false; cena.add(zero);
  const arcos = new THREE.Group(); cena.add(arcos);
  const limpa = (g) => { g.children.forEach((o) => o.geometry.dispose()); g.clear(); };
  const caminhos = (l) => { limpa(arcos); for (const { de, ate, cor: c, lat = 0 } of l) if (Math.abs(ate - de) > 0.5) arcos.add(tubo(paralelo(lat, de, ate, R * 1.022), 1.1, cor(c))); };
  const pinos = new THREE.Group(); cena.add(pinos);
  const pinar = (l) => { limpa(pinos); for (const [la, lo, r = 1.5, c = 0xff3b30] of l) { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), cor(c)); o.position.copy(naBola(la, lo, R * 1.008)); pinos.add(o); } };

  // ---------- o Hu nas cidades, com a sombra projetada no chão de cada uma ----------
  const huBase = huArq.scene; huBase.traverse((o) => { if (o.isMesh) for (const t of [o.material].flat()) if (t.name.startsWith('rosto')) { t.map = t.emissiveMap = rosto; t.emissive.set(0xffffff); t.emissiveIntensity = 0.25; } });
  const cx = new THREE.Box3().setFromObject(huBase), ALT = 11, s = ALT / (cx.max.y - cx.min.y); huBase.scale.setScalar(s); huBase.position.set(-(cx.min.x + cx.max.x) / 2 * s, -cx.min.y * s, -(cx.min.z + cx.max.z) / 2 * s);
  const escuro = new THREE.MeshBasicMaterial({ color: 0x05070c, toneMapped: false, transparent: true, opacity: 0.62, depthWrite: false, stencilWrite: false }), hus = [];
  function porHu(lat, lon) {
    const g = new THREE.Group(), cima = naBola(lat, lon, 1), leste = V(-Math.sin(rad(lon)), 0, -Math.cos(rad(lon))), sul = leste.clone().cross(cima); g.matrixAutoUpdate = false;
    g.matrix.makeBasis(leste, cima, sul).setPosition(naBola(lat, lon, R * 1.004)); g.add(huBase.clone());
    const pele = huBase.clone(); pele.traverse((o) => { if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map(() => escuro) : escuro; });
    const sombra = new THREE.Group(); sombra.matrixAutoUpdate = false; sombra.add(pele); g.add(sombra); cena.add(g); hus.push({ g, sombra, leste, cima, sul });
  }
  const semHu = () => { hus.forEach((h) => h.g.removeFromParent()); hus.length = 0; };
  const sombrear = () => { for (const h of hus) { const d = U.uSol.value, y = d.dot(h.cima); h.sombra.visible = y > 0.12; if (y <= 0.12) continue; const kx = -d.dot(h.leste) / y, kz = -d.dot(h.sul) / y, lim = Math.min(1, 3 / Math.hypot(kx, kz)); h.sombra.matrix.set(1, kx * lim, 0, 0, 0, 0, 0, 0.12, 0, kz * lim, 1, 0, 0, 0, 0, 1); } };

  // ---------- trem e avião, muito maiores do que são ----------
  const veiculo = (o, e) => { o.scale.setScalar(e); const g = new THREE.Group(); g.add(o); g.visible = false; g.matrixAutoUpdate = false; cena.add(g); return g; };
  const tremObj = trem.scene; const caixaTrem = new THREE.Box3().setFromObject(tremObj); tremObj.position.z = -(caixaTrem.min.z + caixaTrem.max.z) / 2 * 0.2; const vTrem = veiculo(tremObj, 0.2);
  const aviaoObj = modelo.scene.getObjectByName('aviao').clone(); aviaoObj.position.set(0, 0, 0); const vAviao = veiculo(aviaoObj, 0.5), helices = ['helice_e', 'helice_d'].map((n) => aviaoObj.getObjectByName(n));
  let rastro = null;
  const entre = (a, b, k) => { const u = naBola(...a, 1), w = naBola(...b, 1), t = u.angleTo(w), q = Math.sin(t); return t < 1e-4 ? u : u.multiplyScalar(Math.sin((1 - k) * t) / q).addScaledVector(w, Math.sin(k * t) / q); };
  function mover(v, a, b, k, alto, frente) {   // frente: 1 se o modelo olha para +Z, -1 se olha para -Z
    const p = entre(a, b, k), f = entre(a, b, Math.min(1, k + 0.01)).sub(entre(a, b, Math.max(0, k - 0.01))).projectOnPlane(p).normalize().multiplyScalar(frente);
    v.matrix.makeBasis(p.clone().cross(f).normalize(), p.clone(), f).setPosition(p.clone().multiplyScalar(alto)); v.visible = true;
  }
  const trilho = (a, b, c = 0xffffff, r = 0.35) => { rastro?.removeFromParent(); rastro = a && tubo(Array.from({ length: 40 }, (_, i) => entre(a, b, i / 39).multiplyScalar(R * 1.006)), r, cor(c)); if (rastro) cena.add(rastro); };

  return {
    cena, U, solar, linhaMeioDia, linhaMeiaNoite, zero, equador, grupos, manta, caminhos, pinar, pintar, legalEm, estadoEm, extremos, porHu, semHu, linhaDaData, trilho, entre, hus,
    trem: (a, b, k) => mover(vTrem, a, b, k, R * 1.004, 1), aviao: (a, b, k) => mover(vAviao, a, b, k, R * (1.03 + 0.03 * Math.sin(Math.PI * k)), -1),
    semVeiculos: () => { vTrem.visible = vAviao.visible = false; trilho(null); },
    hora(utc) { const l = lonDoSol(utc); U.uUtc.value = utc; U.uSol.value.copy(naBola(0, l, 1)); solar.rotation.y = rad(l); luz.position.copy(U.uSol.value).multiplyScalar(300); sombrear(); },
    passar: (dt, longe) => { for (const o of pinos.children) o.scale.setScalar(Math.min(1, Math.max(0.2, (longe - R) / 210))); if (vAviao.visible) helices.forEach((h) => { if (h) h.rotation.z += dt * 24; }); },
  };
}
