-- Pessoas do vale. Usam o modelo e as camadas de roupa que já vêm no jogo base (pele, cabelo,
-- olhos e calção branco), sem camisa, como nas pinturas de trabalhadores do Reino Antigo.

local N = vale_nilo
local floor = math.floor

local function camada(nome, cor)
	return "(" .. nome .. "_mask.png^[colorize:" .. cor .. ":alpha)^" .. nome .. ".png"
end
local function roupa(pele, cabelo, olho)
	return "(" .. camada("mcl_skins_base_1", pele) .. ")^(" .. camada("mcl_skins_bottom_3", "#f4efe2")
		.. ")^mcl_skins_eye_" .. olho .. ".png^mcl_skins_mouth_1.png^(" .. camada("mcl_skins_hair_" .. cabelo, "#17100c") .. ")"
end
local ROUPAS = {
	roupa("#8a5532", 2, 1), roupa("#7a4727", 3, 1), roupa("#99633c", 8, 1), roupa("#6d3f24", 6, 1),
}
local ANIM = {
	parado = {{x = 0, y = 79}, 30}, andar = {{x = 168, y = 187}, 24}, cavar = {{x = 189, y = 198}, 9},
}

core.register_entity("vale_nilo:pessoa", {
	initial_properties = {
		visual = "mesh", mesh = "mcl_armor_character.b3d", textures = {ROUPAS[1], "blank.png", "blank.png"},
		visual_size = {x = 1, y = 1}, physical = false, pointable = false, static_save = false,
		collisionbox = {-0.3, 0, -0.3, 0.3, 1.8, 0.3}, stepheight = 0,
	},
	on_step = function(self)
		local g = self.g
		if not g or not g.ate then return end
		local p = self.object:get_pos()
		if (g.ate.z - p.z) * g.sentido <= 0 then self.object:set_pos(g.pos) end
	end,
})
core.register_entity("vale_nilo:bloco", {
	initial_properties = {
		visual = "cube", visual_size = {x = 1.5, y = 1.1}, physical = false, pointable = false, static_save = false,
		textures = {"mcl_amethyst_calcite_block.png^[colorize:#fff0cf:150", "mcl_amethyst_calcite_block.png^[colorize:#fff0cf:150", "mcl_amethyst_calcite_block.png^[colorize:#fff0cf:150",
			"mcl_amethyst_calcite_block.png^[colorize:#fff0cf:150", "mcl_amethyst_calcite_block.png^[colorize:#fff0cf:150", "mcl_amethyst_calcite_block.png^[colorize:#fff0cf:150"},
	},
	on_step = function(self)
		local g = self.g
		local p = self.object:get_pos()
		if g and g.ate and (g.ate.z - p.z) * g.sentido <= 0 then self.object:set_pos(g.pos) end
	end,
})

N.GENTE = {}
local function gente(def) table.insert(N.GENTE, def) return def end

local function montar()
	-- equipes que puxam blocos pela rampa: duas filas de homens com cordas e o bloco atrás
	local P = N.PIR
	for t = 0, 3 do
		local z0 = -112 + t * 48
		local function ponto(z, dx)
			local r = (z + 119) * 0.155 + 1
			return {x = P.cx + P.meia - r / P.inc + 3 + dx, y = P.y0 + r + 0.5, z = z}
		end
		local vel = 0.55
		local function anda(z, dx, quem, dy)
			local a, b = ponto(z, dx), ponto(z + 44, dx)
			a.y, b.y = a.y + (dy or 0), b.y + (dy or 0)
			local d = vector.direction(a, b)
			gente({pos = a, ate = b, sentido = 1, vel = vector.multiply(d, vel), yaw = 0, anim = "andar", ent = quem, r = t + math.floor(z)})
		end
		for k = 0, 3 do
			anda(z0 + 4 + k * 1.6, -0.7, "pessoa")
			anda(z0 + 4 + k * 1.6, 0.7, "pessoa")
		end
		anda(z0 + 1.5, 0, "bloco", 0.55)
	end
	-- padaria, canteiro, celeiro e campos vizinhos
	local pd, ce = N.PADARIA, N.CELEIRO
	for i, c in ipairs({
		{pd.x - 2, pd.y + 0.5, pd.z - 4, math.pi / 2, "cavar"}, {pd.x - 2, pd.y + 0.5, pd.z, math.pi / 2, "cavar"},
		{pd.x + 1.5, pd.y + 0.5, pd.z + 3, -math.pi / 2, "parado"}, {pd.x + 1.8, pd.y + 0.5, pd.z - 3, -math.pi / 2, "cavar"},
		{ce.x + 2, ce.y + 0.5, ce.z - 3, 0, "parado"}, {ce.x + 2, ce.y + 0.5, ce.z + 5, math.pi / 2, "cavar"},
		{-96, 28.5, -128, 0.6, "cavar"}, {-101, 28.5, -134, 2, "cavar"}, {-94, 28.5, -140, 1, "cavar"},
		{36.5, 12.5, 25, 0, "parado"}, {10, 12.5, 25, 1.4, "cavar"}, {-14, 12.5, -23, 2, "parado"},
		{42, 12.5, 52, 2.4, "parado"}, {40, 12.5, -40, 1.2, "cavar"},
	}) do
		gente({pos = {x = c[1], y = c[2], z = c[3]}, yaw = c[4], anim = c[5], ent = "pessoa", r = i})
	end
	for i = 0, 11 do                    -- pedreiros na fiada mais alta, vistos de baixo
		local m = P.meia - P.alto / P.inc - 2.5
		gente({pos = {x = P.cx + m, y = P.y0 + P.alto + 1.5, z = P.cz - 44 + i * 8}, yaw = i, anim = i % 3 == 0 and "parado" or "cavar", ent = "pessoa", r = i})
	end
	-- o escriba, na beira do campo do aluno
	N.ESCRIBA = {x = -52.5, y = 12.5, z = 6}
	gente({pos = {x = -53, y = 13.5, z = 6}, yaw = -math.pi / 2, anim = "parado", ent = "pessoa", r = 2, papiro = true})
