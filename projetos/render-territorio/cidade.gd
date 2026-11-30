extends Node
## Cidade de Pedra Alta (Etapa 5 do Território em Alerta). Mundo separado do vale: morros ao norte com mata no topo e
## lavouras na encosta, a cidade na parte plana e o rio que desce do norte (nascente) para o sul (perto de quem olha).
## Cenas: pedra-alta (hoje), esquema (nascente, lavoura e cidade de uma vez), canal (rio de concreto), parques (margens
## verdes e áreas permeáveis) e corte-cidade (corte da rua com asfalto, bueiro, galeria e rio, sob chuva).
## Prédios e bueiro: Quaternius Downtown City (CC0). Árvores: Quaternius Stylized Nature (CC0). Chão: Poly Haven (CC0).

const AREA := 760.0
const CENTRO := Vector2(20, -120)
const RES := 512
const QUADRA := 46.0       # passo da grade de ruas (quadra de 34 m + rua de 12 m)
const RUA := 12.0
const LARG_RIO := 24.0

var v: Node3D
var cena := "pedra-alta"
var mapa := Image.new()     # R asfalto, G concreto (calçada, canal), B gramado e parque, A terra vermelha de lavoura
var ruido := FastNoiseLite.new()


func _init(vale: Node3D, c: String) -> void:
	v = vale
	cena = c
	ruido.seed = 31
	ruido.frequency = 0.02
	ruido.fractal_octaves = 3


func sstep(a: float, b: float, x: float) -> float:
	var t := clampf((x - a) / (b - a), 0.0, 1.0)
	return t * t * (3.0 - 2.0 * t)


func x_rio(z: float) -> float:
	return 24.0 + 0.22 * z + 10.0 * sin(z / 60.0)


## Morros ao norte (z negativo): sobem a partir de z = -170. Perto do rio a nascente fica num vale entre eles.
func altura(x: float, z: float) -> float:
	var morro := sstep(-165.0, -275.0, z)
	var h := 2.0 + 82.0 * morro * (0.85 + 0.15 * ruido.get_noise_2d(x * 0.25, z * 0.25))
	# vale do rio dentro dos morros
	var d := absf(x - x_rio(z))
	h = lerpf(h, 2.0 + 30.0 * morro, (1.0 - sstep(20.0, 90.0, d)) * morro * 0.7)
	# leito
	var meia := LARG_RIO * 0.5 + (6.0 if cena == "parques" else 0.0)
	var fundo := -2.5 if cena != "canal" else -3.5
	if cena == "canal":
		# canal de concreto: paredes retas
		if d < LARG_RIO * 0.5:
			h = fundo
		elif d < LARG_RIO * 0.5 + 4.0:
			h = 2.25
	else:
		h = lerpf(h, fundo + morro * 25.0, 1.0 - sstep(meia - 3.0, meia + 4.0, d))
	return h


func na_cidade(x: float, z: float) -> bool:
	return z > -165.0 and z < 200.0 and x > -260.0 and x < 300.0


func perto_rio(x: float, z: float, folga: float) -> bool:
	return absf(x - x_rio(z)) < LARG_RIO * 0.5 + folga


## Rua? (grade de quadras alinhada aos eixos)
func rua(x: float, z: float) -> bool:
	var fx := fposmod(x + 6.0, QUADRA)
	var fz := fposmod(z + 6.0, QUADRA)
	return fx < RUA or fz < RUA


func faixa_verde() -> float:
	return 34.0 if cena == "parques" else (2.0 if cena == "canal" else 7.0)


func quadra_parque(x: float, z: float) -> bool:
	if cena != "parques":
		return false
	var qx := int(floor((x + 6.0) / QUADRA))
	var qz := int(floor((z + 6.0) / QUADRA))
	return (qx * 7 + qz * 13) % 5 == 0


