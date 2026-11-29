extends Node3D
## Vale em obras · missão 1: A nova lavoura. Página de design: notas/design/vale-em-obras.md.
## A vila precisa de comida. O aluno tem 2 dias de trabalho por ano, durante 3 anos: abre lavoura (derrubando mata ou
## no pasto) ou planta mata. Antes de confirmar, o jogo mostra os cestos e o caminho que a terra vai fazer até o rio.
## No fim do ano: colheita e chuva. A terra que chega ao rio enche o fundo perto da vila; rio raso transborda.
## Convenção: Norte = -Z, Leste = +X, 1 unidade = 1 metro. O rio corre de oeste (nascente) para leste (vila).
## Arte: só Quaternius (CC0). Interface: Bricolage Grotesque e Fira Sans (OFL), ícones Lucide (ISC).

const AREA := 160.0
const JOGO := 46.0
const RES := 256
const PASSO := 0.8
const NIVEL := -1.0
const ALT_MIN := -4.0
const ALT_MAX := 16.0
const ELEV := 42.0
const RIO := [Vector2(-95, 24), Vector2(-62, 19), Vector2(-40, 26), Vector2(-16, 16), Vector2(4, 4), Vector2(24, 7), Vector2(46, -6), Vector2(95, -14)]
const G := 64
const TRECHOS := 16
const LAD := 16
const ANOS := 3
const DIAS := 2
const META := 12
const CHUVAS := [0.9, 1.0, 1.6]
const TRECHO_VILA := 10        # a terra que entra nos trechos 0 a 10 passa pela vila
const K_ASSOREA := 1.0         # calibrado em _calibra(): quanto a carga de terra sobe o fundo do rio
const ASSOREA_INICIO := 0.1
const ARQ_PROGRESSO := "user://progresso-obras.cfg"

const SH_TERRENO := preload("res://shaders/terreno.gdshader")
const SH_AGUA := preload("res://shaders/agua.gdshader")
const SH_FOLHA := preload("res://shaders/folhagem.gdshader")
const SH_TRILHA := preload("res://shaders/trilha.gdshader")
const SH_LETREIRO := preload("res://shaders/letreiro.gdshader")

const COR_TINTA := Color("1d1c24")
const COR_PAINEL := Color(0.08, 0.08, 0.1, 0.8)
const COR_AMARELO := Color("f9c418")
const COR_OURO := Color("ffcf33")
const COR_CREME := Color("f6efe0")
const COR_AZUL := Color("2f86c9")
const COR_VERDE := Color("a7e08a")
const COR_BARRO := Color("c98a4b")
const COR_APAGADO := Color("6e6a72")
const IC := {"cesto": "", "dia": "", "mata": "", "arvore": "", "muda": "", "milho": "",
	"encosta": "", "rio": "", "fundo": "", "casa": "", "chuva": "", "garoa": "",
	"chuva_forte": "", "estrela": "", "menu": "", "jogar": "", "ajuda": "",
	"de_novo": "", "cadeado": "", "voltar": "", "fechar": "", "ok": "", "seta": "",
	"machado": ""}

var LEVE := false
var args := {}
var tempo := 0.0
static var ir_direto := false

# ---------- estado do jogo ----------
enum Fase { PLANEJAR, COLHENDO, CHOVENDO, FIM }
var fase := Fase.PLANEJAR
var ano := 1
var dias := DIAS
var cestos := 0
var assoreamento := ASSOREA_INICIO
var alagou := false
var vezes_alagou := 0
var lotes: Array = []
var sel := -1                      # lote aberto na ficha
var opcao := ""                    # "lavoura" ou "mata"
var coach := 0                     # 0 primeira ação, 1 segunda, 2 terminar o ano, 3 livre
var tela := "inicio"
var telas := {}
var erros: Array = []              # para a frase final e para o professor
var carga_prevista := 0.0          # terra que a próxima chuva traz ao rio, no estado atual
var carga_previa := -1.0           # a mesma conta com a ação que o aluno está olhando

# ---------- mapas ----------
var vida := PackedByteArray()
var vida_base := PackedByteArray()
var uso := PackedByteArray()
var ruido := PackedFloat32Array()
var borda := PackedFloat32Array()
var img_vida: Image
var tex_vida: ImageTexture
var img_uso: Image
var tex_uso: ImageTexture
var tex_relevo: ImageTexture
var tex_ruido: NoiseTexture2D
var turb := PackedFloat32Array()
var turb_vis := PackedFloat32Array()
var img_turb: Image
var tex_turb: ImageTexture
var frente_rio := 99.0
var img_agua: Image
var tex_agua: ImageTexture
var sulcos := PackedByteArray()
var img_sulcos: Image
var tex_sulcos: ImageTexture
var smax_ref := 0.0
var sed_ref := 1.0                 # carga de referência para a largura do caminho da terra
var esc_turb := 1.0

# ---------- grade da água ----------
var gh := PackedFloat32Array()
var grecv := PackedInt32Array()
var gordem := PackedInt32Array()
var grio := PackedByteArray()
var gtrecho := PackedInt32Array()
var gq := PackedFloat32Array()
var gsed := PackedFloat32Array()

# ---------- cena ----------
var grupos: Array = []
var cache_malhas := {}
var cache_fbx := {}
var ladrilhos_sujos := {}
var sol: DirectionalLight3D
var env: Environment
var chuva_pt: CPUParticles3D
var mat_terreno: ShaderMaterial
var mat_agua: ShaderMaterial
var mat_trilha: ShaderMaterial
var trilha_mi: MeshInstance3D
var banco: MeshInstance3D
var casas_nos: Array = []
var poca: MeshInstance3D
var moradora: Node3D
var agricultor: Node3D
var chuva_v := 0.0
var molhado := 0.0
var trilha_chuva := 0.0

var camera: Camera3D
var attrs: CameraAttributesPractical
const PIVO_INICIAL := Vector3(-2, 0, 3)
var pivo := PIVO_INICIAL
var pivo_alvo := PIVO_INICIAL
var yaw := deg_to_rad(-35.0)
var yaw_alvo := yaw
var dist := 118.0
var dist_alvo := 118.0
var dist_padrao := 118.0
var elev := ELEV
var em_pe_atual := false
var tremor := 0.0
var passeio := false               # durante a chuva a câmera acompanha a terra e o aluno não arrasta

# ---------- interface ----------
var f_titulo: FontVariation
var f_ui: FontVariation
var f_espacada: FontVariation
var f_texto: Font
var f_icone: Font
var tema: Theme
var hud: Control
var banner: PanelContainer
var lbl_frase: Label
var lbl_cestos: Label
var lbl_ano: Label
var ic_ano: Label
var dias_ic: Array = []
var btn_fim_ano: Button
var btn_menu: Button
var ficha: PanelContainer
var ficha_titulo: Label
var ficha_estado: Label
var ficha_opcoes: VBoxContainer
var ficha_dica: Label
var btn_fazer: Button
var regua: Control
var regua_areia: ColorRect
var regua_fantasma: ColorRect
var regua_linha: ColorRect
var regua_lbl: Label
var balao: PanelContainer
var balao_lbl: Label
var placas: Array = []             # [Control, Vector3]
var setas_rio: Array = []          # [Label, Vector3, Vector3]
var fim_titulo: Label
var fim_frase: Label
var fim_icones: Array = []
var fim_marcas: Array = [false, false, false]
var letreiro: Control
var lbl_fps: Label
var largura_ini := 1280.0
var estreita_ini := false
var esc_letreiro := 1.0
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
	if OS.has_feature("web"):
		var q: String = str(JavaScriptBridge.eval("window.location.search", true))
		for par in q.trim_prefix("?").split("&", false):
			var kv := par.split("=", true, 1)
			args[kv[0]] = kv[1].uri_decode() if kv.size() > 1 else "1"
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
	_grade()
	_define_lotes()
	_repinta()
	_calibra()
	_luz_e_ceu()
	_terreno()
	_agua()
	_vegetacao()
	_chuva()
	_camera()
	_vila()
	_pessoas()
	_trilha()
	_fontes()
	_interface()
	get_viewport().size_changed.connect(_escala_interface)
	_escala_interface()
	_telas()
	_preve()
	_atualiza_hud()
	if args.has("plano"):
		_executa_plano(args["plano"])
		return
	if ir_direto or args.has("jogo"):
		ir_direto = false
		_mostra_tela("jogo")
	else:
		_mostra_tela(args.get("tela", "inicio"))
	# fotos de estados: --abrir=lote (ficha aberta com a prévia) --chovendo (no meio da chuva)
	if args.has("abrir"):
		for k in lotes.size():
			if lotes[k].id == args["abrir"]:
				_abre_ficha(k)
	if args.has("fazer"):
		for id in str(args["fazer"]).split(","):
			for k in lotes.size():
				if lotes[k].id == id.trim_suffix("!"):
					var ops := _opcoes(lotes[k])
					_faz(k, "mata" if id.ends_with("!") or not ("lavoura" in ops) else "lavoura")
		_preve()
		_atualiza_hud()
	if args.has("chovendo"):
		_fim_do_ano()
	if args.has("semhud"):
		(hud.get_parent() as CanvasLayer).visible = false


# ---------- relevo e mapas ----------
func _mapas() -> void:
	var fn := FastNoiseLite.new()
	fn.seed = 11
	fn.frequency = 0.035
	fn.fractal_octaves = 3
	var fb := FastNoiseLite.new()
	fb.seed = 23
	fb.frequency = 0.22
	ruido.resize(RES * RES)
	borda.resize(RES * RES)
	vida_base.resize(RES * RES)
	uso.resize(RES * RES)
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
			# como em muito vale do interior: mata no alto das encostas, pasto nas partes baixas e na beira do rio
			var v := lerpf(0.45 + 0.05 * n, 0.88 + 0.08 * n, sstep(1.6, 4.0, altura(x, z)))
			var quintal := sstep(16.0, 6.0, Vector2(x, z).distance_to(Vector2(35, 14))) * 0.45
			v = lerpf(v, 0.42, quintal)
			vida_base[i] = int(clampf(v, 0.0, 1.0) * 255.0)
			rel[i] = int(clampf((altura(x, z) - ALT_MIN) / (ALT_MAX - ALT_MIN), 0.0, 1.0) * 255.0)
	vida = vida_base.duplicate()
	img_vida = Image.create_from_data(RES, RES, false, Image.FORMAT_R8, vida)
	tex_vida = ImageTexture.create_from_image(img_vida)
	img_uso = Image.create_from_data(RES, RES, false, Image.FORMAT_R8, uso)
	tex_uso = ImageTexture.create_from_image(img_uso)
	tex_relevo = ImageTexture.create_from_image(Image.create_from_data(RES, RES, false, Image.FORMAT_R8, rel))
	tex_ruido = NoiseTexture2D.new()
	tex_ruido.seamless = true
	tex_ruido.width = 256
	tex_ruido.height = 256
	var fn2 := FastNoiseLite.new()
	fn2.frequency = 0.02
	tex_ruido.noise = fn2
	turb.resize(TRECHOS)
	turb_vis.resize(TRECHOS)
	img_turb = Image.create(TRECHOS, 1, false, Image.FORMAT_R8)
	tex_turb = ImageTexture.create_from_image(img_turb)
	img_agua = Image.create(G, G, false, Image.FORMAT_RGBA8)
	img_agua.fill(Color(0.5, 0.5, 0, 0))
	tex_agua = ImageTexture.create_from_image(img_agua)
	sulcos.resize(RES * RES)
	img_sulcos = Image.create_from_data(RES, RES, false, Image.FORMAT_R8, sulcos)
	tex_sulcos = ImageTexture.create_from_image(img_sulcos)


# ---------- os lugares onde o aluno trabalha ----------
func _lote(id: String, nome: String, c: Vector2, r: float, u: String, rende: Array) -> Dictionary:
	return {"id": id, "nome": nome, "c": c, "r": r, "uso": u, "rende": rende, "colheitas": 0, "plantio": -1,
		"nos": [], "tag": null, "milho": null}


func _define_lotes() -> void:
	lotes.append(_lote("pasto", "Pasto", Vector2(4, 27), 9.0, "pasto", [2, 2, 2]))
	lotes.append(_lote("serra", "Encosta da serra", Vector2(-30, -6), 9.0, "mata", [3, 2, 1]))
	lotes.append(_lote("margem", "Margem do rio", Vector2(-38, 35), 6.5, "mata", [3, 3, 3]))
	lotes.append(_lote("degradada", "Encosta sem mata", Vector2(-4, -20), 8.0, "nu", []))
	lotes.append(_lote("morro", "Morro", Vector2(20, -26), 10.0, "mata", [3, 2, 1]))
	# as beiras ficam no caminho que a terra da serra e do morro faria até o rio
	lotes.append(_lote("beira_serra", "Beira do rio, rio acima", _ponto_na_beira(Vector2(-30, -6)), 6.5, "pasto", []))
	lotes.append(_lote("beira_vila", "Beira do rio, perto da vila", _ponto_na_beira(Vector2(20, -26)), 6.5, "pasto", []))


func _lote_id(id: String) -> Dictionary:
	for l in lotes:
		if l.id == id:
			return l
	return {}


## Segue a descida da água a partir de c e devolve o ponto do caminho a uns 10 m do rio.
func _ponto_na_beira(c: Vector2) -> Vector2:
	var cam := _caminho(c)
	var melhor := c
	var dm := 1e9
	for p in cam:
		var d := absf(dist_rio(p.x, p.y) - 10.5)
		if d < dm:
			dm = d
			melhor = p
	return melhor


