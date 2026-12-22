// A Terra vista do espaço: o eixo inclinado aponta sempre para o mesmo lado, e a Terra muda de lugar em volta do Sol.
// Tamanhos e distâncias fora de escala; inclinação (23,44°), sentido da rotação e da volta são os reais.
import * as THREE from 'three';

const rad = THREE.MathUtils.degToRad, V = (x, y, z) => new THREE.Vector3(x, y, z);
const ORBITA = 420, R = 110, RS = 58, VIRA = -15;   // VIRA: gira o conjunto para março não ficar escondido atrás do Sol
const ONDE = { marco: 90, junho: 180, setembro: 270, dezembro: 360 };   // graus na órbita, no sentido anti-horário visto do norte
const POA = [-30.03, -51.2];
const naBola = (lat, lon, r = R) => V(Math.cos(rad(lat)) * Math.cos(rad(lon)), Math.sin(rad(lat)), -Math.cos(rad(lat)) * Math.sin(rad(lon))).multiplyScalar(r);

export function criarTerra({ tl, aoQuadro, cam, controles, quadro, ativa, rapidez }) {
  const cena = new THREE.Scene(); cena.background = new THREE.Color(0x070b16);
  const luz = { uTex: { value: null }, uCentro: { value: V(0, 0, 0) } };
  tl.loadAsync('media/terra-2048.webp').then((t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; luz.uTex.value = t; });
  const VERT = `varying vec3 vN; varying vec2 vU; void main(){ vU = uv; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
  const bola = new THREE.Mesh(new THREE.SphereGeometry(R, 72, 48), new THREE.ShaderMaterial({ uniforms: luz, toneMapped: false, vertexShader: VERT,
    fragmentShader: `varying vec3 vN; varying vec2 vU; uniform sampler2D uTex; uniform vec3 uCentro; void main(){
      float d = dot(normalize(vN), normalize(-uCentro));
      gl_FragColor = vec4(texture2D(uTex, vU).rgb * mix(0.13, 1.35, smoothstep(-0.05, 0.16, d)), 1.0);
      #include <colorspace_fragment>
    }` }));
  // a volta que Porto Alegre faz num dia: amarela onde é dia, azul onde é noite
  const faixa = new THREE.Mesh(new THREE.TorusGeometry(R * Math.cos(rad(POA[0])) * 1.012, 2.1, 10, 180).rotateX(Math.PI / 2), new THREE.ShaderMaterial({ uniforms: luz, toneMapped: false,
    vertexShader: `varying vec3 vP; void main(){ vP = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `varying vec3 vP; uniform vec3 uCentro; void main(){
      gl_FragColor = vec4(dot(vP - uCentro, -uCentro) > 0.0 ? vec3(1.0, 0.72, 0.05) : vec3(0.12, 0.32, 0.95), 1.0);
      #include <colorspace_fragment>
    }` }));
  faixa.position.y = R * Math.sin(rad(POA[0])) * 1.012;
  const linha = (cor) => new THREE.MeshBasicMaterial({ color: cor, toneMapped: false });
  const equador = new THREE.Mesh(new THREE.TorusGeometry(R * 1.003, 0.9, 8, 160).rotateX(Math.PI / 2), linha(0xffffff));
  const eixo = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, R * 2.7, 12), linha(0xff5a4a));
  const alfinete = new THREE.Mesh(new THREE.SphereGeometry(5, 20, 14), linha(0xffffff)); alfinete.position.copy(naBola(...POA, R * 1.03));
  const gira = new THREE.Group(); gira.add(bola, alfinete);
  const terra = new THREE.Group(); terra.add(gira, faixa, equador, eixo);
  terra.quaternion.setFromUnitVectors(V(0, 1, 0), V(Math.sin(rad(23.44)) * Math.cos(rad(VIRA)), Math.cos(rad(23.44)), -Math.sin(rad(23.44)) * Math.sin(rad(VIRA))));
  const sol = new THREE.Mesh(new THREE.SphereGeometry(RS, 48, 32), linha(0xffe9a8));
  const brilho = new THREE.Mesh(new THREE.PlaneGeometry(RS * 6, RS * 6), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 vU; void main(){ vU = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec2 vU; void main(){ float b = max(0.0, 1.0 - length(vU)); gl_FragColor = vec4(vec3(1.0, 0.72, 0.3) * pow(b, 2.6), 1.0); }' }));
  const orbita = new THREE.Mesh(new THREE.RingGeometry(ORBITA - 1.2, ORBITA + 1.2, 200).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x5a6c8e, side: THREE.DoubleSide, toneMapped: false }));
  cena.add(terra, sol, brilho, orbita);

  let ang = ONDE.marco, alvo = ang;
  const lugar = (a) => V(Math.cos(rad(a + VIRA)), 0, -Math.sin(rad(a + VIRA))).multiplyScalar(ORBITA);
  const por = () => { terra.position.copy(lugar(ang)); luz.uCentro.value.copy(terra.position); };
  function enquadrar() {   // o Sol e a Terra sempre juntos na tela
    const p = terra.position, f = R * 1.3, cx = new THREE.Box3(V(p.x - f, -f, p.z - f), V(p.x + f, f, p.z + f)).union(new THREE.Box3(V(-RS, -RS, -RS), V(RS, RS, RS)));
    cam.fov = 38; cam.updateProjectionMatrix();
    const w = quadro.vista(V(0, 0.42, 1), cx, 1.04);
    cam.position.copy(w.pos); controles.target.copy(w.alvo); cam.lookAt(w.alvo);
  }
  por();
  gira.rotation.y = rad(-20);
  aoQuadro.push((dt) => {
    if (!ativa()) return;
    gira.rotation.y += dt * 0.55 * rapidez();   // de oeste para leste
    if (alvo > ang) {
      ang = Math.min(alvo, ang + dt * 55 * rapidez()); por(); enquadrar();
      if (ang === alvo) { ang %= 360; alvo = ang; }
    }
    brilho.quaternion.copy(cam.quaternion);
  });
  const mundo = (o, p) => o.localToWorld(p.clone());
  return {
    cena, enquadrar,
    mes(k, ja = false) { const a = ONDE[k]; alvo = a; while (alvo < ang - 0.01) alvo += 360; if (ja) { ang = alvo = a; por(); } },
    pontos: {
      sol: () => V(0, RS * 1.15, 0), norte: () => mundo(terra, V(0, R * 1.38, 0)), sul: () => mundo(terra, V(0, -R * 1.42, 0)), terra: () => terra.position.clone(),
      poa: () => mundo(gira, naBola(...POA, R * 1.05)),
    },
    poaVisivel: () => { const p = mundo(gira, naBola(...POA)); return p.clone().sub(terra.position).dot(cam.position.clone().sub(p)) > 0; },
  };
}
