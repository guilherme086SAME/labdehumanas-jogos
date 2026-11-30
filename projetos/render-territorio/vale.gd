extends Node3D
## Quadros do vale do Território em Alerta (imagens para a página web do jogo; este projeto não é publicado).
## Repete a composição da imagem mestra (notas/quadros/mj-vale-escolhido.jpg): mata no topo do morro à esquerda,
## encosta de terra vermelha com lavoura e trechos nus, margem com faixa de mata ciliar e bancos de areia, rio largo e
## barrento que vem do fundo (rio acima) para perto de quem olha (rio abaixo), vila embaixo à direita.
## Norte = -Z, Leste = +X, 1 unidade = 1 metro. Câmera fixa: todos os quadros saem do mesmo ponto.
## Uso: godot --path . --resolution 1344x896 -- --foto=saida.png [--cena=hoje|replantio] [--papel] [--esperar=4]
## Arte: Quaternius (CC0); texturas Poly Haven (CC0).

const AREA := 600.0
const CENTRO := Vector2(60, -80)
const PASSO := 2.0
const RES := 512
const NIVEL := 0.0
const LARG_RIO := 46.0

var args := {}
var tempo := 0.0
var ruido := FastNoiseLite.new()
var ruido2 := FastNoiseLite.new()
var mapa := Image.new()
var rng := RandomNumberGenerator.new()
var cache := {}
var mapa_rep := Image.create(RES, RES, false, Image.FORMAT_L8)
var mat_chao: ShaderMaterial
var cam_pos := Vector3(-70, 150, 235)
var cam_alvo := Vector3(25, 0, -45)
var vp: SubViewport
## Cena: hoje, replantio, mata-ciliar, dragagem, expansao-agricola, urbanizacao, conservacao.
var cena := "hoje"
## Chuva (cenas de teste T1 e T2): céu fechado, chuva caindo e enxurrada barrenta onde o chão está nu.
var chuva := false
var amb: Environment


func _ready() -> void:
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--"):
			var kv := a.substr(2).split("=", true, 1)
			args[kv[0]] = kv[1] if kv.size() > 1 else "1"
	cena = args.get("cena", "hoje")
	# T1: encosta sem vegetação sob chuva. T2: a mesma encosta com vegetação, sob a mesma chuva e a mesma câmera.
	if cena == "chuva-nua" or cena == "chuva-mata":
		chuva = true
		cena = "hoje" if cena == "chuva-nua" else "conservacao"
		cam_pos = Vector3(88, 52, 30)
		cam_alvo = Vector3(-25, 24, -55)
	ruido.seed = 7
	ruido.frequency = 0.012
	ruido.fractal_octaves = 4
	ruido2.seed = 19
	ruido2.frequency = 0.045
	ruido2.fractal_octaves = 3
	rng.seed = 42
	if args.has("cam"):
		var c: PackedStringArray = args["cam"].split(",")
		cam_pos = Vector3(float(c[0]), float(c[1]), float(c[2]))
		cam_alvo = Vector3(float(c[3]), float(c[4]), float(c[5]))
	# os quadros saem de uma tela interna de tamanho fixo (a janela do PC é menor que 1344 x 896)
	vp = SubViewport.new()
	vp.size = Vector2i(1344, 896)
	if args.has("tam"):   # cartas na vertical: --tam=896x1344
		var t: PackedStringArray = args["tam"].split("x")
		vp.size = Vector2i(int(t[0]), int(t[1]))
	vp.msaa_3d = Viewport.MSAA_4X
	vp.render_target_update_mode = SubViewport.UPDATE_ALWAYS
	add_child(vp)
	_luz()
	if cena == "cidade-chuva":
		chuva = true
		amb.fog_density = 0.002
		amb.ambient_light_energy = 1.15
	if cena in ["pedra-alta", "esquema", "canal", "parques", "cidade-chuva"]:
		var cams := {"pedra-alta": [Vector3(-150, 165, 250), Vector3(40, 0, -70)],
			"esquema": [Vector3(-110, 330, 330), Vector3(30, 10, -170)],
			"canal": [Vector3(-75, 85, 150), Vector3(40, 0, 10)],
			"parques": [Vector3(-75, 85, 150), Vector3(40, 0, 10)],
			"cidade-chuva": [Vector3(-14, 26, 150), Vector3(10, 2, 60)]}
		if not args.has("cam"):
			cam_pos = cams[cena][0]
			cam_alvo = cams[cena][1]
		var cid := preload("res://cidade.gd").new(self, cena)
		cid.monta()
		if chuva:
			_chuva()
		_camera()
		if args.has("papel"):
			_papel()
		return
	if cena.begins_with("corte"):
		# bloco-diagrama: a fatia do vale sobre fundo cor de papel
		cam_pos = Vector3(10, 136, 245) if not args.has("cam") else cam_pos
		cam_alvo = Vector3(8, 22, 0) if not args.has("cam") else cam_alvo
		amb.background_mode = Environment.BG_COLOR
		amb.background_color = Color("e7dccb")
		amb.fog_enabled = false
		var corte := preload("res://corte.gd").new(self, cena)
		corte.monta()
		_camera()
		if args.has("papel"):
			_papel()
		return
	_mapa()
	if args.has("mapa"):
		mapa.save_png(args["mapa"])
	_terreno()
	_agua()
	_mata()
	_capim()
	_vila()
	if not args.has("semmilho") and not (chuva and cena == "conservacao"):
		_lavoura()
	if cena == "replantio":
		_replantio()
	elif cena == "dragagem":
		_bota_fora()
	if chuva:
		_chuva()
	_camera()
	if args.has("papel"):
		_papel()


