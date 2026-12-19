-- Ache o norte no vale (P-6.6-L6): no pé da encosta oeste, no gramado entre a
-- clareira e a vila, o aluno acha o Norte pelo Sol. Com o relógio parado em cada passo e a órbita do Sol
-- inclinada 30 graus (perto da latitude do RS), ele vira o corpo e clica com a rosa
-- dos ventos; o jogo diz para onde ele olha. No primeiro acerto aparece no chão uma
-- rosa de blocos com as letras dos oito pontos. Passos: 1 manhã (braço direito para
-- o nascente), 2 Nordeste e meia-volta, 3 fim da tarde (Sol à esquerda), 4 palpite
-- do meio-dia, fim (pergunta). Bússola e minimapa saem da tela enquanto a atividade
-- está aberta. /restaurar tira a rosa e devolve o relógio, o céu e o minimapa.
-- Nenhum nome de aluno é guardado.

local V = vale_paisagem
local A = V.ativ
local floor, deg = math.floor, math.deg

local function log(msg)
	core.log("action", "[vale_paisagem] " .. msg)
end

A.NORTE = 60                -- etapa interna da atividade
local INCLINACAO = 30       -- graus; positivo põe o Sol ao norte ao meio-dia
local HORA = {manha = 7.5 / 24, tarde = 17 / 24, antes = 17.75 / 24, meio_dia = 0.5}
local CENTRO = {x = -80, z = 1}     -- centro da rosa: gramado entre a clareira e a vila

local function existe(...)
	for _, n in ipairs({...}) do
		if core.registered_nodes[n] or core.registered_items[n] then return n end
	end
	return select(1, ...)
end
local LA_CARDEAL = "mcl_wool:white"
local LA_COLATERAL = existe("mcl_wool:silver", "mcl_wool:grey")
local LA_CENTRO = "mcl_wool:black"
local LA_ACESA = "mcl_wool:yellow"

-- os oito pontos, no sentido do relógio a partir do Norte (Norte = +Z, Leste = +X)
local PONTOS = {
	{nome = "Norte", sigla = "N", dx = 0, dz = 1},
	{nome = "Nordeste", sigla = "NE", dx = 1, dz = 1},
	{nome = "Leste", sigla = "L", dx = 1, dz = 0},
	{nome = "Sudeste", sigla = "SE", dx = 1, dz = -1},
	{nome = "Sul", sigla = "S", dx = 0, dz = -1},
	{nome = "Sudoeste", sigla = "SO", dx = -1, dz = -1},
	{nome = "Oeste", sigla = "O", dx = -1, dz = 0},
	{nome = "Noroeste", sigla = "NO", dx = -1, dz = 1},
}
local N, NE, L, S_, SO, O, NO = 1, 2, 3, 5, 6, 7, 8

-- Para onde o jogador olha: um dos oito pontos (22,5 graus para cada lado)
local function setor(player)
	local az = (360 - deg(player:get_look_horizontal())) % 360
	return floor((az + 22.5) / 45) % 8 + 1
end

----------------------------------------------------------------------
-- Estado (só na memória)
----------------------------------------------------------------------
local S = {}
A.norte = S
local function zerar()
	S.passo = nil            -- 1, 2, 3, 4 ou "fim"
	S.al = {}                -- por jogador: manha, ne, meia, tarde, palpite
	S.rosa = false
	S.ne_aceso = false
	S.meio_dia = false
	S.antes = nil            -- relógio, céu e minimapa de antes
	S.num = {manha = 0, sol = 0, bracos = 0, ne = 0, troca_no = 0, meia = 0, tarde = 0, bracos_tarde = 0}
	S.palpites = {}
	S.resposta, S.votos = nil, nil
end
zerar()

local function al(nome)
	S.al[nome] = S.al[nome] or {}
	return S.al[nome]
end

