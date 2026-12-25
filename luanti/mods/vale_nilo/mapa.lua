-- Gerador do mapa: relevo + pirâmide + construções. A mesma função serve para criar o mundo
-- e para refazer o vale quando a atividade recomeça.

local N = vale_nilo
local floor, max, min, abs = math.floor, math.max, math.min, math.abs

----------------------------------------------------------------------
-- Blocos próprios: terra do campo, lodo da cheia, trigo e a água do Nilo
----------------------------------------------------------------------
local som = mcl_sounds.node_sound_dirt_defaults()
local function chao_def(desc, tile)
	return {description = desc, tiles = {tile}, sounds = som, is_ground_content = false,
		groups = {handy = 1, not_in_creative_inventory = 1}}
end
core.register_node("vale_nilo:terra_seca", chao_def("Terra seca", "mcl_core_coarse_dirt.png^[colorize:#9a6c40:120"))
core.register_node("vale_nilo:lodo", chao_def("Terra úmida, com lodo", "mcl_mud.png^[colorize:#3a2a1e:110"))
core.register_node("vale_nilo:barro_dique", chao_def("Barro do dique", "mcl_mud_packed_mud.png^[colorize:#a9794c:120"))
for i, e in ipairs({2, 5, 7}) do
	core.register_node("vale_nilo:trigo_" .. i, {
		description = "Trigo", drawtype = "plantlike", paramtype = "light", sunlight_propagates = true,
		paramtype2 = "meshoptions", place_param2 = 3, waving = 1, walkable = false, buildable_to = true,
		pointable = false, tiles = {"mcl_farming_wheat_stage_" .. e .. ".png" .. (i == 3 and "^[colorize:#e8c25c:110" or "")},
		groups = {not_in_creative_inventory = 1, attached_node = 0}, drop = "",
		sounds = mcl_sounds.node_sound_leaves_defaults(),
	})
end
core.register_node("vale_nilo:palha", {
	description = "Palha depois da colheita", drawtype = "plantlike", paramtype = "light", sunlight_propagates = true,
	paramtype2 = "meshoptions", walkable = false, buildable_to = true, pointable = false,
	tiles = {"mcl_farming_wheat_stage_1.png^[colorize:#c9a25a:200"}, groups = {not_in_creative_inventory = 1}, drop = "",
})

do
	local rio = core.registered_nodes["mclx_core:river_water_source"]
	local TINTA = "^[multiply:#d6cf9c^[colorize:#7a8a55:60"
	local function tingir(lista)
		local nova = {}
		for i, t in ipairs(lista or {}) do
			if type(t) == "string" then nova[i] = t .. TINTA else
				local c = table.copy(t)
				c.name, c.image = (c.name or c.image or "") .. TINTA, nil
				nova[i] = c
			end
		end
		return nova
	end
	local def = table.copy(rio)
	def.description = "Água do Nilo"
	def.tiles, def.special_tiles, def.color = tingir(rio.tiles), tingir(rio.special_tiles), nil
	def.post_effect_color = {a = 190, r = 70, g = 74, b = 40}
	def.liquid_range, def.liquid_renewable = 0, false
	def.liquid_alternative_flowing, def.liquid_alternative_source = "vale_nilo:agua", "vale_nilo:agua"
	def.groups = table.copy(rio.groups or {})
	def.groups.not_in_creative_inventory = 1
	def.drop, def.on_construct, def.after_place_node, def.on_place = "", nil, nil, nil
	core.register_node("vale_nilo:agua", def)
end

----------------------------------------------------------------------
-- Gerador
----------------------------------------------------------------------
local c
local cid = core.get_content_id
local function ids()
	c = {
		ar = core.CONTENT_AIR, agua = cid("vale_nilo:agua"), seca = cid("vale_nilo:terra_seca"),
		barro = cid("vale_nilo:barro_dique"), areia = cid("vale_nilo:areia"), arenito = cid("mcl_core:sandstone"),
		liso = cid("vale_nilo:pedra_2"), calcario = cid("vale_nilo:calcario"), bloco = cid("vale_nilo:pedra_1"),
		terra = cid("mcl_core:dirt"), grama = cid("mcl_core:dirt_with_grass"), tijolo = cid("vale_nilo:adobe"),
		pisado = cid("vale_nilo:pisado"), base = cid("mcl_core:bedrock"), cap = cid("mcl_flowers:tallgrass"),
		seco = cid("mcl_flowers:short_dry_grass"), arbusto = cid("mcl_core:deadbush"), cortado = cid("vale_nilo:pedra_3"),
		granito = cid("vale_nilo:granito"), polido = cid("vale_nilo:polido"),
	}
