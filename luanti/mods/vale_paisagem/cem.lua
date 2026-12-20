-- Cem metros a pé (P-6.9-L8): da ponte à porta da capela. O aluno dá um palpite em
-- quatro faixas, anda com o voo desligado e um contador soma os metros (só o
-- deslocamento horizontal, como a régua). Na porta ele lê quanto andou ao lado do
-- palpite. No passo 2 aparece um fio de lã esticado entre dois mastros, da ponte à
-- porta, reto e acima das copas, com a cor trocando a cada 10 m: a linha reta que a escala do mapa mede. No fim, a
-- pergunta (no EM, a conta da escala). /restaurar tira o fio e devolve o voo.
-- Nenhum nome de aluno é guardado.

local V = vale_paisagem
local A = V.ativ
local floor, sqrt, abs = math.floor, math.sqrt, math.abs

local function log(msg)
	core.log("action", "[vale_paisagem] " .. msg)
end

A.CEM = 80
local FAIXAS = {
	{m = 30, txt = "cerca de 30 m"},
	{m = 100, txt = "cerca de 100 m"},
	{m = 300, txt = "cerca de 300 m"},
	{m = 1000, txt = "cerca de 1 km"},
}
local TRECHO = 10          -- metros de cada cor do fio
local FOLGA = 2           -- metros acima do ponto mais alto (copa ou telhado) da linha
local LA = {"mcl_wool:red", "mcl_wool:white"}
local POSTE = "mcl_fences:fence"
local LA_PONTA = "mcl_wool:black"   -- liga o fio ao mastro, fora da conta dos 10 m
local AFASTA = 3                    -- o mastro fica 3 m além de cada ponta, fora do caminho

----------------------------------------------------------------------
-- Estado (só na memória)
----------------------------------------------------------------------
local S = {}
A.cem = S
local function zerar()
	S.passo = nil            -- 1, 2 ou "fim"
	S.al = {}                -- por jogador: palpite (índice), andou, ultimo, chegou
	S.antes = nil            -- voo de antes
	S.fio = false
	S.reta = nil
	S.palpites = {0, 0, 0, 0}
	S.chegadas = {}          -- metros andados de quem chegou, sem nome
	S.resposta, S.votos = nil, nil
end
zerar()

local function al(nome)
	S.al[nome] = S.al[nome] or {andou = 0}
	return S.al[nome]
end

