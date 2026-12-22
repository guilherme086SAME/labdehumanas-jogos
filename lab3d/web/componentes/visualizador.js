// Visualizador comum do lab3d: palco three.js que carrega GLB exportado do Blender.
// Segue o padrão das cenas do site (three.js 0.170 local, celular primeiro, laço que pausa).
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export const CELULAR = matchMedia('(pointer: coarse)').matches || innerWidth < 640;

export function criarPalco(container, { fundo = 0x1d2430, camera = [12, 9, 14], alvo = [0, 0, 0], lente = 45, alfa = false, densidadeMax } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: alfa });
  renderer.setPixelRatio(Math.min(devicePixelRatio, densidadeMax ?? (CELULAR ? 1.5 : 2)));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  container.appendChild(renderer.domElement);

  const cena = new THREE.Scene();
  cena.background = alfa ? null : new THREE.Color(fundo);

  const cam = new THREE.PerspectiveCamera(lente, 1, 0.1, 5000);
  cam.position.set(...camera);
  const controles = new OrbitControls(cam, renderer.domElement);
  controles.target.set(...alvo);
  controles.enableDamping = true;

  // Luz padrão: céu + sol. Cada experiência pode trocar.
  cena.add(new THREE.HemisphereLight(0xdfe8ff, 0x3a3326, 1.2));
  const sol = new THREE.DirectionalLight(0xffffff, 2.2);
  sol.position.set(10, 20, 8);
  sol.castShadow = true;
  sol.shadow.mapSize.set(CELULAR ? 1024 : 2048, CELULAR ? 1024 : 2048);
  sol.shadow.bias = -0.0005;
  sol.shadow.normalBias = 0.03;
  Object.assign(sol.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 80 });
  cena.add(sol);

  const misturadores = [];
  const relogio = new THREE.Clock();
  const aoQuadro = [];
  let visivel = true;

  function ajustar() {
    const w = container.clientWidth, h = container.clientHeight;
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
  }
  new ResizeObserver(ajustar).observe(container);
  ajustar();

  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; }).observe(container);

  renderer.setAnimationLoop(() => {
    // Tempo = só o tempo tocado (no máximo 0,25 s por quadro), como no padrão das cenas.
    const dt = Math.min(relogio.getDelta(), 0.25);
    if (!visivel || document.hidden) return;
    misturadores.forEach((m) => m.update(dt));
    aoQuadro.forEach((f) => f(dt));
    controles.update();
    renderer.render(palco.outraCena || cena, cam);   // outraCena: mostra outra cena com a mesma câmera
  });

  const palco = { renderer, cena, cam, controles, sol, misturadores, aoQuadro, outraCena: null };
  return palco;
}

const carregador = new GLTFLoader();
const gltf = (n) => new Promise((r, e) => carregador.load(n, r, undefined, e));

// Carrega um GLB, põe na cena e toca as animações que vierem nele.
export async function carregarModelo(palco, url, { tocar = true } = {}) {
  const g = await gltf(url);
  g.scene.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  palco.cena.add(g.scene);
  if (tocar && g.animations.length) {
    const mix = new THREE.AnimationMixer(g.scene);
    g.animations.forEach((a) => mix.clipAction(a).play());
    palco.misturadores.push(mix);
  }
  return g;
}
