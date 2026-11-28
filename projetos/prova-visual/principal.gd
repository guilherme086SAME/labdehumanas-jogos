extends Node3D
## Prova de visual do jogo de restauração (lab de humanas).
## Oeste degradado, leste restaurado. Tocar no chão planta uma muda: o chão se repinta em volta e a vegetação brota.
## Convenção: Norte = -Z, Leste = +X, 1 unidade = 1 metro.

const AREA := 160.0       # lado do terreno (m)
const JOGO := 46.0        # metade da área jogável (m)
const RES := 256          # resolução dos mapas de vida e relevo
const PASSO := 0.8        # espaçamento da malha do terreno (m)
const NIVEL := -1.0       # nível da água
const ALT_MIN := -4.0
const ALT_MAX := 16.0
const ELEV := 42.0        # inclinação da câmera (graus)
const RIO := [Vector2(-95, 24), Vector2(-62, 19), Vector2(-40, 26), Vector2(-16, 16), Vector2(4, 4), Vector2(24, 7), Vector2(46, -6), Vector2(95, -14)]

const SH_TERRENO := preload("res://shaders/terreno.gdshader")
const SH_AGUA := preload("res://shaders/agua.gdshader")
const SH_FOLHA := preload("res://shaders/folhagem.gdshader")

var LEVE := false   # modo leve (celular): menos capim, sem suavização, resolução 3D menor, sombras menores
var lbl_fps: Label
var pivo_alvo := Vector3(0, 0, 4)
var vida := PackedByteArray()
var vida_ini := PackedByteArray()
var ruido := PackedFloat32Array()
var borda := PackedFloat32Array()
var img_vida: Image
var tex_vida: ImageTexture
var tex_relevo: ImageTexture
var tex_ruido: NoiseTexture2D
var vida_mudou := false
var fontes: Array = []
var fila: Array = []        # plantios agendados (restaurar tudo)
var grupos: Array = []
var mudas: Array = []
var pontos_margem: Array = []
var mat_agua: ShaderMaterial
var limpeza := 0.0
var limpeza_alvo := 0.0
var cache_malhas := {}

var camera: Camera3D
var attrs: CameraAttributesPractical
var pivo := Vector3(0, 0, 4)
var yaw := deg_to_rad(-35.0)
var yaw_alvo := yaw
var dist := 100.0
var dist_alvo := 100.0

var lbl_vida: Label
var lbl_aviso: Label
var aviso_t := 0.0
var tempo := 0.0
var acum := 0.0
var args := {}
var arrastando := false
var moveu := false
var toque_ini := Vector2.ZERO
var toques := {}
var pinca_ant := 0.0


func _ready() -> void:
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--"):
			var kv := a.substr(2).split("=", true, 1)
			args[kv[0]] = kv[1] if kv.size() > 1 else "1"
	# na web, os mesmos parâmetros vêm do endereço: ?leve, ?alto, ?fps
	if OS.has_feature("web"):
		var q: String = str(JavaScriptBridge.eval("window.location.search", true))
		for par in q.trim_prefix("?").split("&", false):
			var kv := par.split("=", true, 1)
			args[kv[0]] = kv[1] if kv.size() > 1 else "1"
	var celular := OS.has_feature("web_ios") or OS.has_feature("web_android") or OS.has_feature("mobile")
	LEVE = (celular or args.has("leve")) and not args.has("alto")
	if LEVE:
		get_viewport().msaa_3d = Viewport.MSAA_DISABLED
		get_viewport().scaling_3d_scale = 0.75
	if args.has("yaw"): yaw = deg_to_rad(float(args["yaw"])); yaw_alvo = yaw
	if args.has("dist"): dist = float(args["dist"]); dist_alvo = dist
	if args.has("pivo"):
		var c: PackedStringArray = args["pivo"].split(",")
		pivo = Vector3(float(c[0]), 0, float(c[1]))
	pivo_alvo = pivo
	_mapas()
	_luz_e_ceu()
	_terreno()
	_agua()
	_vegetacao()
	_hu()
	# _polen()  # pólen fica invisível na vista geral; volta quando a câmera puder chegar perto
	_camera()
	_interface()
	_mede()
	limpeza = limpeza_alvo
	get_viewport().size_changed.connect(_escala_interface)
	_escala_interface()
	if args.has("plantar"):
		for par in args["plantar"].split(";"):
			var c: PackedStringArray = par.split(",")
			plantar(Vector2(float(c[0]), float(c[1])))
	if args.has("restaurar"):
		restaurar_tudo()


# ---------- relevo ----------
func sstep(a: float, b: float, x: float) -> float:
	var t := clampf((x - a) / (b - a), 0.0, 1.0)
	return t * t * (3.0 - 2.0 * t)


func dist_rio(x: float, z: float) -> float:
	var d := 1e9
	var p := Vector2(x, z)
	for i in RIO.size() - 1:
		var a: Vector2 = RIO[i]
		var ab: Vector2 = RIO[i + 1] - a
		var t := clampf((p - a).dot(ab) / ab.length_squared(), 0.0, 1.0)
		d = minf(d, p.distance_to(a + ab * t))
	return d


func altura(x: float, z: float) -> float:
	var h := 1.1 * sin(x / 17.0) * cos(z / 13.0) + 0.5 * sin((x + z) / 7.0) + 0.9
	h += 11.0 * exp(-(pow(x + 34.0, 2) + pow(z + 28.0, 2)) / 520.0)   # morro a noroeste
	h += 6.0 * exp(-(pow(x - 28.0, 2) + pow(z + 36.0, 2)) / 320.0)    # colina a nordeste
	h += 7.0 * sstep(48.0, 78.0, absf(z)) + 6.0 * sstep(52.0, 78.0, absf(x))  # morros fecham o vale
	h = lerpf(h, -2.6, 1.0 - sstep(2.5, 9.0, dist_rio(x + 3.0 * sin(z / 9.0) + 1.5 * sin(z / 3.7), z + 2.5 * cos(x / 11.0) + 1.2 * sin(x / 4.3))))          # leito do rio
	return h


