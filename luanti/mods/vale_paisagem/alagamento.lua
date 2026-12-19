-- Investigue o alagamento (P-E6-L5, Ensino Médio). Página de design:
-- notas/design/luanti-investigue-o-alagamento.md
--
-- Uma sexta cópia do vale (x = 6000) repete a cidade de hoje (época 4) com um bairro
-- novo de prédios baixos na várzea, entre o rio canalizado e o plano leste. Com
-- /alagamento começa a chuva e o rio enche entre os muros; /alagamento 1 a 4 abre
-- cada parada. Cada parada é um princípio do raciocínio geográfico, com o nome e a
-- definição do caderno (E6, Cena 3 e laboratório Sete lentes): localização,
-- distribuição, extensão e conexão. A água sobe em duas etapas: na parada 1 ela
-- entra nos prédios da várzea; na parada 2 cobre as ruas do plano leste. /parar
-- baixa a água.
--
-- A cópia própria deixa a época de hoje do 6.2 (x = 4000) intacta. Tudo o que muda
-- no mapa passa por A.guardar_e_por: o /restaurar e o desligamento do servidor
-- devolvem a cidade como estava. Nenhum nome de aluno é guardado.

local V = vale_paisagem
local A = V.ativ
local armazem = core.get_mod_storage()
local floor, abs, max, min, ceil = math.floor, math.abs, math.max, math.min, math.ceil

local function log(msg)
	core.log("action", "[vale_paisagem] " .. msg)
end

local K = 6                  -- número da cópia do vale
local OX = K * V.COPIA       -- deslocamento em x
A.ALAGA = 40                 -- etapa interna da atividade
V.EXTRAS_EPOCA[K] = V.EXTRAS_EPOCA[4]
local VERSAO = 1
local NIVEIS = {2, 3, 4}     -- etapas da água, em metros acima do nível normal do rio

local CONCRETO = "mcl_colorblocks:concrete_white"
local CALCADA = "mcl_colorblocks:concrete_silver"
local ASFALTO = "mcl_colorblocks:concrete_black"
local TELHADO = "mcl_colorblocks:concrete_grey"
local VIDRO = "mcl_core:glass"
local TIJOLO = "mcl_core:brick_block"
local AGUA = "vale_paisagem:agua_barrenta"

local function W(x, y, z) return {x = x + OX, y = y, z = z} end
local function perfil(x, z) return V.perfil(x, z) end
local function margem(z) return V.centro(z) + V.meia_largura(z) end

-- distância horizontal de um ponto (x local) até a margem do rio, em metros
local function do_rio(lx, z)
	return max(0, floor(abs(lx - V.centro(z)) - V.meia_largura(z) + 0.5))
end

----------------------------------------------------------------------
-- Bairro novo na várzea: prédios baixos entre o muro do rio e o plano leste
----------------------------------------------------------------------
local VARZEA = {}  -- {x1, z1, x2, z2, base}
local function definir_varzea()
	VARZEA = {}
	local z = -56
	while z <= 60 do
		local z2 = z + 5
		local ponte = z2 >= V.ESTRADA_Z[1] - 3 and z <= V.AVENIDA_Z[2] + 3
		if not ponte then
			-- começa 2 m depois do muro do rio e tem 5 m de frente; onde o fundo do
			-- prédio pega o barranco, o chão é cortado até o piso
			local xa = -999
			for zz = z, z2 do xa = max(xa, ceil(margem(zz) + 2)) end
			table.insert(VARZEA, {xa, z, xa + 4, z2})
		end
		z = z2 + 4
	end
end
definir_varzea()

local function por_mapa(x, y, z, nome)
	core.set_node(W(x, y, z), {name = nome})
end