----------------------------------------------------------------------
-- Textos
----------------------------------------------------------------------
local TX = {
	["6"] = {
		passo1 = "O Sol acabou de nascer. Abra o braço direito para ele, olhe para a frente e clique com a rosa dos ventos.",
		passo2 = "Use a rosa no chão. Vire-se para o Nordeste e clique.",
		meia = "Agora dê meia-volta e clique: para onde você olha?",
		passo3 = "Fim da tarde: o Sol está se pondo. Fique com ele à sua esquerda e clique.",
		passo4 = "Para onde vai estar o Sol ao meio-dia? Vire-se para esse lado do céu e clique.",
		passo4_ja = "Meio-dia. Olhe onde o Sol está.",
		manha_ok = "Isso: você olha para o Norte. O Sol está à sua direita, no Leste. Atrás fica o Sul; à "
			.. "esquerda, o Oeste. A rosa no chão mostra os oito pontos.",
		sol = "Você está olhando para o Sol: ali é o Leste, o nascente. Abra o braço direito para ele e olhe para a frente.",
		bracos = "O Sol ficou à sua esquerda: você abriu o braço esquerdo e está olhando para o Sul.",
		costas = "O Sol ficou às suas costas: você olha para o Oeste, o poente. Abra o braço direito para o Sol.",
		quase = "Você olha para o %s. Gire o corpo até o Sol ficar bem ao lado do seu braço direito.",
		ne_ok = "Isso: o Nordeste, entre o Norte e o Leste. A vila fica a nordeste de você.",
		troca_no = "Aí é o Noroeste, entre o Norte e o Oeste. O Nordeste fica entre o Norte e o Leste, o lado em que o Sol nasceu.",
		colateral = "Você olha para o %s. O Nordeste fica entre o Norte e o Leste: olhe as letras da rosa no chão.",
		meia_ok = "Você olha para o Sudoeste. A vila continua a nordeste: a rosa não girou, quem girou foi você. "
			.. "O que estava à frente agora está atrás.",
		ainda_ne = "Você ainda olha para o Nordeste. Dê meia-volta: vire-se para trás.",
		meia_outro = "Você olha para o %s. Meia-volta é virar para trás, até a vila ficar às suas costas.",
		tarde_ok = "Isso: o Sol se põe no Oeste, à sua esquerda, e você olha de novo para o Norte, para a mesma letra N.",
		sol_tarde = "Você está olhando para o Sol: ali é o Oeste, o poente. Deixe-o à sua esquerda e olhe para a frente.",
		bracos_tarde = "O Sol está à sua direita: assim você olha para o Sul. De tarde o Sol está no Oeste, o poente: "
			.. "deixe-o à esquerda.",
		costas_tarde = "O Sol ficou às suas costas: você olha para o Leste. Deixe o Sol à sua esquerda.",
		quase_tarde = "Você olha para o %s. Gire o corpo até o Sol ficar bem ao lado do seu braço esquerdo.",
		palpite = "Palpite anotado: %s. Espere o relógio chegar ao meio-dia.",
		palpite_norte = "Você apostou no Norte, e o Sol está lá: alto, do lado norte do céu. No sul do Brasil, ao "
			.. "meio-dia, ele fica para o norte, e a sombra aponta para o sul.",
		palpite_cima = "Você apostou que ele estaria a pino, bem em cima. Ele está alto, mas do lado norte do céu. "
			.. "No sul do Brasil, ao meio-dia, a sombra aponta para o sul.",
		palpite_outro = "Você apostou no %s. O Sol está do lado norte do céu: no sul do Brasil, ao meio-dia, ele fica "
			.. "para o norte, e a sombra aponta para o sul.",
		meio_olha = "Você olha para o %s. Ao meio-dia o Sol fica do lado norte do céu.",
		pergunta = "Uma pessoa vê o Sol nascer à sua esquerda. Para onde ela olha?",
		op_a = "Para o Norte", op_b = "Para o Sul", op_c = "Para o Leste", op_d = "Para o Oeste",
		r_a = "O Norte fica à frente de quem abre o braço direito para o nascente. Com o Sol à esquerda, é o "
			.. "contrário: ela olha para o Sul.",
		r_b = "Certo. Com o nascente, o Leste, à esquerda, ela olha para o Sul.",
		r_c = "Ela olharia para o Leste se o Sol nascesse à frente dela. Com o Sol à esquerda, ela olha para o Sul.",
		r_d = "O Oeste é o poente, o lado em que o Sol se põe. Com o nascente à esquerda, ela olha para o Sul.",
		conclusao = "Quem abre o braço direito para onde o Sol nasce fica com o Norte à frente, o Sul atrás e o "
			.. "Oeste à esquerda.",
	},
	em = {
		manha_ok = "Isso: Norte geográfico à frente. O nascente, a Leste, está à sua direita; o Sul atrás; o Oeste, "
			.. "o poente, à esquerda. A rosa no chão mostra os pontos cardeais e colaterais.",
		palpite_norte = "Você apostou no Norte, e o Sol está lá. A cerca de 30° S, ao meio-dia o Sol fica do lado "
			.. "norte do céu o ano inteiro, e a sombra aponta para o sul.",
		palpite_cima = "Você apostou no Sol a pino. A cerca de 30° S, fora da zona tropical, ele nunca chega a pino: "
			.. "ao meio-dia fica do lado norte, e a sombra aponta para o sul.",
		palpite_outro = "Você apostou no %s. A cerca de 30° S, ao meio-dia o Sol fica do lado norte do céu o ano "
			.. "inteiro, e a sombra aponta para o sul.",
	},
}
local function tx(c)
	return TX[A.serie][c] or TX["6"][c] or c