# ---------- relevo ----------
func sstep(a: float, b: float, x: float) -> float:
	var t := clampf((x - a) / (b - a), 0.0, 1.0)
	return t * t * (3.0 - 2.0 * t)


## Centro do rio em cada z: vem do fundo (norte, rio acima) e chega perto de quem olha (sul, rio abaixo) à direita.
func x_rio(z: float) -> float:
	return 96.0 + 0.2 * z + 7.0 * sin(z / 45.0)


## Pé da encosta: perto da câmera a encosta recua para oeste e abre a várzea plana onde fica a vila.
func pe_encosta(z: float) -> float:
	return x_rio(z) - LARG_RIO * 0.5 - 7.0 - 60.0 * sstep(25.0, 85.0, z)


## Topo do morro (borda da mata).
func topo(z: float) -> float:
	return -95.0 + 14.0 * sin(z / 70.0) + 8.0 * ruido.get_noise_1d(z * 0.7)


## Quanto da encosta já se desceu: 1 no topo, 0 no pé.
func subida(x: float, z: float) -> float:
	return sstep(pe_encosta(z), topo(z), x)


func altura(x: float, z: float) -> float:
	var s := subida(x, z)
	var h := 1.4 + 64.0 * pow(s, 1.3)
	# no topo, o morro continua subindo devagar
	h += 6.0 * sstep(topo(z), topo(z) - 60.0, x)
	# sulcos e ravinas: a água cavou a encosta
	var sul := 1.0 - absf(ruido2.get_noise_2d(x * 0.6, z * 0.35))
	h -= 11.0 * pow(sul, 3.5) * s * (1.0 - s) * 4.0
	h += 1.6 * ruido.get_noise_2d(x, z) * (0.3 + s)
	# morro perto da câmera, de onde se olha o vale
	h += 22.0 * exp(-(pow(x + 80.0, 2) + pow(z - 175.0, 2)) / 3000.0)
	# outra margem: várzea baixa e morros ao longe
	var outra := sstep(x_rio(z) + LARG_RIO * 0.5 + 8.0, x_rio(z) + LARG_RIO * 0.5 + 30.0, x)
	h = lerpf(h, 1.2 + 2.0 * ruido.get_noise_2d(x, z) + 26.0 * sstep(200.0, 320.0, x), outra)
	# leito do rio
	var d := absf(x - x_rio(z))
	var leito := 1.0 - sstep(LARG_RIO * 0.5, LARG_RIO * 0.5 + 7.0, d)
	h = lerpf(h, -2.4, leito)
	# bancos de areia (sedimento) no leito, colados à margem oeste e em ilhas compridas; a dragagem tira
	if cena != "dragagem" and d < LARG_RIO * 0.5:
		var faixa := 0.0
		if x < x_rio(z):
			faixa = sstep(LARG_RIO * 0.5 - 14.0, LARG_RIO * 0.5 - 6.0, d) * sstep(-0.3, 0.1, ruido2.get_noise_2d(x * 0.4, z * 0.08))
		var ilha := sstep(0.05, 0.35, ruido2.get_noise_2d(x * 0.35, z * 0.06)) * (1.0 - sstep(6.0, 12.0, d)) * 0.8
		var banco := ilha   # (a faixa da beira fica só na cor da água: em relevo, a grade de 2 m serrilhava a borda)
		h = maxf(h, lerpf(h, 0.25, banco))
	return h


# ---------- mapa das áreas (R mata, G lavoura, B terra vermelha, A sedimento) ----------
func _mapa() -> void:
	mapa = Image.create(RES, RES, false, Image.FORMAT_RGBA8)
	for pz in RES:
		for px in RES:
			var x := (px + 0.5) / RES * AREA - AREA / 2.0 + CENTRO.x
			var z := (pz + 0.5) / RES * AREA - AREA / 2.0 + CENTRO.y
			mapa.set_pixel(px, pz, _areas(x, z))