----------------------------------------------------------------------
-- Textos
----------------------------------------------------------------------
local TX = {
	["6"] = {
		palpite_pergunta = "Quantos metros você vai andar daqui até a porta da capela, pela estrada e pela rua?",
		passo1 = "Escolha o seu palpite: quantos metros até a porta da capela?",
		andar = "Ande até a porta da capela, pela estrada e pela rua.",
		palpite_ok = "Palpite anotado: %s. O contador embaixo soma os metros que você anda.",
		chegou = "Você andou %d m. Seu palpite era %s.",
		cortou = " Você cortou caminho pelo mato, por isso andou menos que pela estrada e pela rua.",
		esperar = "Você chegou à porta da capela. Espere o professor.",
		reta = "Em linha reta, da ponte à capela, são %d m: %s.",
		curvas = "Você andou %d m porque a estrada e a rua fazem curvas. A linha reta é o caminho mais curto.",
		curvas_perto = "Você andou %d m, perto da linha reta, porque cortou caminho. Pela estrada e pela rua "
			.. "seriam uns 107 m.",
		curvas_nao = "Pela estrada e pela rua são uns 107 m: a estrada e a rua fazem curvas.",
		pergunta = "No mapa do caderno, a régua mede %d m da ponte à capela. Por que você andou mais?",
		op_a = "O mapa está errado",
		op_b = "O mapa mede a linha reta; o caminho faz curvas",
		op_c = "Eu andei devagar",
		op_d = "A escala do mapa é pequena demais",
		r_a = "O mapa está certo: a régua mede a linha reta, o fio que você viu. O caminho pela estrada e pela rua "
			.. "faz curvas e é mais longo.",
		r_b = "Certo. A régua do mapa mede a linha reta; quem anda segue a estrada e a rua, que fazem curvas.",
		r_c = "Andar devagar muda o tempo, não a distância. Você andou mais porque o caminho faz curvas; a régua "
			.. "mede a linha reta.",
		r_d = "A escala muda o tamanho do desenho, não a distância medida. A régua mede a linha reta; o caminho faz "
			.. "curvas.",
		conclusao = "A escala do mapa mede a distância em linha reta. O caminho que a gente anda faz curvas e quase "
			.. "sempre é mais longo.",
	},
	em = {
		palpite_pergunta = "Estime: quantos metros você vai percorrer daqui até a porta da capela, pela estrada e "
			.. "pela rua?",
		passo1 = "Escolha a sua estimativa da distância até a porta da capela.",
		reta = "Distância em linha reta, da ponte à capela: %d m, %s.",
		pergunta = "Num mapa na escala 1:1.000, quantos centímetros tem a reta da ponte à capela (%d m)?",
		op_a = "65 cm",
		op_b = "6,5 cm",
		op_c = "0,65 cm",
		op_d = "10,7 cm",
		r_a = "65 cm seria a escala 1:100. Em 1:1.000, 1 cm no mapa vale 1.000 cm, que são 10 m: 65 m ÷ 10 m = "
			.. "6,5 cm.",
		r_b = "Certo. Em 1:1.000, 1 cm vale 10 m: 65 m ÷ 10 m = 6,5 cm.",
		r_c = "0,65 cm seria a escala 1:10.000. Em 1:1.000, 1 cm vale 10 m: 65 m ÷ 10 m = 6,5 cm.",
		r_d = "10,7 cm é o caminho a pé, 107 m. A escala mede a reta: 65 m ÷ 10 m = 6,5 cm.",
		conclusao = "A escala numérica relaciona a distância no mapa à distância real em linha reta: em 1:1.000, "
			.. "1 cm = 10 m. O percurso a pé é maior que a reta.",
	},
}
local function tx(c)
	return TX[A.serie][c] or TX["6"][c] or c
end

----------------------------------------------------------------------
-- Lugares: a ponte e a porta da capela
----------------------------------------------------------------------
local function chao(x, z)
	for y = 70, 0, -1 do
		local d = core.registered_nodes[core.get_node({x = x, y = y, z = z}).name]
		if d and d.walkable and not (d.groups and d.groups.leaves) then return y end
	end
	return V.VILA.y
end

local function ponte()
	local zc = 16
	local cx, rw = V.centro(zc), V.meia_largura(zc)
	return {xa = floor(cx - rw) - 2, xb = math.ceil(cx + rw) + 2, y = V.nivel(zc) + 2, x = floor(cx), cx = cx, z = zc}
end

local function carregar()
	core.load_area({x = -60, y = 0, z = 0}, {x = 15, y = 40, z = 75})
end

-- A capela liga a porta à rua por um caminho de terra batida: a ponta leste dele é a porta
local function porta_da_capela()
	if S.porta then return S.porta end
	carregar()
	local melhor
	for z = 50, 66 do
		local x = V.RUA_X[2] + 1
		local ultimo
		while x <= -30 do
			local achou = false
			for y = V.VILA.y - 2, V.VILA.y + 2 do
				if core.get_node({x = x, y = y, z = z}).name == "mcl_core:grass_path" then
					achou = true
					ultimo = {x = x, y = y, z = z}
					break
				end
			end
			if not achou then break end
			x = x + 1
		end
		if ultimo and (not melhor or ultimo.x > melhor.x) then melhor = ultimo end
	end
	S.porta = melhor or {x = -43, y = V.VILA.y, z = 63}
	return S.porta
end

local function reta()
	local P, porta = ponte(), porta_da_capela()
	return sqrt((porta.x - P.cx) ^ 2 + (porta.z - P.z) ^ 2)
end

local function na_ponte(i)
	local P = ponte()
	local dx = ((i - 1) % 5 - 2) * 1.5
	local dz = (floor((i - 1) / 5) % 3 - 1)
	return {x = P.x + dx, y = P.y + 0.5, z = P.z + dz}
end

----------------------------------------------------------------------
-- Voo
----------------------------------------------------------------------
local function voo(sim)
	A.voo = sim
	if A.aplicar_voo then
		for _, p in ipairs(core.get_connected_players()) do A.aplicar_voo(p) end
	end