end

----------------------------------------------------------------------
-- Céu, relógio e minimapa
----------------------------------------------------------------------
local function ceu_de(player)
	player:set_sky({body_orbit_tilt = INCLINACAO})
	player:set_clouds({density = 0})   -- céu limpo: o Sol é a referência
	player:hud_set_flags({minimap = false, minimap_radar = false})
end

local function guardar_antes()
	if S.antes then return end
	S.antes = {hora = core.get_timeofday(), tilt = {}, nuvens = {}}
	for _, p in ipairs(core.get_connected_players()) do
		S.antes.tilt[p:get_player_name()] = p:get_sky(true).body_orbit_tilt
		S.antes.nuvens[p:get_player_name()] = p:get_clouds().density
	end
end

local function devolver()
	if not S.antes then return end
	core.set_timeofday(S.antes.hora)
	for _, p in ipairs(core.get_connected_players()) do
		local t = S.antes.tilt[p:get_player_name()]
		p:set_sky({body_orbit_tilt = t or 0})
		p:set_clouds({density = S.antes.nuvens[p:get_player_name()] or 0.4})
		p:hud_set_flags({minimap = true})
	end
	S.antes = nil
	log("norte: relógio, céu e minimapa devolvidos")
end

local function ceu_limpo()
	if mcl_weather and mcl_weather.change_weather then
		mcl_weather.change_weather("none", nil, "vale_paisagem")
	end
end

----------------------------------------------------------------------
-- A rosa dos ventos de blocos, no gramado ao lado da clareira (restaurável)
----------------------------------------------------------------------
local function chao(x, z)
	for y = 70, 0, -1 do
		local d = core.registered_nodes[core.get_node({x = x, y = y, z = z}).name]
		if d and d.walkable and not (d.groups and d.groups.leaves) then return y end
	end
	return 20
end

local function por(x, y, z, nome)
	local p = {x = x, y = y, z = z}
	if A.ler(p).name == nome then return end
	A.guardar_e_por(p, nome)
end

-- Tira capim e flores sem acionar o que eles fazem ao sumir (a flor alta apagaria a
-- outra metade sem guardá-la); o bloco original fica guardado para o /restaurar.
local function tirar(x, y, z)
	local p = {x = x, y = y, z = z}
	local n = A.ler(p)
	if n.name == "air" then return end
	local h = core.hash_node_position(p)
	if not A.trocados[h] then A.trocados[h] = {name = n.name, param2 = n.param2} end
	core.swap_node(p, {name = "air"})
end

