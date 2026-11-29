extends Node3D
## Restaurar o vale · fatia 1 (núcleo da água). Página de design: notas/design/restauracao.md.
## O vale começa degradado. Cada turno é um ano: o aluno planta (prévia + confirmação) e aperta "Chover".
## A chuva desce o relevo numa grade 64 × 64, leva terra do solo exposto, a vegetação segura parte dela, e o resto
## entra no rio, que tem 16 trechos de montante (oeste) para jusante (leste).
## Convenção: Norte = -Z, Leste = +X, 1 unidade = 1 metro. O rio corre de oeste para leste.

const AREA := 160.0       # lado do terreno (m)
const JOGO := 46.0        # metade da área jogável (m)
const RES := 256          # resolução do mapa de vida (cobertura vegetal)
const PASSO := 0.8        # espaçamento da malha do terreno (m)
const NIVEL := -1.0       # nível da água
const ALT_MIN := -4.0
const ALT_MAX := 16.0
const ELEV := 42.0
const RIO := [Vector2(-95, 24), Vector2(-62, 19), Vector2(-40, 26), Vector2(-16, 16), Vector2(4, 4), Vector2(24, 7), Vector2(46, -6), Vector2(95, -14)]
const ANOS := 12
const G := 64             # grade da água
const TRECHOS := 16       # trechos do rio, de oeste (0, montante) para leste (15, jusante)
const RAIO_MUDA := 7.0    # alcance de uma muda plantada (m)
const CRESCE_ANO := 70    # quanto a cobertura sobe por ano em direção ao alvo (0-255)
const SAIDA_LIMPA := 0.35 # turbidez máxima de um trecho limpo
const CHUVA_FORTE := 1.6  # a chuva do último ano
# ciclo de jogo (aprovado em 29/11/2026): colher sementes, gastar em capim ou muda, enfrentar a chuva prevista
const CUSTO_CAPIM := 1
const CUSTO_MUDA := 3
const RAIO_CAPIM := 5.0
const SEMENTES_INICIO := 12
const RENDA_VIVEIRO := 5     # sementes que chegam todo ano do viveiro da vila
const CASAS := 3
const K_ASSOREA := 0.19      # quanto da terra que chega ao rio fica no fundo
const PREVISOES := [0.8, 1.0, 0.8, 1.2, 0.9, 1.0, 1.3, 0.9, 1.2, 1.0, 1.3, 1.6]
const ARQ_PROGRESSO := "user://progresso.cfg"
static var ir_direto := false   # "Recomeçar" e "Jogar de novo" pulam a tela inicial

const SH_TERRENO := preload("res://shaders/terreno.gdshader")
const SH_AGUA := preload("res://shaders/agua.gdshader")
const SH_FOLHA := preload("res://shaders/folhagem.gdshader")

var LEVE := false
var args := {}
var tempo := 0.0

# ---------- estado do jogo ----------
enum Fase { AGIR, CHOVENDO, RESULTADO, FIM }
var fase := Fase.AGIR
var ano := 1
var mudas := SEMENTES_INICIO      # sementes guardadas (o recurso do jogo)
var ferramenta := "muda"           # "muda" ou "capim"
var casas := CASAS
var assoreamento := 0.0            # terra acumulada no fundo do rio (1 = transborda com chuva média)
var coletaveis: Array = []         # sementes douradas para colher neste ano
var casas_nos: Array = []
var tela := "inicio"               # inicio, como, missoes, jogo, pausa, fim
var telas := {}
var perdidas_ano := 0
var vida := PackedByteArray()      # cobertura vegetal agora (0-255)
var alvo := PackedByteArray()      # cobertura para onde cada ponto caminha (mudas plantadas)
var ruido := PackedFloat32Array()
var borda := PackedFloat32Array()
var foto_ano := {}                 # estado no começo do ano, para "Tentar de novo"
var plantios_ano: Array = []       # pontos plantados neste ano (para as frases)
var turb := PackedFloat32Array()   # turbidez de cada trecho depois da última chuva (0-1)
var turb_ant := PackedFloat32Array()
var escala_sed := 1.0              # calibração: a turbidez 1 é a do vale degradado no começo
var smax_ref := 0.0                # maior carga de terra numa célula, no vale degradado (régua da cor)
var historico: Array = []          # turbidez da saída, ano a ano

# ---------- grade da água ----------
var gh := PackedFloat32Array()     # altura de cada célula
var grecv := PackedInt32Array()    # célula para onde a água escorre (-1 = rio ou poço)
var gordem := PackedInt32Array()   # células da mais alta para a mais baixa
var grio := PackedByteArray()      # 1 = célula do rio
var gtrecho := PackedInt32Array()
var gq := PackedFloat32Array()     # água acumulada na última chuva
var gsed := PackedFloat32Array()   # terra levada na última chuva

# ---------- cena ----------
var img_vida: Image
var tex_vida: ImageTexture
var tex_relevo: ImageTexture
var tex_ruido: NoiseTexture2D
var img_turb: Image
var tex_turb: ImageTexture
var mat_agua: ShaderMaterial
var grupos: Array = []
var cache_malhas := {}
var ladrilhos_sujos := {}
const LAD := 16
var mudas_nos: Array = []
var sol: DirectionalLight3D
var env: Environment
var chuva_pt: CPUParticles3D
var mat_terreno: ShaderMaterial
var img_agua: Image                # mapa da enxurrada (64 × 64): direção, água e terra
var tex_agua: ImageTexture
var sulcos := PackedByteArray()    # sulcos de erosão marcados no chão (256 × 256)
var img_sulcos: Image
var tex_sulcos: ImageTexture
var turb_vis := PackedFloat32Array()   # o que o rio mostra agora (a onda de lama desce aos poucos)
var frente_rio := 99.0             # até que trecho a onda já chegou
var chuva_v := 0.0
var molhado := 0.0
var coach := 0                     # primeiros 30 s: 0 seta na encosta, 1 plantou (até 3), 2 Chover pisca, 3 livre
var plantios_total := 0
var seta: Node3D                   # marcador "Toque aqui para plantar"
var dica: PanelContainer
var lbl_mudas: Label
var btn_capim: Button
var btn_muda: Button
var lbl_vila: Label
var barra_fundo: ProgressBar
var btn_menu: Button
var fim_titulo: Label
var fim_frase: Label
var hud: Control
var lbl_rio: Label
var anel_t := 0.0                  # o círculo no chão aparece por um instante depois de plantar
var ultimo_ruim := false           # "Tentar de novo" só aparece depois de um resultado ruim
var foto_antes := {}               # o vale antes da última chuva
var previa_pos := Vector2(INF, INF)
var chuva_t := 0.0

var camera: Camera3D
var attrs: CameraAttributesPractical
var pivo := Vector3(-8, 0, 6)
var pivo_alvo := Vector3(-8, 0, 6)
var yaw := deg_to_rad(-35.0)
var yaw_alvo := yaw
var dist := 105.0
var dist_alvo := 105.0
var tremor := 0.0

# ---------- interface ----------
var lbl_titulo: Label
var lbl_frase: Label
var regua: Array = []
var btn_chover: Button
var btn_de_novo: Button
var lbl_fps: Label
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
	var tela := get_viewport().get_visible_rect().size
	if tela.x < tela.y and not args.has("pivo"):   # celular em pé: a câmera centra na encosta da seta
		pivo = Vector3(-24, 0, 8)
		pivo_alvo = pivo
	_mapas()
	_grade()
	_luz_e_ceu()
	_terreno()
	_agua()
	_vegetacao()
	_chuva()
	_camera()
	_fontes()
	_interface()
	get_viewport().size_changed.connect(_escala_interface)
	_escala_interface()
	# calibração: a primeira chuva no vale degradado define a turbidez 1
	_simula_chuva(1.0, true)
	_atualiza_rio()
	_vila()
	_novo_ano_sementes(true)
	_guarda_ano()
	_frase("A mata do vale foi derrubada. Toque nas sementes douradas para colher.")
	_atualiza_hud()
	_telas()
	if ir_direto or args.has("chover") or args.has("plantar") or args.has("chovendo") or args.has("jogo"):
		ir_direto = false
		_mostra_tela("jogo")
	else:
		_mostra_tela(args.get("tela", "inicio"))
	# testes por linha de comando: --plantar=x,z;x,z (planta e confirma) --chover=N (N anos com chuva)
	if args.has("plantar"):
		for par in args["plantar"].split(";"):
			var c: PackedStringArray = par.split(",")
			_confirma_plantio(Vector2(float(c[0]), float(c[1])))
	if args.has("chover"):
		_chover_direto(int(args["chover"]))
	# fotos de estados: --ler (mapa aberto), --previa=x,z (círculo de plantio), --chovendo (no meio da chuva)
	if args.has("chovendo"):
		chover()


