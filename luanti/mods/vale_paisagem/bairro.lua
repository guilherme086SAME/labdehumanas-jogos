-- O terreno vira bairro (P-6.5-L4). Página de design: notas/design/luanti-o-terreno-vira-bairro.md
--
-- Uma oitava cópia do vale (x = 7000), montada como o vale da aula, tem ao norte da
-- vila um terreno de terra plano com 10 lotes (5 de cada lado de uma trilha que
-- continua a rua da vila). O professor chama um agente por vez (/agente moradores,
-- estado, empresa, movimento; no EM, promotor e proprietario) e o aluno constrói o
-- que aquele agente faz. A lista mostra o que cada agente mudou, com quantos
-- toques, o preço do m² (ilustrativo) e as famílias. No fim, a pergunta final.
--
-- Tudo o que muda no mapa durante a atividade passa por A.guardar_e_por: o
-- /restaurar devolve o terreno vazio. Nenhum nome de aluno é guardado.

local V = vale_paisagem
local A = V.ativ
local armazem = core.get_mod_storage()
local floor, max, sqrt = math.floor, math.max, math.sqrt

local function log(msg)
	core.log("action", "[vale_paisagem] " .. msg)
end

local K = 7                 -- número da cópia do vale
local OX = K * V.COPIA      -- deslocamento em x
A.BAIRRO = 50               -- etapa interna da atividade
V.EXTRAS_EPOCA[K] = {}      -- sem pinheiral nem clareira: o terreno fica ao lado da vila
local VERSAO = 1

local function existe(...)
	for _, n in ipairs({...}) do
		if core.registered_nodes[n] then return n end
	end
end
local function perfil(x, z) return V.perfil(x, z) end
local function W(x, y, z) return {x = x + OX, y = y, z = z} end
local function suave(t)
	if t <= 0 then return 0 end
	if t >= 1 then return 1 end
	return t * t * (3 - 2 * t)
end

----------------------------------------------------------------------
-- O terreno e os lotes (coordenadas locais da cópia)
----------------------------------------------------------------------
local PL = {x1 = -70, x2 = -32, z1 = 72, z2 = 134, y = 17}
local RUA = {x1 = -52, x2 = -50, z1 = 70, z2 = 134} -- continua a rua da vila (V.RUA_X)
local LOTES = {}
for i = 1, 5 do
	local z1 = 74 + (i - 1) * 12
	LOTES[i] = {n = i, x1 = -67, x2 = -56, z1 = z1, z2 = z1 + 10, fx = 1}      -- oeste, frente para leste
	LOTES[i + 5] = {n = i + 5, x1 = -46, x2 = -35, z1 = z1, z2 = z1 + 10, fx = -1} -- leste, frente para oeste
end
A.BAIRRO_LOTES = LOTES
local AREA_LOTE = 12 * 11
local RUA_M = RUA.z2 - RUA.z1 + 1
-- casas das famílias que saem (EM), na encosta oeste, acima do bairro
local ENCOSTA = {{x = -80, z = 98}, {x = -81, z = 112}}

-- u = metros da frente do lote para o fundo; v = metros ao longo do lote (para o norte)
local function LP(l, u, v)
	return (l.fx == 1) and (l.x2 - u) or (l.x1 + u), l.z1 + v
end

local function lote_em(lx, z)
	for _, l in ipairs(LOTES) do
		if lx >= l.x1 - 1 and lx <= l.x2 + 1 and z >= l.z1 - 1 and z <= l.z2 + 1 then return l end
	end
end

local function vizinhos(n)
	local L = {}
	local lado = (n <= 5) and 0 or 5
	local i = n - lado
	if i > 1 then table.insert(L, n - 1) end
	if i < 5 then table.insert(L, n + 1) end
	table.insert(L, (lado == 0) and n + 5 or n - 5)
	return L
end

----------------------------------------------------------------------
-- Montagem da cópia: aplainar o terreno, trilha e estacas dos lotes
----------------------------------------------------------------------
local GRAMA = "mcl_core:dirt_with_grass"
local TERRA = "mcl_core:coarse_dirt"
local TRILHA = "mcl_core:grass_path"
local CERCA = "mcl_fences:oak_fence"

local function setn(x, y, z, nome, p2)
	core.set_node(W(x, y, z), {name = nome, param2 = p2 or 0})
end

local function aplainar()
	local M = 8
	for z = PL.z1 - M, PL.z2 + M do
		for x = PL.x1 - M, PL.x2 + M do
			local H, zona = perfil(x, z)
			if zona ~= "vila" and zona ~= "rio" then
				local ox = max(PL.x1 - x, 0, x - PL.x2)
				local oz = max(PL.z1 - z, 0, z - PL.z2)
				local f = sqrt(ox * ox + oz * oz)
				if f <= M then
					local b = suave(f / M)
					local alvo = floor(PL.y * (1 - b) + H * b + 0.5)
					for y = alvo + 1, max(H, alvo) + 28 do
						local p = W(x, y, z)
						if core.get_node(p).name ~= "air" then core.set_node(p, {name = "air"}) end
					end
					for y = H + 1, alvo - 1 do setn(x, y, z, "mcl_core:dirt") end
					setn(x, alvo, z, GRAMA, 0)
				end
			end
		end
	end
	-- a trilha de terra que continua a rua da vila
	for z = RUA.z1, RUA.z2 do
		for x = RUA.x1, RUA.x2 do
			if z > V.VILA.z2 then setn(x, PL.y, z, TRILHA) end
		end
	end
	-- lotes: chão de terra, estacas nos cantos e a placa com o número, virada para a trilha
	for _, l in ipairs(LOTES) do
		for x = l.x1, l.x2 do
			for z = l.z1, l.z2 do setn(x, PL.y, z, TERRA) end
		end
		for _, c in ipairs({{0, 0}, {0, 10}, {11, 0}, {11, 10}}) do
			local x, z = LP(l, c[1], c[2])
			setn(x, PL.y + 1, z, CERCA)
		end
		local x, z = LP(l, 0, 5)
		V.placa_em(W(x, PL.y + 1, z), l.fx, 0, "LOTE " .. l.n)
	end
