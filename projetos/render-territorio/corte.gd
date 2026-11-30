extends Node
## Corte lateral do vale (bloco-diagrama) para as cenas T3 e T4 do Território em Alerta.
## Uma fatia de 40 m do vale, vista de frente: topo com mata à esquerda, encosta de terra vermelha, várzea com mata
## ciliar, o rio em corte e a vila à direita. Na face da frente aparecem as camadas do solo e, no leito, a areia
## depositada (assoreamento). Chamado por vale.gd quando --cena=corte-assoreado ou --cena=corte-fundo.

## Alturas com exagero vertical (cerca de 1,8 vez), como nos blocos-diagrama dos livros, para a encosta e o leito se lerem.
const Z0 := -30.0
const Z1 := 30.0
const BASE := -20.0
const X_RIO0 := 42.0
const X_RIO1 := 82.0
const MARGEM := 2.0

var v: Node3D            # o vale.gd (para _modelo, _instancia, rng)
var assoreado := true
var nivel_agua := 0.0
var topo_areia := 0.0


func _init(vale: Node3D, cena: String) -> void:
	v = vale
	assoreado = cena == "corte-assoreado"
	# rio fundo: água 1,8 m abaixo da margem. Assoreado: a areia enche o leito e a mesma água chega quase à borda.
	nivel_agua = -1.6 if not assoreado else 1.7
	topo_areia = -8.2 if not assoreado else 0.1


func sstep(a: float, b: float, x: float) -> float:
	var t := clampf((x - a) / (b - a), 0.0, 1.0)
	return t * t * (3.0 - 2.0 * t)


## Perfil do terreno (sem a areia): altura em cada x.
func perfil(x: float) -> float:
	var h := MARGEM + 52.0 * sstep(12.0, -62.0, x) + 6.0 * sstep(-62.0, -110.0, x)
	h += 1.0 * sin(x * 0.31) * sstep(12.0, -40.0, x) * sstep(-70.0, -40.0, x)
	# calha do rio: margens inclinadas e fundo a 5,5 m abaixo da margem
	var dentro := sstep(X_RIO0, X_RIO0 + 5.0, x) * (1.0 - sstep(X_RIO1 - 5.0, X_RIO1, x))
	h = lerpf(h, MARGEM - 10.5, dentro)
	return h


func altura(x: float, z: float) -> float:
	return perfil(x) + 0.35 * sin(z * 0.4 + x * 0.1) * sstep(X_RIO0 + 2.0, X_RIO0 - 4.0, x)


func areia(x: float) -> float:
	# a areia depositada ocupa o leito até topo_areia
	if x <= X_RIO0 or x >= X_RIO1:
		return -INF
	return maxf(perfil(x), topo_areia) if perfil(x) < topo_areia else -INF


func monta() -> void:
	_superficie()
	_face()
	_agua()
	_plantas()
	_casas()


func _material(cor_topo: bool) -> ShaderMaterial:
	var sh := Shader.new()
	sh.code = """
shader_type spatial;
uniform sampler2D tex_vermelho : source_color, filter_linear_mipmap, repeat_enable;
uniform sampler2D tex_capim : source_color, filter_linear_mipmap, repeat_enable;
uniform sampler2D tex_mata : source_color, filter_linear_mipmap, repeat_enable;
uniform sampler2D tex_lama : source_color, filter_linear_mipmap, repeat_enable;
varying vec3 pm;
void vertex() { pm = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; }
void fragment() {
	vec2 uv = pm.xz * 0.11;
	vec3 verm = texture(tex_vermelho, uv).rgb * vec3(1.55, 0.72, 0.42);
	vec3 capim = texture(tex_capim, uv).rgb * vec3(0.55, 0.6, 0.36);
	vec3 mata = texture(tex_mata, uv).rgb * vec3(0.55, 0.62, 0.42);
	vec3 lama = texture(tex_lama, uv).rgb * vec3(0.75, 0.68, 0.58);
	float x = pm.x;
	vec3 cor = mata;
	cor = mix(cor, verm, smoothstep(-64.0, -58.0, x));
	cor = mix(cor, capim, smoothstep(8.0, 14.0, x));
	cor = mix(cor, lama, smoothstep(40.0, 44.0, x) * (1.0 - smoothstep(80.0, 84.0, x)));
	ALBEDO = cor;
	ROUGHNESS = 0.95;
}
"""
	var m := ShaderMaterial.new()
	m.shader = sh
	m.set_shader_parameter("tex_vermelho", load("res://assets/texturas/cracked_red_ground_cor.jpg"))
	m.set_shader_parameter("tex_capim", load("res://assets/texturas/leafy_grass_cor.jpg"))
	m.set_shader_parameter("tex_mata", load("res://assets/texturas/forest_floor_cor.jpg"))
	m.set_shader_parameter("tex_lama", load("res://assets/texturas/brown_mud_02_cor.jpg"))
	return m


