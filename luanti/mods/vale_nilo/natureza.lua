-- Plantas e bichos do vale. Árvores do Egito antigo: tamareira, sicômoro e acácia-do-nilo.
-- Na água rasa, papiro e lótus. As imagens são do jogo base, com a cor puxada para o verde;
-- crocodilo, hipopótamo e ganso são modelos livres (ver LICENCA-animais.txt).

local N = vale_nilo
local floor, abs = math.floor, math.abs
local por = N.por_estr

local semente = 911
local function sorte(a, b)
	semente = (semente * 1103515245 + 12345) % 2147483648
	local r = floor(semente / 65536) % 10000 / 10000
	if a then return a + floor(r * (b - a + 1)) end
	return r
end
local function chao(x, z) return (N.perfil(floor(x + 0.5), floor(z + 0.5))) end

----------------------------------------------------------------------
-- Blocos
----------------------------------------------------------------------
local function folha(nome, desc, tile)
	core.register_node("vale_nilo:" .. nome, {description = desc, drawtype = "allfaces_optional", paramtype = "light", waving = 2,
		is_ground_content = false, tiles = {tile}, use_texture_alpha = "clip",
		groups = {handy = 1, not_in_creative_inventory = 1}, sounds = mcl_sounds.node_sound_leaves_defaults()})
end
folha("folha_sicomoro", "Folha de sicômoro", "default_leaves.png^[multiply:#6fa23c")
folha("folha_acacia", "Folha de acácia", "default_acacia_leaves.png^[multiply:#b9d873")
local function madeira(nome, desc, tile, topo, r)
	core.register_node("vale_nilo:" .. nome, {description = desc, drawtype = "nodebox", paramtype = "light", is_ground_content = false,
		node_box = {type = "fixed", fixed = {-r, -0.5, -r, r, 0.5, r}}, tiles = {topo, topo, tile},
		groups = {handy = 1, not_in_creative_inventory = 1}, sounds = mcl_sounds.node_sound_wood_defaults()})
end
madeira("tronco_sicomoro", "Tronco de sicômoro", "default_tree.png", "default_tree_top.png", 0.5)
madeira("tronco_acacia", "Tronco de acácia", "default_acacia_tree.png", "default_acacia_tree_top.png", 0.28)

-- fica = 1: a planta continua no lugar quando a água sobe
local function planta(nome, desc, tile, extra)
	local d = {description = desc, drawtype = "plantlike", paramtype = "light", sunlight_propagates = true, waving = 1,
		walkable = false, buildable_to = true, pointable = false, tiles = {tile}, drop = "",
		groups = {not_in_creative_inventory = 1}, sounds = mcl_sounds.node_sound_leaves_defaults()}
	for k, v in pairs(extra or {}) do d[k] = v end
	core.register_node("vale_nilo:" .. nome, d)
end
local FICA = {not_in_creative_inventory = 1, fica_na_agua = 1}
planta("papiro", "Papiro", "mcl_core_papyrus.png^[multiply:#8fc04e", {groups = FICA, waving = 0})
planta("papiro_topo", "Papiro", "mcl_flowers_double_plant_fern_top.png^[multiply:#a6d655", {groups = FICA, visual_scale = 1.5})
planta("capim", "Capim da margem", "mcl_flowers_tallgrass.png^[multiply:#86bd4c")
planta("trevo", "Trevo para o gado", "mcl_flowers_tallgrass.png^[multiply:#5fae45", {visual_scale = 0.8, paramtype2 = "meshoptions", place_param2 = 3})
planta("papoula", "Papoula", "mcl_flowers_poppy.png")
planta("centaurea", "Centáurea", "mcl_flowers_cornflower.png")
planta("horta_1", "Horta: alface", "mcl_farming_beetroot_2.png^[multiply:#d8ff9a", {paramtype2 = "meshoptions"})
planta("horta_2", "Horta: cebola e alho", "farming_carrot_3.png^[multiply:#c8ffb0", {paramtype2 = "meshoptions"})
-- lótus: a folha boia, e a flor sai rente à água
core.register_node("vale_nilo:lotus_folha", {
	description = "Folha de lótus", drawtype = "nodebox", paramtype = "light", sunlight_propagates = true, walkable = false,
	pointable = false, buildable_to = true, drop = "", use_texture_alpha = "clip", tiles = {"flowers_waterlily.png^[multiply:#c9ff9a"},
	node_box = {type = "fixed", fixed = {-0.5, -0.54, -0.5, 0.5, -0.53, 0.5}}, groups = FICA,
})
planta("lotus_branco", "Lótus branco", "[combine:16x16:0,8=mcl_flowers_tulip_white.png", {groups = FICA, waving = 0, visual_scale = 1.2})
planta("lotus_azul", "Lótus azul", "[combine:16x16:0,7=mcl_flowers_cornflower.png^[colorize:#a9c4ff:95", {groups = FICA, waving = 0, visual_scale = 1.1})