func _cel(p: Vector2) -> int:
	var cx := clampi(int((p.x / AREA + 0.5) * G), 0, G - 1)
	var cz := clampi(int((p.y / AREA + 0.5) * G), 0, G - 1)
	return cz * G + cx


## O caminho da água: de célula em célula, sempre para a vizinha mais baixa, até o rio.
func _caminho(c: Vector2) -> Array:
	var pts: Array = [c]
	var i := _cel(c)
	for k in 90:
		if grio[i] == 1:
			break
		var r := grecv[i]
		if r < 0:
			break
		i = r
		pts.append(Vector2(_cel_x(i), _cel_z(i)))
	return pts


func _cobertura_lote(l: Dictionary) -> float:
	match l.uso:
		"mata": return 0.95
		"pasto": return 0.42
		"lavoura": return 0.1
		"nu": return 0.14
		"mata_nova":
			var idade := ano - int(l.plantio)
			return [0.6, 0.78, 0.95][clampi(idade, 0, 2)]
	return 0.5


## Refaz o mapa de vida e o de lavoura a partir do estado dos lotes.
func _repinta() -> void:
	vida = vida_base.duplicate()
	uso.fill(0)
	for l in lotes:
		var c: Vector2 = l.c
		var r: float = l.r
		var alvo_v := _cobertura_lote(l)
		var p0 := _px(c.x - r - 4.0)
		var p1 := _px(c.x + r + 4.0)
		var q0 := _px(c.y - r - 4.0)
		var q1 := _px(c.y + r + 4.0)
		for pz in range(q0, q1 + 1):
			for px in range(p0, p1 + 1):
				var x := (px + 0.5) / RES * AREA - AREA / 2.0
				var z := (pz + 0.5) / RES * AREA - AREA / 2.0
				var i := pz * RES + px
				var d := Vector2(x, z).distance_to(c) + borda[i] * 1.6
				var m := sstep(r + 1.5, r - 1.5, d)
				if m <= 0.0:
					continue
				vida[i] = int(lerpf(vida[i], alvo_v * 255.0, m))
				if l.uso == "lavoura":
					uso[i] = maxi(uso[i], int(m * 255.0))
	if img_vida:
		img_vida.set_data(RES, RES, false, Image.FORMAT_R8, vida)
		tex_vida.update(img_vida)
		img_uso.set_data(RES, RES, false, Image.FORMAT_R8, uso)
		tex_uso.update(img_uso)
		ladrilhos_sujos[-1] = true


# ---------- a chuva na grade ----------
## A água que não infiltra escorre morro abaixo; no solo exposto ela arranca terra; a vegetação no caminho segura
## parte dela; o que chega ao rio entra no trecho daquele ponto. Devolve a terra que chega a cada trecho.
func _simula_chuva(intensidade: float) -> PackedFloat32Array:
	var n := G * G
	var aporte := PackedFloat32Array()
	aporte.resize(TRECHOS)
	var sed_in := PackedFloat32Array()
	sed_in.resize(n)
	var cob := PackedFloat32Array()
	cob.resize(n)
	for i in n:
		cob[i] = _cobertura_cel(i)
		gq[i] = intensidade * (1.0 - 0.85 * cob[i])
	for i in gordem:
		var r := grecv[i]
		var q := gq[i]
		var inclin := 0.0
		if r >= 0:
			inclin = maxf(0.0, gh[i] - gh[r]) / (AREA / G)
		# chão com mata fechada quase não perde terra; capim perde um pouco; terra nua e lavoura perdem muito
		var nu := clampf((0.42 - cob[i]) / 0.42, 0.0, 1.0)
		var erosao := 0.02 * sqrt(q) * (0.03 + inclin) * nu * nu
		# a vegetação no caminho segura parte da terra: pasto segura pouco, mata fechada segura muito
		var s := (sed_in[i] + erosao) * (1.0 - 0.8 * clampf((cob[i] - 0.5) / 0.45, 0.0, 1.0))
		gsed[i] = s
		if grio[i] == 1:
			aporte[gtrecho[i]] += s
			continue
		if r < 0:
			continue   # baixada sem saída: a água empoça e a terra fica ali
		gq[r] += q
		sed_in[r] += s
	return aporte


func _carga_vila(aporte: PackedFloat32Array) -> float:
	var c := 0.0
	for t in TRECHO_VILA + 1:
		c += aporte[t]
	return c


func _turbidez(aporte: PackedFloat32Array) -> void:
	var carga := 0.0
	for t in TRECHOS:
		carga = carga * 0.93 + aporte[t]
		turb[t] = clampf(carga * esc_turb, 0.0, 1.0)


var k_assorea := K_ASSOREA
## Calibração: a lavoura na encosta da serra, sem proteção, numa chuva média, sobe o fundo do rio em 0,155.
## Com isso (partidas automáticas): sem mata no caminho, a chuva forte do ano 3 transborda; com mata na beira do rio
## acima da lavoura desde o ano 2, não transborda; plantar só na beira perto da vila não resolve a terra da serra.
func _calibra() -> void:
	var serra := _lote_id("serra")
	var base := _carga_vila(_simula_chuva(1.0))
	serra.uso = "lavoura"
	_repinta()
	var aporte := _simula_chuva(1.0)
	var com := _carga_vila(aporte)
	for i in G * G:
		smax_ref = maxf(smax_ref, gsed[i])
	# a largura do caminho marrom tem como régua a terra que a lavoura da serra leva até o rio
	sed_ref = maxf(gsed[_cel(_caminho(serra.c).back())], 1e-6)
	k_assorea = 0.155 / maxf(com - base, 1e-6)
	var m := 0.0
	var carga := 0.0
	for t in TRECHOS:
		carga = carga * 0.93 + aporte[t]
		m = maxf(m, carga)
	esc_turb = 0.6 / maxf(m, 1e-6)
	if args.has("plano"):
		print("CALIBRA base=%.4f serra=%.4f k=%.3f base_em_fundo=%.3f" % [base, com, k_assorea, base * k_assorea])
	serra.uso = "mata"
	_repinta()
	var a0 := _simula_chuva(1.0)
	_turbidez(a0)
	for t in TRECHOS:
		turb_vis[t] = turb[t]


## Recalcula o que a próxima chuva vai fazer no estado atual (e com a ação em prévia, se houver).
func _preve() -> void:
	var intens: float = CHUVAS[clampi(ano - 1, 0, ANOS - 1)]
	carga_prevista = _carga_vila(_simula_chuva(intens)) * k_assorea
	carga_previa = -1.0
	if sel >= 0 and opcao != "":
		var l: Dictionary = lotes[sel]
		var antes: String = l.uso
		var antes_p: int = l.plantio
		l.uso = "lavoura" if opcao == "lavoura" else "mata_nova"
		if opcao == "mata":
			l.plantio = ano
		_repinta()
		carga_previa = _carga_vila(_simula_chuva(intens)) * k_assorea
		_desenha_trilhas(true)
		l.uso = antes
		l.plantio = antes_p
		_repinta()
		_simula_chuva(intens)
	else:
		_desenha_trilhas(false)
	_atualiza_regua()


# ---------- o caminho da terra, desenhado no chão ----------
func _trilha() -> void:
	trilha_mi = MeshInstance3D.new()
	trilha_mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mat_trilha = ShaderMaterial.new()
	mat_trilha.shader = SH_TRILHA
	mat_trilha.render_priority = 2
	trilha_mi.material_override = mat_trilha
	add_child(trilha_mi)


func _suaviza(pts: Array) -> Array:
	var r: Array = [pts[0]]
	for k in pts.size() - 1:
		var a: Vector2 = pts[k]
		var b: Vector2 = pts[k + 1]
		r.append(a.lerp(b, 0.25))
		r.append(a.lerp(b, 0.75))
	r.append(pts[pts.size() - 1])
	return r


## Desenha, para cada lugar que solta terra, o caminho até o rio. A largura é a terra que passa em cada ponto (a da
## grade, que já soma o que vem de cima e desconta o que a vegetação segura).
func _desenha_trilhas(em_previa: bool) -> void:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var algum := false
	var feitas := {}
	for l in lotes:
		var cel0 := _cel(l.c)
		if feitas.has(cel0):
			continue
		feitas[cel0] = true
		var cam := _caminho(l.c)
		if cam.size() < 2 or grio[_cel(cam.back())] != 1:
			continue
		# só desenha se uma parte que se vê da terra chega ao rio
		if gsed[_cel(cam.back())] < 0.06 * sed_ref:
			continue
		cam = _suaviza(_suaviza(cam))
		var s_acum := 0.0
		var ant_l := Vector3.ZERO
		var ant_r := Vector3.ZERO
		var ant_s := 0.0
		var ant_a := 0.0
		for k in cam.size():
			var p: Vector2 = cam[k]
			var dir: Vector2 = (cam[mini(k + 1, cam.size() - 1)] - cam[maxi(k - 1, 0)]).normalized()
			var perp := Vector2(-dir.y, dir.x)
			var sed := gsed[_cel(p)]
			var f := clampf(sed / maxf(sed_ref, 1e-6), 0.0, 1.0)
			var a := clampf(f / 0.03, 0.0, 1.0)
			var w := 1.4 + 3.6 * sqrt(f)
			if k > 0:
				s_acum += p.distance_to(cam[k - 1])
			var y := altura(p.x, p.y) + 0.45
			var vl := Vector3(p.x + perp.x * w * 0.5, maxf(y, NIVEL + 0.25), p.y + perp.y * w * 0.5)
			var vr := Vector3(p.x - perp.x * w * 0.5, maxf(y, NIVEL + 0.25), p.y - perp.y * w * 0.5)
			if k > 0 and (a > 0.02 or ant_a > 0.02):
				algum = true
				for v in [[ant_l, ant_s, 0.0, ant_a], [ant_r, ant_s, 1.0, ant_a], [vl, s_acum, 0.0, a],
						[ant_r, ant_s, 1.0, ant_a], [vr, s_acum, 1.0, a], [vl, s_acum, 0.0, a]]:
					st.set_color(Color(1, 1, 1, v[3]))
					st.set_uv(Vector2(v[1], v[2]))
					st.add_vertex(v[0])
			ant_l = vl
			ant_r = vr
			ant_s = s_acum
			ant_a = a
	trilha_mi.mesh = st.commit() if algum else null
	mat_trilha.set_shader_parameter("previa", 1.0 if em_previa else 0.0)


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
	m.set_shader_parameter("mapa_uso", tex_uso)
	m.set_shader_parameter("area", AREA)
	m.set_shader_parameter("nivel_agua", NIVEL)
	m.set_shader_parameter("simples", LEVE)
	m.set_shader_parameter("mapa_agua", tex_agua)
	m.set_shader_parameter("mapa_sulcos", tex_sulcos)
	mat_terreno = m
	mi.material_override = m
	add_child(mi)


func _vegetacao() -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = 5
	var dens := 0.45 if LEVE else 1.0
	_grupo(["q/Grass_Common_Tall", "q/Grass_Common_Short", "q/Grass_Wispy_Tall", "q/Clover_2", "q/Fern_1"], int(6500 * dens), Vector2(1.1, 1.9) * (1.2 if LEVE else 1.0), Vector2(0.22, 0.5), false, rng, 0.0, 2.2, false, 0.12)
	_grupo(["q/Flower_3_Group", "q/Flower_4_Group", "q/Bush_Common_Flowers"], int(600 * (0.7 if LEVE else 1.0)), Vector2(0.35, 0.55), Vector2(0.45, 0.7), false, rng, 0.0, 1.8, false, 0.05)
	_grupo(["q/Bush_Common", "q/Bush_Common_Flowers", "q/Plant_1"], 440, Vector2(1.3, 2.6), Vector2(0.55, 0.8), false, rng, 1.0, 1.4, true, 0.1)
	_grupo(["q/CommonTree_1", "q/CommonTree_2", "q/CommonTree_3", "q/CommonTree_4", "q/CommonTree_5"], int(560 * (0.75 if LEVE else 1.0)), Vector2(8.0, 13.0), Vector2(0.72, 0.9), false, rng, 3.0, 0.9, true, 0.15)
	_grupo(["q/Rock_Medium_1", "q/Rock_Medium_2", "q/Rock_Medium_3", "q/Pebble_Round_1", "q/Pebble_Round_2"], 90, Vector2(0.5, 1.2), Vector2(2.0, 2.0), true, rng, 0.0, 1.0, true, 0.08)


# ---------- modelos da Quaternius (FBX) ----------
## Malha e transformação de um FBX, para usar em MultiMesh ou numa instância simples.
func _fbx(arq: String) -> Array:
	if cache_fbx.has(arq):
		return cache_fbx[arq]
	var cena: Node3D = (load(arq) as PackedScene).instantiate()
	var mi := _acha_malha(cena)
	var tr: Transform3D = mi.transform
	var pa: Node = mi.get_parent()
	while pa and pa != cena:
		if pa is Node3D:
			tr = (pa as Node3D).transform * tr
		pa = pa.get_parent()
	tr = cena.transform * tr
	var m: Mesh = mi.mesh.duplicate()
	# folhas de uma face só somem vistas de cima: os materiais desenham as duas faces
	for i in m.get_surface_count():
		var orig := mi.get_active_material(i)
		if orig is BaseMaterial3D:
			var bm := (orig as BaseMaterial3D).duplicate() as BaseMaterial3D
			bm.cull_mode = BaseMaterial3D.CULL_DISABLED
			m.surface_set_material(i, bm)
	cena.free()
	cache_fbx[arq] = [m, tr]
	return cache_fbx[arq]


