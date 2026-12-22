-- Modo de captura: só liga se existir captura_pedido.txt na pasta do mundo.
-- Cada linha: nome  x,y,z(câmera)  x,y,z(alvo)  hora(0 a 1)  [opções]
-- Opções, separadas por espaço depois da hora:
--   hud            mantém o HUD das atividades e a barra de itens na foto
--   mapa           mantém o minimapa ligado na foto
--   espera=N       segundos de espera antes da foto (padrão 25; a primeira, 70)
--   cmd=/a x|/b y  comandos rodados pelo jogador da captura antes da espera
-- Cada comando e a resposta dele vão para comandos_testados.txt, na pasta do mundo.
-- O mod posiciona a câmera e escreve captura_pronta.txt; o script de fora tira a
-- foto e responde com captura_feita.txt. No fim, escreve captura_fim.txt.

local V = vale_paisagem
local wp = core.get_worldpath()

local f = io.open(wp .. "/captura_pedido.txt", "r")
if not f then return end

local num = "([%-%d%.]+)"
local padrao = "^(%S+)%s+" .. num .. "," .. num .. "," .. num .. "%s+" .. num .. "," .. num .. "," .. num
	.. "%s*([%d%.]*)%s*(.*)$"
local vistas = {}
for linha in f:lines() do
	linha = linha:gsub("^\239\187\191", "")   -- BOM que o PowerShell 5 grava no UTF-8
	local nome, px, py, pz, tx, ty, tz, hora, resto = linha:match(padrao)
	if nome then
		local v = {
			nome = nome,
			p = vector.new(tonumber(px), tonumber(py), tonumber(pz)),
			alvo = vector.new(tonumber(tx), tonumber(ty), tonumber(tz)),
			hora = tonumber(hora) or 0.34,
		}
		resto = resto or ""
		v.hud = resto:find("%f[%w]hud%f[%W]") ~= nil
		v.mapa = resto:find("%f[%w]mapa%f[%W]") ~= nil
		v.espera = tonumber(resto:match("espera=(%d+)"))
		local c = resto:match("cmd=(.*)$")
		if c then
			v.cmds = {}
			for um in c:gmatch("[^|]+") do table.insert(v.cmds, (um:gsub("^%s+", ""):gsub("%s+$", ""))) end
		end
		table.insert(vistas, v)
	end
end
f:close()
core.log("action", "[vale_paisagem] modo de captura com " .. #vistas .. " vistas")

local function escrever(nome, txt)
	local h = io.open(wp .. "/" .. nome, "w")
	h:write(txt or "")
	h:close()
end
local function existe(nome)
	local h = io.open(wp .. "/" .. nome, "r")
	if h then h:close() return true end
	return false
end
os.remove(wp .. "/captura_pronta.txt")
os.remove(wp .. "/captura_feita.txt")
os.remove(wp .. "/captura_fim.txt")

-- O jogador fica parado no ar: sem gravidade, sem andar, e a posição é
-- reposta a cada segundo.
local function congelar(player)
	for _, atr in ipairs({"gravity", "speed", "jump"}) do
		if playerphysics then
			playerphysics.add_physics_factor(player, atr, "vale_captura", 0)
		end
	end
	if not playerphysics then
		player:set_physics_override({gravity = 0, speed = 0, jump = 0})
	end
end

local atual
local function posicionar(player, v)
	atual = v
	congelar(player)
	-- o olho fica ~1,6 m acima do pé
	player:set_pos(vector.offset(v.p, 0, -1.6, 0))
	local d = vector.subtract(v.alvo, v.p)
	player:set_look_horizontal(math.atan2(-d.x, d.z))
	player:set_look_vertical(math.atan2(-d.y, math.sqrt(d.x * d.x + d.z * d.z)))
end

local function limpar_tela(player, v)
	if v and v.hud then
		-- foto da atividade: fica o HUD do vale, a barra de itens e o chat
		player:hud_set_flags({hotbar = true, healthbar = false, crosshair = true, wielditem = true,
			breathbar = false, minimap = v.mapa, minimap_radar = false, basic_debug = false, chat = true})
		player:set_clouds({height = 160, density = 0.35, thickness = 10, speed = {x = -1.5, z = 0.5}})
		return
	end
	player:hud_set_flags({hotbar = false, healthbar = false, crosshair = false, wielditem = false,
		breathbar = false, minimap = false, minimap_radar = false, basic_debug = false, chat = false})
	for id = 0, 400 do player:hud_remove(id) end
	player:set_clouds({height = 160, density = 0.35, thickness = 10, speed = {x = -1.5, z = 0.5}})
end

local function rodar_comandos(player, v)
	local nome = player:get_player_name()
	core.close_formspec(nome, "")
	if V.ativ then
		-- cada vista mostra só o retorno dos próprios comandos
		V.ativ.sem_prazo = true
		V.ativ.limpar_retorno(player)
	end
	if not v.cmds then return end
	local h = io.open(wp .. "/comandos_testados.txt", "a")
	for _, linha in ipairs(v.cmds) do
		local c, param = linha:match("^/(%S+)%s*(.*)$")
		local def = c and core.registered_chatcommands[c]
		local ok, msg
		if not def then
			ok, msg = false, "comando inexistente"
		elseif def.privs and not core.check_player_privs(nome, def.privs) then
			ok, msg = false, "sem privilégio"
		else
			ok, msg = def.func(nome, param)
		end
		local txt = ("[%s] %s -> %s: %s"):format(v.nome, linha, ok and "ok" or "FALHOU", tostring(msg or ""))
		core.log("action", "[vale_paisagem] " .. txt)
		if h then h:write(txt:gsub("\n", " | ") .. "\n") end
	end
	if h then h:close() end
end

local fila, estado, espera = 1, "esperando", 0
core.register_globalstep(function(dtime)
	if not V.pronto or not V.epocas_prontas or not V.marcos_prontos or not V.bairro_pronto or estado == "fim" then
		return
	end
	local player = core.get_connected_players()[1]
	if not player then return end
	espera = espera + dtime
	if atual and estado ~= "fotografando" then
		local alvo = vector.offset(atual.p, 0, -1.6, 0)
		if vector.distance(player:get_pos(), alvo) > 0.05 then
			player:set_pos(alvo)
		end
	end
	if estado == "esperando" then
		local v = vistas[fila]
		if not v then
			escrever("captura_fim.txt", "fim")
			estado = "fim"
			-- desliga normalmente, para o mod devolver o que as atividades mudaram
			core.request_shutdown("Capturas prontas.", false, 0)
			return
		end
		core.set_timeofday(v.hora)
		posicionar(player, v)
		limpar_tela(player, v)
		rodar_comandos(player, v)
		posicionar(player, v)
		estado, espera = "carregando", 0
	elseif estado == "carregando" and espera > (vistas[fila].espera or ((fila == 1) and 70 or 25)) then
		limpar_tela(player, vistas[fila])
		posicionar(player, vistas[fila])
		estado, espera = "firmando", 0
	elseif estado == "firmando" and espera > 2 then
		escrever("captura_pronta.txt", vistas[fila].nome)
		estado, espera = "fotografando", 0
	elseif estado == "fotografando" and existe("captura_feita.txt") then
		os.remove(wp .. "/captura_feita.txt")
		os.remove(wp .. "/captura_pronta.txt")
		fila = fila + 1
		estado, espera = "esperando", 0
	end
end)

core.register_on_joinplayer(function(player)
	core.after(0.2, function()
		if vistas[1] and player:is_player() then
			posicionar(player, vistas[1])
		end
	end)
end)
