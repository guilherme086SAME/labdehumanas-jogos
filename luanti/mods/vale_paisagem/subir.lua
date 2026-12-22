-- Subir sobre o vale (P-6.8-L7): o aluno vê a mesma capela de três alturas e depois
-- no mapa. Passos: 1 na rua da vila, de frente para a capela; 2 a 30 m, de lado e de
-- cima (vista oblíqua); 3 a 120 m, olhando reto para baixo (vista vertical), parado
-- no ar; 4 o minimapa liga e o aluno voa até a ponte guiado por ele; fim, a pergunta.
-- Em cada altura ele clica na capela com a luneta, e a linha amarela diz o que sumiu
-- e o que apareceu. /restaurar desliga o minimapa, devolve o voo e põe todos no chão.
-- Nenhum nome de aluno é guardado.

local V = vale_paisagem
local A = V.ativ
local floor, atan2, sqrt, abs = math.floor, math.atan2, math.sqrt, math.abs

local function log(msg)
	core.log("action", "[vale_paisagem] " .. msg)
end

A.SUBIR = 70
local Y_VILA = V.VILA.y                     -- chão da vila
local CAPELA = {x1 = -48, x2 = -38, z1 = 52, z2 = 64, y1 = Y_VILA + 1, cx = -43, cz = 58}
local ALTURA = {nil, 30, 120}               -- metros acima do chão da vila, por passo
local LARGURA = {40, 150, 300}              -- largura aproximada do chão que cabe na tela
-- onde cada passo põe o jogador (pé) e para onde ele olha
local PONTO = {
	{x = -51, z = 44},                      -- na rua, ao sul da capela
	{x = -51, z = 28},                      -- 30 m acima da rua, mais ao sul
	{x = -60, z = 50},                      -- 120 m acima da vila (a frase não cobre a capela)
}