func _vila() -> void:
	var arqs := ["House", "House2", "House4"]
	var texs := ["HouseTexture1", "HouseTexture3", "HouseTexture4"]
	var xs := [25.0, 36.0, 47.0]
	for k in 3:
		var x: float = xs[k]
		var z_rio := 7.0 - 13.0 * (x - 24.0) / 22.0
		var z := z_rio + 12.0
		var dados := _fbx("res://assets/quaternius-casas/%s.fbx" % arqs[k])
		var mi := MeshInstance3D.new()
		mi.mesh = dados[0]
		var mat := StandardMaterial3D.new()
		mat.albedo_texture = load("res://assets/quaternius-casas/%s.png" % texs[k])
		mat.texture_filter = BaseMaterial3D.TEXTURE_FILTER_NEAREST
		mat.roughness = 0.85
		mi.material_override = mat
		var raiz := Node3D.new()
		raiz.add_child(mi)
		mi.transform = dados[1]
		raiz.scale = Vector3.ONE * 4.6
		raiz.position = Vector3(x, altura(x, z) - 0.1, z)
		raiz.rotation.y = PI + 0.15 * (k - 1)
		add_child(raiz)
		casas_nos.append(raiz)
	# banco de areia: a terra que chega ao rio se deposita no leito perto da vila
	banco = MeshInstance3D.new()
	var cm := CylinderMesh.new()
	cm.top_radius = 4.0
	cm.bottom_radius = 6.0
	cm.height = 1.2
	cm.radial_segments = 24
	banco.mesh = cm
	var bm := StandardMaterial3D.new()
	bm.albedo_texture = load("res://assets/texturas/brown_mud_02_cor.jpg")
	bm.uv1_scale = Vector3(3, 1, 3)
	bm.albedo_color = Color(1.0, 0.9, 0.75)
	bm.roughness = 0.7
	banco.material_override = bm
	banco.scale = Vector3(2.0, 1.0, 0.9)
	banco.rotation.y = 0.35
	add_child(banco)
	_posiciona_banco(true)


func _posiciona_banco(ja: bool) -> void:
	var alvo := Vector3(30.0, NIVEL - 1.1 + 1.0 * assoreamento, 3.2)
	if ja:
		banco.position = alvo
	else:
		create_tween().tween_property(banco, "position", alvo, 1.6).set_trans(Tween.TRANS_SINE).set_ease(Tween.EASE_OUT)


func _pessoa(arq: String, p: Vector2, rot: float) -> Node3D:
	var cena: Node3D = (load(arq) as PackedScene).instantiate()
	cena.scale = Vector3.ONE * 0.85
	cena.position = Vector3(p.x, altura(p.x, p.y), p.y)
	cena.rotation.y = rot
	add_child(cena)
	_anima(cena, "Idle")
	return cena


func _anima(cena: Node, nome: String) -> void:
	var aps := cena.find_children("*", "AnimationPlayer", true, false)
	if aps.is_empty():
		return
	var ap: AnimationPlayer = aps[0]
	var n := "CharacterArmature|" + nome
	if ap.has_animation(n):
		var an := ap.get_animation(n)
		an.loop_mode = Animation.LOOP_LINEAR if nome in ["Idle", "Walk"] else Animation.LOOP_NONE
		ap.play(n, 0.2)


func _pessoas() -> void:
	moradora = _pessoa("res://assets/quaternius-pessoas/Casual_Female.fbx", Vector2(20.5, 15.5), deg_to_rad(-40.0))
	agricultor = _pessoa("res://assets/quaternius-pessoas/Cowboy_Male.fbx", Vector2(17.0, 18.0), deg_to_rad(-60.0))


## Milho plantado no lote: uma MultiMesh por lote, trocando a malha conforme a fase.
func _milho(l: Dictionary, fase_milho: int) -> void:
	var arq := "res://assets/quaternius-lavoura/%s.fbx" % ("Corn_%d" % fase_milho)
	var dados := _fbx(arq)
	var mmi: MultiMeshInstance3D = l.milho
	if mmi == null:
		mmi = MultiMeshInstance3D.new()
		mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
		add_child(mmi)
		l.milho = mmi
		var pts: Array = []
		var rng := RandomNumberGenerator.new()
		rng.seed = hash(l.id)
		var c: Vector2 = l.c
		var r: float = l.r - 1.2
		var passo := 0.9 if not LEVE else 1.2
		var z := -r
		while z <= r:
			var x := -r
			while x <= r:
				if Vector2(x, z).length() <= r:
					var p := c + Vector2(x + rng.randf_range(-0.2, 0.2), z + rng.randf_range(-0.1, 0.1))
					pts.append([p, rng.randf() * TAU, rng.randf_range(0.85, 1.15)])
				x += passo
			z += passo * 1.25
		l["pontos_milho"] = pts
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.mesh = dados[0]
	var pts2: Array = l.pontos_milho
	mm.instance_count = pts2.size()
	var tr: Transform3D = dados[1]
	for k in pts2.size():
		var it: Array = pts2[k]
		var p: Vector2 = it[0]
		var b := Basis(Vector3.UP, it[1]).scaled(Vector3.ONE * 1.8 * it[2])
		mm.set_instance_transform(k, Transform3D(b, Vector3(p.x, altura(p.x, p.y) - 0.05, p.y)) * tr)
	mmi.multimesh = mm


func _tira_milho(l: Dictionary) -> void:
	if l.milho:
		(l.milho as Node).queue_free()
		l.milho = null


## Mudas plantadas: árvores pequenas que crescem um pouco a cada ano.
func _mudas(l: Dictionary) -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = hash(l.id) + 7
	var m := malha("q/CommonTree_%d" % (1 + rng.randi() % 5))
	var aabb := m.get_aabb()
	for k in int(l.r * 2.4):
		var a := rng.randf() * TAU
		var d: float = sqrt(rng.randf()) * (l.r - 1.0)
		var p: Vector2 = l.c + Vector2(cos(a), sin(a)) * d
		var mi := MeshInstance3D.new()
		mi.mesh = m
		var e := 3.2 / maxf(aabb.size.y, 0.01)
		mi.position = Vector3(p.x, altura(p.x, p.y) - 0.05, p.y)
		mi.rotation.y = rng.randf() * TAU
		mi.scale = Vector3.ONE * 0.01
		add_child(mi)
		create_tween().tween_property(mi, "scale", Vector3.ONE * e, 0.5 + rng.randf() * 0.4).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
		l.nos.append(mi)


func _cresce_mudas() -> void:
	for l in lotes:
		if l.uso != "mata_nova":
			continue
		var idade := ano - int(l.plantio)
		var alt: float = [3.2, 5.5, 9.0][clampi(idade, 0, 2)]
		for mi in l.nos:
			var m: MeshInstance3D = mi
			var e: float = alt / maxf(m.mesh.get_aabb().size.y, 0.01)
			create_tween().tween_property(m, "scale", Vector3.ONE * e, 1.2).set_trans(Tween.TRANS_SINE)


# ---------- ações do aluno ----------
func _opcoes(l: Dictionary) -> Array:
	match l.uso:
		"mata":
			return ["lavoura"] if l.rende.size() > 0 else []
		"pasto":
			return ["lavoura", "mata"] if l.rende.size() > 0 else ["mata"]
		"nu":
			return ["mata"]
		"lavoura":
			return ["mata"]
	return []


func _texto_opcao(l: Dictionary, op: String) -> Array:
	if op == "lavoura":
		if l.uso == "mata":
			var r: Array = l.rende
			if r[0] != r[r.size() - 1]:
				return ["machado", "Derrubar a mata e plantar milho", "%d cestos no 1º ano, depois %d, depois %d" % [r[0], r[1], r[2]]]
			return ["machado", "Derrubar a mata e plantar milho", "%d cestos por ano" % r[0]]
		return ["milho", "Plantar milho no pasto", "%d cestos por ano" % l.rende[0]]
	return ["arvore", "Plantar mata", "Segura a terra que passa aqui. Leva 2 anos para crescer."]


func _faz(k: int, op: String, animado := true) -> void:
	var l: Dictionary = lotes[k]
	if dias <= 0 or not (op in _opcoes(l)):
		return
	dias -= 1
	var era: String = l.uso
	if op == "lavoura":
		if era == "mata":
			erros.append("derrubou_" + l.id)
		l.uso = "lavoura"
		l.colheitas = 0
		if animado:
			_milho(l, 4)
			_explosao(Vector3(l.c.x, altura(l.c.x, l.c.y) + 1.0, l.c.y))
	else:
		l.uso = "mata_nova"
		l.plantio = ano
		if animado:
			_tira_milho(l)
			_mudas(l)
			_explosao(Vector3(l.c.x, altura(l.c.x, l.c.y) + 1.0, l.c.y))
	_repinta()
	if animado:
		_vai_agricultor(l.c)


func _vai_agricultor(c: Vector2) -> void:
	var p := c + Vector2(-2.0, 2.5)
	agricultor.position = Vector3(p.x, altura(p.x, p.y), p.y)
	agricultor.look_at(Vector3(c.x, agricultor.position.y, c.y), Vector3.UP, true)
	_anima(agricultor, "PickUp")
	get_tree().create_timer(1.4).timeout.connect(_anima.bind(agricultor, "Idle"))


# ---------- fim do ano: colheita e chuva ----------
func _colheita(animado: bool) -> int:
	var total := 0
	for l in lotes:
		if l.uso != "lavoura":
			continue
		var r: Array = l.rende
		var n: int = r[mini(int(l.colheitas), r.size() - 1)]
		l.colheitas = int(l.colheitas) + 1
		total += n
		if animado:
			_milho(l, 4)
			_voa_cestos(l.c, n)
	cestos += total
	return total


## Uma chuva: aplica a terra no fundo do rio e diz o que aconteceu.
func _chuva_logica() -> Dictionary:
	var intens: float = CHUVAS[clampi(ano - 1, 0, ANOS - 1)]
	var aporte := _simula_chuva(intens)
	_turbidez(aporte)
	var carga := _carga_vila(aporte) * k_assorea
	assoreamento += carga
	var res := {"carga": carga, "alagou": false, "margem": false, "aporte": aporte}
	var margem := _lote_id("margem")
	if margem.uso == "lavoura" and assoreamento * intens >= 0.2:   # a margem fica na várzea: alaga primeiro
		margem.uso = "nu"
		res.margem = true
		erros.append("margem_alagou")
	if assoreamento * intens >= 1.0:
		alagou = true
		vezes_alagou += 1
		res.alagou = true
		assoreamento *= 0.8   # a cheia espalha parte da terra pela várzea
	return res


func _fim_do_ano() -> void:
	if fase != Fase.PLANEJAR or tela != "jogo" and not args.has("chovendo"):
		return
	_fecha_ficha()
	fase = Fase.COLHENDO
	_atualiza_hud()
	var n := _colheita(true)
	if n > 0:
		_frase("Colheita: %d cestos de milho." % n)
	else:
		_frase("Nenhuma lavoura para colher este ano.")
	get_tree().create_timer(2.2 if n > 0 else 1.2).timeout.connect(_comeca_chuva)


func _comeca_chuva() -> void:
	fase = Fase.CHOVENDO
	balao.visible = false
	var intens: float = CHUVAS[ano - 1]
	chuva_pt.amount = int((900 if not LEVE else 400) * clampf(intens, 0.8, 1.4))
	chuva_pt.emitting = true
	var res := _chuva_logica()
	_desenha_trilhas(false)
	_atualiza_mapa_agua()
	frente_rio = 0.0
	_atualiza_hud()
	# a câmera acompanha a terra: do lugar que mais solta terra até o rio, e do rio até a vila
	passeio = true
	var fonte := _maior_fonte()
	var tw := create_tween()
	_frase("A chuva cai no chão sem mata e arranca terra." if fonte != Vector2.INF else "A chuva cai sobre o vale.")
	if fonte != Vector2.INF:
		tw.tween_property(self, "pivo_alvo", Vector3(fonte.x, 0, fonte.y), 1.2).set_trans(Tween.TRANS_SINE)
		tw.parallel().tween_property(self, "dist_alvo", 78.0, 1.2)
		tw.tween_interval(1.4)
		tw.tween_callback(_frase.bind("A água barrenta desce pelo caminho marrom até o rio."))
		var entrada: Vector2 = _caminho(fonte).back()
		tw.tween_property(self, "pivo_alvo", Vector3(entrada.x, 0, entrada.y), 1.6).set_trans(Tween.TRANS_SINE)
		tw.tween_interval(0.8)
	tw.tween_callback(_frase.bind("O rio leva a terra para baixo, até a vila."))
	tw.tween_property(self, "pivo_alvo", Vector3(28, 0, 6), 1.8).set_trans(Tween.TRANS_SINE)
	tw.parallel().tween_property(self, "dist_alvo", 72.0, 1.8)
	tw.tween_callback(_chega_na_vila.bind(res))