func vida_em(x: float, z: float) -> float:
	var px := clampi(int((x / AREA + 0.5) * RES), 0, RES - 1)
	var pz := clampi(int((z / AREA + 0.5) * RES), 0, RES - 1)
	return vida[pz * RES + px] / 255.0


func _mapas() -> void:
	var fn := FastNoiseLite.new()
	fn.seed = 11
	fn.frequency = 0.035
	fn.fractal_octaves = 3
	var fb := FastNoiseLite.new()   # ruído fino para a borda irregular das clareiras
	fb.seed = 23
	fb.frequency = 0.22
	borda.resize(RES * RES)
	ruido.resize(RES * RES)
	vida.resize(RES * RES)
	var rel := PackedByteArray()
	rel.resize(RES * RES)
	for pz in RES:
		for px in RES:
			var x := (px + 0.5) / RES * AREA - AREA / 2.0
			var z := (pz + 0.5) / RES * AREA - AREA / 2.0
			var i := pz * RES + px
			var n := fn.get_noise_2d(x, z)
			ruido[i] = n
			borda[i] = fb.get_noise_2d(x, z)
			vida[i] = int(sstep(-8.0, 16.0, x + n * 14.0) * 255.0)
			rel[i] = int(clampf((altura(x, z) - ALT_MIN) / (ALT_MAX - ALT_MIN), 0.0, 1.0) * 255.0)
	vida_ini = vida.duplicate()
	img_vida = Image.create_from_data(RES, RES, false, Image.FORMAT_R8, vida)
	tex_vida = ImageTexture.create_from_image(img_vida)
	tex_relevo = ImageTexture.create_from_image(Image.create_from_data(RES, RES, false, Image.FORMAT_R8, rel))
	tex_ruido = NoiseTexture2D.new()
	tex_ruido.seamless = true
	tex_ruido.width = 256
	tex_ruido.height = 256
	var fn2 := FastNoiseLite.new()
	fn2.frequency = 0.02
	tex_ruido.noise = fn2
	# pontos das margens, para medir a mata ciliar
	for i in RIO.size() - 1:
		var a: Vector2 = RIO[i]
		var b: Vector2 = RIO[i + 1]
		var n := (b - a).normalized().orthogonal()
		var passos := int(a.distance_to(b) / 3.0)
		for k in passos:
			var p := a.lerp(b, float(k) / passos)
			if absf(p.x) < JOGO + 10:
				pontos_margem.append(p + n * 8.0)
				pontos_margem.append(p - n * 8.0)


# ---------- luz e céu ----------
func _luz_e_ceu() -> void:
	var sol := DirectionalLight3D.new()
	sol.rotation_degrees = Vector3(-36, -128, 0)
	sol.light_color = Color("ffdcae")
	sol.light_energy = 1.7
	sol.shadow_enabled = true
	sol.shadow_blur = 1.6
	sol.directional_shadow_max_distance = 280.0
	if LEVE:
		RenderingServer.directional_shadow_atlas_set_size(2048, true)
		sol.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL
		sol.directional_shadow_max_distance = 200.0
	add_child(sol)
	var env := Environment.new()
	var ceu := ProceduralSkyMaterial.new()
	ceu.sky_top_color = Color("5b8fca")
	ceu.sky_horizon_color = Color("ecdcbc")
	ceu.ground_horizon_color = Color("ecdcbc")
	ceu.ground_bottom_color = Color("6d5a44")
	var sky := Sky.new()
	sky.sky_material = ceu
	env.background_mode = Environment.BG_SKY
	env.sky = sky
	env.ambient_light_source = Environment.AMBIENT_SOURCE_SKY
	env.ambient_light_energy = 0.9
	env.tonemap_mode = Environment.TONE_MAPPER_AGX
	env.tonemap_exposure = 1.05
	env.ssao_enabled = true
	env.ssao_radius = 2.5
	env.ssao_intensity = 1.6
	env.glow_enabled = not LEVE
	env.glow_intensity = 0.35
	env.glow_bloom = 0.04
	env.fog_enabled = true
	env.fog_light_color = Color("e6d8bd")
	env.fog_density = 0.0011
	env.fog_aerial_perspective = 0.15
	env.adjustment_enabled = true
	env.adjustment_saturation = 1.22
	env.adjustment_contrast = 1.05
	var we := WorldEnvironment.new()
	we.environment = env
	add_child(we)


# ---------- terreno e água ----------
func _terreno() -> void:
	var n := int(AREA / PASSO)
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	for iz in n + 1:
		for ix in n + 1:
			var x := -AREA / 2.0 + ix * PASSO
			var z := -AREA / 2.0 + iz * PASSO
			st.set_uv(Vector2(x, z))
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
	st.generate_tangents()
	var mi := MeshInstance3D.new()
	mi.mesh = st.commit()
	var m := ShaderMaterial.new()
	m.shader = SH_TERRENO
	m.set_shader_parameter("tex_seco", load("res://assets/texturas/cracked_red_ground_cor.jpg"))
	m.set_shader_parameter("tex_lama", load("res://assets/texturas/brown_mud_02_cor.jpg"))
	m.set_shader_parameter("tex_grama", load("res://assets/texturas/leafy_grass_cor.jpg"))
	m.set_shader_parameter("tex_mata", load("res://assets/texturas/forest_floor_cor.jpg"))
	m.set_shader_parameter("nor_seco", load("res://assets/texturas/cracked_red_ground_normal.jpg"))
	m.set_shader_parameter("nor_grama", load("res://assets/texturas/leafy_grass_normal.jpg"))
	m.set_shader_parameter("mapa_vida", tex_vida)
	m.set_shader_parameter("mapa_ruido", tex_ruido)
	m.set_shader_parameter("area", AREA)
	m.set_shader_parameter("nivel_agua", NIVEL)
	m.set_shader_parameter("simples", LEVE)
	mi.material_override = m
	add_child(mi)


