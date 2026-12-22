// Chamado no mar: a cena do resgate. Mar aberto com ondas, o avião que chega e, se a marca estiver certa, o barco com fumaça laranja.
// Unidades: metros. Leste = +X, Norte = -Z. O barco fica na origem. Ondas e fumaça em shader; avião e barco vêm de media/resgate.glb.
import * as THREE from 'three';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const { clamp, lerp, smoothstep } = THREE.MathUtils;
//             direção x, z, comprimento (m), altura (m)
const ONDAS = [[0.92, -0.38, 62, 0.85], [0.75, -0.66, 37, 0.42], [1.0, 0.12, 23, 0.24], [0.55, -0.83, 14, 0.13]].map(([x, z, l, a]) => {
  const k = 2 * Math.PI / l, n = Math.hypot(x, z); return { x: x / n, z: z / n, k, a, w: Math.sqrt(9.81 * k) };
});
const RAIO = 170;   // da volta do avião em torno do barco
const CEU = `vec3 ceu(vec3 d){ float h = clamp(d.y, 0.0, 1.0);
  vec3 c = mix(vec3(0.66, 0.82, 0.93), vec3(0.13, 0.36, 0.70), pow(h, 0.55));
  float s = max(dot(d, uSol), 0.0); return c + vec3(1.0, 0.85, 0.6) * (0.22 * pow(s, 8.0) + 0.5 * pow(s, 180.0)); }`;
const RUIDO = `float h2(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
  float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += a * n2(p); p = p * 2.03 + 17.1; a *= 0.5; } return s; }`;

