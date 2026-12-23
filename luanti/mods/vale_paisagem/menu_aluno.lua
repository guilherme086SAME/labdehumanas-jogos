-- Minhas atividades: o menu do aluno (página de design:
-- notas/design/luanti-menu-aluno.md, aprovada em 19/12/2026).
--
-- O aluno tem na barra um mapa. Um toque abre uma janela no desenho do /aula:
-- um cartão por atividade, só as que o aluno já fez, a aberta agora (com o que
-- ele já fez nela) e a próxima. Os botões são "Como jogar", "Dicas" e "Fechar";
-- nenhum mexe na aula.
--
-- O mundo guarda só quais atividades o professor já abriu, sem nome de ninguém.
-- O progresso do aluno vem da lista à direita (A.guias[etapa].lista) e vive só
-- enquanto a atividade está aberta, como no resto do vale.

local V = vale_paisagem
local A = V.ativ
local floor, ceil = math.floor, math.ceil
local armazem = core.get_mod_storage()

local ITEM = "vale_paisagem:atividades"
local FORM = "vale_paisagem:minhas"

local function log(msg)
	core.log("action", "[vale_paisagem] " .. msg)
end

local function e_professor(nome)
	return core.check_player_privs(nome, {professor = true})
end

----------------------------------------------------------------------
-- O que o aluno lê em cada cartão (6º ano e EM), por etapa da atividade
----------------------------------------------------------------------
local TEXTO = {
	[1] = {
		["6"] = {"Ande até os 8 marcos. Em cada um, finque a bandeira verde (a natureza fez) ou a laranja (as pessoas fizeram).",
			"Do mirante, natureza e trabalho humano aparecem misturados; na rua da vila, predomina o que as pessoas fizeram."},
		em = {"Visite os 8 marcos e marque cada elemento como natural (verde) ou cultural (laranja).",
			"Do mirante, elementos naturais e culturais se misturam; na rua da vila, predominam os culturais."},
	},
	[A.ROTEIRO] = {
		["6"] = {"No mirante e depois na clareira, clique com a luneta em algo perto, algo no meio e algo longe.",
			"Do mirante, a paisagem se divide em primeiro plano, segundo plano e plano de fundo; de perto, "
				.. "descubro que quase tudo nela mistura natureza e trabalho humano."},
		em = {"Do mirante e da clareira, marque com a luneta um elemento de cada plano, pela distância relativa.",
			"Do mirante, a paisagem se divide em primeiro plano, segundo plano e plano de fundo; de perto, "
				.. "quase tudo nela mistura natureza e trabalho humano."},
	},
	[A.EPOCA] = {
		["6"] = {"Visite o vale em 1890, 1925, 1975 e hoje. Ache com a luneta o que apareceu em cada época e o que não mudou.",
			"O rio levou centenas de milhares de anos para cavar o vale; as pessoas mudaram tudo em menos de cem."},
		em = {"Compare o vale em quatro épocas e identifique as marcas de cada tempo na paisagem.",
			"O rio levou centenas de milhares de anos para cavar o vale; as pessoas mudaram tudo em menos de cem."},
	},
	[A.VILA] = {
		["6"] = {"No vale de antes da vila, escolha onde construir a sua casa. Depois vem a chuva forte.",
			"O relevo e o rio não mandam onde construir, mas cobram caro de quem ignora o que eles fazem."},
		em = {"Escolha onde ocupar o vale (casa, via e roça) e observe as consequências de uma chuva intensa.",
			"O relevo e o rio não mandam onde construir, mas cobram caro de quem ignora o que eles fazem. "
				.. "A natureza condiciona possibilidades, mas as respostas dependem da história."},
	},
	[5] = {
		["6"] = {"Na ponte, corra para onde você acha que a água da cheia não chega.",
			"A várzea é a parte do vale que o rio ocupa nas cheias; a vila foi feita no alto, longe da água."},
		em = {"Antes da cheia, escolha um ponto fora do leito maior do rio.",
			"A cheia ocupa o leito maior; a vila, no terraço, fica fora dele: a natureza condiciona, a sociedade escolhe."},
	},
	[A.BAIRRO] = {
		["6"] = {"No terreno ao lado da vila, faça o papel de cada agente: moradores, Estado, empresa e movimento social.",
			"Muita gente muda o lugar, mas cada um com um poder diferente."},
		em = {"Atue como cada agente produtor do espaço e acompanhe o preço do m² e quem permanece no bairro.",
			"Muita gente muda o lugar, mas cada um com um poder diferente. "
				.. "A produção do espaço é também produção de desigualdades."},
	},
	[A.NORTE] = {
		["6"] = {"Ao lado da vila, sem bússola e sem mapa, ache o norte pelo Sol, de manhã e de tarde, e os outros "
			.. "pontos da rosa dos ventos.",
			"Quem abre o braço direito para onde o Sol nasce fica com o norte à frente, o sul atrás e o oeste à esquerda."},
		em = {"Oriente-se pelo Sol ao lado da vila: norte geográfico, pontos colaterais e o Sol ao meio-dia nesta latitude.",
			"Quem abre o braço direito para onde o Sol nasce fica com o norte à frente, o sul atrás e o oeste à esquerda."},
	},
	[A.SUBIR] = {
		["6"] = {"Ache a mesma capela da rua, de 30 m e de 120 m de altura. Depois, voe até a ponte guiado só pelo mapa.",
			"Quanto mais alto, mais lugar cabe na tela e menos detalhe se vê. O mapa escolhe o que mostrar e usa "
				.. "símbolos, explicados na legenda."},
		em = {"Compare a capela vista do nível do observador, em vista oblíqua e em vista vertical; depois, use o "
			.. "minimapa para chegar à ponte.",
			"A imagem vertical registra o lugar visto de cima; o mapa é uma generalização: seleciona, simplifica e "
				.. "usa símbolos explicados na legenda."},
	},
	[A.CEM] = {
		["6"] = {"Dê um palpite e ande da ponte até a porta da capela, contando os metros. Depois, compare com a "
			.. "linha reta.",
			"A régua do mapa mede a linha reta; o caminho de verdade faz curvas e é mais longo."},
		em = {"Estime e meça a distância a pé da ponte à capela; depois, compare com a linha reta e faça a conta da "
			.. "escala.",
			"A escala relaciona a distância no mapa à distância real em linha reta; o percurso a pé é sempre maior "
				.. "ou igual."},
	},
	[A.ALAGA] = {
		em = {"Na cidade alagada, use quatro princípios do raciocínio geográfico: localização, distribuição, "
			.. "extensão e conexão. Em cada parada, responda fazendo algo no lugar.",
			"Assim, a Geografia nos ajuda a explicar os acontecimentos, e não apenas a descrevê-los."},
	},
}

