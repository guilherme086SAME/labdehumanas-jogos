-- O que aparece na tela: frase do alto, retorno amarelo, quadro do ano à direita, nomes
-- dos lugares e janelas (instrução, pergunta, conta).

local N = vale_nilo
local floor = math.floor
local esc = core.formspec_escape
local T = {}
N.tela = T
T.sem_prazo = false

local function ulen(txt)
	txt = txt:gsub("\27%(.-%)", ""):gsub("\27.", "")
	return #(txt:gsub("[\128-\191]", ""))
end
local function quebrar(txt, m)
	local s = {}
	for linha in (txt .. "\n"):gmatch("(.-)\n") do
		local atual = ""
		for palavra in linha:gmatch("%S+") do
			if atual == "" then atual = palavra
			elseif ulen(atual) + 1 + ulen(palavra) <= m then atual = atual .. " " .. palavra
			else table.insert(s, atual) atual = palavra end
		end
		table.insert(s, atual)
	end
	return table.concat(s, "\n")
end
local function janela(p)
	local w = core.get_player_window_information(p:get_player_name())
	if w and w.size and w.size.x > 0 then return w.size.x, w.size.y, w.real_gui_scaling or 1 end
	return 1280, 720, 1
end
local function medir(p, txt, size, letras, pct)
	local W, H, g = janela(p)
	local lp, hp, pad = 8.15 * size * g, 19 * size * g, 28 * g
	local t = quebrar(txt, math.min(letras, math.max(14, floor((W * pct / 100 - pad) / lp))))
	local maior, n = 0, 0
	for l in (t .. "\n"):gmatch("(.-)\n") do maior = math.max(maior, ulen(l)) n = n + 1 end
	return t, math.min(pct, (maior * lp + pad) / W * 100), (n * hp + 14 * g) / H * 100, g
end

local FUNDO = "[fill:1x1:0,0:#0F1A26D8"
local huds = {}     -- [nome] = {parte = {ids}}
local textos = {frase = "", quadro = ""}

local function tirar(p, parte)
	local h = huds[p:get_player_name()]
	for _, id in ipairs(h and h[parte] or {}) do p:hud_remove(id) end
	if h then h[parte] = nil end
end
-- ancora: {x, y, ax, ay}: posição na tela e lado em que a caixa cresce
local function caixa(p, parte, txt, size, letras, pct, a, cor)
	tirar(p, parte)
	if txt == "" then return 0 end
	local t, w, alt, g = medir(p, txt, size, letras, pct)
	local nome = p:get_player_name()
	huds[nome] = huds[nome] or {}
	local lado = a[3]
	huds[nome][parte] = {
		p:hud_add({type = "image", position = {x = a[1], y = a[2]}, alignment = {x = lado, y = 1},
			scale = {x = -w, y = -alt}, text = FUNDO, z_index = 10}),
		p:hud_add({type = "text", position = {x = a[1], y = a[2]}, alignment = {x = lado, y = 1},
			offset = {x = 14 * g * lado, y = floor(7 * g)}, text = t, number = cor, size = {x = size, y = size}, style = 1, z_index = 11}),
	}
	return alt / 100
end

local vez = {}
function T.retorno(p, txt, seg)
	local nome = p:get_player_name()
	vez[nome] = (vez[nome] or 0) + 1
	local v = vez[nome]
	local y = 0.03 + (huds[nome] and huds[nome].alt or 0.1) + 0.012
	caixa(p, "retorno", txt, 1.4, 62, 62, {0.5, y, 0}, 0xFFE36E)
	if T.sem_prazo then return end
	core.after(seg or 8, function()
		p = core.get_player_by_name(nome)
		if p and vez[nome] == v then tirar(p, "retorno") end
	end)
end
local function refaz(p)
	local nome = p:get_player_name()
	huds[nome] = huds[nome] or {}
	huds[nome].alt = caixa(p, "frase", textos.frase, 1.8, 54, 62, {0.5, 0.03, 0}, 0xFFFFFF)
	caixa(p, "quadro", textos.quadro, 1.2, 36, 28, {0.99, 0.03, -1}, 0xE8F1FF)
	huds[nome].jan = table.concat({janela(p)}, "x")
end
function T.frase(txt) textos.frase = txt for _, p in ipairs(core.get_connected_players()) do refaz(p) end end
function T.quadro(txt) textos.quadro = txt for _, p in ipairs(core.get_connected_players()) do refaz(p) end end
function T.aviso(txt, seg) for _, p in ipairs(core.get_connected_players()) do T.retorno(p, txt, seg) end end