func _areas(x: float, z: float) -> Color:
	var s := subida(x, z)
	var n := ruido2.get_noise_2d(x, z)
	var d := x - x_rio(z)
	var lim_mata := 0.86
	if cena == "expansao-agricola":
		lim_mata = 0.95
	elif cena == "conservacao":
		lim_mata = 0.74
	var mata := sstep(lim_mata, lim_mata + 0.09, s + n * 0.06)
	# morro da câmera e outra margem com mata
	mata = maxf(mata, sstep(0.45, 0.6, exp(-(pow(x + 80.0, 2) + pow(z - 175.0, 2)) / 3000.0) + n * 0.1))
	mata = maxf(mata, sstep(LARG_RIO * 0.5 + 40.0, LARG_RIO * 0.5 + 70.0, d) * sstep(-0.2, 0.2, n + 0.15))
	# mata ciliar: faixa estreita na margem oeste, com falhas
	var ciliar := sstep(-LARG_RIO * 0.5 - 18.0, -LARG_RIO * 0.5 - 12.0, d) * (1.0 - sstep(-LARG_RIO * 0.5 - 6.0, -LARG_RIO * 0.5 - 2.0, d))
	if cena == "mata-ciliar":
		# faixa recuperada: contínua e mais larga, de rio acima até a vila
		ciliar = sstep(-LARG_RIO * 0.5 - 30.0, -LARG_RIO * 0.5 - 24.0, d) * (1.0 - sstep(-LARG_RIO * 0.5 - 3.0, -LARG_RIO * 0.5 + 1.0, d))
	else:
		ciliar *= sstep(-0.25, 0.05, ruido.get_noise_2d(x * 2.0, z * 0.5))
		ciliar *= 1.0 - sstep(15.0, 40.0, z)   # perto da vila a margem está ocupada
		if cena == "urbanizacao":
			ciliar *= 1.0 - sstep(-110.0, -90.0, z)   # as casas tomaram a margem
	mata = maxf(mata, ciliar)
	# encosta: terra vermelha onde a mata foi tirada
	var encosta := sstep(0.12, 0.22, s) * (1.0 - sstep(0.84, 0.9, s))
	var verm := encosta * sstep(-0.6, -0.2, n)
	if cena == "expansao-agricola":
		verm = maxf(verm, encosta * sstep(-0.9, -0.5, n))
	elif cena == "conservacao":
		verm *= 0.25 if not chuva else 0.0   # a encosta protegida volta a ter capim e arbustos
	# lavoura em talhões na encosta, rio acima da vila
	var lav := 0.0
	if s > 0.3 and s < 0.72:
		var talhao := sstep(-150.0, -140.0, z) * (1.0 - sstep(-78.0, -70.0, z)) * (1.0 - sstep(0.6, 0.65, s))
		talhao = maxf(talhao, sstep(-40.0, -32.0, z) * (1.0 - sstep(12.0, 20.0, z)) * sstep(0.42, 0.47, s))
		lav = talhao
	if chuva and cena == "conservacao":
		lav = 0.0   # T2: a encosta toda coberta, para comparar com T1
	if cena == "expansao-agricola" and s > 0.25 and s < 0.93:
		# lavoura nova subindo a encosta e entrando na mata
		lav = maxf(lav, sstep(-170.0, -160.0, z) * (1.0 - sstep(10.0, 18.0, z)) * sstep(0.4, 0.8, s + n * 0.15))
	# sedimento: bancos de areia e lama na margem oeste
	var sed := sstep(-LARG_RIO * 0.5 - 9.0, -LARG_RIO * 0.5 - 3.0, d) * (1.0 - sstep(-LARG_RIO * 0.5 + 16.0, -LARG_RIO * 0.5 + 18.0, d))
	sed *= sstep(-0.5, 0.0, n + 0.1)
	if z > 25.0:
		sed *= 0.3
	if cena == "dragagem":
		sed *= 0.15
	return Color(mata, lav, maxf(verm, lav * 0.6), sed)


func _area(x: float, z: float) -> Color:
	var px := clampi(int(((x - CENTRO.x) / AREA + 0.5) * RES), 0, RES - 1)
	var pz := clampi(int(((z - CENTRO.y) / AREA + 0.5) * RES), 0, RES - 1)
	return mapa.get_pixel(px, pz)


