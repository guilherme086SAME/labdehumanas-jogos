-- Linha do tempo do vale (P-6.2-L2). Página de design: notas/design/luanti-linha-do-tempo.md
--
-- /epoca 1 a 4 leva a turma ao mirante da cópia do vale daquela época (1890, 1925,
-- 1975 e hoje; decoracao.lua monta as cópias em x = 1000 a 4000). Em cada época o
-- aluno clica com a luneta: nas três primeiras, numa coisa que apareceu nesta época;
-- hoje, em duas coisas feitas pelas pessoas que já estavam no vale em 1925. /epoca
-- fim abre a pergunta sobre o tempo da natureza e o das pessoas e leva à conclusão
-- do caderno. O painel só tem números; o que cada aluno já achou fica na memória
-- enquanto a época está aberta e some quando outra abre.
--
-- Pedido do professor (19/12/2026): a lista de cada época fica na tela, com uma
-- caixa por coisa a achar (o nome aparece quando o aluno acha), e o livro de dicas
-- na barra abre e fecha as dicas do que falta.

local V = vale_paisagem
local A = V.ativ
local abs, floor = math.abs, math.floor

local function log(msg)
	core.log("action", "[vale_paisagem] " .. msg)
end

local ANO = {"1890", "1925", "1975", "hoje"}
A.epoca = nil

----------------------------------------------------------------------
-- Textos
----------------------------------------------------------------------
local CONCLUSAO = "O rio levou centenas de milhares de anos para cavar o vale;\nas pessoas mudaram tudo em menos de cem."

local T = {
	["6"] = {
		e1 = "Vale em 1890.\nAche com a luneta o que as pessoas já tinham feito aqui e clique.",
		e2 = "Vale em 1925.\nAche com a luneta as coisas que apareceram nesta época e clique nelas.",
		e3 = "Vale em 1975.\nAche com a luneta as coisas que apareceram nesta época e clique nelas.",
		e4 = "Vale hoje.\nAche duas coisas feitas pelas pessoas que já estavam aqui em 1925.",
		fim = "O que levou mais tempo para ficar como está?\nResponda na janela.",
		nova = "Certo: apareceu em %s.",
		nova1 = "Certo: já estava aqui em 1890.",
		antes_cult = "Isso já estava aqui antes de %s.\nProcure uma coisa que apareceu em %s.",
		antes_nat = "Isso já estava aqui muito antes da primeira casa.\nProcure uma coisa que apareceu em %s.",
		e1_nat = "Isso a natureza fez.\nProcure o que as pessoas já tinham feito aqui.",
		marca = "Certo: isso já estava aqui em 1925.",
		duas = "Você achou duas marcas de outras épocas.",
		hoje_nova = "Isso é de %s.\nProcure uma coisa que já estava aqui em 1925.",
		hoje_nat = "Isso a natureza fez.\nProcure uma construção que já estava aqui em 1925.",
		pergunta = "O que levou mais tempo para ficar como está?",
		op_v = "O vale, cavado pelo rio",
		op_c = "A cidade, desde as primeiras casas",
		op_i = "Os dois levaram mais ou menos o mesmo tempo",
		toque = "Toque numa das três respostas.",
		r_v = "Certo. O rio levou centenas de milhares de anos para cavar o vale.\nA vila de 1925 virou cidade em menos de cem anos.",
		r_c = "A primeira casa é de 1925: a cidade levou menos de cem anos.\nO rio levou centenas de milhares de anos para cavar o vale.",
		r_i = "O rio levou centenas de milhares de anos para cavar o vale;\na cidade, menos de cem. São tempos muito diferentes.",
		vago = "Esse ponto não é claro. Mire num rio, numa mata,\nnuma casa, numa estrada...",
		mirante = "Mirante: é daqui que olhamos o vale em todas as épocas.",
		falta = "Faltam %d na lista.",
		falta1 = "Falta 1 na lista.",
		ja_achou = "Você já tinha achado isso.",
		tudo = "Você achou tudo desta época.",
		titulo_dicas = "Dicas",
		fechar_dicas = "Clique de novo com o livro para fechar.",
		rodape = "Dicas: livro (tecla 2)",
		marca_hoje = "Marca de 1925",
	},
	em = {
		e1 = "1890.\nIdentifique a forma produzida pela sociedade neste período.",
		e2 = "1925.\nMarque as formas produzidas neste período técnico.",
		e3 = "1975.\nMarque as formas produzidas neste período técnico.",
		e4 = "Hoje.\nMarque duas rugosidades: formas de 1925 que permanecem na paisagem.",
		fim = "Compare o tempo do entalhamento do vale com o da urbanização.\nResponda na janela.",
		nova = "Certo: forma de %s.",
		nova1 = "Certo: forma presente em 1890.",
		antes_cult = "Forma anterior a %s.\nMarque uma forma produzida em %s.",
		antes_nat = "Elemento natural, anterior à ocupação.\nMarque uma forma produzida em %s.",
		e1_nat = "Elemento natural.\nMarque a forma produzida pela sociedade.",
		marca = "Certo: rugosidade, forma de 1925 que permanece.",
		duas = "Duas rugosidades identificadas.",
		hoje_nova = "Forma de %s.\nMarque uma forma de 1925 que permanece.",
		hoje_nat = "Elemento natural.\nMarque uma forma construída em 1925 que permanece.",
		pergunta = "Compare o tempo do entalhamento do vale com o da urbanização:",
		op_v = "O entalhamento do vale pelo rio foi muito mais longo (tempo geológico)",
		op_c = "A urbanização foi mais longa, porque exigiu técnicas acumuladas",
		op_i = "Os dois processos ocorreram em escalas de tempo parecidas",
		toque = "Toque numa das três respostas.",
		r_v = "Certo. O entalhamento do vale é tempo geológico: centenas de milhares de anos.\n"
			.. "A urbanização é tempo histórico, acelerado pela técnica: menos de cem anos.",
		r_c = "A urbanização levou menos de cem anos (1925 a hoje): tempo histórico.\n"
			.. "O entalhamento do vale é tempo geológico: centenas de milhares de anos.",
		r_i = "As escalas são muito diferentes: tempo geológico (centenas de milhares\nde anos) e tempo histórico (menos de cem anos).",
		vago = "Ponto ambíguo. Escolha um elemento mais claro\n(rio, mata, construção, estrada...).",
		mirante = "Mirante: o ponto de observação, o mesmo em todas as épocas.",
		ja_achou = "Forma já identificada.",
		tudo = "Todas as formas do período identificadas.",
		marca_hoje = "Rugosidade de 1925",
	},
}
local function tx(chave)
	return T[A.serie][chave] or T["6"][chave]