func _agua() -> void:
	var pl := PlaneMesh.new()
	pl.size = Vector2(AREA, AREA)
	var mi := MeshInstance3D.new()
	mi.mesh = pl
	mi.position.y = NIVEL
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mat_agua = ShaderMaterial.new()
	mat_agua.shader = SH_AGUA
	var ondas := NoiseTexture2D.new()
	ondas.seamless = true
	ondas.as_normal_map = true
	ondas.bump_strength = 6.0
	ondas.width = 256
	ondas.height = 256
	var fn := FastNoiseLite.new()
	fn.frequency = 0.03
	ondas.noise = fn
	mat_agua.set_shader_parameter("ondas", ondas)
	mat_agua.set_shader_parameter("mapa_relevo", tex_relevo)
	mat_agua.set_shader_parameter("area", AREA)
	mat_agua.set_shader_parameter("alt_min", ALT_MIN)
	mat_agua.set_shader_parameter("alt_max", ALT_MAX)
	mat_agua.set_shader_parameter("nivel", NIVEL)
	mi.material_override = mat_agua
	add_child(mi)


# ---------- vegetação ----------
func _acha_malha(n: Node) -> MeshInstance3D:
	if n is MeshInstance3D:
		return n
	for c in n.get_children():
		var r := _acha_malha(c)
		if r:
			return r
	return null


func malha(nome: String) -> Mesh:
	if cache_malhas.has(nome):
		return cache_malhas[nome]
	# "q/Nome" = Quaternius, "k/Nome" = KayKit (glTF com textura); sem prefixo = Kenney (.glb, só cor)
	var arq := "res://assets/kenney/%s.glb" % nome
	if nome.begins_with("q/"):
		arq = "res://assets/quaternius/%s.gltf" % nome.substr(2)
	elif nome.begins_with("k/"):
		arq = "res://assets/kaykit/%s.gltf" % nome.substr(2)
	var cena: Node = (load(arq) as PackedScene).instantiate()
	var mi := _acha_malha(cena)
	var m: Mesh = mi.mesh.duplicate()
	for i in m.get_surface_count():
		var orig := mi.get_active_material(i)
		var cor := Color(1, 1, 1)
		var nm := ""
		var tex: Texture2D = null
		var recorte := false
		if orig is BaseMaterial3D:
			var bm := orig as BaseMaterial3D
			cor = bm.albedo_color
			nm = orig.resource_name.to_lower()
			tex = bm.albedo_texture
			recorte = bm.transparency != BaseMaterial3D.TRANSPARENCY_DISABLED
			if nm.contains("leaves_twistedtree"):   # folhas roxas e vermelhas (outono): trocar pela folha verde
				tex = load("res://assets/quaternius/Leaves_NormalTree_C.png")
		var duro := nm.contains("wood") or nm.contains("bark") or nm.contains("trunk") or nm.contains("stone") or nm.contains("rock") or nm.contains("dirt")
		if tex == null and (nm.contains("leaf") or nm.contains("grass") or nm.contains("green")):
			cor = cor.lerp(Color("2f6b2c"), 0.55)
		var flex := 0.12 if duro else 1.0
		if nome.begins_with("k/") and nome.contains("Tree"):
			flex = 0.5   # KayKit: tronco e copa no mesmo material
		var sm := ShaderMaterial.new()
		sm.shader = SH_FOLHA
		sm.set_shader_parameter("cor", cor)
		sm.set_shader_parameter("flexivel", flex)
		sm.set_shader_parameter("usa_tex", tex != null)
		if tex:
			sm.set_shader_parameter("tex", tex)
		sm.set_shader_parameter("recorte", 0.5 if recorte else 0.0)
		m.surface_set_material(i, sm)
	cena.free()
	cache_malhas[nome] = m
	return m


