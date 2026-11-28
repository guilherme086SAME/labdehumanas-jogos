// Plantas e árvores com vento. Cor e textura vêm do material original do pacote (Kenney, Quaternius, KayKit);
// folhas em "cartões" com transparência usam recorte (alpha scissor). A copa balança, o tronco quase não.
shader_type spatial;
render_mode cull_disabled;

uniform vec4 cor : source_color = vec4(1.0);
uniform sampler2D tex : source_color, filter_linear_mipmap, repeat_enable;
uniform bool usa_tex = false;
uniform float recorte = 0.0;
uniform float flexivel = 1.0;
uniform float vento = 1.0;

varying vec3 tinta;

void vertex() {
	tinta = COLOR.rgb;
	vec3 wp = (MODEL_MATRIX * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
	float k = max(VERTEX.y, 0.0) * flexivel;
	float s = sin(TIME * 1.6 + wp.x * 0.31 + wp.z * 0.23) + 0.35 * sin(TIME * 3.3 + wp.x * 0.9 + wp.z * 0.4);
	VERTEX.x += s * 0.045 * k * vento;
	VERTEX.z += s * 0.03 * k * vento;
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