end

function A.frase_epoca()
	if A.epoca == "fim" then return tx("fim") end
	return tx("e" .. tostring(A.epoca))
end

----------------------------------------------------------------------
-- O que é este ponto, e de quando é?
----------------------------------------------------------------------
-- {nome, época em que apareceu (0 = a natureza fez, antes de tudo), texto 6º, texto EM}
-- "antigo" marca o que tem traçado de outra época por baixo do asfalto de hoje.
local EL = {
	rio = {"Rio", 0, "Rio: a água corre pelo fundo do vale e foi cavando o vale.", "Rio: elemento natural."},
	mata = {"Mata", 0, "Mata nativa: nasceu sozinha.", "Vegetação nativa: elemento natural."},
	mata_ciliar = {"Mata ciliar", 0, "Mata ciliar: mata nativa na beira do rio.", "Mata ciliar: vegetação nativa."},
	encosta = {"Encosta", 0, "Encosta: é o relevo do vale. A natureza fez.", "Relevo (encosta): elemento natural."},
	terraco = {"Terraço", 0, "Terraço: um degrau plano acima do rio. A natureza fez.", "Terraço fluvial: relevo."},
	rocha = {"Rocha", 0, "Rocha da encosta: a natureza fez.", "Afloramento rochoso: elemento natural."},
	margem = {"Margem do rio", 0, "Margem do rio: a natureza fez.", "Margem fluvial: elemento natural."},
	areia = {"Areia da margem", 0, "Areia da margem: o rio trouxe.", "Sedimento da margem: elemento natural."},
	deslizamento = {"Deslizamento", 3,
		"Deslizamento: a encosta desceu numa noite de chuva forte, em 1975.\nA natureza também muda a paisagem de repente.",
		"Deslizamento (1975): processo natural rápido, um evento instantâneo\nna escala do tempo geológico."},
	trilha = {"Trilha", 1, "Trilha: as pessoas abriram a pé, antes de 1890.", "Trilha: primeira forma de circulação."},
	estrada_terra = {"Estrada de terra", 2, "Estrada de terra: aberta em 1925, por cima da trilha.",
		"Estrada de terra (1925): segue o traçado da trilha."},
	estrada_asfalto = {"Estrada asfaltada", 3, "Estrada: o asfalto é de 1975, mas ela segue a trilha de 1890.",
		"Estrada asfaltada (1975) sobre o traçado da trilha de 1890.", antigo = true},
	ponte_velha = {"Ponte velha", 2, "Ponte de madeira: construída em 1925.", "Ponte de madeira (1925)."},
	ponte_nova = {"Ponte nova", 4, "Ponte de concreto: é de hoje.", "Ponte de concreto: forma atual."},
	capela = {"Capela", 2, "Capela: construída em 1925. É antiga, mas as pessoas fizeram:\nelemento cultural.",
		"Capela (1925): forma de outro período que permanece."},
	casa1925 = {"Casa", 2, "Casa: uma das primeiras do vale, de 1925.", "Casa de 1925."},
	casa = {"Casa", 3, "Casa: construída em 1975, quando a vila cresceu.", "Casa (1975)."},
	biblioteca = {"Biblioteca", 3, "Biblioteca: construída em 1975.", "Biblioteca (1975)."},
	horta = {"Horta", 3, "Horta: plantada em 1975.", "Horta (1975)."},
	rua = {"Rua da vila", 2, "Rua da vila: aberta em 1925.", "Rua (1925).", antigo = true},
	vila_chao = {"Chão da vila", 2, "Chão da vila: as pessoas aplainaram em 1925 para construir.",
		"Terreno aplainado (1925)."},
	roca = {"Roça", 2, "Roça: plantada em 1925, onde antes havia mata.", "Roça (1925) sobre área desmatada."},
	derrubada = {"Mata derrubada", 2, "Campo com tocos: a mata do plano foi derrubada em 1925.",
		"Desmatamento do plano (1925)."},
	clareira = {"Clareira", 2, "Clareira: a mata da encosta foi cortada em 1925. Veja os tocos.",
		"Clareira (1925): desmatamento da encosta."},
	pasto = {"Pasto", 2, "Pasto: as pessoas cercaram em 1925.", "Pastagem (1925)."},
	lavoura = {"Lavoura", 3, "Lavoura: as plantações cresceram em 1975.", "Lavoura (1975): expansão agrícola."},
	lavoura_margem = {"Lavoura na beira do rio", 3, "Lavoura: em 1975 chegou até a beira do rio,\nonde antes havia mata.",
		"Lavoura sobre a mata ciliar (1975)."},
	criacao = {"Criação de animais", 3, "Cercados de criação: feitos em 1975.", "Criação de animais (1975)."},
	pinheiral = {"Pinheiral", 3, "Pinheiral: plantado em fileiras em 1975. Parece mata, mas não é.",
		"Silvicultura (1975)."},
	poste = {"Poste de luz", 3, "Poste de luz: chegou em 1975.", "Iluminação (1975)."},
	predio = {"Prédio", 4, "Prédio: é de hoje.", "Edifício: forma atual."},
	calcada = {"Calçada", 4, "Calçada: é de hoje. Cobre o chão onde antes havia terra.", "Solo impermeabilizado (hoje)."},
	asfalto = {"Rua asfaltada", 4, "Rua asfaltada: é de hoje.", "Via urbana (hoje)."},
	muro = {"Muro do rio", 4, "Muro de concreto: hoje o rio corre entre muros.", "Canalização do rio (hoje)."},
}
A.EL_EPOCA = EL

