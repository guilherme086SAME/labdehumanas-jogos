-- Um ano no vale do Nilo: as cinco etapas. O estado fica na memória; ao recomeçar, o vale
-- é refeito. Nenhum nome de aluno é guardado.

local N = vale_nilo
local T = N.tela
local armazem = N.armazem
local floor, abs = math.floor, math.abs

core.register_privilege("professor", {description = "Conduz a atividade", give_to_singleplayer = true, give_to_admin = true})
-- Ninguém quebra nem põe blocos soltos: o mapa só muda pelas ferramentas da atividade
function core.is_protected() return true end
local dig = core.node_dig
function core.node_dig(pos, node, p) if p and p:is_player() then return false end return dig(pos, node, p) end

local S = {}
N.S = S
local COMIDA, SEMENTE, IMPOSTO, COLHEITA, FRACA = 50, 15, 20, 100, 65

----------------------------------------------------------------------
-- Textos
----------------------------------------------------------------------
local INICIO = "Você cuida de uma família de camponeses no Egito. O faraó é Quéops, e a pirâmide dele está em obras. "
	.. "Isso foi há mais de 4.500 anos.\n\n"
	.. "O faraó controla a terra. Sua aldeia cultiva, mas não pode vendê-la.\n\nEm julho, o rio Nilo começa a subir e cobre os campos. "
	.. "Quando a água baixa, a terra fica úmida e pronta para o plantio.\n\n"
	.. "<b>Sua missão:</b> passar um ano inteiro com comida em casa.\n\n"
	.. "<b>Agora:</b> escolha onde pôr três casas. Pense em onde a água vai chegar.\n\n"
	.. "<b>Como jogar:</b> ande com W, A, S e D. A tecla K faz voar: espaço sobe e Shift desce. "
	.. "Escolha a ferramenta na barra de baixo e clique no lugar."

local P1 = {
	titulo = "Depois do plantio", texto = "Por que a cheia, sozinha, não garantia a colheita?", certa = "b",
	op = {
		a = "A água salgava o solo, e era preciso lavá-lo antes do plantio.",
		b = "Era preciso reter e distribuir a água, com trabalho coletivo em diques e canais.",
		c = "A cheia vinha na época da colheita e destruía o trigo maduro.",
		d = "As chuvas do vale eram a principal fonte de água das plantações.",
	},
	porque = {
		a = "A cheia anual lavava o sal da terra. O problema era outro: o que acontece com a água quando o dique tem falhas?",
		b = "Isso. A água escapa pelas falhas quando o rio baixa. Os vizinhos consertavam diques e canais juntos, todo ano.",
		c = "A cheia vinha de julho a outubro. A colheita era meses depois, em abril e maio, com o rio baixo.",
		d = "Quase não chove nessa parte do Egito. A água vem do rio, que sobe com as chuvas da Etiópia, bem ao sul.",
	},
}
local P2 = {
	titulo = "O caminho do grão", texto = "Que relação havia entre a colheita e as pirâmides?", certa = "c",
	op = {
		a = "Os camponeses vendiam o grão e pagavam a obra em moedas.",
		b = "Os templos bancavam a obra sem depender do Estado.",
		c = "O imposto em grão sustentava quem trabalhava para o Estado.",
		d = "A obra dependia de escravos estrangeiros, que plantavam o próprio alimento.",
	},
	porque = {
		a = "Não havia moeda nessa época. O imposto era pago em produtos, e o grão era o principal.",
		b = "A pirâmide era obra do faraó. Os celeiros do Estado abasteciam as equipes.",
		c = "Isso. O grão virava pão e cerveja para as equipes. O faraó transformava a colheita dos campos em trabalho.",
		d = "Perto das pirâmides, arqueólogos acharam padarias e dormitórios. As equipes eram egípcias, trabalhavam em rodízio e recebiam comida.",
	},
}
local P3 = {
	titulo = "A frase de Heródoto", certa = "c",
	texto = "\"O Egito é uma dádiva do Nilo.\" O que essa frase, ligada ao historiador grego Heródoto, deixa de fora?",
	op = {
		a = "A fertilidade que a cheia levava às margens.",
		b = "A regularidade anual das cheias.",
		c = "O trabalho e a organização social que aproveitavam o rio.",
		d = "A concentração da população perto da água.",
	},
	porque = {
		a = "Dádiva quer dizer presente. A terra fértil trazida pela cheia é esse presente: a frase já fala dela.",
		b = "A cheia que volta todo ano faz parte do presente do rio. O que você precisou fazer além de esperar a água?",
		c = "Isso. O rio dava água e lodo. Diques, canais, celeiros e escribas eram obra das pessoas.",
		d = "As pessoas viviam perto do rio por causa da água, e a frase já aponta para isso. O que ela não conta?",
	},
}
local P4 = {
	titulo = "Questão de prova", certa = "d",
	texto = "Uma aldeia do Egito antigo entrega grão ao celeiro do faraó e manda parte dos adultos para uma obra. O que faz dela um exemplo de modo de produção asiático?",
	op = {
		a = "O camponês devia trabalho a um senhor local, dono de um feudo.",
		b = "O camponês era propriedade de outra pessoa e podia ser vendido.",
		c = "O camponês escolhia seu trabalho e recebia um salário em moeda.",
		d = "A aldeia usava a terra controlada pelo Estado e lhe devia grão e trabalho.",
	},
	porque = {
		a = "Isso descreve o feudalismo, na Europa medieval. Lá, o servo devia ao senhor daquelas terras. A quem a sua aldeia devia?",
		b = "Isso descreve o escravismo, como em Roma. Houve escravos no Egito, mas a equipe que você mandou voltou para casa e não foi vendida.",
		c = "Não havia moeda nessa época, e a ida à obra era uma obrigação. As equipes recebiam comida.",
		d = "Isso. A dívida era da aldeia com o Estado. No escravismo, a pessoa é propriedade de alguém. No feudalismo, o servo deve a um senhor local.",
	},
}
local CONCEITO = "Lembre o que aconteceu no vale:\n"
	.. "• O faraó controlava a terra, e a aldeia cultivava.\n"
	.. "• Uma parte do grão foi para o celeiro do Estado.\n"
	.. "• Dez adultos foram trabalhar na obra, por um tempo.\n\n"
	.. "<b>Modo de produção</b> é o jeito como uma sociedade trabalha e reparte o que produz. Karl Marx, pensador alemão do século XIX, chamou o jeito que você viu aqui de <b>modo de produção asiático</b>. "
	.. "Ele pensava sobretudo na Índia. O Egito fica na África, mas muitos livros usam o mesmo nome para ele.\n\n"
	.. "Os historiadores ainda discutem se o nome serve para o Egito. Havia também terras de templos e de funcionários, "
	.. "e as aldeias cuidavam dos próprios diques."
