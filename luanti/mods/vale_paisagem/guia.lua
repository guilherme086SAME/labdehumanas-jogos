-- Guia das atividades (pedido do professor, 19/12/2026): em toda atividade o aluno
-- vê uma lista do que precisa achar ou fazer (à direita), abre e fecha dicas com o
-- livro da barra (à esquerda) e lê, ao começar, a janela "Como jogar" com o que
-- fazer, um exemplo, as teclas e como saber que terminou. O professor tem o menu
-- /aula, com um botão para cada passo de cada atividade.
--
-- Tudo aqui é guardado por aluno, para servir também ao modo revisão do servidor
-- (cada aluno sozinho na sua atividade). Nada vai para arquivo.

local V = vale_paisagem
local A = V.ativ
local floor = math.floor

local function log(msg)
	core.log("action", "[vale_paisagem] " .. msg)
end

local VERDE = "#9BE38A"
local function feito(txt) return core.colorize(VERDE, "[x] " .. txt) end
local function falta(txt) return "[  ] " .. txt end

local function e_professor(nome)
	return core.check_player_privs(nome, {professor = true})
end

----------------------------------------------------------------------
-- Cada atividade se registra em A.guias[etapa] com:
--   lista(player)  -> texto da lista (sem rodapé) ou nil
--   dicas(player)  -> lista de dicas ou nil
--   como           -> {titulo, fazer, exemplo, teclas, fim} (6º ano e EM)
----------------------------------------------------------------------
A.guias = A.guias or {}

local paineis = {}       -- [nome] = {ids do HUD}
local dicas_abertas = {} -- [nome] = atividade em que o aluno abriu as dicas
local chave_vista = {}   -- [nome] = atividade e passo que a tela mostra

local function quantos(t)
	local n = 0
	for _ in pairs(t or {}) do n = n + 1 end
	return n
end
A.quantos = quantos

local function tecla_do_livro(player)
	local lista = player:get_inventory():get_list("main") or {}
	for i, st in ipairs(lista) do
		if st:get_name() == "vale_paisagem:dicas" then return i end
	end
end

local function painel_apagar(player)
	local nome = player:get_player_name()
	for _, id in pairs(paineis[nome] or {}) do player:hud_remove(id) end
	paineis[nome] = nil
end

-- Caixa presa na lateral (lado = 1 à direita, -1 à esquerda), com o topo em y
local function caixa_lateral(player, txt, lado, y, max_letras, max_pct)
	local _, n = txt:gsub("\n", "")
	local size = (n >= 11) and 1.1 or 1.2
	local t, w, alt, _, pad = A.medir(player, txt, size, max_letras, max_pct)
	local borda = 0.012
	local x0 = (lado > 0) and (1 - borda - w / 100) or borda
	local fundo = player:hud_add({
		type = "image", position = {x = x0, y = y}, alignment = {x = 1, y = 1},
		scale = {x = -w, y = -alt}, text = "[fill:1x1:0,0:#000000B0", z_index = 10,
	})
	local _, _, g = A.janela(player)
	local texto = player:hud_add({
		type = "text", position = {x = x0, y = y}, alignment = {x = 1, y = 1},
		offset = {x = floor(pad / 2), y = floor(7 * g)},
		text = t, number = 0xFFFFFF, size = {x = size, y = size}, style = 1, z_index = 11,
	})
	return fundo, texto
end

local function guia_aberto()
	return A.guias[A.etapa]
end

function A.guia_atualizar(player)
	painel_apagar(player)
	local g = guia_aberto()
	if not g then return end
	local nome = player:get_player_name()
	local p = {}
	local lista = g.lista and g.lista(player)
	if lista then
		local t = tecla_do_livro(player)
		if t then lista = lista .. "\n\nDicas: livro (tecla " .. t .. ")" end
		p.fundo, p.texto = caixa_lateral(player, lista, 1, 0.42, 30, 30)
	end
	if dicas_abertas[nome] == tostring(A.etapa) and g.dicas then
		local L = {"Dicas"}
		for _, d in ipairs(g.dicas(player) or {}) do table.insert(L, "- " .. d) end
		table.insert(L, "")
		table.insert(L, "Clique de novo com o livro para fechar.")
		p.fundo_d, p.texto_d = caixa_lateral(player, table.concat(L, "\n"), -1, 0.42, 36, 34)
	end
	paineis[nome] = p
end

function A.guia_todos()
	for _, p in ipairs(core.get_connected_players()) do A.guia_atualizar(p) end
end

table.insert(A.ao_redimensionar, function(player)
	if paineis[player:get_player_name()] then A.guia_atualizar(player) end
end)

function A.dicas_trocar(player)
	local nome = player:get_player_name()
	local g = guia_aberto()
	if not (g and g.dicas) then
		A.retorno(player, "Não há dicas agora.")
		return
	end
	local aqui = tostring(A.etapa)
	dicas_abertas[nome] = (dicas_abertas[nome] ~= aqui) and aqui or nil
	A.guia_atualizar(player)
end

core.register_craftitem("vale_paisagem:dicas", {
	description = "Dicas: clique para abrir ou fechar",
	inventory_image = "mcl_books_book_written.png",
	wield_image = "mcl_books_book_written.png",
	stack_max = 1,
	groups = {not_in_creative_inventory = 1},
	on_use = function(itemstack, user)
		if user and user:is_player() then A.dicas_trocar(user) end
		return itemstack
	end,
	on_place = function(itemstack, user)
		if user and user:is_player() then A.dicas_trocar(user) end
		return itemstack
	end,
	on_secondary_use = function(itemstack, user)
		if user and user:is_player() then A.dicas_trocar(user) end
		return itemstack
	end,
	on_drop = function(itemstack) return itemstack end,
})

----------------------------------------------------------------------
-- Janela "Como jogar"
----------------------------------------------------------------------
local function como_texto(g)
	local c = g.como[A.serie] or g.como["6"]
	return c
end