----------------------------------------------------------------------
-- Árvores
----------------------------------------------------------------------
local function copa(x, y, z, r, alto, nome)
	for h = 0, alto do
		local rr = r * math.sqrt(math.max(0, 1 - ((h - alto * 0.35) / (alto * 0.75)) ^ 2))
		for i = -r, r do
			for j = -r, r do
				local d = math.sqrt(i * i + j * j)
				if d <= rr + 0.2 and not (d > rr - 0.9 and sorte() < 0.3) then por(x + i, y + h, z + j, nome) end
			end
		end
	end
end
-- sicômoro: tronco grosso e curto, copa larga e fechada
local function sicomoro(x, z)
	local y, alt = chao(x, z), sorte(3, 4)
	copa(x, y + alt, z, sorte(3, 4), 4, "vale_nilo:folha_sicomoro")
	for h = 1, alt + 1 do por(x, y + h, z, "vale_nilo:tronco_sicomoro") end
end
-- acácia: tronco fino que se abre em dois, copa baixa e achatada
local function acacia(x, z)
	local y, alt = chao(x, z), sorte(4, 5)
	local s = sorte() < 0.5 and 1 or -1
	for _, l in ipairs({s, -s}) do
		local topo = y + alt + (l == s and 1 or 0)
		copa(x, topo, z + 2 * l, 3, 1, "vale_nilo:folha_acacia")
		por(x, y + alt - 1, z + l, "vale_nilo:tronco_acacia")
		for h = alt - 1, topo - y do por(x, y + h, z + 2 * l, "vale_nilo:tronco_acacia") end
	end
	for h = 1, alt - 1 do por(x, y + h, z, "vale_nilo:tronco_acacia") end
end

local function arvores()
	local function uma(x, z) if sorte() < 0.5 then sicomoro(x, z) else acacia(x, z) end end
	-- diques entre os campos vizinhos (os dois do aluno ficam livres para a vista)
	for k = -4, 4 do
		if k ~= 0 and k ~= 1 then
			local z = 48 * k - 23
			for x = -34, 30, 16 do if z > N.AREA.z1 + 6 and sorte() < 0.7 then uma(x + sorte(-3, 3), z) end end
		end
	end
	-- beira das aldeias, fora das casas e do celeiro
	for _, t in ipairs({{30, 78}, {144, 200}, {-150, -114}, {-90, -84}, {-38, -30}}) do
		for z = t[1], t[2], 9 do uma(-61 + sorte(-3, 3), z + sorte(0, 2)) end
	end
	-- margem leste: na beira do rio e atrás dos campos
	for z = N.AREA.z1 + 8, N.AREA.z2 - 8, 13 do
		local m = floor(N.margem_l(z))
		if sorte() < 0.6 then acacia(m + 51 + sorte(0, 4), z) end
		if sorte() < 0.5 then sicomoro(m + 7, z + 5) end
	end
	-- dique da margem oeste, longe do campo do aluno
	for z = N.AREA.z1 + 10, N.AREA.z2 - 10, 20 do
		local _, zt = N.tanque(z)
		if abs(z) > 34 and not (zt >= -12 and zt <= 2) then uma(42, z) end
	end
