-- Construções e plantas fixas do mapa. Cada peça vira uma lista de blocos por coluna; o
-- gerador (mapa.lua) põe esses blocos por cima do relevo. Assim o mapa sai igual sempre e
-- pode ser refeito a qualquer momento.

local N = vale_nilo
local floor, abs = math.floor, math.abs

local B = {
	tijolo = "vale_nilo:adobe", barro = "vale_nilo:pisado", esteira = "vale_nilo:esteira",
	calcario = "vale_nilo:calcario", arenito = "vale_nilo:pedra_1", tronco = "mcl_trees:tree_jungle",
	folha = "vale_nilo:folha", ar = "air", papiro = "mcl_core:reeds", palha = "mcl_farming:hay_block",
	tabua = "mcl_trees:wood_oak", barril = "mcl_barrels:barrel_closed", grade = "mcl_fences:oak_fence",
	vela = "mcl_wool:white", capim = "mcl_flowers:tallgrass", seco = "mcl_flowers:short_dry_grass",
	alto = "mcl_flowers:tall_dry_grass", casco = "mcl_trees:wood_spruce",
}
N.B = B

-- Blocos de barro cru e de esteira: imagens do jogo base, com a cor puxada para o tom do Nilo
core.register_node("vale_nilo:adobe", {
	description = "Parede de barro cru", tiles = {"mcl_mud_bricks.png^[colorize:#d3a76c:150"},
	groups = {handy = 1, not_in_creative_inventory = 1}, sounds = mcl_sounds.node_sound_dirt_defaults(),
	is_ground_content = false,
})
core.register_node("vale_nilo:esteira", {
	description = "Teto de esteira e barro", tiles = {"mcl_mud_packed_mud.png^[colorize:#dcb985:165"},
	groups = {handy = 1, not_in_creative_inventory = 1}, sounds = mcl_sounds.node_sound_dirt_defaults(),
	is_ground_content = false,
})

local function bloco(nome, desc, tile, som)
	core.register_node("vale_nilo:" .. nome, {description = desc, tiles = {tile}, is_ground_content = false,
		groups = {handy = 1, not_in_creative_inventory = 1}, sounds = som or mcl_sounds.node_sound_stone_defaults()})
end
bloco("pisado", "Chão de barro pisado", "mcl_mud_packed_mud.png^[colorize:#c39a68:150", mcl_sounds.node_sound_dirt_defaults())
bloco("areia", "Areia do deserto", "default_sand.png^[colorize:#ecd2a0:120", mcl_sounds.node_sound_sand_defaults())
bloco("calcario", "Calcário branco de Tura", "mcl_amethyst_calcite_block.png^[colorize:#fff0cf:150")
bloco("pedra_1", "Calcário de Gizé", "mcl_core_sandstone_normal.png^[colorize:#fbe6b4:160")
bloco("pedra_2", "Calcário de Gizé", "mcl_core_sandstone_normal.png^[colorize:#efd59c:165")
bloco("pedra_3", "Calcário de Gizé", "mcl_core_sandstone_smooth.png^[colorize:#fff0cb:160")
core.register_node("vale_nilo:mureta", {
	description = "Mureta do teto", drawtype = "nodebox", paramtype = "light", is_ground_content = false,
	node_box = {type = "fixed", fixed = {-0.5, -0.5, -0.5, 0.5, -0.1, 0.5}}, tiles = {"mcl_mud_bricks.png^[colorize:#d3a76c:150"},
	groups = {handy = 1, not_in_creative_inventory = 1}, sounds = mcl_sounds.node_sound_dirt_defaults(),
})
core.register_node("vale_nilo:folha", {
	description = "Folha de tamareira", drawtype = "allfaces_optional", paramtype = "light", waving = 2, is_ground_content = false,
	tiles = {"default_jungleleaves.png^[multiply:#9fce58"}, use_texture_alpha = "clip",
	groups = {handy = 1, not_in_creative_inventory = 1}, sounds = mcl_sounds.node_sound_leaves_defaults(),
})

-- casas caiadas de branco e toldos de linho tingido (ocre vermelho, azul e amarelo)
bloco("caiado", "Parede caiada", "mcl_amethyst_calcite_block.png^[colorize:#f4e8cf:120")
for i, cor in ipairs({"#a63d25", "#2f6f9f", "#d79a2b"}) do
	core.register_node("vale_nilo:toldo_" .. i, {description = "Toldo de linho", drawtype = "nodebox", paramtype = "light", is_ground_content = false,
		node_box = {type = "fixed", fixed = {-0.5, 0.3, -0.5, 0.5, 0.38, 0.5}}, tiles = {"wool_white.png^[multiply:" .. cor},
		groups = {handy = 1, not_in_creative_inventory = 1}})