## Um grupo de plantas iguais numa malha instanciada.
## lim: faixa de "vida" em que a planta aparece; inv: aparece quando a vida está ABAIXO (tocos, pedras).
func _grupo(nomes: Array, total: int, alt: Vector2, lim: Vector2, inv: bool, rng: RandomNumberGenerator, longe_rio: float, vel: float, sombra: bool, tinta: float) -> void:
	var por := int(ceil(float(total) / nomes.size()))
	for nome in nomes:
		var m := malha(nome)
		var aabb := m.get_aabb()
		var lista: Array = []
		var tentativas := 0
		while lista.size() < por and tentativas < por * 30:
			tentativas += 1
			var x := rng.randf_range(-JOGO - 18, JOGO + 18)
			var z := rng.randf_range(-JOGO - 18, JOGO + 18)
			var h := altura(x, z)
			if h < NIVEL + 0.35 or dist_rio(x, z) < longe_rio:
				continue
			var px := clampi(int((x / AREA + 0.5) * RES), 0, RES - 1)
			var pz := clampi(int((z / AREA + 0.5) * RES), 0, RES - 1)
			if longe_rio > 3.0 and ruido[pz * RES + px] < -0.15:   # árvores em manchas, não espalhadas por igual
				continue
			var esc := rng.randf_range(alt.x, alt.y) / maxf(aabb.size.y, 0.7 * maxf(aabb.size.x, aabb.size.z))   # modelos achatados (trevo) não viram gigantes
			lista.append({
				"pos": Vector3(x, h - aabb.position.y * esc - 0.05, z),
				"rot": rng.randf() * TAU, "esc": esc, "idx": pz * RES + px,
				"lim": int(rng.randf_range(lim.x, lim.y) * 255.0),
				"atraso": rng.randf() * (1.6 if longe_rio > 3.0 else 0.6),
			})
		var n := lista.size()
		var mm := MultiMesh.new()
		mm.transform_format = MultiMesh.TRANSFORM_3D
		mm.use_colors = true
		mm.use_custom_data = true
		mm.mesh = m
		mm.instance_count = n
		# estado compacto: posição no mapa de vida, limiar, alvo (0/1) e atraso de cada planta
		var g := {"mm": mm, "inv": inv, "vel": vel, "idx": PackedInt32Array(), "lim": PackedByteArray(),
			"alvo": PackedByteArray(), "atraso": PackedFloat32Array(), "ladrilhos": {}}
		g.idx.resize(n)
		g.lim.resize(n)
		g.alvo.resize(n)
		g.atraso.resize(n)
		for i in n:
			var it: Dictionary = lista[i]
			mm.set_instance_transform(i, Transform3D(Basis(Vector3.UP, it.rot).scaled(Vector3.ONE * it.esc), it.pos))
			var b := rng.randf_range(1.0 - tinta, 1.0 + tinta)
			mm.set_instance_color(i, Color(b * rng.randf_range(0.97, 1.06), b, b * rng.randf_range(0.85, 1.0)))
			g.idx[i] = it.idx
			g.lim[i] = it.lim
			g.atraso[i] = it.atraso
			var v: int = vida[it.idx]
			var vis: bool = (v < it.lim) if inv else (v > it.lim)
			g.alvo[i] = 1 if vis else 0
			mm.set_instance_custom_data(i, Color(-100.0, 1.0 if vis else 0.0, 1.0, 0.0))   # já no estado final
			var lad: int = _ladrilho(it.idx)
			if not g.ladrilhos.has(lad):
				g.ladrilhos[lad] = PackedInt32Array()
			g.ladrilhos[lad].append(i)
		var mmi := MultiMeshInstance3D.new()
		mmi.multimesh = mm
		mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if sombra else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		add_child(mmi)
		grupos.append(g)


func _vegetacao() -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = 5
	# conjunto de modelos: --pacote=kenney | quaternius (padrão) | kaykit
	var p: String = args.get("pacote", "quaternius")
	var capim: Array = ["grass", "grass_large", "grass_leafs"]
	var flores: Array = ["flower_yellowA", "flower_yellowB", "flower_yellowC", "flower_purpleA", "flower_purpleB", "flower_redA"]
	var arbustos: Array = ["plant_bush", "plant_bushLarge", "plant_bushDetailed", "plant_bushSmall"]
	var arvores: Array = ["tree_default", "tree_oak", "tree_detailed", "tree_fat", "tree_plateau", "tree_tall"]
	var mortos: Array = ["stump_old", "stump_round", "log"]
	var secas: Array = []
	var pedras: Array = ["rock_smallA", "rock_smallC", "rock_smallF"]
	var alt_flor := Vector2(0.6, 0.9)
	var n_flor := 1100
	if p == "quaternius":
		capim = ["q/Grass_Common_Tall", "q/Grass_Common_Short", "q/Grass_Wispy_Tall", "q/Clover_2", "q/Fern_1"]
		flores = ["q/Flower_3_Group", "q/Flower_4_Group", "q/Bush_Common_Flowers"]
		alt_flor = Vector2(0.35, 0.55)
		n_flor = 600
		arbustos = ["q/Bush_Common", "q/Bush_Common_Flowers", "q/Plant_1"]
		arvores = ["q/CommonTree_1", "q/CommonTree_2", "q/CommonTree_3", "q/CommonTree_4", "q/CommonTree_5"]   # TwistedTree tem copa vermelha (outono)
		mortos = []   # tocos Kenney destoam; as árvores mortas em pé contam a história
		secas = ["q/DeadTree_1", "q/DeadTree_2", "q/DeadTree_3"]
		pedras = ["q/Rock_Medium_1", "q/Rock_Medium_2", "q/Rock_Medium_3", "q/Pebble_Round_1", "q/Pebble_Round_2"]
	elif p == "kaykit":
		capim = ["k/Grass_1_A_Color1", "k/Grass_1_B_Color1", "k/Grass_1_C_Color1", "k/Grass_2_A_Color1", "k/Grass_2_B_Color1"]
		flores = ["q/Flower_3_Group", "q/Flower_4_Group"]   # o KayKit gratuito não tem flores
		arbustos = ["k/Bush_1_A_Color1", "k/Bush_2_A_Color1", "k/Bush_3_A_Color1", "k/Bush_4_A_Color1"]
		arvores = ["k/Tree_1_A_Color1", "k/Tree_2_A_Color1", "k/Tree_2_C_Color1", "k/Tree_3_A_Color1", "k/Tree_4_A_Color1"]
		secas = ["k/Tree_Bare_1_A_Color1", "k/Tree_Bare_2_A_Color1"]
		pedras = ["k/Rock_1_A_Color1", "k/Rock_1_C_Color1", "k/Rock_3_A_Color1"]
	var dens := 0.45 if LEVE else 1.0   # no modo leve, menos capim e flores (o chão verde do terreno cobre o resto)
	_grupo(capim, int(6500 * dens), Vector2(1.1, 1.9) * (1.2 if LEVE else 1.0), Vector2(0.22, 0.5), false, rng, 0.0, 2.2, false, 0.12)
	_grupo(flores, int(n_flor * (0.7 if LEVE else 1.0)), alt_flor, Vector2(0.45, 0.7), false, rng, 0.0, 1.8, false, 0.05)
	_grupo(arbustos, 440, Vector2(1.3, 2.6), Vector2(0.55, 0.8), false, rng, 1.0, 1.4, true, 0.1)
	_grupo(arvores, 280, Vector2(8.0, 13.0), Vector2(0.72, 0.93), false, rng, 6.0, 0.9, true, 0.15)
	if not mortos.is_empty():
		_grupo(mortos, 150, Vector2(0.5, 1.0), Vector2(0.3, 0.55), true, rng, 2.0, 1.5, true, 0.05)
	if not secas.is_empty():   # árvores mortas em pé na terra degradada
		_grupo(secas, 45, Vector2(5.0, 8.0), Vector2(0.25, 0.45), true, rng, 4.0, 1.2, true, 0.08)
	_grupo(pedras, 90, Vector2(0.5, 1.2), Vector2(2.0, 2.0), true, rng, 0.0, 1.0, true, 0.08)