----------------------------------------------------------------------
-- Estado (só na memória)
----------------------------------------------------------------------
local S = {}
A.subir = S
local function zerar()
	S.passo = nil            -- 1, 2, 3, 4 ou "fim"
	S.al = {}                -- por jogador: [1], [2], [3] = achou a capela; ponte = chegou
	S.antes = nil            -- voo e minimapa de antes
	S.lugar = {}             -- por jogador: posição presa no ar (passos 2 e 3)
	S.num = {{0, 0}, {0, 0}, {0, 0, casa = 0}, ponte = 0}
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
		passo1 = "Você está na rua da vila. Mire a luneta na capela, no fim da rua, e clique.",
		passo2 = "Você subiu 30 m. Ache a capela de novo e clique.",
		passo3 = "120 m acima da vila, olhando reto para baixo. Ache a capela e clique.",
		passo4 = "O mapa apareceu no canto da tela. Ache a ponte nele e voe até lá.",
		ok1 = "Daqui você vê a capela de frente: as colunas de pedra, o vitral colorido, o beiral do telhado. É "
			.. "assim que a gente vê a paisagem andando.",
		ok2 = "De cima e de lado: você vê o telhado da capela e ainda um pouco das colunas e do vitral. É a vista "
			.. "oblíqua.",
		ok3 = "Olhando reto para baixo, você vê a vila como numa planta: só o telhado, o formato e o lugar de cada "
			.. "coisa. As colunas e o vitral sumiram.",
		mais_alto = "Quanto mais alto, mais lugar cabe na tela e menos detalhe se vê.",
		casa = "Esse é o telhado de uma casa. De cima, a fachada some e os telhados se parecem: procure pelo formato "
			.. "e pelo lugar, no fim da rua.",
		biblioteca = "Essa é a biblioteca, do outro lado da rua. A capela fica no fim da rua, do lado do rio.",
		outro = "Isso não é a capela. Ela fica no fim da rua, do lado do rio: um telhado pequeno de madeira.",
		outro1 = "Isso não é a capela. Ela fica no fim da rua, à direita: colunas de pedra e vitral colorido.",
		ja = "Você já achou a capela daqui. Espere o professor subir de novo.",
		passo4_luneta = "Agora o guia é o mapa, no canto da tela. Ache a ponte nele e voe até lá.",
		ponte = "No mapa, o rio virou uma faixa azul, a mata uma mancha verde-escura e a estrada uma linha. O mapa "
			.. "não mostra tudo: mostra o que serve, com cores e símbolos.",
		pergunta = "O que o mapa mostra que a vista do alto não mostra?",
		op_a = "Tudo, como uma foto",
		op_b = "A fachada das casas",
		op_c = "Símbolos e só o que interessa, explicados na legenda",
		op_d = "Mais detalhes que a vista da rua",
		r_a = "A vista do alto é que mostra tudo, como uma foto. O mapa escolhe só o que interessa e usa símbolos, "
			.. "explicados na legenda.",
		r_b = "A fachada só aparece da rua. De cima ela some, e no mapa também. O mapa usa símbolos, explicados na "
			.. "legenda.",
		r_c = "Certo. O mapa escolhe o que mostrar e troca as coisas por símbolos; a legenda explica cada um.",
		r_d = "Da rua você via mais detalhe: as colunas, o vitral. O mapa mostra menos detalhe e mais lugar, com "
			.. "símbolos explicados na legenda.",
		conclusao = "A vista vertical mostra o lugar como ele é visto de cima; o mapa escolhe o que mostrar e usa "
			.. "símbolos, explicados na legenda.",
	},
	em = {
		ok2 = "Vista oblíqua: de cima e de lado, aparecem o telhado e ainda parte das colunas e do vitral. A forma "
			.. "dos objetos já se mistura com a posição deles.",
		ok3 = "Vista vertical: olhando a 90° para baixo, você vê só a forma e a posição de cada objeto, como numa "
			.. "planta. É a projeção que o mapa usa; as colunas e o vitral sumiram.",
		mais_alto = "Quanto maior a altura, maior a área vista e menor o detalhe: a mesma relação da escala.",
		ponte = "O minimapa é uma generalização cartográfica: simplifica e escolhe. O rio virou uma faixa azul, a "
			.. "mata uma mancha verde-escura e a estrada uma linha.",
		pergunta = "O que diferencia um mapa de uma imagem vertical do mesmo lugar?",
		op_a = "Nada: o mapa é uma imagem vertical reduzida, sem escolha",
		op_b = "O mapa representa o terreno em vista oblíqua",
		op_c = "O mapa seleciona e simplifica, com símbolos explicados na legenda",
		op_d = "O mapa tem mais detalhe que a imagem, porque é feito de perto",
		r_a = "A imagem vertical registra tudo o que aparece. O mapa é uma generalização: seleciona, simplifica e "
			.. "usa símbolos explicados na legenda.",
		r_b = "O mapa usa a projeção vertical, não a vista oblíqua. Ele seleciona, simplifica e usa símbolos "
			.. "explicados na legenda.",
		r_c = "Certo. O mapa é uma generalização cartográfica: seleciona o que interessa, simplifica e usa "
			.. "símbolos explicados na legenda.",
		r_d = "O mapa tem menos detalhe que a imagem: ele generaliza. Seleciona, simplifica e usa símbolos "
			.. "explicados na legenda.",
		conclusao = "A imagem vertical registra o lugar visto de cima; o mapa é uma generalização: seleciona, "
			.. "simplifica e usa símbolos explicados na legenda.",
	},
}
local function tx(c)
	return TX[A.serie][c] or TX["6"][c] or c
end

----------------------------------------------------------------------
-- Lugares
----------------------------------------------------------------------
local function chao(x, z)
	for y = 70, 0, -1 do
		local d = core.registered_nodes[core.get_node({x = x, y = y, z = z}).name]
		if d and d.walkable and not (d.groups and d.groups.leaves) then return y end
	end
	return Y_VILA
end

local function ponte()
	local zc = 16
	local cx, rw = V.centro(zc), V.meia_largura(zc)
	return {xa = floor(cx - rw) - 2, xb = math.ceil(cx + rw) + 2, y = V.nivel(zc) + 2, x = floor(cx), z = zc}
end

-- posição do pé do jogador i no passo n
local function lugar(n, i)
	local p = PONTO[n]
	local z = p.z - ((i - 1) % 4) * 1.5
	local x = p.x + (floor((i - 1) / 4) % 2) * 1.5 - 0.5
	local y
	if n == 1 then
		y = chao(floor(x + 0.5), floor(z + 0.5)) + 1
	else
		y = Y_VILA + ALTURA[n]
	end
	return {x = x, y = y, z = z}