end
core.register_node("vale_nilo:tamaras", {description = "Cachos de tâmara", drawtype = "nodebox", paramtype = "light", is_ground_content = false,
	node_box = {type = "fixed", fixed = {{-0.3, -0.4, -0.3, 0.05, 0.5, 0.05}, {0, -0.2, 0, 0.3, 0.5, 0.3}}}, tiles = {"wool_orange.png^[colorize:#a4521d:110"},
	groups = {handy = 1, not_in_creative_inventory = 1}})

local MAD = {handy = 1, not_in_creative_inventory = 1}
core.register_node("vale_nilo:poste", {description = "Poste de andaime", drawtype = "nodebox", paramtype = "light", is_ground_content = false,
	node_box = {type = "fixed", fixed = {-0.2, -0.5, -0.2, 0.2, 0.5, 0.2}}, tiles = {"mcl_core_planks_big_oak.png"}, groups = MAD})
core.register_node("vale_nilo:prancha", {description = "Prancha de andaime", drawtype = "nodebox", paramtype = "light", is_ground_content = false,
	node_box = {type = "fixed", fixed = {-0.5, -0.15, -0.5, 0.5, 0.1, 0.5}}, tiles = {"default_wood.png"}, groups = MAD})
core.register_node("vale_nilo:corda", {description = "Corda", drawtype = "nodebox", paramtype = "light", is_ground_content = false,
	node_box = {type = "fixed", fixed = {-0.06, -0.5, -0.06, 0.06, 0.5, 0.06}}, tiles = {"default_wood.png^[colorize:#cdb488:160"}, groups = MAD})
bloco("polido", "Calcário polido de Tura", "mcl_amethyst_calcite_block.png^[colorize:#fff3da:225")
-- com um fio de luz própria, o calcário polido não escurece nas faces laterais
core.override_item("vale_nilo:polido", {light_source = 1})
bloco("granito", "Granito vermelho de Assuã", "mcl_core_granite_smooth.png^[colorize:#a65a48:90")

N.estr = {}     -- [x][z] = {{y, nome, param2}, ...}
local E = N.estr
local so_obra = nil    -- true: a peça só existe com a pirâmide em obras; "depois": só no mapa aberto
function N.quando_existe(v) so_obra = v end
local function por(x, y, z, nome, p2)
	x, y, z = floor(x + 0.5), floor(y + 0.5), floor(z + 0.5)
	E[x] = E[x] or {}
	E[x][z] = E[x][z] or {}
	table.insert(E[x][z], {y, nome, p2 or 0, so_obra})
end
N.por_estr = por

local semente = 4500
local function sorte(a, b)
	semente = (semente * 1103515245 + 12345) % 2147483648
	local r = floor(semente / 65536) % 10000 / 10000
	if a then return a + floor(r * (b - a + 1)) end
	return r
end
local function chao(x, z) return (N.perfil(floor(x + 0.5), floor(z + 0.5))) end

----------------------------------------------------------------------
-- Tamareira: tronco fino e alto, coroa de folhas que caem em arco
----------------------------------------------------------------------
local function palmeira(x, z, alt, p)
	p = p or por
	local y = chao(x, z)
	alt = alt or sorte(6, 9)
	local tx, tz = x, z
	for h = 1, alt do p(tx, y + h, tz, "vale_nilo:tronco") end
	local c = y + alt + 1
	p(tx, c, tz, B.folha)
	p(tx + 1, c - 1, tz, "vale_nilo:tamaras")
	p(tx, c - 1, tz - 1, "vale_nilo:tamaras")
	for _, d in ipairs({{1, 0}, {-1, 0}, {0, 1}, {0, -1}}) do
		p(tx + d[1], c, tz + d[2], B.folha)
		p(tx + 2 * d[1], c, tz + 2 * d[2], B.folha)
		p(tx + 3 * d[1], c - 1, tz + 3 * d[2], B.folha)
		p(tx + 3 * d[1], c - 2, tz + 3 * d[2], B.folha)
	end
	for _, d in ipairs({{1, 1}, {-1, 1}, {1, -1}, {-1, -1}}) do
		p(tx + d[1], c, tz + d[2], B.folha)
		p(tx + 2 * d[1], c - 1, tz + 2 * d[2], B.folha)
	end
end

N.palmeira = palmeira