end

local function construir_copia()
	local AR = V.AREA
	local t0 = os.clock()
	log("bairro: gerando a cópia do vale com o terreno vazio...")
	core.emerge_area({x = AR.x1 - 16 + OX, y = V.FUNDO, z = AR.z1 - 16}, {x = AR.x2 + 16 + OX, y = 120, z = AR.z2 + 16},
		function(_, _, faltam)
			if faltam > 0 then return end
			core.after(0.5, function()
				if not V.construir_epoca(K, 3) then return end
				aplainar()
				armazem:set_int("bairro", VERSAO)
				V.bairro_pronto = true
				log(("bairro: terreno pronto em %.1f s"):format(os.clock() - t0))
			end)
		end)
end

local esperando = 0
core.register_globalstep(function(dtime)
	if V.bairro_pronto or V.bairro_montando then return end
	esperando = esperando + dtime
	if esperando < 2 then return end
	esperando = 0
	if not (V.epocas_prontas and V.alagamento_pronto) then return end
	if armazem:get_int("bairro") == VERSAO then
		V.bairro_pronto = true
		return
	end
	V.bairro_montando = true
	construir_copia()
end)

----------------------------------------------------------------------
-- Estado da atividade (só na memória)
----------------------------------------------------------------------
local AGENTES = {"moradores", "estado", "empresa", "movimento", "promotor", "proprietario"}
local SO_EM = {promotor = true, proprietario = true}
local PRECO_INICIAL = 80
local S = {}
local function zerar()
	S.passo = nil        -- nil (terreno vazio), um dos AGENTES ou "fim"
	S.lotes = {}         -- [n] = {uso = "casa"|"praca"|..., agente = ...}
	S.rua = false
	S.casas, S.praca, S.escola, S.mercado, S.estac = 0, nil, nil, nil, nil
	S.apoio, S.napoio, S.faixa, S.posto = {}, 0, false, nil
	S.compras, S.venda, S.saiu = 0, nil, 0
	S.preco = PRECO_INICIAL
	S.ag = {}
	for _, a in ipairs(AGENTES) do S.ag[a] = {lotes = 0, toques = 0} end
	S.resposta, S.votos = nil, nil
end
zerar()
A.bairro = S

local function familias() return S.casas - S.compras end