## O mapa de vida é dividido em ladrilhos de 16×16 pixels (10×10 m). Ao pintar, só os ladrilhos tocados são
## conferidos; o resto das plantas nem é olhado.
const LAD := 16
var ladrilhos_sujos := {}


func _ladrilho(idx: int) -> int:
	return (idx / RES / LAD) * (RES / LAD) + (idx % RES) / LAD


func _confere_plantas() -> void:
	var todos := ladrilhos_sujos.has(-1)
	for g in grupos:
		var mm: MultiMesh = g.mm
		var inv: bool = g.inv
		var idx: PackedInt32Array = g.idx
		var lim: PackedByteArray = g.lim
		var alvo: PackedByteArray = g.alvo
		var lads: Array = g.ladrilhos.keys() if todos else ladrilhos_sujos.keys()
		for lad in lads:
			if not g.ladrilhos.has(lad):
				continue
			for i in g.ladrilhos[lad]:
				var v := vida[idx[i]]
				var a := 1 if ((v < lim[i]) if inv else (v > lim[i])) else 0
				if a != alvo[i]:
					alvo[i] = a
					# o shader faz a animação a partir daqui; o processador não toca mais nesta planta
					mm.set_instance_custom_data(i, Color(tempo, float(a), g.vel, g.atraso[i] if a == 1 else 0.0))
		g.alvo = alvo
	ladrilhos_sujos.clear()


# ---------- Hu e partículas ----------
func _hu() -> void:
	var hu := (load("res://assets/kenney/character.glb") as PackedScene).instantiate() as Node3D
	add_child(hu)
	var p := Vector2(16, 20)
	hu.position = Vector3(p.x, altura(p.x, p.y), p.y)
	hu.rotation.y = deg_to_rad(-40)
	hu.scale = Vector3.ONE * (2.2 / 0.8)
	var ap := hu.find_child("AnimationPlayer", true, false) as AnimationPlayer
	if ap and ap.has_animation("idle"):
		ap.get_animation("idle").loop_mode = Animation.LOOP_LINEAR
		ap.play("idle")


func _material_particula(cor: Color, brilho: float) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	m.billboard_mode = BaseMaterial3D.BILLBOARD_PARTICLES
	m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	m.vertex_color_use_as_albedo = true
	m.albedo_color = cor
	if brilho > 0.0:
		m.emission_enabled = true
		m.emission = cor
		m.emission_energy_multiplier = brilho
	return m


func _polen() -> void:
	var pt := CPUParticles3D.new()
	pt.amount = 260
	pt.lifetime = 9.0
	pt.preprocess = 9.0
	pt.emission_shape = CPUParticles3D.EMISSION_SHAPE_BOX
	pt.emission_box_extents = Vector3(JOGO, 3, JOGO)
	pt.position = Vector3(10, 3, 0)
	pt.direction = Vector3(0.3, 1, 0)
	pt.spread = 40
	pt.gravity = Vector3(0, 0.05, 0)
	pt.initial_velocity_min = 0.2
	pt.initial_velocity_max = 0.6
	pt.scale_amount_min = 0.12
	pt.scale_amount_max = 0.22
	var q := QuadMesh.new()
	q.material = _material_particula(Color(1.0, 0.93, 0.6, 0.85), 1.5)
	pt.mesh = q
	var g := Gradient.new()
	g.set_color(0, Color(1, 1, 1, 0))
	g.set_color(1, Color(1, 1, 1, 0))
	g.add_point(0.2, Color(1, 1, 1, 1))
	g.add_point(0.8, Color(1, 1, 1, 1))
	pt.color_ramp = g
	add_child(pt)


func _explosao(p: Vector3) -> void:
	var pt := CPUParticles3D.new()
	pt.one_shot = true
	pt.amount = 46
	pt.lifetime = 1.3
	pt.explosiveness = 0.92
	pt.direction = Vector3.UP
	pt.spread = 65
	pt.initial_velocity_min = 3.0
	pt.initial_velocity_max = 7.5
	pt.gravity = Vector3(0, -9.0, 0)
	pt.scale_amount_min = 0.25
	pt.scale_amount_max = 0.5
	var q := QuadMesh.new()
	q.material = _material_particula(Color(1, 1, 1, 1), 0.0)
	pt.mesh = q
	var ini := Gradient.new()
	ini.set_color(0, Color("6fae4a"))
	ini.set_color(1, Color("a7d46a"))
	ini.add_point(0.75, Color("8a6a46"))
	pt.color_initial_ramp = ini
	var fade := Gradient.new()
	fade.set_color(0, Color(1, 1, 1, 1))
	fade.set_color(1, Color(1, 1, 1, 0))
	pt.color_ramp = fade
	pt.position = p
	add_child(pt)
	pt.emitting = true
	get_tree().create_timer(2.5).timeout.connect(pt.queue_free)