local function grupo(nome, g) return core.get_item_group(nome, g) > 0 end
local function dentro(r, x, z) return x >= r.x1 and x <= r.x2 and z >= r.z1 and z <= r.z2 end

local function ponte()
	local zc = 16
	local cx, rw, W = V.centro(zc), V.meia_largura(zc), V.nivel(zc)
	return floor(cx - rw) - 2, math.ceil(cx + rw) + 2, W
end

-- Talhão da roça de 1925? (mesma grade de decoracao.lua)
local ROCA_X = {{20, 30}, {33, 43}}
local ROCA_Z = {{1, 12}, {20, 30}}
local function na_roca(x, z)
	for _, xx in ipairs(ROCA_X) do
		for _, zz in ipairs(ROCA_Z) do
			if x >= xx[1] - 1 and x <= xx[2] + 1 and z >= zz[1] - 1 and z <= zz[2] + 1 then return true end
		end
	end
	return false
end

local function no_lote(x, z)
	for _, L in ipairs(V.LOTES or {}) do
		if x >= L[1] and x <= L[3] and z >= L[2] and z <= L[4] then return true end
	end
	return false
end

-- Devolve a chave de EL ou nil. pos em coordenadas do mundo; e = época (1 a 4)
function A.classificar_epoca(pos, nome, e)
	local x, z = V.lx(pos.x), pos.z
	local H, zona, W, _, t, d = V.perfil(x, z)
	local extra = V.zona_extra(pos.x, z)
	local xa, xb = ponte()
	local M = V.MIRANTE
	local acima = pos.y > H

	if abs(x - M.x) <= 6 and abs(z - M.z) <= 4 and pos.y >= (M.y or 0) - 12
			and (nome:find("wood") or nome:find("fence") or nome:find("tree_oak") or nome:find("lantern")
			or nome == "mcl_core:grass_path" or nome == "mcl_core:dirt") then
		return "mirante"
	end
	-- pontes
	if e >= 2 and x >= xa and x <= xb and z >= V.ESTRADA_Z[1] - 1 and z <= V.ESTRADA_Z[2] + 1 and pos.y >= W - 6
			and not grupo(nome, "leaves") then
		return "ponte_velha"
	end
	if e == 4 and x >= xa - 1 and x <= xb + 1 and z >= V.AVENIDA_Z[1] - 1 and z <= V.AVENIDA_Z[2] + 1
			and pos.y >= W - 7 then
		return "ponte_nova"
	end
	-- capela e casas da vila
	if e >= 2 and dentro(V.VILA, x, z) and pos.y > V.VILA.y then
		for _, b in ipairs(V.PREDIOS_VILA) do
			if e >= b[5] and e <= b[6] and abs(x - b[2]) <= 7 and abs(z - b[3]) <= 7 then
				if b[1]:find("chapel") then return "capela" end
				if b[1]:find("library") then return "biblioteca" end
				if b[1]:find("farm") then return "horta" end
				return (b[5] == 2) and "casa1925" or "casa"
			end
		end
	end
	-- cidade de hoje
	if e == 4 then
		if no_lote(x, z) and pos.y > H + 1 then return "predio" end
		if nome == "mcl_colorblocks:concrete_black" then
			if z >= V.ESTRADA_Z[1] and z <= V.ESTRADA_Z[2] then return "estrada_asfalto" end
			if x >= V.RUA_X[1] and x <= V.RUA_X[2] and z >= V.VILA.z1 then return "rua" end
			return "asfalto"
		end
		if nome == "mcl_colorblocks:concrete_white" and t < 2 then return "muro" end
		if nome:find("^mcl_colorblocks:concrete") then return "calcada" end
	end
	if nome == "mcl_colorblocks:concrete_black" then return "estrada_asfalto" end
	-- pinheiral, clareira e deslizamento
	if extra == "pinheiral" and (grupo(nome, "leaves") or grupo(nome, "tree") or nome == "mcl_core:podzol"
			or nome == "mcl_core:dirt_with_grass" or nome == "mcl_core:coarse_dirt") then
		return "pinheiral"
	end
	if extra == "clareira" then return (e >= 3) and "deslizamento" or "clareira" end
	-- água
	if nome:find("water") then
		if zona == "rio" then return "rio" end
		if e == 3 and V.dentro_criacao(x, z) then return "criacao" end
		if zona == "plano" then return (e == 2) and "roca" or "lavoura" end
		return "rio"
	end
	if nome:find("^mcl_farming:") then
		if nome == "mcl_farming:hay_block" then return (e == 3 and V.dentro_criacao(x, z)) and "criacao" or "lavoura" end
		if zona == "vila" then return "horta" end
		if extra == "margem_nua" then return "lavoura_margem" end
		if e == 2 or na_roca(x, z) then return "roca" end
		return "lavoura"
	end
	if nome:find("lantern") or nome:find("lamp") then return "poste" end
	if nome:find("fence") then
		if dentro(V.PASTO, x, z) then return "pasto" end
		if e == 3 and V.dentro_criacao(x, z) then return "criacao" end
		return (e == 2) and "pasto" or "criacao"
	end
	if nome == "mcl_core:grass_path" then
		if e == 1 then return "trilha" end
		if abs(x - V.RUA_X[1]) <= 3 then return "rua" end
		if z >= V.ESTRADA_Z[1] and z <= V.ESTRADA_Z[2] then return "estrada_terra" end
		if zona == "vila" then return "rua" end
		return (e == 2) and "roca" or "lavoura"
	end
	if e >= 2 and zona == "vila" then
		if grupo(nome, "leaves") or grupo(nome, "tree") then return nil end
		return "vila_chao"
	end
	-- tocos no plano leste derrubado (1925)
	if e == 2 and zona == "plano" and d > 0 and t >= V.APP then
		if nome == "mcl_trees:tree_oak" and acima then return "derrubada" end
		if not grupo(nome, "leaves") then return "derrubada" end
	end
	if grupo(nome, "leaves") or grupo(nome, "tree") then
		if zona == "encosta" then return "mata" end
		if t < V.APP then return "mata_ciliar" end
		return "mata"
	end
	if e >= 2 and dentro(V.PASTO, x, z) then return "pasto" end
	if nome:find("^mcl_flowers:") or nome == "mcl_core:reeds" then
		if zona == "varzea" or zona == "barranco" then return "margem" end
		if zona == "encosta" then return "encosta" end
		if t < V.APP then return "mata_ciliar" end
		if e == 1 then return (zona == "vila") and "terraco" or "mata" end
		if e == 3 then return "lavoura" end
		return nil
	end
	if nome == "mcl_core:sand" or nome == "mcl_core:gravel" or nome == "mcl_core:clay" then return "areia" end
	if nome:find("stone") or nome:find("andesite") or nome:find("granite") then return "rocha" end
	if zona == "encosta" then return "encosta" end
	if zona == "varzea" or zona == "barranco" then
		return (extra == "margem_nua") and "lavoura_margem" or "margem"
	end
	if zona == "vila" then return "terraco" end
	if zona == "plano" and t < V.APP then return "mata_ciliar" end
	if e == 1 then return "mata" end
	if e == 3 and zona == "plano" and d > 0 then return "lavoura" end
	return nil