func _maior_fonte() -> Vector2:
	var melhor := Vector2.INF
	var m := 0.0
	for l in lotes:
		if l.uso != "lavoura" and l.uso != "nu" and l.uso != "pasto":
			continue
		var cam := _caminho(l.c)
		if cam.size() < 2 or grio[_cel(cam.back())] != 1:
			continue
		var s := gsed[_cel(cam[cam.size() - 2])]   # a terra que chega à beira do rio
		if s > m and s >= 0.06 * sed_ref:
			m = s
			melhor = l.c
	return melhor


func _chega_na_vila(res: Dictionary) -> void:
	_posiciona_banco(false)
	_atualiza_regua()
	if res.alagou:
		_enchente()
		_frase("O fundo do rio subiu demais e o rio transbordou na vila!")
	elif res.margem:
		_frase("O rio raso subiu na margem e levou a lavoura de lá.")
		var m := _lote_id("margem")
		_tira_milho(m)
	elif res.carga > 0.06:
		_frase("A terra que desceu se depositou no fundo do rio. O rio ficou mais raso.")
	else:
		_frase("Quase nenhuma terra chegou ao rio. O fundo continua quase igual.")
	get_tree().create_timer(3.2).timeout.connect(_proximo_ano)


func _enchente() -> void:
	if poca == null:
		poca = MeshInstance3D.new()
		var cm := CylinderMesh.new()
		cm.top_radius = 17.0
		cm.bottom_radius = 17.0
		cm.height = 0.2
		poca.mesh = cm
		var m := StandardMaterial3D.new()
		m.albedo_color = Color(0.5, 0.36, 0.2, 0.85)
		m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
		m.roughness = 0.1
		poca.material_override = m
		poca.scale = Vector3(1.4, 1.0, 0.7)
		add_child(poca)
		poca.position = Vector3(36, NIVEL, 9)
	create_tween().tween_property(poca, "position:y", altura(36, 14) + 0.7, 2.0).set_ease(Tween.EASE_OUT)
	_tremor(0.4)


func _proximo_ano() -> void:
	chuva_pt.emitting = false
	_marca_sulcos()
	passeio = false
	if ano >= ANOS:
		_termina()
		return
	ano += 1
	dias = DIAS
	# passada a chuva, a água clareia; a terra que ficou no fundo continua lá (régua e banco de areia)
	for t in TRECHOS:
		turb[t] *= 0.25
	frente_rio = 0.0
	_repinta()
	_cresce_mudas()
	for l in lotes:
		if l.uso == "lavoura":
			_milho(l, 4)
	fase = Fase.PLANEJAR
	pivo_alvo = PIVO_INICIAL
	dist_alvo = dist_padrao
	_preve()
	_atualiza_hud()
	_pedido()
	if ano == ANOS:
		_frase("Último ano. A previsão é de chuva forte: veja a linha vermelha na régua do fundo do rio.")
	else:
		_frase("Ano %d. Você tem 2 dias de trabalho." % ano)


func _pedido() -> void:
	var falta := maxi(0, META - cestos)
	_fala("Precisamos de %d cestos de milho em 3 anos!" % META if ano == 1 else ("Faltam %d cestos." % falta if falta > 0 else "Já temos comida! Agora, cuidado com o rio."))


func _termina() -> void:
	fase = Fase.FIM
	var e1 := cestos >= META
	var e2 := not alagou
	var e3 := assoreamento * CHUVAS[ANOS - 1] < 0.75
	fim_marcas = [e1, e2, e3]
	var n := int(e1) + int(e2) + int(e3)
	var cfg := ConfigFile.new()
	cfg.load(ARQ_PROGRESSO)
	if n > int(cfg.get_value("missao1", "estrelas", 0)):
		cfg.set_value("missao1", "estrelas", n)
		cfg.save(ARQ_PROGRESSO)
	if e1 and e2:
		fim_titulo.text = "Vila alimentada!"
	elif not e2:
		fim_titulo.text = "A vila alagou"
	else:
		fim_titulo.text = "Faltou comida"
	fim_frase.text = _frase_fim()
	_atualiza_hud()
	get_tree().create_timer(1.2).timeout.connect(_mostra_tela.bind("fim"))


func _frase_fim() -> String:
	var derrubou: Array = []
	for e in erros:
		if e == "derrubou_serra": derrubou.append("na encosta da serra")
		elif e == "derrubou_morro": derrubou.append("no morro")
		elif e == "derrubou_margem": derrubou.append("na margem do rio")
	var onde := " e ".join(derrubou)
	if alagou:
		if onde != "":
			return "Você derrubou mata %s. A chuva levou a terra da lavoura para o rio, o fundo subiu e o rio raso transbordou na vila." % onde
		return "A terra das encostas sem mata desceu com a chuva, o fundo do rio subiu e o rio raso transbordou na vila."
	if cestos < META and "margem_alagou" in erros:
		return "A lavoura da margem ficava na várzea, e o rio raso a levou na primeira chuva. A vila colheu só %d dos %d cestos." % [cestos, META]
	if cestos < META:
		return "O rio continuou fundo, mas a vila colheu só %d dos %d cestos. Dá para plantar mais e segurar a terra com mata no caminho dela." % [cestos, META]
	if onde != "":
		return "Você abriu lavoura %s e plantou mata no caminho da terra. A mata segurou a terra antes do rio, e a vila ficou seca." % onde
	return "A vila comeu e o rio continuou fundo: a terra quase não saiu do lugar."


# ---------- plano automático (calibração) ----------
## --plano="pasto+serra|beira_serra+degradada|" : as ações de cada ano, separadas por |.
func _executa_plano(plano: String) -> void:
	var anos_txt := plano.split("|")
	var linha := ""
	for a in ANOS:
		var acoes: PackedStringArray = anos_txt[a].split("+", false) if a < anos_txt.size() else PackedStringArray()
		for id in acoes:
			for k in lotes.size():
				if lotes[k].id == id.trim_suffix("!"):
					var ops := _opcoes(lotes[k])
					var op: String = "lavoura" if "lavoura" in ops else ("mata" if "mata" in ops else "")
					if id.ends_with("!"):
						op = "mata"
					_faz(k, op, false)
		var c := _colheita(false)
		var res := _chuva_logica()
		linha += "ano%d: +%d cestos, carga %.2f, fundo %.2f%s%s | " % [ano, c, res.carga, assoreamento, " ALAGOU" if res.alagou else "", " margem" if res.margem else ""]
		if a < ANOS - 1:
			ano += 1
			dias = DIAS
			_repinta()
	print("PLANO %s => cestos=%d alagou=%s fundo_final=%.2f :: %s" % [plano, cestos, alagou, assoreamento, linha])
	if args.has("fim"):
		_repinta()
		_mostra_tela("jogo")
		_termina()
		return
	get_tree().quit()




# ---------- tela de jogo ----------
func _chip(icone: String, cor_ic: Color) -> Array:
	var p := PanelContainer.new()
	p.add_theme_stylebox_override("panel", _caixa())
	p.mouse_filter = Control.MOUSE_FILTER_IGNORE
	p.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 10)
	var ic := _icone(icone, 30, cor_ic)
	h.add_child(ic)
	p.add_child(h)
	return [p, h, ic]


func _interface() -> void:
	var cl := CanvasLayer.new()
	add_child(cl)
	hud = Control.new()
	hud.set_anchors_preset(Control.PRESET_FULL_RECT)
	hud.mouse_filter = Control.MOUSE_FILTER_IGNORE
	hud.theme = tema
	cl.add_child(hud)
	# etiquetas presas ao mundo (placas, setas do rio, lotes, régua, balão) ficam por baixo dos painéis
	var mundo := Control.new()
	mundo.name = "Mundo"
	mundo.set_anchors_preset(Control.PRESET_FULL_RECT)
	mundo.mouse_filter = Control.MOUSE_FILTER_IGNORE
	hud.add_child(mundo)
	# no alto, à esquerda: cestos, dias de trabalho, ano e previsão
	var esq := VBoxContainer.new()
	esq.position = Vector2(16, 16)
	esq.add_theme_constant_override("separation", 8)
	esq.mouse_filter = Control.MOUSE_FILTER_IGNORE
	hud.add_child(esq)
	var cc := _chip("cesto", COR_OURO)
	lbl_cestos = _txt("", 34, COR_CREME, f_ui)
	cc[1].add_child(lbl_cestos)
	esq.add_child(cc[0])
	var cd := _chip("dia", COR_CREME)
	(cd[2] as Label).visible = false
	var ld := _txt("Trabalho:", 17, Color("cfc8b8"), f_ui)
	cd[1].add_child(ld)
	for k in DIAS:
		var ic := _icone("dia", 26, COR_AMARELO)
		dias_ic.append(ic)
		cd[1].add_child(ic)
	esq.add_child(cd[0])
	var ca := _chip("chuva", Color("9fd0f5"))
	ic_ano = ca[2]
	(ic_ano as Label).add_theme_font_size_override("font_size", 22)
	lbl_ano = _txt("", 17, COR_CREME, f_ui)
	ca[1].add_child(lbl_ano)
	esq.add_child(ca[0])
	# no alto, ao centro: a frase
	banner = PanelContainer.new()
	banner.add_theme_stylebox_override("panel", _caixa(Color(0.08, 0.08, 0.1, 0.78), 22, Color(1, 1, 1, 0.08), 18))
	banner.set_anchors_preset(Control.PRESET_CENTER_BOTTOM)
	banner.grow_horizontal = Control.GROW_DIRECTION_BOTH
	banner.grow_vertical = Control.GROW_DIRECTION_BEGIN
	banner.offset_bottom = -16
	banner.mouse_filter = Control.MOUSE_FILTER_IGNORE
	lbl_frase = _txt("", 21, Color.WHITE)
	lbl_frase.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	lbl_frase.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	lbl_frase.custom_minimum_size = Vector2(520, 0)
	banner.add_child(lbl_frase)
	hud.add_child(banner)
	# no alto, à direita: menu
	btn_menu = _botao_ic("menu", "", func(): _mostra_tela("pausa"), Color(0.08, 0.08, 0.1, 0.8), COR_CREME, 22)
	btn_menu.custom_minimum_size = Vector2(56, 56)
	btn_menu.set_anchors_preset(Control.PRESET_TOP_RIGHT)
	btn_menu.grow_horizontal = Control.GROW_DIRECTION_BEGIN
	btn_menu.offset_right = -16
	btn_menu.offset_top = 16
	hud.add_child(btn_menu)
	# embaixo, à direita: terminar o ano
	btn_fim_ano = _botao_ic("chuva", "Fim do ano", _fim_do_ano, COR_AZUL, Color.WHITE, 26)
	btn_fim_ano.custom_minimum_size = Vector2(220, 80)
	btn_fim_ano.set_anchors_preset(Control.PRESET_BOTTOM_RIGHT)
	btn_fim_ano.grow_horizontal = Control.GROW_DIRECTION_BEGIN
	btn_fim_ano.grow_vertical = Control.GROW_DIRECTION_BEGIN
	btn_fim_ano.offset_right = -16
	btn_fim_ano.offset_bottom = -16
	hud.add_child(btn_fim_ano)
	_ficha()
	_regua()
	_balao()
	_placas()
	_etiquetas_lotes()
	if args.has("fps"):
		lbl_fps = _txt("", 18, Color.WHITE)
		lbl_fps.set_anchors_preset(Control.PRESET_CENTER_BOTTOM)
		lbl_fps.offset_bottom = -8
		hud.add_child(lbl_fps)


## Ficha de um lugar: o que ele é agora e o que dá para fazer, com a prévia no mapa.
func _ficha() -> void:
	ficha = PanelContainer.new()
	ficha.add_theme_stylebox_override("panel", _caixa(Color(0.08, 0.08, 0.1, 0.92), 22, Color(1, 1, 1, 0.12), 18))
	ficha.set_anchors_preset(Control.PRESET_CENTER_BOTTOM)
	ficha.grow_horizontal = Control.GROW_DIRECTION_BOTH
	ficha.grow_vertical = Control.GROW_DIRECTION_BEGIN
	ficha.offset_bottom = -16
	var vb := VBoxContainer.new()
	vb.add_theme_constant_override("separation", 10)
	ficha.add_child(vb)
	var topo := HBoxContainer.new()
	topo.add_theme_constant_override("separation", 10)
	var tv := VBoxContainer.new()
	tv.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	tv.add_theme_constant_override("separation", 0)
	ficha_titulo = _txt("", 24, COR_AMARELO, f_ui)
	ficha_estado = _txt("", 17, Color("cfc8b8"))
	tv.add_child(ficha_titulo)
	tv.add_child(ficha_estado)
	ficha_dica = _txt("", 16, Color("e0b07a"))
	ficha_dica.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	topo.add_child(tv)
	var bx := _botao_ic("fechar", "", _fecha_ficha, Color(1, 1, 1, 0.12), COR_CREME, 20)
	bx.custom_minimum_size = Vector2(48, 48)
	topo.add_child(bx)
	vb.add_child(topo)
	ficha_opcoes = VBoxContainer.new()
	ficha_opcoes.add_theme_constant_override("separation", 8)
	vb.add_child(ficha_opcoes)
	vb.add_child(ficha_dica)
	btn_fazer = _botao_ic("ok", "Fazer · 1 dia de trabalho", _confirma, COR_AMARELO, COR_TINTA, 21)
	btn_fazer.custom_minimum_size = Vector2(0, 60)
	vb.add_child(btn_fazer)
	ficha.visible = false
	hud.add_child(ficha)


