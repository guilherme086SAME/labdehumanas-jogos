-- Onde fundar a vila? (P-6.3-L3). Página de design: notas/design/luanti-onde-fica-a-vila.md
--
-- Uma quinta cópia do vale (x = 5000) mostra o vale de antes da vila: mata fechada,
-- a trilha e quatro terrenos abertos, cada um com uma torre de marco: VÁRZEA,
-- ENCOSTA, TERRAÇO e PLANO. Cada aluno constrói uma casa (várzea, encosta ou
-- terraço), abre um trecho de estrada (pela beira do rio ou pela meia encosta) e
-- planta uma roça (plano ou encosta). Com /chuva_forte o rio sobe 3 m, a terra da
-- encosta desliza e a água fica barrenta rio abaixo. A versão curta usa só a casa.
--
-- Tudo o que muda no mapa durante a atividade (peças, água, deslizamento) passa por
-- A.guardar_e_por: o /restaurar e o desligamento do servidor devolvem o vale como
-- estava. Nenhum nome de aluno é guardado: "quem construiu o quê" fica só na memória.

local V = vale_paisagem
local A = V.ativ
local armazem = core.get_mod_storage()
local floor, abs, max, min, sqrt = math.floor, math.abs, math.max, math.min, math.sqrt

local function log(msg)
	core.log("action", "[vale_paisagem] " .. msg)
end

local K = 5                 -- número da cópia do vale
local OX = K * V.COPIA      -- deslocamento em x
A.VILA = 30                 -- etapa interna da atividade
V.EXTRAS_EPOCA[K] = {}      -- nesta cópia não há pinheiral, clareira nem margem sem mata
local VERSAO = 1
local CHEIA_M = 3           -- altura da cheia, ilustrativa

local function existe(...)
	for _, n in ipairs({...}) do
		if core.registered_nodes[n] then return n end
	end
end

----------------------------------------------------------------------
-- Terrenos (coordenadas locais da cópia; x do mundo = x + OX)
----------------------------------------------------------------------
local function perfil(x, z) return V.perfil(x, z) end

local T = {
	varzea = {placa = "VÁRZEA", nome = "na várzea", casa = true,
		ret = {x1 = -40, x2 = 12, z1 = -100, z2 = 10},
		ok = function(x, z)
			local _, zona, _, _, _, d = perfil(x, z)
			return zona == "varzea" and d < 0
		end},
	encosta = {placa = "ENCOSTA", nome = "na encosta", casa = true, roca = true,
		ret = {x1 = -132, x2 = -76, z1 = -24, z2 = 4},
		ok = function(x, z)
			local _, zona, _, s, _, d = perfil(x, z)
			return zona == "encosta" and d < 0 and s >= 2 and s <= 30
		end},
	terraco = {placa = "TERRAÇO", nome = "no terraço", casa = true,
		ret = {x1 = -63, x2 = -43, z1 = 21, z2 = 45},
		ok = function(x, z)
			local _, zona = perfil(x, z)
			return zona == "vila"
		end},
	plano = {placa = "PLANO", nome = "no plano", roca = true,
		ret = {x1 = 30, x2 = 54, z1 = -22, z2 = 6},
		ok = function(x, z)
			local _, zona, _, _, t, d = perfil(x, z)
			return zona == "plano" and d > 0 and t >= 12
		end},
}
local ORDEM = {"varzea", "encosta", "terraco", "plano"}
A.VILA_TERRENOS = T

-- primeira coluna fora d'água na margem oeste, contando do rio para fora
local function borda_oeste(z)
	return floor(V.centro(z) - V.meia_largura(z))
end

local function encosta_oeste(z, s_alvo)
	for x = floor(V.centro(z)), -200, -1 do
		local _, zona, _, s = perfil(x, z)
		if zona == "encosta" and s >= s_alvo then return x end
	end
	return -120
end

-- torres: uma por terreno, ao lado dele
local function definir_torres()
	T.varzea.torre = {x = borda_oeste(-46) - 8, z = -46}
	T.encosta.torre = {x = encosta_oeste(-10, 1), z = -10}
	T.terraco.torre = {x = -53, z = 50}
	T.plano.torre = {x = 45, z = 12}
end
definir_torres()

local function perto_da_torre(x, z)
	for _, k in ipairs(ORDEM) do
		local t = T[k].torre
		if abs(x - t.x) <= 4 and abs(z - t.z) <= 4 then return true end
	end
	return false
end

-- Vagas de 3 × 3 m (casa ou roça), a cada 4 m
local function vaga_valida(tk, cx, cz)
	local lo, hi = 999, -999
	for dx = -1, 1 do
		for dz = -1, 1 do
			if not T[tk].ok(cx + dx, cz + dz) or perto_da_torre(cx + dx, cz + dz) then return false end
			local H = perfil(cx + dx, cz + dz)
			lo, hi = min(lo, H), max(hi, H)
		end
	end
	-- no morro a casa ganha alicerce: aceita até 4 m de desnível debaixo dela
	return hi - lo <= ((tk == "encosta") and 4 or 2)
end

local function definir_vagas()
	for _, k in ipairs(ORDEM) do
		local t = T[k]
		t.vagas = {}
		local r = t.ret
		if k == "varzea" then
			-- faixa estreita na beira do rio: uma vaga a cada 4 m, a mais perto da água
			for cz = r.z1 + 1, r.z2 - 1, 4 do
				for cx = borda_oeste(cz) - 1, borda_oeste(cz) - 6, -1 do
					if vaga_valida(k, cx, cz) then
						table.insert(t.vagas, {x = cx, z = cz})
						break
					end
				end
			end
		else
			for cz = r.z1 + 1, r.z2 - 1, 4 do
				for cx = r.x1 + 1, r.x2 - 1, 4 do
					if vaga_valida(k, cx, cz) then table.insert(t.vagas, {x = cx, z = cz}) end
				end
			end
		end
	end
end
definir_vagas()