# ---------- relevo e mapas ----------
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
			# vale degradado: pasto ralo; sobram manchas de mata no alto da colina nordeste e longe do rio
			var v := 0.12 + 0.1 * n
			var mancha := sstep(0.35, 0.55, n) * sstep(14.0, 24.0, dist_rio(x, z)) * sstep(-10.0, 10.0, x)
			v = maxf(v, mancha * 0.95)
			# o que sobrou da mata: três manchas de onde vêm as primeiras sementes
			for rc in [Vector2(-40, -14), Vector2(6, -30), Vector2(-14, 34)]:
				v = maxf(v, sstep(9.0, 5.0, Vector2(x, z).distance_to(rc) + n * 3.0) * 0.95)
			# fora do vale jogável a mata continua de pé (o rio entra limpo pelo oeste)
			var fora := maxf(sstep(JOGO + 2.0, JOGO + 10.0, absf(x)), sstep(JOGO + 2.0, JOGO + 10.0, absf(z)))
			v = maxf(v, fora * 0.92)
			vida[i] = int(clampf(v, 0.0, 1.0) * 255.0)
			rel[i] = int(clampf((altura(x, z) - ALT_MIN) / (ALT_MAX - ALT_MIN), 0.0, 1.0) * 255.0)
	alvo = vida.duplicate()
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
	turb.resize(TRECHOS)
	turb_ant.resize(TRECHOS)
	img_turb = Image.create(TRECHOS, 1, false, Image.FORMAT_R8)
	tex_turb = ImageTexture.create_from_image(img_turb)
	turb_vis.resize(TRECHOS)
	img_agua = Image.create(G, G, false, Image.FORMAT_RGBA8)
	img_agua.fill(Color(0.5, 0.5, 0, 0))
	tex_agua = ImageTexture.create_from_image(img_agua)
	sulcos.resize(RES * RES)
	img_sulcos = Image.create_from_data(RES, RES, false, Image.FORMAT_R8, sulcos)
	tex_sulcos = ImageTexture.create_from_image(img_sulcos)


# ---------- grade da água ----------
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


## A chuva: a água que não infiltra escorre morro abaixo; no solo exposto ela arranca terra; a vegetação no caminho
## segura parte da terra; o que chega a uma célula de rio entra no trecho correspondente.
func _simula_chuva(intensidade: float, calibrar := false) -> PackedFloat32Array:
	var n := G * G
	var aporte := PackedFloat32Array()
	aporte.resize(TRECHOS)
	var sed_in := PackedFloat32Array()
	sed_in.resize(n)
	var cob := PackedFloat32Array()
	cob.resize(n)
	for i in n:
		cob[i] = _cobertura_cel(i)
		gq[i] = intensidade * (1.0 - 0.85 * cob[i])    # o que não infiltrou
	for i in gordem:
		var r := grecv[i]
		var q := gq[i]
		var inclin := 0.0
		if r >= 0:
			inclin = maxf(0.0, gh[i] - gh[r]) / (AREA / G)
		var exposto := (1.0 - cob[i]) * (1.0 - cob[i])
		var erosao := 0.02 * sqrt(q) * (0.15 + inclin) * exposto
		var s := (sed_in[i] + erosao) * (1.0 - 0.8 * cob[i])   # a vegetação filtra a enxurrada
		gsed[i] = s
		if grio[i] == 1 or r < 0:
			aporte[gtrecho[i]] += s
			continue
		gq[r] += q
		sed_in[r] += s
	# o rio leva a terra de montante para jusante; cada trecho recebe a de cima e a das próprias margens
	var acumulado := PackedFloat32Array()
	acumulado.resize(TRECHOS)
	var carga := 0.0
	for t in TRECHOS:
		carga = carga * 0.93 + aporte[t]   # a terra viaja longe no rio: o que entra em cima chega embaixo
		acumulado[t] = carga
	if calibrar:
		var m := 0.0
		for t in TRECHOS:
			m = maxf(m, acumulado[t])
		escala_sed = 1.0 / maxf(m, 1e-6)
		for i in n:
			smax_ref = maxf(smax_ref, gsed[i])
	for t in TRECHOS:
		turb[t] = clampf(acumulado[t] * escala_sed, 0.0, 1.0)
	_atualiza_mapa_agua()
	return aporte


func _atualiza_rio() -> void:
	for t in TRECHOS:
		turb_vis[t] = turb[t]
	_envia_rio()


func _envia_rio() -> void:
	for t in TRECHOS:
		img_turb.set_pixel(t, 0, Color(turb_vis[t], 0, 0))
	tex_turb.update(img_turb)


# ---------- plantar ----------
func _confirma_plantio(p: Vector2) -> void:
	var custo := CUSTO_MUDA if ferramenta == "muda" else CUSTO_CAPIM
	if mudas < custo:
		_frase("Faltam sementes. Colha mais ou aperte Chover." if mudas > 0 else "Acabaram as sementes. Aperte Chover.")
		return
	if absf(p.x) > JOGO + 4 or absf(p.y) > JOGO + 4:
		_frase("Plante dentro do vale.")
		return
	var h := altura(p.x, p.y)
	if h < NIVEL + 0.25:
		_frase("Aqui é água. Plante na margem.")
		return
	mudas -= custo
	plantios_ano.append(p)
	var raio := RAIO_MUDA
	if ferramenta == "muda":
		# a muda aparece na hora; a mata em volta cresce ano a ano e passa a dar sementes
		_pinta_alvo(p, RAIO_MUDA)
		var muda := MeshInstance3D.new()
		muda.mesh = malha("q/CommonTree_5")
		add_child(muda)
		muda.position = Vector3(p.x, h - 0.05, p.y)
		muda.rotation.y = randf() * TAU
		var e := 2.6 / maxf(muda.mesh.get_aabb().size.y, 0.01)
		muda.scale = Vector3.ONE * 0.01
		create_tween().tween_property(muda, "scale", Vector3.ONE * e, 0.5).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
		mudas_nos.append(muda)
		_brota(p, 3.0)
	else:
		# o capim cobre na hora, mas segura menos terra e não vira mata
		raio = RAIO_CAPIM
		_brota(p, RAIO_CAPIM, 165)
	_explosao(Vector3(p.x, h + 0.6, p.y))
	# o círculo mostra no chão a área que foi protegida
	mat_terreno.set_shader_parameter("previa", Vector4(p.x, p.y, raio, 1.0))
	anel_t = 1.6
	plantios_total += 1
	if coach < 2:
		coach = 1
		if seta and seta.visible:
			seta.visible = false
		if plantios_total >= 3 or mudas < CUSTO_CAPIM:
			coach = 2
			_frase("Pronto. Agora aperte Chover.")
		else:
			_frase("A muda vai segurar a terra em volta. Plante mais uma.")
	else:
		_frase("Plantado." if mudas > 0 else "Acabaram as sementes. Aperte Chover.")
	_atualiza_hud()


## Logo depois do plantio, o capim brota num círculo pequeno em volta da muda.
func _brota(c: Vector2, r: float, valor := 150) -> void:
	var pxm := RES / AREA
	var cx := (c.x / AREA + 0.5) * RES
	var cz := (c.y / AREA + 0.5) * RES
	var fora := (r + 3.0) * pxm
	for pz in range(maxi(0, int(cz - fora)), mini(RES, int(cz + fora) + 1)):
		for px in range(maxi(0, int(cx - fora)), mini(RES, int(cx + fora) + 1)):
			var i := pz * RES + px
			var d := Vector2(px + 0.5 - cx, pz + 0.5 - cz).length() / pxm
			var b := int(sstep(r, r - 3.0, d + borda[i] * 2.0) * float(valor))
			if b > vida[i]:
				vida[i] = b
				ladrilhos_sujos[(pz / LAD) * (RES / LAD) + px / LAD] = true
	img_vida.set_data(RES, RES, false, Image.FORMAT_R8, vida)
	tex_vida.update(img_vida)
	_confere_plantas()


func _pinta_alvo(c: Vector2, r: float) -> void:
	var pxm := RES / AREA
	var cx := (c.x / AREA + 0.5) * RES
	var cz := (c.y / AREA + 0.5) * RES
	var fora := (r + 6.0) * pxm
	for pz in range(maxi(0, int(cz - fora)), mini(RES, int(cz + fora) + 1)):
		for px in range(maxi(0, int(cx - fora)), mini(RES, int(cx + fora) + 1)):
			var i := pz * RES + px
			var d := Vector2(px + 0.5 - cx, pz + 0.5 - cz).length() / pxm
			var b := int(sstep(r, r - 5.0, d + ruido[i] * 5.0 + borda[i] * 3.0) * 250.0)
			if b > alvo[i]:
				alvo[i] = b