func _botao_opcao(op: String, txts: Array, marcado: bool) -> Button:
	var b := Button.new()
	b.focus_mode = Control.FOCUS_NONE
	var fundo := Color(0.2, 0.19, 0.24, 1.0) if not marcado else Color(0.27, 0.24, 0.12, 1.0)
	var s := _caixa(fundo, 16, COR_AMARELO if marcado else Color(1, 1, 1, 0.1), 14)
	s.set_border_width_all(3 if marcado else 1)
	for k in ["normal", "hover", "pressed", "disabled"]:
		b.add_theme_stylebox_override(k, s)
	b.add_theme_stylebox_override("focus", StyleBoxEmpty.new())
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 14)
	h.set_anchors_preset(Control.PRESET_FULL_RECT)
	h.offset_left = 14
	h.offset_right = -14
	h.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var ic := _icone(txts[0], 34, COR_BARRO if op == "lavoura" else COR_VERDE)
	h.add_child(ic)
	var v := VBoxContainer.new()
	v.alignment = BoxContainer.ALIGNMENT_CENTER
	v.add_theme_constant_override("separation", 0)
	v.mouse_filter = Control.MOUSE_FILTER_IGNORE
	v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	v.add_child(_txt(txts[1], 20, COR_CREME, f_ui))
	var l2 := _txt(txts[2], 16, Color("d8cfbd"))
	l2.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	v.add_child(l2)
	h.add_child(v)
	b.add_child(h)
	b.custom_minimum_size = Vector2(0, 74)
	b.pressed.connect(_escolhe_opcao.bind(op))
	return b


func _abre_ficha(k: int) -> void:
	if fase != Fase.PLANEJAR:
		return
	sel = k
	var l: Dictionary = lotes[k]
	var ops := _opcoes(l)
	opcao = ops[0] if ops.size() > 0 else ""
	_monta_ficha()
	ficha.visible = true
	btn_fim_ano.visible = false
	mat_terreno.set_shader_parameter("previa", Vector4(l.c.x, l.c.y, l.r, 1.0))
	var fim_cam: Vector2 = _caminho(l.c).back()
	var meio: Vector2 = (l.c + fim_cam) * 0.5
	var para_cam := Vector3(sin(yaw), 0, cos(yaw))
	pivo_alvo = Vector3(meio.x, 0, meio.y) + para_cam * 7.0
	dist_alvo = 92.0
	_preve()
	banner.visible = false
	balao.visible = false


func _estado_lote(l: Dictionary) -> String:
	match l.uso:
		"mata": return "Mata fechada" if l.id != "margem" else "Mata ciliar, na beira do rio"
		"pasto": return "Pasto, terreno plano" if l.rende.size() > 0 else "Pasto na beira do rio, sem mata ciliar"
		"nu": return "Terra sem mata"
		"lavoura": return "Lavoura de milho"
		"mata_nova":
			var idade := ano - int(l.plantio)
			return ["Mata plantada este ano", "Mata nova, com 1 ano", "Mata crescida"][clampi(idade, 0, 2)]
	return ""


func _monta_ficha() -> void:
	var l: Dictionary = lotes[sel]
	ficha_titulo.text = l.nome
	ficha_estado.text = _estado_lote(l)
	for c in ficha_opcoes.get_children():
		c.queue_free()
	var ops := _opcoes(l)
	for op in ops:
		ficha_opcoes.add_child(_botao_opcao(op, _texto_opcao(l, op), op == opcao))
	if ops.is_empty():
		var t := _txt("A mata está crescendo. Não há o que fazer aqui agora." if l.uso == "mata_nova" else "Aqui não dá para plantar.", 18, COR_CREME)
		t.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		ficha_opcoes.add_child(t)
	btn_fazer.visible = not ops.is_empty()
	ficha_dica.visible = not ops.is_empty()
	if opcao == "lavoura":
		ficha_dica.text = "O caminho marrom mostra para onde a chuva vai levar a terra. Na régua, a faixa laranja é a terra que vai para o fundo do rio."
	else:
		ficha_dica.text = "Depois da mata, o caminho marrom fica mais fino: ela segura a terra. A mata leva 2 anos para crescer."
	btn_fazer.disabled = dias <= 0
	var lb: Label = btn_fazer.get_child(0).get_child(1)
	lb.text = "Fazer · 1 dia de trabalho" if dias > 0 else "Sem dias de trabalho este ano"


func _escolhe_opcao(op: String) -> void:
	opcao = op
	_monta_ficha()
	_preve()


func _fecha_ficha() -> void:
	sel = -1
	opcao = ""
	if ficha:
		ficha.visible = false
		banner.visible = lbl_frase.text != ""
		balao.visible = balao_lbl.text != "" and fase == Fase.PLANEJAR
	btn_fim_ano.visible = fase == Fase.PLANEJAR
	mat_terreno.set_shader_parameter("previa", Vector4(0, 0, 1, 0))
	if fase == Fase.PLANEJAR and not passeio:
		dist_alvo = dist_padrao
	_preve()


func _confirma() -> void:
	if sel < 0 or opcao == "" or dias <= 0:
		return
	var k := sel
	var op := opcao
	var l: Dictionary = lotes[k]
	_fecha_ficha()
	_faz(k, op)
	_preve()
	_atualiza_hud()
	if op == "lavoura":
		_frase("Milho plantado. Ele vai dar cestos no fim do ano." if l.id == "pasto" else "A mata foi derrubada e o milho foi plantado. Agora o chão está sem proteção.")
	else:
		_frase("Mudas plantadas. Elas vão segurar mais terra a cada ano.")
	if coach < 2:
		coach += 1
	if dias <= 0:
		coach = maxi(coach, 2)
		get_tree().create_timer(2.5).timeout.connect(func():
			if fase == Fase.PLANEJAR and dias <= 0:
				_frase("Os dias de trabalho acabaram. Aperte Fim do ano para colher."))


# ---------- régua do fundo do rio, presa ao rio perto da vila ----------
const REGUA_ALT := 130.0
func _regua() -> void:
	regua = PanelContainer.new()
	regua.add_theme_stylebox_override("panel", _caixa(Color(0.08, 0.08, 0.1, 0.85), 14, Color(1, 1, 1, 0.12), 10))
	regua.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var vb := VBoxContainer.new()
	vb.add_theme_constant_override("separation", 4)
	vb.mouse_filter = Control.MOUSE_FILTER_IGNORE
	regua.add_child(vb)
	var t := _txt("Fundo do rio
na vila", 15, COR_CREME, f_ui)
	t.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	vb.add_child(t)
	var caixa := Control.new()
	caixa.custom_minimum_size = Vector2(96, REGUA_ALT)
	caixa.mouse_filter = Control.MOUSE_FILTER_IGNORE
	vb.add_child(caixa)
	var agua := ColorRect.new()
	agua.color = Color("3d8cc9")
	agua.position = Vector2(28, 0)
	agua.size = Vector2(40, REGUA_ALT)
	caixa.add_child(agua)
	regua_fantasma = ColorRect.new()
	regua_fantasma.color = Color("f0a040")
	caixa.add_child(regua_fantasma)
	regua_areia = ColorRect.new()
	regua_areia.color = Color("9a6a37")
	caixa.add_child(regua_areia)
	regua_linha = ColorRect.new()
	regua_linha.color = Color("ff4a3a")
	caixa.add_child(regua_linha)
	regua_lbl = _txt("transborda", 13, Color("ff8a7a"), f_ui)
	caixa.add_child(regua_lbl)
	var leg := _txt("terra no fundo", 13, Color("c99a68"), f_ui)
	leg.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	vb.add_child(leg)
	var leg2 := _txt("próxima chuva", 13, Color("f0a040"), f_ui)
	leg2.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	vb.add_child(leg2)
	regua.set_anchors_preset(Control.PRESET_TOP_RIGHT)
	regua.grow_horizontal = Control.GROW_DIRECTION_BEGIN
	regua.offset_right = -16
	regua.offset_top = 84
	hud.add_child(regua)


func _atualiza_regua() -> void:
	if regua_areia == null:
		return
	var intens: float = CHUVAS[clampi(ano - 1, 0, ANOS - 1)]
	var limite := 1.0 / intens          # acima disto, a próxima chuva transborda
	var esc := REGUA_ALT / 1.25           # 1,25 de fundo enche a régua
	var a := clampf(assoreamento, 0.0, 1.25)
	var futuro := carga_previa if carga_previa >= 0.0 else carga_prevista
	var f := clampf(assoreamento + futuro, 0.0, 1.25)
	regua_areia.position = Vector2(28, REGUA_ALT - a * esc)
	regua_areia.size = Vector2(40, a * esc)
	regua_fantasma.position = Vector2(28, REGUA_ALT - f * esc)
	regua_fantasma.size = Vector2(40, maxf(0.0, (f - a) * esc))
	var y := REGUA_ALT - minf(limite, 1.25) * esc
	regua_linha.position = Vector2(22, y - 1.5)
	regua_linha.size = Vector2(52, 3)
	regua_lbl.position = Vector2(0, y - 19)
	regua_lbl.size = Vector2(96, 16)
	regua_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER


# ---------- balão da moradora, placas e setas do rio ----------
func _balao() -> void:
	balao = PanelContainer.new()
	balao.add_theme_stylebox_override("panel", _caixa(COR_CREME, 16, Color(0, 0, 0, 0), 12))
	balao.mouse_filter = Control.MOUSE_FILTER_IGNORE
	balao_lbl = _txt("", 17, COR_TINTA, f_ui)
	balao_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	balao_lbl.custom_minimum_size = Vector2(190, 0)
	balao.add_child(balao_lbl)
	balao.visible = false
	hud.get_node("Mundo").add_child(balao)


func _fala(txt: String) -> void:
	balao_lbl.text = txt
	balao.visible = txt != ""
	balao.pivot_offset = Vector2(balao.size.x / 2.0, balao.size.y)
	balao.scale = Vector2.ONE * 0.6
	create_tween().tween_property(balao, "scale", Vector2.ONE, 0.35).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)


func _placa(icone: String, txt: String, p: Vector3, cor_ic: Color) -> void:
	var pc := PanelContainer.new()
	pc.add_theme_stylebox_override("panel", _caixa(Color(0.08, 0.08, 0.1, 0.8), 12, Color(1, 1, 1, 0.12), 10))
	pc.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var h := HBoxContainer.new()
	h.add_theme_constant_override("separation", 6)
	h.add_child(_icone(icone, 18, cor_ic))
	h.add_child(_txt(txt, 15, COR_CREME, f_ui))
	pc.add_child(h)
	hud.get_node("Mundo").add_child(pc)
	placas.append([pc, p])


func _placas() -> void:
	_placa("rio", "Nascente · rio acima", Vector3(-44, 1.0, 24.5), Color("9fd0f5"))
	_placa("casa", "Vila · rio abaixo", Vector3(40, 6.0, 20.0), COR_CREME)
	# setas na água, no sentido da correnteza (de oeste para leste)
	for x in [-36.0, -20.0, -2.0, 14.0]:
		var a := _ponto_rio(x)
		var b := _ponto_rio(x + 4.0)
		var l := _icone("seta", 34, Color(1, 1, 1, 0.95))
		l.add_theme_color_override("font_outline_color", Color(0.05, 0.15, 0.3, 0.8))
		l.add_theme_constant_override("outline_size", 8)
		l.pivot_offset = Vector2(17, 21)
		hud.get_node("Mundo").add_child(l)
		setas_rio.append([l, Vector3(a.x, NIVEL + 0.3, a.y), Vector3(b.x, NIVEL + 0.3, b.y)])


func _ponto_rio(x: float) -> Vector2:
	for i in RIO.size() - 1:
		var a: Vector2 = RIO[i]
		var b: Vector2 = RIO[i + 1]
		if x >= a.x and x <= b.x:
			return a.lerp(b, (x - a.x) / (b.x - a.x))
	return RIO[0]


## Etiquetas dos lugares onde se pode trabalhar: ícone e nome. Tocar abre a ficha.
func _etiquetas_lotes() -> void:
	for k in lotes.size():
		var l: Dictionary = lotes[k]
		var b := PanelContainer.new()
		b.add_theme_stylebox_override("panel", _caixa(Color(0.08, 0.08, 0.1, 0.84), 14, Color(1, 1, 1, 0.18), 10))
		b.mouse_filter = Control.MOUSE_FILTER_STOP
		b.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
		var h := HBoxContainer.new()
		h.add_theme_constant_override("separation", 6)
		h.mouse_filter = Control.MOUSE_FILTER_IGNORE
		h.add_child(_icone("mata", 20, COR_VERDE))
		h.add_child(_txt(l.nome, 15, COR_CREME, f_ui))
		b.add_child(h)
		b.gui_input.connect(func(ev: InputEvent):
			if (ev is InputEventMouseButton and ev.button_index == MOUSE_BUTTON_LEFT and not ev.pressed) or (ev is InputEventScreenTouch and not ev.pressed):
				_abre_ficha(k))
		hud.get_node("Mundo").add_child(b)
		l.tag = b


func _icone_lote(l: Dictionary) -> Array:
	match l.uso:
		"mata": return ["mata", COR_VERDE]
		"pasto": return ["muda", Color("d8d27a")]
		"nu": return ["encosta", COR_BARRO]
		"lavoura": return ["milho", COR_OURO]
		"mata_nova": return ["arvore", COR_VERDE]
	return ["mata", COR_VERDE]