func _areas(x: float, z: float) -> Color:
	var asf := 0.0
	var conc := 0.0
	var grama := 0.0
	var lav := 0.0
	if na_cidade(x, z):
		var d := absf(x - x_rio(z))
		if d < LARG_RIO * 0.5 + faixa_verde():
			grama = 1.0
			if cena == "canal" and d < LARG_RIO * 0.5 + 4.0:
				conc = 1.0
		elif rua(x, z):
			asf = 1.0
		elif quadra_parque(x, z):
			grama = 1.0
		else:
			conc = 0.6   # quintal e calçada: chão impermeável
	else:
		var morro := sstep(-165.0, -275.0, z)
		var n := ruido.get_noise_2d(x, z)
		# lavouras na encosta dos morros, mata no topo (definido pela altura do terreno)
		if morro > 0.05 and morro < 0.55 and not perto_rio(x, z, 30.0):
			lav = sstep(-0.05, 0.05, ruido.get_noise_2d(x * 0.4, z * 0.4))
		grama = 0.4
	return Color(asf, conc, grama, lav)


func area(x: float, z: float) -> Color:
	var px := clampi(int(((x - CENTRO.x) / AREA + 0.5) * RES), 0, RES - 1)
	var pz := clampi(int(((z - CENTRO.y) / AREA + 0.5) * RES), 0, RES - 1)
	return mapa.get_pixel(px, pz)


func monta() -> void:
	mapa = Image.create(RES, RES, false, Image.FORMAT_RGBA8)
	for pz in RES:
		for px in RES:
			var x := (px + 0.5) / RES * AREA - AREA / 2.0 + CENTRO.x
			var z := (pz + 0.5) / RES * AREA - AREA / 2.0 + CENTRO.y
			mapa.set_pixel(px, pz, _areas(x, z))
	_terreno()
	_agua()
	_predios()
	_arvores()
	if cena == "cidade-chuva":
		_bueiros()


func _terreno() -> void:
	var passo := 2.0
	var n := int(AREA / passo)
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	for iz in n + 1:
		for ix in n + 1:
			var x := -AREA / 2.0 + ix * passo + CENTRO.x
			var z := -AREA / 2.0 + iz * passo + CENTRO.y
			st.add_vertex(Vector3(x, altura(x, z), z))
	for iz in n:
		for ix in n:
			var a := iz * (n + 1) + ix
			st.add_index(a)
			st.add_index(a + 1)
			st.add_index(a + n + 1)
			st.add_index(a + 1)
			st.add_index(a + n + 2)
			st.add_index(a + n + 1)
	st.generate_normals()
	var mi := MeshInstance3D.new()
	mi.mesh = st.commit()
	var sh := Shader.new()
	sh.code = """
shader_type spatial;
uniform sampler2D mapa : filter_linear;
uniform sampler2D t_asf : source_color, filter_linear_mipmap, repeat_enable;
uniform sampler2D t_conc : source_color, filter_linear_mipmap, repeat_enable;
uniform sampler2D t_capim : source_color, filter_linear_mipmap, repeat_enable;
uniform sampler2D t_mata : source_color, filter_linear_mipmap, repeat_enable;
uniform sampler2D t_verm : source_color, filter_linear_mipmap, repeat_enable;
uniform float area;
uniform vec2 centro;
uniform float chuva = 0.0;
varying vec3 pm;
varying vec3 nm;
void vertex() { pm = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; nm = (MODEL_MATRIX * vec4(NORMAL, 0.0)).xyz; }
void fragment() {
	vec4 m = texture(mapa, (pm.xz - centro) / area + 0.5);
	vec2 uv = pm.xz * 0.11;
	vec3 capim = texture(t_capim, uv).rgb * vec3(0.42, 0.58, 0.28);
	vec3 mata = texture(t_mata, uv).rgb * vec3(0.45, 0.55, 0.34);
	vec3 asf = texture(t_asf, pm.xz * 0.05).rgb * 0.55;
	vec3 conc = texture(t_conc, pm.xz * 0.08).rgb * vec3(0.8, 0.78, 0.74);
	float leira = smoothstep(0.35, 0.65, 0.5 + 0.5 * sin(pm.x * 1.9));
	vec3 verm = texture(t_verm, uv * 0.8).rgb * vec3(1.55, 0.72, 0.42);
	vec3 lav = mix(verm, pow(vec3(0.36, 0.44, 0.2), vec3(2.2)), leira);
	// no alto dos morros, mata
	vec3 cor = mix(capim, mata, smoothstep(42.0, 50.0, pm.y));
	cor = mix(cor, lav, m.a * (1.0 - smoothstep(42.0, 48.0, pm.y)));
	cor = mix(cor, conc, m.g);
	cor = mix(cor, asf, m.r);
	float rough = 0.95;
	if (chuva > 0.5) {
		cor *= 0.7;
		rough = mix(0.55, 0.3, max(m.r, m.g));
		// lâmina de água barrenta junto ao meio-fio, correndo pela rua
		vec2 f = mod(pm.xz + 6.0, 46.0);
		float sarjeta = max(smoothstep(2.2, 0.8, abs(f.x - 1.4)), smoothstep(2.2, 0.8, abs(f.y - 1.4))) + max(smoothstep(2.2, 0.8, abs(f.x - 10.6)), smoothstep(2.2, 0.8, abs(f.y - 10.6)));
		cor = mix(cor, pow(vec3(0.42, 0.36, 0.28), vec3(2.2)), clamp(sarjeta, 0.0, 1.0) * m.r * 0.8);
	}
	ALBEDO = cor;
	ROUGHNESS = rough;
}
"""
	var m := ShaderMaterial.new()
	m.shader = sh
	m.set_shader_parameter("mapa", ImageTexture.create_from_image(mapa))
	m.set_shader_parameter("t_asf", load("res://assets/cidade/T_Concrete_Asphalt_BaseColor.png"))
	m.set_shader_parameter("t_conc", load("res://assets/cidade/T_Concrete_BaseColor.png"))
	m.set_shader_parameter("t_capim", load("res://assets/texturas/leafy_grass_cor.jpg"))
	m.set_shader_parameter("t_mata", load("res://assets/texturas/forest_floor_cor.jpg"))
	m.set_shader_parameter("t_verm", load("res://assets/texturas/cracked_red_ground_cor.jpg"))
	m.set_shader_parameter("chuva", 1.0 if cena == "cidade-chuva" else 0.0)
	m.set_shader_parameter("area", AREA)
	m.set_shader_parameter("centro", CENTRO)
	mi.material_override = m
	v.add_child(mi)
	if cena == "canal":
		_paredes_canal()


