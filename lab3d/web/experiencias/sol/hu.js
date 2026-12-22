// O Hu, mascote do lab, de braços abertos: vira no lugar para mostrar o que fica à frente, atrás e de cada lado.
import * as THREE from 'three';

export async function criarHu({ gl, tl, cena, aoQuadro, pos, altura = 1.2 }) {
  const g = new THREE.Group(), V = (x, y, z) => new THREE.Vector3(x, y, z);
  const m = (await gl.loadAsync('../../modelos/hu-parado.glb')).scene;
  const rosto = await tl.loadAsync('../../modelos/hu-rosto-1.webp');
  rosto.flipY = false; rosto.colorSpace = THREE.SRGBColorSpace;
  m.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = o.receiveShadow = true;
    for (const t of [o.material].flat()) if (t.name.startsWith('rosto')) { t.map = t.emissiveMap = rosto; t.emissive.set(0xffffff); t.emissiveIntensity = 0.25; }
  });
  const cx = new THREE.Box3().setFromObject(m), s = altura / (cx.max.y - cx.min.y);
  m.scale.setScalar(s); m.position.set(-(cx.min.x + cx.max.x) / 2 * s, -cx.min.y * s, -(cx.min.z + cx.max.z) / 2 * s);
  g.add(m);
  // o direito do Hu (D) fica em -X, e ele olha para +Z; a linha dos ombros é alinhada com o eixo X
  for (const n of ['Art_cotovelo_D', 'Art_cotovelo_E']) m.getObjectByName(n)?.quaternion.identity();
  g.updateMatrixWorld(true);
  const lugar = (n) => g.worldToLocal(m.getObjectByName(n).getWorldPosition(V(0, 0, 0)));
  const giro = new THREE.Quaternion().setFromUnitVectors(lugar('Art_ombro_D').sub(lugar('Art_ombro_E')).setY(0).normalize(), V(-1, 0, 0));
  m.quaternion.premultiply(giro); m.position.applyQuaternion(giro);
  g.updateMatrixWorld(true);
  const c = g.worldToLocal(new THREE.Box3().setFromObject(m).getCenter(V(0, 0, 0)));
  m.position.x -= c.x; m.position.z -= c.z;
  g.updateMatrixWorld(true);
  // abre cada braço e corrige a pose para ele sair reto para o lado
  const mao = {};
  for (const [lado, n] of [[-1, 'D'], [1, 'E']]) {
    const o = m.getObjectByName('Art_ombro_' + n), pulso = m.getObjectByName('Art_pulso_' + n);
    const abre = new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), lado * Math.PI / 2);
    o.quaternion.copy(abre); g.updateMatrixWorld(true);
    const d = g.worldToLocal(pulso.getWorldPosition(V(0, 0, 0))).sub(g.worldToLocal(o.getWorldPosition(V(0, 0, 0)))).setY(0).normalize();
    const pai = o.parent.getWorldQuaternion(new THREE.Quaternion());
    o.quaternion.copy(pai.clone().invert().multiply(new THREE.Quaternion().setFromUnitVectors(d, V(lado, 0, 0))).multiply(pai).multiply(abre));
    mao[n] = pulso;
  }
  g.position.copy(pos); g.visible = false; cena.add(g);
  const rumo = (az) => Math.PI - THREE.MathUtils.degToRad(az);   // azimute para onde ele olha, a partir do norte
  g.rotation.y = rumo(90);
  let alvo = null, pronto = null, mexeu = () => {};
  aoQuadro.push((dt) => {
    if (alvo == null) return;
    const d = Math.atan2(Math.sin(alvo - g.rotation.y), Math.cos(alvo - g.rotation.y));
    if (Math.abs(d) < 0.01) { g.rotation.y = alvo; alvo = null; pronto?.(); } else g.rotation.y += d * Math.min(1, dt * 5);
    mexeu();
  });
  return {
    g, mao: (n) => mao[n].getWorldPosition(V(0, 0, 0)), aoMexer: (f) => { mexeu = f; },
    virar: (az) => new Promise((r) => { pronto?.(); pronto = r; alvo = rumo(az); }),
  };
}