func _superficie() -> void:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var nx := 230
	var nz := 20
	var x0 := -110.0
	var x1 := 130.0
	for iz in nz + 1:
		for ix in nx + 1:
			var x := lerpf(x0, x1, float(ix) / nx)
			var z := lerpf(Z0, Z1, float(iz) / nz)
			var h := altura(x, z)
			var a := areia(x)
			if a > -INF:
				h = maxf(h, a)
			st.add_vertex(Vector3(x, h, z))
	for iz in nz:
		for ix in nx:
			var i := iz * (nx + 1) + ix
			st.add_index(i)
			st.add_index(i + 1)
			st.add_index(i + nx + 1)
			st.add_index(i + 1)
			st.add_index(i + nx + 2)
			st.add_index(i + nx + 1)
	st.generate_normals()
	var mi := MeshInstance3D.new()
	mi.mesh = st.commit()
	mi.material_override = _material(true)
	v.add_child(mi)


## Face da frente (z = Z1) e as laterais: camadas do solo pintadas pela profundidade abaixo da superfície.
func _face() -> void:
	var sh := Shader.new()
	sh.code = """
shader_type spatial;
render_mode cull_disabled;
uniform sampler2D grao : filter_linear, repeat_enable;
varying vec3 pm;
varying float sup;
void vertex() { pm = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; sup = UV.y; }
void fragment() {
	float d = sup - pm.y;          // profundidade abaixo da superfície
	float g = texture(grao, pm.xy * 0.15).r;
	vec3 hum = vec3(0.24, 0.17, 0.11);    // horizonte A: escuro, com matéria orgânica
	vec3 lat = vec3(0.62, 0.27, 0.14);    // latossolo vermelho
	vec3 sap = vec3(0.72, 0.52, 0.36);    // saprolito: rocha alterada, mais clara
	vec3 roc = vec3(0.45, 0.43, 0.40);    // rocha
	float ondula = 0.4 * sin(pm.x * 0.12);
	vec3 cor = hum;
	cor = mix(cor, lat, smoothstep(1.0, 1.5, d + ondula * 0.3));
	cor = mix(cor, sap, smoothstep(10.0, 11.0, d + ondula));
	cor = mix(cor, roc, smoothstep(-15.0, -16.0, pm.y + ondula));   // rocha só no fundo do bloco
	cor *= 0.85 + 0.25 * g;
	ALBEDO = pow(cor, vec3(2.2));
	ROUGHNESS = 1.0;
}
"""
	var m := ShaderMaterial.new()
	m.shader = sh
	var g := NoiseTexture2D.new()
	g.seamless = true
	g.noise = FastNoiseLite.new()
	(g.noise as FastNoiseLite).frequency = 0.08
	m.set_shader_parameter("grao", g)
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var n := 480
	for k in n:
		var xa := lerpf(-110.0, 130.0, float(k) / n)
		var xb := lerpf(-110.0, 130.0, float(k + 1) / n)
		var ha := perfil(xa)
		var hb := perfil(xb)
		# superfície guardada no UV.y para o shader medir a profundidade
		var quad := [Vector3(xa, ha, Z1), Vector3(xb, hb, Z1), Vector3(xb, BASE, Z1), Vector3(xa, BASE, Z1)]
		var sups := [ha, hb, hb, ha]
		for idx in [0, 1, 2, 0, 2, 3]:
			st.set_normal(Vector3(0, 0, 1))
			st.set_uv(Vector2(0, sups[idx]))
			st.add_vertex(quad[idx])
	var mi := MeshInstance3D.new()
	mi.mesh = st.commit()
	mi.material_override = m
	v.add_child(mi)
	# laterais e fundo do bloco
	for x in [-110.0, 130.0]:
		var st2 := SurfaceTool.new()
		st2.begin(Mesh.PRIMITIVE_TRIANGLES)
		var h := perfil(x)
		var q2 := [Vector3(x, h, Z0), Vector3(x, h, Z1), Vector3(x, BASE, Z1), Vector3(x, BASE, Z0)]
		for idx in [0, 1, 2, 0, 2, 3]:
			st2.set_normal(Vector3(signf(x), 0, 0))
			st2.set_uv(Vector2(0, h))
			st2.add_vertex(q2[idx])
		var mi2 := MeshInstance3D.new()
		mi2.mesh = st2.commit()
		mi2.material_override = m
		v.add_child(mi2)
	if assoreado:
		_face_areia()