func _agua() -> void:
	var pl := PlaneMesh.new()
	pl.size = Vector2(AREA, AREA)
	var mi := MeshInstance3D.new()
	mi.mesh = pl
	mi.position = Vector3(CENTRO.x, 0.4 if cena != "canal" else -1.6, CENTRO.y)
	var mt := StandardMaterial3D.new()
	mt.albedo_color = Color(0.50, 0.40, 0.28) if cena != "parques" else Color(0.38, 0.40, 0.34)
	mt.roughness = 0.85
	mt.metallic_specular = 0.1
	mi.material_override = mt
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	v.add_child(mi)


## Paredes de concreto do canal (rio retificado).
func _paredes_canal() -> void:
	var mt := StandardMaterial3D.new()
	mt.albedo_texture = load("res://assets/cidade/T_Concrete_BaseColor.png")
	mt.uv1_triplanar = true
	mt.uv1_scale = Vector3(0.12, 0.12, 0.12)
	mt.albedo_color = Color(0.85, 0.83, 0.8)
	for lado in [-1.0, 1.0]:
		var st := SurfaceTool.new()
		st.begin(Mesh.PRIMITIVE_TRIANGLES)
		var z := -165.0
		while z < 200.0:
			var z2 := z + 4.0
			var xa: float = x_rio(z) + lado * LARG_RIO * 0.5
			var xb: float = x_rio(z2) + lado * LARG_RIO * 0.5
			var q := [Vector3(xa, 2.3, z), Vector3(xb, 2.3, z2), Vector3(xb, -3.5, z2), Vector3(xa, -3.5, z)]
			for i in [0, 1, 2, 0, 2, 3]:
				st.add_vertex(q[i])
			# borda de concreto de 3 m em cima do muro (cobre a junção com o chão)
			var xa2: float = xa + lado * 3.0
			var xb2: float = xb + lado * 3.0
			var t := [Vector3(xa, 2.3, z), Vector3(xa2, 2.3, z), Vector3(xb2, 2.3, z2), Vector3(xb, 2.3, z2)]
			for i in [0, 1, 2, 0, 2, 3]:
				st.add_vertex(t[i])
			z = z2
		st.generate_normals()
		var mi := MeshInstance3D.new()
		mi.mesh = st.commit()
		mi.material_override = mt
		mt.cull_mode = BaseMaterial3D.CULL_DISABLED
		v.add_child(mi)