local function formspec_como(g)
	local c = como_texto(g)
	local function bloco(titulo, corpo)
		return "<b>" .. titulo .. "</b>\n" .. corpo .. "\n"
	end
	local ht = "<global size=18 color=#FFFFFF halign=justify>"
		.. bloco("O que fazer", c.fazer)
		.. bloco("Exemplo", c.exemplo)
		.. bloco("Como jogar", c.teclas)
		.. bloco("Quando termina", c.fim)
	return table.concat({
		"formspec_version[6]size[14,11.6]",
		"bgcolor[#00000080;true]",
		"box[0,0;14,11.6;#1B2838FF]",
		"style_type[label;font_size=*1.5;font=bold;textcolor=#FFE36E]",
		"label[0.6,0.8;", core.formspec_escape(c.titulo), "]",
		"hypertext[0.6,1.4;12.8,8.6;texto;", core.formspec_escape(ht), "]",
		"style[ok;bgcolor=#2E8B57;textcolor=#FFFFFF;font_size=*1.3;font=bold]",
		"button_exit[4.5,10.2;5,1.1;ok;Entendi]",
	})
end

function A.como_mostrar(player)
	local g = guia_aberto()
	if not (g and g.como) then return false end
	core.show_formspec(player:get_player_name(), "vale_paisagem:como", formspec_como(g))
	return true
end

-- A tela de cada aluno acompanha a atividade aberta: ao trocar de atividade ou de
-- passo, a lista se refaz; ao abrir uma atividade nova, aparece "Como jogar".
-- O professor só vê a janela quando joga sozinho (para conferir).
local function chave_atual()
	return tostring(A.etapa) .. ":" .. tostring(A.parada) .. ":" .. tostring(A.epoca)
end

local passo = 0
core.register_globalstep(function(dtime)
	passo = passo + dtime
	if passo < 0.5 then return end
	passo = 0
	local k = chave_atual()
	for _, p in ipairs(core.get_connected_players()) do
		local nome = p:get_player_name()
		local antes = chave_vista[nome]
		if antes ~= k then
			chave_vista[nome] = k
			A.guia_atualizar(p)
			local etapa_antes = antes and antes:match("^[^:]*")
			local g = guia_aberto()
			if g and g.como and etapa_antes ~= tostring(A.etapa)
					and (not e_professor(nome) or core.is_singleplayer() or A.como_professor) and not A.sem_como then
				A.como_mostrar(p)
			end
		end
	end
end)

core.register_on_leaveplayer(function(player)
	local nome = player:get_player_name()
	paineis[nome], dicas_abertas[nome], chave_vista[nome] = nil, nil, nil
end)