----------------------------------------------------------------------
-- Textos
----------------------------------------------------------------------
local TX = {
	["6"] = {
		vazio = "Um terreno vazio ao lado da vila. Ninguém mora aqui ainda. Espere o professor chamar o primeiro agente.",
		moradores = "Agora você faz o papel dos moradores. Construa 3 casas e uma praça: clique no chão de um lote livre.",
		estado = "Agora você é o Estado (a prefeitura). Abra a rua (clique na trilha) e faça a escola num lote livre.",
		empresa = "Agora você é uma empresa. Abra o mercado num lote ao lado da praça. Depois, escolha onde fica o estacionamento.",
		movimento = "Agora você é o movimento dos moradores. O bairro quer um posto de saúde: junte o apoio das 3 casas e leve a faixa à escola.",
		pergunta = "O que o bairro mostra?",
		op_a = "Muita gente muda o lugar, mas cada um com um poder diferente",
		op_b = "O governo decide como cada rua e cada bairro vai ser",
		op_c = "As mudanças são boas para todos que moram no bairro",
		op_d = "Só quem constrói muda o espaço",
		r_a = "Certo. Todos mudaram o terreno, mas não do mesmo jeito: o Estado e a empresa mudaram muito com poucos toques.",
		r_b = "O Estado abriu a rua, mas as casas são dos moradores, o mercado é da empresa e o posto veio da luta do movimento.",
		r_c_praca = "Nem todos ganharam: quem jogava bola e descansava na praça perdeu o espaço para o estacionamento.",
		r_c_lote = "Nem sempre. Se o estacionamento fosse na praça, quem usava a praça perderia o espaço.",
		r_d = "O movimento não construiu nada, e o posto existe porque ele reivindicou.",
		conclusao = "Muita gente muda o lugar, mas cada um com um poder diferente.",
		casa_ok = "Casa pronta no lote %d (%d de 3). Cada casa muda um lote: os moradores constroem casas e organizam o bairro.",
		praca_ok = "A praça está pronta no lote %d: um campinho com bancos. Os moradores cuidam do bairro.",
		moradores_fim = "Os moradores mudaram o terreno devagar, lote por lote. Espere o professor.",
		rua_ok = "Operários asfaltaram a rua inteira de uma vez: %d m. O preço do m² subiu para R$ %d (ilustrativo).",
		escola_ok = "Pedreiros levantaram a escola no lote %d. O Estado constrói estradas, escolas e hospitais.",
		estado_fim = "Os moradores mudaram o bairro devagar, casa por casa. A rua mudou tudo de uma vez.",
		mercado_ok = "Trabalhadores abriram o mercado no lote %d. As empresas instalam lojas e fábricas. "
			.. "Agora: o estacionamento vai na praça ou num lote livre?",
		mercado_longe = "O mercado quer ficar onde as pessoas passam: escolha um lote livre ao lado da praça.",
		estac_antes = "Primeiro o mercado: clique num lote livre ao lado da praça.",
		estac_praca = "Quem estaciona ganha. Quem jogava bola e descansava ali perdeu um espaço público.",
		estac_lote = "A praça ficou. O estacionamento ficou mais longe, e o bairro manteve o espaço de todos.",
		apoio_ok = "Esta família apoia o posto de saúde (%d de 3).",
		apoio_ja = "Esta família já apoiou. Vá às outras casas.",
		apoio_so_casa = "O apoio vem das famílias: clique na porta de uma casa.",
		faixa_cedo = "Sozinho, ninguém ouve. Junte antes o apoio das 3 casas (clique na porta de cada uma).",
		faixa_longe = "Leve a faixa até a escola: clique no lote dela.",
		faixa_ok = "O movimento não levantou nenhuma parede, mas o posto existe porque os moradores se juntaram e reivindicaram. "
			.. "O Estado atendeu: lote %d.",
		sem_lote = "Não sobrou lote livre para o posto.",
		ocupado = "Este lote já está ocupado. Escolha um lote livre.",
		fora = "Clique no chão de um lote (as placas LOTE 1 a 10 mostram onde ficam).",
		rua_longe = "Clique na trilha de terra no meio do terreno.",
		rua_ja = "A rua já está asfaltada.",
		nao_agora = "Esta peça não vale agora. Espere o professor.",
		ja_feito = "Você já fez tudo deste agente. Espere o professor.",
	},
	em = {
		vazio = "Terra à espera: um lote vazio ao lado da vila. Aguarde o professor chamar o primeiro agente.",
		moradores = "Agente: moradores. Construa 3 casas e uma praça nos lotes livres.",
		estado = "Agente: Estado. Implante a infraestrutura: asfalte a rua (clique na trilha) e construa a escola num lote livre.",
		empresa = "Agente: empresa. Instale o mercado num lote vizinho à praça e decida onde fica o estacionamento.",
		movimento = "Agente: movimento social. Reivindique um posto de saúde: reúna o apoio das 3 casas e leve a faixa à escola.",
		promotor = "Agente: promotor imobiliário. Compre 2 casas (clique nelas) e erga edifícios no lugar.",
		proprietario = "Agente: proprietário fundiário. Cerque um lote livre, ponha à venda e não construa nada.",
		pergunta = "O que a produção deste bairro mostra?",
		op_a = "Poderes desiguais: a valorização pode expulsar quem já morava ali",
		op_b = "Todos os agentes têm o mesmo poder, pois todos votam",
		op_c = "A valorização imobiliária beneficia todos os moradores",
		op_d = "A técnica define sozinha a direção das mudanças",
		r_a = "Certo. Os agentes têm recursos e capacidades de decisão desiguais, e a valorização expulsou famílias antigas.",
		r_b = "O voto não iguala o poder: o promotor comprou casas e o proprietário do lote lucrou sem construir.",
		r_c_praca = "A valorização expulsou quem pagava aluguel, e a praça virou estacionamento: houve quem perdesse.",
		r_c_lote = "A valorização expulsou quem pagava aluguel: famílias antigas foram para a encosta.",
		r_d = "A rua asfaltada é técnica, mas quem decidiu onde e para quem foram os agentes, com poderes diferentes.",
		conclusao = "Muita gente muda o lugar, mas cada um com um poder diferente. "
			.. "A produção do espaço é também produção de desigualdades.",
		casa_ok = "Casa no lote %d (%d de 3): os moradores produzem o espaço no cotidiano, casa por casa.",
		rua_ok = "Infraestrutura: %d m de rua asfaltada de uma vez. O m² passou a R$ %d (valores ilustrativos).",
		escola_ok = "Escola no lote %d: o Estado intervém com equipamentos públicos.",
		estac_praca = "O espaço público virou estacionamento: a empresa ganha, quem usava a praça perde.",
		faixa_ok = "Ação coletiva: o movimento disputou um equipamento público e o Estado atendeu. Posto no lote %d.",
		compra_ok = "Edifício de 4 andares no lote %d. A infraestrutura valorizou a terra: "
			.. "quem pagava aluguel saiu. Famílias antigas que ficaram: %d de 3.",
		encosta = "A família que saiu foi morar na encosta sem mata, onde a terra é mais barata e o risco de deslizamento é maior.",
		compra_so_casa = "O promotor compra casas: clique numa casa dos moradores.",
		cerca_ok = "O lote %d valorizou sem nenhuma obra, com a rua, a escola e o mercado que os outros fizeram. Vale R$ %s.",
	},
}
local function tx(c)
	return TX[A.serie][c] or TX["6"][c] or TX.em[c] or c
end

local function milhar(n)
	local s = tostring(floor(n))
	local r
	repeat
		s, r = s:gsub("^(%d+)(%d%d%d)", "%1.%2")
	until r == 0
	return s
end

----------------------------------------------------------------------
-- Construções (todas restauráveis)
----------------------------------------------------------------------
local TABUA = "mcl_trees:wood_oak"
local TRONCO = existe("mcl_trees:tree_oak", "mcl_core:tree")
local FOLHAS = existe("mcl_trees:leaves_oak", "mcl_core:leaves")
local PEDRA = "mcl_core:cobble"
local VIDRO = "mcl_core:glass"
local BRANCO = "mcl_colorblocks:concrete_white"
local CINZA = "mcl_colorblocks:concrete_grey"
local PRATA = "mcl_colorblocks:concrete_silver"
local ASFALTO = "mcl_colorblocks:concrete_black"
local TIJOLO = "mcl_core:brick_block"
local TELHA = existe("mcl_stairs:slab_brick_block", "mcl_core:brick_block")
local BANCO = existe("mcl_stairs:slab_wood_oak", "mcl_stairs:slab_oak", TABUA)
local FLOR = existe("mcl_flowers:poppy", "mcl_flowers:dandelion")
local VERMELHO = "mcl_wool:red"
local VERDE_LA = "mcl_wool:green"
local LA_BRANCA = "mcl_wool:white"
local Y = PL.y

local function por(x, y, z, nome)
	local p = W(x, y, z)
	if A.ler(p).name == nome then return end
	A.guardar_e_por(p, nome)
end
local function porL(l, u, v, y, nome)
	local x, z = LP(l, u, v)
	por(x, y, z, nome)
end
local function placaL(l, u, v, y, texto)
	local x, z = LP(l, u, v)
	por(x, y, z, "air") -- guarda o bloco do lugar: o /restaurar tira a placa
	V.placa_em(W(x, y, z), l.fx, 0, texto)
end

