// Duas cidades vistas do chão no mesmo instante: o Hu com 1,20 m e a sombra calculada pela altura e pela direção do Sol (equinócio).
// Câmera voltada para o norte: oeste à esquerda, leste à direita. Norte = -Z, leste = +X, 1 unidade = 1 m.
import * as THREE from 'three';
import { solNoCeu } from './tempo.js';

export async function criarChao(caixa, { tl, gl }) {
  const M = '../sol/media/', [hu, rosto, grama, a1, a2] = await Promise.all([gl.loadAsync('../../modelos/hu-parado.glb'), tl.loadAsync('../../modelos/hu-rosto-1.webp'), tl.loadAsync(M + 'grama-cor.webp'), tl.loadAsync(M + 'arvore-01.webp'), tl.loadAsync(M + 'arvore-02.webp')]);
  for (const t of [rosto, grama, a1, a2]) t.colorSpace = THREE.SRGBColorSpace; rosto.flipY = false;
  grama.wrapS = grama.wrapT = THREE.RepeatWrapping; grama.repeat.set(130, 130); grama.anisotropy = 8;
  const r = new THREE.WebGLRenderer({ antialias: true }); r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.35; r.setScissorTest(true);
  caixa.prepend(r.domElement);
  const cena = new THREE.Scene(); cena.background = new THREE.Color(0x9cc4e8); cena.fog = new THREE.Fog(0xbcd4e6, 60, 330);
  cena.add(new THREE.HemisphereLight(0xcfe2ff, 0x5a6b3a, 1.1));
  const sol = new THREE.DirectionalLight(0xfff3dc, 4.6); sol.castShadow = true; sol.shadow.mapSize.set(4096, 4096); sol.shadow.bias = -0.0003; sol.shadow.normalBias = 0.01; Object.assign(sol.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 60 }); cena.add(sol);
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(800, 800), new THREE.MeshStandardMaterial({ map: grama, color: 0xfff6cf, roughness: 1 })); chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; cena.add(chao);
  hu.scene.traverse((o) => { if (!o.isMesh) return; o.castShadow = o.receiveShadow = true; for (const t of [o.material].flat()) if (t.name.startsWith('rosto')) { t.map = t.emissiveMap = rosto; t.emissive.set(0xffffff); t.emissiveIntensity = 0.25; } });
  const b = new THREE.Box3().setFromObject(hu.scene), s = 1.2 / (b.max.y - b.min.y); hu.scene.scale.setScalar(s); hu.scene.position.set(-(b.min.x + b.max.x) / 2 * s, -b.min.y * s, -(b.min.z + b.max.z) / 2 * s); cena.add(hu.scene);
  // árvores ao longe, com a sombra redonda da copa no chão
  const manchas = [];
  for (const [x, z, alt, k, f] of [[-34, -62, 9, 0, 0], [-19, -84, 10, 1, 1], [-8, -118, 9, 0, 2], [11, -96, 10, 1, 0], [25, -66, 8, 0, 1], [44, -92, 10, 1, 2], [-52, -100, 11, 0, 1], [62, -120, 10, 0, 0]]) {
    const t = (k ? a2 : a1).clone(); t.repeat.set(1 / 3, 1); t.offset.set(f / 3, 0); t.needsUpdate = true; const larg = alt * (k ? 512 / 414 : 512 / 534);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(larg, alt), new THREE.MeshLambertMaterial({ map: t, alphaTest: 0.45, side: THREE.DoubleSide, emissive: 0x283018 })); p.position.set(x, alt / 2 - 0.15, z); cena.add(p);
    const m = new THREE.Mesh(new THREE.CircleGeometry(larg * 0.42, 24), new THREE.MeshBasicMaterial({ color: 0x0b1206, transparent: true, opacity: 0.45, depthWrite: false })); m.rotation.x = -Math.PI / 2; cena.add(m); manchas.push([m, x, z, alt * 0.65]);
  }
  // raio de Sol: a seta chega ao alto da cabeça; o tracejado segue até a ponta da sombra
  const ALTO = 1.2, amarelo = new THREE.MeshBasicMaterial({ color: 0xffd23f, toneMapped: false, fog: false }), haste = new THREE.CylinderGeometry(0.022, 0.022, 1, 10), raio = new THREE.Group(); cena.add(raio);
  const seta = new THREE.Mesh(haste, amarelo); seta.scale.y = 3; seta.position.y = 1.66; const bico = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.18, 16), amarelo); bico.rotation.x = Math.PI; bico.position.y = 0.1; raio.add(seta, bico);
  const tracos = [...Array(16)].map((_, i) => { const t = new THREE.Mesh(haste, amarelo); t.scale.set(0.7, 0.07, 0.7); t.position.y = -0.08 - i * 0.13; raio.add(t); return t; }), CIMA = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3();
  const cam = new THREE.PerspectiveCamera(32, 1, 0.1, 900), nomes = [...caixa.querySelectorAll('figcaption')];
  let lugares = null, utc = 12;
  function desenhar() {
    const w = r.domElement.clientWidth, h = r.domElement.clientHeight; if (!w || !h || !lugares) return;
    r.setSize(w, h, false); const meio = Math.floor(w / 2);
    lugares.forEach((l, i) => {   // o lugar mais a oeste fica à esquerda, como no globo
      const { altura, x, y, z } = solNoCeu(l.lat, l.lon, utc), L = meio - 2;
      sol.position.set(x * 30, y * 30, z * 30); for (const [m, mx, mz, a] of manchas) m.position.set(mx - x / y * a, 0.03, mz - z / y * a);
      dir.set(x, y, z).normalize(); raio.quaternion.setFromUnitVectors(CIMA, dir); raio.position.set(0, ALTO, 0); tracos.forEach((t) => { t.visible = -t.position.y < ALTO / dir.y; });
      cam.aspect = L / h; cam.fov = cam.aspect < 1.2 ? 38 : 31; cam.position.set(0, 2, 5.2); cam.lookAt(0.2, 0.78, 0); cam.updateProjectionMatrix();
      r.setViewport(i * (meio + 2), 0, L, h); r.setScissor(i * (meio + 2), 0, L, h); r.shadowMap.needsUpdate = true; r.render(cena, cam);
      nomes[i].innerHTML = `<b>${l.nome}</b> ${altura > 75 ? 'Sol quase em cima da cabeça' : `Sol mais baixo, a ${x < 0 ? 'oeste' : 'leste'}`}`;
    });
  }
  new ResizeObserver(desenhar).observe(caixa);
  return { mostrar(l, h) { lugares = l; utc = h; caixa.hidden = !l; desenhar(); } };
}