# ---------- cena ----------
func _luz() -> void:
	var sol := DirectionalLight3D.new()
	sol.rotation_degrees = Vector3(-30, 120, 0)
	sol.light_color = Color("fff0dc")
	sol.light_energy = 1.6 if not chuva else 0.55
	sol.shadow_enabled = true
	sol.shadow_blur = 2.5
	sol.light_angular_distance = 3.0
	sol.directional_shadow_max_distance = 420.0
	add_child(sol)
	var env := Environment.new()
	amb = env
	var ceu := ProceduralSkyMaterial.new()
	ceu.sky_top_color = Color("b9c4c6")
	ceu.sky_horizon_color = Color("e6ddcd")
	ceu.ground_horizon_color = Color("e6ddcd")
	ceu.ground_bottom_color = Color("8a7d68")
	ceu.sun_angle_max = 60.0
	var sky := Sky.new()
	sky.sky_material = ceu
	env.background_mode = Environment.BG_SKY
	env.sky = sky
	env.ambient_light_source = Environment.AMBIENT_SOURCE_SKY
	env.ambient_light_energy = 0.75 if not chuva else 1.15
	if chuva:
		ceu.sky_top_color = Color("8d9496")
		ceu.sky_horizon_color = Color("b9b8b0")
		ceu.ground_horizon_color = Color("b9b8b0")
	env.tonemap_mode = Environment.TONE_MAPPER_AGX
	env.tonemap_exposure = 1.08
	env.ssao_enabled = true
	env.ssao_radius = 3.0
	env.ssao_intensity = 1.8
	env.fog_enabled = true
	env.fog_light_color = Color("e2d8c6")
	env.fog_density = 0.00035 if not chuva else 0.0011
	env.fog_aerial_perspective = 0.25
	env.fog_sky_affect = 0.6
	env.adjustment_enabled = true
	env.adjustment_saturation = 0.95
	env.adjustment_contrast = 1.02
	var we := WorldEnvironment.new()
	we.environment = env
	add_child(we)


func _terreno() -> void:
	var n := int(AREA / PASSO)
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	for iz in n + 1:
		for ix in n + 1:
			var x := -AREA / 2.0 + ix * PASSO + CENTRO.x
			var z := -AREA / 2.0 + iz * PASSO + CENTRO.y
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
	m.shader = load("res://shaders/chao.gdshader")
	m.set_shader_parameter("tex_vermelho", load("res://assets/texturas/cracked_red_ground_cor.jpg"))
	m.set_shader_parameter("tex_lama", load("res://assets/texturas/brown_mud_02_cor.jpg"))
	m.set_shader_parameter("tex_capim", load("res://assets/texturas/leafy_grass_cor.jpg"))
	m.set_shader_parameter("tex_mata", load("res://assets/texturas/forest_floor_cor.jpg"))
	m.set_shader_parameter("nor_vermelho", load("res://assets/texturas/cracked_red_ground_normal.jpg"))
	m.set_shader_parameter("nor_capim", load("res://assets/texturas/leafy_grass_normal.jpg"))
	m.set_shader_parameter("mapa", ImageTexture.create_from_image(mapa))
	var nt := NoiseTexture2D.new()
	nt.seamless = true
	nt.noise = FastNoiseLite.new()
	(nt.noise as FastNoiseLite).frequency = 0.03
	m.set_shader_parameter("ruido", nt)
	m.set_shader_parameter("area", AREA)
	m.set_shader_parameter("centro", CENTRO)
	m.set_shader_parameter("nivel", NIVEL)
	m.set_shader_parameter("chuva", 1.0 if chuva else 0.0)
	m.set_shader_parameter("mapa_rep", ImageTexture.create_from_image(mapa_rep))
	mat_chao = m
	mi.material_override = m
	add_child(mi)