-- limpa o volume do lote acima do chão e troca o chão
local function limpar_lote(l, chao, ate)
	for u = 0, 11 do
		for v = 0, 10 do
			for y = Y + 1, ate or (Y + 8) do porL(l, u, v, y, "air") end
			if chao then porL(l, u, v, Y, chao) end
		end
	end
end

-- caixa de paredes com porta na frente; janelas nas alturas dadas
local function predio(l, u1, u2, v1, v2, y1, y2, parede, teto, janelas, porta_v)
	for u = u1, u2 do
		for v = v1, v2 do
			local borda = u == u1 or u == u2 or v == v1 or v == v2
			for y = y1, y2 do
				local bloco = "air"
				if borda then
					bloco = parede
					local canto = (u == u1 or u == u2) and (v == v1 or v == v2)
					if janelas[y] and not canto and (u + v) % 2 == 0 then bloco = VIDRO end
					if u == u1 and v == porta_v and y <= y1 + 1 then bloco = "air" end
				end
				porL(l, u, v, y, bloco)
			end
			porL(l, u, v, y2 + 1, teto)
		end
	end
end

local CONSTROI = {}
function CONSTROI.casa(l)
	limpar_lote(l, GRAMA)
	predio(l, 3, 7, 3, 7, Y + 1, Y + 3, TABUA, TELHA, {[Y + 2] = true}, 5)
	for u = 0, 2 do porL(l, u, 5, Y, TRILHA) end
end
function CONSTROI.praca(l)
	limpar_lote(l, GRAMA)
	-- campinho: duas traves de cerca
	for _, v in ipairs({1, 9}) do
		for u = 5, 7 do porL(l, u, v, Y + 2, CERCA) end
		porL(l, 5, v, Y + 1, CERCA)
		porL(l, 7, v, Y + 1, CERCA)
	end
	porL(l, 1, 3, Y + 1, BANCO)
	porL(l, 1, 7, Y + 1, BANCO)
	for y = Y + 1, Y + 3 do porL(l, 10, 9, y, TRONCO) end
	for du = -1, 1 do
		for dv = -1, 1 do
			porL(l, 10 + du, 9 + dv, Y + 4, FOLHAS)
			if du == 0 or dv == 0 then porL(l, 10 + du, 9 + dv, Y + 5, FOLHAS) end
		end
	end
	for v = 1, 3 do porL(l, 10, v, Y + 1, FLOR) end
	placaL(l, 0, 2, Y + 1, "PRAÇA")
end
function CONSTROI.escola(l)
	limpar_lote(l, PRATA)
	predio(l, 2, 9, 1, 9, Y + 1, Y + 6, BRANCO, CINZA, {[Y + 2] = true, [Y + 5] = true}, 5)
	placaL(l, 0, 3, Y + 1, "ESCOLA")
end
function CONSTROI.mercado(l)
	limpar_lote(l, PRATA)
	predio(l, 2, 8, 1, 9, Y + 1, Y + 4, TIJOLO, CINZA, {[Y + 2] = true, [Y + 3] = true}, 5)
	placaL(l, 0, 3, Y + 1, "MERCADO")
end
function CONSTROI.estacionamento(l)
	limpar_lote(l, ASFALTO)
	for _, v in ipairs({2, 5, 8}) do
		for u = 4, 10 do porL(l, u, v, Y, BRANCO) end
	end
	placaL(l, 0, 1, Y + 1, "ESTACIONAMENTO")
end
function CONSTROI.posto(l)
	limpar_lote(l, PRATA)
	predio(l, 2, 8, 1, 9, Y + 1, Y + 4, BRANCO, CINZA, {}, 4)
	-- cruz vermelha na parede da frente
	for _, c in ipairs({{6, Y + 3}, {7, Y + 3}, {8, Y + 3}, {7, Y + 2}, {7, Y + 4}}) do porL(l, 2, c[1], c[2], VERMELHO) end
	placaL(l, 0, 2, Y + 1, "POSTO DE SAÚDE")
end
function CONSTROI.edificio(l)
	limpar_lote(l, PRATA, Y + 6)
	local jan = {}
	for y = Y + 2, Y + 13, 3 do jan[y] = true end
	predio(l, 2, 9, 1, 9, Y + 1, Y + 14, PRATA, CINZA, jan, 5)
end
function CONSTROI.venda(l)
	for u = 0, 11 do
		for v = 0, 10 do
			if u == 0 or u == 11 or v == 0 or v == 10 then porL(l, u, v, Y + 1, CERCA) end
		end
	end
	placaL(l, 1, 5, Y + 1, "VENDE-SE")
end

local function apoio_na_porta(l)
	porL(l, 2, 4, Y + 1, CERCA)
	porL(l, 2, 4, Y + 2, VERDE_LA)
end

local function faixa(l)
	for _, v in ipairs({2, 8}) do
		for y = Y + 1, Y + 3 do porL(l, 0, v, y, CERCA) end
	end
	for v = 2, 8 do porL(l, 0, v, Y + 4, LA_BRANCA) end
	placaL(l, 0, 5, Y + 1, "QUEREMOS UM POSTO DE SAÚDE")
end

local function asfaltar()
	for z = RUA.z1, RUA.z2 do
		for x = RUA.x1 - 1, RUA.x2 + 1 do
			local borda = x < RUA.x1 or x > RUA.x2
			if z > V.VILA.z2 or not borda then
				por(x, Y, z, borda and PRATA or ASFALTO)
				por(x, Y + 1, z, "air")
			end
		end
	end
end