end

----------------------------------------------------------------------
-- Lista de cada época e dicas
----------------------------------------------------------------------
-- {nome na lista, chaves de EL que valem para ela, dica}. Toda chave de EL que
-- apareceu na época (ano == época) cai em um item, para que todo acerto marque
-- uma caixa. O mirante olha para oeste: a vila fica do outro lado do rio, o
-- deslizamento à esquerda dela e o pinheiral à direita.
local LISTA = {
	[1] = {
		{"Trilha", {"trilha"}, "Um caminho estreito de terra desce do mirante, atravessa a mata e cruza o rio."},
	},
	[2] = {
		{"Estrada de terra", {"estrada_terra", "rua"}, "Um caminho largo de terra desce do mirante e atravessa o vale."},
		{"Ponte de madeira", {"ponte_velha"}, "Olhe onde a estrada cruza o rio."},
		{"Capela", {"capela"}, "Do outro lado do rio, no fim da rua da vila, está a maior construção."},
		{"Primeiras casas", {"casa1925", "vila_chao"}, "Do outro lado do rio, na beira da rua de terra, há onde as pessoas moram."},
		{"Roça", {"roca"}, "No plano entre o rio e o mirante, perto da estrada, há canteiros plantados."},
		{"Mata derrubada", {"derrubada", "clareira"},
			"No plano entre o rio e o mirante, a mata sumiu e ficaram tocos. Na encosta do outro lado também."},
		{"Pasto", {"pasto"}, "Bem perto do mirante, uma cerca fecha um campo."},
	},
	[3] = {
		{"Estrada asfaltada", {"estrada_asfalto"}, "A estrada de terra mudou de cor."},
		{"Casas novas e biblioteca", {"casa", "biblioteca"}, "A rua da vila ganhou mais construções."},
		{"Horta", {"horta"}, "Na entrada da vila, perto da estrada, há canteiros."},
		{"Lavoura", {"lavoura", "lavoura_margem"},
			"O plano entre o rio e o mirante ficou cheio de plantação, em alguns lugares até a beira da água."},
		{"Pinheiral", {"pinheiral"},
			"Na encosta do outro lado do rio, à direita da vila, as árvores estão em fileiras, todas iguais."},
		{"Criação de animais", {"criacao"},
			"Siga a rua da vila para o lado contrário ao da capela: lá há cercados com animais."},
		{"Postes de luz", {"poste"}, "Na rua da vila há uma coisa nova que acende à noite."},
		{"Deslizamento", {"deslizamento"},
			"Na encosta do outro lado do rio, à esquerda da vila, a terra desceu de uma vez."},
	},
}
-- Hoje: duas marcas de 1925, quaisquer que sejam
local HOJE_PEDE = 2
local HOJE_NOME = {estrada_asfalto = "Traçado da estrada", rua = "Traçado da rua", ponte_velha = "Ponte de madeira"}
local HOJE_DICAS = {
	"Entre os prédios, uma construção da vila de 1925 continua de pé, no fim da rua.",
	"Duas pontes cruzam o rio. Uma delas é de madeira.",
	"A estrada de hoje passa pelo mesmo caminho da trilha de 1890.",
}
A.LISTA_EPOCA = LISTA