local CADERNO = "<b>Para o caderno</b>\n"
	.. "1. A aldeia ficava perto do campo, em terreno que a cheia não alcançava.\n"
	.. "2. Diques e canais guardavam a água no campo por mais de um mês.\n"
	.. "3. A cheia deixava a terra úmida e coberta de lodo, boa para o trigo.\n"
	.. "4. A aldeia devia ao Estado grão e trabalho. O grão alimentava as equipes das pirâmides.\n"
	.. "5. O rio dava a água. O trabalho organizado transformava a água em colheita.\n"
	.. "6. <b>Modo de produção asiático:</b> o Estado controla a terra, e as aldeias lhe devem grão e trabalho. O uso do nome para o Egito é discutido."

----------------------------------------------------------------------
-- Ferramentas
----------------------------------------------------------------------
local ITENS = {
	casa = {"Casa de barro: clique no chão", "mcl_mud_bricks.png^[colorize:#d3a76c:150"},
	enxada = {"Enxada: abre o canal", "farming_tool_woodhoe.png"},
	barro = {"Cesto de barro: conserta o dique", "default_clay_lump.png^[multiply:#b98a5e"},
	semente = {"Sementes de trigo: clique no campo", "mcl_farming_wheat_seeds.png"},
	foice = {"Foice com lâmina de pedra: clique no trigo", "farming_tool_stonehoe.png^[transformFX"},
	convocar = {"Convocação: clique na equipe que vai para a obra", "default_paper.png"},
	mapa = {"Mapa do Egito: clique para viajar", "mcl_maps_map_filled.png"},
	tempo = {"Passar o tempo", "mcl_clock_clock_00.png"},
	livro = {"Ler de novo a instrução", "default_book.png"},
}
local usar, avancar
local function mira(p)
	local pr = p:get_properties()
	local o = vector.offset(p:get_pos(), 0, pr.eye_height or 1.6, 0)
	for a in core.raycast(o, vector.add(o, vector.multiply(p:get_look_dir(), 110)), false, false) do
		if a.type == "node" then return a.under end
	end
end
for k, d in pairs(ITENS) do
	local function f(pilha, p)
		if not p or not p:is_player() then return pilha end
		if k == "livro" then T.reler(p)
		elseif k == "mapa" then N.janela_viagem(p)
		elseif k == "tempo" then avancar(p)
		else
			local pos = mira(p)
			if pos then usar(p, k, pos) else T.retorno(p, "Mire no chão e chegue mais perto.") end
		end
		return pilha
	end
	core.register_craftitem("vale_nilo:" .. k, {description = d[1], inventory_image = d[2], stack_max = 1,
		on_use = f, on_place = f, on_secondary_use = f, on_drop = function(i) return i end,
		range = 5, groups = {not_in_creative_inventory = 1}})