func _agua() -> void:
	var pl := PlaneMesh.new()
	pl.size = Vector2(AREA, AREA)
	var mi := MeshInstance3D.new()
	mi.mesh = pl
	mi.position = Vector3(CENTRO.x, NIVEL, CENTRO.y)
	var sh := Shader.new()
	sh.code = """
shader_type spatial;
// água barrenta não espelha o céu: sem reflexo especular
uniform sampler2D ondas : hint_normal, filter_linear_mipmap, repeat_enable;
uniform sampler2D faixas : filter_linear, repeat_enable;
varying vec3 pm;
void vertex() { pm = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; }
void fragment() {
	// rio barrento, cor de areia, com faixas de sedimento que descem com a correnteza (para o sul)
	float f = texture(faixas, pm.xz * vec2(0.03, 0.008)).r;
	float xr = 96.0 + 0.2 * pm.z + 7.0 * sin(pm.z / 45.0);
	float meio = 1.0 - smoothstep(4.0, 22.0, abs(pm.x - xr));
	vec3 cor = mix(vec3(0.60, 0.50, 0.37), vec3(0.52, 0.42, 0.30), f);
	cor = mix(cor, COR_CANAL, meio * 0.6);
	// bancos de areia e lama: manchas compridas junto à margem oeste e no meio do leito
	float n1 = texture(faixas, pm.xz * vec2(0.008, 0.0016) + vec2(0.3, 0.1)).r;
	float beira = 1.0 - smoothstep(4.0, 13.0, pm.x - (xr - 23.0));
	float banco = smoothstep(0.42, 0.55, n1) * max(beira, 0.5 * meio) * BANCOS;
	vec3 areia = mix(vec3(0.70, 0.63, 0.50), vec3(0.40, 0.38, 0.35), smoothstep(0.62, 0.75, n1));
	NORMAL_MAP = texture(ondas, pm.xz * 0.05).rgb;
	NORMAL_MAP_DEPTH = 0.35;
	// cor escura de propósito: o plano da água pega sol cheio e o tonemap clareia bastante
	cor = mix(cor, areia, banco);
	ALBEDO = pow(cor, vec3(2.2));   // cores escritas em sRGB; o ALBEDO é linear
	ROUGHNESS = mix(0.7, 0.95, banco);
	SPECULAR = mix(0.1, 0.03, banco);
}
"""
	sh.code = sh.code.replace("COR_CANAL", "vec3(0.30, 0.29, 0.25)" if cena == "dragagem" else "vec3(0.44, 0.35, 0.25)")
	sh.code = sh.code.replace("BANCOS", "0.15" if cena == "dragagem" else "1.0")
	var m := ShaderMaterial.new()
	m.shader = sh
	var o := NoiseTexture2D.new()
	o.seamless = true
	o.as_normal_map = true
	o.bump_strength = 4.0
	o.noise = FastNoiseLite.new()
	(o.noise as FastNoiseLite).frequency = 0.05
	m.set_shader_parameter("ondas", o)
	var fx := NoiseTexture2D.new()
	fx.seamless = true
	fx.noise = FastNoiseLite.new()
	(fx.noise as FastNoiseLite).frequency = 0.02
	m.set_shader_parameter("faixas", fx)
	mi.material_override = m
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(mi)


# ---------- modelos ----------
func _acha_malha(n: Node) -> MeshInstance3D:
	if n is MeshInstance3D:
		return n
	for c in n.get_children():
		var r := _acha_malha(c)
		if r:
			return r
	return null


## Malha de um modelo, com a transformação interna já aplicada e materiais de folha com recorte de transparência.
func _modelo(arq: String) -> Array:
	if cache.has(arq):
		return cache[arq]
	var cena: Node3D = (load(arq) as PackedScene).instantiate()
	var mi := _acha_malha(cena)
	var tr: Transform3D = mi.transform
	var pa: Node = mi.get_parent()
	while pa and pa != cena:
		if pa is Node3D:
			tr = (pa as Node3D).transform * tr
		pa = pa.get_parent()
	var m: Mesh = mi.mesh.duplicate()
	for i in m.get_surface_count():
		var o := mi.get_active_material(i)
		if o is BaseMaterial3D:
			var bm := (o as BaseMaterial3D).duplicate() as BaseMaterial3D
			bm.cull_mode = BaseMaterial3D.CULL_DISABLED
			# troncos menos avermelhados; folhas de arbusto que vêm em tom outonal voltam ao verde
			var nome := bm.resource_name.to_lower()
			if nome.contains("bark") or nome.contains("wood") or nome.contains("trunk"):
				bm.albedo_color = bm.albedo_color * Color(0.62, 0.55, 0.5)
			# a textura das folhas da árvore retorcida é outonal (vermelha): os arbustos usam a verde
			if bm.albedo_texture and bm.albedo_texture.resource_path.contains("TwistedTree"):
				bm.albedo_texture = load("res://assets/q/Leaves_NormalTree_C.png")
			if bm.transparency != BaseMaterial3D.TRANSPARENCY_DISABLED:
				bm.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA_SCISSOR
				bm.alpha_scissor_threshold = 0.5
			m.surface_set_material(i, bm)
	cena.free()
	cache[arq] = [m, tr, tr * m.get_aabb()]
	return cache[arq]


## Espalha um modelo onde o teste aceita. alt = altura desejada (min, max) em metros.
## Sorteia `sorteios` pontos (sempre os mesmos, para todas as cenas) e fica com os que o teste aceita. Assim uma
## intervenção muda só a área dela, e o resto do vale sai idêntico nos quadros de antes e depois.
func _espalha(arq: String, sorteios: int, alt: Vector2, aceita: Callable, tinta := 0.12, sombra := true) -> void:
	var d := _modelo(arq)
	rng.seed = hash(arq + str(sorteios) + str(alt))
	var pts: Array = []
	for k in sorteios:
		var x := rng.randf_range(CENTRO.x - AREA * 0.48, CENTRO.x + AREA * 0.48)
		var z := rng.randf_range(CENTRO.y - AREA * 0.48, CENTRO.y + AREA * 0.48)
		var estado := rng.state
		var ok: bool = altura(x, z) >= NIVEL + 0.4 and aceita.call(x, z)
		rng.state = estado
		rng.randf()
		if not ok:
			continue
		if Vector2(x, z).distance_to(Vector2(cam_pos.x, cam_pos.z)) < 45.0:
			continue   # nada encostado na câmera
		pts.append(Vector2(x, z))
	_instancia(d, pts, alt, tinta, sombra)