-- casa pequena na encosta (EM): alicerce de pedra até o chão, mata tirada em volta
local function casa_na_encosta(c)
	local base = -999
	for dx = -1, 1 do
		for dz = -2, 2 do base = max(base, perfil(c.x + dx, c.z + dz) + 1) end
	end
	for dx = -4, 4 do
		for dz = -5, 5 do
			local H = perfil(c.x + dx, c.z + dz)
			for y = H + 1, H + 24 do
				local n = A.ler(W(c.x + dx, y, c.z + dz)).name
				if n ~= "air" then por(c.x + dx, y, c.z + dz, "air") end
			end
			-- encosta sem mata: terra exposta em volta
			por(c.x + dx, H, c.z + dz, TERRA)
		end
	end
	for dx = -1, 1 do
		for dz = -2, 2 do
			local x, z = c.x + dx, c.z + dz
			for y = perfil(x, z) + 1, base - 1 do por(x, y, z, PEDRA) end
			local borda = dx ~= 0 or dz == -2 or dz == 2
			local porta = dx == 1 and dz == 0
			for y = base, base + 1 do por(x, y, z, (borda and not porta) and TABUA or "air") end
			por(x, base + 2, z, TELHA)
		end
	end
	core.log("action", ("[vale_paisagem] bairro: casa na encosta em %d,%d,%d"):format(c.x, base, c.z))
end

----------------------------------------------------------------------
-- O toque do aluno
----------------------------------------------------------------------
local PRECO = {casa = 5, praca = 5, rua = 40, escola = 20, mercado = 15, posto = 10, edificio = 25}

local function usar_lote(l, uso, agente)
	S.lotes[l.n] = {uso = uso, agente = agente}
	S.ag[agente].lotes = S.ag[agente].lotes + 1
	S.preco = S.preco + (PRECO[uso] or 0)
	CONSTROI[uso](l)
end

local function lote_livre(l) return not S.lotes[l.n] end

local function feito_agente(a)
	if a == "moradores" then return S.casas >= 3 and S.praca ~= nil end
	if a == "estado" then return S.rua and S.escola ~= nil end
	if a == "empresa" then return S.mercado ~= nil and S.estac ~= nil end
	if a == "movimento" then return S.posto ~= nil end
	if a == "promotor" then return S.compras >= 2 end
	if a == "proprietario" then return S.venda ~= nil end
end

local function primeiro_livre()
	for _, l in ipairs(LOTES) do
		if lote_livre(l) then return l end
	end
end

-- tipo: a ferramenta usada; pos: ponto do mundo clicado
function A.bairro_toque(player, tipo, pos)
	local ag = S.passo
	local function r(c, ...) A.retorno(player, tx(c):format(...), 10) end
	if A.etapa ~= A.BAIRRO or not ag or ag == "fim" then r("nao_agora") return false end
	if feito_agente(ag) then r("ja_feito") return false end
	local lx, z = pos.x - OX, pos.z
	local l = lote_em(lx, z)
	local ok
	if ag == "moradores" and (tipo == "casa" or tipo == "praca") then
		if not l then r("fora") return false end
		if not lote_livre(l) then r("ocupado") return false end
		if tipo == "casa" then
			if S.casas >= 3 then r("ja_feito") return false end
			S.casas = S.casas + 1
			usar_lote(l, "casa", ag)
			r("casa_ok", l.n, S.casas)
		else
			if S.praca then r("ja_feito") return false end
			S.praca = l.n
			usar_lote(l, "praca", ag)
			r("praca_ok", l.n)
		end
		ok = true
	elseif ag == "estado" and tipo == "rua" then
		if S.rua then r("rua_ja") return false end
		if not (lx >= RUA.x1 - 3 and lx <= RUA.x2 + 3 and z >= RUA.z1 - 3 and z <= RUA.z2 + 3) then
			r("rua_longe") return false
		end
		S.rua = true
		S.preco = S.preco + PRECO.rua
		asfaltar()
		r("rua_ok", RUA_M, S.preco)
		ok = true
	elseif ag == "estado" and tipo == "escola" then
		if S.escola then r("ja_feito") return false end
		if not l then r("fora") return false end
		if not lote_livre(l) then r("ocupado") return false end
		S.escola = l.n
		usar_lote(l, "escola", ag)
		r("escola_ok", l.n)
		ok = true
	elseif ag == "empresa" and tipo == "mercado" then
		if S.mercado then r("ja_feito") return false end
		if not l then r("fora") return false end
		if not lote_livre(l) then r("ocupado") return false end
		-- o mercado fica ao lado da praça (se houver lote livre ali)
		local perto, algum = false, false
		for _, n in ipairs(vizinhos(S.praca or 0)) do
			if LOTES[n] and lote_livre(LOTES[n]) then
				algum = true
				if n == l.n then perto = true end
			end
		end
		if S.praca and algum and not perto then r("mercado_longe") return false end
		S.mercado = l.n
		usar_lote(l, "mercado", ag)
		r("mercado_ok", l.n)
		ok = true
	elseif ag == "empresa" and tipo == "estac" then
		if not S.mercado then r("estac_antes") return false end
		if S.estac then r("ja_feito") return false end
		if not l then r("fora") return false end
		if l.n == S.praca then
			S.estac = "praca"
			S.lotes[l.n] = {uso = "estacionamento", agente = ag}
			S.ag[ag].lotes = S.ag[ag].lotes + 1
			CONSTROI.estacionamento(l)
			r("estac_praca")
		elseif lote_livre(l) then
			S.estac = l.n
			usar_lote(l, "estacionamento", ag)
			r("estac_lote")
		else
			r("ocupado") return false
		end
		ok = true
	elseif ag == "movimento" and tipo == "apoio" then
		local u = l and S.lotes[l.n]
		if not (u and u.uso == "casa") then r("apoio_so_casa") return false end
		if S.apoio[l.n] then r("apoio_ja") return false end
		S.apoio[l.n] = true
		S.napoio = S.napoio + 1
		apoio_na_porta(l)
		r("apoio_ok", S.napoio)
		ok = true
	elseif ag == "movimento" and tipo == "faixa" then
		if S.napoio < math.min(3, S.casas) then r("faixa_cedo") return false end
		if not (l and l.n == S.escola) then r("faixa_longe") return false end
		local livre = primeiro_livre()
		if not livre then r("sem_lote") return false end
		S.faixa = true
		faixa(l)
		S.posto = livre.n
		usar_lote(livre, "posto", ag)
		r("faixa_ok", livre.n)
		ok = true
	elseif ag == "promotor" and tipo == "compra" then
		local u = l and S.lotes[l.n]
		if not (u and u.uso == "casa") then r("compra_so_casa") return false end
		S.compras = S.compras + 1
		S.lotes[l.n] = {uso = "edificio", agente = ag}
		S.ag[ag].lotes = S.ag[ag].lotes + 1
		S.preco = S.preco + PRECO.edificio
		CONSTROI.edificio(l)
		local c = ENCOSTA[S.compras]
		if c then
			casa_na_encosta(c)
			S.saiu = S.saiu + 1
		end
		A.retorno(player, tx("compra_ok"):format(l.n, familias()) .. " " .. tx("encosta"), 14)
		ok = true
	elseif ag == "proprietario" and tipo == "cerca" then
		if not l then r("fora") return false end
		if not lote_livre(l) then r("ocupado") return false end
		S.venda = l.n
		S.lotes[l.n] = {uso = "venda", agente = ag}
		S.ag[ag].lotes = S.ag[ag].lotes + 1
		CONSTROI.venda(l)
		r("cerca_ok", l.n, milhar(S.preco * AREA_LOTE))
		ok = true
	else
		r("nao_agora")
		return false
	end
	if ok then
		S.ag[ag].toques = S.ag[ag].toques + 1
		if feito_agente(ag) then
			if ag == "moradores" then
				A.frase_todos(tx("moradores_fim"))
			elseif ag == "estado" then
				core.after(6, function()
					if S.passo == "estado" then A.retorno(player, tx("estado_fim"), 12) end
				end)
			end
		end
		A.guia_todos()
		log(("bairro: %s, %s%s"):format(ag, tipo, l and (" no lote " .. l.n) or ""))
	end
	return ok
