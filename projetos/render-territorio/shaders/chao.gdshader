// Chão do vale para os quadros do Território em Alerta. As áreas vêm de um mapa (RGBA):
// R = chão de mata, G = lavoura em fileiras, B = terra vermelha exposta, A = sedimento na margem.
// O resto é capim. Texturas reais da Poly Haven (CC0); o shader só mistura e dá cor.
shader_type spatial;

uniform sampler2D tex_vermelho : source_color, filter_linear_mipmap, repeat_enable;
uniform sampler2D tex_lama : source_color, filter_linear_mipmap, repeat_enable;
uniform sampler2D tex_capim : source_color, filter_linear_mipmap, repeat_enable;
uniform sampler2D tex_mata : source_color, filter_linear_mipmap, repeat_enable;
uniform sampler2D nor_vermelho : hint_normal, filter_linear_mipmap, repeat_enable;
uniform sampler2D nor_capim : hint_normal, filter_linear_mipmap, repeat_enable;
uniform sampler2D mapa : filter_linear;
uniform sampler2D ruido : filter_linear, repeat_enable;
uniform sampler2D mapa_rep : filter_linear;   // replantio: fileiras de mudas com coroa de palha
uniform float area = 400.0;
uniform vec2 centro = vec2(0.0, 0.0);
uniform float nivel = 0.0;
uniform float chuva = 0.0;   // 1 = chovendo: chão molhado e enxurrada barrenta no solo nu

varying vec3 pm;
varying vec3 nm;

void vertex() {
	pm = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	nm = normalize((MODEL_MATRIX * vec4(NORMAL, 0.0)).xyz);
}

vec3 dupla(sampler2D t, vec2 uv) {
	return mix(texture(t, uv).rgb, texture(t, uv * 0.23 + vec2(0.31, 0.17)).rgb, 0.45);
}

void fragment() {
	vec2 uvm = (pm.xz - centro) / area + 0.5;
	vec4 m = texture(mapa, uvm);
	float rn = texture(ruido, pm.xz * 0.012).r;
	float rn2 = texture(ruido, pm.xz * 0.05).r;
	vec2 uv = pm.xz * 0.11;
	float inclin = 1.0 - nm.y;

	vec3 capim = dupla(tex_capim, uv) * vec3(0.55, 0.6, 0.36) * (0.85 + 0.3 * rn);
	// terra vermelha de latossolo, mais escura nos sulcos (onde a inclinação aumenta)
	vec3 verm = dupla(tex_vermelho, uv * 0.8) * vec3(1.55, 0.72, 0.42) + vec3(0.06, 0.0, -0.02);
	verm = mix(verm, verm * vec3(0.72, 0.5, 0.42), smoothstep(0.35, 0.7, inclin) * 0.6);
	verm *= 0.85 + 0.3 * rn2;
	vec3 mata = dupla(tex_mata, uv) * vec3(0.55, 0.62, 0.42);
	// lama úmida da margem, acinzentada, e areia clara onde secou
	vec3 areia = mix(dupla(tex_lama, uv * 1.2) * vec3(0.5, 0.48, 0.46), pow(vec3(0.55, 0.47, 0.34), vec3(2.2)), smoothstep(0.4, 0.7, rn2));
	// lavoura: leiras seguindo a curva de nível (ao longo de z), terra mais clara entre as fileiras
	float leira = smoothstep(0.35, 0.65, 0.5 + 0.5 * sin(pm.x * 1.9 + rn * 2.0));
	vec3 lav = mix(pow(vec3(0.48, 0.27, 0.16), vec3(2.2)), pow(vec3(0.36, 0.44, 0.2), vec3(2.2)), leira);

	vec3 cor = capim;
	cor = mix(cor, mata, smoothstep(0.2, 0.8, m.r));
	cor = mix(cor, verm, smoothstep(0.15, 0.75, m.b + (rn - 0.5) * 0.25));
	cor = mix(cor, lav, smoothstep(0.3, 0.7, m.g));
	cor = mix(cor, areia, smoothstep(0.2, 0.8, m.a + (rn2 - 0.5) * 0.3));
	// replantio: fileiras na curva de nível, coroa de palha clara em volta de cada muda
	float rep = texture(mapa_rep, uvm).r;
	if (rep > 0.01) {
		float fila = smoothstep(0.62, 0.8, 0.5 + 0.5 * sin(pm.x * 1.396));
		float cova = smoothstep(0.55, 0.85, 0.5 + 0.5 * sin(pm.z * 2.094));
		vec3 palha = pow(vec3(0.78, 0.68, 0.45), vec3(2.2)) * (0.9 + 0.2 * rn2);
		cor = mix(cor, palha, fila * mix(0.45, 0.95, cova) * rep);
	}
	// junto da água o chão é úmido e mais escuro
	float umido = 1.0 - smoothstep(nivel + 0.1, nivel + 1.2, pm.y);
	cor = mix(cor, cor * 0.72, umido);

	float rough = 0.95 - 0.3 * umido;
	if (chuva > 0.5) {
		// tudo molhado: mais escuro e mais brilhante
		cor *= 0.72;
		rough = 0.55;
		// enxurrada: filetes de água barrenta descendo a encosta, onde o solo está nu ou arado
		// a encosta desce para leste (+x), rumo ao rio: os filetes correm nesse sentido, meio sinuosos
		float la = pm.z + 3.0 * sin(pm.x * 0.08) + 1.5 * sin(pm.x * 0.21 + pm.z * 0.05);
		float fio = texture(ruido, vec2(la * 0.05, pm.x * 0.003)).r;
		float fio2 = texture(ruido, vec2(la * 0.13 + 0.4, pm.x * 0.006)).r;
		float filete = smoothstep(0.6, 0.64, fio) + 0.6 * smoothstep(0.63, 0.67, fio2);
		float nu = clamp(max(m.b, m.g) * 1.2, 0.0, 1.0) * smoothstep(0.08, 0.25, 1.0 - nm.y);
		vec3 barro = pow(vec3(0.40, 0.27, 0.17), vec3(2.2));
		float lamina = clamp(filete * nu, 0.0, 1.0);
		// nas partes baixas da encosta nua a água se junta numa lâmina contínua
		lamina = max(lamina, nu * smoothstep(14.0, 4.0, pm.y) * 0.85);
		cor = mix(cor * (1.0 - 0.25 * nu), barro, lamina * 0.9);
		rough = mix(rough, 0.05, lamina);
	}
	ALBEDO = cor;
	NORMAL_MAP = mix(texture(nor_capim, uv).rgb, texture(nor_vermelho, uv * 0.8).rgb, max(m.b, m.g));
	NORMAL_MAP_DEPTH = 1.0;
	ROUGHNESS = rough;
	SPECULAR = 0.2;
}