## Um ano de crescimento: a cobertura anda em direção ao alvo das mudas.
func _cresce() -> void:
	var mudou := false
	for i in RES * RES:
		if alvo[i] > vida[i]:
			vida[i] = mini(alvo[i], vida[i] + CRESCE_ANO)
			ladrilhos_sujos[(i / RES / LAD) * (RES / LAD) + (i % RES) / LAD] = true
			mudou = true
	if mudou:
		img_vida.set_data(RES, RES, false, Image.FORMAT_R8, vida)
		tex_vida.update(img_vida)
		_confere_plantas()


# ---------- sementes: a mata recuperada paga a recuperação ----------
func _mata_madura() -> Array:
	var pontos: Array = []
	var z := -JOGO
	while z <= JOGO:
		var x := -JOGO
		while x <= JOGO:
			if vida_em(x, z) > 0.78 and dist_rio(x, z) > 5.0:
				pontos.append(Vector2(x, z))
			x += 5.0
		z += 5.0
	return pontos


## No começo de cada ano: o viveiro manda algumas sementes e a mata adulta solta outras, que é preciso colher.
func _novo_ano_sementes(primeiro := false) -> void:
	for c in coletaveis:
		c.queue_free()
	coletaveis.clear()
	if not primeiro:
		mudas += RENDA_VIVEIRO
	var pontos := _mata_madura()
	var rng := RandomNumberGenerator.new()
	rng.seed = 100 + ano
	var n := mini(18, 3 + int(pontos.size() / 5))
	for k in n:
		if pontos.is_empty():
			break
		var p: Vector2 = pontos.pop_at(rng.randi() % pontos.size())
		_cria_semente(p)


func _cria_semente(p: Vector2) -> void:
	var n := Node3D.new()
	var mi := MeshInstance3D.new()
	var sm := SphereMesh.new()
	sm.radius = 1.4
	sm.height = 2.8
	mi.mesh = sm
	var m := StandardMaterial3D.new()
	m.albedo_color = Color("ffcf33")
	m.emission_enabled = true
	m.emission = Color("ffb800")
	m.emission_energy_multiplier = 1.6
	mi.material_override = m
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	n.add_child(mi)
	# facho de luz até o chão, para a semente ser vista de longe
	var facho := MeshInstance3D.new()
	var cm := CylinderMesh.new()
	cm.top_radius = 0.25
	cm.bottom_radius = 0.25
	cm.height = 6.5
	facho.mesh = cm
	var fm := StandardMaterial3D.new()
	fm.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	fm.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	fm.albedo_color = Color(1.0, 0.85, 0.3, 0.35)
	facho.material_override = fm
	facho.position.y = -3.25
	facho.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	n.add_child(facho)
	n.position = Vector3(p.x, altura(p.x, p.y) + 6.5, p.y)
	n.set_meta("base_y", n.position.y)
	n.set_meta("fase", randf() * TAU)
	add_child(n)
	coletaveis.append(n)


func _colhe(n: Node3D) -> void:
	coletaveis.erase(n)
	mudas += 1
	var tw := create_tween()
	tw.tween_property(n, "position:y", n.position.y + 4.0, 0.35).set_ease(Tween.EASE_OUT)
	tw.parallel().tween_property(n, "scale", Vector3.ONE * 0.05, 0.35)
	tw.tween_callback(n.queue_free)
	if coach == 0:
		coach = 1
		if seta:
			seta.visible = true
			mat_terreno.set_shader_parameter("previa", Vector4(-30.0, 8.0, RAIO_MUDA * 0.7, 1.0))
		_frase("Colheu! Agora escolha Muda e toque na encosta, perto do rio.")
	_atualiza_hud()


## Toque perto de uma semente dourada (na tela) colhe a semente.
func _semente_tocada(pos: Vector2) -> Node3D:
	var melhor: Node3D = null
	var d := 60.0
	for c in coletaveis:
		if camera.is_position_behind(c.global_position):
			continue
		var sp := camera.unproject_position(c.global_position)
		var dd := sp.distance_to(pos)
		if dd < d:
			d = dd
			melhor = c
	return melhor


# ---------- a vila na saída do vale ----------
func _vila() -> void:
	var arqs := ["building-type-a", "building-type-c", "building-type-f"]
	var xs := [24.0, 35.0, 46.0]
	for k in 3:
		var x: float = xs[k]
		var z_rio := 7.0 - 13.0 * (x - 24.0) / 22.0
		var z := z_rio + 11.0
		var cena := (load("res://assets/kenney/suburban/%s.glb" % arqs[k]) as PackedScene).instantiate() as Node3D
		add_child(cena)
		var mi := _acha_malha(cena)
		var alt_mod := mi.mesh.get_aabb().size.y if mi else 1.0
		cena.scale = Vector3.ONE * (6.5 / maxf(alt_mod, 0.01))
		cena.position = Vector3(x, altura(x, z) - 0.1, z)
		cena.rotation.y = PI   # porta virada para o rio (norte)
		casas_nos.append(cena)


## Rio raso transborda: a casa mais perto da água alaga.
func _enchente() -> void:
	casas -= 1
	var k := CASAS - casas - 1
	var casa: Node3D = casas_nos[k]
	var poca := MeshInstance3D.new()
	var cm := CylinderMesh.new()
	cm.top_radius = 9.0
	cm.bottom_radius = 9.0
	cm.height = 0.2
	poca.mesh = cm
	var m := StandardMaterial3D.new()
	m.albedo_color = Color(0.45, 0.32, 0.18, 0.85)
	m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	m.roughness = 0.1
	poca.material_override = m
	add_child(poca)
	poca.position = casa.position + Vector3(0, -0.5, 0)
	create_tween().tween_property(poca, "position:y", casa.position.y + 0.9, 2.0).set_ease(Tween.EASE_OUT)
	pivo_alvo = Vector3(casa.position.x, 0, casa.position.z)
	_tremor(0.4)


# ---------- turnos ----------
func _guarda_ano() -> void:
	var sem: Array = []
	for c in coletaveis:
		sem.append(Vector2(c.position.x, c.position.z))
	foto_ano = {"vida": vida.duplicate(), "alvo": alvo.duplicate(), "mudas": mudas, "turb": turb.duplicate(), "n_mudas": mudas_nos.size(),
		"sulcos": sulcos.duplicate(), "sementes": sem, "assoreamento": assoreamento}
	plantios_ano.clear()


func tentar_de_novo() -> void:
	if foto_antes.is_empty():
		return
	foto_ano = foto_antes.duplicate(true)
	ano = foto_antes.ano
	ultimo_ruim = false
	if fase == Fase.FIM:
		fase = Fase.AGIR
	vida = foto_ano.vida.duplicate()
	alvo = foto_ano.alvo.duplicate()
	mudas = foto_ano.mudas
	assoreamento = foto_ano.assoreamento
	for c in coletaveis:
		c.queue_free()
	coletaveis.clear()
	for sp in foto_ano.sementes:
		_cria_semente(sp)
	turb = foto_ano.turb.duplicate()
	sulcos = foto_ano.sulcos.duplicate()
	img_sulcos.set_data(RES, RES, false, Image.FORMAT_R8, sulcos)
	tex_sulcos.update(img_sulcos)
	while mudas_nos.size() > foto_ano.n_mudas:
		mudas_nos.pop_back().queue_free()
	img_vida.set_data(RES, RES, false, Image.FORMAT_R8, vida)
	tex_vida.update(img_vida)
	ladrilhos_sujos[-1] = true
	_confere_plantas()
	_atualiza_rio()
	plantios_ano.clear()
	fase = Fase.AGIR
	_frase("De volta ao ano %d. Tente plantar em outro lugar." % ano)
	_atualiza_hud()


func chover() -> void:
	if fase != Fase.AGIR:
		return
	fase = Fase.CHOVENDO
	ultimo_ruim = false
	turb_ant = turb.duplicate()
	foto_antes = foto_ano.duplicate(true)
	foto_antes["ano"] = ano
	_cresce()
	# sementes não colhidas se perdem com a chuva
	perdidas_ano = coletaveis.size()
	for c in coletaveis:
		create_tween().tween_property(c, "scale", Vector3.ONE * 0.01, 0.6)
	coletaveis.clear()
	var aporte := _simula_chuva(_previsao())
	chuva_pt.emitting = true
	frente_rio = 0.0   # a onda de lama começa a descer o rio
	if seta:
		seta.visible = false
	_atualiza_hud()
	_frase("Chuva %s! Veja para onde a água leva a terra." % _nome_previsao())
	get_tree().create_timer(4.5).timeout.connect(_fim_da_chuva.bind(aporte))