-- troca o chão (depois de tirar o que está em cima)
local function pintar(x, z, nome)
	local g = chao(x, z)
	for y = g + 3, g + 1, -1 do tirar(x, y, z) end
	por(x, g, z, nome)
end

local function braco(i, la)
	local p = PONTOS[i]
	local tam = (p.dx ~= 0 and p.dz ~= 0) and 3 or 4
	for k = 1, tam do pintar(CENTRO.x + p.dx * k, CENTRO.z + p.dz * k, la) end
end

local function montar_rosa()
	if S.rosa then return end
	S.rosa = true
	core.load_area({x = CENTRO.x - 8, y = 0, z = CENTRO.z - 8}, {x = CENTRO.x + 8, y = 70, z = CENTRO.z + 8})
	pintar(CENTRO.x, CENTRO.z, LA_CENTRO)
	for i, p in ipairs(PONTOS) do
		local colateral = p.dx ~= 0 and p.dz ~= 0
		braco(i, colateral and LA_COLATERAL or LA_CARDEAL)
		local k = colateral and 4 or 5
		local x, z = CENTRO.x + p.dx * k, CENTRO.z + p.dz * k
		local y = chao(x, z) + 1
		for yy = y + 2, y, -1 do tirar(x, yy, z) end
		por(x, y, z, "air")   -- guarda o lugar: o /restaurar tira a placa
		V.placa_em({x = x, y = y, z = z}, -p.dx, -p.dz, p.sigla)
	end
	log("norte: rosa dos ventos montada ao lado da clareira")
end

local function acender_ne()
	if S.ne_aceso then return end
	S.ne_aceso = true
	braco(NE, LA_ACESA)
end

----------------------------------------------------------------------
-- O clique com a rosa dos ventos
----------------------------------------------------------------------
local function alunos()
	local lista = {}
	for _, p in ipairs(core.get_connected_players()) do
		if not core.check_player_privs(p, {professor = true}) then table.insert(lista, p) end
	end
	if #lista == 0 then lista = core.get_connected_players() end
	return lista
end

local function chegar_meio_dia()
	if S.meio_dia then return end
	S.meio_dia = true
	core.set_timeofday(HORA.meio_dia)
	A.frase_todos(tx("passo4_ja"))
	for _, p in ipairs(core.get_connected_players()) do
		local a = al(p:get_player_name())
		if a.palpite then
			local txt
			if a.palpite == "cima" then txt = tx("palpite_cima")
			elseif a.palpite == N then txt = tx("palpite_norte")
			else txt = tx("palpite_outro"):format(PONTOS[a.palpite].nome) end
			A.retorno(p, txt, 16)
		end
	end
	log("norte: meio-dia")
	A.guia_todos()
end

local function r(player, chave, ...)
	local t = tx(chave)
	if select("#", ...) > 0 then t = t:format(...) end
	A.retorno(player, t, 10)
end