func _voa_cestos(c: Vector2, n: int) -> void:
	var sp := camera.unproject_position(Vector3(c.x, altura(c.x, c.y) + 2.0, c.y)) / get_tree().root.content_scale_factor
	var destino := Vector2(40, 40)
	for k in n:
		var ic := _icone("cesto", 34, COR_OURO)
		ic.position = sp + Vector2(randf_range(-20, 20), randf_range(-10, 10))
		hud.add_child(ic)
		var tw := create_tween()
		tw.tween_interval(0.25 * k)
		tw.tween_property(ic, "position", ic.position + Vector2(0, -40), 0.3).set_ease(Tween.EASE_OUT)
		tw.tween_property(ic, "position", destino, 0.6).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN)
		tw.tween_callback(ic.queue_free)


func _frase(txt: String) -> void:
	lbl_frase.text = txt
	banner.visible = txt != "" and not (ficha and ficha.visible)
	banner.pivot_offset = banner.size / 2.0
	banner.scale = Vector2.ONE * 0.94
	create_tween().tween_property(banner, "scale", Vector2.ONE, 0.25).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)


func _atualiza_hud() -> void:
	lbl_cestos.text = "%d / %d" % [cestos, META]
	for k in DIAS:
		var ic: Label = dias_ic[k]
		ic.modulate.a = 1.0 if k < dias else 0.22
	var v: float = CHUVAS[clampi(ano - 1, 0, ANOS - 1)]
	ic_ano.text = IC["garoa"] if v < 0.95 else (IC["chuva"] if v < 1.2 else IC["chuva_forte"])
	lbl_ano.text = "Ano %d de %d  ·  chuva %s" % [ano, ANOS, "fraca" if v < 0.95 else ("média" if v < 1.2 else "forte")]
	btn_fim_ano.visible = fase == Fase.PLANEJAR and sel < 0
	for l in lotes:
		var b: Control = l.tag
		if b == null:
			continue
		var d: Array = _icone_lote(l)
		var ic: Label = b.get_child(0).get_child(0)
		ic.text = IC[d[0]]
		ic.add_theme_color_override("font_color", d[1])
	_atualiza_regua()


func _escolhe_lugar(pos: Vector2) -> void:
	var hit: Variant = _acha_chao(camera.project_ray_origin(pos), camera.project_ray_normal(pos))
	if hit == null:
		return
	var p := Vector2(hit.x, hit.z)
	for k in lotes.size():
		if p.distance_to(lotes[k].c) <= lotes[k].r + 1.0:
			_abre_ficha(k)
			return


func _toque(pos: Vector2) -> void:
	if fase != Fase.PLANEJAR or tela != "jogo":
		return
	_escolhe_lugar(pos)


# ---------- letreiro e telas ----------
func _monta_letreiro() -> Control:
	var vb := VBoxContainer.new()
	vb.add_theme_constant_override("separation", -52)
	vb.alignment = BoxContainer.ALIGNMENT_CENTER
	vb.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var l1 := _linha_letreiro("VALE", 140, Color("fffaf0"), Color("f2d98a"))
	var l2 := _linha_letreiro("EM OBRAS", 112, Color("ffe066"), Color("f08a24"))
	l1.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	l2.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	vb.add_child(l1)
	vb.add_child(l2)
	return vb


func _telas() -> void:
	largura_ini = get_viewport().get_visible_rect().size.x
	estreita_ini = largura_ini < 700.0
	var cl := CanvasLayer.new()
	cl.layer = 10
	add_child(cl)
	var vb := _tela_base("inicio", false, 0.55)
	var sub := _txt("GEOGRAFIA · 6º ANO", 18, Color("e8dcc0"), f_espacada)
	sub.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	sub.add_theme_color_override("font_shadow_color", Color(0, 0, 0, 0.6))
	sub.add_theme_constant_override("shadow_offset_y", 2)
	vb.add_child(sub)
	letreiro = _monta_letreiro()
	vb.add_child(letreiro)
	var frase := _txt("Trabalhe a terra para alimentar a vila, sem deixar o rio encher de terra.", 23, COR_CREME)
	frase.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	frase.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	frase.custom_minimum_size = Vector2(minf(620.0, largura_ini - 48.0), 0)
	frase.add_theme_color_override("font_shadow_color", Color(0, 0, 0, 0.7))
	frase.add_theme_constant_override("shadow_offset_y", 2)
	vb.add_child(frase)
	var bj := _botao_ic("jogar", "Jogar", func(): _mostra_tela("missoes"), COR_AMARELO, COR_TINTA, 30)
	bj.custom_minimum_size = Vector2(280, 78)
	vb.add_child(_centro(bj))
	var bc := _botao_ic("ajuda", "Como jogar", func(): _mostra_tela("como"), Color(0.08, 0.08, 0.1, 0.7), COR_CREME, 20)
	bc.custom_minimum_size = Vector2(220, 56)
	vb.add_child(_centro(bc))
	# como jogar
	vb = _tela_base("como")
	vb.add_child(_titulo_tela("Como jogar"))
	for par in [["cesto", COR_OURO, "A vila precisa de 12 cestos de milho em 3 anos."],
			["dia", COR_AMARELO, "Cada ano você tem 2 dias de trabalho."],
			["milho", COR_OURO, "Toque num lugar e plante milho, ou plante mata."],
			["encosta", COR_BARRO, "O caminho marrom mostra por onde a chuva vai levar a terra."],
			["fundo", Color("d9a46a"), "A terra enche o fundo do rio. Rio raso transborda na vila."]]:
		var h := HBoxContainer.new()
		h.add_theme_constant_override("separation", 14)
		var ic := _icone(par[0], 30, par[1])
		ic.custom_minimum_size = Vector2(36, 0)
		h.add_child(ic)
		var lt := _txt(par[2], 19 if estreita_ini else 21, COR_CREME)
		if estreita_ini:
			lt.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
			lt.custom_minimum_size = Vector2(largura_ini - 130.0, 0)
		h.add_child(lt)
		vb.add_child(h)
	vb.add_child(_centro(_botao_ic("voltar", "Voltar", func(): _mostra_tela("inicio"), COR_AMARELO, COR_TINTA, 20)))
	# missões
	vb = _tela_base("missoes")
	vb.add_child(_titulo_tela("Missões"))
	var cfg := ConfigFile.new()
	cfg.load(ARQ_PROGRESSO)
	var est1 := int(cfg.get_value("missao1", "estrelas", 0))
	var linha_m := HBoxContainer.new()
	linha_m.add_theme_constant_override("separation", 8 if estreita_ini else 14)
	linha_m.alignment = BoxContainer.ALIGNMENT_CENTER
	vb.add_child(linha_m)
	linha_m.add_child(_cartao(1, "A nova lavoura", est1, true, ""))
	linha_m.add_child(_cartao(2, "A estrada", 0, false, "Chega na próxima versão"))
	linha_m.add_child(_cartao(3, "A vila cresce", 0, false, "Chega na próxima versão"))
	vb.add_child(_centro(_botao_ic("voltar", "Voltar", func(): _mostra_tela("inicio"), COR_AMARELO, COR_TINTA, 20)))
	# pausa
	vb = _tela_base("pausa")
	vb.add_child(_titulo_tela("Pausa"))
	for par in [["jogar", "Continuar", func(): _mostra_tela("jogo")], ["de_novo", "Recomeçar a missão", _recomeca], ["voltar", "Missões", _vai_missoes]]:
		var b := _botao_ic(par[0], par[1], par[2], COR_AMARELO, COR_TINTA, 21)
		b.custom_minimum_size = Vector2(300, 60)
		vb.add_child(_centro(b))
	# fim
	vb = _tela_base("fim")
	fim_titulo = _titulo_tela("")
	fim_titulo.add_theme_font_size_override("font_size", 56)
	vb.add_child(fim_titulo)
	var estrelas := HBoxContainer.new()
	estrelas.add_theme_constant_override("separation", 8 if estreita_ini else 26)
	estrelas.alignment = BoxContainer.ALIGNMENT_CENTER
	vb.add_child(estrelas)
	for txt in ["12 cestos", "Vila seca", "Rio fundo"]:
		var col := VBoxContainer.new()
		col.alignment = BoxContainer.ALIGNMENT_CENTER
		var ic := _icone("estrela", 64, COR_APAGADO)
		ic.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		ic.pivot_offset = Vector2(32, 40)
		col.add_child(ic)
		var l := _txt(txt, 17, COR_CREME, f_ui)
		l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		col.add_child(l)
		estrelas.add_child(col)
		fim_icones.append(ic)
	fim_frase = _txt("", 20, Color("e8dcc0"))
	fim_frase.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	fim_frase.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	fim_frase.custom_minimum_size = Vector2(minf(560.0, largura_ini - 90.0), 0)
	vb.add_child(fim_frase)
	var hb := HBoxContainer.new()
	hb.add_theme_constant_override("separation", 12)
	hb.alignment = BoxContainer.ALIGNMENT_CENTER
	hb.add_child(_botao_ic("de_novo", "Jogar de novo", _recomeca, COR_AMARELO, COR_TINTA, 20))
	hb.add_child(_botao_ic("voltar", "Missões", _vai_missoes, Color(0.93, 0.93, 0.95, 0.95), COR_TINTA, 20))
	vb.add_child(hb)
	for t in telas.values():
		cl.add_child(t)
		t.visible = false


func _cartao(n: int, nome: String, estrelas: int, aberta: bool, falta: String) -> Button:
	var b := Button.new()
	b.focus_mode = Control.FOCUS_NONE
	b.custom_minimum_size = Vector2(108, 200) if estreita_ini else Vector2(190, 230)
	var fundo := Color(0.16, 0.15, 0.2, 0.95) if aberta else Color(0.12, 0.12, 0.14, 0.8)
	var borda_c := COR_AMARELO if aberta else Color(1, 1, 1, 0.08)
	for k in ["normal", "hover", "pressed", "disabled"]:
		var s := _caixa(fundo.lightened(0.06) if k == "hover" and aberta else fundo, 20, borda_c, 12)
		s.set_border_width_all(3 if aberta else 1)
		b.add_theme_stylebox_override(k, s)
	b.add_theme_stylebox_override("focus", StyleBoxEmpty.new())
	var vb := VBoxContainer.new()
	vb.set_anchors_preset(Control.PRESET_FULL_RECT)
	vb.alignment = BoxContainer.ALIGNMENT_CENTER
	vb.add_theme_constant_override("separation", 4)
	vb.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var num := _txt(str(n), 56 if estreita_ini else 72, COR_AMARELO if aberta else COR_APAGADO, f_titulo)
	num.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	vb.add_child(num)
	var nl := _txt(nome, 18 if estreita_ini else 21, COR_CREME if aberta else Color("9a96a0"), f_ui)
	nl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	nl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	nl.custom_minimum_size = Vector2(92 if estreita_ini else 160, 0)
	nl.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	vb.add_child(nl)
	if aberta:
		var he := HBoxContainer.new()
		he.alignment = BoxContainer.ALIGNMENT_CENTER
		he.add_theme_constant_override("separation", 4)
		for k in 3:
			he.add_child(_icone("estrela", 26, COR_OURO if k < estrelas else Color(1, 1, 1, 0.18)))
		vb.add_child(he)
	else:
		var cad := _icone("cadeado", 26, Color("9a96a0"))
		cad.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		vb.add_child(cad)
		var fl := _txt(falta, 13 if estreita_ini else 15, Color("9a96a0"))
		fl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		fl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		fl.custom_minimum_size = Vector2(88 if estreita_ini else 150, 0)
		fl.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
		vb.add_child(fl)
	b.add_child(vb)
	b.pressed.connect(_abre_missao.bind(aberta))
	return b


func _mostra_tela(n: String) -> void:
	tela = n
	for k in telas:
		telas[k].visible = k == n
	hud.visible = n == "jogo"
	if n == "inicio" and letreiro:
		letreiro.pivot_offset = letreiro.size / 2.0
		letreiro.scale = Vector2.ONE * 0.8 * esc_letreiro
		letreiro.modulate.a = 0.0
		var tw := create_tween()
		tw.tween_property(letreiro, "scale", Vector2.ONE * esc_letreiro, 0.6).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
		tw.parallel().tween_property(letreiro, "modulate:a", 1.0, 0.35)
	if n == "fim":
		for k in 3:
			var ic: Label = fim_icones[k]
			ic.add_theme_color_override("font_color", COR_OURO if fim_marcas[k] else COR_APAGADO)
			ic.scale = Vector2.ONE * (0.2 if fim_marcas[k] else 1.0)
			if fim_marcas[k]:
				var tw := create_tween()
				tw.tween_interval(0.35 + 0.3 * k)
				tw.tween_property(ic, "scale", Vector2.ONE, 0.45).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	if n == "jogo" and ano == 1 and coach == 0:
		yaw_alvo = deg_to_rad(-35.0)
		yaw = yaw_alvo
		_pedido()
		_frase("A vila precisa de 12 cestos de milho em 3 anos. Toque num lugar com nome para trabalhar a terra: comece pelo Pasto ou pela Encosta da serra.")


func _abre_missao(disponivel: bool) -> void:
	if not disponivel:
		return
	if ano > 1 or dias < DIAS or fase == Fase.FIM:
		_recomeca()
	else:
		_mostra_tela("jogo")


func _recomeca() -> void:
	ir_direto = true
	get_tree().reload_current_scene()