-- nomes amarelos sobre os lugares
local lugares = {}
local function por_lugares(p)
	tirar(p, "lugares")
	local nome = p:get_player_name()
	huds[nome] = huds[nome] or {}
	local ids = {}
	for _, l in ipairs(lugares) do
		table.insert(ids, p:hud_add({type = "waypoint", name = l[1], text = " m", precision = 1, number = 0xFFE680,
			world_pos = l[2], z_index = 5}))
	end
	huds[nome].lugares = ids
end
function T.lugares(lista) lugares = lista or {} for _, p in ipairs(core.get_connected_players()) do por_lugares(p) end end

local dt0 = 0
core.register_globalstep(function(dt)
	dt0 = dt0 + dt
	if dt0 < 1.5 then return end
	dt0 = 0
	for _, p in ipairs(core.get_connected_players()) do
		local h = huds[p:get_player_name()]
		if h and h.jan and h.jan ~= table.concat({janela(p)}, "x") then refaz(p) end
	end
end)
core.register_on_joinplayer(function(p) core.after(0.5, function() if p:is_player() then refaz(p) por_lugares(p) end end) end)
core.register_on_leaveplayer(function(p) huds[p:get_player_name()] = nil end)

----------------------------------------------------------------------
-- Janelas
----------------------------------------------------------------------
local abertas = {}   -- [nome] = função que recebe os campos
local function cabeca(h, titulo)
	return "formspec_version[6]size[14," .. h .. "]style_type[field;border=false;textcolor=#FFFFFF;font_size=*1.3;font=bold]bgcolor[#00000060;true]box[0,0;14," .. h .. ";#14202EFF]box[0,0;14,0.12;#E2B04A]"
		.. "style_type[label;font_size=*1.5;font=bold;textcolor=#FFE36E]label[0.6,0.85;" .. esc(titulo) .. "]"
end
local function corpo(y, h, txt)
	-- barra e sinais de < no texto têm sentido especial no hypertext
	return "hypertext[0.6," .. y .. ";12.8," .. h .. ";t" .. floor(y * 10) .. ";"
		.. esc("<global size=20 color=#FFFFFF halign=justify>" .. txt) .. "]"
end
function T.abrir(p, fs, ao)
	local nome = p:get_player_name()
	abertas[nome] = ao
	core.show_formspec(nome, "vale_nilo:janela", fs)
end
core.register_on_player_receive_fields(function(p, form, campos)
	if form ~= "vale_nilo:janela" then return end
	local f = abertas[p:get_player_name()]
	if f then f(p, campos) end
	return true
end)

-- teste: responde à janela aberta como se fosse o jogador
function T.simular(p, campos)
	local f = abertas[p:get_player_name()]
	if f then f(p, campos) end
	return f ~= nil
end

local ultimo
-- pergunta ou conta fechada com Esc antes do fim: o livro abre de novo, de onde parou
local pendente = {}
local function saiu(q, reabrir)
	pendente[q:get_player_name()] = reabrir
	T.retorno(q, "Use o livro da barra de baixo para voltar.", 15)
end
-- texto simples com um botão; ao (opcional) roda uma vez, no botão ou ao fechar
function T.texto(p, titulo, txt, botao, ao, h)
	h = h or 9
	local feito = false
	ultimo = {titulo, txt, h}
	T.abrir(p, cabeca(h, titulo) .. corpo(1.5, h - 3.2, txt)
		.. "style[ok;bgcolor=#2E8B57;textcolor=#FFFFFF;font_size=*1.3;font=bold]button_exit[4.2," .. (h - 1.5) .. ";5.6,1.1;ok;" .. esc(botao or "Entendi") .. "]",
		function(q, c)
			if feito or not (c.ok or c.quit) then return end
			feito = true
			if ao then ao(q) end
		end)
end
-- a cada fase nova, o livro mostra a instrução do momento
function T.esquecer() pendente, ultimo = {}, nil end
function T.reler(p)
	local r = pendente[p:get_player_name()]
	if r then pendente[p:get_player_name()] = nil r() return end
	if ultimo then T.texto(p, ultimo[1], ultimo[2], "Fechar", nil, ultimo[3])
	elseif (textos.frase or "") ~= "" then
		T.texto(p, "O que fazer agora", textos.frase, "Fechar", nil, 6)
		ultimo = nil
	end
end

function T.confirmar(p, titulo, txt, sim, ao)
	T.abrir(p, cabeca(6.4, titulo) .. corpo(1.5, 3, txt)
		.. "style[nao,sim;font_size=*1.15;font=bold;textcolor=#FFFFFF]style[nao;bgcolor=#2E8B57]style[sim;bgcolor=#A8622B]"
		.. "button_exit[0.6,4.9;6.2,1.1;nao;Voltar e terminar]button_exit[7.2,4.9;6.2,1.1;sim;" .. esc(sim) .. "]",
		function(q, c) if c.sim then ao(q) end end)
