// Plantas e árvores Kenney com vento: a cor vem do material original; a copa balança, o tronco quase não.
shader_type spatial;

uniform vec4 cor : source_color = vec4(1.0);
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
	ALBEDO = cor.rgb * tinta;
	ROUGHNESS = 0.82;
	SPECULAR = 0.2;
	BACKLIGHT = cor.rgb * 0.25 * flexivel;
}