export function criarMar({ modelo, celular }) {
  const cena = new THREE.Scene();
  const U = { uT: { value: 0 }, uLonge: { value: 3600 }, uSol: { value: V(0.55, 0.5, -0.67).normalize() }, uO: { value: ONDAS.map((o) => new THREE.Vector4(o.x, o.z, o.k, o.a)) }, uW: { value: ONDAS.map((o) => o.w) } };
  const luz = new THREE.DirectionalLight(0xfff1d8, 3.2); luz.position.copy(U.uSol.value).multiplyScalar(100);
  cena.add(luz, new THREE.HemisphereLight(0xcfe6ff, 0x2a5a78, 1.7));

  const ceu = new THREE.Mesh(new THREE.SphereGeometry(9000, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, toneMapped: false, uniforms: U,
    vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec3 vD; uniform vec3 uSol; uniform float uT; ${CEU} ${RUIDO}
      void main(){ vec3 d = normalize(vD); vec3 c = ceu(vec3(d.x, max(d.y, 0.0), d.z));
        vec2 p = d.xz / (d.y + 0.12) * 1.3 + uT * 0.004; float n = smoothstep(0.5, 0.82, fbm(p) + 0.12 * fbm(p * 5.0)) * smoothstep(0.02, 0.2, d.y);
        gl_FragColor = vec4(mix(c, vec3(0.97, 0.98, 1.0), n * 0.8), 1.0);
        #include <colorspace_fragment>
      }` }));
  cena.add(ceu);

  // malha em anéis: fina perto do barco, larga no horizonte
  const N = celular ? 150 : 220, M = celular ? 160 : 240, pos = new Float32Array((N + 1) * (M + 1) * 3), idx = [];
  for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) {
    const r = i === 0 ? 0 : 1.2 * i + 8500 * Math.pow(i / N, 7), a = j / M * 2 * Math.PI, q = (i * (M + 1) + j) * 3;
    pos[q] = r * Math.cos(a); pos[q + 2] = r * Math.sin(a);
    if (i < N && j < M) { const b = i * (M + 1) + j; idx.push(b, b + 1, b + M + 1, b + 1, b + M + 2, b + M + 1); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx);
  const agua = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, toneMapped: false, uniforms: U,
    vertexShader: `uniform float uT; uniform vec4 uO[4]; uniform float uW[4]; varying vec3 vP; varying float vA;
      void main(){ vec3 p = position; float perto = 1.0 - smoothstep(120.0, 700.0, length(p.xz)), h = 0.0;
        for (int i = 0; i < 4; i++) h += uO[i].w * sin(dot(uO[i].xy, position.xz) * uO[i].z - uT * uW[i]);
        p.y = h * perto; vA = h * perto; vP = p; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `uniform float uT; uniform vec4 uO[4]; uniform float uW[4]; uniform vec3 uSol; uniform float uLonge; varying vec3 vP; varying float vA; ${CEU} ${RUIDO}
      void main(){ vec3 paraOlho = cameraPosition - vP; float dist = length(paraOlho); vec3 v = paraOlho / dist; vec2 s = vec2(0.0);
        for (int i = 0; i < 4; i++) s += uO[i].xy * uO[i].z * uO[i].w * cos(dot(uO[i].xy, vP.xz) * uO[i].z - uT * uW[i]);
        s *= 1.0 - 0.92 * smoothstep(500.0, 1900.0, dist);
        float f = 1.0 / (1.0 + dist * 0.006); vec2 e = vec2(0.25, 0.0);
        vec2 a = vP.xz * 0.16 + uT * vec2(0.28, -0.16), b = vP.xz * vec2(0.55, 0.62) - uT * vec2(0.5, -0.36), c = vP.xz * 1.9 + uT * vec2(-0.9, 1.1);
        s += vec2(n2(a + e) - n2(a - e), n2(a + e.yx) - n2(a - e.yx)) * 0.55 * mix(0.45, 1.0, f) * (1.0 - 0.8 * smoothstep(600.0, 2200.0, dist));
        s += vec2(n2(b + e) - n2(b - e), n2(b + e.yx) - n2(b - e.yx)) * 0.5 * f;
        s += vec2(n2(c + e) - n2(c - e), n2(c + e.yx) - n2(c - e.yx)) * 0.32 * f * f;
        vec3 n = normalize(vec3(-s.x, 1.0, -s.y)), r = reflect(-v, n); r.y = abs(r.y);
        float fr = 0.02 + 0.98 * pow(1.0 - max(dot(n, v), 0.0), 5.0);
        vec3 fundo = mix(vec3(0.004, 0.055, 0.12), vec3(0.01, 0.20, 0.27), smoothstep(-0.9, 1.7, vA * (1.0 - smoothstep(500.0, 1500.0, dist))) * 0.75 + 0.1 * n2(vP.xz * 0.02));
        vec3 cor = mix(fundo, ceu(r), clamp(fr, 0.0, 0.85));
        float esp = pow(max(dot(n, normalize(v + uSol)), 0.0), 340.0); cor += vec3(1.0, 0.9, 0.7) * esp * 2.4;
        float es = smoothstep(0.75, 1.45, vA + 0.6 * (fbm(vP.xz * 0.35 + uT * 0.12) - 0.5)) * smoothstep(0.46, 0.66, fbm(vP.xz * 1.7 - uT * 0.25)) * f;
        cor = mix(cor, vec3(0.86, 0.93, 0.95), es * 0.8);
        cor = mix(cor, ceu(vec3(-v.x, 0.0, -v.z)), 1.0 - exp(-pow(dist / uLonge, 1.6)));
        gl_FragColor = vec4(cor, 1.0);
        #include <colorspace_fragment>
      }` }));
  agua.frustumCulled = false; cena.add(agua);
  const altura = (x, z, t) => ONDAS.reduce((h, o) => h + o.a * Math.sin((o.x * x + o.z * z) * o.k - t * o.w), 0);

  const aviao = modelo.getObjectByName('aviao').clone(), barco = modelo.getObjectByName('barco').clone();
  const helices = ['helice_e', 'helice_d'].map((n) => aviao.getObjectByName(n));
  const casco = new THREE.Group(); casco.add(barco); cena.add(aviao, casco);

  // fumaça laranja de sinalização: bolas de fumaça que sobem, crescem e somem no vento
  const Q = 110, fg = new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(1, 1)), sem = new Float32Array(Q * 3);
  for (let i = 0; i < Q; i++) { sem[i * 3] = i / Q; sem[i * 3 + 1] = Math.random(); sem[i * 3 + 2] = Math.random(); }
  fg.setAttribute('aS', new THREE.InstancedBufferAttribute(sem, 3)); fg.instanceCount = Q;
  const fumaca = new THREE.Mesh(fg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: { ...U, uAcesa: { value: 0 } },
    vertexShader: `attribute vec3 aS; uniform float uT; varying vec2 vU; varying float vI, vR;
      void main(){ float i = fract(aS.x + uT * 0.075); vI = i; vR = aS.y; vU = uv - 0.5;
        vec3 p = vec3(0.6, 3.2, 2.0) + vec3(30.0 * pow(i, 1.35), 23.0 * pow(i, 0.72), -13.0 * i) + (vec3(aS.y, aS.z, fract(aS.y * 7.3)) - 0.5) * 13.0 * i;
        float t = 1.3 + 15.0 * pow(i, 0.8), g = aS.z * 6.28 + uT * 0.12 * (aS.y - 0.5); vec2 c = mat2(cos(g), -sin(g), sin(g), cos(g)) * position.xy * t;
        gl_Position = projectionMatrix * (modelViewMatrix * vec4(p, 1.0) + vec4(c, 0.0, 0.0)); }`,
    fragmentShader: `varying vec2 vU; varying float vI, vR; uniform float uT, uAcesa; uniform vec3 uSol; ${RUIDO}
      void main(){ float d = length(vU) * 2.0, n = fbm(vU * 4.5 + vR * 40.0 + uT * 0.05), a = smoothstep(1.0, 0.15, d + (n - 0.5) * 1.1);
        a *= smoothstep(0.0, 0.03, vI) * pow(1.0 - vI, 1.4) * 0.6 * uAcesa;
        gl_FragColor = vec4(mix(vec3(0.72, 0.13, 0.01), vec3(1.0, 0.48, 0.10), clamp(n * 1.3 + vU.y * 0.7, 0.0, 1.0)), a);
        #include <colorspace_fragment>
      }` }));
  fumaca.frustumCulled = false; cena.add(fumaca);

  // quadrado de busca: quatro barras amarelas boiando em volta do barco
  const busca = new THREE.Group(), barra = new THREE.MeshBasicMaterial({ color: 0xffd23f, toneMapped: false }); busca.visible = false; cena.add(busca);
  for (let i = 0; i < 4; i++) busca.add(new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), barra));

  let t = 0, voo = 0, comBarco = false;
  const frente = V(1, 0, 0), cima = V(0, 1, 0), lado = V(0, 0, 0), m = new THREE.Matrix4();
  // chega do oeste em linha reta, descendo, e depois dá voltas em torno do ponto marcado
  function lugar(s, p, f) {
    const VEL = 95, L = 780, d = s * VEL;
    if (d < L) { p.set(d - L, lerp(250, 62, smoothstep(d, 0, L * 0.95)), RAIO); f.set(1, -0.22 * (1 - smoothstep(d, L * 0.5, L)), 0).normalize(); return 0; }
    const a = (d - L) / RAIO; p.set(RAIO * Math.sin(a), 62, RAIO * Math.cos(a)); f.set(Math.cos(a), 0, -Math.sin(a)); return smoothstep(d - L, 0, 120) * 0.42;
  }
  function pousar(dt) {
    voo += dt;
    const rola = lugar(voo, aviao.position, frente);
    lado.crossVectors(frente, V(0, 1, 0)).normalize(); cima.crossVectors(lado, frente).applyAxisAngle(frente, -rola); lado.crossVectors(frente, cima);
    aviao.quaternion.setFromRotationMatrix(m.makeBasis(lado, cima, frente.clone().negate()));
    helices.forEach((h) => { h.rotation.z += dt * 34; });
  }
  const olho = V(0, 0, 0), mira = V(0, 0, 0);
  return {
    cena, aviao, U,
    cercar(lado) {   // em metros; 0 tira o quadrado
      busca.visible = lado > 0; U.uLonge.value = lado > 100 ? 11000 : 3600; const g = Math.max(0.45, lado * 0.007);
      busca.children.forEach((b, i) => { const s = i < 2 ? -1 : 1; if (i % 2) { b.position.set(s * lado / 2, 1.6, 0); b.scale.set(g, g, lado + g); } else { b.position.set(0, 1.6, s * lado / 2); b.scale.set(lado + g, g, g); } });
    },
    preparar(temBarco, jaChegou = false) { voo = jaChegou ? 12 : 0; busca.visible = false; U.uLonge.value = 3600; comBarco = temBarco; casco.visible = fumaca.visible = temBarco; fumaca.material.uniforms.uAcesa.value = 1; pousar(0); },
    // câmera da chegada: atrás do avião e, no fim, parada perto do barco. Devolve true quando a chegada acabou
    chegada(cam, alvo, estreita) {
      const k = smoothstep(voo, 3.0, 8.4), fim = comBarco ? (estreita ? V(34, 13, 44) : V(30, 10, 34)) : V(60, 22, 90);
      olho.copy(aviao.position).add(V(-62, 17, 26)); mira.copy(aviao.position).add(V(60, -8, -22));
      cam.position.lerpVectors(olho, fim, k); cam.position.y = Math.max(cam.position.y, 4);
      alvo.lerpVectors(mira, V(0, comBarco ? 7 : 5, 0), smoothstep(voo, 2.4, 6.6)); cam.lookAt(alvo);
      return voo > 8.5;
    },
    passar(dt, cam) {
      t += dt; U.uT.value = t; pousar(dt); ceu.position.copy(cam.position); ceu.position.y = 0;
      if (!comBarco) return;
      const h = altura(0, 0, t), fx = (altura(6, 0, t) - altura(-6, 0, t)) / 12, fz = (altura(0, 6, t) - altura(0, -6, t)) / 12;
      casco.position.y = h - 1.9; casco.rotation.set(fz * 0.8, 0.5, -fx * 0.8);
      fumaca.position.y = h - 1.6;
    },
    pontoBarco: (v) => v.set(0, casco.position.y + 11, 0),
  };
}