end

----------------------------------------------------------------------
-- Contador na tela
----------------------------------------------------------------------
local huds = {}
local function contador(player)
	local nome = player:get_player_name()
	local a = al(nome)
	local txt = ("Você andou: %d m"):format(floor(a.andou + 0.5))
	local h = huds[nome]
	if h then
		player:hud_change(h.texto, "text", txt)
		return
	end
	h = {}
	h.fundo = player:hud_add({
		type = "image", position = {x = 0.5, y = 0.8}, alignment = {x = 0, y = 0},
		scale = {x = 300, y = 52}, text = "[fill:1x1:0,0:#000000A8", z_index = 10,
	})
	h.texto = player:hud_add({
		type = "text", position = {x = 0.5, y = 0.8}, alignment = {x = 0, y = 0},
		text = txt, number = 0xFFFFFF, size = {x = 2, y = 2}, style = 1, z_index = 11,
	})
	huds[nome] = h
end

local function contador_tirar(player)
	local nome = player:get_player_name()
	local h = huds[nome]
	if not h then return end
	player:hud_remove(h.fundo)
	player:hud_remove(h.texto)
	huds[nome] = nil
end

----------------------------------------------------------------------
-- Palpite
----------------------------------------------------------------------
local function formspec_palpite()
	local Lf = {
		"formspec_version[6]size[15,8.6]",
		"bgcolor[#00000080;true]",
		"box[0,0;15,8.6;#1B2838FF]",
		"style_type[textarea;font_size=*1.3;font=bold;textcolor=#FFE36E]",
		"textarea[0.5,0.4;14,1.4;;;", core.formspec_escape(tx("palpite_pergunta")), "]",
		"style_type[button_exit;font_size=*1.1;textcolor=#FFFFFF;bgcolor=#2E4560]",
	}
	for i, f in ipairs(FAIXAS) do
		table.insert(Lf, ("button_exit[0.5,%.2f;14,1.4;f%d;%s]"):format(1.9 + (i - 1) * 1.65, i,
			core.formspec_escape(f.txt:sub(1, 1):upper() .. f.txt:sub(2))))
	end
	return table.concat(Lf)
end

local function palpitar(player, i)
	if S.passo ~= 1 then return end
	local a = al(player:get_player_name())
	if a.palpite then return end
	a.palpite = i
	a.andou = 0
	a.ultimo = player:get_pos()
	S.palpites[i] = S.palpites[i] + 1
	contador(player)
	A.frase_de(player, tx("andar"))
	A.retorno(player, tx("palpite_ok"):format(FAIXAS[i].txt), 10)
	A.guia_atualizar(player)
	log("cem: palpite " .. FAIXAS[i].txt)
end

core.register_on_player_receive_fields(function(player, formname, fields)
	if formname ~= "vale_paisagem:cem_palpite" then return end
	for i = 1, #FAIXAS do
		if fields["f" .. i] then palpitar(player, i) return true end
	end
	-- fechou sem escolher: a janela volta
	if fields.quit and S.passo == 1 and not al(player:get_player_name()).palpite then
		local nome = player:get_player_name()
		core.after(0.3, function() core.show_formspec(nome, "vale_paisagem:cem_palpite", formspec_palpite()) end)
	end
	return true
end)

----------------------------------------------------------------------
-- Chegada à porta da capela
----------------------------------------------------------------------
local function chegar(player)
	local a = al(player:get_player_name())
	if a.chegou or not a.palpite then return end
	a.chegou = true
	local m = floor(a.andou + 0.5)
	table.insert(S.chegadas, m)
	local txt = tx("chegou"):format(m, FAIXAS[a.palpite].txt)
	if m < 90 then txt = txt .. tx("cortou") end
	A.retorno(player, txt, 20)
	A.frase_de(player, tx("esperar"))
	A.guia_atualizar(player)
	log(("cem: chegou à capela com %d m"):format(m))
end