func _instancia(d: Array, pts: Array, alt: Vector2, tinta: float, sombra: bool) -> void:
	var aabb: AABB = d[2]
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.use_colors = true
	mm.mesh = d[0]
	mm.instance_count = pts.size()
	for k in pts.size():
		var p: Vector2 = pts[k]
		rng.seed = hash(p)   # escala, giro e tom presos ao lugar da planta
		var e := rng.randf_range(alt.x, alt.y) / maxf(aabb.size.y, 0.01)
		var b := Basis(Vector3.UP, rng.randf() * TAU).scaled(Vector3.ONE * e)
		mm.set_instance_transform(k, Transform3D(b, Vector3(p.x, altura(p.x, p.y) - 0.1, p.y)) * (d[1] as Transform3D))
		var t := rng.randf_range(1.0 - tinta, 1.0 + tinta)
		mm.set_instance_color(k, Color(t * rng.randf_range(0.95, 1.05), t, t * rng.randf_range(0.85, 1.0)))
	var mmi := MultiMeshInstance3D.new()
	mmi.multimesh = mm
	mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if sombra else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(mmi)


func _mata() -> void:
	var arvores := ["CommonTree_1", "CommonTree_2", "CommonTree_3", "CommonTree_4", "CommonTree_5"]
	for a in arvores:
		_espalha("res://assets/q/%s.gltf" % a, 2800, Vector2(11.0, 19.0), func(x, z): return _area(x, z).r > 0.55 + rng.randf() * 0.3, 0.18)
	for a in ["Bush_Common", "Bush_Common_Flowers", "Plant_1_Big", "Fern_1"]:
		_espalha("res://assets/q/%s.gltf" % a, 2800, Vector2(1.5, 3.5), func(x, z): return _area(x, z).r > 0.4 + rng.randf() * 0.4, 0.15)
	# mata ciliar: árvores mais juntas na faixa da margem
	for a in ["CommonTree_1", "CommonTree_3", "CommonTree_5"]:
		_espalha("res://assets/q/%s.gltf" % a, 16000, Vector2(9.0, 15.0), func(x, z): return _area(x, z).r > 0.5 and absf(x - x_rio(z)) < LARG_RIO * 0.5 + 32.0, 0.18)
	_espalha("res://assets/q/Bush_Common.gltf", 20000, Vector2(2.0, 3.5), func(x, z): return _area(x, z).r > 0.4 and absf(x - x_rio(z)) < LARG_RIO * 0.5 + 32.0, 0.15)
	if cena == "conservacao":
		# regeneração: arbustos e árvores jovens na encosta protegida
		for a in ["Bush_Common", "Plant_1_Big", "CommonTree_4"]:
			_espalha("res://assets/q/%s.gltf" % a, 3000, Vector2(2.0, 6.0), func(x, z): return _area(x, z).g < 0.1 and subida(x, z) > 0.2 and subida(x, z) < 0.9 and rng.randf() < 0.55, 0.15)
	# árvores soltas no pasto e na encosta
	_espalha("res://assets/q/CommonTree_4.gltf", 900, Vector2(8.0, 13.0), func(x, z): var c := _area(x, z); return c.r < 0.2 and c.g < 0.1 and c.b < 0.3 and rng.randf() < 0.5, 0.15)


func _capim() -> void:
	for a in ["Grass_Common_Tall", "Grass_Wispy_Tall", "Grass_Common_Short"]:
		_espalha("res://assets/q/%s.gltf" % a, 7000, Vector2(1.0, 1.8), func(x, z): var c := _area(x, z); return c.b < 0.35 and c.g < 0.1 and c.a < 0.4 and x < x_rio(z) + 60.0, 0.12, false)
	# tufos ralos na terra vermelha
	_espalha("res://assets/q/Grass_Wispy_Short.gltf", 6000, Vector2(0.6, 1.1), func(x, z): var c := _area(x, z); return c.b > 0.4 and c.g < 0.1 and rng.randf() < 0.35, 0.1, false)