# ---------- ações ----------
func plantar(p: Vector2) -> void:
	if absf(p.x) > JOGO + 4 or absf(p.y) > JOGO + 4:
		_aviso("Plante dentro do vale.")
		return
	var h := altura(p.x, p.y)
	if h < NIVEL + 0.25:
		_aviso("Aqui é água. Plante na margem.")
		return
	var muda := MeshInstance3D.new()
	muda.mesh = malha("q/CommonTree_5" if args.get("pacote", "quaternius") == "quaternius" else "tree_small")
	add_child(muda)
	muda.position = Vector3(p.x, h - 0.05, p.y)
	muda.rotation.y = randf() * TAU
	var e := 3.2 / maxf(muda.mesh.get_aabb().size.y, 0.01)
	muda.scale = Vector3.ONE * 0.01
	var tw := create_tween()
	tw.tween_property(muda, "scale", Vector3.ONE * e, 0.55).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	mudas.append(muda)
	fontes.append({"c": p, "r": 0.0, "max": 15.0, "vel": 7.0, "t_ult": tempo})
	_explosao(Vector3(p.x, h + 0.6, p.y))
	_tremor(0.25)


func restaurar_tudo() -> void:
	var pontos: Array = []
	var z := -JOGO
	while z <= JOGO:
		var x := -JOGO
		while x <= JOGO:
			var jx := x + sin(z * 1.7) * 4.0
			if vida_em(jx, z) < 0.6 and altura(jx, z) > NIVEL + 0.4:
				pontos.append(Vector2(jx, z))
			x += 13.0
		z += 13.0
	pontos.sort_custom(func(a, b): return a.x > b.x)
	var t := 0.0
	for p in pontos:
		fila.append({"t": t, "p": p})
		t += 0.22


func recomecar() -> void:
	vida = vida_ini.duplicate()
	vida_mudou = true
	ladrilhos_sujos[-1] = true   # conferir todas as plantas
	fontes.clear()
	fila.clear()
	for m in mudas:
		m.queue_free()
	mudas.clear()


## Pinta a frente de restauração. Só a faixa da borda muda (o miolo já está em 255), e a borda irregular vem de um
## ruído calculado uma vez no início (antes: ângulo e senos por pixel, a cada quadro).
func _pinta(c: Vector2, r_ant: float, r: float) -> void:
	var pxm := RES / AREA
	var cx := (c.x / AREA + 0.5) * RES
	var cz := (c.y / AREA + 0.5) * RES
	var fora := (r + 9.0) * pxm            # além disso a borda ainda não chegou
	var dentro := maxf(0.0, r_ant - 12.0) * pxm   # aquém disso já estava pintado
	var fora2 := fora * fora
	var dentro2 := dentro * dentro
	for pz in range(maxi(0, int(cz - fora)), mini(RES, int(cz + fora) + 1)):
		var dz := pz + 0.5 - cz
		for px in range(maxi(0, int(cx - fora)), mini(RES, int(cx + fora) + 1)):
			var dx := px + 0.5 - cx
			var d2 := dx * dx + dz * dz
			if d2 > fora2 or d2 < dentro2:
				continue
			var i := pz * RES + px
			var d := sqrt(d2) / pxm
			var b := int(sstep(r, r - 6.0, d + ruido[i] * 6.0 + borda[i] * 4.0) * 255.0)
			if b > vida[i]:
				vida[i] = b
				ladrilhos_sujos[(pz / LAD) * (RES / LAD) + px / LAD] = true


func _mede() -> void:
	var s := 0.0
	for p in pontos_margem:
		s += vida_em(p.x, p.y)
	limpeza_alvo = sstep(0.4, 0.85, s / maxf(pontos_margem.size(), 1))
	var tot := 0.0
	var n := 0
	var lim := int((JOGO / AREA + 0.5) * RES)
	var ini := RES - lim
	for pz in range(ini, lim, 4):
		for px in range(ini, lim, 4):
			tot += vida[pz * RES + px]
			n += 1
	lbl_vida.text = "Terra viva: %d%%" % int(round(tot / maxf(n, 1) / 255.0 * 100.0))


# ---------- câmera ----------
var tremor := 0.0
func _tremor(f: float) -> void:
	tremor = maxf(tremor, f)


func _camera() -> void:
	camera = Camera3D.new()
	camera.fov = 30.0
	camera.far = 900.0
	attrs = CameraAttributesPractical.new()
	attrs.dof_blur_far_enabled = true
	attrs.dof_blur_near_enabled = true
	attrs.dof_blur_amount = 0.05
	camera.attributes = attrs
	add_child(camera)
	_posiciona_camera()


func _posiciona_camera() -> void:
	var el := deg_to_rad(ELEV)
	var off := Vector3(sin(yaw), 0, cos(yaw)) * cos(el) * dist + Vector3.UP * sin(el) * dist
	var alvo := pivo + Vector3(0, 2, 0)
	if tremor > 0.0:
		alvo += Vector3(randf() - 0.5, randf() - 0.5, randf() - 0.5) * tremor
	camera.position = alvo + off
	camera.look_at(alvo)
	attrs.dof_blur_far_distance = dist + 18.0
	attrs.dof_blur_far_transition = 70.0
	attrs.dof_blur_near_distance = dist - 35.0
	attrs.dof_blur_near_transition = 20.0


func girar(s: int) -> void:
	yaw_alvo += deg_to_rad(45.0) * s


func _arrasta(rel: Vector2) -> void:
	var r := camera.global_transform.basis.x
	r.y = 0
	r = r.normalized()
	var f := -camera.global_transform.basis.z
	f.y = 0
	f = f.normalized()
	pivo_alvo += (-r * rel.x + f * rel.y) * dist * 0.0016
	pivo_alvo.x = clampf(pivo_alvo.x, -JOGO, JOGO)
	pivo_alvo.z = clampf(pivo_alvo.z, -JOGO, JOGO)


func _acha_chao(o: Vector3, d: Vector3) -> Variant:
	var t := 1.0
	var ant := 0.0
	while t < 700.0:
		var p := o + d * t
		if p.y < altura(p.x, p.z):
			var a := ant
			var b := t
			for k in 18:
				var m := (a + b) * 0.5
				var q := o + d * m
				if q.y < altura(q.x, q.z):
					b = m
				else:
					a = m
			return o + d * b
		ant = t
		t += 1.0
	return null