local conta = 0
core.register_globalstep(function(dtime)
	conta = conta + dtime
	if conta < 0.2 then return end
	conta = 0
	if S.antes and A.etapa ~= A.CEM then
		voo(S.antes.voo)
		S.antes = nil
		S.passo = nil
		for _, p in ipairs(core.get_connected_players()) do contador_tirar(p) end
		log("cem: voo devolvido")
		return
	end
	if A.etapa ~= A.CEM or S.passo ~= 1 then return end
	local porta = porta_da_capela()
	for _, p in ipairs(core.get_connected_players()) do
		local a = al(p:get_player_name())
		if a.palpite and not a.chegou then
			local pos = p:get_pos()
			if a.ultimo then
				local d = sqrt((pos.x - a.ultimo.x) ^ 2 + (pos.z - a.ultimo.z) ^ 2)
				-- mais de 3 m em 0,2 s é teletransporte, não passo
				if d < 3 then a.andou = a.andou + d end
			end
			a.ultimo = pos
			contador(p)
			local dp = sqrt((pos.x - porta.x) ^ 2 + (pos.z - porta.z) ^ 2)
			if dp <= 2.5 and abs(pos.y - porta.y) < 4 then chegar(p) end
		end
	end
end)

----------------------------------------------------------------------
-- O fio: linha reta da ponte à porta, numa altura só, acima das copas da mata
-- ciliar (dentro delas ficaria escondido), trocando de cor a cada 10 m
----------------------------------------------------------------------
local function por(p, nome)
	if A.ler(p).name == nome then return end
	A.guardar_e_por(p, nome)
end

