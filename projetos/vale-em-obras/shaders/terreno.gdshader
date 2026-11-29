// Chão do vale. Mistura terra degradada, lama, grama e chão de mata conforme o mapa de vida, e desenha no próprio
// solo o que a água faz: a película de enxurrada durante a chuva (barrenta onde leva terra), os sulcos de erosão que
// ficam depois, o mapa de "Ler o terreno" e o círculo de plantio.
shader_type spatial;

uniform sampler2D tex_seco : source_color, filter_linear_mipmap, repeat_enable;
uniform sampler2D tex_lama : source_color, filter_linear_mipmap, repeat_enable;
uniform sampler2D tex_grama : source_color, filter_linear_mipmap, repeat_enable;
uniform sampler2D tex_mata : source_color, filter_linear_mipmap, repeat_enable;
uniform sampler2D nor_seco : hint_normal, filter_linear_mipmap, repeat_enable;
uniform sampler2D nor_grama : hint_normal, filter_linear_mipmap, repeat_enable;
uniform sampler2D mapa_vida : filter_linear;
uniform sampler2D mapa_ruido : filter_linear, repeat_enable;
// água: RG = direção da enxurrada (0,5 = parado), B = quanta água junta, A = quanta terra ela leva
uniform sampler2D mapa_agua : filter_linear;
uniform sampler2D mapa_sulcos : filter_linear;
uniform sampler2D mapa_uso : filter_linear;      // 1 = lavoura (terra arada em leiras)
uniform float area = 160.0;
uniform float escala = 0.16;
uniform float nivel_agua = -1.0;
uniform float chuva = 0.0;      // 0 a 1: enxurrada correndo
uniform float molhado = 0.0;    // 0 a 1: solo molhado
uniform float ler = 0.0;        // 0 a 1: "Ler o terreno"
uniform vec4 previa = vec4(0.0, 0.0, 9.0, 0.0);   // x, z, raio, ativo
uniform bool simples = false;   // modo leve (celular): uma amostra por textura em vez de duas

varying vec3 pm;
varying vec3 nm;

void vertex() {
	pm = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	nm = normalize((MODEL_MATRIX * vec4(NORMAL, 0.0)).xyz);
}

// duas escalas da mesma textura para esconder a repetição
vec3 amostra(sampler2D t, vec2 uv) {
	if (simples) {
		return texture(t, uv).rgb;
	}
	return mix(texture(t, uv).rgb, texture(t, uv * 0.27 + vec2(0.37, 0.11)).rgb, 0.4);
}

// fios de água que correm na direção da enxurrada
float fios(vec2 p, vec2 dir, float vel) {
	vec2 perp = vec2(-dir.y, dir.x);
	float ao_longo = dot(p, dir);
	float de_lado = dot(p, perp);
	float a = texture(mapa_ruido, vec2(de_lado * 0.9, ao_longo * 0.12 - TIME * vel)).r;
	float b = texture(mapa_ruido, vec2(de_lado * 2.1 + 0.37, ao_longo * 0.2 - TIME * vel * 1.4)).r;
	return smoothstep(0.42, 0.72, a * 0.65 + b * 0.35);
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

	seco = seco * vec3(1.1, 0.86, 0.74);
	seco *= 0.82 + 0.36 * rn;
	vec3 morto = mix(seco, lama * vec3(0.95, 0.85, 0.72), margem);
	morto = mix(morto, morto * vec3(1.1, 0.85, 0.75), encosta);
	grama = grama * vec3(0.72, 1.08, 0.58) * (0.85 + 0.3 * rn);
	float densa = smoothstep(0.7, 1.0, vida + (rn - 0.5) * 0.6);
	vec3 vivo = mix(grama, mata * vec3(0.9, 0.95, 0.8), densa * 0.35);
	vivo = mix(vivo, lama * vec3(0.7, 0.85, 0.6), margem * 0.5);

	float t = smoothstep(0.32, 0.62, vida + (rn - 0.5) * 0.3);
	vec3 cor = mix(morto, vivo, t);
	float frente = smoothstep(0.08, 0.3, vida) * (1.0 - smoothstep(0.3, 0.55, vida));
	cor *= 1.0 - frente * 0.12;

	// lavoura: terra arada em leiras, com a textura real de terra
	float arado = texture(mapa_uso, uvm).r;
	if (arado > 0.01) {
		float leira = 0.5 + 0.5 * sin(pm.z * 2.6 + rn * 2.0);
		vec3 terra = lama * vec3(0.92, 0.72, 0.52) * (0.72 + 0.38 * leira);
		cor = mix(cor, terra, smoothstep(0.0, 0.6, arado));
	}

	// sulcos de erosão: a terra arrancada deixa valetas escuras e avermelhadas no solo exposto
	float sulco = texture(mapa_sulcos, uvm).r * (1.0 - t);
	sulco *= 0.75 + 0.5 * texture(mapa_ruido, pm.xz * 0.21).r;
	cor = mix(cor, cor * vec3(0.55, 0.38, 0.28), clamp(sulco * 1.3, 0.0, 0.85));

	// solo molhado: mais escuro e mais liso
	cor *= 1.0 - 0.28 * molhado;
	float rough = mix(0.97, 0.88, t) - 0.35 * molhado;

	// enxurrada (durante a chuva) e "Ler o terreno" (o mesmo caminho, mais devagar)
	vec4 ag = texture(mapa_agua, uvm);
	vec2 dir = ag.rg * 2.0 - 1.0;
	float forca = length(dir);
	if (forca > 0.05) {
		dir /= forca;
		// só onde a água se junta aparece um filete: mais largo quanto mais água
		float q = smoothstep(0.22, 0.42, ag.b) * smoothstep(0.05, 0.3, forca);
		float carga = smoothstep(0.08, 0.5, ag.a);
		// barrenta = ocre claro e contínua; limpa = azul e tracejada (as duas se distinguem sem depender da cor)
		vec3 agua_cor = mix(vec3(0.40, 0.66, 0.90), vec3(0.80, 0.53, 0.22), carga);
		float vis = max(chuva, ler);
		float ao_longo = dot(pm.xz, dir);
		float corre = 0.85 + 0.15 * sin(ao_longo * 0.9 - TIME * 5.0);
		float tracejado = step(0.4, fract(ao_longo * 0.18 - TIME * 0.8));
		float pelicula = q * corre * mix(tracejado, 1.0, carga) * vis;
		cor = mix(cor, agua_cor, clamp(pelicula, 0.0, 0.95));
		rough = mix(rough, 0.08, pelicula);
	}

	// círculo de plantio, desenhado no chão
	if (previa.w > 0.5) {
		float d = distance(pm.xz, previa.xy);
		float anel = smoothstep(0.7, 0.0, abs(d - previa.z)) * (0.7 + 0.3 * sin(TIME * 5.0));
		float dentro = (1.0 - smoothstep(previa.z - 0.5, previa.z, d)) * 0.18;
		cor = mix(cor, vec3(0.98, 0.78, 0.1), clamp(anel + dentro, 0.0, 1.0));
	}

	cor = mix(cor, cor * vec3(1.06, 1.0, 0.9), 0.6);
	ALBEDO = cor;
	NORMAL_MAP = mix(texture(nor_seco, uv).rgb, texture(nor_grama, uv * 0.9).rgb, t);
	NORMAL_MAP_DEPTH = 0.9;
	ROUGHNESS = clamp(rough, 0.1, 1.0);
	SPECULAR = 0.25 + 0.3 * molhado;
}