func _vai_missoes() -> void:
	ir_direto = false
	args["tela"] = "missoes"
	get_tree().reload_current_scene()


## Tela estreita: ficha ocupa a largura; cartões e botões menores.
func _arranja(tam: Vector2) -> void:
	if ficha == null:
		return
	var em_pe := tam.x < 700.0
	ficha.custom_minimum_size = Vector2(minf(560.0, tam.x - 32.0), 0)
	# a faixa fica embaixo, ao centro; se não couber ao lado do botão Fim do ano, sobe para cima dele
	var cabe := tam.x - 2.0 * 260.0 >= 420.0
	lbl_frase.custom_minimum_size = Vector2(minf(520.0, tam.x - 2.0 * 260.0) if cabe else tam.x - 72.0, 0)
	banner.offset_bottom = -16 if cabe else -(16 + (70 if em_pe else 80) + 12)
	btn_fim_ano.custom_minimum_size = Vector2(170, 70) if em_pe else Vector2(220, 80)
	esc_letreiro = minf(1.0, (tam.x - 40.0) / 560.0)
	# celular em pé: régua menor e câmera mais longe, para caber o vale
	regua.pivot_offset = Vector2(regua.size.x, 0)
	regua.scale = Vector2.ONE * (0.7 if em_pe else 1.0)
	camera.keep_aspect = Camera3D.KEEP_WIDTH if em_pe else Camera3D.KEEP_HEIGHT
	camera.fov = 48.0 if em_pe else 30.0
	em_pe_atual = em_pe
	elev = 64.0 if em_pe else ELEV
	var novo := 112.0 if em_pe else 118.0
	if absf(novo - dist_padrao) > 0.1 and not args.has("dist"):
		if absf(dist_alvo - dist_padrao) < 0.1:
			dist_alvo = novo
			dist = novo
		dist_padrao = novo


func _prende(c: Control, p: Vector3, desloc: Vector2) -> bool:
	if camera.is_position_behind(p):
		c.visible = false
		return false
	var sp := camera.unproject_position(p) / get_tree().root.content_scale_factor
	c.position = sp + desloc
	return true


# ---------- laço ----------
func _process(dt: float) -> void:
	dt = minf(dt, 0.25)
	tempo += dt
	RenderingServer.global_shader_parameter_set("agora", tempo)
	var mv := Vector2.ZERO
	if not passeio:
		if Input.is_key_pressed(KEY_W) or Input.is_key_pressed(KEY_UP): mv.y += 1
		if Input.is_key_pressed(KEY_S) or Input.is_key_pressed(KEY_DOWN): mv.y -= 1
		if Input.is_key_pressed(KEY_A) or Input.is_key_pressed(KEY_LEFT): mv.x += 1
		if Input.is_key_pressed(KEY_D) or Input.is_key_pressed(KEY_RIGHT): mv.x -= 1
	if mv != Vector2.ZERO:
		_arrasta(mv * 600.0 * dt)
	yaw = lerp_angle(yaw, yaw_alvo, 1.0 - exp(-6.0 * dt))
	dist = lerpf(dist, dist_alvo, 1.0 - exp(-4.0 * dt))
	pivo = pivo.lerp(pivo_alvo, 1.0 - exp(-(4.0 if passeio else 12.0) * dt))
	tremor = maxf(0.0, tremor - dt)
	_posiciona_camera()
	var chovendo := fase == Fase.CHOVENDO
	sol.light_energy = lerpf(sol.light_energy, 1.0 if chovendo else 1.7, 1.0 - exp(-3.0 * dt))
	env.ambient_light_energy = lerpf(env.ambient_light_energy, 0.75 if chovendo else 0.9, 1.0 - exp(-3.0 * dt))
	chuva_v = move_toward(chuva_v, 1.0 if chovendo else 0.0, dt * (1.5 if chovendo else 0.3))
	molhado = move_toward(molhado, 1.0 if chovendo else 0.0, dt * (1.2 if chovendo else 0.15))
	mat_terreno.set_shader_parameter("chuva", chuva_v)
	mat_terreno.set_shader_parameter("molhado", molhado)
	mat_trilha.set_shader_parameter("chuva", chuva_v)
	if tela == "inicio" or tela == "como" or tela == "missoes":
		yaw_alvo += dt * 0.07
	# a onda de terra desce o rio, trecho a trecho
	if frente_rio < TRECHOS + 2.0:
		frente_rio += dt * 3.0
		for t in TRECHOS:
			if t < frente_rio:
				turb_vis[t] = move_toward(turb_vis[t], turb[t], dt * 1.2)
		for t in TRECHOS:
			img_turb.set_pixel(t, 0, Color(turb_vis[t], 0, 0))
		tex_turb.update(img_turb)
	if ladrilhos_sujos.size() > 0:
		_confere_plantas()
	# etiquetas presas ao mundo
	if tela == "jogo":
		var em_jogo := fase == Fase.PLANEJAR
		for k in lotes.size():
			var l: Dictionary = lotes[k]
			var b: Control = l.tag
			var vis := em_jogo and (sel < 0 or sel == k)
			b.visible = vis
			if vis and _prende(b, Vector3(l.c.x, altura(l.c.x, l.c.y) + 2.5, l.c.y), Vector2(-b.size.x / 2.0, -b.size.y)):
				var alvo_pulso: bool = coach == 0 and (l.id == "pasto" or l.id == "serra")
				b.scale = Vector2.ONE * (1.0 + (0.08 * sin(tempo * 6.0) if alvo_pulso else 0.0))
				b.pivot_offset = b.size / 2.0
		for pl in placas:
			var c: Control = pl[0]
			c.visible = true
			_prende(c, pl[1], Vector2(-c.size.x / 2.0, -c.size.y - 6.0))
		for sr in setas_rio:
			var lb: Label = sr[0]
			var a := camera.unproject_position(sr[1])
			var bb := camera.unproject_position(sr[2])
			lb.rotation = (bb - a).angle()
			var f := fmod(tempo * 0.6 + float(setas_rio.find(sr)) * 0.25, 1.0)
			lb.visible = not camera.is_position_behind(sr[1])
			lb.position = (a.lerp(bb, f)) / get_tree().root.content_scale_factor - Vector2(17, 21)
			lb.modulate.a = sin(f * PI)
		var vw := get_viewport().get_visible_rect().size
		if em_pe_atual:
			balao.visible = false
		if balao.visible:
			_prende(balao, moradora.position + Vector3(0, 3.6, 0), Vector2(-balao.size.x / 2.0, -balao.size.y - 4.0))
			balao.position = balao.position.clamp(Vector2(8, 8), vw - balao.size - Vector2(8, 8))
	# o botão da vez pisca
	var pisca := 0.75 + 0.25 * sin(tempo * 6.0)
	var p_fim := pisca if (coach >= 2 and dias <= 0 and fase == Fase.PLANEJAR) else 1.0
	btn_fim_ano.modulate = Color(p_fim, p_fim, p_fim, 1.0)
	if lbl_fps:
		lbl_fps.text = "%d FPS%s" % [Engine.get_frames_per_second(), " · leve" if LEVE else ""]
	if args.has("foto") and tempo > float(args.get("esperar", "5")):
		if DisplayServer.get_name() == "headless":
			get_tree().quit()
			return
		get_viewport().get_texture().get_image().save_png(args["foto"])
		args.erase("foto")
		get_tree().quit()



# ---------- aproveitado do Restaurar o vale: relevo, grade, cena, câmera e peças da interface ----------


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


func _dist_rio_curvo(x: float, z: float) -> float:
	return dist_rio(x + 3.0 * sin(z / 9.0) + 1.5 * sin(z / 3.7), z + 2.5 * cos(x / 11.0) + 1.2 * sin(x / 4.3))


func altura(x: float, z: float) -> float:
	var h := 1.1 * sin(x / 17.0) * cos(z / 13.0) + 0.5 * sin((x + z) / 7.0) + 0.9
	h += 11.0 * exp(-(pow(x + 34.0, 2) + pow(z + 28.0, 2)) / 520.0)   # encosta da serra a noroeste
	h += 6.0 * exp(-(pow(x - 28.0, 2) + pow(z + 36.0, 2)) / 320.0)    # colina a nordeste
	h += 7.0 * sstep(48.0, 78.0, absf(z)) + 6.0 * sstep(52.0, 78.0, absf(x))
	h = lerpf(h, -2.6, 1.0 - sstep(2.5, 9.0, _dist_rio_curvo(x, z)))
	return h


func _px(x: float) -> int:
	return clampi(int((x / AREA + 0.5) * RES), 0, RES - 1)


func vida_em(x: float, z: float) -> float:
	return vida[_px(z) * RES + _px(x)] / 255.0


func _cel_x(i: int) -> float:
	return ((i % G) + 0.5) / G * AREA - AREA / 2.0


func _cel_z(i: int) -> float:
	return ((i / G) + 0.5) / G * AREA - AREA / 2.0


func _grade() -> void:
	var n := G * G
	gh.resize(n)
	grecv.resize(n)
	grio.resize(n)
	gtrecho.resize(n)
	gq.resize(n)
	gsed.resize(n)
	for i in n:
		var x := _cel_x(i)
		var z := _cel_z(i)
		gh[i] = altura(x, z)
		grio[i] = 1 if (_dist_rio_curvo(x, z) < 4.0 or gh[i] < NIVEL + 0.2) else 0
		gtrecho[i] = clampi(int((x + AREA / 2.0) / AREA * TRECHOS), 0, TRECHOS - 1)
	# para onde cada célula escorre: o vizinho mais baixo (8 direções)
	for i in n:
		var cx := i % G
		var cz := i / G
		var melhor := -1
		var queda := 0.0
		for dz in [-1, 0, 1]:
			for dx in [-1, 0, 1]:
				if dx == 0 and dz == 0:
					continue
				var nx: int = cx + dx
				var nz: int = cz + dz
				if nx < 0 or nz < 0 or nx >= G or nz >= G:
					continue
				var j := nz * G + nx
				var d := (gh[i] - gh[j]) / (1.414 if dx != 0 and dz != 0 else 1.0)
				if d > queda:
					queda = d
					melhor = j
		grecv[i] = -1 if grio[i] == 1 else melhor
	var idx: Array = range(n)
	idx.sort_custom(func(a, b): return gh[a] > gh[b])
	gordem = PackedInt32Array(idx)


func _cobertura_cel(i: int) -> float:
	# média de 4 amostras do mapa de vida dentro da célula
	var x := _cel_x(i)
	var z := _cel_z(i)
	var c := AREA / G * 0.25
	return (vida_em(x - c, z - c) + vida_em(x + c, z - c) + vida_em(x - c, z + c) + vida_em(x + c, z + c)) * 0.25


func _luz_e_ceu() -> void:
	sol = DirectionalLight3D.new()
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
	env = Environment.new()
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
	mat_agua.set_shader_parameter("turbidez", tex_turb)
	mat_agua.set_shader_parameter("area", AREA)
	mat_agua.set_shader_parameter("alt_min", ALT_MIN)
	mat_agua.set_shader_parameter("alt_max", ALT_MAX)
	mat_agua.set_shader_parameter("nivel", NIVEL)
	mi.material_override = mat_agua
	add_child(mi)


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
	var arq := "res://assets/quaternius/%s.gltf" % nome.substr(2)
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
			if nm.contains("leaves_twistedtree"):
				tex = load("res://assets/quaternius/Leaves_NormalTree_C.png")
		var duro := nm.contains("wood") or nm.contains("bark") or nm.contains("trunk") or nm.contains("stone") or nm.contains("rock")
		var sm := ShaderMaterial.new()
		sm.shader = SH_FOLHA
		sm.set_shader_parameter("cor", cor)
		sm.set_shader_parameter("flexivel", 0.12 if duro else 1.0)
		sm.set_shader_parameter("usa_tex", tex != null)
		if tex:
			sm.set_shader_parameter("tex", tex)
		sm.set_shader_parameter("recorte", 0.5 if recorte else 0.0)
		m.surface_set_material(i, sm)
	cena.free()
	cache_malhas[nome] = m
	return m


func _ladrilho(idx: int) -> int:
	return (idx / RES / LAD) * (RES / LAD) + (idx % RES) / LAD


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
			var idx := _px(z) * RES + _px(x)
			if longe_rio > 3.0 and ruido[idx] < -0.15:
				continue
			var esc := rng.randf_range(alt.x, alt.y) / maxf(aabb.size.y, 0.7 * maxf(aabb.size.x, aabb.size.z))
			lista.append({"pos": Vector3(x, h - aabb.position.y * esc - 0.05, z), "rot": rng.randf() * TAU, "esc": esc,
				"idx": idx, "lim": int(rng.randf_range(lim.x, lim.y) * 255.0), "atraso": rng.randf() * (1.6 if longe_rio > 3.0 else 0.6)})
		var n := lista.size()
		var mm := MultiMesh.new()
		mm.transform_format = MultiMesh.TRANSFORM_3D
		mm.use_colors = true
		mm.use_custom_data = true
		mm.mesh = m
		mm.instance_count = n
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
			mm.set_instance_custom_data(i, Color(-100.0, 1.0 if vis else 0.0, 1.0, 0.0))
			var lad: int = _ladrilho(it.idx)
			if not g.ladrilhos.has(lad):
				g.ladrilhos[lad] = PackedInt32Array()
			g.ladrilhos[lad].append(i)
		var mmi := MultiMeshInstance3D.new()
		mmi.multimesh = mm
		mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if sombra else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		add_child(mmi)
		grupos.append(g)