func _fim_da_chuva(aporte: PackedFloat32Array) -> void:
	chuva_pt.emitting = false
	_marca_sulcos()
	historico.append(turb[TRECHOS - 1])
	var frase := _frase_resultado(aporte)
	ultimo_ruim = _resultado_ruim()
	if coach < 3:
		coach = 3
	# a terra que chegou ao rio fica no fundo; rio raso transborda com mais facilidade
	var alagou := _assoreia(aporte, _previsao())
	if alagou:
		frase = "O rio raso transbordou e alagou uma casa da vila."
		ultimo_ruim = true
	var bonus := _bonus_trechos()
	if bonus > 0:
		mudas += bonus
	if casas <= 0:
		_termina(false)
		return
	if ano >= ANOS:
		_termina(true)
		return
	# o ano seguinte começa já: chegam sementes e a mata solta outras
	ano += 1
	_novo_ano_sementes()
	_guarda_ano()
	fase = Fase.AGIR
	if bonus > 0 and not alagou:
		frase += " Rio mais limpo: +%d sementes." % bonus
	_frase(frase)
	_atualiza_hud()


func _previsao() -> float:
	return float(PREVISOES[clampi(ano - 1, 0, PREVISOES.size() - 1)])


func _nome_previsao() -> String:
	var v := _previsao()
	return "fraca" if v < 0.9 else ("média" if v < 1.15 else "forte")


## Assoreamento do ano. Devolve true se o rio transbordou e alagou uma casa.
func _assoreia(aporte: PackedFloat32Array, intensidade: float) -> bool:
	var carga := 0.0
	for t in TRECHOS:
		carga += aporte[t] * escala_sed
	assoreamento += carga * K_ASSOREA
	# rio limpo: a correnteza leva aos poucos o que ficou no fundo (mais rio limpo, mais limpeza)
	assoreamento = maxf(0.0, assoreamento - 0.10 * float(_trechos_limpos()) / TRECHOS)
	if assoreamento * intensidade >= 1.0 and casas > 0:
		_enchente()
		assoreamento *= 0.55   # a cheia espalha parte da terra pela várzea
		return true
	return false


var _limpos_ant := 0
func _bonus_trechos() -> int:
	var agora := _trechos_limpos()
	var b := maxi(0, agora - maxi(_limpos_ant, 6))
	_limpos_ant = maxi(_limpos_ant, agora)
	return b


## Ruim = o rio não melhorou, ou a lama ainda vem de rio acima onde o aluno não plantou.
func _resultado_ruim() -> bool:
	var limpos_antes := 0
	for t in TRECHOS:
		if turb_ant[t] < SAIDA_LIMPA:
			limpos_antes += 1
	return _trechos_limpos() <= limpos_antes and turb[TRECHOS - 1] >= turb_ant[TRECHOS - 1] - 0.02


func proximo_ano() -> void:
	if fase != Fase.RESULTADO:
		return
	ano += 1
	# a mata adulta vira fonte de sementes: o estoque cresce com a terra coberta
	mudas = 4 + int(_terra_coberta() * 3.0)
	_guarda_ano()
	fase = Fase.AGIR
	_frase("Ano %d. Você tem %d sementes." % [ano, mudas])
	_atualiza_hud()


## Testes de calibração: planta sozinho a cada ano, com uma estratégia (--estrategia=montante | jusante | acaso).
func _planta_auto(estrategia: String, rng: RandomNumberGenerator) -> void:
	var cands: Array = []
	if estrategia == "acaso":
		for k in 200:
			cands.append(Vector2(rng.randf_range(-JOGO, JOGO), rng.randf_range(-JOGO, JOGO)))
	else:
		# como um aluno que lê o mapa da enxurrada: primeiro onde a água marrom entra no rio, depois onde ela nasce
		_simula_chuva(1.0)
		var entradas: Array = []
		var fontes: Array = []
		for i in G * G:
			var r := grecv[i]
			if gsed[i] <= 0.0 or absf(_cel_x(i)) > JOGO or absf(_cel_z(i)) > JOGO or grio[i] == 1:
				continue
			var item := [gtrecho[i], gsed[i], Vector2(_cel_x(i), _cel_z(i))]
			if r >= 0 and grio[r] == 1:
				entradas.append(item)
			else:
				fontes.append(item)
		var ordem := func(a, b):
			if a[0] != b[0]:
				return a[0] < b[0] if estrategia == "montante" else a[0] > b[0]
			return a[1] > b[1]
		entradas.sort_custom(ordem)
		fontes.sort_custom(func(a, b): return a[1] > b[1])
		for pt in entradas + fontes:
			cands.append(pt[2])
	var feitos := 0
	mudas += coletaveis.size()   # o teste colhe tudo
	for c in coletaveis:
		c.queue_free()
	coletaveis.clear()
	for p in cands:
		if mudas < CUSTO_CAPIM:
			break
		if estrategia == "acaso":
			ferramenta = "muda" if rng.randf() < 0.5 else "capim"
		else:
			ferramenta = "muda" if mudas >= CUSTO_MUDA else "capim"
		if vida_em(p.x, p.y) > 0.5 or alvo[_px(p.y) * RES + _px(p.x)] > 150:
			continue   # já coberto ou já plantado
		_confirma_plantio(p)
		feitos += 1


func _chover_direto(n: int) -> void:   # testes: N anos seguidos sem animação
	var rng := RandomNumberGenerator.new()
	rng.seed = 3
	var est: String = args.get("estrategia", "")
	var linha := ""
	for k in n:
		if est != "":
			_planta_auto(est, rng)
		turb_ant = turb.duplicate()
		_cresce()
		var aporte := _simula_chuva(_previsao())
		_marca_sulcos()
		var alagou := _assoreia(aporte, _previsao())
		mudas += _bonus_trechos()
		historico.append(turb[TRECHOS - 1])
		_frase(_frase_resultado(aporte))
		linha += "%d%s(%.2f) " % [_trechos_limpos(), "A" if alagou else "", assoreamento]
		if casas <= 0:
			break
		if k < n - 1:
			ano += 1
			_novo_ano_sementes()
			_guarda_ano()
	_atualiza_rio()
	fase = Fase.RESULTADO
	_atualiza_hud()
	if args.has("fimtela"):
		_termina(casas > 0)
	print("TESTE %s anos=%d limpos=%d/16 casas=%d sementes=%d coberta=%.0f%% ano_a_ano=[%s]" % [est, ano, _trechos_limpos(), casas, mudas, _terra_coberta() * 100.0, linha])


func _terra_coberta() -> float:
	var tot := 0.0
	var k := 0
	var lim := _px(JOGO)
	var ini := _px(-JOGO)
	for pz in range(ini, lim, 4):
		for px in range(ini, lim, 4):
			tot += vida[pz * RES + px]
			k += 1
	return tot / maxf(k, 1) / 255.0


# ---------- frases (6º ano, com as palavras do caderno) ----------
func _frase_resultado(aporte: PackedFloat32Array) -> String:
	var saida := turb[TRECHOS - 1]
	var antes := turb_ant[TRECHOS - 1]
	# de onde veio a terra: metade de cima (oeste, montante) ou de baixo (leste, jusante)?
	var cima := 0.0
	var baixo := 0.0
	for t in TRECHOS:
		if t < TRECHOS / 2:
			cima += aporte[t]
		else:
			baixo += aporte[t]
	var plantou_baixo := false
	var plantou_cima := false
	for p in plantios_ano:
		if p.x > 0.0:
			plantou_baixo = true
		else:
			plantou_cima = true
	if _venceu():
		return "O rio está limpo do começo ao fim do vale."
	if plantou_baixo and not plantou_cima and cima > baixo:
		return "A lama vem de rio acima. Plante lá também."
	if saida < antes - 0.08:
		return "As árvores seguraram a terra. O rio melhorou."
	if plantios_ano.is_empty():
		return "Sem árvores, a chuva levou a terra para o rio."
	return "Onde não há árvores, a chuva ainda leva terra para o rio."


func _trechos_limpos() -> int:
	var n := 0
	for t in TRECHOS:
		if turb[t] < SAIDA_LIMPA:
			n += 1
	return n


func _venceu() -> bool:
	return _trechos_limpos() == TRECHOS


func _termina(chegou_ao_fim: bool) -> void:
	fase = Fase.FIM
	var e1 := chegou_ao_fim and _venceu()
	var e2 := chegou_ao_fim and casas == CASAS
	var e3 := chegou_ao_fim and mudas >= 5
	var n := int(e1) + int(e2) + int(e3)
	var cfg := ConfigFile.new()
	cfg.load(ARQ_PROGRESSO)
	if n > int(cfg.get_value("missao1", "estrelas", 0)):
		cfg.set_value("missao1", "estrelas", n)
		cfg.save(ARQ_PROGRESSO)
	fim_titulo.text = ("Rio limpo!" if e1 else "Fim dos 12 anos") if chegou_ao_fim else "A vila alagou"
	fim_frase.text = _frase_fim() if chegou_ao_fim else "A terra encheu o fundo do rio, e o rio raso transbordou três vezes. Proteja a encosta e as margens rio acima."
	fim_marcas = [e1, e2, e3]
	_atualiza_hud()
	get_tree().create_timer(1.5).timeout.connect(_mostra_tela.bind("fim"))