local function texto(etapa)
	local t = TEXTO[etapa]
	if not t then return "", "" end
	local s = t[A.serie] or t["6"]
	local fazer = s[1]
	-- versão curta da L3 (só a casa): sem passo de estrada ou roça e sem peças delas
	if etapa == A.VILA and A.vila then
		local completa = A.vila.passo == "estrada" or A.vila.passo == "roca"
		for _, pc in ipairs(A.vila.pecas or {}) do
			if pc[1] ~= "casa" then completa = true end
		end
		if not completa then
			fazer = (A.serie == "em")
				and "Escolha onde ocupar o vale com a sua casa e observe as consequências de uma chuva intensa."
				or "No vale de antes da vila, escolha onde construir a sua casa. Depois vem a chuva forte."
		end
	end
	return fazer, s[2]
end

----------------------------------------------------------------------
-- Quais atividades já foram feitas neste mundo (guardado no mundo, sem nomes)
----------------------------------------------------------------------
local feitas = {}
for e in (armazem:get_string("atividades_feitas") or ""):gmatch("[^,]+") do
	feitas[tonumber(e)] = true
end

local function salvar_feitas()
	local L = {}
	for e in pairs(feitas) do table.insert(L, tostring(e)) end
	table.sort(L)
	armazem:set_string("atividades_feitas", table.concat(L, ","))
end

local function do_menu(etapa)
	for _, at in ipairs(A.MENU) do
		if at.etapa == etapa then return true end
	end
end

local etapa_vista = A.etapa
local passo_tempo = 0
core.register_globalstep(function(dtime)
	passo_tempo = passo_tempo + dtime
	if passo_tempo < 1 then return end
	passo_tempo = 0
	if A.etapa ~= etapa_vista then
		etapa_vista = A.etapa
		if do_menu(A.etapa) and not feitas[A.etapa] then
			feitas[A.etapa] = true
			salvar_feitas()
		end
	end
	-- o mapa fica na barra de cada aluno; as atividades limpam a barra e ele volta
	for _, p in ipairs(core.get_connected_players()) do
		local nome = p:get_player_name()
		if not e_professor(nome) or core.is_singleplayer() or A.como_professor then
			local inv = p:get_inventory()
			if not inv:contains_item("main", ITEM) and inv:room_for_item("main", ITEM) then
				inv:add_item("main", ITEM)
			end
		end
	end
end)