local function montar_fio()
	if S.fio then return end
	S.fio = true
	carregar()
	local P, porta = ponte(), porta_da_capela()
	local dx, dz = porta.x - P.cx, porta.z - P.z
	local L = sqrt(dx * dx + dz * dz)
	local ux, uz = dx / L, dz / L
	local celulas, feito = {}, {}
	local d = -AFASTA
	while d <= L + AFASTA do
		local x = floor(P.cx + ux * d + 0.5)
		local z = floor(P.z + uz * d + 0.5)
		local k = x .. "," .. z
		if not feito[k] then
			feito[k] = true
			table.insert(celulas, {x = x, z = z, d = d})
		end
		d = d + 0.25
	end
	-- altura do fio: acima do ponto mais alto da linha
	local topo = 0
	for _, c in ipairs(celulas) do
		for y = 70, 0, -1 do
			local nome = core.get_node({x = c.x, y = y, z = c.z}).name
			if nome ~= "air" and nome ~= "ignore" then
				if y > topo then topo = y end
				break
			end
		end
	end
	local yf = topo + FOLGA
	for _, c in ipairs(celulas) do
		local la = (c.d < 0 or c.d > L) and LA_PONTA or LA[floor(c.d / TRECHO) % 2 + 1]
		por({x = c.x, y = yf, z = c.z}, la)
	end
	-- mastros além das duas pontas (na ponte e na porta ficariam no meio do caminho)
	for _, q in ipairs({celulas[1], celulas[#celulas]}) do
		for y = chao(q.x, q.z) + 1, yf - 1 do por({x = q.x, y = y, z = q.z}, POSTE) end
	end
	S.fio_y = yf
	log(("cem: fio da ponte à capela, %.1f m, a y=%d"):format(L, yf))
end

local function trechos(m)
	local n = floor(m / TRECHO)
	local resto = m - n * TRECHO
	if resto >= 3 and resto <= 7 then return ("%d trechos de 10 m e meio"):format(n) end
	if resto > 7 then return ("quase %d trechos de 10 m"):format(n + 1) end
	return ("%d trechos de 10 m"):format(n)
end

----------------------------------------------------------------------
-- Pergunta final
----------------------------------------------------------------------
local OPS = {"a", "b", "c", "d"}
local CERTA = "b"
local function formspec_pergunta()
	local Lf = {
		"formspec_version[6]size[15,10.4]",
		"bgcolor[#00000080;true]",
		"box[0,0;15,10.4;#1B2838FF]",
		"style_type[textarea;font_size=*1.3;font=bold;textcolor=#FFE36E]",
		"textarea[0.5,0.4;14,1.6;;;", core.formspec_escape(tx("pergunta"):format(floor(reta() + 0.5))), "]",
		"style_type[button_exit;font_size=*1.1;textcolor=#FFFFFF;bgcolor=#2E4560]",
	}
	for i, o in ipairs(OPS) do
		table.insert(Lf, ("button_exit[0.5,%.2f;14,1.6;%s;%s]"):format(2.1 + (i - 1) * 1.95, o,
			core.formspec_escape(tx("op_" .. o))))
	end
	return table.concat(Lf)
end

function A.cem_responder(player, op)
	if not S.resposta then return end
	local nome = player:get_player_name()
	if S.resposta[nome] then return end
	S.resposta[nome] = true
	S.votos[op] = S.votos[op] + 1
	A.retorno(player, tx("r_" .. op), 15)
	A.frase_de(player, tx("conclusao"))
end

core.register_on_player_receive_fields(function(player, formname, fields)
	if formname ~= "vale_paisagem:cem_pergunta" then return end
	for _, o in ipairs(OPS) do
		if fields[o] then A.cem_responder(player, o) break end
	end
	return true
end)

----------------------------------------------------------------------
-- Abrir os passos
----------------------------------------------------------------------
local function dar_itens(player)
	local inv = player:get_inventory()
	inv:set_list("main", {})
	inv:add_item("main", "vale_paisagem:dicas")
end

function A.abrir_cem(qual)
	qual = (qual or ""):lower()
	local n = (qual == "" and 1) or tonumber(qual) or (qual == "fim" and "fim")
	if not (n == "fim" or n == 1 or n == 2) then
		return false, "Use /cem 1, /cem 2 ou /cem fim."
	end
	local nova = A.etapa ~= A.CEM
	if nova then
		local tiradas = A.tirar_bandeiras(A.CEM)
		if tiradas > 0 then log(("cem: %d bandeiras de outro trecho tiradas"):format(tiradas)) end
		A.etapa = A.CEM
		A.pergunta, A.parada, A.epoca = nil, nil, nil
		for _, p in ipairs(core.get_connected_players()) do
			A.zoom_desligar(p)
			A.guias_apagar(p)
		end
		S.antes = {voo = A.voo}
	end
	voo(false)
	S.passo = n
	S.reta = reta()
	local jogadores = core.get_connected_players()
	for _, p in ipairs(jogadores) do dar_itens(p) end
	if n == 1 then
		S.al = {}
		for i, p in ipairs(jogadores) do
			contador_tirar(p)
			p:set_pos(na_ponte(i))
			p:set_look_horizontal(math.pi / 2)   -- de frente para o oeste, para a vila
			p:set_look_vertical(0)
			A.retorno(p, "")
			core.show_formspec(p:get_player_name(), "vale_paisagem:cem_palpite", formspec_palpite())
		end
		A.frase_todos(tx("passo1"))
		A.guia_todos()
		return true, "Cem metros a pé: todos na ponte, com a janela do palpite. O voo está desligado."
	end
	if n == 2 then
		montar_fio()
		local m = floor(S.reta + 0.5)
		A.frase_todos(tx("reta"):format(m, trechos(S.reta)))
		for _, p in ipairs(jogadores) do
			local a = al(p:get_player_name())
			local txt
			if a.chegou then
				local andou = floor(a.andou + 0.5)
				txt = (andou < S.reta + 15) and tx("curvas_perto"):format(andou) or tx("curvas"):format(andou)
			else
				txt = tx("curvas_nao")
			end
			A.retorno(p, txt, 20)
		end
		A.guia_todos()
		local faltam = 0
		for _, a in pairs(S.al) do if a.palpite and not a.chegou then faltam = faltam + 1 end end
		return true, ("Fio montado: %d m em linha reta.%s"):format(m,
			faltam > 0 and (" Ainda não chegaram: " .. faltam .. ".") or "")
	end
	montar_fio()
	S.resposta, S.votos = {}, {a = 0, b = 0, c = 0, d = 0}
	A.frase_todos(tx("pergunta"):format(floor(S.reta + 0.5)))
	for _, p in ipairs(jogadores) do
		core.show_formspec(p:get_player_name(), "vale_paisagem:cem_pergunta", formspec_pergunta())
	end
	A.guia_todos()
	return true, "Pergunta final aberta; quem responde vê a conclusão do caderno."
end

local restaurar_antes = A.restaurar
function A.restaurar()
	if S.antes then voo(S.antes.voo) end
	for _, p in ipairs(core.get_connected_players()) do contador_tirar(p) end
	local ok, msg = restaurar_antes()
	local porta = S.porta
	zerar()
	S.porta = porta
	return ok, msg
end

----------------------------------------------------------------------
-- Guia: lista, dicas e "Como jogar"
----------------------------------------------------------------------
local VERDE = "#9BE38A"
local function marca(f, t) return f and core.colorize(VERDE, "[x] " .. t) or ("[  ] " .. t) end

A.guias = A.guias or {}
A.guias[A.CEM] = {
	lista = function(player)
		local a = player and al(player:get_player_name()) or {andou = 0}
		local p = S.passo
		local Lt = {"Cem metros a pé"}
		if p == nil then return Lt[1] end
		if a.palpite then
			table.insert(Lt, core.colorize(VERDE, "[x] Palpite: " .. FAIXAS[a.palpite].txt))
			table.insert(Lt, ("Andou: %d m"):format(floor(a.andou + 0.5)))
		else
			table.insert(Lt, marca(false, "Palpite"))
		end
		table.insert(Lt, marca(a.chegou, "Porta da capela"))
		if p == 2 or p == "fim" then
			local m = S.reta or reta()
			local t = floor(m / TRECHO * 2 + 0.5) / 2
			local ts = (t == floor(t)) and ("%d"):format(t) or ("%d,5"):format(floor(t))
			table.insert(Lt, ("Linha reta: %s trechos × 10 m = %d m"):format(ts, floor(m + 0.5)))
		end
		return table.concat(Lt, "\n")
	end,
	dicas = function()
		local p = S.passo
		if p == 1 then
			return {"A capela fica no fim da rua da vila, a oeste do rio.",
				"Siga a estrada até a vila e depois a rua até o fim.",
				"Um passo seu é quase 1 m; a estrada até a vila tem mais de 50 m."}
		elseif p == 2 then
			return {"Olhe para o alto: o fio sai do mastro da capela e vai até a ponte.",
				"Conte os trechos do fio: cada cor vale 10 m.",
				"O fio vai em linha reta; a estrada e a rua fazem curvas."}
		end
		return {"Compare o fio com o caminho que você fez a pé."}
	end,
	como = {
		["6"] = {
			titulo = "Cem metros a pé",
			fazer = "Dê um palpite: quantos metros da ponte até a porta da capela? Depois ande até lá e veja "
				.. "quanto andou de verdade.",
			exemplo = "Escolha um palpite e siga pela estrada e pela rua até a porta da capela.",
			teclas = "W, A, S, D andam; J corre (no celular, o controle na tela). O voo fica desligado.",
			fim = "O contador embaixo soma os metros. A lista à direita mostra o palpite e o que já fez.",
		},
		em = {
			titulo = "Cem metros a pé",
			fazer = "Estime a distância da ponte à porta da capela, percorra o caminho a pé e compare o percurso "
				.. "com a distância em linha reta.",
			exemplo = "Escolha a estimativa e siga pela estrada e pela rua até a porta da capela.",
			teclas = "W, A, S, D andam; J corre (no celular, o controle na tela). Voo desligado.",
			fim = "O contador soma só o deslocamento horizontal, como a régua do mapa.",
		},
	},
}

----------------------------------------------------------------------
-- Painel
----------------------------------------------------------------------
function A.painel_cem()
	if not S.antes and not S.votos then return {} end
	local p = S.palpites
	local Lp = {"CEM METROS A PÉ",
		("  palpites (30 m / 100 m / 300 m / 1 km): %d / %d / %d / %d"):format(p[1], p[2], p[3], p[4])}
	local c = {}
	for _, m in ipairs(S.chegadas) do table.insert(c, m .. " m") end
	table.insert(Lp, ("  chegaram à porta: %d%s   (a pé pela estrada: 107 m; reta: %d m)"):format(#S.chegadas,
		#c > 0 and (", andaram " .. table.concat(c, ", ")) or "", floor((S.reta or reta()) + 0.5)))
	if S.votos then
		local v = S.votos
		local rot = (A.serie == "em") and "65 cm / 6,5 cm / 0,65 cm / 10,7 cm" or "errado / linha reta / devagar / escala"
		table.insert(Lp, ("  pergunta final (%s): %d / %d / %d / %d   (resposta: a segunda)")
			:format(rot, v.a, v.b, v.c, v.d))
	end
	return Lp
end

----------------------------------------------------------------------
-- Comandos
----------------------------------------------------------------------
core.register_chatcommand("cem", {
	params = "[1|2|fim]",
	description = "Cem metros a pé: 1 palpite e caminhada da ponte à capela, 2 o fio em linha reta, fim",
	privs = {professor = true},
	func = function(_, param) return A.abrir_cem(param) end,
})

core.register_chatcommand("teste_cem_palpite", {
	params = "<1|2|3|4>",
	description = "Teste: escolhe o palpite (1 = 30 m, 2 = 100 m, 3 = 300 m, 4 = 1 km)",
	privs = {professor = true},
	func = function(nome, param)
		local i = tonumber(param)
		if not (i and FAIXAS[i]) then return false, "Use 1, 2, 3 ou 4." end
		core.close_formspec(nome, "vale_paisagem:cem_palpite")
		palpitar(core.get_player_by_name(nome), i)
		return true, "Palpite: " .. FAIXAS[i].txt
	end,
})

-- /teste_cem_andar estrada (pela estrada e pela rua) ou mato (cortando caminho) soma o
-- caminho e põe o jogador na porta da capela
core.register_chatcommand("teste_cem_andar", {
	params = "<estrada|mato>",
	description = "Teste: soma o caminho até a capela e põe o jogador na porta",
	privs = {professor = true},
	func = function(nome, param)
		local player = core.get_player_by_name(nome)
		local a = al(nome)
		if not a.palpite then return false, "Escolha o palpite antes." end
		local P, porta = ponte(), porta_da_capela()
		local rua = (V.RUA_X[1] + V.RUA_X[2]) / 2
		local rota
		if param == "mato" then
			rota = {{P.x, P.z}, {-25, 40}, {porta.x, porta.z}}
		else
			rota = {{P.x, P.z}, {rua, P.z}, {rua, porta.z}, {porta.x, porta.z}}
		end
		for k = 2, #rota do
			a.andou = a.andou + sqrt((rota[k][1] - rota[k - 1][1]) ^ 2 + (rota[k][2] - rota[k - 1][2]) ^ 2)
		end
		local destino = {x = porta.x, y = porta.y + 1, z = porta.z}
		a.ultimo = destino
		player:set_pos(destino)
		player:set_look_horizontal(math.pi * 0.85)
		contador(player)
		chegar(player)
		return true, ("Andou %d m."):format(floor(a.andou + 0.5))
	end,
})

core.register_chatcommand("teste_cem_resposta", {
	params = "<a|b|c|d>",
	description = "Teste: responde a pergunta final do Cem metros a pé",
	privs = {professor = true},
	func = function(nome, param)
		if not S.resposta then return false, "A pergunta final não está aberta." end
		if not (param == "a" or param == "b" or param == "c" or param == "d") then return false, "Use a, b, c ou d." end
		S.resposta[nome] = nil
		core.close_formspec(nome, "vale_paisagem:cem_pergunta")
		A.cem_responder(core.get_player_by_name(nome), param)
		return true, "Resposta registrada: " .. param .. (param == CERTA and " (certa)" or "")
	end,
})

----------------------------------------------------------------------
-- Entrada e saída de jogadores
----------------------------------------------------------------------
core.register_on_joinplayer(function(player)
	if A.etapa ~= A.CEM then return end
	core.after(1.2, function()
		if not player:is_player() then return end
		dar_itens(player)
		local a = al(player:get_player_name())
		if a.palpite then
			a.ultimo = player:get_pos()
			contador(player)
		elseif S.passo == 1 then
			player:set_pos(na_ponte(#core.get_connected_players()))
			player:set_look_horizontal(math.pi / 2)
			core.show_formspec(player:get_player_name(), "vale_paisagem:cem_palpite", formspec_palpite())
		end
		A.frase_de(player, A.frase)
	end)
end)

core.register_on_leaveplayer(function(player)
	local nome = player:get_player_name()
	huds[nome] = nil
	if S.resposta then S.resposta[nome] = nil end
end)