func _frase_fim() -> String:
	if _venceu() and casas == CASAS:
		return "A encosta e a mata ciliar voltaram. A chuva parou de levar terra para o rio, que ficou fundo de novo, e a vila escapou da enchente."
	if _venceu():
		return "O rio ficou limpo, mas antes disso a enchente alagou %s. Da próxima vez, plante rio acima já nos primeiros anos." % ("uma casa" if CASAS - casas == 1 else "%d casas" % (CASAS - casas))
	return "O rio ainda está barrento. Da próxima vez, comece rio acima, perto da água."


# ---------- luz, céu, terreno, água ----------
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
	m.set_shader_parameter("mapa_agua", tex_agua)
	m.set_shader_parameter("mapa_sulcos", tex_sulcos)
	mat_terreno = m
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
	mat_agua.set_shader_parameter("turbidez", tex_turb)
	mat_agua.set_shader_parameter("area", AREA)
	mat_agua.set_shader_parameter("alt_min", ALT_MIN)
	mat_agua.set_shader_parameter("alt_max", ALT_MAX)
	mat_agua.set_shader_parameter("nivel", NIVEL)
	mi.material_override = mat_agua
	add_child(mi)


# ---------- vegetação (instanciada, crescimento na placa de vídeo) ----------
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


func _vegetacao() -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = 5
	var dens := 0.45 if LEVE else 1.0
	_grupo(["q/Grass_Common_Tall", "q/Grass_Common_Short", "q/Grass_Wispy_Tall", "q/Clover_2", "q/Fern_1"], int(6500 * dens), Vector2(1.1, 1.9) * (1.2 if LEVE else 1.0), Vector2(0.22, 0.5), false, rng, 0.0, 2.2, false, 0.12)
	_grupo(["q/Flower_3_Group", "q/Flower_4_Group", "q/Bush_Common_Flowers"], int(600 * (0.7 if LEVE else 1.0)), Vector2(0.35, 0.55), Vector2(0.45, 0.7), false, rng, 0.0, 1.8, false, 0.05)
	_grupo(["q/Bush_Common", "q/Bush_Common_Flowers", "q/Plant_1"], 440, Vector2(1.3, 2.6), Vector2(0.55, 0.8), false, rng, 1.0, 1.4, true, 0.1)
	_grupo(["q/CommonTree_1", "q/CommonTree_2", "q/CommonTree_3", "q/CommonTree_4", "q/CommonTree_5"], 320, Vector2(8.0, 13.0), Vector2(0.72, 0.93), false, rng, 4.0, 0.9, true, 0.15)
	_grupo(["q/DeadTree_1", "q/DeadTree_2", "q/DeadTree_3"], 45, Vector2(5.0, 8.0), Vector2(0.25, 0.45), true, rng, 4.0, 1.2, true, 0.08)
	_grupo(["q/Rock_Medium_1", "q/Rock_Medium_2", "q/Rock_Medium_3", "q/Pebble_Round_1", "q/Pebble_Round_2"], 90, Vector2(0.5, 1.2), Vector2(2.0, 2.0), true, rng, 0.0, 1.0, true, 0.08)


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


# ---------- chuva e enxurrada ----------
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


# ---------- prévia do plantio ----------
func _toque(pos: Vector2) -> void:
	if fase != Fase.AGIR or tela != "jogo":
		return
	var sem := _semente_tocada(pos)
	if sem:
		_colhe(sem)
		return
	var hit: Variant = _acha_chao(camera.project_ray_origin(pos), camera.project_ray_normal(pos))
	if hit == null:
		return
	_confirma_plantio(Vector2(hit.x, hit.z))


# ---------- câmera ----------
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


# ---------- identidade visual: fontes, cores e ícones ----------
# Fontes do site do lab (Google Fonts, licença OFL): Bricolage Grotesque nos letreiros e números, Fira Sans no texto.
# Ícones: Lucide (licença ISC), como fonte. Tudo em assets/fontes/, com as licenças ao lado.
const COR_TINTA := Color("1d1c24")
const COR_PAINEL := Color(0.08, 0.08, 0.1, 0.8)
const COR_AMARELO := Color("f9c418")
const COR_OURO := Color("ffcf33")
const COR_CREME := Color("f6efe0")
const COR_AZUL := Color("2f86c9")
const COR_BARRO := Color("a8672c")
const COR_APAGADO := Color("6e6a72")
const SH_LETREIRO := preload("res://shaders/letreiro.gdshader")
const IC := {"semente": "", "muda": "", "capim": "", "chuva": "", "chuva_forte": "",
	"garoa": "", "rio": "", "fundo": "", "casa": "", "estrela": "", "menu": "",
	"jogar": "", "ajuda": "", "de_novo": "", "cadeado": "", "voltar": ""}

var f_titulo: FontVariation
var f_ui: FontVariation
var f_espacada: FontVariation
var f_texto: Font
var f_icone: Font
var tema: Theme
var letreiro: Control
var lbl_previsao: Label
var ic_previsao: Label
var casas_ic: Array = []
var tile_capim: Button
var tile_muda: Button
var banner: PanelContainer
var fim_marcas: Array = [false, false, false]
var fim_icones: Array = []
var ferr_box: HBoxContainer
var dir_box: VBoxContainer
var esc_letreiro := 1.0
var largura_ini := 1280.0
var estreita_ini := false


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


func _monta_letreiro() -> Control:
	var vb := VBoxContainer.new()
	vb.add_theme_constant_override("separation", -52)
	vb.alignment = BoxContainer.ALIGNMENT_CENTER
	vb.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var l1 := _linha_letreiro("RESTAURAR", 112, Color("fffaf0"), Color("f2d98a"))
	var l2 := _linha_letreiro("O VALE", 140, Color("ffe066"), Color("f08a24"))
	l1.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	l2.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	vb.add_child(l1)
	vb.add_child(l2)
	return vb


