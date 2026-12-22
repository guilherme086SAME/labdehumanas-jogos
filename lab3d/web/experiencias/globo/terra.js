// Chamado no mar: o globo. Terra com imagem da NASA, linhas de referência, a marca do aluno, a fatia por dentro e o avião em miniatura.
// Escala: 1 unidade = 63,71 km (raio da Terra = 100). Norte = +Y; longitude 0° = +X; leste para -Z, como na SphereGeometry do three.
import * as THREE from 'three';

export const R = 100;
const rad = THREE.MathUtils.degToRad;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const naBola = (lat, lon, r = R) => V(Math.cos(rad(lat)) * Math.cos(rad(lon)), Math.sin(rad(lat)), -Math.cos(rad(lat)) * Math.sin(rad(lon))).multiplyScalar(r);
export const daBola = (p) => ({ lat: THREE.MathUtils.radToDeg(Math.asin(THREE.MathUtils.clamp(p.y / p.length(), -1, 1))), lon: THREE.MathUtils.radToDeg(Math.atan2(-p.z, p.x)) });
const CORES = { equador: 0xffd23f, greenwich: 0x4fd8ff, aluno: 0xff3b30 };
const FATIA_DE = -30;   // a fatia abre a partir do meridiano do barco

export async function criarGlobo({ tl, modelo }) {
  const cena = new THREE.Scene(); cena.background = new THREE.Color(0x04070f);
  const [mapa, nuvens] = await Promise.all(['terra-4096.webp', 'nuvens-mar.webp'].map((n) => tl.loadAsync('media/' + n)));
  mapa.colorSpace = THREE.SRGBColorSpace; mapa.anisotropy = 8; nuvens.wrapS = THREE.RepeatWrapping;
  const U = { uMapa: { value: mapa }, uNuvens: { value: nuvens }, uSol: { value: V(1, 0, 0) }, uAbre: { value: 0 }, uT: { value: 0 } };
  cena.add(new THREE.HemisphereLight(0xffffff, 0x8899bb, 2.2)); const luz = new THREE.DirectionalLight(0xffffff, 2.5); cena.add(luz);
  const CORTE = `uniform float uAbre; bool cortado(vec3 p){ return uAbre > 0.0 && mod(degrees(atan(-p.z, p.x)) - (${FATIA_DE}.0) + 720.0, 360.0) < uAbre; }`;
  const VERT = 'varying vec3 vP, vN; varying vec2 vU; void main(){ vU = uv; vP = position; vN = normalize(normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';

  const bola = new THREE.Mesh(new THREE.SphereGeometry(R, 128, 80), new THREE.ShaderMaterial({ uniforms: U, toneMapped: false, vertexShader: VERT,
    fragmentShader: `varying vec3 vP, vN; varying vec2 vU; uniform sampler2D uMapa, uNuvens; uniform vec3 uSol; uniform float uT; ${CORTE}
      void main(){ if (cortado(vP)) discard; vec3 n = normalize(vN), v = normalize(cameraPosition - vP); float d = dot(n, uSol);
        vec3 c = texture2D(uMapa, vU).rgb; float mar = texture2D(uNuvens, vU).g;
        c = mix(c * 1.35, c * 1.25 + vec3(0.0, 0.012, 0.03), mar);
        c *= mix(0.42, 1.12, smoothstep(-0.25, 0.75, d)) * (1.0 - 0.42 * texture2D(uNuvens, vU + vec2(0.0015, 0.0015) - vec2(uT * 0.00006, 0.0)).r);
        float b = pow(max(dot(n, normalize(v + uSol)), 0.0), 500.0) * smoothstep(150.0, 260.0, length(cameraPosition)); c += vec3(1.0, 0.88, 0.66) * b * mar * (1.0 - texture2D(uNuvens, vU).r) * 0.4;
        float f = pow(1.0 - max(dot(n, v), 0.0), 3.0); c = mix(c, vec3(0.35, 0.62, 1.0), f * 0.55);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }` }));
  const veu = new THREE.Mesh(new THREE.SphereGeometry(R * 1.008, 96, 60), new THREE.ShaderMaterial({ uniforms: U, toneMapped: false, transparent: true, depthWrite: false, vertexShader: VERT,
    fragmentShader: `varying vec3 vP, vN; varying vec2 vU; uniform sampler2D uNuvens; uniform vec3 uSol; uniform float uT; ${CORTE}
      void main(){ if (cortado(vP)) discard; float a = texture2D(uNuvens, vU - vec2(uT * 0.00006, 0.0)).r, d = dot(normalize(vN), uSol);
        gl_FragColor = vec4(vec3(1.0) * mix(0.5, 1.0, smoothstep(-0.2, 0.7, d)), a * 0.62);
        #include <colorspace_fragment>
      }` }));
  const ar = new THREE.Mesh(new THREE.SphereGeometry(R * 1.07, 96, 60), new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec3 vP; void main(){ vec3 d = normalize(vP - cameraPosition); float r = length(cross(cameraPosition, d)) / ${R.toFixed(1)};
      float a = pow(clamp(1.0 - (r - 1.0) / 0.07, 0.0, 1.0), 3.0); gl_FragColor = vec4(vec3(0.28, 0.58, 1.0) * a * 0.85, 1.0);
      #include <colorspace_fragment>
    }` }));
  const est = new Float32Array(1400 * 3);
  for (let i = 0; i < 1400; i++) { const z = Math.random() * 2 - 1, a = Math.random() * 6.283, q = Math.sqrt(1 - z * z); est.set([q * Math.cos(a) * 1500, z * 1500, q * Math.sin(a) * 1500], i * 3); }
  const eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.BufferAttribute(est, 3));
  cena.add(bola, veu, ar, new THREE.Points(eg, new THREE.PointsMaterial({ color: 0xaebbd6, size: 1.3, sizeAttenuation: false, toneMapped: false })));

  // ---------- linhas ----------
  const tinta = (cor, corta = true) => new THREE.ShaderMaterial({ toneMapped: false, uniforms: { ...U, uCor: { value: new THREE.Color(cor) } },
    vertexShader: `varying vec3 vP; void main(){ vec4 q = vec4(position, 1.0);
      #ifdef USE_INSTANCING
        q = instanceMatrix * q;
      #endif
      vP = (modelMatrix * q).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }`,
    fragmentShader: `varying vec3 vP; uniform vec3 uCor; ${CORTE} void main(){ ${corta ? 'if (cortado(vP)) discard;' : ''} gl_FragColor = vec4(uCor, 1.0);
      #include <colorspace_fragment>
    }` });
  const arco = (pts, r) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), Math.max(4, pts.length * 2), r, 8);
  const paralelo = (lat, r = R * 1.012) => Array.from({ length: 181 }, (_, i) => naBola(lat, i * 2, r));
  const meridiano = (lon, r = R * 1.012, de = -90, ate = 90) => Array.from({ length: 61 }, (_, i) => naBola(de + (ate - de) * i / 60, lon, r));
  const equador = new THREE.Mesh(arco(paralelo(0), 0.62), tinta(CORES.equador));
  const greenwich = new THREE.Mesh(arco(meridiano(0), 0.62), tinta(CORES.greenwich)); greenwich.visible = false;
  // o anel do aluno é um círculo de raio 1, encolhido conforme a latitude; a espessura não muda porque o tubo é refeito
  const matAluno = tinta(CORES.aluno);
  const linhaLat = new THREE.Mesh(new THREE.BufferGeometry(), matAluno), linhaLon = new THREE.Mesh(new THREE.BufferGeometry(), matAluno);
  // contagem de graus, a partir da linha de referência: uma para a latitude, outra para a longitude
  const contas = Object.fromEntries(['lat', 'lon'].map((l) => {
    const tubo = new THREE.Mesh(new THREE.BufferGeometry(), tinta(0xffffff)), bolas = new THREE.InstancedMesh(new THREE.SphereGeometry(1.15, 12, 8), tinta(0xffffff), 20), g = new THREE.Group();
    bolas.frustumCulled = false; bolas.count = 0; g.add(tubo, bolas); cena.add(g); return [l, { g, tubo, bolas }];
  }));
  const pegaLat = new THREE.Mesh(new THREE.SphereGeometry(3, 24, 16), matAluno), pegaLon = pegaLat.clone();
  const cruz = new THREE.Mesh(new THREE.SphereGeometry(2.6, 24, 16), tinta(0xffffff));
  cena.add(equador, greenwich, linhaLat, linhaLon, pegaLat, pegaLon, cruz);
  linhaLon.visible = pegaLon.visible = cruz.visible = false;

  const m = new THREE.Matrix4(); let feito = '';
  const marca = { lat: 12, lon: 25 };
  // qual: 'lat', 'lon', 'ambas' ou '' (sem contagem); ondeLat e ondeLon são os lugares das bolinhas de arrastar, de frente para a câmera
  function desenhar(qual, ondeLat, ondeLon) {
    const chave = [marca.lat, marca.lon, qual, Math.round(ondeLat), Math.round(ondeLon)].join();
    if (chave === feito) return; feito = chave;
    const troca = (o, geo) => { o.geometry.dispose(); o.geometry = geo; };
    if (linhaLat.userData.v !== marca.lat) { linhaLat.userData.v = marca.lat; troca(linhaLat, arco(paralelo(marca.lat, R * 1.014), 0.8)); }
    if (linhaLon.userData.v !== marca.lon) { linhaLon.userData.v = marca.lon; troca(linhaLon, arco(meridiano(marca.lon, R * 1.014), 0.8)); }
    pegaLat.position.copy(naBola(marca.lat, ondeLat, R * 1.016)); pegaLon.position.copy(naBola(ondeLon, marca.lon, R * 1.016));
    cruz.position.copy(naBola(marca.lat, marca.lon, R * 1.016));
    for (const l of ['lat', 'lon']) {
      const v = marca[l], s = Math.sign(v), n = Math.floor(Math.abs(v) / 10), { tubo, bolas } = contas[l]; contas[l].vale = v !== 0 && (qual === l || qual === 'ambas');
      if (!contas[l].vale) continue;
      const pt = (g) => (l === 'lat' ? naBola(g, qual === 'ambas' ? marca.lon : ondeLat + 9, R * 1.018) : naBola(0, g, R * 1.02));
      troca(tubo, arco(Array.from({ length: 25 }, (_, i) => pt(v * i / 24)), 0.45)); const e = qual === 'ambas' ? 1.7 : 1;
      bolas.count = n; for (let i = 1; i <= n; i++) bolas.setMatrixAt(i - 1, m.makeScale(e, e, e).setPosition(pt(s * i * 10))); bolas.instanceMatrix.needsUpdate = true;
    }
    if (malha.visible) troca(largura, arco(Array.from({ length: 9 }, (_, i) => naBola(marca.lat, FINOS + 10 * i / 8, R * 1.02)), 1.1));
  }

  // ---------- etapa 5: meridianos de 10 em 10 graus, a largura entre dois deles e o quadrado de 1 grau ----------
  const FINOS = -40, malha = new THREE.Group(), fino = tinta(0xd3b8ff), largura = new THREE.Mesh(new THREE.BufferGeometry(), tinta(0xffffff));
  for (let l = 0; l < 360; l += 10) malha.add(new THREE.Mesh(arco(meridiano(l, R * 1.006), l === 320 || l === 330 ? 0.55 : 0.22), fino));
  malha.add(largura); malha.visible = false; cena.add(malha);
  const quadrado = new THREE.Mesh(new THREE.BufferGeometry(), tinta(0xffd23f)); quadrado.visible = false; cena.add(quadrado);
  function cercar(lat, lon) {   // 1 grau de lado, com o lugar no centro
    const c = [[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]], pts = [];
    for (let i = 0; i < 4; i++) for (let k = 0; k < 8; k++) pts.push(naBola(lat + (c[i][0] + (c[i + 1][0] - c[i][0]) * k / 8) / 2, lon + (c[i][1] + (c[i + 1][1] - c[i][1]) * k / 8) / 2, R * 1.001));
    pts.push(pts[0].clone()); quadrado.geometry.dispose(); quadrado.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0), 256, 0.1, 6);
  }
  const pontos = new THREE.Group(); cena.add(pontos);
  const pinos = (l) => { pontos.clear(); for (const [la, lo] of l) { const o = new THREE.Mesh(new THREE.SphereGeometry(1.9, 20, 14), tinta(0x7ee2a0)); o.position.copy(naBola(la, lo, R * 1.016)); pontos.add(o); } };

  // ---------- por dentro: raios reais das camadas; o ângulo da latitude sai do centro da Terra ----------
  const RAIOS = { ni: 1221 / 6371, ne: 3480 / 6371 };
  const face = (lon) => {
    const f = new THREE.Mesh(new THREE.CircleGeometry(R * 0.999, 96, -Math.PI / 2, Math.PI), new THREE.ShaderMaterial({ side: THREE.DoubleSide, toneMapped: false,
      vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying vec2 vP; void main(){ float r = length(vP) / ${R.toFixed(1)}; vec3 c = r < ${RAIOS.ni.toFixed(4)} ? vec3(0.95, 0.72, 0.30) : r < ${RAIOS.ne.toFixed(4)} ? vec3(0.78, 0.36, 0.10) : vec3(0.36, 0.11, 0.06);
        c *= 0.82 + 0.25 * r; if (r > 0.992) c = vec3(0.30, 0.22, 0.17); gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }` }));
    f.rotation.y = rad(lon); return f;
  };
  const dentro = new THREE.Group(), faceA = face(FATIA_DE), faceB = face(FATIA_DE); dentro.add(faceA, faceB); dentro.visible = false; cena.add(dentro);
  const plano = (lat, r) => V(Math.cos(rad(lat)) * r, Math.sin(rad(lat)) * r, 0);
  const desenho = new THREE.Group(); desenho.rotation.y = rad(FATIA_DE); desenho.position.copy(naBola(0, FATIA_DE + 90, 1.2)); dentro.add(desenho);
  const raio = (lat, cor) => { const o = new THREE.Mesh(arco([plano(lat, 0), plano(lat, R * 0.5), plano(lat, R)], 0.8), tinta(cor, false)); desenho.add(o); return o; };
  raio(0, CORES.equador);
  let raioLat = null, abertura = null;
  function abrirEm(lat) {
    [raioLat, abertura].forEach((o) => o && desenho.remove(o));
    raioLat = raio(lat, CORES.aluno);
    abertura = new THREE.Mesh(new THREE.CircleGeometry(R * 0.55, 32, rad(Math.min(0, lat)), rad(Math.abs(lat))), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, side: THREE.DoubleSide, toneMapped: false, depthWrite: false }));
    desenho.add(abertura);
  }
  const centro = new THREE.Mesh(new THREE.SphereGeometry(2, 20, 14), tinta(0xffffff, false)); desenho.add(centro);

  // ---------- avião em miniatura ----------
  const aviao = modelo.getObjectByName('aviao').clone(); aviao.scale.setScalar(0.5); aviao.visible = false; cena.add(aviao);
  const helices = ['helice_e', 'helice_d'].map((n) => aviao.getObjectByName(n));
  const rastro = new THREE.Mesh(new THREE.BufferGeometry(), tinta(0xffffff)); rastro.visible = false; cena.add(rastro);
  let rota = null;
  const naRota = (k) => { const s = Math.sin(rota.ang); return rota.ang < 1e-4 ? rota.a.clone() : rota.a.clone().multiplyScalar(Math.sin((1 - k) * rota.ang) / s).addScaledVector(rota.b, Math.sin(k * rota.ang) / s); };
  function voar(k) {   // k de 0 a 1, pelo caminho mais curto sobre a esfera
    const p = naRota(k), q = naRota(Math.min(1, k + 0.01)), p0 = naRota(Math.max(0, k - 0.01)), f = q.sub(p0).projectOnPlane(p).normalize(), l = V(0, 0, 0).crossVectors(f, p).normalize();
    aviao.position.copy(p).multiplyScalar(R * (1.03 + 0.03 * Math.sin(Math.PI * k)));
    aviao.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(l, p.clone(), f.clone().negate()));
    rastro.geometry.setDrawRange(0, Math.floor(rastro.userData.n * k / 48) * 48);
  }
  function partir(de, para) {
    const a = naBola(...de, 1), b = naBola(...para, 1); rota = { a, b, ang: a.angleTo(b) };
    rastro.geometry.dispose(); rastro.geometry = arco(Array.from({ length: 40 }, (_, i) => naRota(i / 39).multiplyScalar(R * 1.013)), 0.35); rastro.userData.n = rastro.geometry.index.count;
    aviao.visible = rastro.visible = true; voar(0); return rota.ang;
  }

  // onde é mar: a mesma imagem que faz o brilho da água
  const tela = document.createElement('canvas'); tela.width = 1024; tela.height = 512;
  const cx = tela.getContext('2d', { willReadFrequently: true }); cx.drawImage(nuvens.image, 0, 0, 1024, 512);
  const ehMar = (lat, lon) => { const x = Math.floor((lon + 180) / 360 * 1023), y = Math.floor((90 - lat) / 180 * 511); return cx.getImageData(x, y, 1, 1).data[1] > 90; };

  const dir = V(0, 0, 0);
  return {
    cena, marca, desenhar, equador, greenwich, linhaLat, linhaLon, pegaLat, pegaLon, cruz, contas, malha, quadrado, cercar, pinos, pontos, ehMar, partir, voar, abrirEm,
    semAviao: () => { aviao.visible = rastro.visible = false; },
    fatia(g) { U.uAbre.value = g; dentro.visible = g > 0.5; faceB.rotation.y = rad(FATIA_DE + g); },
    pontoDentro: (lat, r) => desenho.localToWorld(plano(lat, r)),
    passar(dt, cam) {
      U.uT.value += dt; helices.forEach((h) => { h.rotation.z += dt * 24; });
      // o Sol acompanha a câmera, um pouco ao lado: o que o aluno olha está sempre iluminado
      dir.copy(cam.position).normalize(); U.uSol.value.copy(dir).addScaledVector(V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0), -0.45).addScaledVector(V(0, 1, 0), 0.4).normalize(); luz.position.copy(U.uSol.value).multiplyScalar(300);
    },
  };
}
