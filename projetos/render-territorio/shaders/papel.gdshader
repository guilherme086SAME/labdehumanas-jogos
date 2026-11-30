// Acabamento de papel e cor, aplicado sobre a imagem já renderizada (pós-processo, não ilustração).
// 1) filtro de Kuwahara: junta a cor em manchas, como pincelada larga; 2) paleta terrosa de baixo contraste;
// 3) contorno leve de tinta onde a cor muda muito; 4) grão de papel e manchas de pigmento.
shader_type canvas_item;

uniform sampler2D tela : hint_screen_texture, filter_linear_mipmap;
uniform sampler2D grao : filter_linear, repeat_enable;     // ruído fino (grão do papel)
uniform sampler2D manchas : filter_linear, repeat_enable;  // ruído largo (pigmento irregular)
uniform int raio = 3;
uniform float forca_tinta = 0.35;
uniform vec3 papel : source_color = vec3(0.91, 0.86, 0.78);

vec3 regiao(vec2 uv, vec2 px, int x0, int x1, int y0, int y1, out float var) {
	vec3 soma = vec3(0.0);
	vec3 soma2 = vec3(0.0);
	float n = 0.0;
	for (int x = x0; x <= x1; x++) {
		for (int y = y0; y <= y1; y++) {
			vec3 c = textureLod(tela, uv + vec2(float(x), float(y)) * px, 0.0).rgb;
			soma += c;
			soma2 += c * c;
			n += 1.0;
		}
	}
	vec3 media = soma / n;
	vec3 v = soma2 / n - media * media;
	var = v.r + v.g + v.b;
	return media;
}

void fragment() {
	vec2 uv = SCREEN_UV;
	vec2 px = SCREEN_PIXEL_SIZE;
	float v0; float v1; float v2; float v3;
	vec3 a = regiao(uv, px, -raio, 0, -raio, 0, v0);
	vec3 b = regiao(uv, px, 0, raio, -raio, 0, v1);
	vec3 c = regiao(uv, px, -raio, 0, 0, raio, v2);
	vec3 d = regiao(uv, px, 0, raio, 0, raio, v3);
	vec3 cor = a;
	float mv = v0;
	if (v1 < mv) { mv = v1; cor = b; }
	if (v2 < mv) { mv = v2; cor = c; }
	if (v3 < mv) { mv = v3; cor = d; }

	// paleta: menos saturação e menos contraste, sombras quentes, luzes cor de papel
	float l = dot(cor, vec3(0.299, 0.587, 0.114));
	cor = mix(vec3(l), cor, 0.92);
	// sombras puxadas para o marrom quente, luzes para o papel, sem apagar o contraste
	cor = cor * vec3(1.02, 0.98, 0.9) + vec3(0.03, 0.02, 0.0);
	cor = mix(cor, cor * papel * 1.1, 0.35);

	// contorno de tinta: diferença de luminância entre vizinhos
	float lx = dot(textureLod(tela, uv + vec2(px.x * 1.5, 0.0), 0.0).rgb - textureLod(tela, uv - vec2(px.x * 1.5, 0.0), 0.0).rgb, vec3(0.333));
	float ly = dot(textureLod(tela, uv + vec2(0.0, px.y * 1.5), 0.0).rgb - textureLod(tela, uv - vec2(0.0, px.y * 1.5), 0.0).rgb, vec3(0.333));
	float borda = smoothstep(0.08, 0.3, length(vec2(lx, ly)));
	cor = mix(cor, cor * vec3(0.42, 0.36, 0.3), borda * forca_tinta);

	// pigmento irregular e grão do papel
	vec2 asp = vec2(1.0, SCREEN_PIXEL_SIZE.x / SCREEN_PIXEL_SIZE.y);
	float mch = texture(manchas, uv * asp * 2.5).r;
	cor *= 0.94 + 0.12 * mch;
	float g = texture(grao, uv * asp * 9.0).r;
	cor = mix(cor, cor * (0.86 + 0.28 * g), 0.55);
	cor = mix(cor, papel, 0.03);
	COLOR = vec4(cor, 1.0);
}
