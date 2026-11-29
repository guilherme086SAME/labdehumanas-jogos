// Preenchimento do letreiro: degradê de cima para baixo em cada linha de texto, com um brilho que atravessa as
// letras de tempos em tempos. Aplicado só à camada da frente do letreiro (a de trás leva o contorno e a sombra).
shader_type canvas_item;

uniform vec4 cima : source_color = vec4(1.0, 0.96, 0.82, 1.0);
uniform vec4 baixo : source_color = vec4(0.98, 0.77, 0.10, 1.0);
uniform float altura = 120.0;   // altura da linha, em pixels do controle
uniform float brilho = 1.0;

varying float py;
varying float px;

void vertex() {
	py = VERTEX.y;
	px = VERTEX.x;
}

void fragment() {
	float a = texture(TEXTURE, UV).a * COLOR.a;
	float f = clamp(py / altura, 0.0, 1.0);
	vec3 cor = mix(cima.rgb, baixo.rgb, smoothstep(0.15, 0.95, f));
	// faixa de luz diagonal que passa a cada 6 s
	float faixa = fract(TIME / 6.0) * 2.4 - 0.4;
	float d = abs((px / (altura * 6.0)) - faixa + f * 0.25);
	cor += vec3(1.0, 0.95, 0.8) * smoothstep(0.06, 0.0, d) * 0.35 * brilho;
	COLOR = vec4(cor, a);
}
