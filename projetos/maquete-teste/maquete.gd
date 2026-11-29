extends Node3D
## Teste de estilo para o jogo Entregas: um bairro de 2 × 2 quadras como maquete de estudo.
## Prédios do Downtown City MegaKit (Quaternius, CC0) com os materiais trocados por materiais neutros de
## maquete (gesso, madeira clara, papelão); só as casas-alvo têm cor. Luz fixa de cima e desfoque de miniatura.
## Convenção: Norte = -Z, Leste = +X, 1 unidade = 1 metro.
## Uso: godot --path . -- --foto=arquivo.png [--yaw=graus] [--dist=m] [--elev=graus] [--esperar=s]

const D := "res://assets/downtown/"
const NOS := [-60.0, 0.0, 60.0]   # linhas das ruas (x e z)

var args := {}
var tempo := 0.0

# materiais de maquete
var m_gesso := _mat(Color("ece5d9"), 0.92)
var m_gesso2 := _mat(Color("e2d8c8"), 0.92)
var m_madeira := _mat(Color("d2b48c"), 0.8)
var m_vidro := _mat(Color("8f979a"), 0.35)
var m_rua := _mat(Color("8e8982"), 0.95)
var m_calcada := _mat(Color("d6cdbd"), 0.95)
var m_base := _mat(Color("c7a57a"), 0.75)
var m_alvo_a := _mat(Color("f9c418"), 0.7)
var m_alvo_b := _mat(Color("3e8fb0"), 0.7)


func _mat(c: Color, r: float) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_color = c
	m.roughness = r
	return m


func _ready() -> void:
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--"):
			var kv := a.substr(2).split("=", true, 1)
			args[kv[0]] = kv[1] if kv.size() > 1 else "1"
	_luz()
	_base()
	_ruas()
	_quadras()
	_camera()


func _luz() -> void:
	var sol := DirectionalLight3D.new()
	sol.rotation_degrees = Vector3(-62, -150, 0)   # alta, vinda do noroeste: sombras curtas e macias
	sol.light_energy = 1.35
	sol.light_color = Color("fff6ea")
	sol.shadow_enabled = true
	sol.shadow_blur = 2.5
	sol.directional_shadow_max_distance = 400.0
	add_child(sol)
	var env := Environment.new()
	env.background_mode = Environment.BG_COLOR
	env.background_color = Color("2b2a30")   # mesa escura em volta da maquete
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color = Color("f2ede4")
	env.ambient_light_energy = 0.55
	env.tonemap_mode = Environment.TONE_MAPPER_AGX
	env.ssao_enabled = true
	env.ssao_radius = 3.0
	env.ssao_intensity = 2.2
	env.adjustment_enabled = true
	env.adjustment_contrast = 1.06
	var we := WorldEnvironment.new()
	we.environment = env
	add_child(we)


func _base() -> void:
	# a tábua da maquete, com borda à vista (topo em y = 0)
	_caixa(Vector3(176, 3, 176), Vector3(0, -1.5, 0), m_base)


func _caixa(tam: Vector3, pos: Vector3, m: Material) -> void:
	var b := MeshInstance3D.new()
	var bm := BoxMesh.new()
	bm.size = tam
	b.mesh = bm
	b.position = pos
	b.material_override = m
	add_child(b)


func peca(nome: String, pos: Vector3, rot_graus: float, alvo: StandardMaterial3D = null) -> Node3D:
	var n := (load(D + nome + ".gltf") as PackedScene).instantiate() as Node3D
	add_child(n)
	n.position = pos
	n.rotation_degrees.y = rot_graus
	_troca_materiais(n, alvo)
	return n