end

-- pergunta com quatro alternativas; a errada fica marcada, com o motivo, e dá para tentar de novo
function T.pergunta(p, Q, ao)
	local marcadas = Q.marcadas or {}
	Q.marcadas = marcadas
	local certa, msg = false, nil
	local function fs()
		local f = {cabeca(13.2, Q.titulo), corpo(1.4, 1.5, "<b>" .. Q.texto .. "</b>")}
		local y = 2.9
		for _, o in ipairs({"a", "b", "c", "d"}) do
			local m = marcadas[o]
			table.insert(f, ("style[%s;bgcolor=%s;textcolor=#FFFFFF;font_size=*1.3]button[0.6,%f;12.8,1.45;%s;%s]"):format(
				o, m == "certa" and "#2E8B57" or m and "#7A3B3B" or "#2F4A66", y, o, esc(quebrar(o .. ") " .. Q.op[o], 62))))
			y = y + 1.6
		end
		if msg then table.insert(f, corpo(9.4, 2.2, msg)) end
		if certa then
			table.insert(f, "style[ok;bgcolor=#2E8B57;textcolor=#FFFFFF;font_size=*1.3;font=bold]button_exit[4.2,11.8;5.6,1.1;ok;Continuar]")
		end
		return table.concat(f)
	end
	local acabou = false
	local function tratar(q, c)
		for _, o in ipairs({"a", "b", "c", "d"}) do
			if c[o] and not certa then
				certa = o == Q.certa
				marcadas[o] = certa and "certa" or "errada"
				msg = Q.porque[o]
				T.abrir(q, fs(), tratar)
				return
			end
		end
		if certa and (c.ok or c.quit) and not acabou then
			acabou = true
			Q.marcadas = nil
			ao(q)
		elseif c.quit and not certa then
			saiu(q, function() T.abrir(q, fs(), tratar) end)
		end
	end
	T.abrir(p, fs(), tratar)
end

-- contas: campos = {{chave, rótulo, valor}}; conferir(valores) devolve certo, mensagem
function T.conta(p, titulo, txt, campos, conferir, ao)
	local val, msg, certo, acabou = {}, nil, false, false
	for _, c in ipairs(campos) do val[c[1]] = tostring(c[3] or "") end
	local h = 9.6 + #campos * 1.15
	local function fs()
		local f = {cabeca(h, titulo), corpo(1.4, 3.5, txt)}
		local y = 5
		for _, c in ipairs(campos) do
			table.insert(f, ("style_type[label;font_size=*1.1;font=bold;textcolor=#FFFFFF]label[0.7,%f;%s]"):format(y + 0.45, esc(c[2])))
			if c[4] then
				table.insert(f, ("style[menos_%s,mais_%s;bgcolor=#2F6E9E;textcolor=#FFFFFF;font_size=*1.6;font=bold]button[8.2,%f;0.9,0.9;menos_%s;−]button[11.2,%f;0.9,0.9;mais_%s;+]"):format(c[1], c[1], y, c[1], y, c[1]))
			end
			table.insert(f, ("box[9.3,%f;1.7,0.9;#3E566FFF]field[9.4,%f;1.6,0.9;%s;;%s]field_close_on_enter[%s;false]"):format(y, y, c[1], esc(val[c[1]]), c[1]))
			y = y + 1.15
		end
		if msg then table.insert(f, corpo(y + 0.1, 2.6, msg)) end
		table.insert(f, "style[ok,ver;bgcolor=#2E8B57;textcolor=#FFFFFF;font_size=*1.3;font=bold]")
		table.insert(f, certo and ("button_exit[4.2,%f;5.6,1.1;ok;Continuar]"):format(h - 1.4) or ("button[4.2,%f;5.6,1.1;ver;Conferir]"):format(h - 1.4))
		return table.concat(f)
	end
	local function tratar(q, c)
		if certo then
			if (c.ok or c.quit) and not acabou then acabou = true ao(q, val) end
			return
		end
		for _, k in ipairs(campos) do if c[k[1]] then val[k[1]] = c[k[1]] end end
		if c.quit then
			saiu(q, function() T.abrir(q, fs(), tratar) end)
			return
		end
		for _, k in ipairs(campos) do
			local n = tonumber(val[k[1]]) or 0
			if c["menos_" .. k[1]] then val[k[1]] = tostring(math.max(0, n - 5)) end
			if c["mais_" .. k[1]] then val[k[1]] = tostring(n + 5) end
		end
		if c.ver or c.key_enter then certo, msg = conferir(val) end
		T.abrir(q, fs(), tratar)
	end
	T.abrir(p, fs(), tratar)
end