end

----------------------------------------------------------------------
-- Ferramentas
----------------------------------------------------------------------
local function img(...)
	for _, it in ipairs({...}) do
		local d = core.registered_items[it]
		if d then
			if d.inventory_image and d.inventory_image ~= "" then return d.inventory_image end
			local t = d.tiles and d.tiles[1]
			if type(t) == "table" then t = t.name or t.image end
			if t then return t end
		end
	end
	return "default_wood.png"
end

local FERRAMENTA = {
	casa = {"Casa: clique no chão de um lote livre", {TABUA}},
	praca = {"Praça: clique no chão de um lote livre", {"mcl_flowers:poppy"}},
	rua = {"Rua: clique na trilha de terra", {ASFALTO}},
	escola = {"Escola: clique num lote livre", {"mcl_books:book"}},
	mercado = {"Mercado: clique num lote livre ao lado da praça", {TIJOLO}},
	estac = {"Estacionamento: clique na praça ou num lote livre", {BRANCO}},
	apoio = {"Abaixo-assinado: clique na porta de uma casa", {"mcl_books:writable_book", "mcl_core:paper"}},
	faixa = {"Faixa: clique no lote da escola", {"mcl_wool:white"}},
	compra = {"Comprar: clique numa casa", {"mcl_core:emerald"}},
	cerca = {"Cerca e placa: clique num lote livre", {CERCA}},
}
local DO_AGENTE = {
	moradores = {"casa", "praca"}, estado = {"rua", "escola"}, empresa = {"mercado", "estac"},
	movimento = {"apoio", "faixa"}, promotor = {"compra"}, proprietario = {"cerca"},
}

local function onde_clicou(user, pointed)
	if pointed and pointed.type == "node" then return pointed.under end
	return vector.round(user:get_pos())
end

for tipo, def in pairs(FERRAMENTA) do
	local function usar(itemstack, user, pointed)
		if user and user:is_player() then A.bairro_toque(user, tipo, onde_clicou(user, pointed)) end
		return itemstack
	end
	local imagem = img(def[2][1], def[2][2])
	core.register_craftitem("vale_paisagem:b_" .. tipo, {
		description = def[1],
		inventory_image = imagem,
		wield_image = imagem,
		stack_max = 1,
		range = 10,
		groups = {not_in_creative_inventory = 1},
		on_use = usar,
		on_place = usar,
		on_secondary_use = usar,
		on_drop = function(itemstack) return itemstack end,
	})
end

local function dar_itens(player)
	local inv = player:get_inventory()
	inv:set_list("main", {})
	for _, t in ipairs(DO_AGENTE[S.passo] or {}) do inv:add_item("main", "vale_paisagem:b_" .. t) end
	inv:add_item("main", "vale_paisagem:dicas")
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

function A.bairro_responder(player, op)
	if not S.resposta then return end
	local nome = player:get_player_name()
	if S.resposta[nome] then return end
	S.resposta[nome] = true
	S.votos[op] = S.votos[op] + 1
	local chave = "r_" .. op
	if op == "c" then chave = (S.estac == "praca") and "r_c_praca" or "r_c_lote" end
	A.retorno(player, tx(chave), 15)
	A.frase_de(player, tx("conclusao"))
end

core.register_on_player_receive_fields(function(player, formname, fields)
	if formname ~= "vale_paisagem:bairro_pergunta" then return end
	for _, o in ipairs(OPS) do
		if fields[o] then A.bairro_responder(player, o) break end
	end
	return true
end)

----------------------------------------------------------------------
-- Abrir os passos
----------------------------------------------------------------------
local function ao_terreno()
	for i, p in ipairs(core.get_connected_players()) do
		local dx = ((i - 1) % 3 - 1) * 1.6
		p:set_pos(W(-51 + dx, Y + 1, 66 - floor((i - 1) / 3) * 1.6))
		p:set_look_horizontal(0)
		p:set_look_vertical(0.2)
	end
end