----------------------------------------------------------------------
-- Natural ou cultural (trecho 1): os 8 marcos
----------------------------------------------------------------------
A.guias[1] = {
	lista = function(player)
		local nome = player:get_player_name()
		local L, n = {}, 0
		for _, m in ipairs(V.MARCOS) do
			local fez = A.fincou[m.i] and A.fincou[m.i][nome]
			if fez then n = n + 1 end
			table.insert(L, fez and feito(m.placa) or falta(m.placa))
		end
		table.insert(L, 1, ("Marcos: %d de %d"):format(n, #V.MARCOS))
		return table.concat(L, "\n")
	end,
	dicas = function()
		return {
			"Os nomes amarelos na tela mostram onde ficam os marcos. Ande ou voe (tecla K) até um deles.",
			"Perto do marco, olhe o lugar em volta: isso nasceu sozinho ou alguém fez?",
			"Verde: a natureza fez, como o rio e a mata. Laranja: as pessoas fizeram, como a casa e a estrada.",
			"Cuidado: nem tudo que é verde é natural. Pense em quem plantou.",
		}
	end,
	como = {
		["6"] = {
			titulo = "Natural ou cultural?",
			fazer = "Visite os 8 marcos do vale. Em cada um, olhe o lugar em volta e finque uma bandeira: "
				.. "verde se a natureza fez, laranja se as pessoas fizeram.",
			exemplo = "No marco RIO, a água corre sozinha pelo fundo do vale: bandeira verde.",
			teclas = "Ande com W, A, S, D e olhe com o mouse. Voe com a tecla K e corra com a J. "
				.. "Tecla 1 escolhe a bandeira verde; tecla 2, a laranja. Perto do marco, clique "
				.. "(no celular, toque na tela).",
			fim = "A lista à direita mostra os marcos que faltam. Quando todos estiverem marcados, você terminou.",
		},
		em = {
			titulo = "Elementos naturais e culturais",
			fazer = "Percorra os 8 marcos do vale e classifique o elemento de cada um: "
				.. "verde para natural, laranja para cultural (humanizado).",
			exemplo = "Marco RIO: curso d'água formado pela natureza, elemento natural (verde).",
			teclas = "W, A, S, D movimentam; o mouse orienta a vista. K voa, J corre. "
				.. "Tecla 1: bandeira verde; tecla 2: laranja. Junto ao marco, clique (no celular, toque).",
			fim = "A lista à direita indica os marcos restantes. A atividade termina com os 8 marcados.",
		},
	},
}

----------------------------------------------------------------------
-- Os planos, do mirante e da clareira (roteiro P-6.1-L1)
----------------------------------------------------------------------
-- Medido com /teste_planos (19/12/2026). Do mirante: pasto a 6 m, lavoura a
-- partir de 39 m, rio a 100 m, capela a 150 m, pinheiral a 188 m. Da clareira,
-- do outro lado do vale, as distâncias se invertem: é o que a parada 2 mostra.
local DICA_PLANO = {
	{"Primeiro plano: clique no que está mais perto de você.",
		"Do mirante: o pasto e a cerca, logo abaixo.", "Daqui: o pasto das ovelhas, logo abaixo."},
	{"Segundo plano: clique em algo bem mais longe que o primeiro.",
		"Do mirante: o rio, a ponte ou a vila.", "Daqui: as casas da vila."},
	{"Plano de fundo: clique no mais longe de tudo. O botão direito aproxima a vista.",
		"Do mirante: a encosta do outro lado do rio.", "Daqui: o mirante, onde você estava, e a mata em volta dele."},
}

A.guias[A.ROTEIRO] = {
	lista = function(player)
		local n = tonumber(A.parada)
		if not n then return nil end
		local s = ((A.planos_feitos or {})[player:get_player_name()] or {})[n] or {}
		local L = {("%s: %d de 3"):format(n == 1 and "Do mirante" or "Da clareira", #s)}
		for k, nome in ipairs({"Primeiro plano", "Segundo plano", "Plano de fundo"}) do
			local it = s[k]
			table.insert(L, it and feito(("%s: %s, %d m"):format(nome, A.nome_elemento(it[1]), it[2])) or falta(nome))
		end
		return table.concat(L, "\n")
	end,
	dicas = function(player)
		local n = tonumber(A.parada)
		if not n then return nil end
		local s = ((A.planos_feitos or {})[player:get_player_name()] or {})[n] or {}
		local k = #s + 1
		if k > 3 then
			return {n == 1 and "Parada completa. Na próxima, você olha do outro lado do vale."
				or "Parada completa. Compare as distâncias com as do mirante."}
		end
		return {DICA_PLANO[k][1], DICA_PLANO[k][n + 1]}
	end,
	como = {
		["6"] = {
			titulo = "Os planos da paisagem",
			fazer = "Clique com a luneta em três coisas: uma perto de você, uma no meio e uma longe. "
				.. "Cada uma precisa estar bem mais longe que a anterior. Faça isso no mirante e depois na clareira, "
				.. "do outro lado do vale.",
			exemplo = "No mirante: o pasto (perto), o rio (no meio), a encosta do outro lado (longe). "
				.. "Na clareira, o mirante é que fica longe.",
			teclas = "A luneta fica na tecla 1. Ponha a cruz do meio da tela em cima de uma coisa e clique com o "
				.. "botão esquerdo (no celular, toque). O botão direito aproxima a vista.",
			fim = "A lista à direita mostra o que você já marcou e a distância de cada coisa. "
				.. "Se errar, clique em algo mais perto: ele toma o lugar do anterior.",
		},
		em = {
			titulo = "Planos da paisagem",
			fazer = "Em cada ponto de observação (mirante e clareira), marque com a luneta um elemento do primeiro plano, "
				.. "um do segundo e um do plano de fundo, pela distância relativa.",
			exemplo = "Do mirante, a clareira está no plano de fundo; da clareira, o mirante é que está. "
				.. "O plano depende do ponto de vista.",
			teclas = "Luneta na tecla 1. Centralize a mira no elemento e clique com o botão esquerdo "
				.. "(no celular, toque). O botão direito aproxima a vista.",
			fim = "A lista à direita mostra os elementos marcados e as distâncias.",
		},
	},
}

----------------------------------------------------------------------
-- A cheia (trecho 5)
----------------------------------------------------------------------
A.cheia_fase = 0 -- 0 antes, 1 aviso, 2 água subindo, 3 resultado
A.guias[5] = {
	lista = function()
		local f = A.cheia_fase
		local passos = {"Ficar na ponte", "Esperar o aviso", "Ir para um lugar seco", "Ver se ficou no seco"}
		local L = {"A cheia"}
		for i, txt in ipairs(passos) do
			local ok = (i == 1) or (i == 2 and f >= 1) or (i == 3 and f >= 2) or (i == 4 and f >= 3)
			table.insert(L, ok and feito(txt) or falta(txt))
		end
		return table.concat(L, "\n")
	end,
	dicas = function()
		return {
			"Olhe o terreno: onde ele é mais baixo e onde é mais alto?",
			"Nas cheias, o rio ocupa primeiro as partes baixas perto dele.",
			"Corra com a tecla J para chegar antes de a água subir.",
		}
	end,
	como = {
		["6"] = {
			titulo = "A cheia do rio",
			fazer = "O professor vai fazer o rio subir. Quando aparecer o aviso, você tem 20 segundos para ir "
				.. "até um lugar onde acha que a água não chega.",
			exemplo = "Olhe em volta e escolha: a beira do rio, o plano das plantações, a vila ou a encosta?",
			teclas = "Ande com W, A, S, D e corra com a tecla J (no celular, use o controle na tela).",
			fim = "Quando a água parar, a tela diz se você ficou na água ou no seco, e por quê.",
		},
		em = {
			titulo = "Cheia e ocupação da várzea",
			fazer = "O professor vai simular uma cheia. Depois do aviso, você tem 20 s para escolher um ponto "
				.. "fora do alcance da água.",
			exemplo = "Compare as opções: várzea, plano leste, terraço da vila ou encosta.",
			teclas = "W, A, S, D movimentam; J corre (no celular, controle na tela).",
			fim = "Com a água estabilizada, a tela informa se o ponto escolhido foi atingido e por quê.",
		},
	},
}

----------------------------------------------------------------------
-- Menu do professor: /aula
----------------------------------------------------------------------
-- Cada atividade é um cartão: ícone, aula, título, o que o aluno faz e os passos em
-- ordem. O passo aberto agora fica verde e o próximo, amarelo. Cada botão tem uma
-- dica ao passar o mouse. Os botões chamam os mesmos comandos do chat.
-- passo: {botão, rótulo, comando, parâmetro, dica}
local MENU = {
	{etapa = 1, aula = "6.1", titulo = "Natural ou cultural",
		icone = "mcl_banners:banner_item_lime", icone2 = "vale_paisagem:bandeira_verde", cor = "#4A8FD0",
		faz = "O aluno anda até os 8 marcos e finca bandeira verde ou laranja.", passos = {
		{"n1", "Abrir", "etapa", "1", "Leva todos ao mirante e entrega as bandeiras."},
		{"n2", "Pergunta: mirante", "perguntar", "", "Abre para todos: o que predomina aqui? (no mirante)"},
		{"n3", "Levar à vila", "ir", "vila", "Leva todos, com você, para a rua da vila."},
		{"n4", "Pergunta: vila", "perguntar", "", "Abre de novo a pergunta, agora valendo para a vila."},
	}},
	{etapa = A.ROTEIRO, aula = "6.1", titulo = "Os planos da paisagem", icone = "vale_paisagem:luneta", cor = "#4A8FD0",
		faz = "No mirante e na clareira, o aluno marca com a luneta algo perto, no meio e longe.", passos = {
		{"p1", "Do mirante", "parada", "1", "Parada 1. O aluno marca algo perto, no meio e longe, visto do mirante."},
		{"p2", "Da clareira", "parada", "2", "Parada 2. Os mesmos três planos, vistos da clareira, do outro lado: "
			.. "o plano depende do ponto de vista."},
		{"p3", "Conclusão", "parada", "fim", "Mostra a frase de conclusão do caderno."},
	}},
	{etapa = A.EPOCA, aula = "6.2", titulo = "Linha do tempo do vale", icone = "mcl_clock:clock", cor = "#D9A441",
		faz = "O mesmo vale em quatro épocas: o aluno acha o que apareceu em cada uma e o que não mudou.", passos = {
		{"t1", "1890", "epoca", "1", "Mata fechada e uma trilha."},
		{"t2", "1925", "epoca", "2", "Estrada de terra, ponte de madeira, capela e as primeiras casas."},
		{"t3", "1975", "epoca", "3", "Vila, lavouras, pinheiral, estrada asfaltada e o deslizamento."},
		{"t4", "Hoje", "epoca", "4", "Cidade: o aluno acha duas coisas de 1925 que continuam lá."},
		{"t5", "Pergunta", "epoca", "fim", "O que levou mais tempo: o vale ou a cidade?"},
	}},
	{etapa = A.VILA, aula = "6.3", titulo = "Onde fundar a vila?", icone = "mcl_farming:wheat_item", cor = "#E07B39",
		faz = "No vale de antes da vila, o aluno constrói a casa (no EM, também estrada e roça); depois, a chuva.", passos = {
		{"v1", "Casa", "vila_nova", "", "Leva todos ao vale de antes da vila e entrega a casa. Versão curta: Casa, Chuva e Pergunta."},
		{"v2", "Estrada", "vila_nova", "estrada", "Só EM. O aluno abre um trecho: pela beira do rio ou pela meia encosta."},
		{"v3", "Roça", "vila_nova", "roca", "Só EM. O aluno planta uma roça: no plano ou na encosta."},
		{"v4", "Chuva", "chuva_forte", "", "O rio sobe 3 m, a encosta desliza e a água fica barrenta (cerca de 25 s)."},
		{"v5", "Baixar", "parar", "", "A água baixa e clareia; o estrago fica."},
		{"v6", "Pergunta", "vila_nova", "fim", "Por que a vila de verdade foi feita no terraço? Depois, a conclusão."},
	}},
	{etapa = A.BAIRRO, aula = "6.5", titulo = "O terreno vira bairro", icone = "mcl_core:brick_block", cor = "#3FA39B",
		faz = "No terreno ao lado da vila, o aluno faz o papel de cada agente e constrói o que ele faz.", passos = {
		{"b0", "Terreno", "agente", "", "Leva todos ao terreno vazio, ao lado da vila."},
		{"b1", "Moradores", "agente", "moradores", "3 casas e a praça, um lote por toque."},
		{"b2", "Estado", "agente", "estado", "A rua inteira e a escola, com 2 toques. O preço do m² sobe."},
		{"b3", "Empresa", "agente", "empresa", "Mercado ao lado da praça; o estacionamento vai na praça ou num lote livre."},
		{"b4", "Movimento", "agente", "movimento", "Junta o apoio das 3 casas e leva a faixa à escola: o posto aparece."},
		{"b5", "Promotor", "agente", "promotor", "Só EM. Compra 2 casas e ergue prédios; as famílias vão para a encosta."},
		{"b6", "Proprietário", "agente", "especulador", "Só EM. Cerca um lote à venda, que valoriza sem obra."},
		{"b7", "Pergunta", "agente", "fim", "O que o bairro mostra? Depois, a conclusão do caderno."},
	}},
	{etapa = A.NORTE, aula = "6.6", titulo = "Ache o norte no vale", icone = "vale_paisagem:rosa_dos_ventos",
		cor = "#5BA3C9", faz = "Ao lado da vila, sem bússola nem mapa, o aluno acha o Norte pelo Sol e os outros pontos.",
		passos = {
		{"o1", "Manhã", "norte", "1", "7 h. Braço direito para o Sol: o Norte fica à frente. No acerto, a rosa aparece no chão."},
		{"o2", "Nordeste", "norte", "2", "O aluno se vira para o Nordeste (a vila) e dá meia-volta: a rosa não gira."},
		{"o3", "Tarde", "norte", "3", "17 h. Sol se pondo à esquerda: o Norte continua à frente."},
		{"o4", "Meio-dia", "norte", "4", "O aluno aposta onde vai estar o Sol; o relógio vai a 12 h e o Sol aparece ao norte."},
		{"o5", "Pergunta", "norte", "fim", "O Sol nasce à esquerda: para onde a pessoa olha? Depois, a conclusão."},
	}},
	{etapa = A.SUBIR, aula = "6.8", titulo = "Subir sobre o vale", icone = "vale_paisagem:luneta", cor = "#7A9A3A",
		faz = "O aluno acha a mesma capela da rua, de 30 m e de 120 m, e depois voa até a ponte pelo mapa.",
		passos = {
		{"s1", "Rua", "subir", "1", "Todos na rua da vila, de frente para a capela. Clique nela com a luneta."},
		{"s2", "30 m", "subir", "2", "Todos sobem a 30 m, parados no ar: vista oblíqua. Clique na capela de novo."},
		{"s3", "120 m", "subir", "3", "Todos a 120 m, olhando reto para baixo: vista vertical. Os telhados se parecem."},
		{"s4", "Mapa", "subir", "4", "Liga o minimapa e o voo. O aluno voa até a ponte guiado só pelo mapa."},
		{"s5", "Pergunta", "subir", "fim", "O que o mapa mostra que a vista do alto não mostra? Depois, a conclusão."},
	}},
	{etapa = A.CEM, aula = "6.9", titulo = "Cem metros a pé", icone = "mcl_wool:red", cor = "#B5654A",
		faz = "Da ponte à porta da capela: o aluno dá um palpite, anda contando os metros e compara com a linha reta.",
		passos = {
		{"m1", "Caminhada", "cem", "1", "Todos na ponte, voo desligado. Palpite em 4 faixas; depois o contador soma os metros."},
		{"m2", "Linha reta", "cem", "2", "Quando todos chegarem: o fio listrado a cada 10 m liga a ponte à capela (65 m)."},
		{"m3", "Pergunta", "cem", "fim", "Por que você andou mais que a régua do mapa? (EM: a conta da escala.)"},
	}},
	{etapa = A.ALAGA, aula = "E6", serie = "em", titulo = "Investigue o alagamento", icone = "mcl_buckets:bucket_water",
		icone2 = "vale_paisagem:luneta", cor = "#C76B98",
		faz = "Quatro princípios do raciocínio geográfico, um por parada.",
		extra = {"a_levar", "Levar todos", "alagamento", "levar", "Leva todos ao lugar da parada aberta, se faltar tempo."},
		passos = {
		{"a0", "Chuva", "alagamento", "", "Leva todos ao centro antigo; chove e o rio enche entre os muros."},
		{"a1", "Localização", "alagamento", "1", "Parada 1. Onde? A água entra nos prédios da beira do rio; o aluno clica num deles."},
		{"a2", "Distribuição", "alagamento", "2", "Parada 2. Como se espalha? A água cobre o plano leste; postes azuis."},
		{"a3", "Extensão", "alagamento", "3", "Parada 3. Até onde chega? Estaca na borda da água."},
		{"a4", "Conexão", "alagamento", "4", "Parada 4. Com o que se relaciona? Asfalto e encosta sem mata."},
		{"a5", "Frase final", "alagamento", "fim", "A Geografia explica, e não só descreve."},
		{"a6", "Baixar", "parar", "", "A água baixa; as estacas ficam."},
	}},
}
-- Nomenclatura em três camadas (aprovada em 19/12/2026), para servir a alunos de
-- escolas e livros diferentes: eixo (a aba), conteúdo (o termo que aparece em
-- qualquer livro) e código da habilidade da BNCC (só na tela do professor). O
-- campo aula, número do encontro do caderno, fica só para a organização interna.
local EIXOS = {"Paisagem", "Espaço geográfico", "Cartografia", "EM"}
local TEMA = {
	[1] = {1, "Elementos naturais e culturais", "EF06GE01"},
	[A.ROTEIRO] = {1, "Observação e descrição da paisagem", "EF06GE01"},
	[A.EPOCA] = {1, "Transformação da paisagem no tempo", "EF06GE01, EF06GE02"},
	[A.VILA] = {1, "Relevo, rio e ocupação humana", "EF06GE07, EF06GE04"},
	[A.BAIRRO] = {2, "Produção do espaço urbano", "EF06GE06, EF06GE07"},
	[A.NORTE] = {3, "Orientação pelos pontos cardeais", "EF04GE09, EF06GE03"},
	[A.SUBIR] = {3, "Visão oblíqua, visão vertical e mapa", "EF02GE09, EF03GE07"},
	[A.CEM] = {3, "Escala cartográfica", "EF06GE08"},
	[A.ALAGA] = {4, "Raciocínio geográfico", "EM13CHS206"},
}
for _, at in ipairs(MENU) do
	local t = TEMA[at.etapa] or {1, at.titulo, ""}
	at.aba, at.tema, at.bncc = t[1], t[2], t[3]
	at.eixo = EIXOS[at.aba]
end
A.MENU = MENU
local GERAL = {
	{"g1", "Painel", "painel", "", "Números da turma, sem nome de aluno."},
	{"g2", "Reunir todos", "reunir", "", "Leva todos até onde você está."},
	{"g3", "Encerrar", "etapa", "0", "Fecha a atividade aberta. As bandeiras fincadas ficam."},
	{"g4", "Restaurar o vale", "restaurar", "", "Tira as bandeiras, baixa a água e zera os números."},
}

-- Botão do passo aberto agora, deduzido do estado da aula
A.menu_ultimo = nil
local function passo_aberto()
	if A.etapa == 1 then
		if A.pergunta then return (A.pergunta.lugar == "vila") and "n4" or "n2" end
		if A.menu_ultimo == "n3" then return "n3" end
		return "n1"
	elseif A.etapa == A.ROTEIRO then
		return (tonumber(A.parada) and ("p" .. A.parada)) or "p3"
	elseif A.etapa == A.EPOCA then
		return (tonumber(A.epoca) and ("t" .. A.epoca)) or "t5"
	elseif A.etapa == A.VILA then
		return ({casa = "v1", estrada = "v2", roca = "v3", chuva = "v4", baixou = "v5", fim = "v6"})[A.vila.passo]
	elseif A.etapa == A.BAIRRO then
		return ({moradores = "b1", estado = "b2", empresa = "b3", movimento = "b4", promotor = "b5",
			especulador = "b6", fim = "b7"})[A.bairro.passo or ""] or "b0"
	elseif A.etapa == A.NORTE then
		local p = A.norte.passo
		return (p == "fim") and "o5" or ("o" .. tostring(p or 1))
	elseif A.etapa == A.SUBIR then
		local p = A.subir.passo
		return (p == "fim") and "s5" or ("s" .. tostring(p or 1))
	elseif A.etapa == A.CEM then
		local p = A.cem.passo
		return (p == "fim") and "m3" or ("m" .. tostring(p or 1))
	elseif A.etapa == A.ALAGA then
		local S = A.alaga
		if S.baixou then return "a6" end
		if S.parada == "fim" then return "a5" end
		return "a" .. tostring(S.parada or 0)
	elseif A.etapa == 5 then
		if A.cheia_fase >= 3 and (A.nivel_cheia or 0) == 0 then return "c3" end
		if A.cheia_fase >= 1 then return "c2" end
		return "c1"
	end
end

function A.descrever_aberta()
	if A.etapa == 1 then return "natural ou cultural" end
	if A.etapa == 5 then return "a cheia" end
	if A.etapa == A.VILA then
		return "onde fundar a vila, " .. (({casa = "casa", estrada = "estrada", roca = "roça", chuva = "chuva forte",
			baixou = "depois da chuva", fim = "pergunta"})[A.vila.passo] or "")
	end
	if A.etapa == A.BAIRRO then
		return "o terreno vira bairro, " .. (A.bairro.passo or "terreno vazio")
	end
	if A.etapa == A.NORTE then
		local p = A.norte.passo
		return "ache o norte, " .. (({"manhã", "nordeste", "tarde", "meio-dia"})[tonumber(p) or 0] or "pergunta")
	end
	if A.etapa == A.SUBIR then
		local p = A.subir.passo
		return "subir sobre o vale, " .. (({"rua", "30 m", "120 m", "mapa"})[tonumber(p) or 0] or "pergunta")
	end
	if A.etapa == A.CEM then
		local p = A.cem.passo
		return "cem metros a pé, " .. (({"caminhada", "linha reta"})[tonumber(p) or 0] or "pergunta")
	end
	if A.etapa == A.ALAGA then
		local p = A.alaga.parada
		return "alagamento, " .. ((p == 0) and "chuva" or (p == "fim") and "frase final" or ("parada " .. tostring(p)))
	end
	if A.etapa == A.ROTEIRO then
		return tonumber(A.parada) and ("os planos, parada " .. A.parada) or "os planos, conclusão"
	end
	if A.etapa == A.EPOCA then
		local ano = ({"1890", "1925", "1975", "hoje"})[tonumber(A.epoca) or 0]
		return ano and ("linha do tempo, " .. ano) or "linha do tempo, pergunta final"
	end
	return "nenhuma"
end

-- um cartão com mais de 6 passos divide os botões em duas fileiras
local function fileiras(at) return (#at.passos > 6) and 2 or 1 end
local FAZ_H = 0.8      -- duas linhas para o que o aluno faz, quebradas dentro do cartão
local function altura_cartao(at) return 1.42 + FAZ_H - 0.2 + (fileiras(at) - 1) * 0.72 end

-- Abas do /aula: os cartões se dividem em grupos de aulas, para sobrar espaço aos textos
local ABAS = {"Paisagem", "Espaço geográfico", "Cartografia", "EM"}
local function aba_de(at) return at.aba end
local aba_escolhida = {}   -- por professor, só enquanto a janela está em uso
local function aba_aberta()
	for _, at in ipairs(MENU) do
		if at.etapa == A.etapa then return aba_de(at) end
	end
	return 1
end

local function formspec_aula(nome)
	-- a janela tem altura fixa; os cartões ficam numa área com rolagem, para a
	-- letra não encolher quando a lista cresce
	local W, H = 20.4, 12.3
	local aba = (nome and aba_escolhida[nome]) or aba_aberta()
	local AREA_Y = 1.75
	local AREA_H = H - AREA_Y - 0.4
	local agora = passo_aberto()
	local L = {
		("formspec_version[6]size[%.1f,%.1f]"):format(W, H),
		"bgcolor[#00000080;true]",
		("box[0,0;%.1f,%.1f;#16212EFF]"):format(W, H),
		"style_type[label;font_size=*1.0;textcolor=#DDE6EE]",
		"style_type[button,button_exit;font_size=*1.0;textcolor=#FFFFFF;bgcolor=#2E4560]",
		"style_type[label;font_size=*1.35;font=bold;textcolor=#FFE36E]",
		"label[0.5,0.55;Atividades do vale]",
		"style_type[label;font_size=*0.95;font=normal;textcolor=#C9D4DE]",
		"label[5.2,0.55;Os passos vão da esquerda para a direita. Verde: aberto agora. Amarelo: próximo.]",
		"style_type[tabheader;font_size=*1.0;textcolor=#FFFFFF]",
	}
	local nomes = {}
	for i, t in ipairs(ABAS) do
		local aberta = (i == aba_aberta()) and A.etapa and A.etapa ~= 0
		nomes[i] = core.formspec_escape(t .. (aberta and "  (aberta)" or ""))
	end
	table.insert(L, ("tabheader[0.4,1.6;15.0,0.6;abas;%s;%d;false;true]"):format(table.concat(nomes, ","), aba))
	-- cartões das atividades
	table.insert(L, ("scroll_container[0,%.2f;15.45,%.2f;aula_rolar;vertical;0.1]"):format(AREA_Y, AREA_H))
	local y, y_agora = 0, nil
	local x0, largura = 0.4, 15.0
	for i_at, at in ipairs(MENU) do
		if aba_de(at) == aba then
			local altura = altura_cartao(at)
			if at.etapa == A.etapa then y_agora = y end
			table.insert(L, ("box[%.2f,%.2f;%.2f,%.2f;#22344A]"):format(x0, y, largura, altura))
			table.insert(L, ("box[%.2f,%.2f;0.12,%.2f;%s]"):format(x0, y, altura, at.cor))
			local icone = core.registered_items[at.icone] and at.icone or at.icone2 or "vale_paisagem:luneta"
			table.insert(L, ("item_image[%.2f,%.2f;0.9,0.9;%s]"):format(x0 + 0.42, y + 0.2, icone))
			table.insert(L, ("style_type[label;font_size=*1.15;font=bold;textcolor=%s]"):format(at.cor))
			table.insert(L, ("label[%.2f,%.2f;%s]"):format(x0 + 1.7, y + 0.24,
				core.formspec_escape(at.tema .. "  ·  " .. at.titulo)))
			-- código da BNCC, só para o professor: uma habilidade por linha, numa coluna à
			-- direita do cartão; no cartão com botão extra, numa linha embaixo do botão
			if at.bncc ~= "" then
				local by, bw, bh = y + 0.08, 2.3, 0.95
				if at.extra then by, bw, bh = y + 0.62, 3.0, 0.6 end
				table.insert(L, ("hypertext[%.2f,%.2f;%.2f,%.2f;bncc%d;%s]"):format(x0 + largura - 0.15 - bw, by, bw, bh, i_at,
					core.formspec_escape("<global halign=right size=13 color=#8FA3B5>BNCC " .. at.bncc:gsub(", ", "\n"))))
			end
			-- o que o aluno faz: quebra dentro do cartão (não passa por baixo dos botões da direita)
			local faz_w = largura - 1.7 - 0.3 - (at.extra and 3.2 or (at.bncc ~= "") and 2.5 or 0)
			table.insert(L, ("hypertext[%.2f,%.2f;%.2f,%.2f;faz%d;%s]"):format(x0 + 1.62, y + 0.45, faz_w, FAZ_H, i_at,
				core.formspec_escape("<global size=15 halign=justify color=#C9D4DE>" .. at.faz)))
			-- passos com setas
			-- os botões ocupam a largura do cartão
			if at.extra then
				local e = at.extra
				table.insert(L, ("style[%s;bgcolor=#5A4A7A;textcolor=#FFFFFF]"):format(e[1]))
				table.insert(L, ("button_exit[%.2f,%.2f;2.9,0.55;%s;%s]"):format(x0 + largura - 3.2, y + 0.08, e[1],
					core.formspec_escape(e[2])))
				table.insert(L, ("tooltip[%s;%s]"):format(e[1], core.formspec_escape(e[5])))
			end
			local seta = 0.42
			local por_fileira = math.ceil(#at.passos / fileiras(at))
			local bx = x0 + 1.7
			local by0 = y + 0.45 + FAZ_H + 0.05
			local bw = (largura - 1.7 - 0.3 - (por_fileira - 1) * seta) / por_fileira
			local proximo
			for k, b in ipairs(at.passos) do
				if b[1] == agora then proximo = at.passos[k + 1] and at.passos[k + 1][1] end
			end
			for k, b in ipairs(at.passos) do
				local cor = (b[1] == agora) and "#2E8B57" or "#2E4560"
				local texto = (b[1] == proximo) and "#FFE36E" or "#FFFFFF"
				table.insert(L, ("style[%s;bgcolor=%s;textcolor=%s]"):format(b[1], cor, texto))
				table.insert(L, ("button_exit[%.2f,%.2f;%.2f,0.6;%s;%s]"):format(bx, by0, bw, b[1],
					core.formspec_escape(k .. "  " .. b[2])))
				table.insert(L, ("tooltip[%s;%s]"):format(b[1], core.formspec_escape(b[5])))
				bx = bx + bw
				if k < #at.passos and k % por_fileira == 0 then
					bx, by0 = x0 + 1.7, by0 + 0.72
				elseif k < #at.passos then
					table.insert(L, "style_type[label;font_size=*1.2;font=bold;textcolor=#8FA3B5]")
					table.insert(L, ("label[%.2f,%.2f;>]"):format(bx + 0.11, by0 + 0.3))
					bx = bx + seta
				end
			end
			y = y + altura + 0.12
		end
	end
	table.insert(L, "scroll_container_end[]")
	-- rolagem só quando os cartões não cabem; começa no cartão aberto
	local sobra = y - 0.12 - AREA_H
	if sobra > 0 then
		local maximo = math.ceil(sobra * 10)
		local inicio = y_agora and math.min(maximo, math.floor(math.max(0, y_agora - 0.2) * 10)) or 0
		table.insert(L, ("scrollbaroptions[min=0;max=%d;smallstep=4;largestep=20]"):format(maximo))
		table.insert(L, ("scrollbar[15.45,%.2f;0.28,%.2f;vertical;aula_rolar;%d]"):format(AREA_Y, AREA_H, inicio))
	end
	-- coluna da turma
	local cx, cw = x0 + largura + 0.35, W - (x0 + largura + 0.35) - 0.4
	table.insert(L, ("box[%.2f,1.05;%.2f,%.2f;#22344A]"):format(cx, cw, H - 1.45))
	table.insert(L, "style_type[label;font_size=*1.15;font=bold;textcolor=#FFE36E]")
	table.insert(L, ("label[%.2f,1.45;Aula]"):format(cx + 0.3))
	local by = 1.9
	local function botao(id, rotulo, cor, sai, dica)
		table.insert(L, ("style[%s;bgcolor=%s]"):format(id, cor))
		table.insert(L, ("%s[%.2f,%.2f;%.2f,0.85;%s;%s]"):format(sai and "button_exit" or "button", cx + 0.3, by,
			cw - 0.6, id, core.formspec_escape(rotulo)))
		table.insert(L, ("tooltip[%s;%s]"):format(id, core.formspec_escape(dica)))
		by = by + 1.0
	end
	botao("g1", GERAL[1][2], "#2E4560", true, GERAL[1][5])
	botao("g2", GERAL[2][2], "#2E4560", true, GERAL[2][5])
	botao("voo", A.voo and "Voo: liberado" or "Voo: proibido", A.voo and "#2E8B57" or "#8B2E2E", false,
		"Clique para " .. (A.voo and "proibir" or "liberar") .. " o voo dos alunos (tecla K).")
	botao("serie", (A.serie == "em") and "Textos: EM" or "Textos: 6º ano", "#5A4A7A", false,
		"Clique para trocar os textos entre 6º ano e Ensino Médio.")
	by = by + 0.4
	botao("g3", GERAL[3][2], "#8B2E2E", true, GERAL[3][5])
	botao("g4", GERAL[4][2], "#8B2E2E", true, GERAL[4][5])
	table.insert(L, "style_type[label;font_size=*0.95;font=normal;textcolor=#C9D4DE]")
	table.insert(L, ("label[%.2f,%.2f;Aberta agora:]"):format(cx + 0.3, by + 0.3))
	table.insert(L, "style_type[label;font_size=*1.0;font=bold;textcolor=#FFFFFF]")
	table.insert(L, ("label[%.2f,%.2f;%s]"):format(cx + 0.3, by + 0.75, core.formspec_escape(A.descrever_aberta())))
	return table.concat(L)
end

local function rodar(nome, comando, param)
	local def = core.registered_chatcommands[comando]
	if not def then return end
	local ok, msg = def.func(nome, param)
	if msg then core.chat_send_player(nome, (ok and "" or "Não deu: ") .. msg) end
	log(("menu /aula: /%s %s"):format(comando, param))
end

core.register_on_player_receive_fields(function(player, formname, fields)
	if formname ~= "vale_paisagem:aula" then return end
	local nome = player:get_player_name()
	if not e_professor(nome) then return true end
	if fields.voo then
		rodar(nome, "voo", A.voo and "nao" or "sim")
		core.show_formspec(nome, "vale_paisagem:aula", formspec_aula(nome))
		return true
	end
	if fields.serie then
		rodar(nome, "serie", (A.serie == "em") and "6" or "em")
		core.show_formspec(nome, "vale_paisagem:aula", formspec_aula(nome))
		return true
	end
	for _, at in ipairs(MENU) do
		if at.extra and fields[at.extra[1]] then
			rodar(nome, at.extra[3], at.extra[4])
			return true
		end
		for _, b in ipairs(at.passos) do
			if fields[b[1]] then
				A.menu_ultimo = b[1]
				rodar(nome, b[3], b[4])
				return true
			end
		end
	end
	for _, b in ipairs(GERAL) do
		if fields[b[1]] then rodar(nome, b[3], b[4]) return true end
	end
	-- troca de aba (vem por último: os outros botões também mandam a aba atual)
	local nova = tonumber(fields.abas or "")
	if nova and ABAS[nova] and not fields.quit then
		aba_escolhida[nome] = nova
		core.show_formspec(nome, "vale_paisagem:aula", formspec_aula(nome))
	end
	return true
end)

core.register_chatcommand("aula", {
	description = "Menu do professor com todas as atividades do vale",
	privs = {professor = true},
	func = function(nome)
		aba_escolhida[nome] = nil   -- abre na aba da atividade aberta
		core.show_formspec(nome, "vale_paisagem:aula", formspec_aula(nome))
		return true
	end,
})

core.register_chatcommand("ajuda", {
	description = "Mostra de novo a janela Como jogar da atividade aberta",
	func = function(nome)
		local p = core.get_player_by_name(nome)
		if p and A.como_mostrar(p) then return true end
		return false, "Nenhuma atividade aberta agora."
	end,
})

-- Testes para o script de captura
core.register_chatcommand("teste_aula_aba", {
	params = "<1|2|3|4>",
	description = "Teste: abre o /aula numa aba",
	privs = {professor = true},
	func = function(nome, param)
		local n = tonumber(param)
		if not (n and ABAS[n]) then return false, "Use 1, 2, 3 ou 4." end
		aba_escolhida[nome] = n
		core.show_formspec(nome, "vale_paisagem:aula", formspec_aula(nome))
		return true, ABAS[n]
	end,
})
core.register_chatcommand("teste_dicas", {
	description = "Teste: abre ou fecha as dicas da atividade aberta",
	privs = {professor = true},
	func = function(nome)
		A.dicas_trocar(core.get_player_by_name(nome))
		return true, dicas_abertas[nome] and "Dicas abertas." or "Dicas fechadas."
	end,
})
core.register_chatcommand("teste_como", {
	params = "<sim|nao>",
	description = "Teste: liga ou desliga a janela Como jogar ao abrir uma atividade",
	privs = {professor = true},
	func = function(_, param)
		A.sem_como = (param == "nao") or nil
		-- na captura o jogo roda como servidor e o jogador é professor: "sim" mostra a janela a ele
		A.como_professor = (param == "sim") or nil
		return true, A.sem_como and "Janela Como jogar desligada." or "Janela Como jogar ligada."
	end,
})
core.register_chatcommand("teste_fechar", {
	description = "Teste: fecha as janelas abertas do jogador",
	privs = {professor = true},
	func = function(nome)
		for _, f in ipairs({"vale_paisagem:como", "vale_paisagem:aula", "vale_paisagem:pergunta", "vale_paisagem:minhas",
				"vale_paisagem:tempo", "vale_paisagem:painel", "vale_paisagem:alaga_perg"}) do
			core.close_formspec(nome, f)
		end
		return true, "Janelas fechadas."
	end,
})

-- Teste: a que distância a luneta reconhece cada elemento, do mirante ou da ponte
core.register_chatcommand("teste_planos", {
	params = "[clareira]",
	description = "Teste: menor distância de cada elemento que a luneta reconhece, do mirante (ou da clareira)",
	privs = {professor = true},
	func = function(_, param)
		local AR = V.AREA
		local olho
		if param == "clareira" then
			olho = {x = -86, y = 27.6, z = -12}
		else
			olho = {x = V.MIRANTE.x, y = (V.MIRANTE.y or 0) + 1.6, z = V.MIRANTE.z}
		end
		local vm = core.get_voxel_manip()
		local p1, p2 = vm:read_from_map({x = AR.x1, y = -10, z = AR.z1}, {x = AR.x2, y = 90, z = AR.z2})
		local area = VoxelArea(p1, p2)
		local dados = vm:get_data()
		local ar = core.get_content_id("air")
		local perto = {}
		for z = AR.z1, AR.z2 do
			for x = AR.x1, AR.x2 do
				for y = 90, -10, -1 do
					local c = dados[area:index(x, y, z)]
					if c ~= ar then
						local pos = {x = x, y = y, z = z}
						local chave = A.classificar(pos, core.get_name_from_content_id(c))
						if chave and chave ~= "bandeira" then
							local d = math.floor(vector.distance(olho, pos) + 0.5)
							if not perto[chave] or d < perto[chave] then perto[chave] = d end
						end
						break
					end
				end
			end
		end
		local L = {}
		for chave, d in pairs(perto) do table.insert(L, {chave, d}) end
		table.sort(L, function(a, b) return a[2] < b[2] end)
		local saida = {}
		for _, v in ipairs(L) do table.insert(saida, ("%s %d m"):format(v[1], v[2])) end
		local txt = (param == "clareira" and "da clareira: " or "do mirante: ") .. table.concat(saida, "; ")
		log("teste_planos " .. txt)
		return true, txt
	end,
})