end

local function olhar_para(player, alvo)
	local olho = vector.offset(player:get_pos(), 0, 1.6, 0)
	local d = vector.subtract(alvo, olho)
	player:set_look_horizontal(atan2(-d.x, d.z))
	player:set_look_vertical(atan2(-d.y, sqrt(d.x * d.x + d.z * d.z)))
end

----------------------------------------------------------------------
-- Física: parado no ar (passos 2 e 3) ou flutuando sem cair (passo 4)
----------------------------------------------------------------------
local TRAVA = "vale_subir"
local function fisica(player, quais)
	local todos = {gravity = true, speed = true, jump = true}
	for atr in pairs(todos) do
		local zero = quais and quais[atr]
		if playerphysics then
			if zero then
				playerphysics.add_physics_factor(player, atr, TRAVA, 0)
			else
				playerphysics.remove_physics_factor(player, atr, TRAVA)
			end
		else
			player:set_physics_override({[atr] = zero and 0 or 1})
		end
	end
end
local PRESO = {gravity = true, speed = true, jump = true}
local FLUTUA = {gravity = true, jump = true}

local function mapa(player, ligado)
	if ligado then
		player:set_minimap_modes({{type = "surface", size = 256, label = "Mapa do vale"}}, 0)
	end
	player:hud_set_flags({minimap = ligado, minimap_radar = false})
end

local function guardar_antes()
	if S.antes then return end
	S.antes = {voo = A.voo, mapa = {}}
	for _, p in ipairs(core.get_connected_players()) do
		S.antes.mapa[p:get_player_name()] = p:hud_get_flags().minimap
	end
end

local function voo(sim)
	A.voo = sim
	if A.aplicar_voo then
		for _, p in ipairs(core.get_connected_players()) do A.aplicar_voo(p) end
	end
end

-- devolve voo, minimapa e física; quem estiver no alto vai para o chão (só no /restaurar)
local function devolver(descer)
	if not S.antes then return end
	for _, p in ipairs(core.get_connected_players()) do
		fisica(p, nil)
		local m = S.antes.mapa[p:get_player_name()]
		p:hud_set_flags({minimap = (m == nil) and true or m})
		if descer then
			local pos = p:get_pos()
			local g = chao(floor(pos.x + 0.5), floor(pos.z + 0.5))
			if pos.y > g + 3 then p:set_pos({x = pos.x, y = g + 1, z = pos.z}) end
		end
	end
	voo(S.antes.voo)
	S.antes = nil
	S.lugar = {}
	log("subir: voo, minimapa e física devolvidos")
end

----------------------------------------------------------------------
-- O clique com a luneta
----------------------------------------------------------------------
local function na_capela(pos, nome_no)
	if not pos then return false end
	if pos.x < CAPELA.x1 or pos.x > CAPELA.x2 or pos.z < CAPELA.z1 or pos.z > CAPELA.z2 then return false end
	if pos.y < CAPELA.y1 then return false end
	local d = core.registered_nodes[nome_no or ""]
	return d ~= nil and not d.buildable_to and nome_no ~= "mcl_core:grass_path"
end

local function r(player, chave, seg)
	A.retorno(player, tx(chave), seg or 10)
end

function A.luneta_subir(player, pos, nome_no)
	local n = S.passo
	if n == 4 then r(player, "passo4_luneta") return false end
	if not (n == 1 or n == 2 or n == 3) then return false end
	local a = al(player:get_player_name())
	local ok = na_capela(pos, nome_no)
	if ok then
		if not a[n] then
			a[n] = true
			S.num[n][1] = S.num[n][1] + 1
		end
		r(player, "ok" .. n, 14)
		if n == 3 then A.frase_de(player, tx("mais_alto")) end
	else
		S.num[n][2] = S.num[n][2] + 1
		local chave = pos and A.classificar(pos, nome_no)
		if n == 1 then
			r(player, "outro1")
		elseif chave == "casa" then
			if n == 3 then S.num[3].casa = S.num[3].casa + 1 end
			r(player, "casa")
		elseif chave == "biblioteca" then
			r(player, "biblioteca")
		else
			r(player, "outro")
		end
	end
	log(("subir: passo %d, clique em %s%s"):format(n, tostring(nome_no), ok and " (capela)" or ""))
	A.guia_atualizar(player)
	return ok