core.register_node("vale_nilo:tronco", {
	description = "Tronco de tamareira", drawtype = "nodebox", paramtype = "light",
	node_box = {type = "fixed", fixed = {-0.22, -0.5, -0.22, 0.22, 0.5, 0.22}},
	tiles = {"default_jungletree_top.png", "default_jungletree_top.png", "default_jungletree.png"},
	groups = {handy = 1, not_in_creative_inventory = 1}, sounds = mcl_sounds.node_sound_wood_defaults(),
	is_ground_content = false,
})

----------------------------------------------------------------------
-- Casa de barro cru: teto plano com mureta, porta para o leste, esteira na frente
----------------------------------------------------------------------
function N.casa(x, z, y, p, larg, prof)
	local lx, lz = larg or 6, prof or 5
	local cor = (floor(x) * 5 + floor(z)) % 3 + 1
	local parede = (floor(x) + floor(z / 3)) % 2 == 0 and "vale_nilo:caiado" or B.tijolo
	for i = 0, lx do
		for j = 0, lz do
			local borda = i == 0 or i == lx or j == 0 or j == lz
			local canto = (i == 0 or i == lx) and (j == 0 or j == lz)
			for d = 0, 4 do p(x + i, y - d, z + j, B.barro) end
			for h = 1, 3 do
				local porta = i == lx and j == floor(lz / 2) and h <= 2
				local janela = not canto and h == 3 and (j == 0 or j == lz) and i % 3 == 1
				p(x + i, y + h, z + j, (borda and not porta and not janela) and parede or B.ar)
			end
			p(x + i, y + 4, z + j, B.esteira)
			p(x + i, y + 5, z + j, borda and "vale_nilo:mureta" or B.ar)
		end
	end
	for j = 1, lz - 1 do p(x + lx + 1, y + 3, z + j, "vale_nilo:toldo_" .. cor) end
	-- pontas das vigas de palmeira no alto da fachada
	for j = 1, lz - 1, 2 do p(x + lx + 1, y + 1, z + lz + 1, B.ar) p(x + 1, y + 1, z + j, B.palha) end
	p(x + lx + 1, y + 1, z, B.barril)
end

----------------------------------------------------------------------
-- Celeiro do Estado: silos redondos de barro num pátio murado
----------------------------------------------------------------------
N.CELEIRO = {x = -61, z = -62, y = 14}
local function silo(cx, cz, y, r)
	for h = 0, r * 2 + 1 do
		local rr = h <= r and r or r * math.sqrt(math.max(0, 1 - ((h - r) / (r + 1.6)) ^ 2))
		for i = -r, r do
			for j = -r, r do
				local d = math.sqrt(i * i + j * j)
				if d <= rr + 0.35 and (d > rr - 0.9 or h > r * 2) then por(cx + i, y + 1 + h, cz + j, B.tijolo) end
			end
		end
	end
end
local function celeiro()
	local C = N.CELEIRO
	for i = -7, 7 do
		for j = -14, 14 do
			local borda = abs(i) == 7 or abs(j) == 14
			por(C.x + i, C.y, C.z + j, B.barro)
			if borda and not (i == 7 and abs(j) <= 1) then
				por(C.x + i, C.y + 1, C.z + j, B.tijolo)
				por(C.x + i, C.y + 2, C.z + j, B.tijolo)
			end
		end
	end
	for _, j in ipairs({-10, -4, 4, 10}) do silo(C.x - 2, C.z + j, C.y, 2) end
	for _, j in ipairs({-7, 7}) do
		por(C.x + 4, C.y + 1, C.z + j, B.palha)
		por(C.x + 5, C.y + 1, C.z + j, B.barril)
	end
end

----------------------------------------------------------------------
-- Cidade dos trabalhadores: galerias compridas, padarias e pátio
----------------------------------------------------------------------
N.PADARIA = {x = -82, z = -170, y = 15}
N.FUMACA = {}
local function cidade()
	local C = N.CIDADE
	for g = 0, 3 do                     -- galerias: dormitórios de quem trabalhava em rodízio
		N.casa(C.x1 + 2, C.z1 + 4 + g * 9, C.y, por, 26, 6)
	end
	for i = 0, 4 do N.casa(-72 + (i % 2) * 2, -202 + i * 9, C.y, por, 6, 5) end
	local P = N.PADARIA
	for i = -8, 6 do
		for j = -7, 7 do
			por(P.x + i, P.y, P.z + j, B.barro)
			if abs(j) == 7 or i == -8 then
				por(P.x + i, P.y + 1, P.z + j, B.tijolo)
				if i == -8 then por(P.x + i, P.y + 2, P.z + j, B.tijolo) end
			end
		end
	end
	for _, j in ipairs({-5, -1, 3}) do   -- fornos baixos de barro
		for i = 0, 2 do
			for k = 0, 2 do
				if not (i == 1 and k == 1) then por(P.x - 6 + i, P.y + 1, P.z + j + k, B.tijolo) end
				por(P.x - 6 + i, P.y + 2, P.z + j + k, (i == 1 and k == 1) and "mcl_core:coalblock" or "vale_nilo:mureta")
			end
		end
		table.insert(N.FUMACA, {x = P.x - 5, y = P.y + 3, z = P.z + j + 1})
	end
	for _, j in ipairs({-4, -2, 0, 2}) do por(P.x + 3, P.y + 1, P.z + j, B.barril) end
	por(P.x + 3, P.y + 1, P.z + 5, B.palha)
	por(P.x + 2, P.y + 1, P.z + 5, B.palha)