function A.norte_toque(player)
	if A.etapa ~= A.NORTE or not S.passo or S.passo == "fim" then return false end
	local nome = player:get_player_name()
	local a = al(nome)
	local s = setor(player)
	local ok = false
	if S.passo == 1 then
		if s == N then
			ok = true
			if not a.manha then a.manha = true; S.num.manha = S.num.manha + 1 end
			montar_rosa()
			r(player, "manha_ok")
		elseif s == L then S.num.sol = S.num.sol + 1; r(player, "sol")
		elseif s == S_ then S.num.bracos = S.num.bracos + 1; r(player, "bracos")
		elseif s == O then r(player, "costas")
		else r(player, "quase", PONTOS[s].nome) end
	elseif S.passo == 2 then
		if not a.ne then
			if s == NE then
				ok = true
				a.ne = true
				S.num.ne = S.num.ne + 1
				acender_ne()
				A.frase_de(player, tx("meia"))
				r(player, "ne_ok")
			elseif s == NO then S.num.troca_no = S.num.troca_no + 1; r(player, "troca_no")
			else r(player, "colateral", PONTOS[s].nome) end
		elseif not a.meia then
			if s == SO then
				ok = true
				a.meia = true
				S.num.meia = S.num.meia + 1
				r(player, "meia_ok")
			elseif s == NE then r(player, "ainda_ne")
			else r(player, "meia_outro", PONTOS[s].nome) end
		else
			r(player, "meia_ok")
		end
	elseif S.passo == 3 then
		if s == N then
			ok = true
			if not a.tarde then a.tarde = true; S.num.tarde = S.num.tarde + 1 end
			r(player, "tarde_ok")
		elseif s == O then r(player, "sol_tarde")
		elseif s == S_ then S.num.bracos_tarde = S.num.bracos_tarde + 1; r(player, "bracos_tarde")
		elseif s == L then r(player, "costas_tarde")
		else r(player, "quase_tarde", PONTOS[s].nome) end
	elseif S.passo == 4 then
		if S.meio_dia then
			r(player, "meio_olha", PONTOS[s].nome)
		elseif not a.palpite then
			ok = true
			-- olhando bem para cima (mais de 60 graus) vale como "a pino"
			a.palpite = (player:get_look_vertical() < -1.05) and "cima" or s
			local chave = (a.palpite == "cima") and "cima" or PONTOS[s].sigla
			S.palpites[chave] = (S.palpites[chave] or 0) + 1
			r(player, "palpite", (a.palpite == "cima") and "bem em cima, a pino" or PONTOS[s].nome)
			local todos = true
			for _, p in ipairs(alunos()) do
				if not al(p:get_player_name()).palpite then todos = false end
			end
			if todos then core.after(2, chegar_meio_dia) end
		else
			r(player, "palpite", (a.palpite == "cima") and "bem em cima, a pino" or PONTOS[a.palpite].nome)
		end
	end
	log(("norte: passo %s, clique para %s%s"):format(tostring(S.passo), PONTOS[s].sigla, ok and " (certo)" or ""))
	A.guia_atualizar(player)
	return ok
end

local function imagem(...)
	for _, it in ipairs({...}) do
		local d = core.registered_items[it]
		if d and d.inventory_image and d.inventory_image ~= "" then return d.inventory_image end
	end
	return "blank.png"
end

local function usar(itemstack, user)
	if user and user:is_player() then A.norte_toque(user) end
	return itemstack
end
local IMG_ROSA = imagem("mcl_maps:empty_map", "mcl_core:paper")
core.register_craftitem("vale_paisagem:rosa_dos_ventos", {
	description = "Rosa dos ventos: vire o corpo e clique para saber para onde você olha",
	inventory_image = IMG_ROSA,
	wield_image = IMG_ROSA,
	stack_max = 1,
	range = 0,
	groups = {not_in_creative_inventory = 1},
	on_use = usar,
	on_place = usar,
	on_secondary_use = usar,
	on_drop = function(itemstack) return itemstack end,
})

local function dar_itens(player)
	local inv = player:get_inventory()
	inv:set_list("main", {})
	if S.passo ~= "fim" then inv:add_item("main", "vale_paisagem:rosa_dos_ventos") end
	inv:add_item("main", "vale_paisagem:dicas")
end

----------------------------------------------------------------------
-- Pergunta final
----------------------------------------------------------------------
local OPS = {"a", "b", "c", "d"}
local function formspec_pergunta()
	local Lf = {
		"formspec_version[6]size[15,10]",
		"bgcolor[#00000080;true]",
		"box[0,0;15,10;#1B2838FF]",
		"style_type[label;font_size=*1.3;font=bold;textcolor=#FFE36E]",
		"label[0.5,0.8;", core.formspec_escape(tx("pergunta")), "]",
		"style_type[button_exit;font_size=*1.1;textcolor=#FFFFFF;bgcolor=#2E4560]",
	}
	for i, o in ipairs(OPS) do
		table.insert(Lf, ("button_exit[0.5,%.2f;14,1.6;%s;%s]"):format(1.5 + (i - 1) * 1.9, o,
			core.formspec_escape(tx("op_" .. o))))
	end
	return table.concat(Lf)