end

----------------------------------------------------------------------
-- Itens e pergunta final
----------------------------------------------------------------------
local function dar_itens(player)
	local inv = player:get_inventory()
	inv:set_list("main", {})
	if S.passo ~= "fim" then inv:add_item("main", "vale_paisagem:luneta") end
	inv:add_item("main", "vale_paisagem:dicas")
end

local OPS = {"a", "b", "c", "d"}
local CERTA = "c"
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

function A.subir_responder(player, op)
	if not S.resposta then return end
	local nome = player:get_player_name()
	if S.resposta[nome] then return end
	S.resposta[nome] = true
	S.votos[op] = S.votos[op] + 1
	A.retorno(player, tx("r_" .. op), 15)
	A.frase_de(player, tx("conclusao"))
end

core.register_on_player_receive_fields(function(player, formname, fields)
	if formname ~= "vale_paisagem:subir_pergunta" then return end
	for _, o in ipairs(OPS) do
		if fields[o] then A.subir_responder(player, o) break end
	end
	return true
end)

----------------------------------------------------------------------
-- Abrir os passos
----------------------------------------------------------------------
local function alvo_capela()
	return {x = CAPELA.cx, y = Y_VILA + 3, z = CAPELA.cz}
end

local function por_no_passo(player, n, i)
	local pos = lugar(n, i)
	player:set_pos(pos)
	if n == 3 then
		player:set_look_horizontal(0)            -- Norte no alto da tela, como no mapa
		player:set_look_vertical(math.pi / 2)    -- reto para baixo
	else
		olhar_para(player, alvo_capela())
	end
	if n == 2 or n == 3 then
		S.lugar[player:get_player_name()] = pos
		fisica(player, PRESO)
	else
		S.lugar[player:get_player_name()] = nil
		fisica(player, nil)
	end
end

local FRASE = {"passo1", "passo2", "passo3", "passo4"}

function A.abrir_subir(qual)
	qual = (qual or ""):lower()
	local n = (qual == "" and 1) or tonumber(qual) or (qual == "fim" and "fim")
	if not (n == "fim" or n == 1 or n == 2 or n == 3 or n == 4) then
		return false, "Use /subir 1, 2, 3, 4 ou /subir fim."
	end
	local nova = A.etapa ~= A.SUBIR
	if nova then
		local tiradas = A.tirar_bandeiras(A.SUBIR)
		if tiradas > 0 then log(("subir: %d bandeiras de outro trecho tiradas"):format(tiradas)) end
		A.etapa = A.SUBIR
		A.pergunta, A.parada, A.epoca = nil, nil, nil
		for _, p in ipairs(core.get_connected_players()) do
			A.zoom_desligar(p)
			A.guias_apagar(p)
		end
		guardar_antes()
	end
	S.passo = n
	core.load_area({x = -70, y = 0, z = 0}, {x = 10, y = 150, z = 75})
	local jogadores = core.get_connected_players()
	if n == "fim" then
		S.resposta, S.votos = {}, {a = 0, b = 0, c = 0, d = 0}
		A.frase_todos(tx("pergunta"))
		for _, p in ipairs(jogadores) do
			dar_itens(p)
			core.show_formspec(p:get_player_name(), "vale_paisagem:subir_pergunta", formspec_pergunta())
		end
		A.guia_todos()
		return true, "Pergunta final aberta; quem responde vê a conclusão do caderno."
	end
	if n == 4 then
		voo(true)
		for _, p in ipairs(jogadores) do
			S.lugar[p:get_player_name()] = nil
			fisica(p, FLUTUA)     -- não cai: voa com K, desce com Shift
			mapa(p, true)
		end
	else
		voo(false)
		for i, p in ipairs(jogadores) do
			A.zoom_desligar(p)
			mapa(p, false)
			por_no_passo(p, n, i)
		end
	end
	A.frase_todos(tx(FRASE[n]))
	for _, p in ipairs(jogadores) do
		dar_itens(p)
		A.retorno(p, "")
	end
	A.guia_todos()
	local onde = ({"na rua da vila, de frente para a capela", "a 30 m, acima da rua", "a 120 m, olhando para baixo",
		"com o minimapa e o voo ligados"})[n]
	return true, ("Subir sobre o vale: passo %d, todos %s."):format(n, onde)
