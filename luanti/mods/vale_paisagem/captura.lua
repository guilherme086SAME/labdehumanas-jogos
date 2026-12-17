-- Modo de captura: só liga se existir captura_pedido.txt na pasta do mundo.
-- Cada linha: nome  x,y,z(câmera)  x,y,z(alvo)  hora(0 a 1)
-- O mod posiciona a câmera e escreve captura_pronta.txt; o script de fora tira a
-- foto e responde com captura_feita.txt. No fim, escreve captura_fim.txt.

local V = vale_paisagem
local wp = core.get_worldpath()

local f = io.open(wp .. "/captura_pedido.txt", "r")
if not f then return end

local num = "([%-%d%.]+)"
local padrao = "^(%S+)%s+" .. num .. "," .. num .. "," .. num .. "%s+" .. num .. "," .. num .. "," .. num .. "%s*([%d%.]*)"
local vistas = {}
for linha in f:lines() do
	local nome, px, py, pz, tx, ty, tz, hora = linha:match(padrao)
	if nome then
		table.insert(vistas, {
			nome = nome,
			p = vector.new(tonumber(px), tonumber(py), tonumber(pz)),
			alvo = vector.new(tonumber(tx), tonumber(ty), tonumber(tz)),
			hora = tonumber(hora) or 0.34,
		})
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

local function limpar_tela(player)
	player:hud_set_flags({hotbar = false, healthbar = false, crosshair = false, wielditem = false,
		breathbar = false, minimap = false, minimap_radar = false, basic_debug = false, chat = false})
	for id = 0, 400 do player:hud_remove(id) end
	player:set_clouds({height = 160, density = 0.35, thickness = 10, speed = {x = -1.5, z = 0.5}})
end

local fila, estado, espera = 1, "esperando", 0
core.register_globalstep(function(dtime)
	if not V.pronto or estado == "fim" then return end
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
			return
		end
		core.set_timeofday(v.hora)
		posicionar(player, v)
		limpar_tela(player)
		estado, espera = "carregando", 0
	elseif estado == "carregando" and espera > ((fila == 1) and 70 or 25) then
		limpar_tela(player)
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
