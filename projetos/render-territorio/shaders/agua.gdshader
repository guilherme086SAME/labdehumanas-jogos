// Rio: a turbidez vem por trecho (textura de uma linha ao longo de x, de oeste/montante para leste/jusante).
shader_type spatial;
render_mode cull_disabled;

uniform vec3 cor_barro : source_color = vec3(0.45, 0.28, 0.12);
uniform vec3 cor_rasa : source_color = vec3(0.30, 0.58, 0.56);
uniform vec3 cor_funda : source_color = vec3(0.07, 0.26, 0.36);
uniform sampler2D turbidez : filter_linear, repeat_disable;   // R: 0 = limpo, 1 = barrento
uniform sampler2D mapa_relevo : filter_linear;
uniform sampler2D ondas : hint_normal, filter_linear_mipmap, repeat_enable;
uniform float area = 160.0;
uniform float alt_min = -4.0;
uniform float alt_max = 16.0;
uniform float nivel = -1.0;
uniform vec2 corrente = vec2(1.0, -0.25);

varying vec3 pm;

void vertex() {
	pm = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
}

void fragment() {
	vec2 uvm = pm.xz / area + 0.5;
	float h = mix(alt_min, alt_max, texture(mapa_relevo, uvm).r);
	float prof = clamp(nivel - h, 0.0, 4.0);

	vec3 limpa = mix(cor_rasa, cor_funda, smoothstep(0.0, 1.6, prof));
	vec3 barro = cor_barro * mix(1.15, 0.85, smoothstep(0.0, 1.5, prof));
	// pouca terra já deixa a água marrom (a mistura linear de azul e marrom dá cinza, que parece estrada)
	float limpeza = 1.0 - smoothstep(0.02, 0.4, texture(turbidez, vec2(uvm.x, 0.5)).r);
	vec3 cor = mix(barro, limpa, limpeza);

	vec2 uv = pm.xz * 0.12;
	vec3 n1 = texture(ondas, uv + TIME * corrente * 0.045).rgb;
	vec3 n2 = texture(ondas, uv * 1.8 - TIME * corrente * 0.03 + vec2(0.5)).rgb;
	NORMAL_MAP = normalize(mix(n1, n2, 0.5) * 2.0 - 1.0) * 0.5 + 0.5;
	NORMAL_MAP_DEPTH = 0.7;

	float espuma = 1.0 - smoothstep(0.0, 0.22, prof);
	espuma *= 0.6 + 0.4 * sin(TIME * 2.0 + pm.x * 0.8 + pm.z * 0.5);
	float fres = pow(1.0 - clamp(dot(NORMAL, VIEW), 0.0, 1.0), 4.0);

	// sedimento em faixas que descem com a correnteza
	float faixa = texture(ondas, pm.xz * vec2(0.02, 0.06) - TIME * corrente * 0.02).g;
	cor *= mix(0.88 + 0.28 * faixa, 1.0, limpeza * 0.7);
	ALBEDO = mix(cor + fres * vec3(0.12, 0.16, 0.2) * limpeza, vec3(0.92, 0.9, 0.82), espuma * 0.6);
	float a_limpa = 0.62 + 0.35 * smoothstep(0.0, 1.4, prof);
	ALPHA = clamp(mix(0.97, a_limpa, limpeza) + espuma * 0.4, 0.0, 1.0);
	// água barrenta é fosca; água limpa reflete o céu
	ROUGHNESS = mix(0.75, 0.1, limpeza);
	SPECULAR = mix(0.08, 0.35, limpeza);
}