end

-- Ao abrir outra atividade, voo, minimapa e física voltam; nos passos 2 e 3 o
-- jogador fica no lugar; no passo 4, a chegada à ponte conta.
local conta = 0
core.register_globalstep(function(dtime)
	conta = conta + dtime
	if conta < 0.5 then return end
	conta = 0
	if S.antes and A.etapa ~= A.SUBIR then
		devolver(false)
		S.passo = nil
		return
	end
	if A.etapa ~= A.SUBIR then return end
	for _, p in ipairs(core.get_connected_players()) do
		local nome = p:get_player_name()
		local pos = p:get_pos()
		local preso = S.lugar[nome]
		if preso and vector.distance(pos, preso) > 0.5 then p:set_pos(preso) end
		if S.passo == 4 then
			local a = al(nome)
			local P = ponte()
			if not a.ponte and pos.x >= P.xa and pos.x <= P.xb and abs(pos.z - P.z) <= 4 and pos.y <= P.y + 15 then
				a.ponte = true
				S.num.ponte = S.num.ponte + 1
				fisica(p, nil)
				A.retorno(p, tx("ponte"), 16)
				A.guia_atualizar(p)
				log("subir: chegou à ponte pelo mapa")
			end
		end
	end
end)

local restaurar_antes = A.restaurar
function A.restaurar()
	devolver(true)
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
A.guias[A.SUBIR] = {
	lista = function(player)
		local a = player and al(player:get_player_name()) or {}
		local p = S.passo
		local Lt = {"Subir sobre o vale"}
		if p == nil then return Lt[1] end
		local k = (p == "fim") and 5 or p
		table.insert(Lt, marca(a[1], ("Da rua: na tela, uns %d m"):format(LARGURA[1])))
		if k >= 2 then table.insert(Lt, marca(a[2], ("A 30 m: uns %d m"):format(LARGURA[2]))) end
		if k >= 3 then table.insert(Lt, marca(a[3], ("A 120 m: uns %d m"):format(LARGURA[3]))) end
		if k >= 4 then table.insert(Lt, marca(a.ponte, "Pelo mapa, até a ponte")) end
		return table.concat(Lt, "\n")
	end,
	dicas = function()
		local p = S.passo
		if p == 1 then
			return {"A capela fica no fim da rua, do lado direito: colunas de pedra e vitral colorido.",
				"Mire com a luneta e clique com o botão esquerdo."}
		elseif p == 2 then
			return {"A capela continua no mesmo lugar, no fim da rua.",
				"De cima, procure o telhado pequeno ao lado do vitral."}
		elseif p == 3 then
			return {"De cima, as paredes somem: só aparecem os telhados.",
				"A capela é o telhado menor, no fim da rua, do lado do rio.",
				"O Norte está no alto da tela."}
		elseif p == 4 then
			return {"No mapa, você é a seta no meio. O rio é a faixa azul.",
				"A ponte é o traço que cruza o rio, onde a estrada passa.",
				"Tecla K liga o voo; Shift desce."}
		end
		return {"Pense no que você viu de cada altura e no que o mapa mostrou."}
	end,
	como = {
		["6"] = {
			titulo = "Subir sobre o vale",
			fazer = "Você vai ver a mesma capela da rua, de 30 m e de 120 m de altura, e depois no mapa. Em cada "
				.. "altura, ache a capela e clique nela.",
			exemplo = "Na rua: mire a luneta na capela, no fim da rua, e clique.",
			teclas = "A luneta fica na tecla 1. Mire com o mouse (no celular, arrastando o dedo) e clique com o "
				.. "botão esquerdo (no celular, toque). No passo do mapa, K liga o voo e Shift desce.",
			fim = "A linha amarela diz o que você vê de cada altura. A lista à direita mostra o que já fez.",
		},
		em = {
			titulo = "Subir sobre o vale",
			fazer = "Compare a mesma capela vista do nível do observador, em vista oblíqua (30 m) e em vista "
				.. "vertical (120 m), e depois no minimapa.",
			exemplo = "Na rua: mire a luneta na capela, no fim da rua, e clique.",
			teclas = "Luneta na tecla 1. Mire com o mouse (no celular, arrastando o dedo) e clique (no celular, "
				.. "toque). No passo do mapa, K liga o voo e Shift desce.",
			fim = "A linha amarela descreve cada vista; a lista à direita mostra o que falta.",
		},
	},
}