func _vila() -> void:
	rng.seed = 2024
	var lista: Array = []
	var z := 34.0
	while z < 150.0:
		var x := pe_encosta(z) + 14.0
		while x < x_rio(z) - LARG_RIO * 0.5 - 9.0:
			if rng.randf() < 0.78:
				lista.append([x + rng.randf_range(-2.0, 2.0), z + rng.randf_range(-2.0, 2.0), rng.randi(), rng.randf_range(4.2, 5.2), rng.randi() % 4, rng.randf_range(-0.08, 0.08)])
			x += rng.randf_range(10.0, 13.0)
		z += rng.randf_range(11.0, 14.0)
	if cena == "urbanizacao":
		# casas novas na beira do rio, rio acima da vila, ocupando a margem
		rng.seed = 77
		z = -110.0
		while z < 34.0:
			var x := x_rio(z) - LARG_RIO * 0.5 - 32.0
			while x < x_rio(z) - LARG_RIO * 0.5 - 4.0:
				if rng.randf() < 0.85:
					lista.append([x + rng.randf_range(-1.5, 1.5), z + rng.randf_range(-2.0, 2.0), rng.randi(), rng.randf_range(4.2, 5.2), rng.randi() % 4, rng.randf_range(-0.08, 0.08)])
				x += rng.randf_range(9.5, 11.5)
			z += rng.randf_range(10.0, 12.0)
	var casas := [["House", "HouseTexture1"], ["House2", "HouseTexture2"], ["House3", "HouseTexture3"], ["House4", "HouseTexture4"], ["House5", "HouseTexture1"]]
	var mats := {}
	for it in lista:
		var px: float = it[0]
		var pz: float = it[1]
		if cena == "mata-ciliar" and px > x_rio(pz) - LARG_RIO * 0.5 - 28.0:
			continue   # a faixa de mata ciliar ocupa a beira
		var c: Array = casas[int(it[2]) % casas.size()]
		var d := _modelo("res://assets/casas/%s.fbx" % c[0])
		var mi := MeshInstance3D.new()
		mi.mesh = d[0]
		if not mats.has(c[1]):
			var mt := StandardMaterial3D.new()
			mt.albedo_texture = load("res://assets/casas/%s.png" % c[1])
			mt.texture_filter = BaseMaterial3D.TEXTURE_FILTER_NEAREST
			mt.roughness = 0.9
			mt.albedo_color = Color(0.82, 0.78, 0.72)
			mats[c[1]] = mt
		mi.material_override = mats[c[1]]
		var raiz := Node3D.new()
		raiz.add_child(mi)
		mi.transform = d[1]
		raiz.scale = Vector3.ONE * float(it[3])
		raiz.position = Vector3(px, altura(px, pz) - 0.15, pz)
		raiz.rotation.y = deg_to_rad(90.0) * int(it[4]) + float(it[5])
		add_child(raiz)
	# árvores de quintal
	_espalha("res://assets/q/CommonTree_2.gltf", 1500, Vector2(7.0, 10.0), func(x, z2): return z2 > 30.0 and z2 < 150.0 and x > pe_encosta(z2) + 8.0 and x < x_rio(z2) - LARG_RIO * 0.5 - 6.0 and rng.randf() < 0.6, 0.15)


## Chuva: riscos de água caindo em volta da área que a câmera olha.
func _chuva() -> void:
	var pt := CPUParticles3D.new()
	pt.amount = 5000
	pt.lifetime = 1.2
	pt.preprocess = 3.0
	pt.emission_shape = CPUParticles3D.EMISSION_SHAPE_BOX
	pt.emission_box_extents = Vector3(60, 2, 60)
	pt.position = Vector3(cam_alvo.x + 10, 80, cam_alvo.z + 10)   # longe da câmera, para não haver riscos enormes
	pt.direction = Vector3(0.12, -1, 0.05)
	pt.spread = 2.0
	pt.gravity = Vector3(0, -20, 0)
	pt.initial_velocity_min = 45.0
	pt.initial_velocity_max = 55.0
	var q := QuadMesh.new()
	q.size = Vector2(0.05, 1.8)
	var m := StandardMaterial3D.new()
	m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	m.billboard_mode = BaseMaterial3D.BILLBOARD_FIXED_Y
	m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	m.albedo_color = Color(0.86, 0.88, 0.9, 0.16)
	q.material = m
	pt.mesh = q
	add_child(pt)
	pt.emitting = true


## Lavoura: milho em fileiras (Quaternius Nature Crops Pack) nos talhões do mapa.
func _lavoura() -> void:
	var pts: Array = []
	var x := -140.0
	while x < 90.0:
		var z := -200.0
		while z < 40.0:
			if _area(x, z).g > 0.6:
				pts.append(Vector2(x + rng.randf_range(-0.2, 0.2), z + rng.randf_range(-0.3, 0.3)))
			z += 1.6
		x += 2.6
	_instancia(_modelo("res://assets/lavoura/Corn_4.fbx"), pts, Vector2(2.4, 3.0), 0.1, true)