## Cada material do pacote vira um material de maquete, escolhido pelo nome.
func _troca_materiais(n: Node, alvo: StandardMaterial3D) -> void:
	if n is MeshInstance3D:
		var mi := n as MeshInstance3D
		for i in mi.mesh.get_surface_count():
			var orig := mi.mesh.surface_get_material(i)
			var nome := (orig.resource_name if orig else "").to_lower()
			var m: Material = alvo if alvo else m_gesso
			if nome.contains("glass") or nome.contains("interior"):
				m = m_vidro
			elif nome.contains("trim") or nome.contains("metal"):
				m = m_madeira
			elif nome.contains("asphalt"):
				m = m_rua
			elif nome.contains("decal"):
				m = orig   # faixas da rua: mantém a textura original, só clareada
				if orig is BaseMaterial3D:
					var d := (orig as BaseMaterial3D).duplicate() as BaseMaterial3D
					d.albedo_color = Color(1.0, 0.98, 0.94, 0.8)
					m = d
			elif nome.contains("concrete") or nome.contains("marble"):
				m = m_calcada
			elif nome.contains("brick"):
				m = alvo if alvo else m_gesso
			elif nome.contains("dirt"):
				m = m_madeira
			mi.set_surface_override_material(i, m)
	for c in n.get_children():
		_troca_materiais(c, alvo)


func _ruas() -> void:
	# ruas em papelão cinza (faixas de 18 m) e quadras em placa clara de 0,25 m, como numa maquete de estudo
	for c in NOS:
		_caixa(Vector3(160, 0.04, 18), Vector3(0, 0.02, c), m_rua)
		_caixa(Vector3(18, 0.04, 160), Vector3(c, 0.02, 0), m_rua)
	for cx in [-30.0, 30.0]:
		for cz in [-30.0, 30.0]:
			_caixa(Vector3(42, 0.25, 42), Vector3(cx, 0.125, cz), m_calcada)


func _quadras() -> void:
	var n := 0
	for cx in [-30.0, 30.0]:
		for cz in [-30.0, 30.0]:
			# frente para a rua do sul (+z) e para a do norte (−z)
			peca("Building_Large_2", Vector3(cx - 8, 0.25, cz + 19), 0, m_alvo_a if n == 1 else null)
			peca("Building_Small_1", Vector3(cx + 12, 0.25, cz + 18), 0, m_alvo_b if n == 2 else null)
			peca("Building_Medium_2_001", Vector3(cx - 9, 0.25, cz - 18), 180)
			peca("Building_Small_1", Vector3(cx + 11, 0.25, cz - 17), 180)
			for p in [Vector3(cx + 2, 0.25, cz + 2), Vector3(cx - 4, 0.25, cz - 2), Vector3(cx + 6, 0.25, cz - 4)]:
				peca("Prop_Planter_Single", p, 0)
			n += 1


var camera: Camera3D
func _camera() -> void:
	camera = Camera3D.new()
	camera.fov = 24.0
	camera.far = 2000.0
	var yaw := deg_to_rad(float(args.get("yaw", "-30")))
	var el := deg_to_rad(float(args.get("elev", "48")))
	var dist := float(args.get("dist", "330"))
	var alvo := Vector3(0, 4, 0)
	camera.position = alvo + Vector3(sin(yaw), 0, cos(yaw)) * cos(el) * dist + Vector3.UP * sin(el) * dist
	add_child(camera)
	camera.look_at(alvo)
	var at := CameraAttributesPractical.new()   # desfoque de miniatura (tilt-shift)
	at.dof_blur_far_enabled = true
	at.dof_blur_far_distance = dist + 25.0
	at.dof_blur_far_transition = 90.0
	at.dof_blur_near_enabled = true
	at.dof_blur_near_distance = dist - 45.0
	at.dof_blur_near_transition = 60.0
	at.dof_blur_amount = 0.09
	camera.attributes = at


func _process(dt: float) -> void:
	tempo += dt
	if args.has("foto") and tempo > float(args.get("esperar", "4")):
		get_viewport().get_texture().get_image().save_png(args["foto"])
		args.erase("foto")
		get_tree().quit()