function A.abrir_bairro(qual)
	qual = (qual or ""):lower():gsub("proprietário", "proprietario")
	if qual == "especulador" then qual = "proprietario" end   -- nome antigo do comando
	local valido = qual == "" or qual == "fim"
	for _, a in ipairs(AGENTES) do
		if a == qual then valido = true end
	end
	if not valido then
		return false, "Use /agente, /agente moradores, estado, empresa, movimento (no EM, promotor e proprietario) ou /agente fim."
	end
	if SO_EM[qual] and A.serie ~= "em" then
		return false, "O promotor e o proprietário são da versão do EM. Use /serie em antes."
	end
	if not V.bairro_pronto then
		return false, "O terreno do bairro ainda está sendo montado. Tente de novo em um minuto."
	end
	local nova = A.etapa ~= A.BAIRRO
	if nova then
		local tiradas = A.tirar_bandeiras(A.BAIRRO)
		if tiradas > 0 then log(("bairro: %d bandeiras de outro trecho tiradas"):format(tiradas)) end
		A.etapa = A.BAIRRO
		A.pergunta, A.parada, A.epoca = nil, nil, nil
		for _, p in ipairs(core.get_connected_players()) do
			A.zoom_desligar(p)
			A.guias_apagar(p)
		end
		ao_terreno()
	end
	if qual == "fim" then
		S.passo = "fim"
		S.resposta, S.votos = {}, {a = 0, b = 0, c = 0, d = 0}
		A.frase_todos(tx("pergunta"))
		for _, p in ipairs(core.get_connected_players()) do
			dar_itens(p)
			core.show_formspec(p:get_player_name(), "vale_paisagem:bairro_pergunta", formspec_pergunta())
		end
		A.guia_todos()
		return true, "Pergunta final aberta; quem responde vê a conclusão do caderno."
	end
	S.passo = (qual ~= "") and qual or nil
	A.frase_todos(tx(S.passo or "vazio"))
	for _, p in ipairs(core.get_connected_players()) do
		dar_itens(p)
		A.retorno(p, "")
	end
	A.guia_todos()
	return true, ("O terreno vira bairro: %s.%s"):format((S.passo == "proprietario" and "proprietário") or S.passo or "terreno vazio",
		nova and " Todos no terreno ao lado da vila." or "")
end

local restaurar_antes = A.restaurar
function A.restaurar()
	local ok, msg = restaurar_antes()
	zerar()
	return ok, msg
end

----------------------------------------------------------------------
-- Guia: lista, dicas e "Como jogar"
----------------------------------------------------------------------
local VERDE = "#9BE38A"
local function feito(t) return core.colorize(VERDE, "[x] " .. t) end
local function falta(t) return "[  ] " .. t end
local NOME_AG = {moradores = "Moradores", estado = "Estado", empresa = "Empresa", movimento = "Movimento",
	promotor = "Promotor", proprietario = "Proprietário"}

local function tarefas()
	local a = S.passo
	if a == "moradores" then
		return {(S.casas >= 3 and feito or falta)(("Casas: %d de 3"):format(S.casas)), (S.praca and feito or falta)("Praça")}
	elseif a == "estado" then
		return {(S.rua and feito or falta)("Rua asfaltada"), (S.escola and feito or falta)("Escola")}
	elseif a == "empresa" then
		return {(S.mercado and feito or falta)("Mercado ao lado da praça"), (S.estac and feito or falta)("Estacionamento")}
	elseif a == "movimento" then
		return {(S.napoio >= 3 and feito or falta)(("Apoio das casas: %d de 3"):format(S.napoio)),
			(S.posto and feito or falta)("Faixa na escola")}
	elseif a == "promotor" then
		return {(S.compras >= 2 and feito or falta)(("Casas compradas: %d de 2"):format(S.compras))}
	elseif a == "proprietario" then
		return {(S.venda and feito or falta)("Lote cercado, à venda")}
	end
	return {}
end

A.guias = A.guias or {}
A.guias[A.BAIRRO] = {
	lista = function()
		local L = {"O terreno vira bairro"}
		if S.passo and S.passo ~= "fim" then
			table.insert(L, "Sua vez: " .. NOME_AG[S.passo])
			for _, t in ipairs(tarefas()) do table.insert(L, t) end
			table.insert(L, "")
		end
		for _, a in ipairs(AGENTES) do
			local g = S.ag[a]
			if g.toques > 0 then
				local o = (a == "estado" and S.rua) and ("rua e %d lote"):format(g.lotes)
					or (a == "movimento") and "o posto"
					or ("%d lote%s"):format(g.lotes, g.lotes == 1 and "" or "s")
				table.insert(L, ("%s: %s, %d toque%s"):format(NOME_AG[a], o, g.toques, g.toques == 1 and "" or "s"))
			end
		end
		table.insert(L, ("m²: R$ %d (ilustrativo)"):format(S.preco))
		if S.compras > 0 then
			table.insert(L, ("Famílias antigas que ficaram: %d de %d"):format(familias(), S.casas))
		else
			table.insert(L, ("Famílias: %d"):format(familias()))
		end
		return table.concat(L, "\n")
	end,
	dicas = function()
		local a = S.passo
		if a == "moradores" then
			return {"Cada lote tem uma placa LOTE com o número, virada para a trilha.",
				"Com a casa na tecla 1, clique no chão de um lote livre. A praça fica na tecla 2."}
		elseif a == "estado" then
			return {"A rua: com a tecla 1, clique na trilha de terra no meio do terreno.",
				"A escola: com a tecla 2, clique num lote livre.",
				"Compare: quantos toques os moradores usaram, e quantos o Estado?"}
		elseif a == "empresa" then
			return {"O mercado vai num lote livre ao lado da praça.",
				"O estacionamento: na praça, ao lado do mercado, ou num lote livre mais longe.",
				"Quem ganha e quem perde com cada escolha?"}
		elseif a == "movimento" then
			return {"Com o abaixo-assinado (tecla 1), clique na porta de cada casa.",
				"Com o apoio das 3 casas, leve a faixa (tecla 2) até o lote da escola.",
				"O movimento constrói alguma coisa? Então como ele muda o bairro?"}
		elseif a == "promotor" then
			return {"Clique numa casa dos moradores para comprá-la.", "Olhe a encosta acima do bairro depois de cada compra."}
		elseif a == "proprietario" then
			return {"Cerque um lote livre. Ele vai valer mais sem nenhuma obra: por quê?"}
		end
		return {"Espere o professor chamar o próximo agente.", "Olhe o terreno: quem mudou o quê?"}
	end,
	como = {
		["6"] = {
			titulo = "O terreno vira bairro",
			fazer = "Ao lado da vila há um terreno vazio. Você vai fazer, um de cada vez, o papel de quem "
				.. "transforma o espaço: os moradores, o Estado, uma empresa e um movimento social.",
			exemplo = "Como moradores, clique no chão de um lote livre: a sua casa aparece ali.",
			teclas = "As peças do agente ficam nas teclas 1 e 2. Ande com W, A, S, D até o lote e clique no "
				.. "chão com o botão esquerdo (no celular, toque). As placas LOTE mostram os lotes.",
			fim = "A lista à direita mostra o que você ainda faz e o que cada agente já mudou, com o preço do "
				.. "m² e as famílias do bairro.",
		},
		em = {
			titulo = "O terreno vira bairro",
			fazer = "Um terreno vazio ao lado da vila. Você vai atuar como cada agente produtor do espaço: "
				.. "moradores, Estado, empresa, movimento social, promotor imobiliário e proprietário fundiário.",
			exemplo = "Como Estado, asfalte a rua e construa a escola: observe o preço do m².",
			teclas = "Ferramentas do agente nas teclas 1 e 2. W, A, S, D movimentam; clique no chão do lote "
				.. "(no celular, toque). As placas LOTE indicam os lotes.",
			fim = "A lista à direita compara os agentes: lotes, toques, preço do m² (ilustrativo) e famílias "
				.. "antigas que permanecem.",
		},
	},
}