## Tela de jogo, no jeito dos jogos de gestão: contadores com ícone, metas com barra fina, ferramentas embaixo.
func _interface() -> void:
	var cl := CanvasLayer.new()
	add_child(cl)
	hud = Control.new()
	hud.set_anchors_preset(Control.PRESET_FULL_RECT)
	hud.mouse_filter = Control.MOUSE_FILTER_IGNORE
	hud.theme = tema
	cl.add_child(hud)
	# no alto, à esquerda: sementes e previsão
	var esq := VBoxContainer.new()
	esq.position = Vector2(16, 16)
	esq.add_theme_constant_override("separation", 8)
	esq.mouse_filter = Control.MOUSE_FILTER_IGNORE
	hud.add_child(esq)
	var ps := PanelContainer.new()
	ps.add_theme_stylebox_override("panel", _caixa())
	ps.mouse_filter = Control.MOUSE_FILTER_IGNORE
	ps.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN
	var hs := HBoxContainer.new()
	hs.add_theme_constant_override("separation", 10)
	hs.add_child(_icone("semente", 34, COR_OURO))
	lbl_mudas = _txt("", 38, COR_CREME, f_ui)
	hs.add_child(lbl_mudas)
	hs.add_child(_txt("sementes", 17, Color("cfc8b8")))
	(hs.get_child(2) as Label).vertical_alignment = VERTICAL_ALIGNMENT_BOTTOM
	ps.add_child(hs)
	esq.add_child(ps)
	var pp := PanelContainer.new()
	pp.add_theme_stylebox_override("panel", _caixa(COR_PAINEL, 14, Color(1, 1, 1, 0.1), 12))
	pp.mouse_filter = Control.MOUSE_FILTER_IGNORE
	pp.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN
	var hp := HBoxContainer.new()
	hp.add_theme_constant_override("separation", 8)
	ic_previsao = _icone("chuva", 22, Color("9fd0f5"))
	hp.add_child(ic_previsao)
	lbl_previsao = _txt("", 17, COR_CREME, f_ui)
	hp.add_child(lbl_previsao)
	pp.add_child(hp)
	esq.add_child(pp)
	lbl_titulo = lbl_previsao
	# no alto, ao centro: a frase
	banner = PanelContainer.new()
	banner.add_theme_stylebox_override("panel", _caixa(Color(0.08, 0.08, 0.1, 0.72), 22, Color(1, 1, 1, 0.08), 18))
	banner.set_anchors_preset(Control.PRESET_CENTER_TOP)
	banner.grow_horizontal = Control.GROW_DIRECTION_BOTH
	banner.offset_top = 16
	banner.mouse_filter = Control.MOUSE_FILTER_IGNORE
	lbl_frase = _txt("", 21, Color.WHITE)
	lbl_frase.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	lbl_frase.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	lbl_frase.custom_minimum_size = Vector2(520, 0)
	banner.add_child(lbl_frase)
	hud.add_child(banner)
	# no alto, à direita: menu e metas (rio, fundo do rio, vila)
	var dir := VBoxContainer.new()
	dir.set_anchors_preset(Control.PRESET_TOP_RIGHT)
	dir.grow_horizontal = Control.GROW_DIRECTION_BEGIN
	dir.offset_right = -16
	dir.offset_top = 84
	dir.add_theme_constant_override("separation", 8)
	dir.alignment = BoxContainer.ALIGNMENT_END
	hud.add_child(dir)
	btn_menu = _botao_ic("menu", "", func(): _mostra_tela("pausa"), Color(0.08, 0.08, 0.1, 0.8), COR_CREME, 22)
	btn_menu.custom_minimum_size = Vector2(56, 56)
	btn_menu.set_anchors_preset(Control.PRESET_TOP_RIGHT)
	btn_menu.grow_horizontal = Control.GROW_DIRECTION_BEGIN
	btn_menu.offset_right = -16
	btn_menu.offset_top = 16
	hud.add_child(btn_menu)
	dir_box = dir
	var pm := PanelContainer.new()
	pm.add_theme_stylebox_override("panel", _caixa())
	pm.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var vm := VBoxContainer.new()
	vm.add_theme_constant_override("separation", 6)
	pm.add_child(vm)
	var l_rio := HBoxContainer.new()
	l_rio.add_theme_constant_override("separation", 8)
	l_rio.add_child(_icone("rio", 20, Color("7cc4f2")))
	lbl_rio = _txt("", 15, COR_CREME, f_ui)
	l_rio.add_child(lbl_rio)
	vm.add_child(l_rio)
	var faixa := HBoxContainer.new()
	faixa.add_theme_constant_override("separation", 2)
	for t in TRECHOS:
		var c := ColorRect.new()
		c.custom_minimum_size = Vector2(13, 12)
		faixa.add_child(c)
		regua.append(c)
	vm.add_child(faixa)
	var l_fundo := HBoxContainer.new()
	l_fundo.add_theme_constant_override("separation", 8)
	l_fundo.add_child(_icone("fundo", 20, Color("d9a46a")))
	l_fundo.add_child(_txt("Terra no fundo do rio", 15, COR_CREME, f_ui))
	vm.add_child(l_fundo)
	barra_fundo = ProgressBar.new()
	barra_fundo.min_value = 0.0
	barra_fundo.max_value = 1.0
	barra_fundo.show_percentage = false
	barra_fundo.custom_minimum_size = Vector2(0, 12)
	var fbg := StyleBoxFlat.new()
	fbg.bg_color = Color(1, 1, 1, 0.12)
	fbg.set_corner_radius_all(6)
	barra_fundo.add_theme_stylebox_override("background", fbg)
	vm.add_child(barra_fundo)
	var l_vila := HBoxContainer.new()
	l_vila.add_theme_constant_override("separation", 6)
	lbl_vila = _txt("Vila", 15, COR_CREME, f_ui)
	l_vila.add_child(lbl_vila)
	for k in CASAS:
		var ic := _icone("casa", 24, COR_CREME)
		casas_ic.append(ic)
		l_vila.add_child(ic)
	vm.add_child(l_vila)
	dir.add_child(pm)
	# embaixo, ao centro: as ferramentas (com o custo em sementes)
	var ferr := HBoxContainer.new()
	ferr_box = ferr
	ferr.add_theme_constant_override("separation", 12)
	ferr.set_anchors_preset(Control.PRESET_CENTER_BOTTOM)
	ferr.grow_horizontal = Control.GROW_DIRECTION_BOTH
	ferr.grow_vertical = Control.GROW_DIRECTION_BEGIN
	ferr.offset_bottom = -16
	tile_capim = _ferramenta("capim", "Capim", CUSTO_CAPIM)
	tile_muda = _ferramenta("muda", "Muda", CUSTO_MUDA)
	btn_capim = tile_capim
	btn_muda = tile_muda
	ferr.add_child(tile_capim)
	ferr.add_child(tile_muda)
	hud.add_child(ferr)
	# embaixo, à direita: Chover (e "Tentar de novo" depois de resultado ruim)
	var vd := VBoxContainer.new()
	vd.add_theme_constant_override("separation", 10)
	vd.set_anchors_preset(Control.PRESET_BOTTOM_RIGHT)
	vd.grow_horizontal = Control.GROW_DIRECTION_BEGIN
	vd.grow_vertical = Control.GROW_DIRECTION_BEGIN
	vd.offset_right = -16
	vd.offset_bottom = -16
	btn_de_novo = _botao_ic("de_novo", "Tentar de novo", tentar_de_novo, Color(0.93, 0.93, 0.95, 0.95), COR_TINTA, 18)
	btn_chover = _botao_ic("chuva", "Chover", chover, COR_AZUL, Color.WHITE, 28)
	btn_chover.custom_minimum_size = Vector2(190, 84)
	vd.add_child(btn_de_novo)
	vd.add_child(btn_chover)
	hud.add_child(vd)
	if args.has("fps"):
		lbl_fps = _txt("", 18, Color.WHITE)
		lbl_fps.set_anchors_preset(Control.PRESET_CENTER_BOTTOM)
		lbl_fps.offset_bottom = -130
		hud.add_child(lbl_fps)
	_seta()
	seta.visible = false


## Ferramenta: quadrado com ícone, nome e o custo num selo dourado.
func _ferramenta(chave: String, nome: String, custo: int) -> Button:
	var b := Button.new()
	b.focus_mode = Control.FOCUS_NONE
	b.custom_minimum_size = Vector2(112, 112)
	b.toggle_mode = false
	var vb := VBoxContainer.new()
	vb.set_anchors_preset(Control.PRESET_FULL_RECT)
	vb.alignment = BoxContainer.ALIGNMENT_CENTER
	vb.add_theme_constant_override("separation", 2)
	vb.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var ic := _icone(chave, 44, Color("a7e08a"))
	ic.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	vb.add_child(ic)
	var nl := _txt(nome, 18, COR_CREME, f_ui)
	nl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	vb.add_child(nl)
	b.add_child(vb)
	var selo := PanelContainer.new()
	var ss := StyleBoxFlat.new()
	ss.bg_color = COR_OURO
	ss.set_corner_radius_all(14)
	ss.content_margin_left = 8
	ss.content_margin_right = 8
	ss.content_margin_top = 2
	ss.content_margin_bottom = 2
	selo.add_theme_stylebox_override("panel", ss)
	selo.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var hs := HBoxContainer.new()
	hs.add_theme_constant_override("separation", 3)
	hs.add_child(_icone("semente", 15, COR_TINTA))
	hs.add_child(_txt(str(custo), 17, COR_TINTA, f_ui))
	selo.add_child(hs)
	selo.position = Vector2(66, -10)
	b.add_child(selo)
	b.pressed.connect(func(): _escolhe(chave))
	return b


func _estilo_ferramenta(b: Button, selecionada: bool, pode: bool) -> void:
	var borda := COR_AMARELO if selecionada else Color(1, 1, 1, 0.12)
	var s := _caixa(Color(0.08, 0.08, 0.1, 0.86) if pode else Color(0.2, 0.2, 0.22, 0.7), 20, borda, 8)
	s.set_border_width_all(4 if selecionada else 1)
	for k in ["normal", "hover", "pressed", "disabled"]:
		b.add_theme_stylebox_override(k, s)
	b.add_theme_stylebox_override("focus", StyleBoxEmpty.new())
	b.modulate = Color(1, 1, 1, 1.0 if pode else 0.55)


func _escolhe(f: String) -> void:
	ferramenta = f
	_frase("Capim: 1 semente. Cobre o chão na hora, mas segura pouca terra." if f == "capim" else "Muda: 3 sementes. Leva dois anos para crescer, segura muita terra e depois dá sementes.")
	_atualiza_hud()


# ---------- telas: inicial, como jogar, missões, pausa, fim ----------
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