----------------------------------------------------------------------
-- Painel
----------------------------------------------------------------------
function A.painel_subir()
	if not S.antes and not S.votos then return {} end
	local m = S.num
	local Lp = {"SUBIR SOBRE O VALE (acharam a capela; cliques errados)",
		("  da rua: %d; %d.  a 30 m: %d; %d"):format(m[1][1], m[1][2], m[2][1], m[2][2]),
		("  a 120 m: %d; %d (num telhado de casa: %d).  chegaram à ponte pelo mapa: %d")
			:format(m[3][1], m[3][2], m[3].casa, m.ponte)}
	if S.votos then
		local v = S.votos
		table.insert(Lp, ("  pergunta final (foto / fachada / símbolos e legenda / mais detalhe): %d / %d / %d / %d"
			.. "   (resposta: símbolos e legenda)"):format(v.a, v.b, v.c, v.d))
	end
	return Lp
end

----------------------------------------------------------------------
-- Comandos
----------------------------------------------------------------------
core.register_chatcommand("subir", {
	params = "[1|2|3|4|fim]",
	description = "Subir sobre o vale: 1 rua, 2 a 30 m, 3 a 120 m, 4 mapa e voo até a ponte, fim",
	privs = {professor = true},
	func = function(_, param) return A.abrir_subir(param) end,
})

-- /teste_subir capela|casa|biblioteca mira naquele prédio e clica com a luneta
local ALVOS = {
	capela = {x = CAPELA.cx, y = Y_VILA + 3, z = CAPELA.cz},
	casa = {x = -43, y = Y_VILA + 3, z = 42},
	biblioteca = {x = -60, y = Y_VILA + 3, z = 59},
}
core.register_chatcommand("teste_subir", {
	params = "<capela|casa|biblioteca|ponte>",
	description = "Teste: mira no prédio e clica com a luneta; 'ponte' leva o jogador para cima da ponte",
	privs = {professor = true},
	func = function(nome, param)
		local player = core.get_player_by_name(nome)
		if not player then return false end
		if param == "ponte" then
			local P = ponte()
			player:set_pos({x = P.x, y = P.y + 3, z = P.z})
			return true, "Jogador sobre a ponte."
		end
		local alvo = ALVOS[param]
		if not alvo then return false, "Use capela, casa, biblioteca ou ponte." end
		olhar_para(player, alvo)
		local pos, no = A.mirar(player)
		local ok = A.luneta_subir(player, pos, no)
		return true, (ok and "capela" or "não") .. " (" .. tostring(no) .. ")"
	end,
})

core.register_chatcommand("teste_subir_resposta", {
	params = "<a|b|c|d>",
	description = "Teste: responde a pergunta final do Subir sobre o vale",
	privs = {professor = true},
	func = function(nome, param)
		if not S.resposta then return false, "A pergunta final não está aberta." end
		if not (param == "a" or param == "b" or param == "c" or param == "d") then return false, "Use a, b, c ou d." end
		S.resposta[nome] = nil
		core.close_formspec(nome, "vale_paisagem:subir_pergunta")
		A.subir_responder(core.get_player_by_name(nome), param)
		return true, "Resposta registrada: " .. param .. (param == CERTA and " (certa)" or "")
	end,
})

----------------------------------------------------------------------
-- Entrada e saída de jogadores
----------------------------------------------------------------------
core.register_on_joinplayer(function(player)
	if A.etapa ~= A.SUBIR then return end
	core.after(1.2, function()
		if not player:is_player() then return end
		if S.antes then S.antes.mapa[player:get_player_name()] = player:hud_get_flags().minimap end
		dar_itens(player)
		local n = tonumber(S.passo)
		if n and n <= 3 then
			mapa(player, false)
			por_no_passo(player, n, #core.get_connected_players())
		elseif n == 4 then
			fisica(player, FLUTUA)
			mapa(player, true)
		end
		A.frase_de(player, A.frase)
	end)
end)

core.register_on_leaveplayer(function(player)
	local nome = player:get_player_name()
	S.lugar[nome] = nil
	if S.resposta then S.resposta[nome] = nil end
	fisica(player, nil)
end)
