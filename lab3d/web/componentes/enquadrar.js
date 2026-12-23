// Deixa a cena no espaço livre ao lado do painel (no celular, acima dele) e calcula a distância em que uma caixa cabe inteira.
import * as THREE from 'three';

export function enquadrar({ cam, renderer }, painel = document.getElementById('painel'), pe = () => 0) {   // pe: pixels ocupados no pé do espaço livre
  const TOPO = 56, FOLGA = 14;
  function livre() {
    const W = renderer.domElement.clientWidth, H = renderer.domElement.clientHeight;
    if (W < 900) return { W, H, x0: 0, x1: W, y0: TOPO, y1: H * 0.56 - pe() };
    return { W, H, x0: 0, x1: W - (painel?.classList.contains('solto') ? 0 : 370 + 16), y0: TOPO, y1: H - pe() };
  }
  function aplicar() {
    const l = livre();
    if (!l.W || !l.H) return;
    cam.setViewOffset(l.W, l.H, l.W / 2 - (l.x0 + l.x1) / 2, l.H / 2 - (l.y0 + l.y1) / 2, l.W, l.H);
  }
  new ResizeObserver(aplicar).observe(renderer.domElement);
  aplicar();
  // dir: de onde a câmera olha (do alvo para ela). caixa: THREE.Box3 que precisa caber
  function vista(dir, caixa, perto = 1) {
    const l = livre(), alvo = caixa.getCenter(new THREE.Vector3()), d = dir.clone().normalize();
    const dirx = new THREE.Vector3(0, 1, 0).cross(d).normalize(), cima = d.clone().cross(dirx);
    const ky = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)), kx = ky * l.W / l.H;
    const fx = kx * ((l.x1 - l.x0) - 2 * FOLGA) / l.W, fy = ky * ((l.y1 - l.y0) - 2 * FOLGA) / l.H;
    let dist = 0;
    for (const x of [caixa.min.x, caixa.max.x]) for (const y of [caixa.min.y, caixa.max.y]) for (const z of [caixa.min.z, caixa.max.z]) {
      const p = new THREE.Vector3(x, y, z).sub(alvo), f = p.dot(d);
      dist = Math.max(dist, Math.abs(p.dot(dirx)) / fx + f, Math.abs(p.dot(cima)) / fy + f);
    }
    return { pos: alvo.clone().addScaledVector(d, dist * perto), alvo };
  }
  return { aplicar, vista };
}