end

function A.norte_responder(player, op)
	if not S.resposta then return end
	local nome = player:get_player_name()
	if S.resposta[nome] then return end
	S.resposta[nome] = true
	S.votos[op] = S.votos[op] + 1
	A.retorno(player, tx("r_" .. op), 15)
	A.frase_de(player, tx("conclusao"))
end

core.register_on_player_receive_fields(function(player, formname, fields)
	if formname ~= "vale_paisagem:norte_pergunta" then return end
	for _, o in ipairs(OPS) do
		if fields[o] then A.norte_responder(player, o) break end
	end
	return true
end)

----------------------------------------------------------------------
-- Abrir os passos
----------------------------------------------------------------------
local function na_clareira(i)
	local x = CENTRO.x - 1.5 + ((i - 1) % 3) * 1.5
	local z = CENTRO.z + (floor((i - 1) / 3) % 3 - 1) * 1.5
	return {x = x, y = chao(floor(x + 0.5), floor(z + 0.5)) + 1, z = z}
end

local function levar()
	core.load_area({x = CENTRO.x - 8, y = 0, z = CENTRO.z - 8}, {x = CENTRO.x + 8, y = 70, z = CENTRO.z + 8})
	for i, p in ipairs(core.get_connected_players()) do
		p:set_pos(na_clareira(i))
		p:set_look_horizontal(3 * math.pi / 2)   -- de frente para o vale, a leste
		p:set_look_vertical(0)
	end
end

local FRASE = {[1] = "passo1", [2] = "passo2", [3] = "passo3", [4] = "passo4"}

function A.abrir_norte(qual)
	qual = (qual or ""):lower()
	local n = (qual == "" and 1) or tonumber(qual) or (qual == "fim" and "fim")
	if not (n == "fim" or n == 1 or n == 2 or n == 3 or n == 4) then
		return false, "Use /norte 1, 2, 3, 4 ou /norte fim."
	end
	local nova = A.etapa ~= A.NORTE
	if nova then
		local tiradas = A.tirar_bandeiras(A.NORTE)
		if tiradas > 0 then log(("norte: %d bandeiras de outro trecho tiradas"):format(tiradas)) end
		A.etapa = A.NORTE
		A.pergunta, A.parada, A.epoca = nil, nil, nil
		for _, p in ipairs(core.get_connected_players()) do
			A.zoom_desligar(p)
			A.guias_apagar(p)
		end
		guardar_antes()
		levar()
	end
	S.passo = n
	ceu_limpo()
	for _, p in ipairs(core.get_connected_players()) do ceu_de(p) end
	if n == 1 then
		core.set_timeofday(HORA.manha)
	elseif n == 2 then
		core.set_timeofday(HORA.manha)
		montar_rosa()
	elseif n == 3 then
		core.set_timeofday(HORA.tarde)
		montar_rosa()
	elseif n == 4 then
		S.meio_dia = false
		for _, a in pairs(S.al) do a.palpite = nil end
		core.set_timeofday(HORA.antes)
		montar_rosa()
	end
	if n == "fim" then
		S.resposta, S.votos = {}, {a = 0, b = 0, c = 0, d = 0}
		A.frase_todos(tx("pergunta"))
		for _, p in ipairs(core.get_connected_players()) do
			dar_itens(p)
			core.show_formspec(p:get_player_name(), "vale_paisagem:norte_pergunta", formspec_pergunta())
		end
		A.guia_todos()
		return true, "Pergunta final aberta; quem responde vê a conclusão do caderno."
	end
	A.frase_todos(tx(FRASE[n]))
	for _, p in ipairs(core.get_connected_players()) do
		dar_itens(p)
		A.retorno(p, "")
	end
	A.guia_todos()
	return true, ("Ache o norte: passo %d.%s"):format(n, nova and " Todos na rosa dos ventos, ao lado da clareira." or "")
end