func _predios() -> void:
	var tipos := ["Building_Large_2", "Building_Medium_2_001", "Building_Small_1"]
	var casas := [["House", "HouseTexture1"], ["House2", "HouseTexture2"], ["House3", "HouseTexture3"], ["House4", "HouseTexture4"]]
	var rng := RandomNumberGenerator.new()
	var qx := -6
	while qx <= 6:
		var qz := -3
		while qz <= 4:
			var cx := qx * QUADRA - 6.0 + RUA + (QUADRA - RUA) * 0.5
			var cz := qz * QUADRA - 6.0 + RUA + (QUADRA - RUA) * 0.5
			rng.seed = qx * 131 + qz * 17
			var ok := na_cidade(cx, cz) and absf(cx - x_rio(cz)) > LARG_RIO * 0.5 + faixa_verde() + 16.0 and not quadra_parque(cx, cz)
			# centro com prédios; bairros de casas nas bordas e perto dos morros
			var centro := absf(cx - x_rio(cz)) < 150.0 and cz > -100.0
			if ok:
				for k in 4:
					var dx := -8.5 if k % 2 == 0 else 8.5
					var dz := -8.5 if k < 2 else 8.5
					var p := Vector3(cx + dx, 2.0, cz + dz)
					if centro and rng.randf() < 0.7:
						var t: String = tipos[rng.randi() % 3]
						var n := (load("res://assets/cidade/%s.gltf" % t) as PackedScene).instantiate() as Node3D
						v.add_child(n)
						n.scale = Vector3.ONE * rng.randf_range(0.55, 0.8)
						n.position = p
						n.rotation_degrees.y = 0.0 if dz > 0 else 180.0
					else:
						for c2 in 2:
							var c: Array = casas[rng.randi() % casas.size()]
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
							raiz.scale = Vector3.ONE * 4.4
							raiz.position = p + Vector3(-4.0 + 8.0 * c2, 0, 0)
							raiz.rotation.y = 0.0 if dz > 0 else PI
							v.add_child(raiz)
			qz += 1
		qx += 1


## Bueiros nas esquinas (Quaternius Downtown) para a cena de chuva na cidade.
func _bueiros() -> void:
	for qx in range(-4, 4):
		for qz in range(-3, 4):
			var x := qx * QUADRA - 6.0 + RUA + 0.6
			var z := qz * QUADRA - 6.0 + RUA * 0.5
			if not na_cidade(x, z) or perto_rio(x, z, 20.0):
				continue
			var n := (load("res://assets/cidade/Prop_Drain.gltf") as PackedScene).instantiate() as Node3D
			v.add_child(n)
			n.scale = Vector3.ONE * 2.0
			n.position = Vector3(x, 2.05, z)
			n.rotation_degrees.y = 90.0


func _arvores() -> void:
	var d: Array = v._modelo("res://assets/q/CommonTree_1.gltf")
	var d2: Array = v._modelo("res://assets/q/CommonTree_3.gltf")
	var rng := RandomNumberGenerator.new()
	rng.seed = 9
	var mata: Array = []
	var urb: Array = []
	for k in 60000:
		var x := rng.randf_range(CENTRO.x - AREA * 0.48, CENTRO.x + AREA * 0.48)
		var z := rng.randf_range(CENTRO.y - AREA * 0.48, CENTRO.y + AREA * 0.48)
		var h := altura(x, z)
		var c := area(x, z)
		if h > 46.0 and c.a < 0.3:
			mata.append(Vector2(x, z))
		elif Vector2(x, z).distance_to(Vector2(v.cam_pos.x, v.cam_pos.z)) < 70.0:
			continue
		elif na_cidade(x, z) and c.b > 0.5 and h > 1.0 and rng.randf() < (0.55 if cena == "parques" else 0.25):
			urb.append(Vector2(x, z))
		elif not na_cidade(x, z) and perto_rio(x, z, 22.0) and h > 1.0 and rng.randf() < 0.5:
			mata.append(Vector2(x, z))   # mata ciliar perto da nascente
	v._instancia(d, mata.slice(0, mata.size() / 2), Vector2(11.0, 17.0), 0.15, true)
	v._instancia(d2, mata.slice(mata.size() / 2), Vector2(11.0, 17.0), 0.15, true)
	v._instancia(d2, urb, Vector2(7.0, 11.0), 0.15, true)
