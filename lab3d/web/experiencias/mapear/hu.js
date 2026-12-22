// O Hu de Um mapa para o Hu: anda com a caminhada do modelo (peças articuladas, sem esqueleto), para e olha em volta.
import * as THREE from 'three';

export async function criarHu({ gl, tl, cena, aoQuadro, altura = 1.2 }) {
  const g = new THREE.Group();
  const [arq, ...rostos] = await Promise.all([gl.loadAsync('../../modelos/hu-caminhada.glb'), ...[1, 4].map((n) => tl.loadAsync(`../../modelos/hu-rosto-${n}.webp`))]);
  rostos.forEach((t) => { t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; });
  const m = arq.scene, telas = [];
  m.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; for (const t of [o.material].flat()) if (t.name.startsWith('rosto')) telas.push(t); } });
  const cara = (n) => telas.forEach((t) => { t.map = t.emissiveMap = rostos[n]; t.emissive.set(0xffffff); t.emissiveIntensity = 0.25; t.needsUpdate = true; });
  cara(0);
  const cx = new THREE.Box3().setFromObject(m), s = altura / (cx.max.y - cx.min.y);
  m.scale.setScalar(s); m.position.set(-(cx.min.x + cx.max.x) / 2 * s, -cx.min.y * s, -(cx.min.z + cx.max.z) / 2 * s); g.add(m);
  // uma animação por peça vira um clipe só; o avanço da raiz sai do clipe e serve para medir a passada
  const trilhas = arq.animations.flatMap((c) => c.tracks), raiz = trilhas.find((t) => /^Hu_raiz\.position$/.test(t.name));
  const clip = new THREE.AnimationClip('caminhada', -1, trilhas.filter((t) => t !== raiz)); clip.resetDuration();
  const v = raiz.values, k = v.length - 3, ritmo = Math.hypot(v[k] - v[0], v[k + 1] - v[1], v[k + 2] - v[2]) * s / clip.duration;
  const mix = new THREE.AnimationMixer(m), acao = mix.clipAction(clip); acao.play(); acao.paused = true;
  g.visible = false; cena.add(g);
  let anda = null, gira = null;
  aoQuadro.push((dt) => {
    if (anda) {
      const d = Math.min(anda.vel * dt, anda.falta); anda.falta -= d; g.position.addScaledVector(anda.dir, d); acao.paused = false; acao.timeScale = anda.vel / ritmo;
      if (anda.falta <= 0) { const f = anda.fim; anda = null; acao.paused = true; acao.time = 0; mix.update(0); f(); }
    }
    if (gira) { const r = Math.atan2(Math.sin(gira.para - g.rotation.y), Math.cos(gira.para - g.rotation.y)); if (Math.abs(r) < 0.02) { g.rotation.y = gira.para; const f = gira.fim; gira = null; f(); } else g.rotation.y += r * Math.min(1, dt * 5); }
    if (g.visible) mix.update(dt);
  });
  return {
    g, cara, virar: (x, z) => new Promise((f) => { gira = { para: Math.atan2(x - g.position.x, z - g.position.z), fim: f }; }),
    andar: (dir, metros, vel = 0.9) => new Promise((f) => { g.rotation.y = Math.atan2(dir.x, dir.z); anda = { dir, falta: metros, vel, fim: f }; }),
  };
}