func _telas() -> void:
	largura_ini = get_viewport().get_visible_rect().size.x
	estreita_ini = largura_ini < 700.0
	var cl := CanvasLayer.new()
	cl.layer = 10
	add_child(cl)
	# tela inicial: o letreiro direto sobre o vale, sem caixa
	var vb := _tela_base("inicio", false, 0.55)
	var sub := _txt("GEOGRAFIA · 6º ANO", 18, Color("e8dcc0"), f_espacada)
	sub.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	sub.add_theme_color_override("font_shadow_color", Color(0, 0, 0, 0.6))
	sub.add_theme_constant_override("shadow_offset_y", 2)
	vb.add_child(sub)
	letreiro = _monta_letreiro()
	vb.add_child(letreiro)
	var frase := _txt("Colha sementes, plante e segure a terra antes da chuva.", 23, COR_CREME)
	frase.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	frase.custom_minimum_size = Vector2(minf(620.0, largura_ini - 48.0), 0)
	frase.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	frase.add_theme_color_override("font_shadow_color", Color(0, 0, 0, 0.7))
	frase.add_theme_constant_override("shadow_offset_y", 2)
	vb.add_child(frase)
	var esp := Control.new()
	esp.custom_minimum_size = Vector2(0, 2)
	vb.add_child(esp)
	var bj := _botao_ic("jogar", "Jogar", func(): _mostra_tela("missoes"), COR_AMARELO, COR_TINTA, 30)
	bj.custom_minimum_size = Vector2(280, 78)
	vb.add_child(_centro(bj))
	var bc := _botao_ic("ajuda", "Como jogar", func(): _mostra_tela("como"), Color(0.08, 0.08, 0.1, 0.7), COR_CREME, 20)
	bc.custom_minimum_size = Vector2(220, 56)
	vb.add_child(_centro(bc))
	# como jogar
	vb = _tela_base("como")
	vb.add_child(_titulo_tela("Como jogar"))
	for par in [["semente", COR_OURO, "Toque nas sementes douradas para colher."],
			["muda", Color("a7e08a"), "Escolha Capim ou Muda e toque no chão para plantar."],
			["chuva", Color("9fd0f5"), "Veja a previsão e aperte Chover."],
			["fundo", Color("d9a46a"), "A terra que a chuva leva enche o fundo do rio."],
			["casa", COR_CREME, "Rio raso transborda e alaga a vila."]]:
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
	var meta := _txt("Meta: em 12 anos, rio limpo e vila a salvo.", 22, COR_AMARELO, f_ui)
	meta.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	meta.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	meta.custom_minimum_size = Vector2(minf(520.0, largura_ini - 90.0), 0)
	vb.add_child(meta)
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
	linha_m.add_child(_cartao(1, "Plantar", est1, true, ""))
	linha_m.add_child(_cartao(2, "Cercar", 0, false, "Ganhe 1 estrela na missão 1" if est1 < 1 else "Chega na próxima versão"))
	linha_m.add_child(_cartao(3, "A enchente", 0, false, "Ganhe 1 estrela na missão 2"))
	vb.add_child(_centro(_botao_ic("voltar", "Voltar", func(): _mostra_tela("inicio"), COR_AMARELO, COR_TINTA, 20)))
	# pausa
	vb = _tela_base("pausa")
	vb.add_child(_titulo_tela("Pausa"))
	for par in [["jogar", "Continuar", func(): _mostra_tela("jogo")], ["de_novo", "Recomeçar a missão", _recomeca], ["voltar", "Missões", _vai_missoes]]:
		var b := _botao_ic(par[0], par[1], par[2], COR_AMARELO, COR_TINTA, 21)
		b.custom_minimum_size = Vector2(300, 60)
		vb.add_child(_centro(b))
	# fim da missão
	vb = _tela_base("fim")
	fim_titulo = _titulo_tela("")
	fim_titulo.add_theme_font_size_override("font_size", 56)
	vb.add_child(fim_titulo)
	var estrelas := HBoxContainer.new()
	estrelas.add_theme_constant_override("separation", 8 if estreita_ini else 26)
	estrelas.alignment = BoxContainer.ALIGNMENT_CENTER
	vb.add_child(estrelas)
	for txt in ["Rio limpo", "Vila a salvo", "Sobraram sementes"]:
		var col := VBoxContainer.new()
		col.alignment = BoxContainer.ALIGNMENT_CENTER
		var ic := _icone("estrela", 64, COR_APAGADO)
		ic.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		ic.pivot_offset = Vector2(32, 40)
		col.add_child(ic)
		var l := _txt(txt, 17, COR_CREME, f_ui)
		l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		if estreita_ini:
			l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
			l.custom_minimum_size = Vector2(96, 0)
		col.add_child(l)
		estrelas.add_child(col)
		fim_icones.append(ic)
	fim_frase = _txt("", 20, Color("e8dcc0"))
	fim_frase.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	fim_frase.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	fim_frase.custom_minimum_size = Vector2(minf(520.0, largura_ini - 90.0), 0)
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


## Cartão de missão: número grande, nome e estrelas (ou cadeado e o que falta para abrir).
func _cartao(n: int, nome: String, estrelas: int, aberta: bool, falta: String) -> Button:
	var b := Button.new()
	b.focus_mode = Control.FOCUS_NONE
	b.custom_minimum_size = Vector2(108, 190) if estreita_ini else Vector2(190, 230)
	var fundo := Color(0.16, 0.15, 0.2, 0.95) if aberta else Color(0.12, 0.12, 0.14, 0.8)
	var borda := COR_AMARELO if aberta else Color(1, 1, 1, 0.08)
	for k in ["normal", "hover", "pressed", "disabled"]:
		var s := _caixa(fundo.lightened(0.06) if k == "hover" and aberta else fundo, 20, borda, 12)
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
	var nl := _txt(nome, 22, COR_CREME if aberta else Color("9a96a0"), f_ui)
	nl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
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
		var fl := _txt(falta, 15, Color("9a96a0"))
		fl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		fl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		fl.custom_minimum_size = Vector2(88 if estreita_ini else 150, 0)
		if estreita_ini:
			fl.add_theme_font_size_override("font_size", 13)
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
		# o letreiro entra com um pulinho
		letreiro.pivot_offset = letreiro.size / 2.0
		letreiro.scale = Vector2.ONE * 0.8 * esc_letreiro
		letreiro.modulate.a = 0.0
		var tw := create_tween()
		tw.tween_property(letreiro, "scale", Vector2.ONE * esc_letreiro, 0.6).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
		tw.parallel().tween_property(letreiro, "modulate:a", 1.0, 0.35)
	if n == "fim":
		# as estrelas ganhas acendem uma de cada vez
		for k in 3:
			var ic: Label = fim_icones[k]
			ic.add_theme_color_override("font_color", COR_OURO if fim_marcas[k] else COR_APAGADO)
			ic.scale = Vector2.ONE * (0.2 if fim_marcas[k] else 1.0)
			if fim_marcas[k]:
				var tw := create_tween()
				tw.tween_interval(0.35 + 0.3 * k)
				tw.tween_property(ic, "scale", Vector2.ONE, 0.45).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	if n == "jogo" and coach < 2 and ano == 1:
		# a câmera volta ao ângulo inicial (nas telas de menu ela gira devagar)
		yaw_alvo = deg_to_rad(-35.0)
		yaw = yaw_alvo
	if n == "jogo" and coach == 0 and ano == 1:
		_frase("A mata do vale foi derrubada. Toque nas sementes douradas para colher.")


func _abre_missao(disponivel: bool) -> void:
	if not disponivel:
		return
	if plantios_total > 0 or ano > 1 or fase == Fase.FIM:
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


## A seta dos primeiros segundos: aponta para a encosta, rio acima.
func _seta() -> void:
	seta = Node3D.new()
	var alvo_p := Vector2(-30.0, 8.0)
	seta.position = Vector3(alvo_p.x, altura(alvo_p.x, alvo_p.y) + 0.5, alvo_p.y)

	add_child(seta)
	# a etiqueta é 2D, no estilo do resto da tela, e segue o ponto da encosta
	dica = PanelContainer.new()
	var sd := _caixa(COR_AMARELO, 18, Color(0, 0, 0, 0), 14)
	dica.add_theme_stylebox_override("panel", sd)
	dica.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var hd := HBoxContainer.new()
	hd.add_theme_constant_override("separation", 8)
	hd.add_child(_icone("muda", 24, COR_TINTA))
	hd.add_child(_txt("Toque aqui para plantar", 19, COR_TINTA, f_ui))
	dica.add_child(hd)
	dica.visible = false
	hud.add_child(dica)


func _escala_interface() -> void:
	var s := Vector2(get_window().size)
	var f := minf(maxf(1.0, minf(s.x, s.y) / 600.0), s.x / 400.0)
	if absf(get_tree().root.content_scale_factor - f) > 0.01:
		get_tree().root.content_scale_factor = f
	_arranja(s / f)