end

-- Alterações iniciais do campo do aluno: o canal entupido e as três falhas do dique
function N.altura_inicial(x, z)
	local H, zona = N.perfil(x, z)
	if x > 130 and (zona == "margem" or (zona == "dique" and x < N.margem_l(z) + 10)) then
		local _, zt = N.tanque(z)   -- na margem leste, os canais já estão abertos
		if zt >= N.CANAL_Z[1] and zt <= N.CANAL_Z[2] then return min(H, 8), "canal" end
	end
	if x >= 38 and (zona == "dique" or zona == "margem") and x < 100 then
		local k, zt = N.tanque(z)
		if zt >= N.CANAL_Z[1] and zt <= N.CANAL_Z[2] then
			if k == 0 and x <= 47 then return min(H, 11), "entupido" end
			return min(H, 8), "canal"
		end
		if k == 0 then
			for _, f in ipairs(N.FALHAS) do
				if abs(z - f) <= 1 then return min(H, 8), "falha" end
			end
		end
	end
	return H, zona
end

local function gerar(_, data, data2, _, _, area, minp, maxp)
	if maxp.y < N.FUNDO or minp.y > 185 then return false end
	if not c then ids() end
	local P = N.PIR
	for z = minp.z, maxp.z do
		for x = minp.x, maxp.x do
			local H, zona = N.altura_inicial(x, z)
			local r = N.R2(x, z)
			local topo, meio, p2 = c.areia, c.arenito, 0
			local verde = N.verde(x, z, H, zona)
			local planta, giro = N.planta_natural(x, z, H, zona)
			if planta then planta = cid(planta) end
			if zona == "campo" or zona == "campo_l" then
				topo, meio = c.seca, c.terra
			elseif zona == "dique" then
				topo, meio, p2 = c.barro, c.barro, 0
				if verde then topo = c.grama end
			elseif zona == "margem" then
				topo, meio = verde and c.grama or c.barro, c.terra
			elseif zona == "rio" or zona == "canal" or zona == "falha" then
				topo, meio = c.barro, c.terra
			elseif zona == "beira" then
				topo, meio = verde and c.grama or c.seca, c.terra
			elseif zona == "tura" then
				if H > 17 then topo, meio = r > 0.5 and c.areia or c.calcario, c.calcario end
			elseif zona == "escarpa" then
				topo, meio = r > 0.35 and c.areia or c.arenito, c.arenito
			elseif zona == "laje" then
				topo = c.cortado
			elseif zona == "jardim" then
				topo, meio = verde and c.grama or c.seca, c.terra
			elseif zona == "caminho" or zona == "cidade" then
				topo = c.pisado
			elseif zona == "deserto" and verde then
				topo, meio = c.grama, c.terra
			end
			local n, tipo
			local pq
			if x < -84 then n, tipo, pq = N.piramide(x, z) end
			local top = H + (n or 0)
			local d = n and max(abs(x - pq.cx), abs(z - pq.cz))
			for y = max(minp.y, N.FUNDO), maxp.y do
				local vi = area:index(x, y, z)
				local id, q2 = c.ar, 0
				if y > top then
					if y <= N.RIO and (zona == "rio" or H < N.RIO) then id = c.agua
					elseif planta and y == H + 1 and not n then id, q2 = planta, giro end
				elseif y > H then
					if tipo == "rampa" then
						id = (y == top) and c.pisado or c.tijolo
					elseif tipo == "pronta" then
						id = (d > pq.meia - 4 or y >= top - 3) and ((pq.granito and y - H <= pq.granito) and c.granito or c.polido) or c.bloco
					else
						-- fiadas de calcário amarelado; ao pé da face leste, o começo do revestimento branco
						local v = (x * 7 + z * 13 + y * 5) % 11
						id = (v < 3 and c.liso) or (v == 5 and c.cortado) or c.bloco
						if y - H <= 9 and d >= P.meia - 9 then id = c.calcario end
					end
				elseif y == H then
					id, q2 = topo, p2
				elseif y >= H - 3 then id = meio
				elseif y == N.FUNDO then id = c.base
				else id = c.arenito end
				data[vi], data2[vi] = id, q2
			end
			local col = N.estr[x] and N.estr[x][z]
			if col then
				for _, b in ipairs(col) do
					if b[1] >= minp.y and b[1] <= maxp.y and (not b[4] or (b[4] == "depois") == N.pir_pronta) then
						local vi = area:index(x, b[1], z)
						data[vi], data2[vi] = cid(b[2]), b[3]
					end
				end
			end
		end
	end
	return true, false