func _toque(pos: Vector2) -> void:
	var hit: Variant = _acha_chao(camera.project_ray_origin(pos), camera.project_ray_normal(pos))
	if hit != null:
		plantar(Vector2(hit.x, hit.z))


func _unhandled_input(ev: InputEvent) -> void:
	if ev is InputEventScreenTouch:
		if ev.pressed:
			toques[ev.index] = ev.position
		else:
			toques.erase(ev.index)
		if toques.size() >= 2:
			moveu = true
			pinca_ant = 0.0
	elif ev is InputEventScreenDrag:
		toques[ev.index] = ev.position
		if toques.size() >= 2:
			var k: Array = toques.keys()
			var d: float = (toques[k[0]] as Vector2).distance_to(toques[k[1]])
			if pinca_ant > 0.0:
				dist_alvo = clampf(dist_alvo * pinca_ant / d, 45.0, 160.0)
			pinca_ant = d
	elif ev is InputEventMouseButton:
		if ev.button_index == MOUSE_BUTTON_WHEEL_UP and ev.pressed:
			dist_alvo = clampf(dist_alvo * 0.9, 45.0, 160.0)
		elif ev.button_index == MOUSE_BUTTON_WHEEL_DOWN and ev.pressed:
			dist_alvo = clampf(dist_alvo * 1.1, 45.0, 160.0)
		elif ev.button_index == MOUSE_BUTTON_LEFT:
			if ev.pressed:
				arrastando = true
				moveu = false
				toque_ini = ev.position
			else:
				arrastando = false
				if not moveu and toques.size() < 2:
					_toque(ev.position)
	elif ev is InputEventMouseMotion and arrastando:
		if ev.position.distance_to(toque_ini) > 10.0:
			moveu = true
		if moveu and toques.size() < 2:
			_arrasta(ev.relative)
	elif ev is InputEventMagnifyGesture:
		dist_alvo = clampf(dist_alvo / ev.factor, 45.0, 160.0)
	elif ev is InputEventKey and ev.pressed and not ev.echo:
		if ev.keycode == KEY_Q:
			girar(-1)
		elif ev.keycode == KEY_E:
			girar(1)


# ---------- interface ----------
func _estilo(fundo: Color, borda: Color) -> StyleBoxFlat:
	var s := StyleBoxFlat.new()
	s.bg_color = fundo
	s.border_color = borda
	s.set_border_width_all(3)
	s.set_corner_radius_all(14)
	s.content_margin_left = 16
	s.content_margin_right = 16
	s.content_margin_top = 10
	s.content_margin_bottom = 10
	return s


func _botao(txt: String, f: Callable) -> Button:
	var b := Button.new()
	b.text = txt
	b.custom_minimum_size = Vector2(52, 48)
	b.add_theme_font_size_override("font_size", 18)
	b.add_theme_color_override("font_color", Color("1d1c24"))
	b.add_theme_color_override("font_hover_color", Color("1d1c24"))
	b.add_theme_color_override("font_pressed_color", Color("1d1c24"))
	b.add_theme_stylebox_override("normal", _estilo(Color("f9c418"), Color("1d1c24")))
	b.add_theme_stylebox_override("hover", _estilo(Color("ffd84a"), Color("1d1c24")))
	b.add_theme_stylebox_override("pressed", _estilo(Color("e0b010"), Color("1d1c24")))
	b.add_theme_stylebox_override("focus", StyleBoxEmpty.new())
	b.pressed.connect(f)
	return b


var raiz_ui: Control
func _interface() -> void:
	var cl := CanvasLayer.new()
	add_child(cl)
	raiz_ui = Control.new()
	raiz_ui.set_anchors_preset(Control.PRESET_FULL_RECT)
	raiz_ui.mouse_filter = Control.MOUSE_FILTER_IGNORE
	cl.add_child(raiz_ui)
	var painel := PanelContainer.new()
	painel.add_theme_stylebox_override("panel", _estilo(Color(0.114, 0.11, 0.141, 0.9), Color("f9c418")))
	painel.position = Vector2(16, 16)
	var vb := VBoxContainer.new()
	painel.add_child(vb)
	var k := Label.new()
	k.text = "PROVA DE VISUAL · RESTAURAÇÃO"
	k.add_theme_color_override("font_color", Color("f9c418"))
	k.add_theme_font_size_override("font_size", 14)
	vb.add_child(k)
	var t := Label.new()
	t.text = "Toque no chão degradado para plantar uma muda."
	t.add_theme_color_override("font_color", Color("ffffff"))
	t.add_theme_font_size_override("font_size", 18)
	vb.add_child(t)
	lbl_vida = Label.new()
	lbl_vida.add_theme_color_override("font_color", Color("a7e08a"))
	lbl_vida.add_theme_font_size_override("font_size", 18)
	vb.add_child(lbl_vida)
	painel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	raiz_ui.add_child(painel)
	var hb := HBoxContainer.new()
	hb.add_theme_constant_override("separation", 10)
	hb.set_anchors_preset(Control.PRESET_BOTTOM_RIGHT)
	hb.grow_horizontal = Control.GROW_DIRECTION_BEGIN
	hb.grow_vertical = Control.GROW_DIRECTION_BEGIN
	hb.offset_right = -16
	hb.offset_bottom = -16
	hb.add_child(_botao("<", func(): girar(-1)))
	hb.add_child(_botao(">", func(): girar(1)))
	hb.add_child(_botao("Restaurar tudo", restaurar_tudo))
	hb.add_child(_botao("Recomeçar", recomecar))
	raiz_ui.add_child(hb)
	lbl_aviso = Label.new()
	lbl_aviso.set_anchors_preset(Control.PRESET_CENTER_TOP)
	lbl_aviso.offset_top = 90
	lbl_aviso.grow_horizontal = Control.GROW_DIRECTION_BOTH
	lbl_aviso.add_theme_font_size_override("font_size", 20)
	lbl_aviso.add_theme_color_override("font_color", Color("ffffff"))
	lbl_aviso.add_theme_color_override("font_outline_color", Color("1d1c24"))
	lbl_aviso.add_theme_constant_override("outline_size", 8)
	lbl_aviso.modulate.a = 0.0
	raiz_ui.add_child(lbl_aviso)
	if args.has("fps"):
		lbl_fps = Label.new()
		lbl_fps.set_anchors_preset(Control.PRESET_TOP_RIGHT)
		lbl_fps.grow_horizontal = Control.GROW_DIRECTION_BEGIN
		lbl_fps.offset_right = -16
		lbl_fps.offset_top = 16
		lbl_fps.add_theme_font_size_override("font_size", 20)
		lbl_fps.add_theme_color_override("font_color", Color("ffffff"))
		lbl_fps.add_theme_color_override("font_outline_color", Color("1d1c24"))
		lbl_fps.add_theme_constant_override("outline_size", 8)
		raiz_ui.add_child(lbl_fps)


