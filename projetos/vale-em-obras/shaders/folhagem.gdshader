// Plantas e árvores com vento. Cor e textura vêm do material original do pacote (Kenney, Quaternius, KayKit);
// folhas em "cartões" com transparência usam recorte (alpha scissor). A copa balança, o tronco quase não.
// O crescimento (brotar e sumir) é calculado aqui, na placa de vídeo: o jogo só avisa uma vez quando a planta muda de
// estado, pelos dados da instância (INSTANCE_CUSTOM = início, alvo 0/1, velocidade, atraso).
shader_type spatial;
render_mode cull_disabled;

global uniform float agora;

uniform vec4 cor : source_color = vec4(1.0);
uniform sampler2D tex : source_color, filter_linear_mipmap, repeat_enable;
uniform bool usa_tex = false;
uniform float recorte = 0.0;
uniform float flexivel = 1.0;
uniform float vento = 1.0;

varying vec3 tinta;

void vertex() {
	tinta = COLOR.rgb;
	// crescimento: com dados zerados (planta fora de malha instanciada), fica em tamanho normal
	vec4 c = INSTANCE_CUSTOM;
	float p = clamp((agora - c.x - c.w) * c.z, 0.0, 1.0);
	float k;
	if (c.y > 0.5) {
		float q = p - 1.0;
		k = 1.0 + 2.9 * q * q * q + 1.9 * q * q;   // brota com um leve salto no fim
	} else {
		k = (1.0 - p) * (1.0 - p);
	}
	VERTEX *= k;

	vec3 wp = (MODEL_MATRIX * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
	float h = max(VERTEX.y, 0.0) * flexivel;
	float s = sin(TIME * 1.6 + wp.x * 0.31 + wp.z * 0.23) + 0.35 * sin(TIME * 3.3 + wp.x * 0.9 + wp.z * 0.4);
	VERTEX.x += s * 0.045 * h * vento;
	VERTEX.z += s * 0.03 * h * vento;
}

void fragment() {
	vec4 t = usa_tex ? texture(tex, UV) : vec4(1.0);
	ALBEDO = cor.rgb * t.rgb * tinta;
	ALPHA = recorte > 0.0 ? t.a : 1.0;
	ALPHA_SCISSOR_THRESHOLD = max(recorte, 0.01);
	ROUGHNESS = 0.82;
	SPECULAR = 0.2;
	BACKLIGHT = ALBEDO * 0.3 * flexivel;
}
