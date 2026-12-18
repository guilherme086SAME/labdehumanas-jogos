-- Comandos de teste pedidos pelo pacote do caderno (18/12/2026), antes dos
-- comandos novos: inclinação do céu, minimapa, distância da ponte à capela e
-- névoa vista do mirante. Só o professor os usa; servem ao script de captura.

local V = vale_paisagem
local floor, sqrt, abs = math.floor, math.sqrt, math.abs

local function cmd(nome, def)
	def.privs = {professor = true}
	core.register_chatcommand(nome, def)
end

local function log(msg)
	core.log("action", "[vale_paisagem] " .. msg)
end

-- /teste_ceu 30 inclina a órbita do Sol 30 graus; /teste_ceu ? só lê o valor
cmd("teste_ceu", {
	params = "<graus|?>",
	description = "Teste: inclina a órbita do Sol e da Lua (body_orbit_tilt)",
	func = function(nome, param)
		local g = tonumber(param)
		local partes = {}
		for _, p in ipairs(core.get_connected_players()) do
			if g then p:set_sky({body_orbit_tilt = g}) end
			local ceu = p:get_sky(true)
			table.insert(partes, p:get_player_name() .. ": " .. tostring(ceu.body_orbit_tilt))
		end
		return true, "body_orbit_tilt = " .. table.concat(partes, ", ")
	end,
})

-- Só o modo superfície, já ligado, sem precisar do item de mapa
cmd("teste_minimapa", {
	description = "Teste: liga o minimapa em modo superfície",
	func = function(nome)
		local p = core.get_player_by_name(nome)
		if not p then return false end
		p:set_minimap_modes({
			{type = "off", label = "Mapa desligado"},
			{type = "surface", size = 256, label = "Mapa do vale"},
		}, 1)
		p:hud_set_flags({minimap = true, minimap_radar = false})
		local fl = p:hud_get_flags()
		local inv = p:get_inventory()
		local tem_mapa = inv:contains_item("main", "mcl_maps:filled_map")
			or inv:contains_item("main", "mcl_maps:empty_map")
		return true, ("minimap=%s radar=%s; item de mapa no inventário: %s"):format(
			tostring(fl.minimap), tostring(fl.minimap_radar), tem_mapa and "sim" or "não")
	end,
})

-- /teste_nevoa 200 limita a visão a 200 m; /teste_nevoa -1 devolve ao cliente
cmd("teste_nevoa", {
	params = "<metros>",
	description = "Teste: limita a distância de visão (fog_distance)",
	func = function(_, param)
		local n = tonumber(param) or -1
		for _, p in ipairs(core.get_connected_players()) do
			p:set_sky({fog = {fog_distance = n, fog_start = -1}})
		end
		return true, "fog_distance = " .. n
	end,
})

-- Entrada da capela: o prédio liga a porta à rua por um caminho de terra
-- batida (decoracao.lua). Procura, perto da capela, a linha de caminho que sai
-- da rua para leste e devolve o ponto onde ela termina, na porta.
local function porta_da_capela()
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
	return melhor
end

cmd("teste_medir", {
	description = "Teste: distâncias da ponte à capela e do mirante aos planos",
	func = function()
		core.load_area({x = -60, y = 0, z = 0}, {x = -25, y = 40, z = 75})
		local zp = floor((V.ESTRADA_Z[1] + V.ESTRADA_Z[2]) / 2)
		local cx = V.centro(zp)
		local ponte = {x = cx, z = zp}
		local porta = porta_da_capela()
		local L = {}
		local function add(s) table.insert(L, s); log("medida: " .. s) end
		add(("centro da ponte: x=%.1f z=%d"):format(cx, zp))
		if not porta then
			add("porta da capela não encontrada")
			return true, table.concat(L, " | ")
		end
		add(("porta da capela: %s"):format(core.pos_to_string(porta)))
		local reta = sqrt((porta.x - cx) ^ 2 + (porta.z - zp) ^ 2)
		add(("em linha reta: %.0f m"):format(reta))
		-- a pé: pela estrada até o meio da rua, pela rua até a altura da porta e
		-- da rua até a porta
		local rua = (V.RUA_X[1] + V.RUA_X[2]) / 2
		local a = abs(cx - rua)
		local b = abs(porta.z - zp)
		local c = abs(porta.x - rua)
		add(("a pé: estrada %.0f m + rua %.0f m + até a porta %.0f m = %.0f m"):format(a, b, c, a + b + c))
		-- do mirante aos lugares que formam os planos
		local M = V.MIRANTE
		-- ponto mais alto da encosta oeste na linha do mirante (z = 12)
		local xc, hc = -60, -1000
		for x = -60, V.AREA.x1, -1 do
			local H = V.perfil(x, M.z)
			if H > hc then xc, hc = x, H end
		end
		add(("encosta oeste: ponto mais alto em x=%d, y=%d (mirante y=%s)"):format(xc, hc, tostring(M.y)))
		local lugares = {
			{"pasto ao lado do mirante", 93, 14},
			{"lavoura leste", 45, 20},
			{"rio na ponte", ponte.x, ponte.z},
			{"capela", -43, 58},
			{"vila (rua)", rua, 30},
			{"clareira", -105, -10},
			{"pinheiral", -85, 104},
			{"ponto mais alto da encosta oeste", xc, M.z},
		}
		for _, l in ipairs(lugares) do
			add(("mirante -> %s: %.0f m"):format(l[1], sqrt((l[2] - M.x) ^ 2 + (l[3] - M.z) ^ 2)))
		end
		return true, table.concat(L, " | ")
	end,
})