----------------------------------------------------------------------
-- Painel
----------------------------------------------------------------------
function A.painel_bairro()
	local L = {"O TERRENO VIRA BAIRRO (lotes / toques por agente)"}
	local algum = false
	for _, a in ipairs(AGENTES) do
		local g = S.ag[a]
		if g.toques > 0 then
			algum = true
			table.insert(L, ("  %s: %d / %d"):format(NOME_AG[a], g.lotes, g.toques))
		end
	end
	if not algum then table.insert(L, "  nenhum agente ainda") end
	if S.estac then
		table.insert(L, "  estacionamento: " .. ((S.estac == "praca") and "na praça" or ("no lote " .. S.estac)))
	end
	table.insert(L, ("  m²: R$ %d (ilustrativo); famílias: %d; saíram para a encosta: %d"):format(S.preco,
		familias(), S.saiu))
	if S.votos then
		local v = S.votos
		table.insert(L, ("  pergunta final (poder diferente / governo decide / bom para todos / só quem constrói): "
			.. "%d / %d / %d / %d   (resposta: poder diferente)"):format(v.a, v.b, v.c, v.d))
	end
	return L
end

----------------------------------------------------------------------
-- Comandos
----------------------------------------------------------------------
core.register_chatcommand("agente", {
	params = "[moradores|estado|empresa|movimento|promotor|proprietario|fim]",
	description = "O terreno vira bairro: sem parâmetro, o terreno vazio; depois um agente por vez",
	privs = {professor = true},
	func = function(_, param) return A.abrir_bairro(param) end,
})

-- /teste_bairro casa 1 | praca 2 | rua | escola 6 | mercado 3 | estac praca|7 | apoio 1 | faixa | compra 1 | cerca 9
core.register_chatcommand("teste_bairro", {
	params = "<ferramenta> [lote|praca]",
	description = "Teste: usa a ferramenta do agente aberto num lote, como se o jogador tivesse clicado",
	privs = {professor = true},
	func = function(nome, param)
		local tipo, alvo = (param or ""):match("^(%S+)%s*(%S*)$")
		if not tipo or not FERRAMENTA[tipo] then return false, "Use /teste_bairro casa 1" end
		local player = core.get_player_by_name(nome)
		local pos
		if tipo == "rua" then
			pos = W(-51, Y, 100)
		elseif tipo == "faixa" then
			local l = LOTES[S.escola or 1]
			local x, z = LP(l, 0, 5)
			pos = W(x, Y, z)
		else
			local n = (alvo == "praca") and S.praca or tonumber(alvo)
			local l = n and LOTES[n]
			if not l then return false, "Lote de 1 a 10" end
			local x, z = LP(l, 5, 5)
			pos = W(x, Y, z)
		end
		local ok = A.bairro_toque(player, tipo, pos)
		return true, ok and "feito" or "não fez (veja a linha amarela)"
	end,
})

core.register_chatcommand("teste_bairro_resposta", {
	params = "<a|b|c|d>",
	description = "Teste: responde a pergunta final do bairro",
	privs = {professor = true},
	func = function(nome, param)
		if not S.resposta then return false, "A pergunta final não está aberta." end
		if not (param == "a" or param == "b" or param == "c" or param == "d") then return false, "Use a, b, c ou d." end
		S.resposta[nome] = nil
		core.close_formspec(nome, "vale_paisagem:bairro_pergunta")
		A.bairro_responder(core.get_player_by_name(nome), param)
		return true, "Resposta registrada: " .. param
	end,
})

----------------------------------------------------------------------
-- Entrada de jogadores
----------------------------------------------------------------------
core.register_on_joinplayer(function(player)
	if A.etapa ~= A.BAIRRO then return end
	core.after(1.2, function()
		if not player:is_player() then return end
		dar_itens(player)
		player:set_pos(W(-51, Y + 1, 66))
		player:set_look_horizontal(0)
		A.frase_de(player, A.frase)
	end)
end)

core.register_on_leaveplayer(function(player)
	if S.resposta then S.resposta[player:get_player_name()] = nil end
end)