end

----------------------------------------------------------------------
-- Papiro na água rasa; lótus boiando perto dele
----------------------------------------------------------------------
N.LOTUS = {}
local function passagem(z)
	local _, zt = N.tanque(z)
	return (zt >= -9 and zt <= -1) or (z > -19 and z < 21)
end
local function agua_rasa(z1, z2, boia)
	for z = z1, z2 do
		for lado = 0, 1 do
			local m = lado == 0 and floor(N.margem_o(z)) or math.ceil(N.margem_l(z))
			local s = lado == 0 and 1 or -1
			local livre = not (lado == 0 and passagem(z))
			for d = -2, 5 do
				local x = m + s * d
				local H, r = chao(x, z), N.R2(x + 40, z)
				if livre and H >= 5 and H <= 8 and r > (d > 3 and 0.35 or -0.15) then
					local alt = math.max(1, 7 - H) + sorte(1, 3)
					for h = 1, alt do por(x, H + h, z, "vale_nilo:papiro") end
					por(x, H + alt + 1, z, "vale_nilo:papiro_topo")
				end
			end
			for d = 6, 13 do
				local x = m + s * d
				if chao(x, z) < 7 and N.R2(x, z + 60) > 0.3 and sorte() < 0.5 then
					local v = sorte()
					local tipo = v < 0.14 and "branco" or v < 0.3 and "azul" or "folha"
					if boia then table.insert(N.LOTUS, {x, z, tipo}) else por(x, 8, z, "vale_nilo:lotus_" .. tipo) end
				end
			end
		end
	end
end
-- o lótus boia: sai e volta na altura nova da água
local boiando = {}
function N.lotus_tirar()
	for _, p in ipairs(boiando) do
		if core.get_node(p).name:find("vale_nilo:lotus") then core.set_node(p, {name = p.y <= N.nivel and "vale_nilo:agua" or "air"}) end
	end
	boiando = {}
end
function N.lotus_por()
	local y = N.nivel
	for _, l in ipairs(N.LOTUS) do
		local p = {x = l[1], y = y + 1, z = l[2]}
		if core.get_node(p).name == "air" and core.get_node({x = p.x, y = y, z = p.z}).name == "vale_nilo:agua" then
			core.set_node(p, {name = "vale_nilo:lotus_" .. (l[3] == "folha" and "folha" or l[3])})
			table.insert(boiando, p)
		end
	end
end
function N.lotus_esquecer() boiando = {} end

N.sicomoro, N.acacia = sicomoro, acacia
arvores()
agua_rasa(N.AREA.z1, N.AREA.z2, true)
-- o vale continua para o sul, com as mesmas plantas
do
	local z1, z2 = N.MAPA.z1 + 4, N.AREA.z1 - 1
	agua_rasa(z1, z2, false)
	for z = z1, z2, 7 do
		local _, zt = N.tanque(z)
		if not (zt >= -10 and zt <= 0) then
			local v = sorte()
			if v < 0.6 then N.palmeira(41 + sorte(0, 3), z + sorte(0, 2)) elseif v < 0.75 then acacia(42, z) elseif v < 0.85 then sicomoro(42, z) end
		end
		local m = floor(N.margem_l(z))
		if sorte() < 0.6 then N.palmeira(m + 8, z + sorte(0, 2)) end
		if sorte() < 0.35 and N.plano_livre(m + 52, z, 4) then acacia(m + 52, z) end
		if sorte() < 0.4 then N.palmeira(-55 + sorte(-1, 0), z) end
		if sorte() < 0.3 and N.plano_livre(-61, z, 6) and z < -214 then
			if sorte() < 0.5 then sicomoro(-61, z) else acacia(-61, z) end
		end
	end
	for k = floor(z1 / 48), -5 do
		for x = -34, 30, 16 do
			if sorte() < 0.6 then (sorte() < 0.5 and sicomoro or acacia)(x + sorte(-3, 3), 48 * k - 23) end
		end
	end
end