-- Ao abrir outra atividade, o relógio, o céu e o minimapa voltam
local conta = 0
core.register_globalstep(function(dtime)
	conta = conta + dtime
	if conta < 1 then return end
	conta = 0
	if S.antes and A.etapa ~= A.NORTE then
		devolver()
		S.passo = nil
	end
end)

local restaurar_antes = A.restaurar
function A.restaurar()
	devolver()
	local ok, msg = restaurar_antes()
	zerar()
	return ok, msg
end

----------------------------------------------------------------------
-- Guia: lista, dicas e "Como jogar"
----------------------------------------------------------------------
local VERDE = "#9BE38A"
local function marca(f, t) return f and core.colorize(VERDE, "[x] " .. t) or ("[  ] " .. t) end

A.guias = A.guias or {}
A.guias[A.NORTE] = {
	lista = function(player)
		local a = player and al(player:get_player_name()) or {}
		local p = S.passo
		local Lt = {"Ache o norte no vale"}
		if p == nil then return Lt[1] end
		local k = (p == "fim") and 5 or p
		table.insert(Lt, marca(a.manha, "Norte, de manhã"))
		if k >= 2 then
			table.insert(Lt, marca(a.ne, "Nordeste"))
			table.insert(Lt, marca(a.meia, "Meia-volta"))
		end
		if k >= 3 then table.insert(Lt, marca(a.tarde, "Norte, de tarde")) end
		if k >= 4 then
			if S.meio_dia and a.palpite then
				local pal = (a.palpite == "cima") and "a pino" or PONTOS[a.palpite].nome
				table.insert(Lt, core.colorize(VERDE, "[x] Meio-dia: palpite " .. pal .. "; o Sol, Norte"))
			else
				table.insert(Lt, marca(a.palpite ~= nil, "Palpite do meio-dia"))
			end
		end
		return table.concat(Lt, "\n")
	end,
	dicas = function()
		local p = S.passo
		if p == 1 then
			return {"Ache o Sol no céu primeiro: ele está baixo, do lado em que nasce.",
				"Abra o braço direito para o Sol, sem virar o rosto para ele, e olhe para a frente.",
				"Com o mouse você vira o corpo (no celular, arraste o dedo na tela)."}
		elseif p == 2 then
			return {"As letras da rosa no chão mostram os oito pontos.",
				"O Nordeste fica entre o N e o L.",
				"Meia-volta: vire-se para trás, até ver a letra do lado oposto."}
		elseif p == 3 then
			return {"Agora o Sol está do lado em que ele se põe, o poente.",
				"De manhã, Sol à direita. De tarde, Sol à esquerda: o Norte continua à frente."}
		elseif p == 4 then
			return {"Ao meio-dia o Sol está no ponto mais alto do caminho dele no céu.",
				"Lembre a cena do Sol no céu: para que lado ficava a sombra ao meio-dia?"}
		end
		return {"Imagine-se de pé, com o Sol nascendo à sua esquerda. O que fica à frente?"}
	end,
	como = {
		["6"] = {
			titulo = "Ache o norte no vale",
			fazer = "Você está no pé da encosta oeste, ao lado da vila. Sem bússola e sem mapa, ache o Norte pelo Sol e "
				.. "depois os outros pontos da rosa dos ventos.",
			exemplo = "De manhã: abra o braço direito para o Sol, olhe para a frente e clique.",
			teclas = "A rosa dos ventos fica na tecla 1. Vire o corpo com o mouse (no celular, arrastando o dedo) "
				.. "e clique com o botão esquerdo (no celular, toque).",
			fim = "A linha amarela diz para onde você olhou. A lista à direita mostra o que já fez.",
		},
		em = {
			titulo = "Ache o norte no vale",
			fazer = "No pé da encosta oeste, sem bússola e sem minimapa, oriente-se pelo Sol: ache o Norte geográfico, os "
				.. "pontos colaterais e a posição do Sol ao meio-dia nesta latitude.",
			exemplo = "De manhã: braço direito para o nascente, olhe para a frente e clique.",
			teclas = "Rosa dos ventos na tecla 1. Vire o corpo com o mouse (no celular, arrastando o dedo) e clique "
				.. "(no celular, toque).",
			fim = "A linha amarela diz para onde você olhou; a lista à direita mostra o que falta.",
		},
	},
}

