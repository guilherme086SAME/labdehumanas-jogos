// Caminho da terra: a faixa marrom que mostra, antes da chuva, por onde a água vai levar a terra até o rio.
// UV.x = metros ao longo do caminho; UV.y = 0 a 1 de um lado ao outro. A cor do vértice (alfa) diz quanta terra passa.
shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never, shadows_disabled, blend_mix;

uniform vec4 cor : source_color = vec4(0.66, 0.40, 0.17, 1.0);
uniform vec4 cor_agua : source_color = vec4(0.55, 0.36, 0.18, 1.0);
uniform float chuva = 0.0;      // 0 = só o aviso; 1 = enxurrada barrenta correndo
uniform float previa = 0.0;     // 1 = mostrando o que vai acontecer se o aluno confirmar

void fragment() {
	float s = UV.x;
	float t = UV.y;
	float borda = smoothstep(0.0, 0.18, t) * smoothstep(1.0, 0.82, t);
	float vel = mix(0.9, 3.2, chuva);
	// setas em ">" que andam no sentido da água
	float ch = fract(s * 0.32 - TIME * vel * 0.32 - abs(t - 0.5) * 0.9);
	float seta = smoothstep(0.0, 0.06, ch) * smoothstep(0.42, 0.28, ch);
	vec3 base = mix(cor.rgb, cor_agua.rgb, chuva);
	vec3 c = mix(base * 0.78, base * 1.3 + vec3(0.06), seta);
	float pulso = 1.0 - previa * 0.25 * (0.5 + 0.5 * sin(TIME * 5.0));
	ALBEDO = c;
	ALPHA = COLOR.a * borda * mix(0.62 + 0.38 * seta, 0.9, chuva) * pulso;
}