----------------------------------------------------------------------
-- Planta que nasce sozinha em cada coluna fora dos campos do aluno
----------------------------------------------------------------------
function N.planta_natural(x, z, H, zona)
	if zona == "jardim" then       -- nada nasce em cima de piso, escada ou lago
		for _, b in ipairs(N.estr[x] and N.estr[x][z] or {}) do if b[1] >= H - 2 and b[1] <= H + 1 then return end end
	end
	local r = N.R2(x, z)
	local v = (x * 73 + z * 151 + x * z * 7) % 100
	if zona == "campo" or zona == "campo_l" then
		local k, zt = N.tanque(z)
		if k ~= 0 or zona == "campo_l" then
			-- hortas perto da água, em canteiros, e trevo para o gado
			local d = zona == "campo" and 37 - x or x - N.margem_l(z) - 9
			if d >= 2 and d <= 14 and zt % 6 < 4 and zt > -20 then return "vale_nilo:horta_" .. (floor(zt / 6) % 2 + 1), 3 end
			if r > 0.05 and d > 16 then return "vale_nilo:trevo", 3 end
		elseif r > 0.6 then return "vale_nilo:trevo", 3 end
		if r < -0.6 then return "mcl_flowers:short_dry_grass", 0 end
		return
	end
	if zona == "dique" or zona == "margem" or zona == "beira" or zona == "jardim" or (zona == "deserto" and N.verde(x, z, H, zona)) then
		if not N.verde(x, z, H, zona) then return end
		if v < 4 then return "vale_nilo:papoula", 0 elseif v < 8 then return "vale_nilo:centaurea", 0
		elseif v < 34 then return "vale_nilo:capim", 0 end
	elseif zona == "deserto" and r > 1.0 and x < 0 then return "mcl_core:deadbush", 0 end
end
-- onde a terra tem grama: diques, margens e a faixa das aldeias
function N.verde(x, z, H, zona)
	local r = N.R2(x, z)
	if zona == "dique" then return r > ((x >= 40 or x > 100) and -0.5 or -0.1) end
	if zona == "margem" then return r > -0.4 and H > 7 end
	if zona == "beira" then return r > -0.2 end
	if zona == "jardim" then return r > -0.45 end
	if zona == "deserto" then
		if x > 100 then return r > -0.3 and H <= 14 end
		return H == 14 and N.plano_livre(x, z, 0) and x > -72 and r > -0.25 + math.max(0, -64 - x) * 0.12
	end
	return false
end

----------------------------------------------------------------------
-- Bichos. O corpo acompanha a altura da água quando ela sobe
----------------------------------------------------------------------
local function m3(t) return {x = t, y = t} end
N.BICHOS = {
	crocodilo = {mesh = "vale_crocodilo.b3d", tex = {"vale_crocodilo.png"}, tam = m3(1.25), parado = {0, 100, 25}, anda = {400, 500, 40}, afunda = 0.72, giro = 0},
	hipopotamo = {mesh = "vale_hipopotamo.b3d", tex = {"vale_hipopotamo.png"}, tam = m3(1.2), parado = {100, 200, 20}, anda = {300, 400, 20}, afunda = 1.05, giro = 0},
	ganso = {mesh = "vale_ganso.b3d", tex = {"vale_ganso.png"}, tam = m3(1), parado = {0, 100, 30}, anda = {450, 550, 40}, afunda = 0.28, giro = 0},
	vaca = {mesh = "mobs_mc_cow.b3d", tex = {"mobs_mc_cow.png^[multiply:#e0b48a", "blank.png"}, tam = m3(1), parado = {0, 0, 0}, anda = {0, 40, 20}, afunda = 0, giro = 0},
	burro = {mesh = "mobs_mc_horse.b3d", tex = {"blank.png", "mobs_mc_donkey.png", "blank.png"}, tam = m3(2.5), parado = {0, 0, 0}, anda = {0, 40, 20}, afunda = 0, giro = 0},
}
-- raio: o bicho dá voltas numa elipse; sem raio, fica parado
local function bicho(tipo, x, z, yaw, rx, rz, vel, fase)
	table.insert(N.GENTE, {ent = "bicho", tipo = tipo, pos = {x = x, y = 8, z = z}, yaw = yaw or 0, rx = rx, rz = rz, vel_b = vel, fase = fase or 0})