----------------------------------------------------------------------
-- Painel
----------------------------------------------------------------------
function A.painel_norte()
	if not S.antes and not S.votos then return {} end
	local m = S.num
	local Lp = {"ACHE O NORTE (acertos; erros)",
		("  manhã: %d; de frente para o Sol %d, braço trocado %d"):format(m.manha, m.sol, m.bracos),
		("  nordeste: %d; trocou por noroeste %d.  meia-volta: %d"):format(m.ne, m.troca_no, m.meia),
		("  tarde: %d; Sol à direita %d"):format(m.tarde, m.bracos_tarde)}
	local pal = {}
	for k, v in pairs(S.palpites) do table.insert(pal, k .. " " .. v) end
	table.sort(pal)
	if #pal > 0 then table.insert(Lp, "  palpites do meio-dia: " .. table.concat(pal, ", ") .. "   (o Sol: N)") end
	if S.votos then
		local v = S.votos
		table.insert(Lp, ("  pergunta final (Norte / Sul / Leste / Oeste): %d / %d / %d / %d   (resposta: Sul)")
			:format(v.a, v.b, v.c, v.d))
	end
	return Lp
end

----------------------------------------------------------------------
-- Comandos
----------------------------------------------------------------------
core.register_chatcommand("norte", {
	params = "[1|2|3|4|fim]",
	description = "Ache o norte no vale: 1 manhã, 2 Nordeste e meia-volta, 3 fim da tarde, 4 meio-dia, fim",
	privs = {professor = true},
	func = function(_, param) return A.abrir_norte(param) end,
})

-- /teste_norte 0 olha para o Norte (graus no sentido do relógio a partir do Norte) e clica;
-- /teste_norte cima clica olhando para o alto
core.register_chatcommand("teste_norte", {
	params = "<graus|cima>",
	description = "Teste: vira o jogador para a direção dada e clica com a rosa dos ventos",
	privs = {professor = true},
	func = function(nome, param)
		local player = core.get_player_by_name(nome)
		if not player then return false end
		if param == "cima" then
			player:set_look_vertical(-1.3)
		else
			local g = tonumber(param)
			if not g then return false, "Use /teste_norte 0 (Norte), 90 (Leste), 45 (Nordeste)..." end
			player:set_look_horizontal(math.rad((360 - g) % 360))
			player:set_look_vertical(0)
		end
		local ok = A.norte_toque(player)
		return true, ok and "certo" or "não (veja a linha amarela)"
	end,
})

core.register_chatcommand("teste_norte_resposta", {
	params = "<a|b|c|d>",
	description = "Teste: responde a pergunta final do norte",
	privs = {professor = true},
	func = function(nome, param)
		if not S.resposta then return false, "A pergunta final não está aberta." end
		if not (param == "a" or param == "b" or param == "c" or param == "d") then return false, "Use a, b, c ou d." end
		S.resposta[nome] = nil
		core.close_formspec(nome, "vale_paisagem:norte_pergunta")
		A.norte_responder(core.get_player_by_name(nome), param)
		return true, "Resposta registrada: " .. param
	end,
})

----------------------------------------------------------------------
-- Entrada de jogadores
----------------------------------------------------------------------
core.register_on_joinplayer(function(player)
	if A.etapa ~= A.NORTE then return end
	core.after(1.2, function()
		if not player:is_player() then return end
		if S.antes then
			S.antes.tilt[player:get_player_name()] = player:get_sky(true).body_orbit_tilt
			S.antes.nuvens[player:get_player_name()] = player:get_clouds().density
		end
		ceu_de(player)
		dar_itens(player)
		player:set_pos(na_clareira(1))
		player:set_look_horizontal(3 * math.pi / 2)
		A.frase_de(player, A.frase)
	end)
end)

core.register_on_leaveplayer(function(player)
	if S.resposta then S.resposta[player:get_player_name()] = nil end
end)