end
mcl_mapgen_core.register_generator("vale_nilo", gerar, nil, 2, true)

----------------------------------------------------------------------
-- Leitura e escrita em blocos grandes
----------------------------------------------------------------------
function N.editar(p1, p2, f, luz)
	local vm = core.get_voxel_manip()
	local e1, e2 = vm:read_from_map(p1, p2)
	local area = VoxelArea:new({MinEdge = e1, MaxEdge = e2})
	local data, data2 = vm:get_data(), vm:get_param2_data()
	f(data, data2, area)
	vm:set_data(data)
	vm:set_param2_data(data2)
	vm:write_to_map(luz or false)
end

-- Refaz o trecho que a atividade altera (campos, diques e beira do deserto)
function N.refazer(ao_fim)
	local z = N.AREA.z1
	local function passo()
		local z2 = min(z + 51, N.AREA.z2)
		local a, b = {x = -72, y = 5, z = z}, {x = 192, y = 30, z = z2}
		N.editar(a, b, function(d, d2, ar) gerar(nil, d, d2, nil, nil, ar, a, b) end, true)
		z = z2 + 1
		if z > N.AREA.z2 then if ao_fim then ao_fim() end else core.after(0.05, passo) end
	end
	passo()
end

-- Passa de Quéops em obras (atividade) para o mapa aberto, ou volta: troca a pirâmide dele e a área de
-- Quéfren e da Esfinge, que vieram depois. Escreve em faixas, para o jogo não travar
local TROCA = {{x1 = -332, x2 = -84, y1 = 26, z1 = -124, z2 = 124}, {x1 = -440, x2 = -66, y1 = 12, z1 = -440, z2 = -220}}
function N.quando_piramide(pronta, ao_fim)
	if N.pir_pronta == pronta then if ao_fim then ao_fim() end return end
	N.pir_pronta = pronta
	N.armazem:set_int("pir", pronta and 1 or 0)
	local function area(i)
		local t = TROCA[i]
		if not t then
			core.log("action", "[vale_nilo] troca da pirâmide pronta")
			if ao_fim then ao_fim() end
			return
		end
		local z = t.z1
		local function passo()
			local a, b = {x = t.x1, y = t.y1, z = z}, {x = t.x2, y = 178, z = min(z + 15, t.z2)}
			N.editar(a, b, function(d, d2, ar) gerar(nil, d, d2, nil, nil, ar, a, b) end, true)
			z = z + 16
			if z > t.z2 then area(i + 1) else core.after(0.05, passo) end
		end
		core.emerge_area({x = t.x1, y = t.y1, z = t.z1}, {x = t.x2, y = 178, z = t.z2}, function(_, _, faltam)
			if faltam == 0 then core.after(0, passo) end
		end)
	end
	area(1)
end

-- Na primeira vez, gera o vale da atividade antes de o aluno entrar em cena; o resto do mapa vem
-- depois, em segundo plano, do norte para o sul
N.armazem = core.get_mod_storage()
N.pir_pronta = N.armazem:get_int("pir") == 1
N.pronto = false
core.after(0, function()
	core.emerge_area({x = -336, y = -16, z = -240}, {x = 270, y = 180, z = 240}, function(_, _, faltam)
		if faltam > 0 then return end
		N.pronto = true
		core.log("action", "[vale_nilo] mapa pronto")
		local M, z = N.MAPA, 240
		local function faixa()
			if z <= M.z1 then core.log("action", "[vale_nilo] mapa inteiro pronto") return end
			core.emerge_area({x = M.x1, y = -16, z = max(z - 80, M.z1)}, {x = M.x2, y = 180, z = z}, function(_, _, f)
				if f == 0 then z = z - 80 core.after(0.3, faixa) end
			end)
		end
		core.after(2, faixa)
	end)
end)