----------------------------------------------------------------------
-- A janela
----------------------------------------------------------------------
local W, H = 16.6, 11.4
local CORPO_X, CORPO_W = 1.75, 13.05   -- texto do cartão, termina 0,4 antes da borda do cartão (15,2)
-- A janela encolhe para caber na tela, mas a letra não: num celular deitado cabem
-- menos letras por linha e cada linha ocupa mais unidades. Medidas das capturas de
-- 19/12/2026: em 1360 x 745, 53 px por unidade, 7 px por letra e 18 px por linha
-- no texto do cartão; em 960 x 450, 35 px por unidade. As contas abaixo erram para
-- o lado de sobrar espaço, nunca de faltar.
local function medidas(player)
	local jw, jh, g = A.janela(player)
	local ppu = math.min(jw * 0.64 / W, jh * 0.81 / H)
	local letras = math.max(30, math.floor(CORPO_W * ppu / (7.4 * g)))
	local linha = math.max(0.42, 21 * g / ppu)
	return letras, linha
end

local function linhas_de(txt, letras)
	local n = 0
	for par in (txt .. "\n"):gmatch("(.-)\n") do
		-- conta letras, não bytes: acento em UTF-8 ocupa dois
		local letras_par = #(par:gsub("[\128-\191]", ""))
		n = n + math.max(1, ceil(letras_par / letras))
	end
	return n
end

local function sem_cor(t)
	return (t:gsub("\27%(c@#%x+%)", ""):gsub("\27E", ""))
end

-- texto solto dentro do hypertext, que trata "<" como marcação
local function solto(t)
	return (t:gsub("<", "\\<"))
end

-- Progresso do aluno na atividade aberta: as mesmas linhas da lista à direita
local function progresso(player, at)
	local g = A.guias[at.etapa]
	local lista = g and g.lista and g.lista(player)
	if not lista then return {} end
	local L = {}
	for linha in (sem_cor(lista) .. "\n"):gmatch("(.-)\n") do
		-- item ainda escondido ("[ ] ?") não diz nada ao aluno; o placar já conta
		if linha ~= "" and linha ~= at.titulo and not linha:match("^%[%s*%]%s*%?%s*$") then table.insert(L, linha) end
	end
	return L
end

local function cartoes(player)
	local C = {}
	local proxima_posta = false
	for _, at in ipairs(A.MENU) do
		-- atividade só do EM não aparece para o 6º ano, a não ser que esteja aberta
		local outra_serie = at.serie and at.serie ~= A.serie and A.etapa ~= at.etapa and not feitas[at.etapa]
		if not outra_serie and A.etapa == at.etapa then
			table.insert(C, {at = at, estado = "agora"})
		elseif not outra_serie and feitas[at.etapa] then
			table.insert(C, {at = at, estado = "feita"})
		elseif not outra_serie and not proxima_posta then
			proxima_posta = true
			table.insert(C, {at = at, estado = "proxima"})
		end
	end
	for _, c in ipairs(C) do
		if c.estado == "agora" then c.prog = progresso(player, c.at) end
	end
	return C
end