local function item_da_chave(e, chave)
	for i, it in ipairs(LISTA[e] or {}) do
		for _, k in ipairs(it[2]) do
			if k == chave then return i end
		end
	end
end

-- O que cada aluno já achou na época aberta: [nome] = {[item ou chave] = true}.
-- Fica só na memória e some quando outra época abre.
local achou = {}
local dicas_abertas = {}  -- [nome] = true
local paineis = {}        -- [nome] = {fundo, texto, fundo_d, texto_d}

local function quantos(t)
	local n = 0
	for _ in pairs(t or {}) do n = n + 1 end
	return n
end

local function total_da_epoca(e)
	return (e == 4) and HOJE_PEDE or #LISTA[e]
end

local function texto_lista(nome, e)
	local feito = achou[nome] or {}
	local L = {}
	local verde = "#9BE38A"
	if e == 4 then
		local n = quantos(feito)
		table.insert(L, ("%s: %d de %d"):format(A.serie == "em" and "Hoje" or "Vale hoje", math.min(n, HOJE_PEDE), HOJE_PEDE))
		local nomes = {}
		for chave in pairs(feito) do
			table.insert(nomes, HOJE_NOME[chave] or EL[chave][1])
		end
		table.sort(nomes)
		for i = 1, math.max(HOJE_PEDE, #nomes) do
			if nomes[i] then
				table.insert(L, core.colorize(verde, "[x] " .. nomes[i]))
			else
				table.insert(L, "[  ] " .. tx("marca_hoje") .. "?")
			end
		end
	else
		table.insert(L, ("Vale em %s: %d de %d"):format(ANO[e], quantos(feito), #LISTA[e]))
		for i, it in ipairs(LISTA[e]) do
			if feito[i] then
				table.insert(L, core.colorize(verde, "[x] " .. it[1]))
			else
				table.insert(L, "[  ] ?")
			end
		end
	end
	table.insert(L, "")
	table.insert(L, tx("rodape"))
	return table.concat(L, "\n")
end

local function texto_dicas(nome, e)
	local feito = achou[nome] or {}
	local L = {tx("titulo_dicas")}
	local n = 0
	if e == 4 then
		if quantos(feito) < HOJE_PEDE then
			for _, d in ipairs(HOJE_DICAS) do
				table.insert(L, "- " .. d)
			end
			n = #HOJE_DICAS
		end
	else
		-- no máximo três dicas de cada vez, para a caixa caber na tela
		for i, it in ipairs(LISTA[e]) do
			if not feito[i] and n < 3 then
				table.insert(L, "- " .. it[3])
				n = n + 1
			end
		end
	end
	if n == 0 then table.insert(L, tx("tudo")) end
	table.insert(L, "")
	table.insert(L, tx("fechar_dicas"))
	return table.concat(L, "\n")
end

local function painel_apagar(player)
	local nome = player:get_player_name()
	for _, id in pairs(paineis[nome] or {}) do player:hud_remove(id) end
	paineis[nome] = nil
end

-- Caixa presa na lateral (lado = 1 à direita, -1 à esquerda), com o topo em y
local function caixa_lateral(player, txt, lado, y, max_letras, max_pct)
	local t, w, alt, _, pad = A.medir(player, txt, 1.2, max_letras, max_pct)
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
		text = t, number = 0xFFFFFF, size = {x = 1.2, y = 1.2}, style = 1, z_index = 11,
	})
	return fundo, texto
end

-- Refaz a lista (e as dicas, se abertas) do jogador na época aberta
local function painel_mostrar(player)
	painel_apagar(player)
	local e = tonumber(A.epoca)
	if A.etapa ~= A.EPOCA or not e then return end
	local nome = player:get_player_name()
	local p = {}
	p.fundo, p.texto = caixa_lateral(player, texto_lista(nome, e), 1, 0.45, 30, 30)
	if dicas_abertas[nome] then
		p.fundo_d, p.texto_d = caixa_lateral(player, texto_dicas(nome, e), -1, 0.45, 36, 34)
	end
	paineis[nome] = p
end
A.painel_epoca_mostrar = painel_mostrar
table.insert(A.ao_redimensionar, function(player)
	if paineis[player:get_player_name()] then painel_mostrar(player) end
end)

function A.dicas_trocar(player)
	local nome = player:get_player_name()
	if A.etapa ~= A.EPOCA or not tonumber(A.epoca) then
		A.retorno(player, "As dicas valem na linha do tempo.")
		return
	end
	dicas_abertas[nome] = not dicas_abertas[nome] or nil
	painel_mostrar(player)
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

-- Ao sair da linha do tempo (outro trecho, /etapa 0, /restaurar), a lista some
local passo_lista = 0
core.register_globalstep(function(dtime)
	passo_lista = passo_lista + dtime
	if passo_lista < 1 then return end
	passo_lista = 0
	if A.etapa == A.EPOCA and tonumber(A.epoca) then return end
	for nome in pairs(paineis) do
		local p = core.get_player_by_name(nome)
		if p then painel_apagar(p) else paineis[nome] = nil end
	end
	dicas_abertas = {}
end)

----------------------------------------------------------------------
-- Luneta nas épocas
----------------------------------------------------------------------
local function contar(e, certo)
	local v = A.num.epocas[e] or {0, 0, 0}
	A.num.epocas[e] = v
	if certo then v[1] = v[1] + 1 else v[2] = v[2] + 1 end
end

-- Marca o item na lista do aluno e devolve a frase sobre o que falta
local function marcar(player, e, chave)
	local nome = player:get_player_name()
	achou[nome] = achou[nome] or {}
	local feito = achou[nome]
	local marca = (e == 4) and chave or item_da_chave(e, chave)
	local novo = marca and not feito[marca]
	local antes = quantos(feito)
	if novo then feito[marca] = true end
	local total = total_da_epoca(e)
	local n = quantos(feito)
	if novo and antes < total and n >= total then
		if e == 4 then
			A.num.hoje[3] = A.num.hoje[3] + 1
		else
			local v = A.num.epocas[e]
			v[3] = (v[3] or 0) + 1
		end
	end
	painel_mostrar(player)
	if n >= total then
		local fim = (e == 4) and tx("duas") or tx("tudo")
		return novo and fim or (tx("ja_achou") .. "\n" .. fim), novo
	end
	local falta = total - n
	local f = (falta == 1) and (tx("falta1") or tx("falta"):format(1)) or tx("falta"):format(falta)
	return (novo and "" or (tx("ja_achou") .. " ")) .. f, novo
end

function A.luneta_epoca(player, pos, nome_no)
	local e = tonumber(A.epoca) or (A.epoca == "fim" and 4) or nil
	local k = pos and V.copia(pos.x)
	if not e or not k or k < 1 or k > 4 then
		A.retorno(player, tx("vago"))
		return false
	end
	local chave = A.classificar_epoca(pos, nome_no, k)
	if chave == "mirante" then
		A.retorno(player, tx("mirante"))
		return true, chave, nil, nil
	end
	local el = chave and EL[chave]
	if not el then
		A.retorno(player, tx("vago"))
		return false
	end
	local texto = (A.serie == "em") and el[4] or el[3]
	local ano = el[2]
	if A.epoca == "fim" then
		A.retorno(player, texto, 9)
		return true, chave, ano, nil
	end
	local certo, extra
	if e <= 3 then
		certo = (ano == e)
		if certo then
			extra = ""
		elseif ano == 0 then
			extra = (e == 1) and tx("e1_nat") or tx("antes_nat"):format(ANO[e])
		elseif ano < e then
			extra = tx("antes_cult"):format(ANO[e], ANO[e])
		else
			extra = tx("vago")
		end
		contar(e, certo)
	else
		certo = ano ~= 0 and (ano <= 2 or el.antigo == true)
		if certo then
			A.num.hoje[1] = A.num.hoje[1] + 1
			extra = tx("marca")
		else
			A.num.hoje[2] = A.num.hoje[2] + 1
			extra = (ano == 0) and tx("hoje_nat") or tx("hoje_nova"):format(ANO[ano])
		end
	end
	if certo then
		local falta = marcar(player, e, chave)
		local primeira = (e == 1) and tx("nova1") or (e <= 3) and tx("nova"):format(ANO[e]) or extra
		A.retorno(player, texto .. "\n" .. primeira .. " " .. falta, 9)
	else
		A.retorno(player, texto .. "\n" .. extra, 9)
	end
	log(("luneta na época %d em %s: %s (%s)"):format(e, core.pos_to_string(pos), chave, certo and "certo" or "outro"))
	return true, chave, ano, certo
end

----------------------------------------------------------------------
-- Pergunta final: o tempo da natureza e o tempo das pessoas
----------------------------------------------------------------------
local respondeu = nil

local function formspec_tempo()
	return table.concat({
		"formspec_version[6]size[13,7.6]",
		"style_type[label;font_size=*1.3;font=bold]",
		"label[0.5,0.8;", core.formspec_escape(tx("pergunta")), "]",
		"style_type[button_exit;font_size=*1.15;textcolor=#FFFFFF]",
		"style[v;bgcolor=#2E8B57]style[c;bgcolor=#C46A00]style[i;bgcolor=#4F6D8F]",
		"button_exit[0.5,1.6;12,1.5;v;", core.formspec_escape(tx("op_v")), "]",
		"button_exit[0.5,3.3;12,1.5;c;", core.formspec_escape(tx("op_c")), "]",
		"button_exit[0.5,5.0;12,1.5;i;", core.formspec_escape(tx("op_i")), "]",
		"label[0.5,7.0;", core.formspec_escape(tx("toque")), "]",
	})
end

function A.responder_tempo(player, op)
	if not respondeu then return end
	local nome = player:get_player_name()
	if respondeu[nome] then return end
	respondeu[nome] = true
	A.num.tempo = A.num.tempo or {v = 0, c = 0, i = 0}
	A.num.tempo[op] = A.num.tempo[op] + 1
	A.retorno(player, tx("r_" .. op), 15)
	A.frase_de(player, CONCLUSAO)
end

core.register_on_player_receive_fields(function(player, formname, fields)
	if formname ~= "vale_paisagem:tempo" then return end
	for _, o in ipairs({"v", "c", "i"}) do
		if fields[o] then A.responder_tempo(player, o) break end
	end
	return true
end)

----------------------------------------------------------------------
-- Abrir uma época
----------------------------------------------------------------------
local function ao_mirante_da_epoca(e)
	local y = V.MIRANTE.y or 0
	for i, p in ipairs(core.get_connected_players()) do
		local dx = ((i - 1) % 3 - 1) * 1.6
		local dz = (floor((i - 1) / 3) % 3 - 1) * 1.6
		p:set_pos({x = V.MIRANTE.x + e * V.COPIA + dx, y = y + 0.5, z = V.MIRANTE.z + dz})
		p:set_look_horizontal(math.pi / 2)
		-- um pouco para baixo: a vila e a capela ficam abaixo da caixa da frase
		p:set_look_vertical(0.3)
	end
end

function A.abrir_epoca(qual)
	local n = tonumber(qual)
	if not (n == 1 or n == 2 or n == 3 or n == 4 or qual == "fim") then
		return false, "Use /epoca 1, 2, 3, 4 ou fim."
	end
	if not V.epocas_prontas then
		return false, "As épocas ainda estão sendo montadas. Tente de novo em um minuto."
	end
	if A.etapa ~= A.EPOCA then
		local tiradas = A.tirar_bandeiras(A.EPOCA)
		if tiradas > 0 then log(("linha do tempo: %d bandeiras do trecho anterior tiradas"):format(tiradas)) end
		A.etapa = A.EPOCA
		A.pergunta = nil
		A.parada = nil
		A.dar_ferramentas(A.EPOCA)
	end
	A.epoca = n or "fim"
	achou = {}
	dicas_abertas = {}
	for _, p in ipairs(core.get_connected_players()) do A.zoom_desligar(p) end
	A.frase_todos(A.frase_epoca())
	for _, p in ipairs(core.get_connected_players()) do A.retorno(p, "") end
	if n then
		respondeu = nil
		ao_mirante_da_epoca(n)
		for _, p in ipairs(core.get_connected_players()) do painel_mostrar(p) end
		return true, ("Época %d (%s): todos no mirante, com a luneta."):format(n, ANO[n])
	end
	respondeu = {}
	A.num.tempo = A.num.tempo or {v = 0, c = 0, i = 0}
	for _, p in ipairs(core.get_connected_players()) do
		core.show_formspec(p:get_player_name(), "vale_paisagem:tempo", formspec_tempo())
	end
	return true, "Pergunta final aberta; quem responde vê a conclusão do caderno."
end

----------------------------------------------------------------------
-- Painel
----------------------------------------------------------------------
function A.painel_epocas()
	local L = {"LINHA DO TEMPO (achou algo desta época / outro)"}
	local algum = false
	for e = 1, 3 do
		local v = A.num.epocas[e]
		if v then
			algum = true
			table.insert(L, ("  %s: %d / %d, alunos com a lista completa %d"):format(ANO[e], v[1], v[2], v[3] or 0))
		end
	end
	local h = A.num.hoje
	if h[1] + h[2] > 0 then
		algum = true
		table.insert(L, ("  hoje: cliques em marcas de 1925 %d, outros cliques %d, alunos que acharam duas %d")
			:format(h[1], h[2], h[3]))
	end
	local t = A.num.tempo
	if t then
		algum = true
		table.insert(L, ("  pergunta final (vale / cidade / iguais): %d / %d / %d   (resposta: vale)")
			:format(t.v, t.c, t.i))
	end
	if not algum then table.insert(L, "  nenhuma época aberta") end
	return L
end

----------------------------------------------------------------------
-- Comandos
----------------------------------------------------------------------
core.register_chatcommand("epoca", {
	params = "<1|2|3|4|fim>",
	description = "Linha do tempo: leva a turma ao vale de 1890, 1925, 1975 ou de hoje; fim abre a pergunta final",
	privs = {professor = true},
	func = function(_, param)
		return A.abrir_epoca((param or ""):lower())
	end,
})

-- Teste: responde a pergunta final como se fosse o jogador do comando
core.register_chatcommand("teste_tempo", {
	params = "<v|c|i>",
	description = "Teste: responde a pergunta final da linha do tempo",
	privs = {professor = true},
	func = function(nome, param)
		if not respondeu then return false, "A pergunta final não está aberta." end
		if param ~= "v" and param ~= "c" and param ~= "i" then return false, "Use v, c ou i." end
		respondeu[nome] = nil
		core.close_formspec(nome, "vale_paisagem:tempo")
		A.responder_tempo(core.get_player_by_name(nome), param)
		return true, "Resposta registrada: " .. param
	end,
})

-- Teste: varre a cópia de cada época (o bloco de cima de cada coluna)
-- e diz, para cada item da lista, se há algum bloco que a luneta classifica nele
core.register_chatcommand("teste_lista", {
	description = "Teste: confere se cada item da lista de cada época existe na cópia do vale",
	privs = {professor = true},
	func = function()
		local AR = V.AREA
		local saida = {}
		for e = 1, 4 do
			local ox = e * V.COPIA
			local vm = core.get_voxel_manip()
			local p1, p2 = vm:read_from_map({x = AR.x1 + ox, y = -10, z = AR.z1}, {x = AR.x2 + ox, y = 90, z = AR.z2})
			local area = VoxelArea(p1, p2)
			local dados = vm:get_data()
			local ar = core.get_content_id("air")
			local achados = {}
			for z = AR.z1, AR.z2 do
				for x = AR.x1, AR.x2 do
					for y = 90, -10, -1 do
						local c = dados[area:index(x + ox, y, z)]
						if c ~= ar then
							local nome = core.get_name_from_content_id(c)
							local chave = A.classificar_epoca({x = x + ox, y = y, z = z}, nome, e)
							if chave and not achados[chave] then achados[chave] = {x = x + ox, y = y, z = z} end
							break
						end
					end
				end
			end
			if e <= 3 then
				for _, it in ipairs(LISTA[e]) do
					local onde
					for _, k in ipairs(it[2]) do onde = onde or achados[k] end
					table.insert(saida, ("%s %s: %s"):format(ANO[e], it[1], onde and core.pos_to_string(onde) or "NÃO ACHADO"))
				end
			else
				for _, k in ipairs({"capela", "ponte_velha", "estrada_asfalto", "rua", "pasto"}) do
					table.insert(saida, ("hoje %s: %s"):format(k, achados[k] and core.pos_to_string(achados[k]) or "NÃO ACHADO"))
				end
			end
		end
		for _, l in ipairs(saida) do log("teste_lista " .. l) end
		return true, table.concat(saida, "\n")
	end,
})

-- Teste: abre ou fecha as dicas do jogador do comando
core.register_chatcommand("teste_dicas", {
	description = "Teste: abre ou fecha as dicas da linha do tempo",
	privs = {professor = true},
	func = function(nome)
		A.dicas_trocar(core.get_player_by_name(nome))
		return true, dicas_abertas[nome] and "Dicas abertas." or "Dicas fechadas."
	end,
})

-- Quem entra no meio da linha do tempo vai para a época aberta, com a luneta
core.register_on_joinplayer(function(player)
	if A.etapa ~= A.EPOCA then return end
	core.after(1.2, function()
		if not player:is_player() then return end
		local inv = player:get_inventory()
		inv:set_list("main", {})
		inv:add_item("main", "vale_paisagem:luneta")
		inv:add_item("main", "vale_paisagem:dicas")
		local e = tonumber(A.epoca) or 4
		player:set_pos({x = V.MIRANTE.x + e * V.COPIA, y = (V.MIRANTE.y or 0) + 0.5, z = V.MIRANTE.z})
		player:set_look_horizontal(math.pi / 2)
		painel_mostrar(player)
	end)
end)

core.register_on_leaveplayer(function(player)
	local nome = player:get_player_name()
	achou[nome] = nil
	dicas_abertas[nome] = nil
	paineis[nome] = nil
	if respondeu then respondeu[nome] = nil end
end)
