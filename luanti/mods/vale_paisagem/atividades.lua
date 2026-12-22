-- Atividades da aula ao vivo: comandos do professor, trecho 1 (bandeiras e "o que
-- predomina", com três respostas), trecho 5 (cheia) e o roteiro do mirante em três
-- paradas (P-6.1-L1: primeiro plano, segundo plano e plano de fundo). Página de design:
-- notas/design/luanti-vale-atividades.md. A linha do tempo (P-6.2-L2, /epoca) fica em
-- linha_do_tempo.lua e usa o HUD, a luneta e o painel daqui.
--
-- Nada aqui guarda nome de aluno (decisão do professor, 18/12/2026): o painel só
-- tem números da turma. A marca "já respondeu" de uma pergunta fica na memória
-- enquanto a pergunta está aberta e some quando outra abre.

local V = vale_paisagem
local floor, abs = math.floor, math.abs

local A = {}
V.ativ = A
A.etapa = 0
A.serie = "6"

local function log(msg)
	core.log("action", "[vale_paisagem] " .. msg)
end

core.register_privilege("professor", {
	description = "Conduz as atividades do vale (etapas, cheia, painel)",
	give_to_singleplayer = true,
	give_to_admin = true,
})

local function e_professor(nome)
	return core.check_player_privs(nome, {professor = true})
end

-- Alunos não constroem nem quebram blocos: só usam as ferramentas da etapa.
local is_protected_antes = core.is_protected
function core.is_protected(pos, nome)
	if nome and nome ~= "" and not e_professor(nome) then
		return true
	end
	return is_protected_antes(pos, nome)
end

----------------------------------------------------------------------
-- Textos (6º ano e EM). Linhas curtas: o texto do HUD não quebra sozinho.
----------------------------------------------------------------------
local T = {
	["6"] = {
		e1 = "Ande até cada marco do vale e finque uma bandeira.\nVerde: a natureza fez. Laranja: as pessoas fizeram.",
		chegou = "Marco %s. Olhe em volta: a natureza fez ou as pessoas fizeram?\nEscolha a cor (tecla 1 ou 2) e clique.",
		ja_fincou = "Você já fincou sua bandeira no marco %s.\nOs nomes amarelos na tela mostram os marcos que faltam.",
		longe = "Aqui não tem marco. Ande até uma das bases de pedra com placa\n(os nomes amarelos na tela mostram onde ficam).",
		todos = "Você passou por todos os marcos!",
		e1_vila = "Olhe em volta.\nO que predomina aqui?",
		e5 = "Fique na ponte.\nO rio vai subir: preste atenção ao aviso.",
		aviso = "O rio vai subir em %d s.\nVá para onde a água não chega!",
		subindo = "O rio está subindo!",
		parou = "A água parou de subir.\nQuem ficou no seco?",
		baixou = "O rio não mudou de lugar. A cheia ocupa a várzea,\ne quem constrói ali sofre com ela.",
		molhado = "A água chegou até você. Aqui é a várzea:\no rio ocupa essa área nas cheias.",
		molhado_plano = "A água chegou até você. Este plano é baixo:\nnas cheias grandes, o rio chega aqui.",
		seco = "Você ficou no seco: a água da cheia\nnão chegou até este ponto.",
		seco_encosta = "Você ficou no seco porque está no alto do terreno.\nA água da cheia não sobe a encosta.",
		seco_vila = "Você ficou no seco. A vila foi feita no alto,\nlonge da água das cheias.",
		certo = "Certo. ",
		vago = "Esse ponto não é claro. Mire num rio, numa mata,\nnuma casa, numa lavoura...",
		sem_bandeira = "Suas bandeiras desta cor acabaram.",
		pergunta = "Daqui, o que predomina na paisagem?",
		op_n = "Predominam elementos naturais",
		op_c = "Predominam elementos culturais (humanos)",
		op_m = "Natureza e trabalho humano misturados quase por igual",
		toque = "Toque numa das três respostas.",
		-- mirante: a certa é a mistura (conclusão do caderno, 6.1)
		voto_mirante_m = "Certo. Daqui se vê mata, rio e encosta, mas também lavoura,\npinheiral, estrada e vila. Natureza e trabalho humano se misturam.",
		voto_mirante_n = "Olhe de novo: a lavoura, o pinheiral, a estrada e a vila\nforam feitos pelas pessoas. Natureza e trabalho humano se misturam.",
		voto_mirante_c = "Olhe de novo: a mata, o rio e as encostas ocupam muito da vista.\nNatureza e trabalho humano se misturam.",
		voto_vila_c = "Certo. Aqui predominam casas, rua, cercas e horta:\npaisagem cultural ou humanizada.",
		voto_vila_n = "Olhe em volta: casas, rua, cercas e horta foram feitas\npelas pessoas. Predominam elementos culturais.",
		voto_vila_m = "Daqui quase não se vê a mata nem o rio. Quase tudo em volta\nfoi feito pelas pessoas: predominam elementos culturais.",
		fecho_vila = "As duas são paisagens. Mudou o que predomina,\nporque mudou o lugar de onde você olha.",
		-- roteiro do mirante (P-6.1-L1)
		p1 = "Parada 1 de 2 · Do mirante\nCom a luneta, clique em algo perto, depois no meio, depois longe.",
		p2 = "Parada 2 de 2 · Do outro lado do vale\nDe novo: perto, no meio e longe. Onde ficou o mirante?",
		-- conclusão do P-6.1-L1, nas palavras do caderno
		pfim = "Do mirante, a paisagem se divide em primeiro plano,\n"
			.. "segundo plano e plano de fundo; de perto, descubro que\n"
			.. "quase tudo nela mistura natureza e trabalho humano.",
		plano_ok = "%s: %d m de você. Fica %s.\n%s",
		plano_igual = "%s: %d m de você, quase tão perto quanto %s (%d m).\nOs dois ficam no mesmo plano. Procure algo mais longe.",
		plano_troca = "%s: %d m de você, mais perto que %s (%d m).\nAgora ele fica %s. Procure algo mais longe.",
		plano_feito = "Quanto mais longe de você, mais ao fundo: %s perto, %s no meio, %s longe.",
		plano_depois = "%s: %d m de você. Esta parada já está completa.",
		ponte_volta = "%s: do mirante, estava a %d m de você; daqui, está a %d m.\n"
			.. "E o mirante, de onde você olhou antes, agora está a %d m.\n"
			.. "O que está no fundo para uma pessoa pode estar no primeiro plano para outra.",
		luneta_on = "Luneta: agora você vê de perto.\nClique de novo com o botão direito para voltar.",
		sem_roteiro = "A luneta só vale no roteiro do mirante.",
	},
	em = {
		e1 = "Percorra os marcos do vale e classifique cada elemento.\nVerde: natural. Laranja: cultural (humanizado).",
		chegou = "Marco %s. O elemento é natural ou cultural?\nEscolha a cor (tecla 1 ou 2) e clique.",
		ja_fincou = "Você já classificou o marco %s.\nOs nomes amarelos na tela indicam os marcos restantes.",
		longe = "Não há marco aqui. Vá até uma das bases de pedra com placa\n(os nomes amarelos na tela indicam onde ficam).",
		todos = "Você classificou todos os marcos.",
		e1_vila = "Observe a paisagem da rua.\nQue elementos predominam?",
		e5 = "Fique na ponte.\nO rio vai subir: atenção ao aviso.",
		aviso = "Cheia em %d s.\nProcure um lugar fora do leito maior do rio!",
		subindo = "O rio está subindo!",
		parou = "A água parou de subir.\nQuem ficou fora do leito maior?",
		baixou = "A cheia ocupa o leito maior. A ocupação da várzea expõe a população\nàs cheias: processos naturais e decisões sociais se combinam.",
		molhado = "A água chegou até você: várzea, planície de inundação.\nÉ o leito maior do rio.",
		molhado_plano = "A água chegou até você: este plano baixo também\nfaz parte do leito maior nas cheias grandes.",
		seco = "Você ficou fora do leito maior:\neste ponto fica acima do nível da cheia.",
		seco_encosta = "Você ficou fora do leito maior porque está no alto do terreno:\na encosta fica acima do nível que a cheia alcança.",
		seco_vila = "Você ficou fora do leito maior. A vila foi feita no terraço:\na natureza condiciona, a sociedade escolhe.",
		certo = "Certo. ",
		vago = "Ponto ambíguo. Escolha um elemento mais claro\n(rio, mata, casa, lavoura...).",
		sem_bandeira = "Suas bandeiras desta cor acabaram.",
		pergunta = "Deste ponto de observação, que elementos predominam?",
		op_n = "Predominam elementos naturais",
		op_c = "Predominam elementos culturais (humanizados)",
		op_m = "Naturais e culturais em proporção parecida",
		toque = "Toque numa das três respostas.",
		voto_mirante_m = "Certo. Relevo, rio e mata nativa dividem a vista com lavoura,\nsilvicultura, estrada e vila: natural e cultural se misturam.",
		voto_mirante_n = "Lavoura, silvicultura, estrada e vila também ocupam a vista.\nNatural e cultural aparecem misturados.",
		voto_mirante_c = "Relevo, rio e mata nativa ocupam boa parte da vista.\nNatural e cultural aparecem misturados.",
		voto_vila_c = "Certo. Predominam elementos culturais:\npaisagem cultural ou humanizada.",
		voto_vila_n = "Casas, rua, cercas e horta são elementos culturais.\nAqui a paisagem é cultural ou humanizada.",
		voto_vila_m = "Os elementos naturais quase não aparecem deste ponto.\nPredominam os culturais: paisagem cultural ou humanizada.",
		fecho_vila = "A paisagem é o que se percebe a partir de um ponto de observação:\nmudou o ponto, mudou o que predomina.",
		p1 = "Parada 1 de 2 · Do mirante\nMarque um elemento próximo, um intermediário e um distante.",
		p2 = "Parada 2 de 2 · Do outro lado do vale\nOutro ponto de observação: marque de novo os três planos.",
		plano_ok = "%s: %d m do ponto de observação. Fica %s.\n%s",
		plano_igual = "%s: %d m, distância próxima à de %s (%d m): mesmo plano.\nMarque um elemento mais distante.",
		plano_troca = "%s: %d m, mais próximo que %s (%d m).\nPassa a ser o elemento %s. Marque um mais distante.",
		plano_feito = "Planos pela distância relativa: %s (primeiro), %s (segundo), %s (fundo).",
		plano_depois = "%s: %d m do ponto de observação. Parada concluída.",
		ponte_volta = "%s: a %d m do mirante; a %d m daqui.\n"
			.. "O próprio mirante agora está a %d m, no plano de fundo.\n"
			.. "O plano depende do ponto de vista.",
		luneta_on = "Luneta: vista aproximada.\nClique de novo com o botão direito para voltar.",
	},
}
local function tx(chave)
	return T[A.serie][chave] or T["6"][chave]
end

----------------------------------------------------------------------
-- HUD: fundo escuro, frase da etapa e linha de retorno
----------------------------------------------------------------------
local huds = {}
-- frase da turma, sem quebra: cada jogador recebe a quebra que cabe na janela dele
A.frase = ""

-- O HUD do Luanti não quebra o texto sozinho, e a caixa de fundo não acompanha o
-- texto: linha que passa da caixa vaza para fora dela. Por isso cada texto é medido
-- na janela do próprio jogador (core.get_player_window_information) e a caixa é
-- feita do tamanho dele. Medidas da fonte em negrito com escala 1: 8,15 px por letra
-- e 19 px por linha para cada unidade de "size" (na captura vale-40, a frase em
-- size 2 ocupa 16,3 px por letra; no print do professor, em 1360 x 745, a linha
-- tem 38 px). A largura máxima de linha continua 56 letras na frase e 64 no
-- retorno; numa janela estreita, a linha fica menor.
local MAX_FRASE, MAX_RETORNO = 56, 64

local function ulen(txt)
	-- tira as cores de core.colorize antes de contar as letras
	txt = txt:gsub("\27%(.-%)", ""):gsub("\27.", "")
	return #(txt:gsub("[\128-\191]", ""))
end

local function quebrar(txt, max)
	local saida = {}
	for linha in (txt .. "\n"):gmatch("(.-)\n") do
		if ulen(linha) <= max then
			table.insert(saida, linha)
		else
			local atual = ""
			for palavra in linha:gmatch("%S+") do
				if atual == "" then
					atual = palavra
				elseif ulen(atual) + 1 + ulen(palavra) <= max then
					atual = atual .. " " .. palavra
				else
					table.insert(saida, atual)
					atual = palavra
				end
			end
			if atual ~= "" then table.insert(saida, atual) end
		end
	end
	return table.concat(saida, "\n")
end
A.quebrar = quebrar

local function linhas(txt)
	local _, n = txt:gsub("\n", "")
	return n + 1
end

-- Tamanho da janela do jogador (px) e escala da fonte. Sem a informação (cliente
-- antigo ou logo na entrada), supõe 1280 x 720 com escala 1.
local function janela(player)
	local w = core.get_player_window_information(player:get_player_name())
	if w and w.size and w.size.x > 0 and w.size.y > 0 then
		return w.size.x, w.size.y, w.real_gui_scaling or 1
	end
	return 1280, 720, 1
end
A.janela = janela

-- Quebra o texto para caber em max_pct da largura da janela (e em no máximo
-- max_letras por linha) e devolve o texto quebrado, a largura e a altura da caixa
-- (em % da janela), o número de linhas e o respiro interno em px.
function A.medir(player, txt, size, max_letras, max_pct)
	local W, H, g = janela(player)
	local lp, hp, pad = 8.15 * size * g, 19 * size * g, 28 * g
	local cabe = floor((W * max_pct / 100 - pad) / lp)
	local t = quebrar(txt, math.min(max_letras, math.max(14, cabe)))
	local maior = 0
	for linha in (t .. "\n"):gmatch("(.-)\n") do
		maior = math.max(maior, ulen(linha))
	end
	local n = linhas(t)
	local wpct = math.min(max_pct, (maior * lp + pad) / W * 100)
	local hpct = (n * hp + 14 * g) / H * 100
	return t, wpct, hpct, n, pad
end

local FUNDO = "[fill:1x1:0,0:#000000A8"

local function hud_criar(player)
	local nome = player:get_player_name()
	if huds[nome] then return huds[nome] end
	local h = {txt = "", alt = 10}
	h.fundo = player:hud_add({
		type = "image", position = {x = 0.5, y = 0.2}, alignment = {x = 0, y = 0},
		scale = {x = 0, y = 0}, text = FUNDO, z_index = 10,
	})
	h.frase = player:hud_add({
		type = "text", position = {x = 0.5, y = 0.2}, alignment = {x = 0, y = 0},
		text = "", number = 0xFFFFFF, size = {x = 2, y = 2}, style = 1, z_index = 11,
	})
	huds[nome] = h
	return h
end

local function hud_apagar(player)
	local nome = player:get_player_name()
	local h = huds[nome]
	if not h then return end
	for _, id in pairs(h) do
		if type(id) == "number" then player:hud_remove(id) end
	end
	huds[nome] = nil
end

-- Põe na tela de um jogador a frase h.txt, quebrada e com a caixa do tamanho dela
local function mostrar_frase(player, h)
	if h.txt == "" then
		player:hud_change(h.frase, "text", "")
		player:hud_change(h.fundo, "scale", {x = 0, y = 0})
		h.alt = 10
		return
	end
	local t, w, alt = A.medir(player, h.txt, 2, MAX_FRASE, 94)
	h.alt = math.max(alt, 10)
	player:hud_change(h.frase, "text", t)
	player:hud_change(h.fundo, "scale", {x = -w, y = -h.alt})
	h.janela = table.concat({janela(player)}, "x")
end

local function frase_todos(txt)
	A.frase = txt
	for _, p in ipairs(core.get_connected_players()) do
		local h = hud_criar(p)
		h.txt = txt
		mostrar_frase(p, h)
	end
end
A.frase_todos = frase_todos

-- Troca a frase de um jogador só (a dos outros continua a da turma)
function A.frase_de(player, txt)
	local h = hud_criar(player)
	h.txt = txt
	mostrar_frase(player, h)
end

-- Outras partes da tela (a lista da linha do tempo) se refazem por aqui quando a
-- janela muda de tamanho
A.ao_redimensionar = {}
local passo_janela = 0
core.register_globalstep(function(dtime)
	passo_janela = passo_janela + dtime
	if passo_janela < 1.5 then return end
	passo_janela = 0
	for _, p in ipairs(core.get_connected_players()) do
		local h = huds[p:get_player_name()]
		local agora = table.concat({janela(p)}, "x")
		if h and h.janela ~= agora then
			mostrar_frase(p, h)
			h.janela = agora
			for _, f in ipairs(A.ao_redimensionar) do f(p) end
		end
	end
end)

-- O retorno (linha amarela sob a frase) é criado a cada mensagem e some sozinho.
-- No modo de captura (A.sem_prazo) ele fica até a próxima vista, porque a foto
-- pode sair alguns segundos depois do comando.
A.sem_prazo = false

local function retorno_tirar(player, h)
	if h.fundo2 then player:hud_remove(h.fundo2); h.fundo2 = nil end
	if h.retorno then player:hud_remove(h.retorno); h.retorno = nil end
end

local retorno_vez = {}
local function retorno(player, txt, segundos)
	local nome = player:get_player_name()
	local h = hud_criar(player)
	retorno_tirar(player, h)
	retorno_vez[nome] = (retorno_vez[nome] or 0) + 1
	if txt == "" then return end
	local t, w, alt = A.medir(player, txt, 1.5, MAX_RETORNO, 94)
	local _, _, g = janela(player)
	-- caixa presa pelo topo, logo abaixo da frase: cresce para baixo com as linhas
	local topo = 0.2 + h.alt / 200 + 0.012
	h.fundo2 = player:hud_add({
		type = "image", position = {x = 0.5, y = topo}, alignment = {x = 0, y = 1},
		scale = {x = -w, y = -alt}, text = FUNDO, z_index = 10,
	})
	h.retorno = player:hud_add({
		type = "text", position = {x = 0.5, y = topo}, alignment = {x = 0, y = 1}, offset = {x = 0, y = floor(7 * g)},
		text = t, number = 0xFFE36E, size = {x = 1.5, y = 1.5}, style = 1, z_index = 11,
	})
	if A.sem_prazo then return end
	local vez = retorno_vez[nome]
	core.after(segundos or 7, function()
		local p = core.get_player_by_name(nome)
		if p and retorno_vez[nome] == vez and huds[nome] then
			retorno_tirar(p, huds[nome])
		end
	end)
end

A.retorno = retorno

function A.limpar_retorno(player)
	local h = huds[player:get_player_name()]
	if h then retorno_tirar(player, h) end
end

----------------------------------------------------------------------
-- Lugares e deslocamento da turma
----------------------------------------------------------------------
local function ponte()
	local zc = 16
	local cx, rw, W = V.centro(zc), V.meia_largura(zc), V.nivel(zc)
	return {xa = floor(cx - rw) - 2, xb = math.ceil(cx + rw) + 2, y = W + 2, x = floor(cx), z = zc}
end

local LUGARES = {
	mirante = function(i)
		local y = V.MIRANTE.y or 0
		local dx = ((i - 1) % 3 - 1) * 1.6
		local dz = (floor((i - 1) / 3) % 3 - 1) * 1.6
		return {x = V.MIRANTE.x + dx, y = y + 0.5, z = V.MIRANTE.z + dz}, math.pi / 2
	end,
	ponte = function(i)
		local P = ponte()
		local dx = ((i - 1) % 5 - 2) * 1.5
		local dz = (floor((i - 1) / 5) % 3 - 1)
		return {x = P.x + dx, y = P.y + 0.5, z = P.z + dz}, 0
	end,
	-- a clareira, na encosta oeste: o outro ponto alto de onde se vê o vale inteiro
	clareira = function(i)
		local x = -86 + ((i - 1) % 3) * 1.5
		local z = -12 + (floor((i - 1) / 3) % 3 - 1) * 1.5
		local y = 60
		while y > 0 do
			local d = core.registered_nodes[core.get_node({x = x, y = y, z = z}).name]
			if d and d.walkable and not (d.groups and d.groups.leaves) then break end
			y = y - 1
		end
		return {x = x, y = y + 1, z = z}, 3 * math.pi / 2
	end,
	vila = function(i)
		local dx = ((i - 1) % 2) * 1.5
		local dz = floor((i - 1) / 2) % 8 * 1.5
		return {x = V.RUA_X[1] + dx, y = V.VILA.y + 1.5, z = 24 + dz}, 0
	end,
}

local function levar_todos(lugar)
	local f = LUGARES[lugar]
	if not f then return false end
	for i, p in ipairs(core.get_connected_players()) do
		local pos, yaw = f(i)
		p:set_pos(pos)
		p:set_look_horizontal(yaw)
		p:set_look_vertical(0.15)
	end
	A.lugar = lugar
	return true
end

----------------------------------------------------------------------
-- Ferramentas
----------------------------------------------------------------------
-- uma bandeira de cada cor para cada marco do trecho 1
local BANDEIRAS_POR_COR = #V.MARCOS
-- O roteiro do mirante não é um dos trechos numerados da página de design:
-- internamente, é a etapa 10.
A.ROTEIRO = 10
-- A linha do tempo (P-6.2-L2) é a etapa 20
A.EPOCA = 20

local function dar_ferramentas(etapa)
	for _, p in ipairs(core.get_connected_players()) do
		local inv = p:get_inventory()
		inv:set_list("main", {})
		if etapa == 1 then
			inv:add_item("main", "vale_paisagem:bandeira_verde " .. BANDEIRAS_POR_COR)
			inv:add_item("main", "vale_paisagem:bandeira_laranja " .. BANDEIRAS_POR_COR)
		elseif etapa == A.ROTEIRO or etapa == A.EPOCA then
			inv:add_item("main", "vale_paisagem:luneta")
		end
		-- o livro de dicas vai em toda atividade
		if etapa ~= 0 then inv:add_item("main", "vale_paisagem:dicas") end
	end
end
A.dar_ferramentas = dar_ferramentas

----------------------------------------------------------------------
-- Estatística da turma (só números)
----------------------------------------------------------------------
local function zerar_numeros()
	A.num = {
		bandeiras = {},  -- [elemento] = {certas, erradas}
		votos = {},      -- [lugar] = {n = 0, c = 0}
		cheia = nil,     -- {secos = {[lugar] = n}, molhados = {[lugar] = n}}
		-- [parada] = {dentro, fora, n, c}: marcas no plano pedido, fora dele e,
		-- das que ficaram no plano, quantas em elemento natural e em cultural
		planos = {},
		-- linha do tempo: [época] = {novas, outras}; na época de hoje, marcas de
		-- 1925 achadas, outras marcas e alunos que acharam duas; pergunta final
		epocas = {},
		hoje = {0, 0, 0},
		tempo = nil,
	}
end
zerar_numeros()

----------------------------------------------------------------------
-- O que é este ponto do vale?
----------------------------------------------------------------------
local E = {
	rio = {"n", "Rio", "Rio: a água corre sozinha pelo fundo do vale.", "Rio: elemento natural."},
	mata = {"n", "Mata", "Mata nativa: nasceu sozinha na encosta.", "Vegetação nativa: elemento natural."},
	mata_ciliar = {"n", "Mata ciliar", "Mata ciliar: mata nativa na beira do rio.",
		"Mata ciliar: vegetação nativa, elemento natural."},
	encosta = {"n", "Encosta", "Encosta: é o relevo do vale. A natureza fez.", "Relevo (encosta): elemento natural."},
	rocha = {"n", "Rocha", "Rocha da encosta: a natureza fez.", "Afloramento rochoso: elemento natural."},
	margem = {"n", "Margem do rio", "Margem do rio: a natureza fez.", "Margem fluvial: elemento natural."},
	areia = {"n", "Areia da margem", "Areia da margem: o rio trouxe.", "Sedimento da margem: elemento natural."},
	pinheiral = {"c", "Pinheiral", "Pinheiral: parece mata, mas foi plantado em fileiras.",
		"Silvicultura: árvores plantadas em fileiras. É elemento cultural."},
	lavoura = {"c", "Lavoura", "Lavoura: é verde, mas as pessoas plantaram.", "Lavoura: elemento cultural."},
	lavoura_margem = {"c", "Lavoura na beira do rio",
		"Lavoura: as pessoas plantaram até a beira do rio,\nonde antes havia mata.",
		"Lavoura sobre a faixa de mata ciliar: elemento cultural."},
	canal = {"c", "Canal da lavoura", "Canal: as pessoas cavaram para levar água à lavoura.",
		"Canal de irrigação: elemento cultural."},
	horta = {"c", "Horta", "Horta: as pessoas plantaram.", "Horta: elemento cultural."},
	pasto = {"c", "Pasto dos animais", "Pasto: é verde, mas as pessoas cercaram e cuidam dele.",
		"Pastagem: área modificada pela criação de animais. Elemento cultural."},
	cerca = {"c", "Cerca", "Cerca: as pessoas construíram.", "Cerca: elemento cultural."},
	bebedouro = {"c", "Bebedouro", "Bebedouro: as pessoas fizeram para os animais beberem.",
		"Bebedouro: elemento cultural."},
	feno = {"c", "Feno", "Feno: capim cortado e guardado pelas pessoas.", "Feno: elemento cultural."},
	estrada = {"c", "Estrada", "Estrada de terra: as pessoas abriram.", "Estrada: elemento cultural."},
	rua = {"c", "Rua da vila", "Rua da vila: as pessoas abriram.", "Rua: elemento cultural."},
	casa = {"c", "Casa", "Casa: as pessoas construíram.", "Casa: elemento cultural."},
	capela = {"c", "Capela", "Capela: as pessoas construíram.", "Capela: elemento cultural."},
	biblioteca = {"c", "Biblioteca", "Biblioteca: as pessoas construíram.", "Biblioteca: elemento cultural."},
	vila_chao = {"c", "Chão da vila", "Chão da vila: as pessoas aplainaram o terreno para construir.",
		"Terreno aplainado da vila: elemento cultural."},
	ponte = {"c", "Ponte", "Ponte: as pessoas construíram para atravessar o rio.", "Ponte: elemento cultural."},
	mirante = {"c", "Mirante", "Mirante: as pessoas construíram para olhar o vale.", "Mirante: elemento cultural."},
	placa = {"c", "Placa", "Placa: as pessoas fizeram.", "Placa: elemento cultural."},
	poste = {"c", "Poste de luz", "Poste de luz: as pessoas construíram.", "Iluminação: elemento cultural."},
	vila = {"c", "Vila", "Vila: as pessoas construíram as casas, a rua e a capela.",
		"Vila (espaço urbano): elemento cultural."},
	criacao = {"c", "Criação de animais", "Criação: as pessoas cercaram os animais e cuidam deles.",
		"Criação de animais (pecuária): elemento cultural."},
	clareira = {"c", "Clareira", "Clareira: as pessoas cortaram a mata. Veja os tocos.",
		"Clareira: desmatamento, modificação feita pela sociedade."},
	marco = {"c", "Base do marco", "Base do marco: as pessoas fizeram para a atividade das bandeiras.\n"
		.. "Julgue o lugar em volta dela.", "Base de marcação: elemento cultural."},
}
A.ELEMENTOS = E

local PREDIOS = {
	{-59, 12, "casa"}, {-59, 27, "casa"}, {-59, 42, "casa"}, {-43, 27, "casa"}, {-43, 42, "casa"},
	{-60, 59, "biblioteca"}, {-43, 58, "capela"}, {-43, 9, "horta"},
}

local function dentro(r, x, z)
	return r and x >= r.x1 and x <= r.x2 and z >= r.z1 and z <= r.z2
end

local function grupo(nome, g)
	return core.get_item_group(nome, g) > 0
end

-- Devolve a chave de E, "bandeira" ou nil (ponto ambíguo)
function A.classificar(pos, nome)
	local x, z = pos.x, pos.z
	local _, zona, W, _, t = V.perfil(x, z)
	local extra = V.zona_extra(x, z)
	local P = ponte()
	if A.e_bandeira(pos) then return "bandeira" end
	-- bases dos marcos do trecho 1 (5 x 5 m)
	for _, m in ipairs(V.MARCOS or {}) do
		if m.y and abs(x - m.x) <= 2 and abs(z - m.z) <= 2 and pos.y > m.y then return "marco" end
	end

	-- plantas baixas valem pelo chão onde estão
	if nome:find("^mcl_flowers:") or nome == "mcl_core:reeds" then
		if zona == "varzea" or zona == "barranco" then return "margem" end
		if zona == "encosta" then return (extra == "clareira") and "clareira" or "encosta" end
		if dentro(V.PASTO, x, z) or (V.dentro_criacao and V.dentro_criacao(x, z)) then return "pasto" end
		if zona == "vila" then return "vila_chao" end
		if t < V.APP then return "mata_ciliar" end
		return nil
	end
	if extra == "pinheiral" and (grupo(nome, "leaves") or grupo(nome, "tree") or nome == "mcl_core:podzol"
			or nome == "mcl_core:dirt_with_grass") then
		return "pinheiral"
	end
	if nome:find("water") or nome == "vale_paisagem:cheia" then
		if zona == "rio" then return "rio" end
		if V.dentro_criacao and V.dentro_criacao(x, z) then return "bebedouro" end
		if zona == "plano" then return "canal" end
		return "rio"
	end
	if nome:find("^mcl_farming:") then
		if nome == "mcl_farming:hay_block" then return "feno" end
		if zona == "vila" then return "horta" end
		if extra == "margem_nua" then return "lavoura_margem" end
		return "lavoura"
	end
	if nome:find("^mcl_signs:") then return "placa" end
	local na_ponte = x >= P.xa and x <= P.xb and z >= V.ESTRADA_Z[1] - 1 and z <= V.ESTRADA_Z[2] + 1
		and pos.y >= W - 6
	local M = V.MIRANTE
	local no_mirante = abs(x - M.x) <= 6 and abs(z - M.z) <= 4 and pos.y >= (M.y or 0) - 12
	if na_ponte and not grupo(nome, "leaves") then return "ponte" end
	if nome:find("lantern") and zona ~= "vila" and not dentro(V.VILA, x, z) then
		return no_mirante and "mirante" or nil
	end
	if no_mirante and (nome:find("wood") or nome:find("fence") or nome:find("tree_oak")
			or nome == "mcl_core:grass_path" or nome == "mcl_core:dirt") then
		return "mirante"
	end
	if zona == "vila" or dentro(V.VILA, x, z) then
		if nome == "mcl_core:grass_path" then return "rua" end
		if pos.y > V.VILA.y then
			for _, b in ipairs(PREDIOS) do
				if abs(x - b[1]) <= 7 and abs(z - b[2]) <= 7 then return b[3] end
			end
			if nome:find("fence") or nome:find("lamp") or nome:find("lantern") then return "poste" end
		end
		if grupo(nome, "leaves") or grupo(nome, "tree") then return nil end
		return "vila_chao"
	end
	if nome:find("fence") then return "cerca" end
	if nome == "mcl_core:grass_path" then
		return (abs(x - V.RUA_X[1]) <= 3) and "rua" or "estrada"
	end
	if extra == "clareira" then return "clareira" end
	if grupo(nome, "leaves") or grupo(nome, "tree") then
		if zona == "encosta" then return "mata" end
		if t < V.APP and not extra then return "mata_ciliar" end
		return "mata"
	end
	if dentro(V.PASTO, x, z) or (V.dentro_criacao and V.dentro_criacao(x, z)) then return "pasto" end
	if nome == "mcl_core:sand" or nome == "mcl_core:gravel" then return "areia" end
	if nome:find("stone") or nome:find("andesite") or nome:find("granite") or nome:find("diorite") then
		return "rocha"
	end
	if zona == "encosta" then return "encosta" end
	if zona == "varzea" or zona == "barranco" then
		if extra == "margem_nua" then return "lavoura_margem" end
		return "margem"
	end
	if zona == "plano" and t < V.APP then return "mata_ciliar" end
	return nil
end

----------------------------------------------------------------------
-- Mira: segue a linha do olhar até 400 m (o alcance normal da mão é 4 m)
----------------------------------------------------------------------
function A.mirar(player)
	local pos = player:get_pos()
	local olho = vector.offset(pos, 0, player:get_properties().eye_height or 1.5, 0)
	local dir = player:get_look_dir()
	local ultimo
	for i = 4, 1600 do
		local p = vector.round(vector.add(olho, vector.multiply(dir, i * 0.25)))
		if not ultimo or not vector.equals(p, ultimo) then
			ultimo = p
			local n = core.get_node_or_nil(p)
			if not n then
				core.load_area(p)
				n = core.get_node(p)
			end
			if n.name ~= "air" and n.name ~= "ignore" then
				return p, n.name
			end
		end
	end
end

----------------------------------------------------------------------
-- Bandeiras: mastro de cerca e pano de lã 3 × 3, voltado para o mirante
----------------------------------------------------------------------
A.trocados = {}   -- [hash] = {name, param2}: tudo o que as bandeiras e a cheia mudaram
A.mastros = {}    -- lista de {base, pano = {pos...}}

-- lê o bloco mesmo longe dos jogadores (sem isso a leitura dá "ignore")
local function ler(pos)
	local n = core.get_node_or_nil(pos)
	if not n or n.name == "ignore" then
		core.load_area(pos)
		n = core.get_node(pos)
	end
	return n
end

local function guardar_e_por(pos, nome)
	local h = core.hash_node_position(pos)
	if not A.trocados[h] then
		local n = ler(pos)
		if n.name == "ignore" then n = {name = "air", param2 = 0} end
		A.trocados[h] = {name = n.name, param2 = n.param2}
	end
	core.set_node(pos, {name = nome})
end
A.guardar_e_por, A.ler = guardar_e_por, ler

-- Devolve um bloco guardado. A grama vai sem o construtor do Mineclonia, que
-- recalcularia a cor (param2) pelo bioma e deixaria uma mancha azulada no chão.
local function devolver_bloco(q, orig)
	if orig.name:find("dirt_with_grass", 1, true) then
		core.swap_node(q, orig)
	else
		core.set_node(q, orig)
	end
end
A.devolver_bloco = devolver_bloco

-- Tira as bandeiras de outros trechos (ao abrir um trecho novo) e devolve os
-- blocos que estavam no lugar delas.
local function tirar_bandeiras(menos_trecho)
	local ficam, n = {}, 0
	for _, m in ipairs(A.mastros) do
		if m.trecho == menos_trecho then
			table.insert(ficam, m)
		else
			for _, q in ipairs(m.blocos) do
				local h = core.hash_node_position(q)
				local orig = A.trocados[h]
				if orig then
					ler(q)
					core.set_node(q, orig)
					A.trocados[h] = nil
				end
			end
			n = n + 1
		end
	end
	A.mastros = ficam
	-- sem as bandeiras do trecho 1, cada aluno pode fincar de novo em todos os marcos
	if menos_trecho ~= 1 then A.fincou = {} end
	return n
end
A.tirar_bandeiras = tirar_bandeiras

function A.e_bandeira(pos)
	for _, m in ipairs(A.mastros) do
		if abs(pos.x - m.base.x) <= 1 and abs(pos.z - m.base.z) <= 1 and pos.y >= m.base.y and pos.y <= m.base.y + 6 then
			return true
		end
	end
	return false
end

local function livre(pos)
	local n = ler(pos).name
	if n == "ignore" then return false end
	if n == "air" then return true end
	local def = core.registered_nodes[n]
	return def and def.buildable_to and not (def.liquidtype and def.liquidtype ~= "none")
end

local LA = {verde = "mcl_wool:lime", laranja = "mcl_wool:orange"}

-- Bandeira pequena (mastro de 2 m e pano de 2 m) no chão, em volta do marco, no
-- lugar livre mais perto de quem finca
local function chao_livre(q)
	local y, n = V.chao_marco(q.x, q.z, (V.perfil(q.x, q.z)) + 20)
	if not y or n:find("fence") or n:find("wall") or n:find("^mcl_wool:") or n:find("^mcl_signs:") then
		return nil
	end
	local p = {x = q.x, y = y + 1, z = q.z}
	for dy = 0, 3 do
		if not livre(vector.offset(p, 0, dy, 0)) then return nil end
	end
	return p
end

local function fincar(m, cor, perto)
	local melhor, dm
	for _, q in ipairs(V.lugares_bandeira(m)) do
		local p = chao_livre(q)
		if p then
			local d = (p.x - perto.x) ^ 2 + (p.z - perto.z) ^ 2
			if not dm or d < dm then melhor, dm = p, d end
		end
	end
	if not melhor then return nil end
	local b = {base = vector.copy(melhor), pano = {}, blocos = {}, trecho = A.etapa}
	for dy = 0, 3 do
		local q = vector.offset(melhor, 0, dy, 0)
		local nome = (dy < 2) and "mcl_fences:oak_fence" or LA[cor]
		guardar_e_por(q, nome)
		table.insert(b.blocos, q)
		if dy >= 2 then table.insert(b.pano, q) end
	end
	table.insert(A.mastros, b)
	return b
end

-- Quem já fincou em cada marco: [i do marco] = {[nome] = true}. Fica só na memória
-- enquanto o trecho 1 está aberto, como a marca "já respondeu" das perguntas.
A.fincou = {}

local function marcos_feitos(nome)
	local n = 0
	for _, quem in pairs(A.fincou) do
		if quem[nome] then n = n + 1 end
	end
	return n
end

-- Nomes dos marcos na tela (com a distância), só os que o aluno ainda não fez
local guias = {}

local function guias_apagar(player)
	local nome = player:get_player_name()
	for _, id in pairs(guias[nome] or {}) do player:hud_remove(id) end
	guias[nome] = nil
end
A.guias_apagar = guias_apagar

local function guias_mostrar(player)
	guias_apagar(player)
	local nome = player:get_player_name()
	local g = {}
	for _, m in ipairs(V.MARCOS) do
		if m.y and not (A.fincou[m.i] and A.fincou[m.i][nome]) then
			g[m.i] = player:hud_add({
				type = "waypoint", name = m.placa, text = " m", precision = 1, number = 0xFFE680,
				world_pos = {x = m.x, y = m.y + 15, z = m.z}, z_index = 5,
			})
		end
	end
	guias[nome] = g
end
A.guias_mostrar = guias_mostrar

-- Um aluno (ou o teste do professor) finca a bandeira da cor dada no marco m
function A.bandeira(player, cor, m)
	local nome = player:get_player_name()
	if not m then
		retorno(player, tx("longe"))
		return false
	end
	A.fincou[m.i] = A.fincou[m.i] or {}
	if A.fincou[m.i][nome] then
		retorno(player, tx("ja_fincou"):format(m.placa))
		return false
	end
	local e = E[m.chave]
	local b = fincar(m, cor, player:get_pos())
	if not b then
		retorno(player, "Não sobrou lugar para bandeira neste marco.")
		return false
	end
	A.fincou[m.i][nome] = true
	if guias[nome] and guias[nome][m.i] then
		player:hud_remove(guias[nome][m.i])
		guias[nome][m.i] = nil
	end
	local certa = (e[1] == "n") == (cor == "verde")
	local num = A.num.bandeiras[m.chave] or {0, 0}
	A.num.bandeiras[m.chave] = num
	local explic = (A.serie == "em") and e[4] or e[3]
	local falta = #V.MARCOS - marcos_feitos(nome)
	local fim = (falta == 0) and ("\n" .. tx("todos")) or ""
	if certa then
		num[1] = num[1] + 1
		retorno(player, tx("certo") .. explic .. fim, fim ~= "" and 9 or nil)
	else
		num[2] = num[2] + 1
		retorno(player, explic .. fim, 9)
		-- a bandeira errada troca de cor na frente de todos
		local cor_certa = (e[1] == "n") and "verde" or "laranja"
		core.after(1.5, function()
			for _, q in ipairs(b.pano) do core.set_node(q, {name = LA[cor_certa]}) end
		end)
		core.chat_send_all(("Bandeira trocada (%s): %s"):format(e[2], explic:gsub("\n", " ")))
	end
	log(("bandeira %s no marco %s: %s"):format(cor, m.placa, certa and "certa" or "errada"))
	return true, m.chave, certa
end

-- Ao chegar perto de um marco, o aluno lê o nome dele e o que fazer
local perto_de = {}
local passo_marco = 0
core.register_globalstep(function(dtime)
	passo_marco = passo_marco + dtime
	if passo_marco < 0.5 then return end
	passo_marco = 0
	if A.etapa ~= 1 then return end
	for _, p in ipairs(core.get_connected_players()) do
		local nome = p:get_player_name()
		local m = V.marco_perto(p:get_pos())
		local i = m and m.i or 0
		if perto_de[nome] ~= i then
			perto_de[nome] = i
			if m then
				local feito = A.fincou[m.i] and A.fincou[m.i][nome]
				retorno(p, (feito and tx("ja_fincou") or tx("chegou")):format(m.placa))
			end
		end
	end
end)
A.onde_marco = perto_de

for cor, def in pairs({
	verde = {desc = "Bandeira verde: a natureza fez", img = "mcl_wool_lime.png"},
	laranja = {desc = "Bandeira laranja: as pessoas fizeram", img = "wool_orange.png"},
}) do
	core.register_craftitem("vale_paisagem:bandeira_" .. cor, {
		description = def.desc,
		inventory_image = def.img .. "^[resize:16x16",
		wield_image = def.img .. "^[resize:16x16",
		stack_max = 64,
		groups = {not_in_creative_inventory = 1},
		on_use = function(itemstack, user)
			if not user or not user:is_player() then return end
			if A.etapa ~= 1 then
				retorno(user, "A bandeira só vale durante a etapa 1.")
				return
			end
			local ok = A.bandeira(user, cor, V.marco_perto(user:get_pos()))
			if ok then itemstack:take_item(1) end
			if itemstack:is_empty() then retorno(user, tx("sem_bandeira")) end
			return itemstack
		end,
		-- o botão direito também finca: no celular e no touchpad, qualquer toque serve
		on_place = function(itemstack, user)
			local d = core.registered_items["vale_paisagem:bandeira_" .. cor]
			return d.on_use(itemstack, user)
		end,
		on_secondary_use = function(itemstack, user)
			local d = core.registered_items["vale_paisagem:bandeira_" .. cor]
			return d.on_use(itemstack, user)
		end,
		on_drop = function(itemstack) return itemstack end,
	})
end

----------------------------------------------------------------------
-- Roteiro do mirante (P-6.1-L1): os planos pela distância de quem observa
----------------------------------------------------------------------
-- Sem limites fixos em metros. Em cada parada (mirante e ponte) o aluno marca
-- três coisas, cada uma mais longe que a anterior: primeiro plano, segundo plano
-- e plano de fundo. "Mais longe" quer dizer ao menos 20% e 20 m a mais; menos
-- que isso é o mesmo plano.
local NOME_PLANO = {"no primeiro plano", "no segundo plano", "no plano de fundo"}
A.NOME_PLANO = NOME_PLANO
A.parada = nil
A.planos_feitos = {} -- [nome][parada] = {{chave, d, pos}, ...}

local function bem_mais_longe(d, antes)
	return d >= antes * 1.2 and d - antes >= 20
end
A.bem_mais_longe = bem_mais_longe
function A.nome_elemento(chave) return E[chave] and E[chave][2] or chave end
-- o nome no meio da frase, com inicial minúscula
local function nome_min(chave)
	local n = A.nome_elemento(chave)
	return n:sub(1, 1):lower() .. n:sub(2)
end

local zoom = {}
function A.zoom_desligar(player)
	local nome = player:get_player_name()
	if zoom[nome] then
		player:set_fov(0, false, 0.25)
		zoom[nome] = nil
	end
end
function A.zoom_esquecer(nome) zoom[nome] = nil end

function A.zoom_trocar(player)
	local nome = player:get_player_name()
	if zoom[nome] then
		A.zoom_desligar(player)
		retorno(player, "")
	else
		player:set_fov(18, false, 0.25)
		zoom[nome] = true
		retorno(player, tx("luneta_on"))
	end
end

-- O aluno (ou o teste) mira a luneta no ponto pos e clica
function A.luneta(player, pos, nome_no)
	if A.etapa == A.EPOCA and A.luneta_epoca then
		return A.luneta_epoca(player, pos, nome_no)
	end
	if A.etapa == A.ALAGA and A.luneta_alaga then
		return A.luneta_alaga(player, pos, nome_no)
	end
	if A.etapa == A.SUBIR and A.luneta_subir then
		return A.luneta_subir(player, pos, nome_no)
	end
	if A.etapa ~= A.ROTEIRO then
		retorno(player, tx("sem_roteiro"))
		return false
	end
	local chave = pos and A.classificar(pos, nome_no)
	local e = chave and E[chave]
	if not e then
		retorno(player, tx("vago"))
		return false
	end
	local olho = vector.offset(player:get_pos(), 0, player:get_properties().eye_height or 1.5, 0)
	local d = floor(vector.distance(olho, pos) + 0.5)
	local explic = (A.serie == "em") and e[4] or e[3]
	local alvo = tonumber(A.parada)
	if not alvo then
		-- depois da última parada a luneta ainda mede, sem contar
		retorno(player, tx("plano_depois"):format(e[2], d), 9)
		return true, chave, d
	end
	local nome = player:get_player_name()
	A.planos_feitos[nome] = A.planos_feitos[nome] or {}
	local s = A.planos_feitos[nome][alvo] or {}
	A.planos_feitos[nome][alvo] = s
	local num = A.num.planos[alvo] or {0, 0, 0, 0}
	A.num.planos[alvo] = num
	local k = #s + 1
	if k > 3 then
		retorno(player, tx("plano_depois"):format(e[2], d), 9)
		return true, chave, d
	end
	local novo = {chave, d, vector.copy(pos)}
	local antes = s[k - 1]
	local aceito = false
	local msg
	if not antes or bem_mais_longe(d, antes[2]) then
		s[k] = novo
		aceito = true
		num[1] = num[1] + 1
		if e[1] == "n" then num[3] = num[3] + 1 else num[4] = num[4] + 1 end
		msg = tx("plano_ok"):format(e[2], d, NOME_PLANO[k], explic)
	elseif d < antes[2] and (k == 2 or bem_mais_longe(d, s[k - 2][2])) then
		-- mais perto que o anterior: troca o anterior (o aluno se corrige sozinho)
		s[k - 1] = novo
		num[2] = num[2] + 1
		msg = tx("plano_troca"):format(e[2], d, nome_min(antes[1]), antes[2], NOME_PLANO[k - 1])
	else
		num[2] = num[2] + 1
		local perto = (d < antes[2] and s[k - 2]) or antes
		msg = tx("plano_igual"):format(e[2], d, nome_min(perto[1]), perto[2])
	end
	if #s == 3 and aceito then
		msg = msg .. "\n" .. tx("plano_feito"):format(nome_min(s[1][1]), nome_min(s[2][1]), nome_min(s[3][1]))
		local m = alvo == 2 and A.planos_feitos[nome][1]
		if m and #m == 3 then
			local function dist(p) return floor(vector.distance(olho, p) + 0.5) end
			local mir = {x = V.MIRANTE.x, y = V.MIRANTE.y or 0, z = V.MIRANTE.z}
			msg = tx("ponte_volta"):format(A.nome_elemento(m[3][1]), m[3][2], dist(m[3][3]), dist(mir))
			num.completos = (num.completos or 0) + 1
		elseif alvo == 1 then
			num.completos = (num.completos or 0) + 1
		end
		retorno(player, msg, 14)
	else
		retorno(player, msg, 9)
	end
	if A.guia_atualizar then A.guia_atualizar(player) end
	log(("luneta na parada %d em %s: %s a %d m (%s)"):format(alvo, core.pos_to_string(pos), chave, d,
		aceito and ("plano " .. k) or "recusado"))
	return true, chave, d, aceito
end

core.register_craftitem("vale_paisagem:luneta", {
	description = "Luneta: mire num ponto do vale e clique; o botão direito aproxima a vista",
	inventory_image = "mcl_spyglass.png",
	wield_image = "mcl_spyglass.png",
	stack_max = 1,
	groups = {not_in_creative_inventory = 1},
	on_use = function(itemstack, user)
		if not user or not user:is_player() then return end
		local pos, nome_no = A.mirar(user)
		A.luneta(user, pos, nome_no)
		return itemstack
	end,
	on_place = function(itemstack, user)
		if user and user:is_player() then A.zoom_trocar(user) end
		return itemstack
	end,
	on_secondary_use = function(itemstack, user)
		if user and user:is_player() then A.zoom_trocar(user) end
		return itemstack
	end,
	on_drop = function(itemstack) return itemstack end,
})

-- Onde fica cada parada: o mirante olha para oeste; a clareira, do outro lado, para leste.
-- (A ponte foi testada e não serve: no fundo do vale a mata ciliar fecha a vista.)
local LUGAR_PARADA = {"mirante", "clareira"}
local OLHAR = {math.pi / 2, 3 * math.pi / 2}
local INCLINACAO = {0.3, 0.12}

function A.abrir_parada(qual)
	local n = tonumber(qual)
	if not (n == 1 or n == 2 or qual == "fim") then
		return false, "Use /parada 1 (mirante), /parada 2 (clareira) ou /parada fim."
	end
	if A.etapa ~= A.ROTEIRO then
		local tiradas = A.tirar_bandeiras(A.ROTEIRO)
		if tiradas > 0 then log(("roteiro: %d bandeiras do trecho anterior tiradas"):format(tiradas)) end
		A.etapa = A.ROTEIRO
		A.pergunta = nil
		A.planos_feitos = {}
		dar_ferramentas(A.ROTEIRO)
	end
	A.parada = n or "fim"
	for _, p in ipairs(core.get_connected_players()) do
		A.zoom_desligar(p)
		A.guias_apagar(p)
	end
	if n then
		levar_todos(LUGAR_PARADA[n])
		for _, p in ipairs(core.get_connected_players()) do
			p:set_look_horizontal(OLHAR[n])
			p:set_look_vertical(INCLINACAO[n])
		end
		frase_todos(tx("p" .. n))
		for _, p in ipairs(core.get_connected_players()) do retorno(p, "") end
		return true, ("Parada %d de 2: todos %s, com a luneta."):format(n, n == 1 and "no mirante" or "na clareira")
	end
	frase_todos(tx("pfim"))
	for _, p in ipairs(core.get_connected_players()) do retorno(p, "") end
	return true, "Roteiro encerrado: a conclusão do caderno está na tela de todos."
end

----------------------------------------------------------------------
-- Pergunta "o que predomina" (mirante e vila)
----------------------------------------------------------------------
A.pergunta = nil  -- {lugar = "mirante"|"vila", respondeu = {}}
-- n = naturais, c = culturais, m = misturados quase por igual
A.RESPOSTA = {mirante = "m", vila = "c"}

local function lugar_da_pergunta(nome)
	local p = core.get_player_by_name(nome)
	if p then
		local pos = p:get_pos()
		if dentro({x1 = V.VILA.x1 - 10, x2 = V.VILA.x2 + 10, z1 = V.VILA.z1 - 10, z2 = V.VILA.z2 + 10}, pos.x, pos.z) then
			return "vila"
		end
	end
	return "mirante"
end

local function formspec_pergunta()
	return table.concat({
		"formspec_version[6]size[12,7.6]",
		"style_type[label;font_size=*1.4;font=bold]",
		"label[0.5,0.8;", core.formspec_escape(tx("pergunta")), "]",
		"style_type[button_exit;font_size=*1.25;textcolor=#FFFFFF]",
		"style[n;bgcolor=#2E8B57]style[c;bgcolor=#C46A00]style[m;bgcolor=#4F6D8F]",
		"button_exit[0.5,1.6;11,1.5;n;", core.formspec_escape(tx("op_n")), "]",
		"button_exit[0.5,3.3;11,1.5;c;", core.formspec_escape(tx("op_c")), "]",
		"button_exit[0.5,5.0;11,1.5;m;", core.formspec_escape(tx("op_m")), "]",
		"label[0.5,7.0;", core.formspec_escape(tx("toque")), "]",
	})
end

function A.perguntar(lugar)
	A.pergunta = {lugar = lugar, respondeu = {}}
	A.num.votos[lugar] = A.num.votos[lugar] or {n = 0, c = 0, m = 0}
	for _, p in ipairs(core.get_connected_players()) do
		core.show_formspec(p:get_player_name(), "vale_paisagem:pergunta", formspec_pergunta())
	end
end

function A.votar(player, opcao)
	local q = A.pergunta
	if not q then return end
	local nome = player:get_player_name()
	if q.respondeu[nome] then return end
	q.respondeu[nome] = true
	local v = A.num.votos[q.lugar]
	v[opcao] = v[opcao] + 1
	local txt = tx("voto_" .. q.lugar .. "_" .. opcao)
	if q.lugar == "vila" then txt = txt .. "\n" .. tx("fecho_vila") end
	retorno(player, txt, 12)
end

core.register_on_player_receive_fields(function(player, formname, fields)
	if formname ~= "vale_paisagem:pergunta" then return end
	for _, o in ipairs({"n", "c", "m"}) do
		if fields[o] then A.votar(player, o) break end
	end
	return true
end)

----------------------------------------------------------------------
-- Cheia: a água sobe metro a metro sobre a várzea e o plano
----------------------------------------------------------------------
do
	local rio = core.registered_nodes["mclx_core:river_water_source"]
	local def = table.copy(rio)
	def.description = "Água da cheia"
	def.liquid_range = 0
	def.liquid_renewable = false
	def.liquid_alternative_flowing = "vale_paisagem:cheia"
	def.liquid_alternative_source = "vale_paisagem:cheia"
	def.groups = table.copy(rio.groups or {})
	def.groups.not_in_creative_inventory = 1
	def.drop = ""
	def.on_construct, def.after_place_node, def.on_place = nil, nil, nil
	core.register_node("vale_paisagem:cheia", def)
end

local colunas_cheia  -- lista de {x, z, H, W}, calculada na primeira cheia
local function preparar_colunas()
	if colunas_cheia then return end
	colunas_cheia = {}
	local AR = V.AREA
	for z = AR.z1, AR.z2 do
		for x = AR.x1, AR.x2 do
			local H, zona, W = V.perfil(x, z)
			if (zona == "rio" or zona == "varzea" or zona == "barranco" or zona == "plano") and H < W + 4 then
				table.insert(colunas_cheia, {x, z, H, W})
			end
		end
	end
	log("colunas sujeitas à cheia: " .. #colunas_cheia)
end

A.nivel_cheia = 0
local function cobre(nome)
	if nome == "air" or nome == "mclx_core:river_water_flowing" then return true end
	local def = core.registered_nodes[nome]
	if not def then return false end
	if def.buildable_to then return true end
	-- plantas da lavoura e do capim ficam debaixo d'água (e voltam no /baixar)
	return core.get_item_group(nome, "plant") > 0 or core.get_item_group(nome, "flora") > 0
end

-- Muda a água no nível k (1 a 4): subir = true põe, false tira
local function nivel(k, subir)
	local pos = {x = 0, y = 0, z = 0}
	local n = 0
	for _, c in ipairs(colunas_cheia) do
		local y = c[4] + k
		if y > c[3] then
			pos.x, pos.y, pos.z = c[1], y, c[2]
			local atual = core.get_node_or_nil(pos)
			if not atual then
				core.load_area(pos)
				atual = core.get_node(pos)
			end
			if subir then
				if cobre(atual.name) and not A.e_bandeira(pos) then
					guardar_e_por(pos, "vale_paisagem:cheia")
					n = n + 1
				end
			elseif atual.name == "vale_paisagem:cheia" then
				local h = core.hash_node_position(pos)
				local orig = A.trocados[h]
				core.set_node(pos, orig or {name = "air"})
				A.trocados[h] = nil
				n = n + 1
			end
		end
	end
	return n
end

local function onde_esta(pos)
	local _, zona, _, _, _, d = V.perfil(floor(pos.x + 0.5), floor(pos.z + 0.5))
	if zona == "rio" then return "no rio" end
	if zona == "varzea" or zona == "barranco" then return "várzea" end
	if zona == "plano" then return (d > 0) and "plano leste" or "terraço oeste" end
	if zona == "vila" then return "vila" end
	return "encosta"
end

local function avaliar_cheia()
	local r = {secos = {}, molhados = {}}
	for _, p in ipairs(core.get_connected_players()) do
		local pos = p:get_pos()
		local nome_no = core.get_node(vector.round(vector.offset(pos, 0, 0.5, 0))).name
		local molhado = nome_no == "vale_paisagem:cheia" or nome_no:find("water") ~= nil
		local lugar = onde_esta(pos)
		local t = molhado and r.molhados or r.secos
		t[lugar] = (t[lugar] or 0) + 1
		if molhado then
			retorno(p, (lugar == "plano leste") and tx("molhado_plano") or tx("molhado"), 15)
		elseif lugar == "encosta" then
			retorno(p, tx("seco_encosta"), 15)
		elseif lugar == "vila" or lugar == "terraço oeste" then
			retorno(p, tx("seco_vila"), 15)
		else
			retorno(p, tx("seco"), 15)
		end
	end
	A.num.cheia = r
	local function soma(t)
		local s, partes = 0, {}
		for k, v in pairs(t) do s = s + v; table.insert(partes, k .. " " .. v) end
		table.sort(partes)
		return s, table.concat(partes, ", ")
	end
	local nm, dm = soma(r.molhados)
	local ns, ds = soma(r.secos)
	core.chat_send_all(("Na água: %d%s. No seco: %d%s."):format(nm, nm > 0 and (" (" .. dm .. ")") or "",
		ns, ns > 0 and (" (" .. ds .. ")") or ""))
end

A.cheia_ocupada = false
function A.cheia(espera)
	if A.cheia_ocupada or A.nivel_cheia > 0 then return false, "A água já está alta. Use /baixar." end
	preparar_colunas()
	A.cheia_ocupada = true
	local faltam = espera or 20
	A.cheia_fase = 1
	if A.guia_todos then A.guia_todos() end
	local function contar()
		if faltam > 0 then
			frase_todos(tx("aviso"):format(faltam))
			faltam = faltam - 1
			core.after(1, contar)
			return
		end
		frase_todos(tx("subindo"))
		A.cheia_fase = 2
		if A.guia_todos then A.guia_todos() end
		local function subir()
			A.nivel_cheia = A.nivel_cheia + 1
			local n = nivel(A.nivel_cheia, true)
			log(("cheia: nível +%d m, %d blocos"):format(A.nivel_cheia, n))
			if A.nivel_cheia < 4 then
				core.after(3, subir)
			else
				core.after(2, function()
					avaliar_cheia()
					A.cheia_fase = 3
					if A.guia_todos then A.guia_todos() end
					frase_todos(tx("parou"))
					A.cheia_ocupada = false
				end)
			end
		end
		subir()
	end
	contar()
	return true, "Cheia grande: aviso de " .. (espera or 20) .. " s, depois a água sobe 4 m."
end

function A.baixar(rapido)
	if A.nivel_cheia == 0 then return false, "A água já está no nível normal." end
	if A.cheia_ocupada and not rapido then return false, "Espere a água parar de subir." end
	A.cheia_ocupada = true
	local function descer()
		local n = nivel(A.nivel_cheia, false)
		log(("cheia: baixou do nível %d, %d blocos"):format(A.nivel_cheia, n))
		A.nivel_cheia = A.nivel_cheia - 1
		if A.nivel_cheia > 0 then
			if rapido then descer() else core.after(2, descer) end
		else
			A.cheia_ocupada = false
			if A.etapa == 5 then frase_todos(tx("baixou")) end
		end
	end
	descer()
	return true, "A água está baixando."
end

----------------------------------------------------------------------
-- Painel do professor
----------------------------------------------------------------------
function A.painel_texto()
	local L = {}
	local function add(s) table.insert(L, s) end
	local aberta = (A.etapa == A.ROTEIRO) and ("roteiro do mirante, parada " .. tostring(A.parada))
		or (A.etapa == A.EPOCA) and ("linha do tempo, época " .. tostring(A.epoca))
		or (A.etapa == A.VILA) and ("onde fundar a vila, " .. tostring(A.vila and A.vila.passo))
		or (A.etapa == A.ALAGA) and ("investigue o alagamento, parada " .. tostring(A.alaga and A.alaga.parada))
		or (A.etapa == A.BAIRRO) and ("o terreno vira bairro, " .. tostring(A.bairro and A.bairro.passo))
		or (A.etapa == A.NORTE) and ("ache o norte, passo " .. tostring(A.norte and A.norte.passo))
		or (A.etapa == A.SUBIR) and ("subir sobre o vale, passo " .. tostring(A.subir and A.subir.passo))
		or (A.etapa == A.CEM) and ("cem metros a pé, passo " .. tostring(A.cem and A.cem.passo)) or A.etapa
	add("Etapa aberta: " .. aberta .. "   Série: " .. (A.serie == "em" and "EM" or "6º ano"))
	add("")
	add("BANDEIRAS (certas / erradas)")
	local chaves = {}
	for k in pairs(A.num.bandeiras) do table.insert(chaves, k) end
	table.sort(chaves, function(a, b) return E[a][2] < E[b][2] end)
	if #chaves == 0 then add("  nenhuma ainda") end
	for _, k in ipairs(chaves) do
		local v = A.num.bandeiras[k]
		add(("  %s (%s): %d / %d"):format(E[k][2], E[k][1] == "n" and "natural" or "cultural", v[1], v[2]))
	end
	-- quantos alunos já passaram por todos os marcos (conta nomes da memória, não mostra)
	local por_aluno = {}
	for _, quem in pairs(A.fincou) do
		for n in pairs(quem) do por_aluno[n] = (por_aluno[n] or 0) + 1 end
	end
	local completos, comecaram = 0, 0
	for _, k in pairs(por_aluno) do
		comecaram = comecaram + 1
		if k >= #V.MARCOS then completos = completos + 1 end
	end
	add(("  alunos que já fincaram: %d; passaram pelos %d marcos: %d"):format(comecaram, #V.MARCOS, completos))
	add("")
	add("O QUE PREDOMINA (naturais / culturais / misturados)")
	local algum = false
	for _, lugar in ipairs({"mirante", "vila"}) do
		local v = A.num.votos[lugar]
		if v then
			algum = true
			add(("  %s: %d / %d / %d   (resposta: %s)"):format(lugar, v.n, v.c, v.m,
				({n = "naturais", c = "culturais", m = "misturados"})[A.RESPOSTA[lugar]]))
		end
	end
	if not algum then add("  nenhuma pergunta feita") end
	add("")
	add("OS PLANOS (marcados / mesmo plano ou trocados; marcados: naturais / culturais; completos)")
	local algum_plano = false
	for k = 1, 2 do
		local v = A.num.planos[k]
		if v then
			algum_plano = true
			add(("  parada %d, %s: %d / %d; %d / %d; %d"):format(k, k == 1 and "mirante" or "clareira",
				v[1], v[2], v[3], v[4], v.completos or 0))
		end
	end
	if not algum_plano then add("  nenhuma parada feita") end
	add("")
	if A.painel_epocas then
		for _, l in ipairs(A.painel_epocas()) do add(l) end
		add("")
	end
	if A.painel_vila then
		for _, l in ipairs(A.painel_vila()) do add(l) end
		add("")
	end
	if A.painel_bairro then
		for _, l in ipairs(A.painel_bairro()) do add(l) end
		add("")
	end
	for _, f in ipairs({A.painel_norte, A.painel_subir, A.painel_cem}) do
		local Ln = f()
		for _, l in ipairs(Ln) do add(l) end
		if #Ln > 0 then add("") end
	end
	if A.painel_alaga then
		for _, l in ipairs(A.painel_alaga()) do add(l) end
		add("")
	end
	add("CHEIA")
	local c = A.num.cheia
	if not c then
		add("  ainda não houve cheia")
	else
		for _, par in ipairs({{"na água", c.molhados}, {"no seco", c.secos}}) do
			local partes, s = {}, 0
			for k, v in pairs(par[2]) do s = s + v; table.insert(partes, k .. ": " .. v) end
			table.sort(partes)
			add(("  %s: %d %s"):format(par[1], s, #partes > 0 and ("(" .. table.concat(partes, ", ") .. ")") or ""))
		end
	end
	add("")
	add("Nenhum nome de aluno é guardado.")
	return table.concat(L, "\n")
end

local function mostrar_painel(nome)
	local fs = "formspec_version[6]size[16,13.5]" ..
		"style_type[textarea;font=mono]" ..
		"textarea[0.5,0.5;15,11.4;;Painel da aula;" .. core.formspec_escape(A.painel_texto()) .. "]" ..
		"button_exit[6,12.2;4,0.9;ok;Fechar]"
	core.show_formspec(nome, "vale_paisagem:painel", fs)
end

----------------------------------------------------------------------
-- Etapas
----------------------------------------------------------------------
function A.abrir_etapa(n)
	-- abrir outro trecho limpa as bandeiras do anterior; /etapa 0 deixa o vale
	-- como está, para a turma ainda conversar sobre ele
	if n == 1 or n == 5 then
		local tiradas = tirar_bandeiras(n)
		if tiradas > 0 then log(("etapa %d: %d bandeiras do trecho anterior tiradas"):format(n, tiradas)) end
	end
	A.etapa = n
	A.pergunta = nil
	A.parada = nil
	A.epoca = nil
	for _, p in ipairs(core.get_connected_players()) do
		A.zoom_desligar(p)
		A.guias_apagar(p)
	end
	for k in pairs(A.onde_marco) do A.onde_marco[k] = nil end
	if n == 0 then
		for _, p in ipairs(core.get_connected_players()) do
			hud_apagar(p)
			p:get_inventory():set_list("main", {})
		end
		A.frase = ""
		return true, "Etapas encerradas: passeio livre."
	elseif n == 1 then
		levar_todos("mirante")
		dar_ferramentas(1)
		frase_todos(tx("e1"))
		if not V.marcos_prontos then
			return true, "Etapa 1 aberta, mas os marcos ainda estão sendo construídos: espere uns segundos."
		end
		for _, p in ipairs(core.get_connected_players()) do A.guias_mostrar(p) end
		return true, ("Etapa 1 aberta: todos no mirante, com %d bandeiras de cada cor e %d marcos para visitar.")
			:format(BANDEIRAS_POR_COR, #V.MARCOS)
	elseif n == 5 then
		A.cheia_fase = 0
		levar_todos("ponte")
		dar_ferramentas(5)
		frase_todos(tx("e5"))
		return true, "Etapa 5 aberta: todos na ponte. Use /cheia grande."
	end
	A.etapa = 0
	return false, "Na fatia 1 só existem as etapas 1 e 5 (e 0 para encerrar)."
end

function A.restaurar()
	if A.nivel_cheia > 0 then A.cheia_ocupada = false; A.baixar(true) end
	-- água da cheia que tenha ficado de uma sessão anterior (servidor reiniciado
	-- com a água alta): vira ar
	preparar_colunas()
	local pos = {x = 0, y = 0, z = 0}
	for _, c in ipairs(colunas_cheia) do
		for k = 1, 4 do
			pos.x, pos.y, pos.z = c[1], c[4] + k, c[2]
			local no = core.get_node_or_nil(pos)
			if not no then core.load_area(pos); no = core.get_node(pos) end
			if no.name == "vale_paisagem:cheia" then core.set_node(pos, {name = "air"}) end
		end
	end
	local n = 0
	for h, orig in pairs(A.trocados) do
		local q = core.get_position_from_hash(h)
		ler(q)
		devolver_bloco(q, orig)
		n = n + 1
	end
	A.trocados, A.mastros, A.fincou = {}, {}, {}
	zerar_numeros()
	A.abrir_etapa(0)
	return true, ("Vale restaurado (%d blocos devolvidos)."):format(n)
end

-- Se o servidor desligar no meio de uma etapa, bandeiras e água de cheia não
-- ficam gravadas no mapa: tudo volta ao que era antes.
core.register_on_shutdown(function()
	local n = 0
	for h, orig in pairs(A.trocados) do
		local q = core.get_position_from_hash(h)
		ler(q)
		devolver_bloco(q, orig)
		n = n + 1
	end
	A.trocados = {}
	if n > 0 then log(("desligando: %d blocos devolvidos"):format(n)) end
end)

----------------------------------------------------------------------
-- Comandos do professor
----------------------------------------------------------------------
local function cmd(nome, def)
	def.privs = def.privs or {professor = true}
	core.register_chatcommand(nome, def)
end

-- Voo dos alunos: ligado de saída, para atravessar o vale mais depressa. O professor
-- desliga com /voo nao (por exemplo, antes da cheia, para ninguém fugir da água
-- voando). Quem tem o privilégio professor não é afetado.
A.voo = true

local function aplicar_voo(player)
	local nome = player:get_player_name()
	if e_professor(nome) then return end
	local privs = core.get_player_privs(nome)
	privs.fly = A.voo or nil
	privs.fast = A.voo or nil
	core.set_player_privs(nome, privs)
end

A.aplicar_voo = aplicar_voo
core.register_on_joinplayer(function(player)
	aplicar_voo(player)
end)

cmd("voo", {
	params = "<sim|nao>",
	description = "Libera ou proíbe o voo dos alunos (tecla K voa, J corre)",
	func = function(_, param)
		param = (param or ""):lower():gsub("ã", "a")
		if param == "" then
			return true, "O voo dos alunos está " .. (A.voo and "liberado" or "proibido") .. ". Use /voo sim ou /voo nao."
		end
		if param ~= "sim" and param ~= "nao" then return false, "Use /voo sim ou /voo nao." end
		A.voo = (param == "sim")
		for _, p in ipairs(core.get_connected_players()) do aplicar_voo(p) end
		core.chat_send_all(A.voo and "Voo liberado: a tecla K liga e desliga o voo, e a J faz correr."
			or "O professor desligou o voo.")
		return true, A.voo and "Voo dos alunos liberado." or "Voo dos alunos proibido."
	end,
})

cmd("etapa", {
	params = "<0|1|5>",
	description = "Abre um trecho da aula para todos (0 encerra)",
	func = function(_, param)
		local n = tonumber(param)
		if not n then return false, "Use /etapa 1, /etapa 5 ou /etapa 0." end
		return A.abrir_etapa(n)
	end,
})

cmd("parada", {
	params = "<1|2|3|fim>",
	description = "Roteiro do mirante: abre a parada (primeiro plano, segundo plano, plano de fundo) ou a conclusão",
	func = function(_, param)
		return A.abrir_parada((param or ""):lower())
	end,
})

cmd("ir", {
	params = "<mirante|ponte|vila>",
	description = "Leva todos a um lugar do vale",
	func = function(_, param)
		if not levar_todos(param) then return false, "Lugares: mirante, ponte, vila." end
		if A.etapa == 1 then
			frase_todos(param == "vila" and tx("e1_vila") or tx("e1"))
		end
		return true, "Todos em: " .. param
	end,
})

cmd("reunir", {
	description = "Leva todos até o professor",
	func = function(nome)
		local prof = core.get_player_by_name(nome)
		if not prof then return false end
		local base = prof:get_pos()
		local i = 0
		for _, p in ipairs(core.get_connected_players()) do
			if p:get_player_name() ~= nome then
				i = i + 1
				local a = i * 0.9
				p:set_pos({x = base.x + math.cos(a) * 2.5, y = base.y + 0.5, z = base.z + math.sin(a) * 2.5})
			end
		end
		return true, i .. " jogadores trazidos."
	end,
})

cmd("perguntar", {
	description = "Abre para todos a pergunta \"o que predomina\" do lugar onde o professor está",
	func = function(nome)
		local lugar = lugar_da_pergunta(nome)
		A.perguntar(lugar)
		return true, "Pergunta aberta (" .. lugar .. ")."
	end,
})

cmd("cheia", {
	params = "grande",
	description = "O rio sobe 4 m depois de um aviso de 20 s",
	func = function(_, param)
		if param ~= "grande" then return false, "Na fatia 1 existe só a /cheia grande." end
		return A.cheia()
	end,
})

cmd("baixar", {
	description = "A água da cheia baixa",
	func = function() return A.baixar(false) end,
})

cmd("serie", {
	params = "<6|em>",
	description = "Troca os textos da tela (6º ano ou EM)",
	func = function(_, param)
		param = (param or ""):lower()
		if param ~= "6" and param ~= "em" then return false, "Use /serie 6 ou /serie em." end
		A.serie = param
		if A.etapa == 1 then frase_todos(A.lugar == "vila" and tx("e1_vila") or tx("e1")) end
		if A.etapa == 5 and not A.cheia_ocupada then frase_todos(tx("e5")) end
		if A.etapa == A.ROTEIRO then frase_todos(tx(tonumber(A.parada) and ("p" .. A.parada) or "pfim")) end
		if A.etapa == A.EPOCA and A.frase_epoca then frase_todos(A.frase_epoca()) end
		return true, "Textos de " .. (param == "em" and "EM" or "6º ano") .. "."
	end,
})

cmd("painel", {
	description = "Mostra os números da turma",
	func = function(nome)
		mostrar_painel(nome)
		return true, A.painel_texto():gsub("\n+", " | ")
	end,
})

cmd("restaurar", {
	description = "Tira as bandeiras, baixa a cheia e zera os números",
	func = function() return A.restaurar() end,
})

-- Só para testes e capturas: finca uma bandeira num marco (pelo número ou pelo
-- nome da placa) como se o professor estivesse ao lado dele. "fora" testa o
-- clique longe de qualquer marco.
cmd("teste_bandeira", {
	params = "<nº do marco|NOME|fora> <verde|laranja>",
	description = "Teste: bandeira num marco",
	func = function(nome, param)
		local qual, cor = param:match("^(.-)%s+(%S+)$")
		if not qual or not LA[cor] then return false, "Use /teste_bandeira 3 verde ou /teste_bandeira PONTE laranja" end
		local m
		if qual ~= "fora" then
			m = V.MARCOS[tonumber(qual) or 0]
			for _, mm in ipairs(V.MARCOS) do
				if mm.placa == qual:upper() then m = mm end
			end
			if not m then return false, "Marco não encontrado: " .. qual end
		end
		local player = core.get_player_by_name(nome)
		if m then core.load_area({x = m.x - 6, y = m.y - 10, z = m.z - 6}, {x = m.x + 6, y = m.y + 20, z = m.z + 6}) end
		local ok, chave, certa = A.bandeira(player, cor, m)
		return true, ("%s -> %s, %s"):format(m and m.placa or "fora", tostring(chave),
			ok and (certa and "certa" or "errada") or "não fincou")
	end,
})

-- Só para testes e capturas: clica com a luneta no ponto x,y,z (y = ? acha o
-- topo), a partir de onde o jogador do comando está.
cmd("teste_luneta", {
	params = "<x,y,z>",
	description = "Teste: luneta num ponto dado",
	func = function(nome, param)
		local x, y, z = (param or ""):match("^([%-%d]+),([%-%d%?]+),([%-%d]+)$")
		if not x then return false, "Use /teste_luneta x,y,z (y = ? acha o topo)" end
		local pos = {x = tonumber(x), y = tonumber(y) or 0, z = tonumber(z)}
		core.load_area({x = pos.x, y = -40, z = pos.z}, {x = pos.x, y = 130, z = pos.z})
		if y == "?" then
			for yy = 130, -40, -1 do
				local n = core.get_node({x = pos.x, y = yy, z = pos.z}).name
				if n ~= "air" and n ~= "ignore" then pos.y = yy break end
			end
		end
		local player = core.get_player_by_name(nome)
		if A.etapa == A.EPOCA then
			local ok, chave, ano, certo = A.luneta(player, pos, core.get_node(pos).name)
			return true, ("%s -> %s, %s, %s"):format(core.pos_to_string(pos), tostring(chave), tostring(ano),
				ok and (certo == nil and "sem contar" or (certo and "certo" or "outro")) or "não valeu")
		end
		local ok, chave, d, aceito = A.luneta(player, pos, core.get_node(pos).name)
		return true, ("%s -> %s, %s m, %s"):format(core.pos_to_string(pos), tostring(chave), tostring(d),
			ok and (aceito == nil and "sem contar" or (aceito and "marcado" or "recusado")) or "não valeu")
	end,
})

cmd("teste_zoom", {
	description = "Teste: liga ou desliga o zoom da luneta",
	func = function(nome)
		A.zoom_trocar(core.get_player_by_name(nome))
		return true, "zoom trocado"
	end,
})

-- Teste: vota como se fosse o jogador que deu o comando
cmd("teste_voto", {
	params = "<n|c|m>",
	description = "Teste: responde a pergunta aberta",
	func = function(nome, param)
		if not A.pergunta then return false, "Nenhuma pergunta aberta." end
		A.pergunta.respondeu[nome] = nil
		core.close_formspec(nome, "vale_paisagem:pergunta")
		if param ~= "n" and param ~= "c" and param ~= "m" then return false, "Use n, c ou m." end
		A.votar(core.get_player_by_name(nome), param)
		return true, "Voto registrado: " .. param
	end,
})

----------------------------------------------------------------------
-- Entrada no meio da aula
----------------------------------------------------------------------
core.register_on_joinplayer(function(player)
	if A.etapa > 0 then
		core.after(1, function()
			if not player:is_player() then return end
			A.frase_de(player, A.frase)
			local inv = player:get_inventory()
			if A.etapa == 1 then
				inv:set_list("main", {})
				inv:add_item("main", "vale_paisagem:bandeira_verde " .. BANDEIRAS_POR_COR)
				inv:add_item("main", "vale_paisagem:bandeira_laranja " .. BANDEIRAS_POR_COR)
				inv:add_item("main", "vale_paisagem:dicas")
				A.guias_mostrar(player)
			elseif A.etapa == A.ROTEIRO then
				inv:set_list("main", {})
				inv:add_item("main", "vale_paisagem:luneta")
				inv:add_item("main", "vale_paisagem:dicas")
			elseif A.etapa == 5 then
				inv:set_list("main", {})
				inv:add_item("main", "vale_paisagem:dicas")
			end
		end)
	end
end)

core.register_on_leaveplayer(function(player)
	local nome = player:get_player_name()
	huds[nome] = nil
	retorno_vez[nome] = nil
	A.zoom_esquecer(nome)
	A.guias_apagar(player)
	A.onde_marco[nome] = nil
end)