## Tela estreita (celular em pé): a faixa da mensagem desce para baixo dos contadores e as ferramentas vão para a
## esquerda, longe do Chover.
func _arranja(tam: Vector2) -> void:
	if ferr_box == null:
		return
	var em_pe := tam.x < 700.0          # celular em pé
	var estreita := tam.x < 1000.0      # celular deitado, tablet pequeno
	ferr_box.set_anchors_preset(Control.PRESET_BOTTOM_LEFT if estreita else Control.PRESET_CENTER_BOTTOM)
	ferr_box.grow_horizontal = Control.GROW_DIRECTION_END if estreita else Control.GROW_DIRECTION_BOTH
	ferr_box.grow_vertical = Control.GROW_DIRECTION_BEGIN
	ferr_box.offset_left = 16 if estreita else 0
	ferr_box.offset_right = 0
	ferr_box.offset_top = 0
	ferr_box.offset_bottom = -16
	dir_box.offset_top = 136 if em_pe else 84
	# a faixa da mensagem: no alto ao centro (larga), embaixo dos contadores (deitada) ou no meio (em pé)
	if estreita and not em_pe:
		banner.set_anchors_preset(Control.PRESET_TOP_LEFT)
		banner.grow_horizontal = Control.GROW_DIRECTION_END
		banner.offset_left = 16
		banner.offset_top = 140
		lbl_frase.custom_minimum_size = Vector2(minf(520.0, tam.x - 370.0), 0)
	else:
		banner.set_anchors_preset(Control.PRESET_CENTER_TOP)
		banner.grow_horizontal = Control.GROW_DIRECTION_BOTH
		banner.offset_left = 0
		banner.offset_top = 300 if em_pe else 16
		lbl_frase.custom_minimum_size = Vector2(minf(520.0, tam.x - 72.0), 0)
	banner.offset_right = 0
	for c in regua:
		c.custom_minimum_size.x = 9 if em_pe else 13
	var lado := 92.0 if estreita else 112.0
	for t in [tile_capim, tile_muda]:
		t.custom_minimum_size = Vector2(lado, lado)
		(t.get_child(1) as Control).position = Vector2(lado - 46.0, -10)
	btn_chover.custom_minimum_size = Vector2(150, 76) if estreita else Vector2(190, 84)
	esc_letreiro = minf(1.0, (tam.x - 40.0) / 540.0)


func _frase(txt: String) -> void:
	lbl_frase.text = txt
	banner.visible = txt != ""
	# a faixa da mensagem dá um pulinho quando muda
	banner.pivot_offset = banner.size / 2.0
	banner.scale = Vector2.ONE * 0.94
	create_tween().tween_property(banner, "scale", Vector2.ONE, 0.25).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)


func _atualiza_hud() -> void:
	var v := _previsao()
	ic_previsao.text = IC["garoa"] if v < 0.9 else (IC["chuva"] if v < 1.15 else IC["chuva_forte"])
	lbl_previsao.text = "Ano %d de %d  ·  chuva %s" % [ano, ANOS, _nome_previsao()]
	lbl_mudas.text = str(mudas)
	lbl_rio.text = "Rio limpo: %d de %d trechos" % [_trechos_limpos(), TRECHOS]
	for k in CASAS:
		var ic: Label = casas_ic[k]
		var salva := k < casas
		ic.add_theme_color_override("font_color", COR_CREME if salva else Color("c2553a"))
		ic.modulate.a = 1.0 if salva else 0.6
	barra_fundo.value = clampf(assoreamento, 0.0, 1.0)
	var cheio := StyleBoxFlat.new()
	cheio.bg_color = Color("b07a3c") if assoreamento < 0.65 else Color("e0503a")
	cheio.set_corner_radius_all(6)
	barra_fundo.add_theme_stylebox_override("fill", cheio)
	for par in [[tile_capim, "capim", CUSTO_CAPIM], [tile_muda, "muda", CUSTO_MUDA]]:
		var b: Button = par[0]
		var pode: bool = fase == Fase.AGIR and mudas >= int(par[2])
		_estilo_ferramenta(b, ferramenta == par[1], pode)
		b.disabled = fase != Fase.AGIR
	btn_chover.visible = fase != Fase.FIM
	btn_chover.disabled = fase != Fase.AGIR
	btn_de_novo.visible = ultimo_ruim and fase == Fase.AGIR and not foto_antes.is_empty()


# ---------- laço ----------
func _process(dt: float) -> void:
	dt = minf(dt, 0.25)
	tempo += dt
	RenderingServer.global_shader_parameter_set("agora", tempo)
	var mv := Vector2.ZERO
	if Input.is_key_pressed(KEY_W) or Input.is_key_pressed(KEY_UP): mv.y += 1
	if Input.is_key_pressed(KEY_S) or Input.is_key_pressed(KEY_DOWN): mv.y -= 1
	if Input.is_key_pressed(KEY_A) or Input.is_key_pressed(KEY_LEFT): mv.x += 1
	if Input.is_key_pressed(KEY_D) or Input.is_key_pressed(KEY_RIGHT): mv.x -= 1
	if mv != Vector2.ZERO:
		_arrasta(mv * 600.0 * dt)
	yaw = lerp_angle(yaw, yaw_alvo, 1.0 - exp(-6.0 * dt))
	dist = lerpf(dist, dist_alvo, 1.0 - exp(-6.0 * dt))
	pivo = pivo.lerp(pivo_alvo, 1.0 - exp(-12.0 * dt))
	tremor = maxf(0.0, tremor - dt)
	_posiciona_camera()
	# a chuva escurece a luz e volta ao normal
	var alvo_luz := 1.0 if fase == Fase.CHOVENDO else 1.7
	sol.light_energy = lerpf(sol.light_energy, alvo_luz, 1.0 - exp(-3.0 * dt))
	env.ambient_light_energy = lerpf(env.ambient_light_energy, 0.75 if fase == Fase.CHOVENDO else 0.9, 1.0 - exp(-3.0 * dt))
	var chovendo := fase == Fase.CHOVENDO
	chuva_v = move_toward(chuva_v, 1.0 if chovendo else 0.0, dt * (1.5 if chovendo else 0.25))   # a água some aos poucos depois da chuva
	molhado = move_toward(molhado, 1.0 if chovendo else 0.0, dt * (1.2 if chovendo else 0.15))
	mat_terreno.set_shader_parameter("chuva", chuva_v)
	mat_terreno.set_shader_parameter("molhado", molhado)
	if anel_t > 0.0:
		anel_t -= dt
		if anel_t <= 0.0:
			mat_terreno.set_shader_parameter("previa", Vector4(0, 0, RAIO_MUDA, 0.0))
	if dica:
		dica.visible = seta.visible and tela == "jogo" and not camera.is_position_behind(seta.global_position)
		if dica.visible:
			var sp := camera.unproject_position(seta.global_position) / get_tree().root.content_scale_factor
			dica.position = sp - Vector2(dica.size.x / 2.0, dica.size.y - 22.0 + 5.0 * sin(tempo * 4.0))
	for c in coletaveis:
		var by: float = c.get_meta("base_y")
		var fz: float = c.get_meta("fase")
		c.position.y = by + sin(tempo * 2.2 + fz) * 0.45
		c.rotation.y += dt * 1.5
		if coach == 0:
			c.scale = Vector3.ONE * (1.0 + 0.18 * sin(tempo * 6.0))
	if tela == "inicio" or tela == "como" or tela == "missoes":
		yaw_alvo += dt * 0.07
	# a onda de lama desce o rio, trecho a trecho, durante a chuva
	if frente_rio < TRECHOS + 2.0:
		frente_rio += dt * 4.5
		for t in TRECHOS:
			if t < frente_rio:
				turb_vis[t] = move_toward(turb_vis[t], turb[t], dt * 1.2)
		_envia_rio()
	for t in TRECHOS:
		var v := turb_vis[t]
		var k := v / SAIDA_LIMPA * 0.5 if v < SAIDA_LIMPA else 0.5 + (v - SAIDA_LIMPA)
		(regua[t] as ColorRect).color = Color("2f7fc0").lerp(Color("8a5a2b"), clampf(k, 0.0, 1.0))
	# primeiro ano guiado: o botão da vez pisca
	var pisca := 0.75 + 0.25 * sin(tempo * 6.0)
	var p_chover := pisca if (coach == 2 and fase == Fase.AGIR and tela == "jogo") else 1.0
	btn_chover.modulate = Color(p_chover, p_chover, p_chover, 1.0)
	if lbl_fps:
		lbl_fps.text = "%d FPS%s" % [Engine.get_frames_per_second(), " · leve" if LEVE else ""]
	if args.has("foto") and tempo > float(args.get("esperar", "5")):
		if DisplayServer.get_name() == "headless":   # testes sem tela: não há imagem para salvar
			get_tree().quit()
			return
		get_viewport().get_texture().get_image().save_png(args["foto"])
		args.erase("foto")
		get_tree().quit()