end
function N.montar_bichos()
	for _, b in ipairs({
		{"crocodilo", 66, 17, 0.6}, {"crocodilo", 69, 24, 2.4}, {"crocodilo", 65, 29, 1.7}, {"crocodilo", 64, -64, 2.2}, {"crocodilo", 126, -36, 0.4},
		{"crocodilo", 74, -8, 0, 7, 16, 0.05, 0}, {"crocodilo", 88, 60, 0, 9, 22, 0.04, 2}, {"crocodilo", 70, -44, 0, 5, 12, 0.05, 4},
		{"hipopotamo", 61, -30, 0.5}, {"hipopotamo", 64, -34, 2.2}, {"hipopotamo", 66, -27, 4}, {"hipopotamo", 62, 52, 1}, {"hipopotamo", 66, 56, 3.4},
		{"hipopotamo", 72, -30, 0, 5, 7, 0.05, 1},
		{"vaca", -57, 38, 1.2}, {"vaca", -58, 44, 2.6}, {"vaca", -60, -34, 0.4}, {"vaca", -56, 68, 4}, {"vaca", 42.5, -58, 1}, {"vaca", 43, 76, 3},
		{"burro", -55, -46, 1.4}, {"burro", -56, 26, 2.8}, {"burro", -56, 80, 0.5},
		{"ganso", -56, 30, 1}, {"ganso", -57, 31.5, 1.6}, {"ganso", -55.5, 32.5, 0.4}, {"ganso", 42, 27, 2}, {"ganso", 43, 28.5, 1.2}, {"ganso", 41.5, 29.4, 2.8},
	}) do bicho(unpack(b)) end
	for i = 0, 4 do bicho("ganso", 62, 2, 0, 5, 11, 0.09, i * 0.16) end
	for i = 0, 3 do bicho("ganso", 130, 20, 0, 5, 14, 0.08, i * 0.16) end
end
local function altura(x, z, afunda)
	local h = N.altura(floor(x + 0.5), floor(z + 0.5))
	return math.max(h + 0.5, N.nivel + 0.45 - afunda)
end
core.register_entity("vale_nilo:bicho", {
	initial_properties = {visual = "mesh", mesh = "vale_ganso.b3d", textures = {"vale_ganso.png"}, physical = false, pointable = false,
		static_save = false, collisionbox = {-0.5, 0, -0.5, 0.5, 1, 0.5}},
	on_step = function(self, dt)
		local g = self.g
		if not g then return end
		self.t = (self.t or 0) + dt
		if g.rx then
			if self.t < 0.1 then return end
			g.fase = g.fase + self.t * g.vel_b
			self.t = 0
			local a = g.fase
			local x, z = g.pos.x + g.rx * math.cos(a), g.pos.z + g.rz * math.sin(a)
			self.object:move_to({x = x, y = altura(x, z, g.b.afunda), z = z}, true)
			self.object:set_yaw(math.atan2(g.rx * math.sin(a), g.rz * math.cos(a)) + g.b.giro)
		elseif self.t > 1 then
			self.t = 0
			local p = self.object:get_pos()
			local y = altura(p.x, p.z, g.b.afunda)
			if abs(y - p.y) > 0.02 then self.object:move_to({x = p.x, y = y, z = p.z}, true) end
		end
	end,
})
function N.vestir_bicho(o, g)
	local b = N.BICHOS[g.tipo]
	g.b = b
	o:set_properties({mesh = b.mesh, textures = b.tex, visual_size = b.tam})
	local a = g.rx and b.anda or b.parado
	o:set_animation({x = a[1], y = a[2]}, a[3], 0, true)
	o:set_yaw((g.yaw or 0) + b.giro)
	o:set_pos({x = g.pos.x, y = altura(g.pos.x, g.pos.z, b.afunda), z = g.pos.z})
end