func _confere_plantas() -> void:
	var todos := ladrilhos_sujos.has(-1)
	for g in grupos:
		var mm: MultiMesh = g.mm
		var inv: bool = g.inv
		var idx: PackedInt32Array = g.idx
		var lim: PackedByteArray = g.lim
		var al: PackedByteArray = g.alvo
		var lads: Array = g.ladrilhos.keys() if todos else ladrilhos_sujos.keys()
		for lad in lads:
			if not g.ladrilhos.has(lad):
				continue
			for i in g.ladrilhos[lad]:
				var v := vida[idx[i]]
				var a := 1 if ((v < lim[i]) if inv else (v > lim[i])) else 0
				if a != al[i]:
					al[i] = a
					mm.set_instance_custom_data(i, Color(tempo, float(a), g.vel, g.atraso[i] if a == 1 else 0.0))
		g.alvo = al
	ladrilhos_sujos.clear()


func _material_particula(cor: Color) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	m.billboard_mode = BaseMaterial3D.BILLBOARD_PARTICLES
	m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	m.vertex_color_use_as_albedo = true
	m.albedo_color = cor
	return m


func _chuva() -> void:
	chuva_pt = CPUParticles3D.new()
	chuva_pt.emitting = false
	chuva_pt.amount = 900 if not LEVE else 400
	chuva_pt.lifetime = 0.9
	chuva_pt.emission_shape = CPUParticles3D.EMISSION_SHAPE_BOX
	chuva_pt.emission_box_extents = Vector3(JOGO + 10, 1, JOGO + 10)
	chuva_pt.position = Vector3(0, 40, 0)
	chuva_pt.direction = Vector3(0.15, -1, 0)
	chuva_pt.spread = 3
	chuva_pt.gravity = Vector3(0, -30, 0)
	chuva_pt.initial_velocity_min = 30
	chuva_pt.initial_velocity_max = 38
	var q := QuadMesh.new()
	q.size = Vector2(0.08, 1.6)
	var m := _material_particula(Color(0.8, 0.86, 0.95, 0.45))
	m.billboard_mode = BaseMaterial3D.BILLBOARD_FIXED_Y
	q.material = m
	chuva_pt.mesh = q
	add_child(chuva_pt)


## Mapa da enxurrada para o shader do chão: direção da água, quanta água junta e quanta terra ela leva.
func _atualiza_mapa_agua() -> void:
	var qmax := 1.0
	for i in G * G:
		qmax = maxf(qmax, gq[i])
	var ref := smax_ref if smax_ref > 0.0 else 1.0
	for i in G * G:
		var r := grecv[i]
		var d := Vector2.ZERO
		if r >= 0:
			d = Vector2(_cel_x(r) - _cel_x(i), _cel_z(r) - _cel_z(i)).normalized()
		var q := sqrt(gq[i] / qmax)
		var carga := clampf(gsed[i] / (0.12 * ref), 0.0, 1.0)
		img_agua.set_pixel(i % G, i / G, Color(0.5 + 0.5 * d.x, 0.5 + 0.5 * d.y, q, carga))
	tex_agua.update(img_agua)


## Depois da chuva, a terra arrancada deixa sulcos no chão; onde a vegetação voltou, eles se fecham.
func _marca_sulcos() -> void:
	var ref := smax_ref if smax_ref > 0.0 else 1.0
	var pxm := RES / AREA
	for i in G * G:
		var r := grecv[i]
		if r < 0 or gsed[i] <= 0.0:
			continue
		var forca := clampf(gsed[i] / (0.2 * ref), 0.0, 1.0)
		if forca < 0.08:
			continue
		var a := Vector2(_cel_x(i), _cel_z(i))
		var b := Vector2(_cel_x(r), _cel_z(r))
		var passos := 8
		for k in passos + 1:
			var p := a.lerp(b, float(k) / passos)
			var px := _px(p.x)
			var pz := _px(p.y)
			var j := pz * RES + px
			# o sulco serpenteia um pouco (ruído) em vez de seguir a grade
			var desvio := int(round(borda[j] * 2.0))
			var jj := clampi(pz, 0, RES - 1) * RES + clampi(px + desvio, 0, RES - 1)
			sulcos[jj] = mini(255, sulcos[jj] + int(forca * 70.0))
	for j in RES * RES:
		if vida[j] > 130 and sulcos[j] > 0:
			sulcos[j] = int(sulcos[j] * 0.5)
	img_sulcos.set_data(RES, RES, false, Image.FORMAT_R8, sulcos)
	tex_sulcos.update(img_sulcos)


func _explosao(p: Vector3) -> void:
	var pt := CPUParticles3D.new()
	pt.one_shot = true
	pt.amount = 40
	pt.lifetime = 1.2
	pt.explosiveness = 0.92
	pt.direction = Vector3.UP
	pt.spread = 65
	pt.initial_velocity_min = 3.0
	pt.initial_velocity_max = 7.0
	pt.gravity = Vector3(0, -9.0, 0)
	pt.scale_amount_min = 0.25
	pt.scale_amount_max = 0.5
	var q := QuadMesh.new()
	q.material = _material_particula(Color(1, 1, 1, 1))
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
	var el := deg_to_rad(elev)
	var off := Vector3(sin(yaw), 0, cos(yaw)) * cos(el) * dist + Vector3.UP * sin(el) * dist
	var al := pivo + Vector3(0, 2, 0)
	if tremor > 0.0:
		al += Vector3(randf() - 0.5, randf() - 0.5, randf() - 0.5) * tremor
	camera.position = al + off
	camera.look_at(al)
	attrs.dof_blur_far_distance = dist + 18.0
	attrs.dof_blur_far_transition = 70.0
	attrs.dof_blur_near_distance = dist - 35.0
	attrs.dof_blur_near_transition = 20.0


func _tremor(f: float) -> void:
	tremor = maxf(tremor, f)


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


func _fontes() -> void:
	var ts := TextServerManager.get_primary_interface()
	var bric := load("res://assets/fontes/BricolageGrotesque.ttf") as FontFile
	f_titulo = FontVariation.new()
	f_titulo.base_font = bric
	f_titulo.variation_opentype = {ts.name_to_tag("wght"): 800, ts.name_to_tag("wdth"): 75, ts.name_to_tag("opsz"): 96}
	f_ui = FontVariation.new()
	f_ui.base_font = bric
	f_ui.variation_opentype = {ts.name_to_tag("wght"): 750, ts.name_to_tag("wdth"): 85, ts.name_to_tag("opsz"): 36}
	f_espacada = FontVariation.new()
	f_espacada.base_font = bric
	f_espacada.variation_opentype = {ts.name_to_tag("wght"): 700, ts.name_to_tag("wdth"): 100, ts.name_to_tag("opsz"): 14}
	f_espacada.spacing_glyph = 4
	f_texto = load("res://assets/fontes/FiraSans-Medium.ttf")
	f_icone = load("res://assets/fontes/lucide.ttf")
	tema = Theme.new()
	tema.default_font = f_texto
	tema.default_font_size = 20


## Caixa escura translúcida, cantos redondos, borda fina clara e sombra macia.
func _caixa(fundo: Color = COR_PAINEL, raio := 16, borda := Color(1, 1, 1, 0.1), margem := 14) -> StyleBoxFlat:
	var s := StyleBoxFlat.new()
	s.bg_color = fundo
	s.border_color = borda
	s.set_border_width_all(1 if borda.a > 0.0 else 0)
	s.set_corner_radius_all(raio)
	s.shadow_color = Color(0, 0, 0, 0.35)
	s.shadow_size = 10
	s.shadow_offset = Vector2(0, 4)
	s.content_margin_left = margem
	s.content_margin_right = margem
	s.content_margin_top = margem * 0.7
	s.content_margin_bottom = margem * 0.7
	return s


func _txt(texto: String, tam: int, cor: Color, fonte: Font = null) -> Label:
	var l := Label.new()
	l.text = texto
	l.add_theme_font_size_override("font_size", tam)
	l.add_theme_color_override("font_color", cor)
	if fonte:
		l.add_theme_font_override("font", fonte)
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return l


func _icone(nome: String, tam: int, cor: Color) -> Label:
	var l := _txt(IC[nome], tam, cor, f_icone)
	l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	return l


## Botão com ícone e texto lado a lado.
func _botao_ic(icone: String, texto: String, f: Callable, fundo := COR_AMARELO, cor := COR_TINTA, tam := 22) -> Button:
	var b := Button.new()
	b.focus_mode = Control.FOCUS_NONE
	b.add_theme_stylebox_override("normal", _caixa(fundo, 16, Color(0, 0, 0, 0.0), 18))
	b.add_theme_stylebox_override("hover", _caixa(fundo.lightened(0.12), 16, Color(0, 0, 0, 0.0), 18))
	b.add_theme_stylebox_override("pressed", _caixa(fundo.darkened(0.12), 16, Color(0, 0, 0, 0.0), 18))
	b.add_theme_stylebox_override("disabled", _caixa(Color(0.35, 0.34, 0.37, 0.85), 16, Color(0, 0, 0, 0.0), 18))
	b.add_theme_stylebox_override("focus", StyleBoxEmpty.new())
	var hb := HBoxContainer.new()
	hb.add_theme_constant_override("separation", 10)
	hb.alignment = BoxContainer.ALIGNMENT_CENTER
	hb.set_anchors_preset(Control.PRESET_FULL_RECT)
	hb.mouse_filter = Control.MOUSE_FILTER_IGNORE
	if icone != "":
		hb.add_child(_icone(icone, tam + 2, cor))
	if texto != "":
		hb.add_child(_txt(texto, tam, cor, f_ui))
	b.add_child(hb)
	b.custom_minimum_size = Vector2(maxf(64.0, hb.get_combined_minimum_size().x + 40.0), 60)
	b.pressed.connect(f)
	return b


## Letreiro do jogo: duas camadas por linha (atrás, contorno grosso e sombra; na frente, degradê com brilho).
func _linha_letreiro(texto: String, tam: int, cima: Color, baixo: Color) -> Control:
	var caixa := MarginContainer.new()   # empilha as duas camadas uma sobre a outra
	caixa.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var tras := _txt(texto, tam, COR_TINTA, f_titulo)
	tras.add_theme_color_override("font_outline_color", COR_TINTA)
	tras.add_theme_constant_override("outline_size", int(tam * 0.2))
	tras.add_theme_color_override("font_shadow_color", Color(0, 0, 0, 0.5))
	tras.add_theme_constant_override("shadow_offset_x", 0)
	tras.add_theme_constant_override("shadow_offset_y", int(tam * 0.08))
	tras.add_theme_constant_override("shadow_outline_size", int(tam * 0.22))
	var frente := _txt(texto, tam, Color.WHITE, f_titulo)
	var m := ShaderMaterial.new()
	m.shader = SH_LETREIRO
	m.set_shader_parameter("cima", cima)
	m.set_shader_parameter("baixo", baixo)
	m.set_shader_parameter("altura", float(tam) * 1.15)
	frente.material = m
	caixa.add_child(tras)
	caixa.add_child(frente)
	return caixa


func _tela_base(nome: String, com_painel := true, escuro := 0.5) -> VBoxContainer:
	var raiz := Control.new()
	raiz.set_anchors_preset(Control.PRESET_FULL_RECT)
	raiz.theme = tema
	# véu escuro em degradê (mais escuro embaixo), para o texto ler bem sobre o vale
	var veu := TextureRect.new()
	veu.set_anchors_preset(Control.PRESET_FULL_RECT)
	var g := Gradient.new()
	g.set_color(0, Color(0.05, 0.05, 0.07, escuro * 0.35))
	g.set_color(1, Color(0.05, 0.05, 0.07, escuro * 1.4))
	var gt := GradientTexture2D.new()
	gt.gradient = g
	gt.fill_from = Vector2(0, 0)
	gt.fill_to = Vector2(0, 1)
	veu.texture = gt
	veu.stretch_mode = TextureRect.STRETCH_SCALE
	veu.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	raiz.add_child(veu)
	var centro := CenterContainer.new()
	centro.set_anchors_preset(Control.PRESET_FULL_RECT)
	raiz.add_child(centro)
	var vb := VBoxContainer.new()
	vb.add_theme_constant_override("separation", 16)
	vb.alignment = BoxContainer.ALIGNMENT_CENTER
	if com_painel:
		var painel := PanelContainer.new()
		painel.add_theme_stylebox_override("panel", _caixa(Color(0.08, 0.08, 0.1, 0.9), 24, Color(1, 1, 1, 0.1), 16 if estreita_ini else 32))
		centro.add_child(painel)
		painel.add_child(vb)
	else:
		centro.add_child(vb)
	telas[nome] = raiz
	return vb


func _titulo_tela(texto: String) -> Label:
	var l := _txt(texto, 44, COR_AMARELO, f_titulo)
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	l.add_theme_color_override("font_shadow_color", Color(0, 0, 0, 0.5))
	l.add_theme_constant_override("shadow_offset_y", 3)
	return l


func _centro(c: Control) -> Control:
	c.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	return c


func _escala_interface() -> void:
	var s := Vector2(get_window().size)
	var f := minf(maxf(1.0, minf(s.x, s.y) / 600.0), s.x / 400.0)
	if absf(get_tree().root.content_scale_factor - f) > 0.01:
		get_tree().root.content_scale_factor = f
	_arranja(s / f)
