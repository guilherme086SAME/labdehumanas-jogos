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
-- Natural ou cultural (trecho 1): as 11 torres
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
		table.insert(L, 1, ("Torres: %d de %d"):format(n, #V.MARCOS))
		return table.concat(L, "\n")
	end,
	dicas = function()
		return {
			"Os nomes amarelos na tela mostram onde ficam as torres. Ande ou voe (tecla K) até uma delas.",
			"Perto da torre, olhe em volta: isso nasceu sozinho ou alguém fez?",
			"Verde: a natureza fez, como o rio e a mata. Laranja: as pessoas fizeram, como a casa e a estrada.",
			"Cuidado: nem tudo que é verde é natural. Pense em quem plantou.",
		}
	end,
	como = {
		["6"] = {
			titulo = "Natural ou cultural?",
			fazer = "Visite as 11 torres do vale. Em cada uma, finque uma bandeira: "
				.. "verde se a natureza fez, laranja se as pessoas fizeram.",
			exemplo = "Na torre RIO, a água corre sozinha pelo fundo do vale: bandeira verde.",
			teclas = "Ande com W, A, S, D e olhe com o mouse. Voe com a tecla K e corra com a J. "
				.. "Tecla 1 escolhe a bandeira verde; tecla 2, a laranja. Perto da torre, clique "
				.. "(no celular, toque na tela).",
			fim = "A lista à direita mostra as torres que faltam. Quando todas estiverem marcadas, você terminou.",
		},
		em = {
			titulo = "Elementos naturais e culturais",
			fazer = "Percorra os 11 marcos do vale e classifique o elemento de cada um: "
				.. "verde para natural, laranja para cultural (humanizado).",
			exemplo = "Marco RIO: curso d'água formado pela natureza, elemento natural (verde).",
			teclas = "W, A, S, D movimentam; o mouse orienta a vista. K voa, J corre. "
				.. "Tecla 1: bandeira verde; tecla 2: laranja. Junto ao marco, clique (no celular, toque).",
			fim = "A lista à direita indica os marcos restantes. A atividade termina com os 11 marcados.",
		},
	},
}

----------------------------------------------------------------------
-- Os planos, do mirante (roteiro P-6.1-L1)
----------------------------------------------------------------------
-- {nome, chaves de A.classificar, dica}. Medido do mirante com /teste_planos
-- (19/12/2026): pasto a 6 m, cerca e estrada a 9 m, lavoura a partir de 39 m;
-- rio a 100 m, capela a 150 m, casas a 142 m; clareira a 186 m, pinheiral a 188 m.
local PLANOS = {
	{
		pede = "Primeiro plano: o que está bem perto de você, a poucos passos do mirante.",
		{"Pasto", {"pasto"}, "Logo abaixo do mirante, os animais comem capim num campo."},
		{"Cerca", {"cerca"}, "O que separa o pasto do resto do campo?"},
		{"Estrada", {"estrada"}, "Um caminho de terra sai do mirante e desce o vale."},
		{"Lavoura", {"lavoura", "canal", "feno"}, "Descendo a encosta, começam os canteiros plantados."},
		{"Mata", {"mata", "encosta", "rocha"}, "Bem ao lado do mirante há árvores que nasceram sozinhas."},
	},
	{
		pede = "Segundo plano: nem perto nem longe, lá embaixo, no fundo do vale.",
		{"Rio", {"rio", "margem", "areia"}, "A água corre pelo fundo do vale."},
		{"Mata ciliar", {"mata_ciliar"}, "Na beira do rio há uma faixa de árvores."},
		{"Ponte", {"ponte"}, "A estrada precisa atravessar o rio."},
		{"Capela", {"capela"}, "Do outro lado do rio, no fim da rua da vila, está a maior construção."},
		{"Vila", {"casa", "biblioteca", "rua", "vila_chao", "horta", "poste"}, "Do outro lado do rio há casas e uma rua."},
	},
	{
		pede = "Plano de fundo: o mais longe, na encosta do outro lado do rio. "
			.. "Aproxime a vista com o botão direito.",
		{"Pinheiral", {"pinheiral"}, "À direita da vila, na encosta, as árvores estão em fileiras, todas iguais."},
		{"Clareira", {"clareira"}, "À esquerda da vila, na encosta, há um pedaço sem árvores, com tocos."},
		{"Encosta com mata", {"encosta", "mata", "rocha", "mata_ciliar"}, "O morro do outro lado do vale, coberto de mata."},
	},
}
A.PLANOS_LISTA = PLANOS
local NOME_PARADA = {"Primeiro plano", "Segundo plano", "Plano de fundo"}
local achou_plano = {} -- [nome] = {[parada] = {[item] = true}}

function A.guia_zerar_planos() achou_plano = {} end

-- O aluno clicou, no plano pedido, num elemento de chave dada: marca o item e
-- devolve a frase sobre a lista
function A.marcar_plano(player, parada, chave)
	local itens = PLANOS[parada]
	if not itens then return nil end
	local nome = player:get_player_name()
	achou_plano[nome] = achou_plano[nome] or {}
	local feito_p = achou_plano[nome][parada] or {}
	achou_plano[nome][parada] = feito_p
	local i
	for k, it in ipairs(itens) do
		for _, c in ipairs(it[2]) do
			if c == chave and not i then i = k end
		end
	end
	local novo = i and not feito_p[i]
	if novo then feito_p[i] = true end
	A.guia_atualizar(player)
	local n, total = quantos(feito_p), #itens
	if n >= total then
		return novo and "Você achou tudo deste plano." or "Você já tinha achado isso. Este plano está completo."
	end
	return (i and not novo and "Você já tinha achado isso. " or "") .. ("Na lista: %d de %d."):format(n, total)
end

A.guias[A.ROTEIRO] = {
	lista = function(player)
		local n = tonumber(A.parada)
		if not n then return nil end
		local f = (achou_plano[player:get_player_name()] or {})[n] or {}
		local L = {("%s: %d de %d"):format(NOME_PARADA[n], quantos(f), #PLANOS[n])}
		for i, it in ipairs(PLANOS[n]) do
			table.insert(L, f[i] and feito(it[1]) or falta("?"))
		end
		return table.concat(L, "\n")
	end,
	dicas = function(player)
		local n = tonumber(A.parada)
		if not n then return nil end
		local f = (achou_plano[player:get_player_name()] or {})[n] or {}
		local L, k = {PLANOS[n].pede}, 0
		for i, it in ipairs(PLANOS[n]) do
			if not f[i] and k < 3 then
				table.insert(L, it[3])
				k = k + 1
			end
		end
		if k == 0 then table.insert(L, "Você achou tudo deste plano.") end
		return L
	end,
	como = {
		["6"] = {
			titulo = "Os planos da paisagem",
			fazer = "Fique no mirante. Em cada parada, ache com a luneta o que está a uma distância: "
				.. "na parada 1, perto; na 2, a meia distância; na 3, longe.",
			exemplo = "Na parada 1, clique na cerca do pasto, a poucos passos: ela está no primeiro plano.",
			teclas = "A luneta fica na tecla 1. Ponha a cruz do meio da tela em cima de uma coisa e clique com o "
				.. "botão esquerdo (no celular, toque). O botão direito aproxima a vista.",
			fim = "A lista à direita mostra quantas coisas há no plano da parada. Ache todas antes de o "
				.. "professor passar para a próxima.",
		},
		em = {
			titulo = "Planos da paisagem",
			fazer = "Do mirante, identifique com a luneta elementos de cada plano: primeiro plano (parada 1), "
				.. "segundo plano (parada 2) e plano de fundo (parada 3).",
			exemplo = "Parada 1: a cerca do pasto, a 9 m do observador, está no primeiro plano.",
			teclas = "Luneta na tecla 1. Centralize a mira no elemento e clique com o botão esquerdo "
				.. "(no celular, toque). O botão direito aproxima a vista.",
			fim = "A lista à direita mostra quantos elementos há no plano da parada.",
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
		faz = "O aluno anda até as 11 torres e finca bandeira verde ou laranja.", passos = {
		{"n1", "Abrir", "etapa", "1", "Leva todos ao mirante e entrega as bandeiras."},
		{"n2", "Pergunta: mirante", "perguntar", "", "Abre para todos: o que predomina aqui? (no mirante)"},
		{"n3", "Levar à vila", "ir", "vila", "Leva todos, com você, para a rua da vila."},
		{"n4", "Pergunta: vila", "perguntar", "", "Abre de novo a pergunta, agora valendo para a vila."},
	}},
	{etapa = A.ROTEIRO, aula = "6.1", titulo = "Os planos, do mirante", icone = "vale_paisagem:luneta", cor = "#4A8FD0",
		faz = "No mirante, o aluno acha com a luneta o que está perto, a meia distância e longe.", passos = {
		{"p1", "Parada 1", "parada", "1", "Primeiro plano: o que está perto do mirante."},
		{"p2", "Parada 2", "parada", "2", "Segundo plano: o fundo do vale (rio, ponte, vila)."},
		{"p3", "Parada 3", "parada", "3", "Plano de fundo: a encosta do outro lado."},
		{"p4", "Conclusão", "parada", "fim", "Mostra a frase de conclusão do caderno."},
	}},
	{etapa = A.EPOCA, aula = "6.2", titulo = "Linha do tempo do vale", icone = "mcl_clock:clock", cor = "#D9A441",
		faz = "O mesmo vale em quatro épocas: o aluno acha com a luneta o que apareceu em cada uma.", passos = {
		{"t1", "1890", "epoca", "1", "Mata fechada e uma trilha."},
		{"t2", "1925", "epoca", "2", "Estrada de terra, ponte de madeira, capela e as primeiras casas."},
		{"t3", "1975", "epoca", "3", "Vila, lavouras, pinheiral, estrada asfaltada e o deslizamento."},
		{"t4", "Hoje", "epoca", "4", "Cidade: o aluno acha duas coisas de 1925 que continuam lá."},
		{"t5", "Pergunta final", "epoca", "fim", "O que levou mais tempo: o vale ou a cidade?"},
	}},
	{etapa = A.VILA, aula = "6.3", titulo = "Onde fundar a vila?", icone = "mcl_farming:wheat_item", cor = "#E07B39",
		faz = "No vale de antes da vila, cada aluno constrói casa, estrada e roça; depois vem a chuva forte.", passos = {
		{"v1", "Casa", "vila_nova", "", "Leva todos ao vale de antes da vila e entrega a casa. Versão curta: Casa, Chuva e Pergunta."},
		{"v2", "Estrada", "vila_nova", "estrada", "Cada aluno abre um trecho: pela beira do rio ou pela meia encosta."},
		{"v3", "Roça", "vila_nova", "roca", "Cada aluno planta uma roça: no plano ou na encosta."},
		{"v4", "Chuva", "chuva_forte", "", "O rio sobe 3 m, a encosta desliza e a água fica barrenta (cerca de 25 s)."},
		{"v5", "Baixar", "parar", "", "A água baixa e clareia; o estrago fica."},
		{"v6", "Pergunta", "vila_nova", "fim", "Por que a vila de verdade foi feita no terraço? Depois, a conclusão."},
	}},
	{etapa = 5, aula = "6.3", titulo = "A cheia do rio", icone = "mcl_buckets:bucket_river_water", cor = "#E07B39",
		faz = "Na ponte, o aluno corre para onde acha que a água não chega. Desligue o voo antes.", passos = {
		{"c1", "Abrir", "etapa", "5", "Leva todos à ponte."},
		{"c2", "Cheia", "cheia", "grande", "Aviso de 20 s; depois o rio sobe 4 m."},
		{"c3", "Baixar a água", "baixar", "", "A água volta ao nível normal."},
	}},
	{etapa = A.ALAGA, aula = "E6", serie = "em", titulo = "Investigue o alagamento", icone = "mcl_buckets:bucket_water",
		icone2 = "vale_paisagem:luneta", cor = "#C76B98",
		faz = "Só EM. A cidade alaga; em sete paradas o aluno responde agindo no lugar.",
		extra = {"a_levar", "Levar todos", "alagamento", "levar", "Leva todos ao lugar da parada aberta, se faltar tempo."},
		passos = {
		{"a0", "Chuva", "alagamento", "", "Leva todos ao centro antigo; chove e o rio enche entre os muros."},
		{"a1", "Parada 1", "alagamento", "1", "Onde a água entrou primeiro? A água entra nos prédios da várzea."},
		{"a2", "Parada 2", "alagamento", "2", "Juntos ou espalhados? A água cobre as ruas do plano leste; postes azuis."},
		{"a3", "Parada 3", "alagamento", "3", "Até onde a água chegou? Estaca na borda da água."},
		{"a4", "Parada 4", "alagamento", "4", "De onde vem tanta água? Asfalto e encosta sem mata."},
		{"a5", "Parada 5", "alagamento", "5", "Onde mais isso aconteceu? Marca na parede e a foto de Porto Alegre, 2024."},
		{"a6", "Parada 6", "alagamento", "6", "Por que o centro antigo ficou seco? Resposta com medidas do mapa."},
		{"a7", "Parada 7", "alagamento", "7", "Como a cidade está organizada? Do mirante: centro, bairros, rio."},
		{"a8", "Frase final", "alagamento", "fim", "A Geografia explica, e não só descreve."},
		{"a9", "Baixar", "parar", "", "A água baixa; a marca e as estacas ficam."},
	}},
}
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
		return (tonumber(A.parada) and ("p" .. A.parada)) or "p4"
	elseif A.etapa == A.EPOCA then
		return (tonumber(A.epoca) and ("t" .. A.epoca)) or "t5"
	elseif A.etapa == A.VILA then
		return ({casa = "v1", estrada = "v2", roca = "v3", chuva = "v4", baixou = "v5", fim = "v6"})[A.vila.passo]
	elseif A.etapa == A.ALAGA then
		local S = A.alaga
		if S.baixou then return "a9" end
		if S.parada == "fim" then return "a8" end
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
local function altura_cartao(at) return 1.66 + (fileiras(at) - 1) * 0.8 end

local function formspec_aula()
	local W, H = 20.4, 1.05 + 0.25
	for _, at in ipairs(MENU) do H = H + altura_cartao(at) + 0.12 end
	H = math.max(12.3, H)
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
	}
	-- cartões das atividades
	local y = 1.05
	local x0, largura = 0.4, 15.0
	for _, at in ipairs(MENU) do
		local altura = altura_cartao(at)
		table.insert(L, ("box[%.2f,%.2f;%.2f,%.2f;#22344A]"):format(x0, y, largura, altura))
		table.insert(L, ("box[%.2f,%.2f;0.12,%.2f;%s]"):format(x0, y, altura, at.cor))
		local icone = core.registered_items[at.icone] and at.icone or at.icone2 or "vale_paisagem:luneta"
		table.insert(L, ("item_image[%.2f,%.2f;0.9,0.9;%s]"):format(x0 + 0.42, y + 0.2, icone))
		table.insert(L, ("style_type[label;font_size=*1.15;font=bold;textcolor=%s]"):format(at.cor))
		table.insert(L, ("label[%.2f,%.2f;%s]"):format(x0 + 1.7, y + 0.27,
			core.formspec_escape(at.aula .. "  ·  " .. at.titulo)))
		table.insert(L, "style_type[label;font_size=*0.95;font=normal;textcolor=#C9D4DE]")
		table.insert(L, ("label[%.2f,%.2f;%s]"):format(x0 + 1.7, y + 0.62, core.formspec_escape(at.faz)))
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
		local by0 = y + 0.86
		local bw = (largura - 1.7 - 0.3 - (por_fileira - 1) * seta) / por_fileira
		local proximo
		for k, b in ipairs(at.passos) do
			if b[1] == agora then proximo = at.passos[k + 1] and at.passos[k + 1][1] end
		end
		for k, b in ipairs(at.passos) do
			local cor = (b[1] == agora) and "#2E8B57" or "#2E4560"
			local texto = (b[1] == proximo) and "#FFE36E" or "#FFFFFF"
			table.insert(L, ("style[%s;bgcolor=%s;textcolor=%s]"):format(b[1], cor, texto))
			table.insert(L, ("button_exit[%.2f,%.2f;%.2f,0.7;%s;%s]"):format(bx, by0, bw, b[1],
				core.formspec_escape(k .. "  " .. b[2])))
			table.insert(L, ("tooltip[%s;%s]"):format(b[1], core.formspec_escape(b[5])))
			bx = bx + bw
			if k < #at.passos and k % por_fileira == 0 then
				bx, by0 = x0 + 1.7, by0 + 0.8
			elseif k < #at.passos then
				table.insert(L, "style_type[label;font_size=*1.2;font=bold;textcolor=#8FA3B5]")
				table.insert(L, ("label[%.2f,%.2f;>]"):format(bx + 0.11, by0 + 0.35))
				bx = bx + seta
			end
		end
		y = y + altura + 0.12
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
		core.show_formspec(nome, "vale_paisagem:aula", formspec_aula())
		return true
	end
	if fields.serie then
		rodar(nome, "serie", (A.serie == "em") and "6" or "em")
		core.show_formspec(nome, "vale_paisagem:aula", formspec_aula())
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
	return true
end)

core.register_chatcommand("aula", {
	description = "Menu do professor com todas as atividades do vale",
	privs = {professor = true},
	func = function(nome)
		core.show_formspec(nome, "vale_paisagem:aula", formspec_aula())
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

-- Teste: do olho no mirante, o que a luneta reconhece em cada plano do vale da aula
core.register_chatcommand("teste_planos", {
	description = "Teste: conta, por plano, os elementos que a luneta reconhece vistos do mirante",
	privs = {professor = true},
	func = function()
		local AR = V.AREA
		local M = V.MIRANTE
		local olho = {x = M.x, y = (M.y or 0) + 1.6, z = M.z}
		local vm = core.get_voxel_manip()
		local p1, p2 = vm:read_from_map({x = AR.x1, y = -10, z = AR.z1}, {x = AR.x2, y = 90, z = AR.z2})
		local area = VoxelArea(p1, p2)
		local dados = vm:get_data()
		local ar = core.get_content_id("air")
		local conta = {{}, {}, {}}
		local exemplo = {{}, {}, {}}
		for z = AR.z1, AR.z2 do
			for x = AR.x1, AR.x2 do
				for y = 90, -10, -1 do
					local c = dados[area:index(x, y, z)]
					if c ~= ar then
						local pos = {x = x, y = y, z = z}
						local chave = A.classificar(pos, core.get_name_from_content_id(c))
						if chave and chave ~= "bandeira" then
							local d = floor(vector.distance(olho, pos) + 0.5)
							for _, k in ipairs((A.planos_de(d))) do
								conta[k][chave] = (conta[k][chave] or 0) + 1
								if not exemplo[k][chave] or d < exemplo[k][chave][2] then
									exemplo[k][chave] = {core.pos_to_string(pos), d}
								end
							end
						end
						break
					end
				end
			end
		end
		local saida = {}
		for k = 1, 3 do
			local L = {}
			for chave, n in pairs(conta[k]) do
				table.insert(L, ("%s %d (%s %d m)"):format(chave, n, exemplo[k][chave][1], exemplo[k][chave][2]))
			end
			table.sort(L)
			table.insert(saida, "plano " .. k .. ": " .. table.concat(L, "; "))
		end
		for _, l in ipairs(saida) do log("teste_planos " .. l) end
		return true, table.concat(saida, "\n")
	end,
})