end
local function itens(...)
	for _, p in ipairs(core.get_connected_players()) do
		local inv = p:get_inventory()
		inv:set_list("main", {})
		for _, i in ipairs({...}) do inv:add_item("main", "vale_nilo:" .. i) end
		inv:add_item("main", "vale_nilo:livro")
		p:hud_set_hotbar_itemcount(#{...} + 1)
	end
end

----------------------------------------------------------------------
-- Quadro do ano e lugares
----------------------------------------------------------------------
local ETAPA = {casas = 1, convocar = 2, preparo = 2, enchendo = 3, cheio = 3, vazando = 3, preso = 3, semear = 3, p1 = 3, crescer = 4,
	colher = 4, escriba = 4, grao = 4, p2 = 4, depois = 5, fraca = 5, divide = 5, p3 = 5, conceito = 5, p4 = 5, fim = 5}
local TITULO = {"Onde morar", "Convocação e diques", "A cheia", "Colheita e imposto", "Uma cheia fraca"}
local EPOCA = {casas = "Junho: rio baixo", convocar = "Junho: rio baixo", preparo = "Junho: rio baixo", enchendo = "Julho a setembro: cheia", cheio = "Setembro: água no alto",
	vazando = "Outubro: a água baixa", preso = "Outubro: a água baixa", semear = "Novembro: plantio", p1 = "Novembro: plantio",
	crescer = "Dezembro a março: o trigo cresce", colher = "Abril: colheita", escriba = "Abril: colheita", grao = "Maio: transporte do grão",
	p2 = "Maio", depois = "Junho: rio baixo", fraca = "Ano seguinte: cheia fraca", divide = "Ano seguinte: colheita", p3 = "Ano seguinte", conceito = "Ano seguinte", p4 = "Ano seguinte", fim = "Fim"}
local EQUIPE = {"do dique", "do canal", "do plantio"}
local ONDE = {{x = -47, z = -12}, {x = -47, z = 1}, {x = -47, z = 14}}   -- onde cada equipe espera o escriba
local function falhas_abertas()
	local n = 0
	for i in ipairs(N.FALHAS) do if S.falha[i] < 4 then n = n + 1 end end
	return n
end
local function quadro()
	local e = ETAPA[S.fase]
	if not e then T.quadro("") return end
	local L = {("Etapa %d de 5: %s"):format(e, TITULO[e]), EPOCA[S.fase]}
	if e == 1 then table.insert(L, "Pirâmide em obras: 51 de 146 m") end
	if S.fase == "casas" then table.insert(L, "Casas: " .. #S.casas .. " de 3") end
	if S.fase == "preparo" then
		table.insert(L, "Falhas consertadas: " .. (3 - falhas_abertas()) .. " de 3")
		table.insert(L, "Canal aberto: " .. S.canal .. " de 5 partes")
	end
	if S.fase == "semear" or S.fase == "colher" then table.insert(L, "Partes do campo: " .. S.n .. " de 12") end
	if S.foi and (e == 2 or e == 3) then table.insert(L, "Na obra: equipe " .. EQUIPE[S.foi]) end
	if S.estoque then table.insert(L, "Cestos guardados: " .. S.estoque) end
	T.quadro(table.concat(L, "\n"))
end
local function lugares()
	local L = {}
	if S.fase == "convocar" then
		for k, o in ipairs(ONDE) do table.insert(L, {"EQUIPE " .. EQUIPE[k]:upper(), {x = o.x, y = 14, z = o.z}}) end
	elseif S.fase == "preparo" then
		for i, z in ipairs(N.FALHAS) do if S.falha[i] < 4 then table.insert(L, {"FALHA NO DIQUE", {x = 42, y = 14, z = z}}) end end
		if S.canal < 5 then table.insert(L, {"CANAL ENTUPIDO", {x = 42, y = 14, z = -5}}) end
	elseif S.fase == "cheio" and not S.fechado then table.insert(L, {"FECHE O CANAL", {x = 38, y = 14, z = -5}})
	elseif S.fase == "preso" then table.insert(L, {"ABRA O CANAL", {x = 38, y = 14, z = -5}})
	elseif S.fase == "grao" then
		local g = S.destino
		table.insert(L, {g.nome, vector.offset(g.pos, 0, 4, 0)})
		if S.passo == 3 and S.destino_visto == 3 then L = {{"SUA ALDEIA: EQUIPE " .. EQUIPE[S.foi]:upper(), {x = -96, y = 32, z = -121}}} end
	end
	T.lugares(L)
end
local function fase(f, frase)
	S.fase = f
	T.esquecer()
	T.frase(frase or "")
	quadro()
	lugares()
end
local function todos(f) for _, p in ipairs(core.get_connected_players()) do f(p) end end
local function levar(pos, alvo)
	todos(function(p)
		p:set_pos(pos)
		local d = vector.subtract(alvo, vector.offset(pos, 0, 1.6, 0))
		p:set_look_horizontal(math.atan2(-d.x, d.z))
		p:set_look_vertical(math.atan2(-d.y, math.sqrt(d.x * d.x + d.z * d.z)))
	end)
end
local MIRANTE = {x = 40, y = 12.6, z = 1}
local function ao_dique() levar(MIRANTE, {x = -90, y = 26, z = 0}) end

----------------------------------------------------------------------
-- As três equipes da aldeia (10 adultos cada). A que o faraó convoca faz falta no trabalho
----------------------------------------------------------------------
local function roda(cx, cz, giro)
	local L = {}
	for i = 0, 9 do table.insert(L, {x = cx + (i % 2) * 1.6 - 0.8, z = cz + floor(i / 2) * 1.2 - 2.4, yaw = giro + (i * 37 % 7 - 3) * 0.12}) end
	return L
end
local function linha(k)          -- na aldeia, no seco
	local L = {}
	for i = 0, 9 do table.insert(L, {x = -55 - (i % 2) * 0.9, z = -14 + (k - 1) * 13 + i * 0.8, yaw = -math.pi / 2}) end
	return L
end
local POSTO = {{}, {}, {}}       -- trabalhando: dique, canal, campo
for i = 0, 9 do
	table.insert(POSTO[1], {x = 40 + (i % 3) * 1.5, z = (i < 5 and -13 or 8.5) + (i % 5) * 1.3, yaw = i, anim = "cavar"})
	table.insert(POSTO[2], {x = 39.5 + (i % 5) * 1.5, z = i < 5 and -8.2 or -1.8, yaw = i < 5 and 0 or math.pi, anim = "cavar"})
	table.insert(POSTO[3], {x = 26 - i * 6.5, z = (i * 11) % 34 - 14, yaw = i, anim = "cavar"})
end
local function equipes(onde)
	for k = 1, 3 do
		if k == S.foi then N.grupo(k, nil)
		elseif onde == "aldeia" or (onde == "campo" and k ~= 3) then N.grupo(k, linha(k))
		else N.grupo(k, POSTO[k]) end
	end
end
-- quem ficou ajuda: com a equipe na aldeia, o serviço rende o dobro
local function forca(k) return S.foi == k and 1 or 2 end
local function diz(p, k, txt)
	if S.foi == k then return T.retorno(p, txt .. " A equipe " .. EQUIPE[k] .. " está na obra, e o serviço rende menos.") end
	T.retorno(p, txt .. " A equipe " .. EQUIPE[k] .. " ajudou.")
end
local function pedir_diques()
	fase("preparo", "Prepare o campo antes que o rio suba.\nConserte o dique e abra o canal.")
	itens("barro", "enxada", "tempo")
	todos(function(q) T.texto(q, "Etapa 2: diques e canal", S.foi_txt
		.. "Seu campo é cercado por <b>diques</b>, muros baixos de barro. A última cheia abriu três falhas no dique da beira do rio "
		.. "e encheu o <b>canal</b> de areia.\n\nO canal leva a água do rio até o campo. O dique segura essa água.\n\n"
		.. "<b>Cesto de barro:</b> clique em cada falha até o dique ficar inteiro.\n"
		.. "<b>Enxada:</b> clique no canal até a passagem ficar livre.\n"
		.. "<b>Passar o tempo:</b> use quando terminar.\n\nOs nomes amarelos mostram onde trabalhar.", "Começar", nil, 13.4) end)
end
local function pedir_convocacao()
	S.falha, S.canal = {0, 0, 0}, 0
	itens("convocar")
	fase("convocar", "O escriba veio buscar trabalhadores para o faraó.\nClique na equipe que vai para a obra.")
	for k, o in ipairs(ONDE) do N.grupo(k, roda(o.x, o.z, -math.pi / 2)) end
	levar({x = -33, y = 9.6, z = 1}, {x = -47, y = 12, z = 1})
	todos(function(q) T.texto(q, "Etapa 2: a convocação",
		"O <b>escriba</b> é o funcionário que sabe escrever e contar. Ele chega à aldeia com uma ordem do faraó.\n\n"
		.. "<b>A ordem:</b> dos 30 adultos da aldeia, 10 vão trabalhar na obra da pirâmide. Eles não podem recusar. Depois de um tempo, voltam para casa.\n\n"
		.. "A aldeia tem três equipes de 10: a <b>do dique</b>, a <b>do canal</b> e a <b>do plantio</b>.\n\n"
		.. "<b>Sua escolha:</b> clique na equipe que vai. O serviço dela vai render menos, e o campo ainda precisa ficar pronto antes da cheia.", "Escolher", nil, 11.6) end)
end
local function usa_convocar(p, pos)
	if S.foi then return end
	if pos.x > -36 or pos.x < -60 or abs(pos.z) > 26 then return T.retorno(p, "Clique no chão, perto da equipe que vai.") end
	local k = pos.z < -5.5 and 1 or pos.z < 7.5 and 2 or 3
	S.foi = k
	S.foi_txt = "A equipe " .. EQUIPE[k] .. " foi para a obra. Você ainda vai encontrar essas pessoas.\n\n"
	fase("convocar", "A equipe " .. EQUIPE[k] .. " parte para a obra da pirâmide.")
	T.lugares({})
	itens()
	N.grupo_anda(k, {x = 0, y = 0, z = -1.9})
	core.after(3.6, function()
		if S.fase ~= "convocar" then return end
		ao_dique()
		equipes("trabalho")
		pedir_diques()
	end)
end

----------------------------------------------------------------------
-- Etapa 1: casas
----------------------------------------------------------------------
local function erguer(x, z, y)
	N.casa(x, z, y, function(a, b, c, nome, p2) core.set_node({x = a, y = b, z = c}, {name = nome, param2 = p2 or 0}) end)
end
local function por_casa(p, pos)
	local x, z = pos.x - 3, pos.z - 2
	if pos.x < -70 then return T.retorno(p, "Aqui fica longe demais. A água e o campo estão a mais de 100 m e bem mais abaixo.") end
	if pos.x > 47 then return T.retorno(p, "Aqui é a margem do rio. A terra desaba na primeira cheia.") end
	local hmin, hmax = 99, 0
	for i = 0, 7 do for j = 0, 5 do
		local h = N.altura(x + i, z + j)
		hmin, hmax = math.min(hmin, h), math.max(hmax, h)
	end end
	if hmax - hmin > 2 then return T.retorno(p, "O chão é inclinado demais aqui. Escolha um lugar plano.") end
	if pos.x > 32 and abs(z) < 30 then return T.retorno(p, "O dique do seu campo precisa ficar livre para o conserto.") end
	if x + 7 > N.CELEIRO.x - 8 and x < N.CELEIRO.x + 8 and abs(z - N.CELEIRO.z) < 20 then
		return T.retorno(p, "Aqui fica o celeiro do Estado. Escolha outro lugar.")
	end
	for _, c in ipairs(S.casas) do
		if abs(c.x - x) < 9 and abs(c.z - z) < 8 then return T.retorno(p, "Já tem uma casa aqui. Deixe espaço entre elas.") end
	end
	erguer(x, z, hmax)
	table.insert(S.casas, {x = x, z = z, y = hmax})
	core.sound_play("mud_place_dug", {gain = 0.8})
	quadro()
	if #S.casas == 3 then
		pedir_convocacao()
	else
		T.retorno(p, "Casa " .. #S.casas .. " pronta. A cheia vai dizer se o lugar é bom.")
	end
end

----------------------------------------------------------------------
-- Etapa 2: dique e canal
----------------------------------------------------------------------
local function subir_falha(i)
	S.falha[i] = S.falha[i] + 1
	local h = 8 + S.falha[i]
	for z = N.FALHAS[i] - 1, N.FALHAS[i] + 1 do for x = 38, 45 do N.altura_por(x, z, h) end end
end
local function cavar_canal()
	S.canal = S.canal + 1
	local x1 = 48 - 2 * S.canal
	for z = N.CANAL_Z[1], N.CANAL_Z[2] do for x = x1, x1 + 1 do N.altura_por(x, z, 8) end end
end
local function usa_barro(p, pos)
	if S.fase == "cheio" then
		if pos.x >= 34 and abs(pos.z + 5) <= 6 then
			N.comporta(true, true)
			S.fechado = true
			lugares()
			core.sound_play("mud_place_dug", {gain = 1})
			return T.retorno(p, "Canal fechado. Agora passe o tempo: o rio vai baixar.")
		end
		return T.retorno(p, "Feche o canal, onde está o nome amarelo.")
	end
	for i, z in ipairs(N.FALHAS) do
		if abs(pos.z - z) <= 3 and pos.x >= 33 and pos.x <= 56 then
			if S.falha[i] >= 4 then return T.retorno(p, "Este trecho do dique já está firme.") end
			for _ = 1, forca(1) do subir_falha(i) end
			core.sound_play("mud_place_dug", {gain = 0.8})
			quadro() lugares()
			return diz(p, 1, S.falha[i] < 4 and "O barro subiu. Continue até a altura do dique." or "Falha fechada.")
		end
	end
	T.retorno(p, "Aqui o dique está firme. Procure o nome FALHA NO DIQUE.")
end
local depois_de_escoar
local function usa_enxada(p, pos)
	local perto = abs(pos.z + 5) <= 4 and pos.x >= 32 and pos.x <= 56
	if not perto then return T.retorno(p, "O canal fica onde está o nome amarelo.") end
	core.sound_play("mud_place_dug", {gain = 0.8})
	if S.fase == "preso" then
		N.comporta(false, true)
		N.comporta(false)
		fase("vazando", "A água que sobrou volta para o rio.\nVeja a cor da terra.")
		N.escoar(function() core.after(1.5, depois_de_escoar) end)
		return
	end
	if S.canal >= 5 then return T.retorno(p, "O canal já está aberto.") end
	for _ = 1, forca(2) do if S.canal < 5 then cavar_canal() end end
	quadro() lugares()
	diz(p, 2, S.canal < 5 and "Saiu uma parte da areia. Continue." or "Canal aberto. A água já tem por onde entrar.")
end

----------------------------------------------------------------------
-- Etapa 3: a cheia
----------------------------------------------------------------------
local function alagadas()
	local n = 0
	for _, c in ipairs(S.casas) do if c.y < N.CHEIA_BOA then n = n + 1 end end
	return n
end
local CASA_SEGURA = {{-65, -12}, {-65, 0}, {-65, 12}}
local function limpar_casas()
	for _, c in ipairs(S.casas) do
		if c.y < N.CHEIA_BOA then
			for i = 0, 7 do for j = 0, 6 do for h = 1, 5 do
				local q = {x = c.x + i, y = c.y + h, z = c.z + j}
				if core.get_node(q).name ~= "vale_nilo:agua" then
					core.set_node(q, {name = q.y <= N.nivel and "vale_nilo:agua" or "air"})
				end
			end end end
		end
	end
end
local function encher()
	itens("barro", "tempo")
	equipes("aldeia")
	fase("enchendo", "O Nilo está subindo.\nVeja por onde a água entra.")
	N.agua_ate(N.CHEIA_BOA, 3.5, function()
		local n, m = alagadas(), N.campo_molhado()
		local t = n == 0 and "Suas três casas ficaram no seco."
			or (n == 1 and "Uma casa ficou na água, e o barro cru se desfez." or n .. " casas ficaram na água, e o barro cru se desfez.")
				.. " A família vai reconstruir na beira do deserto."
		if n > 0 then
			limpar_casas()
			for k, c in ipairs(S.casas) do
				if c.y < N.CHEIA_BOA then erguer(CASA_SEGURA[k][1], CASA_SEGURA[k][2], 14) end
			end
		end
		S.fechado = false
		if m < 0.05 then
			fase("cheio", "O campo dos vizinhos encheu, e o seu continua seco.\nPasse o tempo para ver o que acontece.")
		else
			fase("cheio", "O campo está debaixo d'água.\nFeche o canal com barro antes que o rio baixe.")
		end
		T.aviso(t, 14)
	end)
end
local function vazar()
	fase("vazando", "O rio está baixando.\nA água fica no seu campo?")
	N.comporta(true)
	N.agua_ate(N.RIO, 3.5, function()
		if N.campo_molhado() > 0.95 then
			itens("enxada")
			fase("preso", "A água ficou parada no campo por um mês e meio.\nAbra o canal com a enxada para ela sair.")
			T.aviso("O dique segurou a água. O lodo assentou, e a terra ficou bem molhada.", 12)
			return
		end
		local motivo = S.canal < 5 and falhas_abertas() == 0 and "A água não entrou, porque o canal estava entupido."
			or falhas_abertas() > 0 and "A água saiu pelas falhas do dique junto com o rio."
			or "A água saiu pelo canal, que ficou aberto."
		N.comporta(false)
		N.comporta(false, S.canal >= 5)
		if S.canal < 5 then for z = N.CANAL_Z[1], N.CANAL_Z[2] do for x = 38, 47 do if x < 48 - 2 * S.canal then N.altura_por(x, z, 11) end end end end
		N.escoar(function()
			N.plantar(function(_, _, k, _) return "air", k == 0 and "vale_nilo:terra_seca" or nil end)
			itens("barro", "enxada", "tempo")
			equipes("trabalho")
			fase("preparo", "Seu campo secou cedo demais.\nConserte o que faltou e tente de novo.")
			todos(function(p) T.texto(p, "O campo secou", motivo .. "\n\nSem água parada por mais de um mês, a terra seca antes de o trigo crescer.\n\n"
				.. "Seu trabalho no dique continua de pé. Termine o que faltou e passe o tempo de novo.", "Tentar de novo", nil, 7.5) end)
		end)
	end)
end
depois_de_escoar = function()
	S.n, S.parte = 0, {}
	itens("semente")
	equipes("campo")
	fase("semear", "A terra está escura, úmida e coberta de lodo.\nSemeie as 12 partes do campo.")
end

----------------------------------------------------------------------
-- Plantio e colheita: o campo tem 12 partes (4 x 3)
----------------------------------------------------------------------
local C = N.CAMPO
local function parte_de(x, z)
	if x < C.x1 or x > C.x2 or z < C.z1 or z > C.z2 then return end
	return floor((x - C.x1) / 22) * 3 + floor((z - C.z1) / 15) + 1
end
local function na_parte(p, pos, planta)
	local q = parte_de(pos.x, pos.z)
	if not q then T.retorno(p, "Este campo é do vizinho. O seu fica em frente ao canal, entre os dois diques.") return end
	if S.parte[q] then T.retorno(p, "Esta parte já está pronta. Clique em outra.") return end
	local feitas = {}
	for _ = 1, forca(3) do
		if q then S.parte[q], feitas[q], S.n = true, true, S.n + 1 end
		q = nil
		for i = 1, 12 do if not S.parte[i] then q = i break end end
	end
	N.plantar(function(x, z, k) if k == 0 and feitas[parte_de(x, z) or 0] then return planta end end)
	quadro()
	diz(p, 3, "Partes prontas: " .. S.n .. " de 12.")
	return S.n == 12
end
local colheita
local function semeou()
	fase("p1", "Campo semeado.")
	core.after(1, function() todos(function(p) T.pergunta(p, P1, function()
		if S.fase ~= "p1" then return end
		ao_dique()
		itens()
		fase("crescer", "O trigo cresce no inverno.\nQuase não chove: a água está guardada na terra.")
		N.plantar(function() return "vale_nilo:trigo_1" end)
		core.after(5, function() if S.fase == "crescer" then N.plantar(function() return "vale_nilo:trigo_2" end) end end)
		core.after(10, function() if S.fase == "crescer" then N.plantar(function() return "vale_nilo:trigo_3" end, function() core.after(3, colheita) end) end end)
	end) end) end)
end
colheita = function()
	S.n, S.parte = 0, {}
	itens("foice")
	equipes("campo")
	fase("colher", "O trigo está maduro.\nColha as 12 partes do campo com a foice.")
end

----------------------------------------------------------------------
-- Etapa 4: o escriba e o caminho do grão
----------------------------------------------------------------------
local ir_grao
local function escriba()
	fase("escriba", "O escriba voltou para registrar a colheita.")
	itens()
	equipes("aldeia")
	levar({x = -48, y = 10.6, z = 6}, {x = -53, y = 15, z = 6})
	N.plantar(function(_, _, k) if k ~= 0 then return "vale_nilo:palha" end end)
	core.after(1.5, function() todos(function(p) T.conta(p, "Etapa 4: a conta do escriba",
		"O <b>escriba</b> registra a colheita para o Estado.\n"
		.. "Você colheu <b>100 cestos</b>. O imposto é de <b>20</b>. A família come <b>50</b> até a próxima colheita. "
		.. "As sementes do próximo plantio são <b>15</b>.\n<i>Esses números são da atividade. O imposto mudava com a época e com a cheia.</i>",
		{{"sobra", "Quantos cestos sobram para guardar?"}},
		function(v)
			local n = tonumber(v.sobra)
			if n == COLHEITA - IMPOSTO - COMIDA - SEMENTE then return true, "Certo: 100 − 20 = 80. Depois, 80 − 50 = 30. Por fim, 30 − 15 = 15." end
			if n == 30 then return false, "Você tirou o imposto e a comida. Falta separar as sementes." end
			if n == 35 then return false, "Você tirou a comida e as sementes. Falta o imposto." end
			if n == 80 then return false, "Você tirou só o imposto. Faltam a comida e as sementes." end
			return false, "Tire uma parte de cada vez. Comece pelo imposto: 100 − 20 = 80. Depois tire a comida e as sementes."
		end,
		function()
			if S.fase ~= "escriba" then return end
			S.estoque = 15
			ir_grao(1)
		end) end) end)
end
local DESTINOS = {
	{nome = "CELEIRO DO ESTADO", pos = {x = -53, y = 14.5, z = -62}, olhar = {x = -63, y = 17, z = -62}, frase = "Siga o imposto.\nLeve os 20 cestos ao celeiro do Estado.",
		titulo = "Celeiro do Estado", txt = "O grão de muitas aldeias fica guardado nestes depósitos de barro, os <b>silos</b>. Os escribas anotam quanto entra e quanto sai.\n\n"
			.. "Quem controla o celeiro pode alimentar muita gente que não está plantando.\n\nAgora o grão segue para a padaria, na cidade dos trabalhadores."},
	{nome = "PADARIA", pos = {x = -76, y = 15.5, z = -170}, olhar = {x = -88, y = 16, z = -171}, frase = "O grão vai virar pão.\nSiga até a padaria, ao sul da pirâmide.",
		titulo = "Padaria da cidade dos trabalhadores", txt = "Nesta cidade moram e dormem as equipes da pirâmide. O trigo e a cevada viram pão e cerveja.\n\n"
			.. "Arqueólogos escavaram um lugar assim perto das pirâmides de Gizé. Acharam padarias, ossos de gado e galerias compridas, que podem ter sido dormitórios.\n\nFalta ver quem come este pão."},
	{nome = "RAMPA DA PIRÂMIDE", pos = {x = -95, y = 28.6, z = -126}, olhar = {x = -98, y = 52, z = -40}, frase = "O pão chega ao canteiro.\nSuba até a rampa da pirâmide.",
		titulo = "Canteiro da Grande Pirâmide", txt = "As equipes puxam blocos de calcário pela rampa. O pão que elas comem vem do imposto.\n\n"
			.. "Ninguém sabe ao certo o formato das rampas. Esta é uma das hipóteses.\n\nA pirâmide pronta tinha 146 m de altura. Aqui, ela está com um terço disso."},
}
ir_grao = function(n)
	S.passo, S.destino = n, DESTINOS[n]
	itens("tempo")
	fase("grao", DESTINOS[n].frase)
	T.aviso("Ande até o nome amarelo ou use Passar o tempo para ir direto.", 10)
end
local function chegou()
	local d = S.destino
	S.destino_visto = S.passo
	local n = S.passo
	local txt = d.txt
	if n == 3 then
		local L = {}
		for i = 0, 9 do table.insert(L, {x = -101 + (i % 5) * 1.7, z = i < 5 and -120.6 or -122, yaw = math.pi, anim = i % 3 == 0 and "cavar" or "parado"}) end
		N.grupo(S.foi, L)
		lugares()
		txt = "Estes são os 10 adultos da <b>equipe " .. EQUIPE[S.foi] .. "</b>, que você mandou antes da cheia. "
			.. "Eles trabalham para o Estado e comem do grão que as aldeias entregam. Quando voltarem, outras pessoas vêm no lugar.\n\n" .. txt
	end
	todos(function(p) T.texto(p, d.titulo, txt, "Continuar", function()
		if S.fase ~= "grao" or S.passo ~= n then return end
		if n < 3 then return ir_grao(n + 1) end
		fase("p2", "O grão do seu campo chegou à pirâmide.")
		itens()
		T.pergunta(p, P2, function()
			if S.fase ~= "p2" then return end
			local foi = S.foi
			S.voltou, S.foi = foi, nil
			equipes("aldeia")
			ao_dique()
			itens("tempo")
			fase("depois", "Você guardou 15 cestos.\nPasse o tempo: vem outro ano.")
			T.aviso("A equipe " .. EQUIPE[foi] .. " voltou da obra. Outra aldeia mandou gente no lugar dela.", 14)
		end)
	end, n == 3 and 11 or nil) end)
end
local dt0 = 0
core.register_globalstep(function(dt)
	dt0 = dt0 + dt
	if dt0 < 0.5 then return end
	dt0 = 0
	if S.fase == "grao" and S.destino_visto ~= S.passo then
		for _, p in ipairs(core.get_connected_players()) do
			if vector.distance(p:get_pos(), S.destino.pos) < 7 then chegou() break end
		end
	end
	core.set_timeofday(N.hora or 0.37)
end)

----------------------------------------------------------------------
-- Etapa 5: a cheia fraca
----------------------------------------------------------------------
local function fim()
	fase("fim", "Você passou dois anos no vale do Nilo.")
	itens()
	core.after(1, function() todos(function(p) T.texto(p, "Um ano no vale do Nilo", CADERNO
		.. "\n\nAgora veja a pirâmide pronta e viaje pelo Egito antigo.", "Explorar o Egito", function() if S.fase == "fim" then N.explorar() end end, 12) end) end)
end
local function dividir()
	fase("divide", "A colheita foi menor.\nDecida o que fazer com o grão.")
	todos(function(p) T.conta(p, "Etapa 5: não dá para tudo",
		"O rio subiu 2 m a menos, e um terço do campo ficou seco. Você colheu <b>65 cestos</b> e tem <b>15 guardados</b>: são <b>80</b>.\n"
		.. "Para um ano normal, seria preciso: 50 de comida, 15 de sementes e 20 de imposto. A soma dá 85. "
		.. "Distribua os 80 cestos.",
		{{"comida", "Comida da família (precisa de 50)", 0, true}, {"semente", "Sementes (precisa de 15)", 0, true}, {"imposto", "Imposto (cobram 20)", 0, true}},
		function(v)
			local a, b, c = tonumber(v.comida) or 0, tonumber(v.semente) or 0, tonumber(v.imposto) or 0
			if a < 0 or b < 0 or c < 0 then return false, "Use números a partir de zero." end
			local s = a + b + c
			if s ~= 80 then return false, ("Você distribuiu %g cestos. %s"):format(s, s < 80 and ("Faltam %g."):format(80 - s) or ("Passou %g do que existe."):format(s - 80)) end
			local L = {}
			if a < COMIDA then table.insert(L, ("Faltam %g cestos de comida: a família passa fome antes da próxima colheita."):format(COMIDA - a)) end
			if b < SEMENTE then table.insert(L, ("Faltam %g cestos de sementes: no próximo ano, uma parte do campo fica sem plantar."):format(SEMENTE - b)) end
			if c < IMPOSTO then table.insert(L, ("Faltam %g cestos de imposto: o escriba registra a dívida. No túmulo de Mereruka, do Reino Antigo, há uma cena de castigo a quem devia ao Estado."):format(IMPOSTO - c)) end
			return true, table.concat(L, "\n") .. "\nSem os 15 cestos guardados, faltariam 20."
		end,
		function()
			if S.fase ~= "divide" then return end
			S.estoque = nil
			fase("p3", "Uma frase famosa sobre o Egito.")
			T.pergunta(p, P3, function()
				if S.fase ~= "p3" then return end
				fase("conceito", "Um nome para essa sociedade.")
				T.texto(p, "Um nome para essa sociedade", CONCEITO, "Ir para a questão", function()
					if S.fase ~= "conceito" then return end
					fase("p4", "Questão de prova.")
					T.pergunta(p, P4, function() if S.fase == "p4" then fim() end end)
				end, 13.2)
			end)
		end) end)
end
local function cheia_fraca()
	itens()
	ao_dique()
	fase("fraca", "O Nilo sobe de novo.\nCompare a altura da água com a do ano passado.")
	N.plantar(function() return "air", "vale_nilo:terra_seca" end, function()
		N.comporta(false) N.comporta(false, true)
		N.agua_ate(N.CHEIA_FRACA, 3.5, function()
			T.aviso("A água parou 2 m abaixo da cheia anterior. A parte alta do campo ficou seca.", 12)
			N.comporta(true) N.comporta(true, true)
			core.after(6, function() N.agua_ate(N.RIO, 2, function()
				N.comporta(false) N.comporta(false, true)
				N.escoar(function()
					local function cresce(n) return function(_, _, _, h) if h < N.CHEIA_FRACA then return "vale_nilo:trigo_" .. n end end end
					T.frase("O trigo só cresce onde a água chegou.")
					core.after(2, function() N.plantar(cresce(1)) end)
					core.after(5, function() N.plantar(cresce(3), function() core.after(4, dividir) end) end)
				end)
			end) end)
		end)
	end)
end

----------------------------------------------------------------------
-- Cliques e passagem do tempo
----------------------------------------------------------------------
usar = function(p, item, pos)
	if N.agua_mexendo then return T.retorno(p, "Espere a água parar.") end
	local f = S.fase
	if item == "casa" and f == "casas" then por_casa(p, pos)
	elseif item == "convocar" and f == "convocar" then usa_convocar(p, pos)
	elseif item == "barro" and (f == "preparo" or f == "cheio") then usa_barro(p, pos)
	elseif item == "enxada" and (f == "preparo" or f == "preso") then usa_enxada(p, pos)
	elseif item == "semente" and f == "semear" then if na_parte(p, pos, "vale_nilo:trigo_1") then semeou() end
	elseif item == "foice" and f == "colher" then if na_parte(p, pos, "vale_nilo:palha") then core.after(1.5, escriba) end
	end
end
avancar = function(p)
	if N.agua_mexendo then return T.retorno(p, "Espere a água parar.") end
	if S.fase == "preparo" then
		local L = {}
		local n = falhas_abertas()
		if n > 0 then table.insert(L, n == 1 and "Ainda há uma falha aberta no dique." or "Ainda há " .. n .. " falhas abertas no dique.") end
		if S.canal < 5 then table.insert(L, "O canal ainda tem areia.") end
		if #L == 0 then return encher() end
		T.confirmar(p, "O rio vai subir", table.concat(L, " ") .. "\n\nO que vai acontecer com a água?", "Deixar o rio subir assim",
			function() if S.fase == "preparo" then encher() end end)
	elseif S.fase == "cheio" then
		if not S.fechado and N.campo_molhado() > 0.05 then
			T.confirmar(p, "O rio vai baixar", "O canal continua aberto.\n\nO que vai acontecer com a água do campo?", "Deixar o rio baixar assim",
				function() if S.fase == "cheio" then vazar() end end)
		else vazar() end
	elseif S.fase == "grao" then
		local d = S.destino
		levar(d.pos, d.olhar)
	elseif S.fase == "depois" then cheia_fraca()
	else T.retorno(p, "Termine esta parte antes de passar o tempo.") end
end

----------------------------------------------------------------------
-- Começo, recomeço e salto entre etapas
----------------------------------------------------------------------
local function limpar_estado()
	for k in pairs(S) do S[k] = nil end
	S.casas, S.falha, S.canal, S.parte, S.n = {}, {0, 0, 0}, 0, {}, 0
	P1.marcadas, P2.marcadas, P3.marcadas, P4.marcadas = nil, nil, nil, nil
	for k = 1, 3 do N.grupo(k, nil) end
end
limpar_estado()

local function comecar(sem_janela)
	limpar_estado()
	ao_dique()
	itens("casa")
	fase("casas", "Antes da cheia, escolha onde morar.\nPonha três casas no vale.")
	if not sem_janela then todos(function(p) T.texto(p, "Um ano no vale do Nilo", INICIO, "Começar", nil, 13.4) end) end
end
-- refaz o vale e chama ao_fim
local function zerar_vale(ao_fim)
	N.cena_pronta = false
	N.barcos_esquecer()
	N.lotus_esquecer()
	N.quando_piramide(false, function() N.refazer(function()
		N.agua_zerar()
		N.barcos_por()
		N.lotus_por()
		N.cena_pronta = true
		ao_fim()
	end) end)
end
local function pronto_ate(n)       -- deixa casas, dique e canal prontos
	for k = 1, 3 do
		erguer(CASA_SEGURA[k][1], CASA_SEGURA[k][2], 14)
		S.casas[k] = {x = CASA_SEGURA[k][1], z = CASA_SEGURA[k][2], y = 14}
	end
	if n == 3 or n == 4 then S.foi = 2 end      -- num salto, foi a equipe do canal
	if n >= 3 then
		for i = 1, 3 do for _ = 1, 4 do subir_falha(i) end end
		for _ = 1, 5 do cavar_canal() end
	end
end
function N.ir_etapa(n, ao_fim)
	if N.agua_mexendo then return false end
	zerar_vale(function()
		comecar(n > 1)
		if n > 1 then pronto_ate(n) end
		if n == 2 then
			pedir_convocacao()
		elseif n == 3 then encher()
		elseif n == 4 then
			N.plantar(function() return "vale_nilo:trigo_3", "vale_nilo:lodo" end)
			colheita()
		elseif n == 5 then
			S.estoque = 15
			equipes("aldeia")
			N.plantar(function() return "vale_nilo:palha", "vale_nilo:lodo" end)
			itens("tempo")
			fase("depois", "Você guardou 15 cestos.\nPasse o tempo: vem outro ano.")
		end
		if ao_fim then ao_fim() end
	end)
	return true
end

-- mapa aberto: a pirâmide de Quéops fica pronta, e o aluno viaja entre os monumentos
function N.explorar(ao_fim)
	if N.agua_mexendo then return false end
	S.estoque, S.foi = nil, nil
	itens("mapa")
	fase("livre", "Mais de 20 anos depois, a pirâmide fica pronta...")
	ao_dique()
	N.quando_piramide(true, function()
		if S.fase == "livre" then
			T.frase("A pirâmide de Quéops está pronta: 146 m.\nClique com o mapa para viajar pelo Egito antigo.")
			if ao_fim then ao_fim() end
		end
	end)
	return true
end
local function cmd(nome, params, desc, f)
	core.register_chatcommand(nome, {params = params, description = desc, privs = {professor = true}, func = f})
end
cmd("etapa", "<1 a 5>", "Abre uma etapa da atividade, com as anteriores já resolvidas", function(_, t)
	local n = tonumber(t)
	if not n or n < 1 or n > 5 or n % 1 ~= 0 then return false, "Use /etapa 1, 2, 3, 4 ou 5." end
	if not N.ir_etapa(n) then return false, "Espere a água parar e tente de novo." end
	return true, "Refazendo o vale para a etapa " .. n .. "."
end)
cmd("egito", "", "Abre o mapa do Egito antigo, com a pirâmide pronta e a lista de lugares", function()
	if S.fase == "livre" then todos(N.janela_viagem) return true, "Viagem aberta." end
	if not N.explorar(function() todos(N.janela_viagem) end) then return false, "Espere a água parar e tente de novo." end
	return true, "Terminando a pirâmide..."
end)
cmd("teste_lugar", "<n>", "Teste: vai a um lugar da lista", function(nome, t)
	N.ir_lugar(core.get_player_by_name(nome), tonumber(t))
	return true, N.LUGARES[tonumber(t)].nome
end)
cmd("recomecar", "", "Refaz o vale e volta ao começo", function()
	if not N.ir_etapa(1) then return false, "Espere a água parar e tente de novo." end
	return true, "Refazendo o vale."
end)
-- comandos de teste, usados pelo modo de captura
cmd("teste_usar", "<ferramenta> <x> <z>", "Teste: usa a ferramenta num ponto", function(nome, t)
	local i, x, z = t:match("^(%S+)%s+(%-?%d+)%s+(%-?%d+)$")
	if not i then return false, "faltam dados" end
	if i == "livro" then T.reler(core.get_player_by_name(nome)) return true, "livro" end
	if i == "mapa" then N.janela_viagem(core.get_player_by_name(nome)) return true, "mapa" end
	usar(core.get_player_by_name(nome), i, {x = tonumber(x), y = 0, z = tonumber(z)})
	return true, "fase " .. S.fase
end)
cmd("teste_campo", "<campo=valor,...>", "Teste: preenche e envia a janela aberta", function(nome, t)
	local c = {}
	for k, v in t:gmatch("([%w_]+)=?([^,]*)") do c[k] = v end
	return T.simular(core.get_player_by_name(nome), c), "fase " .. S.fase
end)
cmd("teste_tempo", "", "Teste: usa Passar o tempo", function(nome)
	avancar(core.get_player_by_name(nome))
	return true, "fase " .. S.fase
end)
cmd("teste_ver", "", "Teste: escreve o estado", function()
	return true, ("fase %s, nivel %d, campo molhado %.2f, casas %d, estoque %s, parte %d"):format(S.fase, N.nivel, N.campo_molhado(),
		#S.casas, tostring(S.estoque), S.n)
end)
cmd("teste_agua", "<nivel>", "Teste: leva a água ao nível, com canais abertos", function(_, t)
	N.agua_ate(tonumber(t), 0.2)
	return true, "indo"
end)

core.register_on_joinplayer(function(p)
	local privs = core.get_player_privs(p:get_player_name())
	privs.fly, privs.fast = true, true
	core.set_player_privs(p:get_player_name(), privs)
	p:set_clouds({height = 170, density = 0.06, thickness = 8, speed = {x = 1, z = -1}})
	p:hud_set_flags({healthbar = false, breathbar = false, minimap = false})
	if mcl_weather and mcl_weather.skycolor then p:set_sky({clouds = true}) end
	local pos = p:get_pos()
	if not N.cena_pronta then
		p:set_pos(vector.offset(MIRANTE, 0, 1, 0))
		p:set_physics_override({gravity = 0})
		T.frase("Montando o vale do Nilo...\nNa primeira vez, leva cerca de um minuto.")
	end
end)

local iniciou = false
core.register_globalstep(function()
	if iniciou or not N.pronto or #core.get_connected_players() == 0 then return end
	iniciou = true
	local function abrir()
		todos(function(p) p:set_physics_override({gravity = 1}) end)
		armazem:set_int("mexido", 1)
		if not N.sem_inicio then comecar() end
	end
	if armazem:get_int("mexido") == 1 or N.pir_pronta then zerar_vale(abrir)
	else N.barcos_por() N.lotus_por() N.cena_pronta = true abrir() end
end)