## A areia depositada no leito, em corte: camadas finas, claras, por cima do latossolo.
func _face_areia() -> void:
	var sh := Shader.new()
	sh.code = """
shader_type spatial;
render_mode cull_disabled;
varying vec3 pm;
void vertex() { pm = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; }
void fragment() {
	float camada = 0.5 + 0.5 * sin(pm.y * 9.0 + sin(pm.x * 0.3) * 2.0);
	vec3 cor = mix(vec3(0.80, 0.70, 0.52), vec3(0.66, 0.55, 0.40), camada * 0.6);
	ALBEDO = pow(cor, vec3(2.2));
	ROUGHNESS = 1.0;
}
"""
	var m := ShaderMaterial.new()
	m.shader = sh
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var n := 120
	for k in n:
		var xa := lerpf(X_RIO0, X_RIO1, float(k) / n)
		var xb := lerpf(X_RIO0, X_RIO1, float(k + 1) / n)
		var ba := perfil(xa)
		var bb := perfil(xb)
		if ba >= topo_areia and bb >= topo_areia:
			continue
		var q := [Vector3(xa, topo_areia, Z1 + 0.02), Vector3(xb, topo_areia, Z1 + 0.02), Vector3(xb, minf(bb, topo_areia), Z1 + 0.02), Vector3(xa, minf(ba, topo_areia), Z1 + 0.02)]
		for idx in [0, 1, 2, 0, 2, 3]:
			st.set_normal(Vector3(0, 0, 1))
			st.add_vertex(q[idx])
	var mi := MeshInstance3D.new()
	mi.mesh = st.commit()
	mi.material_override = m
	v.add_child(mi)


## Água: a superfície do rio e a face da frente, translúcida, barrenta.
func _agua() -> void:
	var m := StandardMaterial3D.new()
	m.albedo_color = Color(0.52, 0.40, 0.26, 0.82) if assoreado else Color(0.42, 0.38, 0.28, 0.78)
	m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	m.roughness = 0.35
	m.cull_mode = BaseMaterial3D.CULL_DISABLED
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	# superfície
	var xa := X_RIO0 - 1.0
	var xb := X_RIO1 + 1.0
	var top := [Vector3(xa, nivel_agua, Z0), Vector3(xb, nivel_agua, Z0), Vector3(xb, nivel_agua, Z1), Vector3(xa, nivel_agua, Z1)]
	for idx in [0, 1, 2, 0, 2, 3]:
		st.set_normal(Vector3.UP)
		st.add_vertex(top[idx])
	# face da frente, recortada pelo fundo (ou pela areia)
	var n := 80
	for k in n:
		var x0 := lerpf(xa, xb, float(k) / n)
		var x1 := lerpf(xa, xb, float(k + 1) / n)
		var f0 := maxf(perfil(x0), topo_areia if assoreado else -INF)
		var f1 := maxf(perfil(x1), topo_areia if assoreado else -INF)
		if f0 >= nivel_agua and f1 >= nivel_agua:
			continue
		var q := [Vector3(x0, nivel_agua, Z1 + 0.04), Vector3(x1, nivel_agua, Z1 + 0.04), Vector3(x1, minf(f1, nivel_agua), Z1 + 0.04), Vector3(x0, minf(f0, nivel_agua), Z1 + 0.04)]
		for idx in [0, 1, 2, 0, 2, 3]:
			st.set_normal(Vector3(0, 0, 1))
			st.add_vertex(q[idx])
	var mi := MeshInstance3D.new()
	mi.mesh = st.commit()
	mi.material_override = m
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	v.add_child(mi)