func _escala_interface() -> void:
	var s := Vector2(get_window().size)   # tamanho real da janela (não muda com a escala)
	var f := maxf(1.0, minf(s.x, s.y) / 600.0)
	if absf(get_tree().root.content_scale_factor - f) > 0.01:
		get_tree().root.content_scale_factor = f


func _aviso(txt: String) -> void:
	lbl_aviso.text = txt
	aviso_t = 2.2


# ---------- laço ----------
var med := {"n": 0, "soma": 0.0, "max": 0.0}
func _process(dt: float) -> void:
	var t0 := Time.get_ticks_usec()
	_passo(dt)
	if args.has("medir") and not med.has("parado"):   # --medir: custo do script por quadro (ms), impresso ao sair
		var ms := (Time.get_ticks_usec() - t0) / 1000.0
		med.n += 1
		med.soma += ms
		med.max = maxf(med.max, ms)
		if ms > 25.0:
			print("PICO %.1fms em t=%.2fs fontes=%d fila=%d" % [ms, tempo, fontes.size(), fila.size()])


func _exit_tree() -> void:
	if args.has("medir") and med.n > 0:
		print("MEDIDA quadros=%d script_medio=%.2fms script_max=%.2fms" % [med.n, med.soma / med.n, med.max])


func _passo(dt: float) -> void:
	dt = minf(dt, 0.25)
	tempo += dt
	# teclado: andar pela maquete
	var mv := Vector2.ZERO
	if Input.is_key_pressed(KEY_W) or Input.is_key_pressed(KEY_UP): mv.y += 1
	if Input.is_key_pressed(KEY_S) or Input.is_key_pressed(KEY_DOWN): mv.y -= 1
	if Input.is_key_pressed(KEY_A) or Input.is_key_pressed(KEY_LEFT): mv.x += 1
	if Input.is_key_pressed(KEY_D) or Input.is_key_pressed(KEY_RIGHT): mv.x -= 1
	if mv != Vector2.ZERO:
		_arrasta(mv * 600.0 * dt)
	yaw = lerp_angle(yaw, yaw_alvo, 1.0 - exp(-6.0 * dt))
	dist = lerpf(dist, dist_alvo, 1.0 - exp(-6.0 * dt))
	pivo = pivo.lerp(pivo_alvo, 1.0 - exp(-12.0 * dt))   # a câmera segue o dedo com suavidade
	if lbl_fps:
		lbl_fps.text = "%d FPS%s" % [Engine.get_frames_per_second(), " · leve" if LEVE else ""]
	tremor = maxf(0.0, tremor - dt)
	_posiciona_camera()
	# plantios agendados
	for f in fila.duplicate():
		f.t -= dt
		if f.t <= 0.0:
			plantar(f.p)
			fila.erase(f)
	# frentes de restauração: crescem a cada quadro, mas a pintura e a conferência rodam ~12 vezes por segundo
	RenderingServer.global_shader_parameter_set("agora", tempo)
	acum += dt
	if acum > 0.08 and not fontes.is_empty():
		# no máximo 4 clareiras por vez, em rodízio (as que esperaram mais vão primeiro): o custo fica estável
		fontes.sort_custom(func(a, b): return a.t_ult < b.t_ult)
		var vivas: Array = []
		for k in fontes.size():
			var f: Dictionary = fontes[k]
			if k < 4:
				var r_ant: float = f.r
				f.r = minf(f.max, f.r + (tempo - f.t_ult) * f.vel * (1.0 - 0.7 * f.r / f.max))
				f.t_ult = tempo
				_pinta(f.c, r_ant, f.r)
				vida_mudou = true
			if f.r < f.max - 0.05:
				vivas.append(f)
		fontes = vivas
	if vida_mudou and acum > 0.08:
		img_vida.set_data(RES, RES, false, Image.FORMAT_R8, vida)
		tex_vida.update(img_vida)
		_confere_plantas()
		_mede()
		vida_mudou = false
	if acum > 0.08:
		acum = 0.0
	if lbl_vida.text == "":
		_mede()
	limpeza = move_toward(limpeza, limpeza_alvo, dt * 0.12)
	mat_agua.set_shader_parameter("limpeza", limpeza)
	if aviso_t > 0.0:
		aviso_t -= dt
		lbl_aviso.modulate.a = clampf(aviso_t * 3.0, 0.0, 1.0)
	# fotos automáticas para revisão: --foto=arquivo.png --esperar=segundos
	if args.has("foto") and tempo > float(args.get("esperar", "6")):
		med["parado"] = true   # a gravação da imagem não entra na medida
		get_viewport().get_texture().get_image().save_png(args["foto"])
		args.erase("foto")
		get_tree().quit()