local function construir_varzea()
	local paredes = {CONCRETO, TIJOLO, CALCADA}
	for i, b in ipairs(VARZEA) do
		local base = max(V.nivel(b[2]), V.nivel(b[4])) + 2
		b[5] = base
		local parede = paredes[(i % #paredes) + 1]
		for x = b[1], b[3] do
			for z = b[2], b[4] do
				for y = perfil(x, z), base do por_mapa(x, y, z, CALCADA) end
			end
		end
		local alto = base + 8
		for y = base + 1, alto do
			local k = (y - base - 1) % 4
			for x = b[1], b[3] do
				for z = b[2], b[4] do
					local borda = x == b[1] or x == b[3] or z == b[2] or z == b[4]
					if borda then
						local canto = (x == b[1] or x == b[3]) and (z == b[2] or z == b[4])
						-- porta no térreo, de frente para o plano leste (onde a água entra)
						local porta = x == b[3] and z == floor((b[2] + b[4]) / 2) and y <= base + 2
						local janela = not canto and (k == 1 or k == 2) and (x + z) % 3 ~= 0
						por_mapa(x, y, z, porta and "air" or janela and VIDRO or parede)
					else
						por_mapa(x, y, z, "air")
					end
				end
			end
		end
		for x = b[1], b[3] do
			for z = b[2], b[4] do por_mapa(x, alto + 1, z, TELHADO) end
		end
	end
	log(("alagamento: %d prédios no bairro novo da várzea"):format(#VARZEA))
end

local function ler_bases()
	for _, b in ipairs(VARZEA) do b[5] = max(V.nivel(b[2]), V.nivel(b[4])) + 2 end
end

-- prédio da várzea mais perto da ponte nova: é nele que fica a marca da água
local function predio_da_marca()
	local zp = (V.AVENIDA_Z[1] + V.AVENIDA_Z[2]) / 2
	local melhor, dm
	for _, b in ipairs(VARZEA) do
		local d = abs((b[2] + b[4]) / 2 - zp)
		if not dm or d < dm then melhor, dm = b, d end
	end
	return melhor
end

----------------------------------------------------------------------
-- Montagem da cópia
----------------------------------------------------------------------
local function construir_copia()
	local AR = V.AREA
	local t0 = os.clock()
	log("alagamento: gerando a cópia da cidade de hoje...")
	core.emerge_area({x = AR.x1 - 16 + OX, y = V.FUNDO, z = AR.z1 - 16}, {x = AR.x2 + 16 + OX, y = 120, z = AR.z2 + 16},
		function(_, _, faltam)
			if faltam > 0 then return end
			core.after(0.5, function()
				if not V.construir_epoca(K, 4) then return end
				construir_varzea()
				armazem:set_int("alagamento", VERSAO)
				V.alagamento_pronto = true
				log(("alagamento: cidade pronta em %.1f s"):format(os.clock() - t0))
			end)
		end)
end

local esperando = 0
core.register_globalstep(function(dtime)
	if V.alagamento_pronto or V.alagamento_montando then return end
	esperando = esperando + dtime
	if esperando < 2 then return end
	esperando = 0
	if not (V.epocas_prontas and V.vila_nova_pronta) then return end
	if armazem:get_int("alagamento") == VERSAO then
		ler_bases()
		V.alagamento_pronto = true
		return
	end
	V.alagamento_montando = true
	construir_copia()
end)

----------------------------------------------------------------------
-- Estado (só na memória)
----------------------------------------------------------------------
local S = {}
local function zerar()
	S.parada = nil     -- 0 (chuva começou), 1 a 4, "fim"
	S.nivel = 0        -- quantas etapas da água já subiram (0 a 3)
	S.baixou = false
	S.agua = {}        -- hashes dos blocos de água desta atividade
	S.feito = {}       -- [nome] = {[parada] = true ou dados}
	S.estacas = {}     -- distâncias até o rio, em metros (sem nome)
	S.num = {}         -- [parada] = {certo = n, errado = n, op = {}}
	S.achou4 = {}      -- [nome] = {asfalto = true, encosta = true}
end
zerar()
A.alaga = S

local function num(p)
	S.num[p] = S.num[p] or {certo = 0, errado = 0, op = {}}
	return S.num[p]
end

local function meu(player)
	local nome = player:get_player_name()
	S.feito[nome] = S.feito[nome] or {}
	return S.feito[nome]
end

----------------------------------------------------------------------
-- Textos (só EM; perguntas em palavras simples)
----------------------------------------------------------------------
local TX = {
	inicio = "Chuva forte sobre a cidade.\nO rio está enchendo entre os muros.",
	p1 = "Localização: onde?\nAche um prédio com água dentro e clique nele.",
	p2 = "Distribuição: como se espalha?\nVoe sobre a cidade, olhe as marcas azuis e responda.",
	p3 = "Extensão: até onde chega?\nAnde até a borda da água e finque uma estaca.",
	p4 = "Conexão: com o que se relaciona?\nClique no que mandou tanta água para o rio.",
	fim = "Assim, a Geografia nos ajuda a explicar os acontecimentos,\ne não apenas a descrevê-los.",
	baixou = "A água baixou. As estacas ficam.",
}

-- o princípio de cada parada, com a definição do caderno (E6, Cena 3)
local PRINCIPIO = {
	"Localização: a posição do fenômeno.",
	"Distribuição: como o fenômeno aparece no espaço.",
	"Extensão: o alcance espacial do fenômeno.",
	"Conexão: relações entre fenômenos e entre lugares.",
}

local LUGAR_MINUSC = {"prédios da várzea", "alto de um prédio", "borda da água", "terraço oeste"}
local LUGAR_NOME = {"PRÉDIOS DA VÁRZEA", "ALTO DE UM PRÉDIO", "BORDA DA ÁGUA", "TERRAÇO OESTE"}

----------------------------------------------------------------------
-- Lugares de cada parada (x local)
----------------------------------------------------------------------
-- borda leste da água mais alta numa linha z: primeiro ponto seco depois do rio
local function borda_leste(z)
	local Wn = V.nivel(z)
	for x = floor(V.centro(z)) + 2, 200 do
		local H, zona = perfil(x, z)
		if zona == "encosta" or H >= Wn + NIVEIS[#NIVEIS] then return x end
	end
	return 200
end

local function topo_do_lote(L)
	local cx, cz = floor((L[1] + L[3]) / 2), floor((L[2] + L[4]) / 2)
	for y = 100, 0, -1 do
		local n = A.ler(W(cx, y, cz)).name
		if n ~= "air" and n ~= "ignore" then return cx, y + 1, cz end
	end
	return cx, 40, cz
end

-- {x, y (ou nil = chão), z, olhar} de cada parada; 0 é o centro antigo, onde a chuva começa
local function lugar(n)
	if n == 0 then
		return {x = V.RUA_X[1] + 1, y = V.VILA.y + 1, z = 24, olhar = -math.pi / 2}
	elseif n == 1 then
		local b = predio_da_marca()
		return {x = b[3] + 4, z = b[2] - 3, olhar = math.pi / 2}
	elseif n == 2 then
		local x, y, z = topo_do_lote({48, -58, 70, -45})
		return {x = x, y = y, z = z, olhar = 0}
	elseif n == 3 then
		return {x = borda_leste(0) + 2, z = 0, olhar = math.pi / 2}
	elseif n == 4 then
		local z = -10
		return {x = floor(V.centro(z) - V.meia_largura(z) - 16), z = z, olhar = math.pi / 2}
	end
end

local function chao(x, z)
	for y = 90, -10, -1 do
		local n = A.ler(W(x, y, z)).name
		if n ~= "air" and n ~= "ignore" and n ~= AGUA and n ~= "vale_paisagem:cheia" then return y + 1 end
	end
	return (perfil(x, z)) + 1
end

local function levar_todos(n)
	local L = lugar(n)
	if not L then return false end
	local y0 = L.y or chao(L.x, L.z)
	for i, p in ipairs(core.get_connected_players()) do
		local dx = ((i - 1) % 3 - 1) * 1.4
		local dz = (floor((i - 1) / 3) % 3 - 1) * 1.4
		p:set_pos({x = L.x + OX + dx, y = y0 + 0.5, z = L.z + dz})
		p:set_look_horizontal(L.olhar)
		p:set_look_vertical(0.1)
	end
	return true
end

----------------------------------------------------------------------
-- Ferramentas e nomes na tela
----------------------------------------------------------------------
local ITEM = {
	luneta = "vale_paisagem:luneta",
	responder = "vale_paisagem:alaga_responder",
	estaca = "vale_paisagem:alaga_estaca",
}
local FERRAMENTA = {"luneta", "responder", "estaca", "luneta"}

local function dar_itens(player)
	local inv = player:get_inventory()
	inv:set_list("main", {})
	local f = FERRAMENTA[tonumber(S.parada) or 0]
	if f then inv:add_item("main", ITEM[f]) end
	inv:add_item("main", "vale_paisagem:dicas")
end

local nomes_hud = {}
local function nomes_apagar(player)
	local nome = player:get_player_name()
	for _, id in pairs(nomes_hud[nome] or {}) do player:hud_remove(id) end
	nomes_hud[nome] = nil
end

local function nomes_mostrar(player)
	nomes_apagar(player)
	local n = tonumber(S.parada)
	local L = n and lugar(n)
	if A.etapa ~= A.ALAGA or not L or not LUGAR_NOME[n] then return end
	local y = (L.y or chao(L.x, L.z)) + 6
	nomes_hud[player:get_player_name()] = {player:hud_add({
		type = "waypoint", name = LUGAR_NOME[n], text = " m", precision = 1, number = 0xFFE680,
		world_pos = {x = L.x + OX, y = y, z = L.z}, z_index = 5,
	})}
end

----------------------------------------------------------------------
-- Água: sobe em etapas, em lotes, para o jogo não travar
----------------------------------------------------------------------
local colunas -- {x, z, H, W, zona}
local function preparar_colunas()
	if colunas then return end
	colunas = {}
	local AR = V.AREA
	local topo = NIVEIS[#NIVEIS]
	for z = AR.z1, AR.z2 do
		for x = -90, 130 do
			local H, zona, Wn = perfil(x, z)
			if (zona == "rio" or zona == "varzea" or zona == "barranco" or zona == "plano") and H < Wn + topo then
				table.insert(colunas, {x, z, H, Wn, zona})
			end
		end
	end
	log(("alagamento: %d colunas onde a água pode chegar"):format(#colunas))
end

local function cobre(nome)
	if nome == "air" or nome:find("water_flowing") then return true end
	local def = core.registered_nodes[nome]
	if not def then return false end
	if def.buildable_to then return true end
	return core.get_item_group(nome, "plant") > 0 or core.get_item_group(nome, "flora") > 0
end

local enchendo = false
local function subir(k, depois)
	preparar_colunas()
	enchendo = true
	local alvo = NIVEIS[k]
	local i, n = 0, 0
	local function lote()
		if A.etapa ~= A.ALAGA then enchendo = false return end
		local fim = min(#colunas, i + 6000)
		for j = i + 1, fim do
			local c = colunas[j]
			if k > 1 or c[5] == "rio" then
				for y = c[4] + 1, c[4] + alvo do
					if y > c[3] then
						local pos = W(c[1], y, c[2])
						local h = core.hash_node_position(pos)
						if not S.agua[h] and cobre(A.ler(pos).name) then
							A.guardar_e_por(pos, AGUA)
							S.agua[h] = true
							n = n + 1
						end
					end
				end
			end
		end
		i = fim
		if i < #colunas then
			core.after(0, lote)
		else
			enchendo = false
			S.nivel = max(S.nivel, k)
			log(("alagamento: água a +%d m (%d blocos)"):format(alvo, n))
			if depois then depois() end
		end
	end
	lote()
end

-- Chuva só de gotas, presa a cada jogador. O tempo do Mineclonia não serve aqui: nesta
-- parte do mapa ele faz nevar e cobre o asfalto de neve.
local chuva_ids = {}   -- [nome] = id do jorro de gotas
local chovendo = false
local function chuva_em(player)
	local nome = player:get_player_name()
	if chuva_ids[nome] then return end
	chuva_ids[nome] = core.add_particlespawner({
		amount = 900, time = 0, attached = player,
		minpos = {x = -18, y = 10, z = -18}, maxpos = {x = 18, y = 14, z = 18},
		minvel = {x = -0.5, y = -22, z = -0.5}, maxvel = {x = 0.5, y = -18, z = 0.5},
		minexptime = 0.6, maxexptime = 0.9,
		minsize = 1.2, maxsize = 1.8,
		texture = "weather_pack_rain_raindrop_1.png",
		collisiondetection = true, collision_removal = true, vertical = true,
		playername = nome,
	})
end
local function tempo(estado)
	chovendo = estado ~= "none"
	for _, p in ipairs(core.get_connected_players()) do
		local nome = p:get_player_name()
		if chovendo then
			chuva_em(p)
		elseif chuva_ids[nome] then
			core.delete_particlespawner(chuva_ids[nome])
			chuva_ids[nome] = nil
		end
	end
end

local function tirar_agua()
	local n = 0
	for h in pairs(S.agua) do
		local orig = A.trocados[h]
		if orig then
			local q = core.get_position_from_hash(h)
			A.ler(q)
			core.set_node(q, orig)
			A.trocados[h] = nil
			n = n + 1
		end
	end
	S.agua = {}
	return n
end

-- Marcas azuis no alto de postes, nas ruas alagadas da cidade (parada 2)
local function postes()
	preparar_colunas()
	local n = 0
	for _, c in ipairs(colunas) do
		local x, z = c[1], c[2]
		if c[5] ~= "rio" and x % 14 == 0 and z % 14 == 0 and z >= V.CIDADE.z1 and z <= V.CIDADE.z2 then
			local topo = c[4] + NIVEIS[#NIVEIS]
			local chao_y = c[3]
			if A.ler(W(x, chao_y + 1, z)).name == AGUA then
				for y = chao_y + 1, topo + 2 do
					local pos = W(x, y, z)
					S.agua[core.hash_node_position(pos)] = nil
					A.guardar_e_por(pos, (y == topo + 2) and "mcl_wool:blue" or "mcl_fences:oak_fence")
				end
				n = n + 1
			end
		end
	end
	log(("alagamento: %d postes com marca azul"):format(n))
end

----------------------------------------------------------------------
-- Resposta na janela (parada 2)
----------------------------------------------------------------------
local PERG = {
	[2] = {
		pergunta = "Distribuição: como os lugares alagados aparecem na cidade?",
		ops = {
			{"a", "Juntos, numa faixa ao longo do rio", true,
				"Certo. Essa é a distribuição: as marcas azuis formam uma faixa contínua dos dois lados do rio."},
			{"b", "Espalhados pela cidade toda", false,
				"Voe de novo e olhe as marcas azuis: não há nenhuma no centro antigo nem na encosta. "
				.. "Elas ficam juntas, perto do rio."},
			{"c", "Numa área muito grande", false,
				"Isso é a extensão: até onde a água chega. A distribuição pergunta outra coisa: "
				.. "como ela se espalha, juntos ou espalhados?"},
		},
	},
}

local function formspec_perg(p)
	local P = PERG[p]
	local L = {
		"formspec_version[6]size[16,8]",
		"bgcolor[#00000080;true]",
		"box[0,0;16,8;#1B2838FF]",
		"style_type[label;font_size=*1.3;font=bold;textcolor=#FFE36E]",
		"label[0.5,0.8;", core.formspec_escape(P.pergunta), "]",
		"style_type[button_exit;font_size=*1.1;textcolor=#FFFFFF;bgcolor=#2E4560]",
	}
	for i, op in ipairs(P.ops) do
		table.insert(L, ("button_exit[0.5,%.2f;15,1.6;%s;%s]"):format(1.5 + (i - 1) * 1.95, op[1],
			core.formspec_escape(op[2])))
	end
	return table.concat(L)
end

local function abrir_perg(player, p)
	if not PERG[p] then return end
	core.show_formspec(player:get_player_name(), "vale_paisagem:alaga_perg", formspec_perg(p))
end

function A.alaga_responder(player, p, letra)
	if tonumber(S.parada) ~= p or not PERG[p] then return false end
	local op
	for _, o in ipairs(PERG[p].ops) do
		if o[1] == letra then op = o end
	end
	if not op then return false end
	local nu = num(p)
	nu.op[letra] = (nu.op[letra] or 0) + 1
	local m = meu(player)
	if op[3] then
		if not m[p] then nu.certo = nu.certo + 1 end
		m[p] = true
	else
		nu.errado = nu.errado + 1
	end
	A.retorno(player, op[4], 14)
	A.guia_atualizar(player)
	return true, op[3]
end

core.register_on_player_receive_fields(function(player, formname, fields)
	if formname ~= "vale_paisagem:alaga_perg" then return end
	local p = tonumber(S.parada)
	if p and PERG[p] then
		for _, op in ipairs(PERG[p].ops) do
			if fields[op[1]] then A.alaga_responder(player, p, op[1]) break end
		end
	end
	return true
end)

----------------------------------------------------------------------
-- O que o aluno clicou (paradas 1 e 4)
----------------------------------------------------------------------
local function e_agua(n)
	return n == AGUA or n == "vale_paisagem:cheia" or n:find("water") ~= nil
end

local function predio_varzea(lx, y, z)
	for _, b in ipairs(VARZEA) do
		if lx >= b[1] - 1 and lx <= b[3] + 1 and z >= b[2] - 1 and z <= b[4] + 1 and y >= (b[5] or 0) - 1 then
			return b
		end
	end
end

local function no_lote(lx, z)
	for _, L in ipairs(V.LOTES) do
		if lx >= L[1] and lx <= L[3] and z >= L[2] and z <= L[4] then return L end
	end
end

local function e_predio(n)
	return n == VIDRO or n == TIJOLO or n == TELHADO or n == CONCRETO or n == CALCADA
end

-- parada 4 (conexão): o que mandou tanta água para o rio
local function tipo4(pos, n, lx, z)
	if e_agua(n) then return "rio" end
	local _, zona, _, _, t = perfil(lx, z)
	if n == CONCRETO and t < 2 then return "muro" end
	if n == ASFALTO or n == CALCADA then return "asfalto" end
	if e_predio(n) then return "telhado" end
	if zona == "encosta" then
		if core.get_item_group(n, "leaves") > 0 or core.get_item_group(n, "tree") > 0 then return "mata" end
		if V.zona_extra(pos.x, z) == "clareira" then return "encosta" end
		return "encosta_mata"
	end
	return nil
end

local RESP4 = {
	rio = "O rio está aqui, mas estar perto do rio é só uma associação. Para explicar, ligue a enchente "
		.. "ao que mandou a água para ele: onde a chuva caiu e correu depressa?",
	muro = "O muro só guia a água entre as margens; na cheia ela passa por cima. "
		.. "Procure onde a chuva cai e corre direto para o rio.",
	asfalto = "Certo: conexão com a ocupação humana. No asfalto a chuva não entra no chão "
		.. "e escorre pelas ruas até o rio.",
	telhado = "Certo: conexão com a ocupação humana. Telhado e parede não deixam a chuva entrar no chão; "
		.. "ela escorre até o rio.",
	encosta = "Certo: conexão com o relevo. Na encosta sem mata a chuva desce depressa e chega ao rio mais cedo.",
	mata = "Na mata a chuva entra no chão devagar. Pouca água corre daqui direto para o rio.",
	encosta_mata = "Esta parte da encosta tem mata: a chuva entra no chão devagar. Procure a encosta sem árvores.",
}

local function gotas(pos, tipo, z)
	local para_rio = (V.centro(z) + OX > pos.x) and 1 or -1
	local def = {
		amount = 60, time = 3,
		minpos = vector.offset(pos, -1.5, 1, -1.5), maxpos = vector.offset(pos, 1.5, 2, 1.5),
		minexptime = 1.2, maxexptime = 2,
		minsize = 1.5, maxsize = 2.5,
		texture = "weather_pack_rain_raindrop_1.png",
		collisiondetection = false,
	}
	if tipo == "mata" or tipo == "encosta_mata" then
		-- a água entra no chão
		def.minvel, def.maxvel = {x = 0, y = -1.5, z = 0}, {x = 0, y = -1, z = 0}
	elseif tipo == "rio" then
		def.minvel, def.maxvel = {x = 0, y = 0, z = 2}, {x = 0, y = 0, z = 3}
	else
		-- a água corre para o rio
		def.minvel = {x = 3 * para_rio, y = -0.3, z = -0.3}
		def.maxvel = {x = 5 * para_rio, y = 0, z = 0.3}
	end
	core.add_particlespawner(def)
end

-- O aluno clica com a luneta (ou o teste), no ponto pos do mundo
function A.luneta_alaga(player, pos, n)
	local p = tonumber(S.parada)
	if not (p == 1 or p == 4) then
		A.retorno(player, "Agora a luneta não conta. Leia a frase do alto da tela.")
		return false
	end
	if not pos then
		A.retorno(player, "Mire num ponto da cidade e clique.")
		return false
	end
	n = n or A.ler(pos).name
	local lx, z = pos.x - OX, pos.z
	local m = meu(player)
	local nu = num(p)
	if p == 1 then
		local b = predio_varzea(lx, pos.y, z)
		if b then
			local d = vector.distance(player:get_pos(), pos)
			if d > 14 then
				A.retorno(player, "Este prédio fica na beira do rio. Chegue perto dele para ver a água lá dentro.")
				return false
			end
			if not m[1] then nu.certo = nu.certo + 1 end
			m[1] = true
			local zp = (V.AVENIDA_Z[1] + V.AVENIDA_Z[2]) / 2
			A.retorno(player, ("Isso é a localização. Pela coordenada: x = %d, z = %d. Pelos vizinhos: "
				.. "na beira do rio, a %d m dele e a %d m da ponte nova, do lado leste."):format(pos.x, pos.z,
				do_rio(lx, z), floor(abs((b[2] + b[4]) / 2 - zp) + 0.5)), 16)
			A.guia_atualizar(player)
			return true, "certo"
		end
		nu.errado = nu.errado + 1
		if no_lote(lx, z) then
			A.retorno(player, "Este prédio está mais longe do rio, sobre uma base mais alta: "
				.. "a água ainda não entrou nele. Procure um prédio com água dentro.")
		elseif e_agua(n) then
			A.retorno(player, "Isso é a água. Clique no prédio que ela invadiu.")
		else
			A.retorno(player, "Aqui não há prédio alagado. Os nomes amarelos na tela mostram onde ir.")
		end
		return true, "errado"
	elseif p == 4 then
		local tipo = tipo4(pos, n, lx, z)
		if not tipo then
			A.retorno(player, "Mire no rio, no muro, nas ruas, nos prédios ou na encosta.")
			return false
		end
		gotas(pos, tipo, z)
		S.achou4[player:get_player_name()] = S.achou4[player:get_player_name()] or {}
		local achou = S.achou4[player:get_player_name()]
		nu.op[tipo] = (nu.op[tipo] or 0) + 1
		if tipo == "asfalto" or tipo == "telhado" then
			achou.asfalto = true
		elseif tipo == "encosta" then
			achou.encosta = true
		end
		local tudo = achou.asfalto and achou.encosta
		if tudo and not m[4] then
			m[4] = true
			nu.certo = nu.certo + 1
		end
		A.retorno(player, RESP4[tipo] .. (tudo and " Você ligou a enchente à chuva, à cidade e ao relevo: "
			.. "isso é a conexão." or ""), 14)
		A.guia_atualizar(player)
		return true, tipo
	end
end

----------------------------------------------------------------------
-- Estaca (parada 3)
----------------------------------------------------------------------
local function agua_perto(pos)
	for dx = -2, 2 do
		for dz = -2, 2 do
			for dy = -1, 1 do
				if e_agua(A.ler(vector.offset(pos, dx, dy, dz)).name) then return true end
			end
		end
	end
	return false
end

function A.alaga_estaca(player, pos)
	if tonumber(S.parada) ~= 3 then
		A.retorno(player, "A estaca é da parada 3.")
		return false
	end
	if not pos then
		A.retorno(player, "Clique no chão, onde a água para.")
		return false
	end
	local nu = num(3)
	if vector.distance(player:get_pos(), pos) > 7 then
		A.retorno(player, "Chegue perto: a estaca vai onde você está, na borda da água.")
		return false
	end
	local n = A.ler(pos).name
	local lx, z = pos.x - OX, pos.z
	if e_agua(n) or e_agua(A.ler(vector.offset(pos, 0, 1, 0)).name) then
		nu.errado = nu.errado + 1
		A.retorno(player, "Aqui ainda tem água. A água vai além daqui: siga até onde ela para.")
		return true, "agua"
	end
	if no_lote(lx, z) then
		nu.errado = nu.errado + 1
		A.retorno(player, "Isso é a base de um prédio, cercada de água. A borda é onde a água para no terreno.")
		return true, "ilha"
	end
	if not agua_perto(vector.offset(pos, 0, 1, 0)) then
		nu.errado = nu.errado + 1
		A.retorno(player, "A água não chegou aqui. Volte até onde ela para.")
		return true, "seco"
	end
	local topo = vector.offset(pos, 0, 1, 0)
	A.guardar_e_por(topo, "mcl_fences:oak_fence")
	A.guardar_e_por(vector.offset(pos, 0, 2, 0), "mcl_wool:yellow")
	local d = do_rio(lx, z)
	local lado = (lx > V.centro(z)) and "leste" or "oeste"
	table.insert(S.estacas, {d, lado})
	local m = meu(player)
	if not m[3] then nu.certo = nu.certo + 1 end
	m[3] = {d, lado}
	A.retorno(player, ("Essa é a extensão: a água chegou a %d m do rio, do lado %s. "
		.. "Do outro lado do rio, até onde ela chegou?"):format(d, lado), 14)
	A.guia_atualizar(player)
	return true, "borda", d
end

----------------------------------------------------------------------
-- Itens
----------------------------------------------------------------------
core.register_craftitem(ITEM.responder, {
	description = "Responder: clique para abrir a pergunta da parada",
	inventory_image = "mcl_books_book_writable.png",
	wield_image = "mcl_books_book_writable.png",
	stack_max = 1,
	groups = {not_in_creative_inventory = 1},
	on_use = function(itemstack, user)
		if user and user:is_player() then
			local p = tonumber(S.parada)
			if PERG[p] then abrir_perg(user, p) else A.retorno(user, "Não há pergunta para responder agora.") end
		end
		return itemstack
	end,
	on_drop = function(itemstack) return itemstack end,
})

local function usar_estaca(itemstack, user, pointed)
	if not (user and user:is_player()) then return itemstack end
	local pos
	if pointed and pointed.type == "node" then pos = pointed.under end
	A.alaga_estaca(user, pos)
	return itemstack
end
core.register_craftitem(ITEM.estaca, {
	description = "Estaca: clique no chão, na borda da água",
	inventory_image = "mcl_fences_fence_oak.png",
	wield_image = "mcl_fences_fence_oak.png",
	stack_max = 1,
	range = 6,
	groups = {not_in_creative_inventory = 1},
	on_use = usar_estaca,
	on_place = usar_estaca,
	on_drop = function(itemstack) return itemstack end,
})

----------------------------------------------------------------------
-- Abrir as paradas
----------------------------------------------------------------------
local function avisar_todos()
	local def = PRINCIPIO[tonumber(S.parada) or 0] or ""
	for _, p in ipairs(core.get_connected_players()) do
		dar_itens(p)
		nomes_mostrar(p)
		A.retorno(p, def, 30)
		A.zoom_desligar(p)
	end
	A.guia_todos()
end

function A.abrir_alaga(qual)
	qual = (qual or ""):lower()
	if not V.alagamento_pronto then
		return false, "A cidade da atividade ainda está sendo montada. Tente de novo em um minuto."
	end
	if qual == "levar" then
		local n = tonumber(S.parada)
		if A.etapa ~= A.ALAGA or not n then return false, "Abra uma parada antes (/alagamento 1 a 4)." end
		levar_todos(n)
		return true, ("Todos levados para a parada %d."):format(n)
	end
	local n = tonumber(qual)
	if not (qual == "" or qual == "fim" or (n and n >= 1 and n <= 4 and n == floor(n))) then
		return false, "Use /alagamento, /alagamento 1 a 4, /alagamento levar ou /alagamento fim."
	end
	if enchendo then return false, "Espere a água terminar de subir (alguns segundos)." end
	local nova = A.etapa ~= A.ALAGA
	if nova then
		local tiradas = A.tirar_bandeiras(A.ALAGA)
		if tiradas > 0 then log(("alagamento: %d bandeiras de outro trecho tiradas"):format(tiradas)) end
		A.etapa = A.ALAGA
		A.pergunta, A.parada, A.epoca = nil, nil, nil
		for _, p in ipairs(core.get_connected_players()) do A.guias_apagar(p) end
	end
	if qual == "" then
		if not nova and S.parada then return false, "A chuva já começou. Siga com /alagamento 1." end
		S.parada = 0
		tempo("rain")
		levar_todos(0)
		A.frase_todos(TX.inicio)
		avisar_todos()
		subir(1)
		return true, "Chuva forte na cidade de hoje; o rio enche entre os muros. Todos no centro antigo."
	end
	if S.parada == nil then
		S.parada = 0
		tempo("rain")
	end
	if qual == "fim" then
		S.parada = "fim"
		A.frase_todos(TX.fim)
		avisar_todos()
		return true, "Frase final do caderno na tela de todos."
	end
	S.parada = n
	A.frase_todos(TX["p" .. n])
	avisar_todos()
	-- a água acompanha as paradas 1 e 2; na 3 e na 4 ela já está alta
	local alvo = (n == 1) and 2 or 3
	if not S.baixou and S.nivel < alvo then
		local function etapa_seguinte(k)
			if k > alvo then
				if n >= 2 and not S.postes then
					S.postes = true
					postes()
				end
				return
			end
			if S.nivel >= k then return etapa_seguinte(k + 1) end
			subir(k, function() etapa_seguinte(k + 1) end)
		end
		etapa_seguinte(1)
	end
	return true, ("Parada %d de 4. A pé; use /alagamento levar (Levar todos) se faltar tempo."):format(n)
end

function A.parar_alaga()
	if enchendo then return false, "Espere a água terminar de subir." end
	tempo("none")
	local n = tirar_agua()
	S.baixou = true
	A.frase_todos(TX.baixou)
	return true, ("A água baixou (%d blocos)."):format(n)
end

-- /parar serve à chuva da L3 e a esta
local parar_vila = A.parar_chuva
function A.parar_chuva()
	if A.etapa == A.ALAGA then return A.parar_alaga() end
	return parar_vila()
end

-- Quem sai da atividade leva a chuva junto
local etapa_antes = 0
core.register_globalstep(function(dtime)
	if etapa_antes == A.ALAGA and A.etapa ~= A.ALAGA then
		tempo("none")
		for _, p in ipairs(core.get_connected_players()) do nomes_apagar(p) end
	end
	etapa_antes = A.etapa
end)

local restaurar_antes = A.restaurar
function A.restaurar()
	S.agua = {}
	local ok, msg = restaurar_antes()
	zerar()
	tempo("none")
	return ok, msg
end

----------------------------------------------------------------------
-- Guia: lista, dicas e "Como jogar"
----------------------------------------------------------------------
local VERDE = "#9BE38A"
local function feito(t) return core.colorize(VERDE, "[x] " .. t) end
local function falta(t) return "[  ] " .. t end

local CURTO = {
	"Localização: onde?", "Distribuição: como se espalha?", "Extensão: até onde chega?",
	"Conexão: com o que se relaciona?",
}
local TAREFA = {"Prédio com água achado", "Resposta certa", "Estaca na borda da água", "As duas ligações achadas"}

A.guias = A.guias or {}
A.guias[A.ALAGA] = {
	lista = function(player)
		local m = S.feito[player:get_player_name()] or {}
		local L = {"Investigue o alagamento"}
		local n = tonumber(S.parada)
		if S.parada == 0 then
			table.insert(L, "A chuva começou.")
			table.insert(L, "Espere a parada 1.")
		elseif n then
			table.insert(L, ("Parada %d de 4"):format(n))
			table.insert(L, CURTO[n])
			table.insert(L, "Lugar: " .. LUGAR_MINUSC[n])
			local t = TAREFA[n]
			if n == 3 and type(m[3]) == "table" then t = ("Estaca a %d m do rio (%s)"):format(m[3][1], m[3][2]) end
			if n == 4 and not m[4] then
				local a = S.achou4[player:get_player_name()] or {}
				table.insert(L, a.asfalto and feito("Uma ligação achada") or falta("Uma ligação"))
				table.insert(L, a.encosta and feito("Outra ligação achada") or falta("Outra ligação"))
			else
				table.insert(L, m[n] and feito(t) or falta(t))
			end
		elseif S.parada == "fim" then
			local c = 0
			for k = 1, 4 do if m[k] then c = c + 1 end end
			table.insert(L, ("Paradas resolvidas: %d de 4"):format(c))
		end
		return table.concat(L, "\n")
	end,
	dicas = function()
		local n = tonumber(S.parada)
		local D = {
			{"O nome amarelo na tela mostra onde ficam os prédios na beira do rio.",
				"Entre num prédio com água dentro e clique na parede dele.",
				"Depois compare: a coordenada diz onde é? E \"perto da ponte, na beira do rio\", diz?"},
			{"Voe com a tecla K e suba bem alto.", "Os postes com lã azul marcam as ruas alagadas.",
				"Olhe a forma: as marcas fazem uma faixa só ou pontos soltos pela cidade?"},
			{"Ande para longe do rio até seus pés saírem da água.",
				"Clique no chão seco, bem na beira da água.",
				"Depois cruze o rio: do outro lado a água chega tão longe?"},
			{"Olhe para trás, para a encosta, e para a frente, para o rio e a cidade.",
				"São duas ligações: uma está na cidade, a outra na encosta.",
				"Onde a chuva não consegue entrar no chão?"},
		}
		return D[n or 0] or {"Espere o professor abrir a próxima parada."}
	end,
	como = {
		["6"] = {
			titulo = "Investigue o alagamento",
			fazer = "Uma chuva forte alaga a cidade. Em quatro paradas você usa quatro princípios do raciocínio "
				.. "geográfico: localização, distribuição, extensão e conexão. Em cada uma, vá até o lugar e responda "
				.. "fazendo algo: clicando, fincando uma estaca ou escolhendo uma resposta.",
			exemplo = "Na parada 1, localização, entre num prédio com água dentro e clique nele com a luneta.",
			teclas = "Ande com W, A, S, D e voe com a tecla K até o nome amarelo na tela. A ferramenta da parada fica "
				.. "na tecla 1; clique com o botão esquerdo (no celular, toque). O botão direito da luneta aproxima a vista.",
			fim = "A lista à direita mostra a parada e o que falta. Ao acertar, a caixa fica verde.",
		},
	},
}
A.guias[A.ALAGA].como.em = A.guias[A.ALAGA].como["6"]

----------------------------------------------------------------------
-- Painel (só números)
----------------------------------------------------------------------
function A.painel_alaga()
	local L = {"INVESTIGUE O ALAGAMENTO"}
	if S.parada == nil then
		table.insert(L, "  ainda não aberta")
		return L
	end
	for p = 1, 4 do
		local nu = S.num[p]
		if nu then
			local ops = {}
			for k, v in pairs(nu.op) do table.insert(ops, k .. " " .. v) end
			table.sort(ops)
			table.insert(L, ("  parada %d: %d resolveram, %d tentativas erradas%s"):format(p, nu.certo, nu.errado,
				#ops > 0 and ("; escolhas: " .. table.concat(ops, ", ")) or ""))
		end
	end
	if #S.estacas > 0 then
		local d = {}
		for _, e in ipairs(S.estacas) do table.insert(d, e[1] .. " m (" .. e[2] .. ")") end
		table.insert(L, "  estacas na borda: " .. table.concat(d, ", "))
	end
	table.insert(L, ("  água: +%d m acima do nível normal (altura ilustrativa)"):format(NIVEIS[S.nivel] or 0))
	return L
end

----------------------------------------------------------------------
-- Comandos
----------------------------------------------------------------------
core.register_chatcommand("alagamento", {
	params = "[1-4|levar|fim]",
	description = "Investigue o alagamento (EM): sem parâmetro começa a chuva; 1 a 4 abre as paradas",
	privs = {professor = true},
	func = function(_, param) return A.abrir_alaga(param) end,
})

-- Testes e capturas: /teste_alaga ir <n> | clicar <alvo> | responder <letra> | estaca <borda|agua|seco>
local function alvo_de_teste(alvo)
	local b = predio_da_marca()
	if alvo == "predio_varzea" then
		return W(b[3], b[5] + 2, b[2] + 1)
	elseif alvo == "predio_plano" then
		local L = V.LOTES[3]
		return W(L[1], (perfil(L[1], L[2])) + 3, L[2] + 1)
	elseif alvo == "agua" or alvo == "rio" then
		local z = 0
		return W(floor(V.centro(z)), V.nivel(z), z)
	elseif alvo == "asfalto" then
		return W(44, chao(44, 30) - 1, 30)
	elseif alvo == "encosta" then
		local C = V.CLAREIRA
		local x, z = floor((C.x1 + C.x2) / 2), floor((C.z1 + C.z2) / 2)
		return W(x, chao(x, z) - 1, z)
	elseif alvo == "mata" then
		return W(-100, chao(-100, 60) - 1, 60)
	end
end

local function estaca_de_teste(tipo, player)
	local z = -3   -- numa rua entre os lotes do plano leste
	local xb = borda_leste(z)
	local x = (tipo == "borda") and xb or (tipo == "agua") and xb - 3 or xb + 8
	local y = chao(x, z) - 1
	if tipo == "agua" then y = perfil(x, z) end
	player:set_pos({x = x + OX + 1, y = y + 1.5, z = z + 1})
	return W(x, y, z)
end

core.register_chatcommand("teste_alaga", {
	params = "ir <n> | clicar <alvo> | responder <letra> | estaca <borda|agua|seco>",
	description = "Teste: simula o aluno na atividade Investigue o alagamento",
	privs = {professor = true},
	func = function(nome, param)
		local player = core.get_player_by_name(nome)
		if not player then return false, "Só dentro do jogo." end
		if not V.alagamento_pronto then
			return false, "A cidade da atividade ainda está sendo montada. Tente de novo em um minuto."
		end
		local acao, arg = (param or ""):match("^(%S+)%s*(%S*)$")
		if acao == "ir" then
			local n0 = tonumber(arg) or 0
			local L = lugar(n0)
			if not L or n0 == 0 then return false, "Use /teste_alaga ir 1 a 4" end
			player:set_pos({x = L.x + OX, y = (L.y or chao(L.x, L.z)) + 0.5, z = L.z})
			player:set_look_horizontal(L.olhar)
			return true, ("No lugar da parada %s: %d,%d"):format(arg, L.x + OX, L.z)
		elseif acao == "clicar" then
			local pos = alvo_de_teste(arg)
			if not pos then
				return false, "Alvos: predio_varzea, predio_plano, agua, rio, asfalto, encosta, mata"
			end
			if arg == "predio_varzea" then
				player:set_pos({x = pos.x + 3, y = pos.y, z = pos.z})
			end
			local _, r = A.luneta_alaga(player, pos, A.ler(pos).name)
			return true, ("clique em %s (%s): %s"):format(arg, A.ler(pos).name, tostring(r))
		elseif acao == "responder" then
			local p = tonumber(S.parada)
			core.close_formspec(nome, "vale_paisagem:alaga_perg")
			local ok, certo = A.alaga_responder(player, p, arg)
			if not ok then return false, "Sem pergunta aberta para essa letra." end
			return true, ("parada %d, resposta %s: %s"):format(p, arg, certo and "certa" or "errada")
		elseif acao == "estaca" then
			local pos = estaca_de_teste(arg, player)
			local _, r, d = A.alaga_estaca(player, pos)
			return true, ("estaca (%s) em %s: %s%s"):format(arg, core.pos_to_string(pos), tostring(r),
				d and (", " .. d .. " m do rio") or "")
		elseif acao == "medir" then
			local b = predio_da_marca()
			return true, ("borda leste em z=0: x=%d (%d m do rio); %d prédios na várzea; prédio da parada 1 z=%d..%d")
				:format(borda_leste(0) + OX, do_rio(borda_leste(0), 0), #VARZEA, b[2], b[4])
		end
		return false, "Use /teste_alaga ir|clicar|responder|estaca|medir"
	end,
})

----------------------------------------------------------------------
-- Entrada e saída de jogadores
----------------------------------------------------------------------
core.register_on_joinplayer(function(player)
	if A.etapa ~= A.ALAGA then return end
	core.after(1.2, function()
		if not player:is_player() then return end
		dar_itens(player)
		local L = lugar(tonumber(S.parada) or 0) or lugar(0)
		player:set_pos({x = L.x + OX, y = (L.y or chao(L.x, L.z)) + 0.5, z = L.z})
		A.frase_de(player, A.frase)
		nomes_mostrar(player)
		if chovendo then chuva_em(player) end
	end)
end)

core.register_on_leaveplayer(function(player)
	local nome = player:get_player_name()
	nomes_hud[nome] = nil
	chuva_ids[nome] = nil
end)