func _pontos(x0: float, x1: float, passo: float, semente: int) -> Array:
	var rng := RandomNumberGenerator.new()
	rng.seed = semente
	var pts: Array = []
	var x := x0
	while x < x1:
		var z := Z0 + 2.0
		while z < Z1 - 2.0:
			pts.append(Vector2(x + rng.randf_range(-passo * 0.4, passo * 0.4), z + rng.randf_range(-passo * 0.4, passo * 0.4)))
			z += passo
		x += passo
	return pts


func _planta(arq: String, pts: Array, alt: Vector2) -> void:
	var d: Array = v._modelo(arq)
	var aabb: AABB = d[2]
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.use_colors = true
	mm.mesh = d[0]
	mm.instance_count = pts.size()
	var rng := RandomNumberGenerator.new()
	for k in pts.size():
		var p: Vector2 = pts[k]
		rng.seed = hash(p)
		var e := rng.randf_range(alt.x, alt.y) / maxf(aabb.size.y, 0.01)
		var b := Basis(Vector3.UP, rng.randf() * TAU).scaled(Vector3.ONE * e)
		mm.set_instance_transform(k, Transform3D(b, Vector3(p.x, altura(p.x, p.y) - 0.1, p.y)) * (d[1] as Transform3D))
		var t := rng.randf_range(0.88, 1.12)
		mm.set_instance_color(k, Color(t, t, t * 0.95))
	var mmi := MultiMeshInstance3D.new()
	mmi.multimesh = mm
	v.add_child(mmi)


func _plantas() -> void:
	var arv := ["CommonTree_1", "CommonTree_2", "CommonTree_3", "CommonTree_4", "CommonTree_5"]
	var topo := _pontos(-108.0, -60.0, 5.5, 3)
	var cil := _pontos(26.0, X_RIO0 - 1.0, 4.5, 4)
	for k in 5:
		var a: Array = []
		for i in topo.size():
			if i % 5 == k:
				a.append(topo[i])
		_planta("res://assets/q/%s.gltf" % arv[k], a, Vector2(12.0, 17.0))
		var b: Array = []
		for i in cil.size():
			if i % 5 == k:
				b.append(cil[i])
		_planta("res://assets/q/%s.gltf" % arv[k], b, Vector2(8.0, 12.0))
	# capim na várzea e nas margens; tufos ralos na encosta
	_planta("res://assets/q/Grass_Common_Tall.gltf", _pontos(10.0, X_RIO0, 1.6, 5), Vector2(0.8, 1.3))
	_planta("res://assets/q/Grass_Common_Tall.gltf", _pontos(X_RIO1 + 1.0, 128.0, 1.6, 6), Vector2(0.8, 1.3))
	var tufos := _pontos(-58.0, 8.0, 3.5, 7)
	_planta("res://assets/q/Grass_Wispy_Short.gltf", tufos.slice(0, tufos.size() / 3), Vector2(0.5, 0.9))
	_planta("res://assets/q/Bush_Common.gltf", _pontos(-108.0, -62.0, 3.0, 8), Vector2(1.5, 3.0))


func _casas() -> void:
	var casas := [["House", "HouseTexture1"], ["House2", "HouseTexture2"], ["House4", "HouseTexture4"]]
	var xs := [96.0, 110.0, 122.0]
	for k in 3:
		var c: Array = casas[k]
		var d: Array = v._modelo("res://assets/casas/%s.fbx" % c[0])
		var mi := MeshInstance3D.new()
		mi.mesh = d[0]
		var mt := StandardMaterial3D.new()
		mt.albedo_texture = load("res://assets/casas/%s.png" % c[1])
		mt.texture_filter = BaseMaterial3D.TEXTURE_FILTER_NEAREST
		mt.albedo_color = Color(0.82, 0.78, 0.72)
		mi.material_override = mt
		var raiz := Node3D.new()
		raiz.add_child(mi)
		mi.transform = d[1]
		raiz.scale = Vector3.ONE * 4.6
		raiz.position = Vector3(xs[k], perfil(xs[k]) - 0.1, -4.0 + 6.0 * (k % 2))
		raiz.rotation.y = deg_to_rad(-90.0)
		v.add_child(raiz)