end

----------------------------------------------------------------------
-- Canteiro: blocos cortados ao pé da pirâmide e no alto dela
----------------------------------------------------------------------
N.RAMPA = {x = -92, z = -121, y = 28}
local function canteiro()
	local P = N.PIR
	for i = 1, 26 do
		local x, z = sorte(-104, -90), sorte(-150, -122)
		if x < -90 and N.perfil(x, z) == 28 then
			por(x, 29, z, sorte() < 0.4 and B.calcario or B.arenito)
			if sorte() < 0.5 then por(x + 1, 29, z, B.arenito) end
		end
	end
	so_obra = true
	local m = floor(P.meia - P.alto / P.inc)
	local function alto(x, z) return P.y0 + (N.piramide(x, z) or 0) end
	for i = 1, 260 do                    -- blocos soltos, à espera do lugar
		local x, z = P.cx + sorte(-m + 2, m - 2), P.cz + sorte(-m + 2, m - 2)
		por(x, alto(x, z) + 1, z, sorte() < 0.25 and B.calcario or B.arenito)
	end
	-- andaimes de madeira na borda leste e na sul, com um bloco pendurado em cada guindaste de alavanca
	local topo = P.y0 + P.alto
	for k = -m + 6, m - 6, 12 do
		for _, l in ipairs({{P.cx + m - 3, P.cz + k, 1, 0}, {P.cx + k, P.cz - m + 3, 0, -1}}) do
			local x, z, dx, dz = l[1], l[2], l[3], l[4]
			for _, e in ipairs({-3, 3}) do
				for h = 1, 9 do por(x + e * abs(dz), topo + h, z + e * abs(dx), "vale_nilo:poste") end
			end
			for e = -4, 4 do
				por(x + e * abs(dz), topo + 5, z + e * abs(dx), "vale_nilo:prancha")
				por(x + e * abs(dz), topo + 10, z + e * abs(dx), "vale_nilo:prancha")
			end
			for a = 1, 4 do por(x + dx * a, topo + 10, z + dz * a, "vale_nilo:prancha") end
			for h = 7, 9 do por(x + dx * 4, topo + h, z + dz * 4, "vale_nilo:corda") end
			por(x + dx * 4, topo + 6, z + dz * 4, B.calcario)
		end
	end
	so_obra = nil
end

----------------------------------------------------------------------
-- Plantas e aldeias vizinhas
----------------------------------------------------------------------
local function plantas()
	-- tamareiras no dique natural, na beira do deserto e na margem leste
	for z = N.AREA.z1 + 6, N.AREA.z2 - 6, 7 do
		local _, zt = N.tanque(z)
		local canal = zt >= -10 and zt <= 0
		local falha = z >= -20 and z <= 22
		if not canal and not falha and sorte() < 0.75 then palmeira(41 + sorte(0, 3), z + sorte(0, 2)) end
		if sorte() < 0.6 then palmeira(floor(N.margem_l(z)) + 8, z + sorte(0, 2)) end
		if sorte() < 0.45 and abs(z) > 30 and abs(z + 62) > 20 and z > -150 then palmeira(-55, z) end
	end
	palmeira(41, -20, 9) palmeira(43, 1, 8) palmeira(40, 12, 7) palmeira(43, 22, 9)
	-- aldeias vizinhas, na beira seca
	for _, c in ipairs({{-66, 84}, {-64, 92}, {-67, 101}, {-64, 110}, {-66, 120}, {-65, 132}, {-67, -108}, {-65, -99}}) do
		N.casa(c[1], c[2], 14, por)
	end
	for _, c in ipairs({{196, 40}, {198, 50}, {196, 60}, {197, -70}, {196, -60}}) do
		N.casa(c[1], c[2], chao(c[1] + 3, c[2] + 2), por)
	end
end

plantas()
celeiro()
cidade()
canteiro()
