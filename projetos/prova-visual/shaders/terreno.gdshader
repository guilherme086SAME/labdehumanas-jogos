// Chão que "se repinta": mistura terra degradada, lama, grama e chão de mata conforme o mapa de vida.
shader_type spatial;

uniform sampler2D tex_seco : source_color, filter_linear_mipmap, repeat_enable;
uniform sampler2D tex_lama : source_color, filter_linear_mipmap, repeat_enable;
uniform sampler2D tex_grama : source_color, filter_linear_mipmap, repeat_enable;
uniform sampler2D tex_mata : source_color, filter_linear_mipmap, repeat_enable;
uniform sampler2D nor_seco : hint_normal, filter_linear_mipmap, repeat_enable;
uniform sampler2D nor_grama : hint_normal, filter_linear_mipmap, repeat_enable;
uniform sampler2D mapa_vida : filter_linear;
uniform sampler2D mapa_ruido : filter_linear, repeat_enable;
uniform float area = 160.0;
uniform float escala = 0.16;
uniform float nivel_agua = -1.0;

varying vec3 pm;
varying vec3 nm;

void vertex() {
	pm = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	nm = normalize((MODEL_MATRIX * vec4(NORMAL, 0.0)).xyz);
}

uniform bool simples = false;   // modo leve (celular): uma amostra por textura em vez de duas

// duas escalas da mesma textura para esconder a repetição
vec3 amostra(sampler2D t, vec2 uv) {
	if (simples) {
		return texture(t, uv).rgb;
	}
	return mix(texture(t, uv).rgb, texture(t, uv * 0.27 + vec2(0.37, 0.11)).rgb, 0.4);
}

void fragment() {
	vec2 uvm = pm.xz / area + 0.5;
	float vida = texture(mapa_vida, uvm).r;
	float rn = texture(mapa_ruido, pm.xz * 0.015).r;
	vec2 uv = UV * escala;

	float margem = 1.0 - smoothstep(nivel_agua + 0.3, nivel_agua + 1.8, pm.y);
	float encosta = smoothstep(0.12, 0.35, 1.0 - nm.y);

	vec3 seco = amostra(tex_seco, uv);
	vec3 lama = amostra(tex_lama, uv * 1.3);
	vec3 grama = amostra(tex_grama, uv * 0.9) * vec3(0.95, 1.02, 0.85);
	vec3 mata = amostra(tex_mata, uv * 1.1);

	// terra degradada: latossolo avermelhado, com manchas grandes claras e escuras (erosão, crostas)
	seco = seco * vec3(1.1, 0.86, 0.74);
	seco *= 0.82 + 0.36 * rn;
	vec3 morto = mix(seco, lama * vec3(0.95, 0.85, 0.72), margem);
	morto = mix(morto, morto * vec3(1.1, 0.85, 0.75), encosta); // barranco exposto mais avermelhado
	// terra viva: grama dominante, chão de folhas em manchas
	grama = grama * vec3(0.72, 1.08, 0.58) * (0.85 + 0.3 * rn);
	float densa = smoothstep(0.7, 1.0, vida + (rn - 0.5) * 0.6);
	vec3 vivo = mix(grama, mata * vec3(0.9, 0.95, 0.8), densa * 0.35);
	vivo = mix(vivo, lama * vec3(0.7, 0.85, 0.6), margem * 0.5);

	float t = smoothstep(0.32, 0.62, vida + (rn - 0.5) * 0.3);
	vec3 cor = mix(morto, vivo, t);

	// frente úmida: a terra escurece um pouco antes de ficar verde
	float frente = smoothstep(0.08, 0.3, vida) * (1.0 - smoothstep(0.3, 0.55, vida));
	cor *= 1.0 - frente * 0.12;

	// gradação de cor do jogo: quente e levemente saturada
	cor = mix(cor, cor * vec3(1.06, 1.0, 0.9), 0.6);
	ALBEDO = cor;
	NORMAL_MAP = mix(texture(nor_seco, uv).rgb, texture(nor_grama, uv * 0.9).rgb, t);
	NORMAL_MAP_DEPTH = 0.9;
	ROUGHNESS = mix(0.97, 0.88, t);
	SPECULAR = 0.25;
}