----------------------------------------------------------------------
-- As duas estradas: da ponta norte do terraço até o norte do vale
----------------------------------------------------------------------
local INICIO = {x = -42, z = 48}
local FIM_Z = 170
local function linha(pontos)
	-- amostra de metro em metro
	local S = {}
	for i = 1, #pontos - 1 do
		local a, b = pontos[i], pontos[i + 1]
		local d = sqrt((b.x - a.x) ^ 2 + (b.z - a.z) ^ 2)
		local n = math.max(1, math.floor(d + 0.5))
		for k = 0, n - 1 do
			local f = k / n
			local x, z = floor(a.x + (b.x - a.x) * f + 0.5), floor(a.z + (b.z - a.z) * f + 0.5)
			local u = S[#S]
			if not u or u.x ~= x or u.z ~= z then table.insert(S, {x = x, z = z}) end
		end
	end
	local u = pontos[#pontos]
	table.insert(S, {x = u.x, z = u.z})
	return S
end

local ESTRADAS = {
	rio = {placa = "BEIRA DO RIO", nome = "da beira do rio"},
	encosta = {placa = "MEIA ENCOSTA", nome = "da meia encosta"},
}
A.VILA_ESTRADAS = ESTRADAS
local TRECHO = 8 -- metros por trecho aberto

local function definir_estradas()
	local p_rio = {INICIO, {x = borda_oeste(54) - 3, z = 54}}
	for z = 58, FIM_Z, 4 do table.insert(p_rio, {x = borda_oeste(z) - 3, z = z}) end
	local p_enc = {INICIO, {x = encosta_oeste(62, 12), z = 62}}
	for z = 66, FIM_Z, 4 do table.insert(p_enc, {x = encosta_oeste(z, 12), z = z}) end
	ESTRADAS.rio.S = linha(p_rio)
	ESTRADAS.encosta.S = linha(p_enc)
	for _, e in pairs(ESTRADAS) do
		local comp, sobe, desce = 0, 0, 0
		local H0 = perfil(e.S[1].x, e.S[1].z)
		local Hmax = H0
		for i = 2, #e.S do
			local a, b = e.S[i - 1], e.S[i]
			comp = comp + sqrt((b.x - a.x) ^ 2 + (b.z - a.z) ^ 2)
			local ha, hb = perfil(a.x, a.z), perfil(b.x, b.z)
			if hb > ha then sobe = sobe + (hb - ha) else desce = desce + (ha - hb) end
			Hmax = max(Hmax, hb)
		end
		e.comprimento, e.sobe, e.desce = floor(comp + 0.5), sobe, desce
		e.mais_alto = Hmax - H0
		e.trechos = math.ceil(#e.S / TRECHO)
	end
	local r, c = ESTRADAS.rio, ESTRADAS.encosta
	A.VILA_MEDIDA = {
		a_mais = c.comprimento - r.comprimento,
		pct = floor((c.comprimento - r.comprimento) / r.comprimento * 100 + 0.5),
		sobe_encosta = c.sobe, sobe_rio = r.sobe,
		comp_rio = r.comprimento, comp_encosta = c.comprimento,
	}
end
definir_estradas()

----------------------------------------------------------------------
-- Montagem da cópia: vale de 1890, terrenos abertos, torres e estacas
----------------------------------------------------------------------
local function W(x, y, z) return {x = x + OX, y = y, z = z} end

local function vegetal(n)
	return core.get_item_group(n, "leaves") > 0 or core.get_item_group(n, "tree") > 0
		or core.get_item_group(n, "plant") > 0 or core.get_item_group(n, "flower") > 0
		or n:find("vine") ~= nil or n:find("^mcl_flowers:") ~= nil or n:find("^mcl_core:reeds") ~= nil
end

-- tira a mata de uma coluna, do chão até a copa, e deixa grama no chão
local function limpar_coluna(x, z, grama)
	local H = perfil(x, z)
	for y = H + 1, H + 30 do
		local p = W(x, y, z)
		local n = core.get_node(p).name
		if vegetal(n) then core.set_node(p, {name = "air"}) end
	end
	if grama then
		local p = W(x, H, z)
		local n = core.get_node(p).name
		if n == "mcl_core:dirt" or n == "mcl_core:coarse_dirt" or n == "mcl_core:podzol" then
			core.set_node(p, {name = "mcl_core:dirt_with_grass", param2 = V.cor_grama((select(2, perfil(x, z))))})
		end
	end
end

local function abrir_terrenos()
	for _, k in ipairs(ORDEM) do
		local r = T[k].ret
		for z = r.z1 - 3, r.z2 + 3 do
			for x = r.x1 - 3, r.x2 + 3 do
				local dentro = T[k].ok(x, z)
				-- a várzea é estreita: abre também o barranco ao lado das vagas
				if not dentro and k == "varzea" then
					local _, zona, _, _, _, d = perfil(x, z)
					dentro = (zona == "barranco") and d < 0
				end
				if dentro then limpar_coluna(x, z, true) end
			end
		end
	end
end

-- Nome na tela: 40 m adiante do início, onde os dois caminhos já se separaram
local function pos_nome(e)
	local s = e.S[math.min(40, #e.S)]
	return W(s.x, perfil(s.x, s.z) + 4, s.z)
end

local function picada(e)
	-- faixa de 7 m sem mata ao longo do caminho, como a picada dos topógrafos
	local feito = {}
	for _, s in ipairs(e.S) do
		for dx = -3, 3 do
			for dz = -3, 3 do
				local k = (s.x + dx) .. "," .. (s.z + dz)
				if not feito[k] then
					feito[k] = true
					local _, zona = perfil(s.x + dx, s.z + dz)
					if zona ~= "rio" then limpar_coluna(s.x + dx, s.z + dz, false) end
				end
			end
		end
	end
	-- estacas amarelas a cada 6 m, 2 m ao lado do eixo
	for i = 1, #e.S, 6 do
		local s = e.S[i]
		local b = e.S[math.min(i + 1, #e.S)]
		local ex, ez = b.z - s.z, -(b.x - s.x) -- perpendicular
		local L = sqrt(ex * ex + ez * ez)
		if L > 0 then ex, ez = floor(ex / L * 2 + 0.5), floor(ez / L * 2 + 0.5) else ex, ez = 2, 0 end
		local x, z = s.x + ex, s.z + ez
		local H = perfil(x, z)
		core.set_node(W(x, H + 1, z), {name = "mcl_fences:oak_fence"})
		core.set_node(W(x, H + 2, z), {name = "mcl_wool:yellow"})
	end
	-- placa com o nome no começo do caminho (oito metros adiante do início)
	local s = e.S[math.min(9, #e.S)]
	local H = perfil(s.x - 2, s.z)
	V.placa_em(W(s.x - 2, H + 1, s.z), 1, 0, e.placa)
	e.placa_pos = pos_nome(e)
end

local function montar_terrenos()
	abrir_terrenos()
	for _, k in ipairs(ORDEM) do
		local t = T[k]
		local m = {x = t.torre.x + OX, z = t.torre.z, placa = t.placa}
		V.construir_marco(m)
		t.torre.y = m.y
	end
	for _, e in pairs(ESTRADAS) do picada(e) end
	local ys = {}
	for _, k in ipairs(ORDEM) do table.insert(ys, T[k].torre.y) end
	armazem:set_string("vila_nova_torres", table.concat(ys, ","))
end

local function ler_torres()
	local i = 0
	for y in (armazem:get_string("vila_nova_torres") or ""):gmatch("[^,]+") do
		i = i + 1
		if ORDEM[i] then T[ORDEM[i]].torre.y = tonumber(y) end
	end
	for _, e in pairs(ESTRADAS) do e.placa_pos = pos_nome(e) end
end

local function construir_copia()
	local AR = V.AREA
	local t0 = os.clock()
	log("vila nova: gerando a cópia do vale de antes da vila...")
	core.emerge_area({x = AR.x1 - 16 + OX, y = V.FUNDO, z = AR.z1 - 16}, {x = AR.x2 + 16 + OX, y = 120, z = AR.z2 + 16},
		function(_, _, faltam)
			if faltam > 0 then return end
			core.after(0.5, function()
				if not V.construir_epoca(K, 1) then return end
				montar_terrenos()
				armazem:set_int("vila_nova", VERSAO)
				V.vila_nova_pronta = true
				local M = A.VILA_MEDIDA
				log(("vila nova pronta em %.1f s; vagas: várzea %d, encosta %d, terraço %d, plano %d"):format(
					os.clock() - t0, #T.varzea.vagas, #T.encosta.vagas, #T.terraco.vagas, #T.plano.vagas))
				log(("estradas: beira do rio %d m (sobe %d m), meia encosta %d m (sobe %d m), %d m a mais"):format(
					M.comp_rio, M.sobe_rio, M.comp_encosta, M.sobe_encosta, M.a_mais))
			end)
		end)
end

local esperando = 0
core.register_globalstep(function(dtime)
	if V.vila_nova_pronta or V.vila_nova_montando then return end
	esperando = esperando + dtime
	if esperando < 2 then return end
	esperando = 0
	if not (V.epocas_prontas and V.marcos_prontos) then return end
	if armazem:get_int("vila_nova") == VERSAO then
		ler_torres()
		V.vila_nova_pronta = true
		return
	end
	V.vila_nova_montando = true
	construir_copia()
end)

----------------------------------------------------------------------
-- Estado da atividade (só na memória)
----------------------------------------------------------------------
local S = {}
local function zerar()
	S.passo = nil     -- casa, estrada, roca, chuva, baixou, fim
	S.fase = 0        -- chuva: 0 antes, 1 chovendo, 2 resultado
	S.meu = {}        -- [nome] = {casa = terreno, roca = terreno, estrada = chave}
	S.pecas = {}      -- lista de {tipo, terreno}
	S.trechos = {rio = 0, encosta = 0}
	S.agua = {}       -- hashes dos blocos de água da cheia e da água barrenta
	S.resposta = nil  -- [nome] = true, enquanto a pergunta final está aberta
	S.votos = nil
	S.resultado = nil -- números depois da chuva
	for _, k in ipairs(ORDEM) do
		for _, v in ipairs(T[k].vagas) do v.ocupada = nil end
	end
end
zerar()
A.vila = S

----------------------------------------------------------------------
-- Textos
----------------------------------------------------------------------
local TX = {
	["6"] = {
		casa = "Escolha um terreno e construa a sua casa.\nAnde até lá e clique no chão.",
		estrada = "Agora a estrada. Escolha um dos dois caminhos\n(estacas amarelas) e clique perto dele.",
		roca = "Agora a roça. Plante no PLANO ou na ENCOSTA:\nande até lá e clique no chão.",
		aviso = "Vai cair uma chuva muito forte.\nFique onde está e olhe o vale.",
		subindo = "Chuva forte! O rio está subindo.",
		desliza = "A terra da encosta está descendo!",
		resultado = "Veja o que aconteceu com o que você construiu.\nA lista à direita mostra cada peça.",
		baixou = "A água baixou e clareou.\nO estrago da chuva continua no vale.",
		pergunta = "Por que a vila de verdade foi feita no terraço?",
		op_a = "Porque é plano e firme e fica acima de onde as cheias chegam",
		op_b = "Porque o rio obrigou as pessoas a morar longe dele",
		op_c = "Porque perto do rio a terra é ruim para construir",
		op_d = "Porque no alto da encosta não havia espaço",
		r_a = "Certo. O terraço é plano e firme e fica acima das cheias.\nAs pessoas escolheram bem o lugar.",
		r_b = "O rio não obriga ninguém: dá para morar na várzea,\nmas a cheia cobra caro. Foi uma escolha das pessoas.",
		r_c = "A terra da várzea é boa, tanto que dá vontade de construir ali.\nO problema é a água das cheias.",
		r_d = "Espaço havia. Mas a encosta sem mata\ndesliza com a chuva forte.",
		conclusao = "O relevo e o rio não mandam onde construir,\nmas cobram caro de quem ignora o que eles fazem.",
		fora = "Aqui não é um dos terrenos. Ande até %s\n(os nomes amarelos na tela mostram onde ficam).",
		ja_casa = "Você já construiu a sua casa (%s).",
		ja_roca = "Você já plantou a sua roça (%s).",
		ja_estrada = "Você já abriu o seu trecho da estrada %s.",
		cheio = "Este terreno está cheio. Escolha outro.",
		casa_ok = "Sua casa está pronta %s.\nAgora espere o professor.",
		roca_ok = "Sua roça está plantada %s.\nAgora espere o professor.",
		estrada_ok = "Você abriu %d m da estrada %s.\nEla já tem %d m.",
		estrada_fim = "A estrada %s já chegou ao fim.\nEscolha a outra.",
		estrada_longe = "Fique perto das estacas amarelas de um dos caminhos:\nBEIRA DO RIO ou MEIA ENCOSTA.",
		so_roca = "A roça vai no PLANO ou na ENCOSTA.",
		so_casa = "A casa vai na VÁRZEA, na ENCOSTA ou no TERRAÇO.",
		casa_varzea = "A água chegou à sua casa. A várzea é a parte\ndo vale que o rio ocupa nas cheias.",
		casa_encosta = "A terra da encosta desceu com a sua casa.\nSem mata, a chuva forte solta a terra da encosta.",
		casa_terraco = "Sua casa ficou seca e firme. O terraço é plano\ne fica acima de onde as cheias chegam.",
		roca_plano = "Sua roça ficou de pé: o plano é firme\ne a água da cheia não chegou.",
		roca_encosta = "A enxurrada levou a terra da sua roça para o rio.\nVeja a água barrenta rio abaixo.",
		estrada_rio = "A estrada da beira do rio ficou debaixo d'água:\nninguém entra nem sai da vila.",
		estrada_encosta = "A estrada da meia encosta ficou seca. Mas é %d m mais longa\ne sobe e desce o morro: %d m de subida no caminho.",
		nada = "Você não construiu nada desta vez.\nOlhe o que aconteceu com as outras peças.",
	},
	em = {
		casa = "Escolha o terreno da sua casa: várzea, encosta ou terraço.\nVá até ele e clique no chão.",
		estrada = "Agora a via. Escolha um dos traçados (estacas amarelas)\ne clique junto a ele para abrir um trecho.",
		roca = "Agora a roça: no PLANO ou na ENCOSTA.\nVá até o terreno e clique no chão.",
		aviso = "Chuva intensa a caminho.\nPermaneça onde está e observe o vale.",
		subindo = "Chuva intensa: o nível do rio está subindo.",
		desliza = "Movimento de massa na encosta!",
		resultado = "Observe o que aconteceu com cada objeto que você construiu.\nA lista à direita resume.",
		baixou = "A água baixou e clareou.\nOs danos da chuva permanecem no vale.",
		pergunta = "Por que a vila real foi construída no terraço?",
		op_a = "Porque fica fora do leito maior e em terreno plano e estável",
		op_b = "Porque o relevo determina onde cada sociedade vive",
		op_c = "Porque, com técnica, qualquer terreno serve, e o terraço era o mais barato",
		op_d = "Porque no alto da encosta não havia espaço",
		r_a = "Certo. A natureza condiciona: o terraço fica fora do leito maior.\nA escolha do lugar foi da sociedade.",
		r_b = "Determinismo: o relevo condiciona, mas não determina.\nA ocupação da várzea é possível; o risco é que muda.",
		r_c = "A técnica não elimina a cheia: a ocupação do leito maior\ncontinua exposta a ela.",
		r_d = "Havia espaço. O problema da encosta desmatada\né a instabilidade com chuva intensa.",
		conclusao = "O relevo e o rio não mandam onde construir,\nmas cobram caro de quem ignora o que eles fazem.\n"
			.. "A natureza condiciona possibilidades, mas as respostas dependem da história.",
		casa_varzea = "A cheia ocupou o leito maior. A ocupação da várzea\nexpõe a população às cheias.",
		casa_encosta = "Encosta desmatada e chuva intensa: movimento de massa.\nA casa foi atingida pelo deslizamento.",
		casa_terraco = "Fora do leito maior e em terreno estável:\na natureza condiciona, a sociedade escolhe.",
		roca_plano = "Roça no plano: sem erosão e fora da cheia.",
		roca_encosta = "Solo exposto em declive: a enxurrada levou o solo (erosão)\ne o rio recebeu os sedimentos.",
		estrada_rio = "Objeto técnico no leito maior: a via existe,\nmas a cheia interrompe a circulação.",
		estrada_encosta = "A via da meia encosta ficou fora da cheia, com custo:\n%d m a mais de extensão e %d m de subidas no traçado.",
	},
}
local function tx(c)
	return TX[A.serie][c] or TX["6"][c]
end

----------------------------------------------------------------------
-- Ferramentas, nomes dos terrenos na tela
----------------------------------------------------------------------
local ITEM = {casa = "vale_paisagem:casa", estrada = "vale_paisagem:estrada", roca = "vale_paisagem:roca"}

local function dar_itens(player)
	local inv = player:get_inventory()
	inv:set_list("main", {})
	if ITEM[S.passo] then inv:add_item("main", ITEM[S.passo]) end
	inv:add_item("main", "vale_paisagem:dicas")
end

local nomes_hud = {} -- [nome] = {ids}
local function nomes_apagar(player)
	local nome = player:get_player_name()
	for _, id in pairs(nomes_hud[nome] or {}) do player:hud_remove(id) end
	nomes_hud[nome] = nil
end

local function alvos_do_passo()
	if S.passo == "casa" then
		return {{T.varzea.placa, T.varzea.torre}, {T.encosta.placa, T.encosta.torre}, {T.terraco.placa, T.terraco.torre}}
	elseif S.passo == "roca" then
		return {{T.plano.placa, T.plano.torre}, {T.encosta.placa, T.encosta.torre}}
	elseif S.passo == "estrada" then
		return {{ESTRADAS.rio.placa, ESTRADAS.rio.placa_pos, true}, {ESTRADAS.encosta.placa, ESTRADAS.encosta.placa_pos, true}}
	end
	return {}
end

local function nomes_mostrar(player)
	nomes_apagar(player)
	local nome = player:get_player_name()
	local meu = S.meu[nome] or {}
	if A.etapa ~= A.VILA or meu[S.passo] then return end
	local ids = {}
	for _, a in ipairs(alvos_do_passo()) do
		local p = a[2]
		if p then
			local wp = a[3] and p or {x = p.x + OX, y = (p.y or perfil(p.x, p.z)) + 15, z = p.z}
			table.insert(ids, player:hud_add({
				type = "waypoint", name = a[1], text = " m", precision = 1, number = 0xFFE680,
				world_pos = wp, z_index = 5,
			}))
		end
	end
	nomes_hud[nome] = ids
end

----------------------------------------------------------------------
-- Construir as peças
----------------------------------------------------------------------
local TABUA = "mcl_trees:wood_oak"
local ALICERCE = "mcl_core:cobble"
local TELHADO, PORTA_TOPO
local function blocos()
	TELHADO = TELHADO or existe("mcl_stairs:slab_brick_block", "mcl_core:brick_block", TABUA)
	PORTA_TOPO = PORTA_TOPO or existe("mcl_lanterns:lantern_floor")
end

-- troca um bloco guardando o original (o /restaurar devolve); não mexe no que já é igual
local function por(x, y, z, nome)
	local p = W(x, y, z)
	if A.ler(p).name == nome then return end
	A.guardar_e_por(p, nome)
end

local function construir_casa(v)
	blocos()
	local base = -999
	for dx = -1, 1 do
		for dz = -1, 1 do base = max(base, perfil(v.x + dx, v.z + dz) + 1) end
	end
	for dx = -1, 1 do
		for dz = -1, 1 do
			local x, z = v.x + dx, v.z + dz
			for y = perfil(x, z) + 1, base - 1 do por(x, y, z, ALICERCE) end
			local borda = dx ~= 0 or dz ~= 0
			local porta = dx == 1 and dz == 0
			for y = base, base + 1 do
				por(x, y, z, (borda and not porta) and TABUA or "air")
			end
			por(x, base + 2, z, TELHADO)
			por(x, base + 3, z, "air")
		end
	end
	v.base = base
end

local function construir_roca(v)
	for dx = -1, 1 do
		for dz = -1, 1 do
			local x, z = v.x + dx, v.z + dz
			local H = perfil(x, z)
			por(x, H, z, "mcl_farming:soil_wet")
			por(x, H + 1, z, "mcl_farming:wheat")
			por(x, H + 2, z, "air")
		end
	end
end

local function abrir_trecho(e)
	local k = (e == ESTRADAS.rio) and "rio" or "encosta"
	local feitos = S.trechos[k]
	if feitos >= e.trechos then return nil end
	local i1, i2 = feitos * TRECHO + 1, math.min(#e.S, (feitos + 1) * TRECHO)
	for i = i1, i2 do
		local s = e.S[i]
		for dx = -1, 1 do
			for dz = -1, 1 do
				local x, z = s.x + dx, s.z + dz
				local H, zona = perfil(x, z)
				if zona ~= "rio" then
					por(x, H, z, "mcl_core:grass_path")
					for y = H + 1, H + 2 do
						local n = core.get_node(W(x, y, z)).name
						if n ~= "air" and vegetal(n) then por(x, y, z, "air") end
					end
				end
			end
		end
	end
	S.trechos[k] = feitos + 1
	return i2 - i1 + 1, math.min(#e.S, S.trechos[k] * TRECHO)
end

-- vaga livre mais perto do ponto, no terreno onde ele está (ou a até 8 m dele)
local function terreno_do_ponto(lx, z, tipo)
	local dm, tk
	for _, k in ipairs(ORDEM) do
		for _, v in ipairs(T[k].vagas) do
			local d = (v.x - lx) ^ 2 + (v.z - z) ^ 2
			if d <= 64 and (not dm or d < dm) then dm, tk = d, k end
		end
	end
	if not tk then return nil end
	if not T[tk][tipo] then return tk, nil, true end
	local livre, dl
	for _, v in ipairs(T[tk].vagas) do
		if not v.ocupada then
			local d = (v.x - lx) ^ 2 + (v.z - z) ^ 2
			if not dl or d < dl then livre, dl = v, d end
		end
	end
	return tk, livre
end

local function onde_clicou(user, pointed)
	if pointed and pointed.type == "node" then return pointed.under end
	return vector.round(user:get_pos())
end

local function lista_de_terrenos(tipo)
	local L = {}
	for _, k in ipairs(ORDEM) do
		if T[k][tipo] then table.insert(L, T[k].placa) end
	end
	return table.concat(L, ", ", 1, #L - 1) .. " ou " .. L[#L]
end

-- Um aluno (ou o teste) põe a peça do tipo dado no ponto pos (do mundo)
function A.vila_peca(player, tipo, pos)
	local nome = player:get_player_name()
	S.meu[nome] = S.meu[nome] or {}
	local meu = S.meu[nome]
	if A.etapa ~= A.VILA or S.passo ~= tipo then
		A.retorno(player, "Esta peça não vale agora. Espere o professor.")
		return false
	end
	if tipo == "estrada" then
		if meu.estrada then
			A.retorno(player, tx("ja_estrada"):format(ESTRADAS[meu.estrada].nome))
			return false
		end
		local lx, z = pos.x - OX, pos.z
		local qual, dq
		for k, e in pairs(ESTRADAS) do
			for _, s in ipairs(e.S) do
				local d = (s.x - lx) ^ 2 + (s.z - z) ^ 2
				if d <= 49 and (not dq or d < dq) then qual, dq = k, d end
			end
		end
		if not qual then
			A.retorno(player, tx("estrada_longe"))
			return false
		end
		local e = ESTRADAS[qual]
		local m, total = abrir_trecho(e)
		if not m then
			A.retorno(player, tx("estrada_fim"):format(e.nome))
			return false
		end
		meu.estrada = qual
		table.insert(S.pecas, {"estrada", qual})
		A.retorno(player, tx("estrada_ok"):format(m, e.nome, total), 9)
	else
		if meu[tipo] then
			A.retorno(player, tx(tipo == "casa" and "ja_casa" or "ja_roca"):format(T[meu[tipo]].nome))
			return false
		end
		local tk, vaga, errado = terreno_do_ponto(pos.x - OX, pos.z, tipo)
		if not tk then
			A.retorno(player, tx("fora"):format(lista_de_terrenos(tipo)))
			return false
		end
		if errado then
			A.retorno(player, tx(tipo == "casa" and "so_casa" or "so_roca"))
			return false
		end
		if not vaga then
			A.retorno(player, tx("cheio"))
			return false
		end
		vaga.ocupada = tipo
		if tipo == "casa" then construir_casa(vaga) else construir_roca(vaga) end
		meu[tipo] = tk
		table.insert(S.pecas, {tipo, tk})
		A.retorno(player, tx(tipo .. "_ok"):format(T[tk].nome), 9)
	end
	nomes_apagar(player)
	A.guia_atualizar(player)
	log(("vila nova: %s em %s"):format(tipo, meu[tipo] or "?"))
	return true
end

for tipo, def in pairs({
	casa = {desc = "Casa: clique no chão do terreno escolhido", img = "default_wood.png"},
	estrada = {desc = "Estrada: clique perto das estacas de um caminho", img = "mcl_core_grass_path_top.png"},
	roca = {desc = "Roça: clique no chão do terreno escolhido", img = "mcl_farming_wheat_seeds.png"},
}) do
	local function usar(itemstack, user, pointed)
		if user and user:is_player() then A.vila_peca(user, tipo, onde_clicou(user, pointed)) end
		return itemstack
	end
	core.register_craftitem(ITEM[tipo], {
		description = def.desc,
		inventory_image = def.img,
		wield_image = def.img,
		stack_max = 1,
		range = 8,
		groups = {not_in_creative_inventory = 1},
		on_use = usar,
		on_place = usar,
		on_secondary_use = usar,
		on_drop = function(itemstack) return itemstack end,
	})
end

----------------------------------------------------------------------
-- Água barrenta: a do Mineclonia tingida pelo motor
----------------------------------------------------------------------
do
	local rio = core.registered_nodes["mclx_core:river_water_source"]
	local def = table.copy(rio)
	local TINTA = "^[colorizehsl:30:45:-10"
	local function tingir(lista)
		if not lista then return nil end
		local nova = {}
		for i, t in ipairs(lista) do
			if type(t) == "string" then
				nova[i] = t .. TINTA
			else
				local c = table.copy(t)
				c.name = (c.name or c.image or "") .. TINTA
				c.image = nil
				nova[i] = c
			end
		end
		return nova
	end
	def.description = "Água barrenta"
	def.tiles = tingir(rio.tiles)
	def.special_tiles = tingir(rio.special_tiles)
	def.color = nil
	def.post_effect_color = {a = 220, r = 90, g = 60, b = 30}
	def.liquid_range = 0
	def.liquid_renewable = false
	def.liquid_alternative_flowing = "vale_paisagem:agua_barrenta"
	def.liquid_alternative_source = "vale_paisagem:agua_barrenta"
	def.groups = table.copy(rio.groups or {})
	def.groups.not_in_creative_inventory = 1
	def.drop = ""
	def.on_construct, def.after_place_node, def.on_place = nil, nil, nil
	core.register_node("vale_paisagem:agua_barrenta", def)
end

----------------------------------------------------------------------
-- Chuva forte
----------------------------------------------------------------------
local colunas -- {x, z, H, W} da cópia, onde a cheia pode chegar
local function preparar_colunas()
	if colunas then return end
	colunas = {}
	local AR = V.AREA
	for z = AR.z1, AR.z2 do
		for x = -45, 45 do
			local H, zona, Wn = perfil(x, z)
			if (zona == "rio" or zona == "varzea" or zona == "barranco" or zona == "plano") and H < Wn + CHEIA_M then
				table.insert(colunas, {x, z, H, Wn})
			end
		end
	end
end

local function cobre(nome)
	if nome == "air" or nome == "mclx_core:river_water_flowing" then return true end
	local def = core.registered_nodes[nome]
	if not def then return false end
	if def.buildable_to then return true end
	return core.get_item_group(nome, "plant") > 0 or core.get_item_group(nome, "flora") > 0
end

local function agua_por(pos, nome)
	A.guardar_e_por(pos, nome)
	S.agua[core.hash_node_position(pos)] = true
end

local function subir(k)
	local n = 0
	for _, c in ipairs(colunas) do
		local y = c[4] + k
		if y > c[3] then
			local pos = W(c[1], y, c[2])
			if cobre(A.ler(pos).name) then
				agua_por(pos, "vale_paisagem:cheia")
				n = n + 1
			end
		end
	end
	return n
end

-- Deslizamento no terreno da encosta: no alto, a terra vai embora e a rocha
-- aparece; embaixo, a terra caída cobre o pé da encosta, com restos de casas.
local function deslizar(faixa)
	local r = T.encosta.ret
	local pr = PcgRandom(6303 + faixa)
	local havia_casa = false
	for _, v in ipairs(T.encosta.vagas) do
		if v.ocupada == "casa" then havia_casa = true end
	end
	local n = 0
	for z = r.z1 - 2, r.z2 + 2 do
		for x = r.x1 - 2, r.x2 + 10 do
			local H, zona, _, s, _, d = perfil(x, z)
			if d < 0 then
				local na_encosta = zona == "encosta" and s <= 30
				local no_pe = zona ~= "encosta" and select(2, perfil(x - 6, z)) == "encosta"
				-- faixa 1: o alto (s >= 18); 2: o meio (12 a 18); 3: a terra chega embaixo
				if na_encosta and s >= 18 and faixa == 1 or na_encosta and s >= 12 and s < 18 and faixa == 2 then
					for y = H + 6, H - 1, -1 do por(x, y, z, "air") end
					local q = pr:next(1, 100)
					por(x, H - 2, z, (q <= 40) and "mcl_core:stone" or (q <= 75) and "mcl_core:gravel" or "mcl_core:coarse_dirt")
					n = n + 1
				elseif faixa == 3 and ((na_encosta and s < 12) or no_pe) then
					local alt = ((na_encosta and s < 6) or no_pe) and 2 or 1
					for k = 1, alt do por(x, H + k, z, (k == alt) and "mcl_core:coarse_dirt" or "mcl_core:dirt") end
					for y = H + alt + 1, H + alt + 2 do
						local nn = A.ler(W(x, y, z)).name
						if nn ~= "air" and (core.get_item_group(nn, "plant") > 0 or nn:find("wheat")) then por(x, y, z, "air") end
					end
					local q = pr:next(1, 100)
					if q <= 3 then
						por(x, H + alt + 1, z, "mcl_trees:tree_oak")
					elseif havia_casa and q <= 7 then
						por(x, H + alt + 1, z, TABUA)
					end
					n = n + 1
				end
			end
		end
	end
	return n
end

-- A terra da encosta e das roças chega ao rio: enxurrada barrenta pelo terraço e
-- água barrenta do pé da encosta para o norte (rio abaixo)
local function barrenta()
	local zr = T.encosta.ret.z1
	local n = 0
	-- enxurrada: uma lâmina de água barrenta do pé da encosta até o rio
	local ze = T.encosta.torre.z
	for x = T.encosta.torre.x + 4, floor(V.centro(ze) - V.meia_largura(ze)) do
		local H, zona = perfil(x, ze)
		if zona ~= "rio" then
			for dz = 0, 1 do
				local pos = W(x, H + 1, ze + dz)
				if cobre(A.ler(pos).name) then agua_por(pos, "vale_paisagem:agua_barrenta") end
			end
		end
	end
	for _, c in ipairs(colunas) do
		if c[2] >= zr then
			for y = c[3] + 1, c[4] + CHEIA_M do
				local pos = W(c[1], y, c[2])
				local nn = A.ler(pos).name
				if nn == "mclx_core:river_water_source" or nn == "vale_paisagem:cheia" then
					agua_por(pos, "vale_paisagem:agua_barrenta")
					n = n + 1
				end
			end
		end
	end
	return n
end

local function tempo(estado)
	if mcl_weather and mcl_weather.change_weather then
		mcl_weather.change_weather(estado, estado ~= "none" and (core.get_gametime() + 900) or nil, "vale_paisagem")
	end
end

-- Frase de resultado de cada peça do aluno
local function resultado_de(nome)
	local meu = S.meu[nome] or {}
	local L = {}
	if meu.casa then table.insert(L, tx("casa_" .. meu.casa)) end
	if meu.roca then table.insert(L, tx("roca_" .. meu.roca)) end
	if meu.estrada == "rio" then
		table.insert(L, tx("estrada_rio"))
	elseif meu.estrada == "encosta" then
		local M = A.VILA_MEDIDA
		table.insert(L, tx("estrada_encosta"):format(M.a_mais, M.sobe_encosta))
	end
	if #L == 0 then return tx("nada") end
	return table.concat(L, "\n")
end
A.vila_resultado_de = resultado_de

local function contar_resultado()
	local r = {casa = {}, roca = {}, estrada = {}}
	for _, p in ipairs(S.pecas) do
		r[p[1]][p[2]] = (r[p[1]][p[2]] or 0) + 1
	end
	S.resultado = r
end

function A.chuva_forte()
	if A.etapa ~= A.VILA then
		return false, "A chuva forte é da atividade Onde fundar a vila? Abra com /vila_nova."
	end
	if S.fase == 1 then return false, "Já está chovendo." end
	if S.fase == 2 then return false, "A chuva já caiu. Use /parar para baixar a água, ou /restaurar." end
	preparar_colunas()
	S.passo, S.fase = "chuva", 1
	for _, p in ipairs(core.get_connected_players()) do
		nomes_apagar(p)
		dar_itens(p)
	end
	A.guia_todos()
	A.frase_todos(tx("aviso"))
	tempo("rain")
	local etapas = {
		{5, function()
			A.frase_todos(tx("subindo"))
			log(("chuva forte: +1 m, %d blocos"):format(subir(1)))
		end},
		{3, function() log(("chuva forte: +2 m, %d blocos"):format(subir(2))) end},
		{3, function() log(("chuva forte: +3 m, %d blocos"):format(subir(3))) end},
		{3, function()
			A.frase_todos(tx("desliza"))
			log(("deslizamento, alto: %d colunas"):format(deslizar(1)))
		end},
		{1.5, function() log(("deslizamento, meio: %d colunas"):format(deslizar(2))) end},
		{1.5, function() log(("deslizamento, pé da encosta: %d colunas"):format(deslizar(3))) end},
		{3, function() log(("água barrenta: %d blocos"):format(barrenta())) end},
		{4, function()
			S.fase = 2
			contar_resultado()
			tempo("none")
			A.frase_todos(tx("resultado"))
			for _, p in ipairs(core.get_connected_players()) do
				A.retorno(p, resultado_de(p:get_player_name()), 25)
			end
			A.guia_todos()
		end},
	}
	local i = 0
	local function proxima()
		i = i + 1
		local e = etapas[i]
		if not e then return end
		core.after(e[1], function()
			if A.etapa ~= A.VILA or S.fase ~= 1 then return end
			e[2]()
			proxima()
		end)
	end
	proxima()
	return true, "Chuva forte: o rio sobe " .. CHEIA_M .. " m em três etapas, depois o deslizamento e a água barrenta."
end

-- a água da cheia e a barrenta saem; o resto (peças, deslizamento) fica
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

function A.parar_chuva()
	if A.etapa ~= A.VILA then return false, "Não há chuva forte aberta." end
	if S.fase == 1 then return false, "Espere a chuva terminar (cerca de 25 s)." end
	tempo("none")
	local n = tirar_agua()
	if S.fase == 2 then
		S.passo = "baixou"
		A.frase_todos(tx("baixou"))
	end
	return true, ("A água baixou (%d blocos)."):format(n)
end

----------------------------------------------------------------------
-- Pergunta final
----------------------------------------------------------------------
local OPS = {"a", "b", "c", "d"}
local function formspec_pergunta()
	local L = {
		"formspec_version[6]size[15,10]",
		"bgcolor[#00000080;true]",
		"box[0,0;15,10;#1B2838FF]",
		"style_type[label;font_size=*1.3;font=bold;textcolor=#FFE36E]",
		"label[0.5,0.8;", core.formspec_escape(tx("pergunta")), "]",
		"style_type[button_exit;font_size=*1.1;textcolor=#FFFFFF;bgcolor=#2E4560]",
	}
	for i, o in ipairs(OPS) do
		table.insert(L, ("button_exit[0.5,%.2f;14,1.6;%s;%s]"):format(1.5 + (i - 1) * 1.9, o,
			core.formspec_escape(tx("op_" .. o))))
	end
	return table.concat(L)
end

function A.vila_responder(player, op)
	if not S.resposta then return end
	local nome = player:get_player_name()
	if S.resposta[nome] then return end
	S.resposta[nome] = true
	S.votos[op] = S.votos[op] + 1
	A.retorno(player, tx("r_" .. op), 15)
	A.frase_de(player, tx("conclusao"))
end

core.register_on_player_receive_fields(function(player, formname, fields)
	if formname ~= "vale_paisagem:vila_pergunta" then return end
	for _, o in ipairs(OPS) do
		if fields[o] then A.vila_responder(player, o) break end
	end
	return true
end)

----------------------------------------------------------------------
-- Abrir os passos
----------------------------------------------------------------------
local function ao_mirante()
	local y = V.MIRANTE.y or 0
	for i, p in ipairs(core.get_connected_players()) do
		local dx = ((i - 1) % 3 - 1) * 1.6
		local dz = (floor((i - 1) / 3) % 3 - 1) * 1.6
		p:set_pos({x = V.MIRANTE.x + OX + dx, y = y + 0.5, z = V.MIRANTE.z + dz})
		p:set_look_horizontal(math.pi / 2)
		p:set_look_vertical(0.25)
	end
end

function A.abrir_vila(qual)
	qual = (qual or ""):lower():gsub("ç", "c")
	if qual == "" then qual = "casa" end
	if not (qual == "casa" or qual == "estrada" or qual == "roca" or qual == "fim") then
		return false, "Use /vila_nova, /vila_nova estrada, /vila_nova roca ou /vila_nova fim."
	end
	-- versão completa (estrada e roça) só no EM (decisão do professor, 19/12/2026)
	if (qual == "estrada" or qual == "roca") and A.serie ~= "em" then
		return false, "A estrada e a roça são da versão completa, só do EM. No 6º ano: casa, chuva e pergunta."
	end
	if not V.vila_nova_pronta then
		return false, "O vale de antes da vila ainda está sendo montado. Tente de novo em um minuto."
	end
	if S.fase == 1 then return false, "Espere a chuva terminar." end
	local nova = A.etapa ~= A.VILA
	if nova then
		local tiradas = A.tirar_bandeiras(A.VILA)
		if tiradas > 0 then log(("vila nova: %d bandeiras de outro trecho tiradas"):format(tiradas)) end
		A.etapa = A.VILA
		A.pergunta, A.parada, A.epoca = nil, nil, nil
		for _, p in ipairs(core.get_connected_players()) do
			A.zoom_desligar(p)
			A.guias_apagar(p)
		end
	end
	if qual == "fim" then
		S.passo = "fim"
		S.resposta, S.votos = {}, {a = 0, b = 0, c = 0, d = 0}
		A.frase_todos(tx("pergunta"))
		for _, p in ipairs(core.get_connected_players()) do
			dar_itens(p)
			nomes_apagar(p)
			core.show_formspec(p:get_player_name(), "vale_paisagem:vila_pergunta", formspec_pergunta())
		end
		A.guia_todos()
		return true, "Pergunta final aberta; quem responde vê a conclusão do caderno."
	end
	if S.fase == 2 then
		return false, "A chuva já caiu. Para recomeçar, use /restaurar e depois /vila_nova."
	end
	S.passo = qual
	if nova then ao_mirante() end
	A.frase_todos(tx(qual))
	for _, p in ipairs(core.get_connected_players()) do
		dar_itens(p)
		nomes_mostrar(p)
		A.retorno(p, "")
	end
	A.guia_todos()
	local pede = {casa = "a casa", estrada = "o trecho de estrada", roca = "a roça"}
	return true, ("Onde fundar a vila? Passo: %s.%s"):format(pede[qual], nova and " Todos no mirante do vale de antes da vila." or "")
end

-- Quem sai da atividade (outra etapa, /etapa 0, /restaurar) leva a chuva junto
local etapa_antes = 0
core.register_globalstep(function()
	if etapa_antes == A.VILA and A.etapa ~= A.VILA then
		tempo("none")
		for _, p in ipairs(core.get_connected_players()) do nomes_apagar(p) end
		S.fase = (S.fase == 1) and 2 or S.fase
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
local RES_CURTO = {
	casa_varzea = "alagou", casa_encosta = "deslizou", casa_terraco = "seca",
	roca_plano = "de pé", roca_encosta = "levada", estrada_rio = "debaixo d'água", estrada_encosta = "seca, mais longa",
}

A.guias = A.guias or {}
A.guias[A.VILA] = {
	lista = function(player)
		local meu = S.meu[player:get_player_name()] or {}
		local L = {"Onde fundar a vila?"}
		local depois = S.fase == 2 or S.passo == "baixou" or S.passo == "fim"
		local function linha_peca(tipo, rotulo, onde)
			if not onde then return falta(rotulo) end
			local txt = rotulo .. " " .. onde
			if depois then txt = txt .. ": " .. RES_CURTO[tipo .. "_" .. (meu[tipo] or "")] end
			return feito(txt)
		end
		table.insert(L, linha_peca("casa", "Casa", meu.casa and T[meu.casa].nome))
		local abertos = {casa = 1, estrada = 2, roca = 3}
		local n = abertos[S.passo] or 3
		if meu.estrada or n >= 2 and (S.passo == "estrada" or S.passo == "roca") then
			table.insert(L, linha_peca("estrada", "Estrada", meu.estrada and ESTRADAS[meu.estrada].nome))
		end
		if meu.roca or S.passo == "roca" then
			table.insert(L, linha_peca("roca", "Roça", meu.roca and T[meu.roca].nome))
		end
		if S.passo == "chuva" and S.fase == 1 then table.insert(L, "Chovendo...") end
		return table.concat(L, "\n")
	end,
	dicas = function()
		if S.passo == "estrada" then
			return {
				"As estacas amarelas marcam os dois caminhos. Os nomes amarelos na tela mostram onde começam.",
				"Qual caminho é mais curto? Qual passa mais alto?",
				"Pense: o que acontece com cada caminho num dia de chuva muito forte?",
			}
		elseif S.passo == "roca" then
			return {
				"Os nomes amarelos na tela mostram o PLANO e a ENCOSTA.",
				"Com chuva forte, onde a terra fica no lugar e onde ela escorre?",
			}
		elseif S.passo == "casa" then
			return {
				"Os nomes amarelos na tela mostram os terrenos. Ande ou voe (tecla K) até um deles.",
				"A areia na beira do rio foi trazida pela água. Até onde a água pode chegar?",
				"Na encosta, o que segura a terra quando não há mais árvores?",
				"Pense: o que acontece com cada terreno num dia de chuva muito forte?",
			}
		end
		return {"Olhe o vale: o que mudou depois da chuva? Compare os terrenos."}
	end,
	como = {
		["6"] = {
			titulo = "Onde fundar a vila?",
			fazer = "O vale ainda não tem vila. Você vai escolher onde construir: primeiro a sua casa, depois "
				.. "um pedaço de estrada e uma roça. No fim, vem uma chuva muito forte.",
			exemplo = "Ande até o terreno da VÁRZEA, da ENCOSTA ou do TERRAÇO e clique no chão: a sua casa aparece ali.",
			teclas = "A peça da vez fica na tecla 1. Ande com W, A, S, D (voe com a tecla K) até o terreno e "
				.. "clique no chão com o botão esquerdo (no celular, toque). Os nomes amarelos na tela mostram "
				.. "os terrenos.",
			fim = "A lista à direita mostra o que você já construiu. Depois da chuva, ela mostra o que aconteceu "
				.. "com cada peça.",
		},
		em = {
			titulo = "Onde fundar a vila?",
			fazer = "O vale ainda não foi ocupado. Escolha onde construir a sua casa, por onde passa a via e "
				.. "onde fica a roça. Depois, uma chuva intensa testa as suas escolhas.",
			exemplo = "Vá até a VÁRZEA, a ENCOSTA ou o TERRAÇO e clique no chão para construir a casa.",
			teclas = "Peça da vez na tecla 1. W, A, S, D movimentam; K voa. Clique no chão do terreno "
				.. "(no celular, toque). Os nomes amarelos indicam os terrenos.",
			fim = "A lista à direita mostra o que você construiu e, depois da chuva, o que aconteceu com cada objeto.",
		},
	},
}

----------------------------------------------------------------------
-- Painel
----------------------------------------------------------------------
function A.painel_vila()
	local L = {"ONDE FUNDAR A VILA?"}
	local c = {casa = {}, roca = {}, estrada = {}}
	for _, p in ipairs(S.pecas) do c[p[1]][p[2]] = (c[p[1]][p[2]] or 0) + 1 end
	if #S.pecas == 0 and not S.votos then
		table.insert(L, "  nenhuma peça construída")
	else
		table.insert(L, ("  casas: várzea %d, encosta %d, terraço %d"):format(c.casa.varzea or 0,
			c.casa.encosta or 0, c.casa.terraco or 0))
		table.insert(L, ("  estrada: beira do rio %d trechos, meia encosta %d trechos"):format(S.trechos.rio,
			S.trechos.encosta))
		table.insert(L, ("  roças: plano %d, encosta %d"):format(c.roca.plano or 0, c.roca.encosta or 0))
		if S.resultado then
			local r = S.resultado
			table.insert(L, ("  depois da chuva: casas alagadas %d, no deslizamento %d, secas %d; roças levadas %d"):format(
				r.casa.varzea or 0, r.casa.encosta or 0, r.casa.terraco or 0, r.roca.encosta or 0))
			table.insert(L, ("  cheia de %d m (altura ilustrativa)"):format(CHEIA_M))
		end
	end
	if S.votos then
		local v = S.votos
		table.insert(L, ("  pergunta final (terraço / rio obrigou / terra ruim / sem espaço): %d / %d / %d / %d   (resposta: terraço)")
			:format(v.a, v.b, v.c, v.d))
	end
	local M = A.VILA_MEDIDA
	table.insert(L, ("  estradas medidas no mapa: beira do rio %d m, meia encosta %d m (+%d m), subida %d m"):format(
		M.comp_rio, M.comp_encosta, M.a_mais, M.sobe_encosta))
	return L
end

----------------------------------------------------------------------
-- Comandos
----------------------------------------------------------------------
core.register_chatcommand("vila_nova", {
	params = "[estrada|roca|fim]",
	description = "Onde fundar a vila? Sem parâmetro: a casa; depois estrada, roça e a pergunta final",
	privs = {professor = true},
	func = function(_, param) return A.abrir_vila(param) end,
})

core.register_chatcommand("chuva_forte", {
	description = "Chuva forte no vale de antes da vila: cheia, deslizamento e água barrenta",
	privs = {professor = true},
	func = function() return A.chuva_forte() end,
})

core.register_chatcommand("parar", {
	description = "Depois da chuva forte, a água baixa e clareia",
	privs = {professor = true},
	func = function() return A.parar_chuva() end,
})

-- Testes e capturas
core.register_chatcommand("teste_vila", {
	description = "Teste: vagas, torres e medidas das estradas da vila nova",
	privs = {professor = true},
	func = function()
		local L = {}
		for _, k in ipairs(ORDEM) do
			local t = T[k]
			local livres = 0
			for _, v in ipairs(t.vagas) do if not v.ocupada then livres = livres + 1 end end
			table.insert(L, ("%s: %d vagas (%d livres), torre em %d,%s,%d"):format(t.placa, #t.vagas, livres,
				t.torre.x + OX, tostring(t.torre.y), t.torre.z))
		end
		for k, e in pairs(ESTRADAS) do
			table.insert(L, ("estrada %s: %d m, sobe %d m e desce %d m, ponto mais alto %d m acima do início, %d trechos de %d m"):format(
				k, e.comprimento, e.sobe, e.desce, e.mais_alto, e.trechos, TRECHO))
		end
		local M = A.VILA_MEDIDA
		table.insert(L, ("meia encosta tem %d m a mais (%d %%)"):format(M.a_mais, M.pct))
		for _, l in ipairs(L) do log("teste_vila " .. l) end
		return true, table.concat(L, "\n")
	end,
})

-- /teste_vila_peca casa varzea: põe a peça do jogador do comando no terreno dado
-- (estrada: rio ou encosta), como se ele tivesse clicado lá
core.register_chatcommand("teste_vila_peca", {
	params = "<casa|roca|estrada> <terreno>",
	description = "Teste: põe a peça do jogador num terreno",
	privs = {professor = true},
	func = function(nome, param)
		local tipo, onde = (param or ""):match("^(%S+)%s+(%S+)$")
		if not tipo then return false, "Use /teste_vila_peca casa terraco" end
		local player = core.get_player_by_name(nome)
		local pos
		if tipo == "estrada" then
			local e = ESTRADAS[onde]
			if not e then return false, "Estradas: rio, encosta" end
			local s = e.S[math.min(20, #e.S)]
			pos = W(s.x, 0, s.z)
		else
			local t = T[onde]
			if not t then return false, "Terrenos: varzea, encosta, terraco, plano" end
			local v
			for _, vv in ipairs(t.vagas) do if not vv.ocupada then v = vv break end end
			if not v then return false, "Terreno cheio" end
			pos = W(v.x, 0, v.z)
		end
		local ok = A.vila_peca(player, tipo, pos)
		return true, ok and "peça posta" or "não pôs (veja a linha amarela)"
	end,
})

core.register_chatcommand("teste_vila_resposta", {
	params = "<a|b|c|d>",
	description = "Teste: responde a pergunta final da vila nova",
	privs = {professor = true},
	func = function(nome, param)
		if not S.resposta then return false, "A pergunta final não está aberta." end
		if not (param == "a" or param == "b" or param == "c" or param == "d") then return false, "Use a, b, c ou d." end
		S.resposta[nome] = nil
		core.close_formspec(nome, "vale_paisagem:vila_pergunta")
		A.vila_responder(core.get_player_by_name(nome), param)
		return true, "Resposta registrada: " .. param
	end,
})

-- /teste_vila_povoar casa varzea 6: peças sem dono, para as capturas
core.register_chatcommand("teste_vila_povoar", {
	params = "<casa|roca|estrada> <terreno> <n>",
	description = "Teste: põe n peças sem dono num terreno (ou n trechos numa estrada)",
	privs = {professor = true},
	func = function(_, param)
		local tipo, onde, n = (param or ""):match("^(%S+)%s+(%S+)%s+(%d+)$")
		n = tonumber(n)
		if not n then return false, "Use /teste_vila_povoar casa varzea 6" end
		local feitos = 0
		if tipo == "estrada" then
			local e = ESTRADAS[onde]
			if not e then return false, "Estradas: rio, encosta" end
			for _ = 1, n do
				if abrir_trecho(e) then
					feitos = feitos + 1
					table.insert(S.pecas, {"estrada", onde})
				end
			end
		else
			local t = T[onde]
			if not t or not t[tipo] then return false, "Terreno não serve para " .. tipo end
			local pr = PcgRandom(n * 31 + #onde)
			local livres = {}
			for _, v in ipairs(t.vagas) do if not v.ocupada then table.insert(livres, v) end end
			for _ = 1, n do
				if #livres == 0 then break end
				local v = table.remove(livres, pr:next(1, #livres))
				v.ocupada = tipo
				if tipo == "casa" then construir_casa(v) else construir_roca(v) end
				table.insert(S.pecas, {tipo, onde})
				feitos = feitos + 1
			end
		end
		return true, ("%d peças postas (%s, %s)"):format(feitos, tipo, onde)
	end,
})

----------------------------------------------------------------------
-- Entrada e saída de jogadores
----------------------------------------------------------------------
core.register_on_joinplayer(function(player)
	if A.etapa ~= A.VILA then return end
	core.after(1.2, function()
		if not player:is_player() then return end
		dar_itens(player)
		player:set_pos({x = V.MIRANTE.x + OX, y = (V.MIRANTE.y or 0) + 0.5, z = V.MIRANTE.z})
		player:set_look_horizontal(math.pi / 2)
		A.frase_de(player, A.frase)
		nomes_mostrar(player)
	end)
end)

core.register_on_leaveplayer(function(player)
	local nome = player:get_player_name()
	nomes_hud[nome] = nil
	if S.resposta then S.resposta[nome] = nil end
end)