## Dragagem: a terra tirada do leito fica em montes na margem (bota-fora).
func _bota_fora() -> void:
	var mat := StandardMaterial3D.new()
	mat.albedo_texture = load("res://assets/texturas/brown_mud_02_cor.jpg")
	mat.uv1_scale = Vector3(3, 2, 3)
	mat.albedo_color = Color(1.25, 1.0, 0.72)
	mat.roughness = 0.95
	rng.seed = 5
	for z in range(-150, 30, 26):
		var px := x_rio(z) - LARG_RIO * 0.5 - 10.0 + rng.randf_range(-3.0, 3.0)
		var pz := z + rng.randf_range(-4.0, 4.0)
		var mi := MeshInstance3D.new()
		var sm := SphereMesh.new()
		sm.radius = 6.0
		sm.height = 5.0
		mi.mesh = sm
		mi.material_override = mat
		mi.scale = Vector3(rng.randf_range(0.9, 1.3), rng.randf_range(0.9, 1.3), rng.randf_range(1.2, 1.8))
		mi.position = Vector3(px, altura(px, pz) - 0.6, pz)
		add_child(mi)


## Replantio: mudas nativas em fileiras na encosta nua, seguindo a curva de nível (fileiras no sentido norte-sul).
func _replantio() -> void:
	rng.seed = 11
	var pts: Array = []
	var x := -110.0
	while x < 80.0:
		var z := -180.0
		while z < 140.0:
			var c := _area(x, z)
			var s := subida(x, z)
			if c.b > 0.55 and c.g < 0.15 and s > 0.15 and s < 0.85:
				pts.append(Vector2(x + rng.randf_range(-0.4, 0.4), z + rng.randf_range(-0.5, 0.5)))
				var px := clampi(int(((x - CENTRO.x) / AREA + 0.5) * RES), 0, RES - 1)
				var pz := clampi(int(((z - CENTRO.y) / AREA + 0.5) * RES), 0, RES - 1)
				for dz in [-1, 0, 1]:
					mapa_rep.set_pixel(px, clampi(pz + dz, 0, RES - 1), Color(1, 1, 1))
			z += 3.0
		x += 4.5
	var mudas := ["CommonTree_1", "CommonTree_3", "CommonTree_5", "Bush_Common"]
	var grupos := [[], [], [], []]
	for p in pts:
		grupos[rng.randi() % 4].append(p)
	for k in 4:
		var d := _modelo("res://assets/q/%s.gltf" % mudas[k])
		# mudas maiores que as reais (30 a 40 cm), para aparecerem na escala do vale
		_instancia(d, grupos[k], Vector2(3.0, 4.2) if k < 3 else Vector2(1.6, 2.4), 0.15, true)
	mat_chao.set_shader_parameter("mapa_rep", ImageTexture.create_from_image(mapa_rep))


func _camera() -> void:
	var cam := Camera3D.new()
	cam.fov = 42.0
	cam.far = 1500.0
	vp.add_child(cam)
	cam.position = cam_pos
	cam.look_at(cam_alvo)
	# a janela mostra a tela interna
	var tr := TextureRect.new()
	tr.texture = vp.get_texture()
	tr.set_anchors_preset(Control.PRESET_FULL_RECT)
	tr.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	tr.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	var cl := CanvasLayer.new()
	add_child(cl)
	cl.add_child(tr)


func _papel() -> void:
	var cl := CanvasLayer.new()
	vp.add_child(cl)
	var r := ColorRect.new()
	r.set_anchors_preset(Control.PRESET_FULL_RECT)
	var m := ShaderMaterial.new()
	m.shader = load("res://shaders/papel.gdshader")
	var g := NoiseTexture2D.new()
	g.seamless = true
	g.width = 512
	g.height = 512
	g.noise = FastNoiseLite.new()
	(g.noise as FastNoiseLite).frequency = 0.35
	(g.noise as FastNoiseLite).noise_type = FastNoiseLite.TYPE_VALUE
	m.set_shader_parameter("grao", g)
	var mc := NoiseTexture2D.new()
	mc.seamless = true
	mc.noise = FastNoiseLite.new()
	(mc.noise as FastNoiseLite).frequency = 0.012
	(mc.noise as FastNoiseLite).fractal_octaves = 4
	m.set_shader_parameter("manchas", mc)
	r.material = m
	cl.add_child(r)


func _process(dt: float) -> void:
	tempo += dt
	if args.has("foto") and tempo > float(args.get("esperar", "4")):
		vp.get_texture().get_image().save_png(args["foto"])
		args.erase("foto")
		get_tree().quit()