end
montar()
N.montar_visita()
N.montar_bichos()

-- equipes da aldeia: aparecem, andam e saem conforme a atividade
local equipe = {}
function N.grupo(k, lista)
	for _, g in ipairs(equipe[k] or {}) do
		if g.obj and g.obj:is_valid() then g.obj:remove() end
		for i = #N.GENTE, 1, -1 do if N.GENTE[i] == g then table.remove(N.GENTE, i) end end
	end
	equipe[k] = {}
	for i, q in ipairs(lista or {}) do
		local y = N.altura(floor(q.x + 0.5), floor(q.z + 0.5)) + 0.5
		local n = core.get_node_or_nil({x = q.x, y = y + 0.5, z = q.z})
		local d = n and core.registered_nodes[n.name]
		if not d or not d.walkable then      -- não nasce dentro de uma casa
			table.insert(equipe[k], gente({pos = {x = q.x, y = y, z = q.z}, yaw = q.yaw or 0, anim = q.anim or "parado", ent = "pessoa", r = k * 3 + i}))
		end
	end
	N.gente_ja = true
end
function N.grupo_anda(k, vel)
	for _, g in ipairs(equipe[k] or {}) do
		if g.obj and g.obj:is_valid() then
			g.obj:set_velocity(vel)
			g.obj:set_yaw(core.dir_to_yaw(vel))
			g.obj:set_animation(ANIM.andar[1], ANIM.andar[2], 0, true)
		end
	end
end

local passo = 1
core.register_globalstep(function(dt)
	passo = passo + dt
	if (passo < 1.5 and not N.gente_ja) or not N.pronto then return end
	N.gente_ja = nil
	passo = 0
	local js = core.get_connected_players()
	if #js == 0 then return end
	for _, g in ipairs(N.GENTE) do
		local viva = g.obj and g.obj:is_valid()
		if not viva then
			local perto = false
			for _, j in ipairs(js) do if vector.distance(j:get_pos(), g.pos) < 230 then perto = true end end
			if perto and core.get_node_or_nil(g.pos) then
				local o = core.add_entity(g.pos, "vale_nilo:" .. g.ent)
				if o then
					g.obj = o
					o:get_luaentity().g = g
					o:set_yaw(g.yaw or 0)
					if g.ent == "bicho" then N.vestir_bicho(o, g) end
					if g.ent == "pessoa" then
						o:set_properties({textures = {ROUPAS[g.r % #ROUPAS + 1], "blank.png", g.papiro and "default_paper.png" or "blank.png"}})
						local a = ANIM[g.anim]
						o:set_animation(a[1], a[2], 0, true)
					end
					if g.vel then o:set_velocity(g.vel) end
				end
			end
		end
	end
end)

-- fumaça dos fornos da padaria
local vez = 5
core.register_globalstep(function(dt)
	vez = vez + dt
	if vez < 5 or not N.pronto then return end
	vez = 0
	for _, f in ipairs(N.FUMACA) do
		core.add_particlespawner({amount = 14, time = 5, minpos = vector.offset(f, -0.3, 0, -0.3), maxpos = vector.offset(f, 0.3, 0.2, 0.3),
			minvel = {x = 0.2, y = 0.8, z = 0.1}, maxvel = {x = 0.6, y = 1.6, z = 0.3}, minexptime = 4, maxexptime = 7,
			minsize = 5, maxsize = 10, texture = "mcl_particles_smoke_anim.png",
			animation = {type = "vertical_frames", aspect_w = 8, aspect_h = 8, length = 6}})
	end
end)