local function formspec_minhas(player)
	local C = cartoes(player)
	local LETRAS, LINHA = medidas(player)
	local L = {
		("formspec_version[6]size[%.1f,%.1f]"):format(W, H),
		"bgcolor[#00000080;true]",
		("box[0,0;%.1f,%.1f;#16212EFF]"):format(W, H),
		"style_type[label;font_size=*1.35;font=bold;textcolor=#FFE36E]",
		"label[0.5,0.55;Minhas atividades]",
		"style_type[label;font_size=*0.95;font=normal;textcolor=#C9D4DE]",
		("label[%.2f,0.55;%s]"):format(W - 6.1, core.formspec_escape(A.serie == "em" and "Textos: Ensino Médio"
			or "Textos: 6º ano")),
	}
	-- cartões numa área com rolagem
	local AREA_Y, AREA_H = 1.0, H - 2.4
	table.insert(L, ("scroll_container[0.4,%.2f;%.2f,%.2f;rolar;vertical;0.1]"):format(AREA_Y, W - 1.2, AREA_H))
	local y, y_agora = 0, nil
	local largura = W - 1.4
	for _, c in ipairs(C) do
		local at = c.at
		local fazer, fim = texto(at.etapa)
		local corpo, cor_corpo
		if c.estado == "agora" then
			corpo, cor_corpo = fazer, "#FFFFFF"
		elseif c.estado == "feita" then
			corpo, cor_corpo = "Você já fez esta atividade. " .. fim, "#C9D4DE"
		else
			corpo, cor_corpo = "Próxima atividade. Ainda não aberta.", "#C9D4DE"
		end
		local n_corpo = linhas_de(corpo, LETRAS)
		local prog = c.prog or {}
		local colunas = (#prog > 6) and 2 or 1
		local por_coluna = ceil(#prog / colunas)
		local altura = 0.8 + LINHA + n_corpo * LINHA + ((#prog > 0) and (por_coluna * LINHA + 0.25) or 0) + 0.25
		altura = math.max(altura, 1.45)
		if c.estado == "agora" then y_agora = y end
		local fundo = (c.estado == "agora") and "#26405A" or "#22344A"
		table.insert(L, ("box[0,%.2f;%.2f,%.2f;%s]"):format(y, largura, altura, fundo))
		table.insert(L, ("box[0,%.2f;0.12,%.2f;%s]"):format(y, altura, at.cor))
		if c.estado == "agora" then
			-- moldura verde do cartão aberto
			table.insert(L, ("box[0,%.2f;%.2f,0.05;#2E8B57]"):format(y, largura))
			table.insert(L, ("box[0,%.2f;%.2f,0.05;#2E8B57]"):format(y + altura - 0.05, largura))
			table.insert(L, ("box[%.2f,%.2f;0.05,%.2f;#2E8B57]"):format(largura - 0.05, y, altura))
		end
		local icone = core.registered_items[at.icone] and at.icone or at.icone2 or "vale_paisagem:luneta"
		table.insert(L, ("item_image[0.38,%.2f;1.0,1.0;%s]"):format(y + 0.22, icone))
		local esmaecido = (c.estado == "proxima")
		table.insert(L, ("style_type[label;font_size=*1.15;font=bold;textcolor=%s]"):format(esmaecido and "#8FA3B5" or at.cor))
		table.insert(L, ("label[%.2f,%.2f;%s]"):format(CORPO_X, y + 0.38,
			core.formspec_escape(at.titulo)))
		if c.estado == "agora" then
			local rot = (A.serie == "em") and "ABERTA" or "AGORA"
			table.insert(L, ("box[%.2f,%.2f;1.5,0.46;#2E8B57]"):format(largura - 1.8, y + 0.15))
			table.insert(L, "style_type[label;font_size=*0.9;font=bold;textcolor=#FFFFFF]")
			table.insert(L, ("label[%.2f,%.2f;%s]"):format(largura - 1.6, y + 0.38, rot))
		end
		-- eixo e conteúdo, com os nomes que aparecem em qualquer livro
		table.insert(L, ("style_type[label;font_size=*0.95;font=normal;textcolor=%s]"):format(
			esmaecido and "#8FA3B5" or "#C9D4DE"))
		table.insert(L, ("label[%.2f,%.2f;%s]"):format(CORPO_X, y + 0.82,
			core.formspec_escape(at.eixo .. "  ›  " .. at.tema)))
		local yc = y + 0.68 + LINHA
		table.insert(L, ("hypertext[%.2f,%.2f;%.2f,%.2f;c%s;%s]"):format(CORPO_X, yc, CORPO_W, n_corpo * LINHA + 0.15,
			tostring(at.etapa), core.formspec_escape("<global size=15 halign=justify color=" .. cor_corpo .. ">" .. solto(corpo))))
		if #prog > 0 then
			local yp = yc + n_corpo * LINHA + 0.15
			local cw = CORPO_W / colunas
			for i, l in ipairs(prog) do
				local k = ceil(i / por_coluna)
				local feito = l:sub(1, 3) == "[x]"
				table.insert(L, ("style_type[label;font_size=*1.0;font=%s;textcolor=%s]"):format(
					feito and "bold" or "normal", feito and "#9BE38A" or "#FFFFFF"))
				table.insert(L, ("label[%.2f,%.2f;%s]"):format(CORPO_X + 0.1 + (k - 1) * cw,
					yp + ((i - 1) % por_coluna) * LINHA + 0.2, core.formspec_escape(l)))
			end
		end
		y = y + altura + 0.16
	end
	if #C == 0 then
		table.insert(L, "style_type[label;font_size=*1.0;font=normal;textcolor=#C9D4DE]")
		table.insert(L, "label[0.3,0.4;Nenhuma atividade ainda. Espere o professor.]")
	end
	table.insert(L, "scroll_container_end[]")
	-- rolagem só quando os cartões não cabem; começa no cartão aberto
	local sobra = y - AREA_H
	if sobra > 0 then
		local maximo = ceil(sobra * 10)
		local inicio = y_agora and math.min(maximo, floor(math.max(0, y_agora - 0.2) * 10)) or 0
		table.insert(L, ("scrollbaroptions[min=0;max=%d;smallstep=4;largestep=20]"):format(maximo))
		table.insert(L, ("scrollbar[%.2f,%.2f;0.35,%.2f;vertical;rolar;%d]"):format(W - 0.75, AREA_Y, AREA_H, inicio))
	end
	-- botões
	local by = H - 1.15
	table.insert(L, "style_type[button,button_exit;font_size=*1.1;font=bold;textcolor=#FFFFFF;bgcolor=#2E4560]")
	table.insert(L, ("button[0.5,%.2f;3.4,0.9;como;Como jogar]"):format(by))
	table.insert(L, ("button[4.1,%.2f;3.0,0.9;dicas;Dicas]"):format(by))
	table.insert(L, ("button_exit[%.2f,%.2f;3.0,0.9;fechar;Fechar]"):format(W - 3.5, by))
	return table.concat(L)
end

function A.minhas_mostrar(player)
	core.show_formspec(player:get_player_name(), FORM, formspec_minhas(player))
end

core.register_on_player_receive_fields(function(player, formname, fields)
	if formname ~= FORM then return end
	local nome = player:get_player_name()
	if fields.como then
		if not A.como_mostrar(player) then
			A.retorno(player, "Nenhuma atividade aberta agora. Espere o professor.")
			core.close_formspec(nome, FORM)
		end
		return true
	end
	if fields.dicas then
		core.close_formspec(nome, FORM)
		A.dicas_trocar(player)
		return true
	end
	return true
end)

local function abrir(itemstack, user)
	if user and user:is_player() then A.minhas_mostrar(user) end
	return itemstack
end

core.register_craftitem(ITEM, {
	description = "Minhas atividades: clique para abrir",
	inventory_image = "mcl_maps_map_empty.png",
	wield_image = "mcl_maps_map_empty.png",
	stack_max = 1,
	groups = {not_in_creative_inventory = 1},
	on_use = abrir,
	on_place = abrir,
	on_secondary_use = abrir,
	on_drop = function(itemstack) return itemstack end,
})

----------------------------------------------------------------------
-- Comandos
----------------------------------------------------------------------
core.register_chatcommand("zerar_atividades", {
	description = "Apaga a lista das atividades já feitas (por exemplo, para começar com outro aluno)",
	privs = {professor = true},
	func = function()
		feitas = {}
		salvar_feitas()
		log("menu do aluno: lista de atividades feitas apagada")
		return true, "A lista das atividades já feitas foi apagada. O menu do aluno volta ao começo."
	end,
})

core.register_chatcommand("teste_atividades", {
	params = "[feitas <etapas separadas por vírgula>]",
	description = "Teste: abre o menu do aluno como um aluno o veria (ou troca a lista de feitas)",
	privs = {professor = true},
	func = function(nome, param)
		local lista = (param or ""):match("^feitas%s+(%S+)$")
		if lista then
			feitas = {}
			for e in lista:gmatch("[^,]+") do
				local n = tonumber(e)
				if n then feitas[n] = true end
			end
			salvar_feitas()
			return true, "Atividades feitas: " .. lista
		end
		local p = core.get_player_by_name(nome)
		if not p then return false, "Jogador fora do jogo." end
		A.minhas_mostrar(p)
		local n = #cartoes(p)
		return true, ("Menu do aluno aberto com %d %s."):format(n, n == 1 and "cartão" or "cartões")
	end,
})
