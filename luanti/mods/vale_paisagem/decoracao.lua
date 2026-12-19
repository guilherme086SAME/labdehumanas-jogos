-- Montagem do vale, feita uma vez quando o mundo é aberto pela primeira vez:
-- vila, lavoura, estrada, ponte, pasto, mirante, mata, vegetação rasteira e placas.
--
-- Os mesmos construtores montam as quatro épocas da linha do tempo (P-6.2-L2) nas
-- cópias do vale em x = 1000 a 4000 (terreno.lua). Durante a montagem de uma cópia,
-- EP diz a época (1 = 1890, 2 = 1925, 3 = 1975, 4 = hoje) e OX o deslocamento em X;
-- as contas usam o x local e só a escrita no mapa soma OX. O vale da aula é a
-- cópia 0, montada como a época 3 sem asfalto e sem o deslizamento (AULA = true).

local V = vale_paisagem
local armazem = core.get_mod_storage()
local floor, abs, max, min = math.floor, math.abs, math.max, math.min

local SCH_CORE = core.get_modpath("mcl_core") .. "/schematics/"
local SCH_VILA = core.get_modpath("mcl_villages") .. "/schematics/new_villages/"

V.AREA = {x1 = -220, x2 = 220, z1 = -230, z2 = 280}
V.ESTRADA_Z = {15, 17}
V.RUA_X = {-52, -50}
V.PASTO = {x1 = 78, x2 = 108, z1 = -6, z2 = 34}
V.MIRANTE = {x = 102, z = 12}
V.AVENIDA_Z = {21, 23}
V.versao = 2

-- Lugares acrescentados para as atividades (fatia 1, aprovados em 18/12/2026):
-- pinheiral plantado em fileiras e clareira na encosta oeste, de frente para o
-- mirante, e um trecho da margem leste sem mata ciliar, com lavoura até a beira,
-- diante da margem oeste com mata.
V.PINHEIRAL = {x1 = -125, x2 = -45, z1 = 84, z2 = 124, s1 = 3, s2 = 40}
V.CLAREIRA = {x1 = -135, x2 = -75, z1 = -26, z2 = 6, s1 = 1, s2 = 30}
V.MARGEM_NUA = {z1 = 33, z2 = 62, x2 = 19}

-- Lugares que existem em cada época (o vale da aula usa os três)
V.EXTRAS_EPOCA = {
	[1] = {},
	[2] = {clareira = true},
	[3] = {pinheiral = true, clareira = true, margem_nua = true},
	[4] = {pinheiral = true, clareira = true},
}
local EXTRAS_AULA = {pinheiral = true, clareira = true, margem_nua = true}
local extras = EXTRAS_AULA

-- Devolve "pinheiral", "clareira", "margem_nua" ou nil. Aceita x do mundo. Sem
-- "ativos", vale a época da cópia onde x está (ou a da montagem em andamento).
function V.zona_extra(x, z, ativos)
	if not ativos then
		local k = V.copia(x)
		ativos = (k >= 1 and V.EXTRAS_EPOCA[k] and extras == EXTRAS_AULA) and V.EXTRAS_EPOCA[k] or extras
	end
	x = V.lx(x)
	local _, zona, _, s, _, d = V.perfil(x, z)
	local P, C, M = V.PINHEIRAL, V.CLAREIRA, V.MARGEM_NUA
	if zona == "encosta" and d < 0 then
		if ativos.pinheiral and x >= P.x1 and x <= P.x2 and z >= P.z1 and z <= P.z2 and s >= P.s1 and s <= P.s2 then
			return "pinheiral"
		end
		if ativos.clareira and x >= C.x1 and x <= C.x2 and z >= C.z1 and z <= C.z2 and s >= C.s1 and s <= C.s2 then
			return "clareira"
		end
	end
	if ativos.margem_nua and d > 0 and zona ~= "encosta" and zona ~= "rio" and z >= M.z1 and z <= M.z2
			and x <= M.x2 then
		return "margem_nua"
	end
end

local function log(msg)
	core.log("action", "[vale_paisagem] " .. msg)
end

local EP, OX, AULA = 3, 0, true

local function no(x, y, z)
	return core.get_node({x = x + OX, y = y, z = z}).name
end
local function por(x, y, z, nome, p2)
	core.set_node({x = x + OX, y = y, z = z}, {name = nome, param2 = p2 or 0})
end
-- posição no mapa de um ponto em coordenadas locais
local function P(x, y, z) return {x = x + OX, y = y, z = z} end

local ASFALTO = "mcl_colorblocks:concrete_black"
local CALCADA = "mcl_colorblocks:concrete_silver"
local CONCRETO = "mcl_colorblocks:concrete_white"


----------------------------------------------------------------------
-- Reservas: retângulos onde a mata não entra
----------------------------------------------------------------------
V.reservas = {}
local function reservar(x1, z1, x2, z2)
	table.insert(V.reservas, {x1 = min(x1, x2), z1 = min(z1, z2), x2 = max(x1, x2), z2 = max(z1, z2)})
end
local function reservado(x, z, m)
	m = m or 0
	for _, r in ipairs(V.reservas) do
		if x >= r.x1 - m and x <= r.x2 + m and z >= r.z1 - m and z <= r.z2 + m then
			return true
		end
	end
	return false
end
V.reservado = reservado

-- Topo atual de uma coluna (procura de cima para baixo)
local function topo(x, z, y0)
	for y = y0 or 90, V.FUNDO, -1 do
		local n = no(x, y, z)
		if n ~= "air" and n ~= "ignore" then
			return y, n
		end
	end
end

local function pintar_caminho(x, z)
	local H = V.perfil(x, z)
	local y, n = topo(x, z, H + 3)
	if not y then return end
	if n == "mcl_core:dirt_with_grass" or n == "mcl_core:coarse_dirt" or n == "mcl_core:dirt" then
		por(x, y, z, "mcl_core:grass_path")
		local acima = no(x, y + 1, z)
		if acima ~= "air" and core.get_item_group(acima, "plant") + core.get_item_group(acima, "flower") > 0 then
			por(x, y + 1, z, "air")
		end
	end
end

----------------------------------------------------------------------
-- Vila
----------------------------------------------------------------------
local FLORES = {"mcl_flowers:dandelion", "mcl_flowers:poppy", "mcl_flowers:oxeye_daisy", "mcl_flowers:cornflower",
	"mcl_flowers:azure_bluet", "mcl_flowers:allium", "mcl_flowers:lily_of_the_valley", "mcl_flowers:poppy"}

local SUBST = {
	["mcl_villages:no_paths"] = "air",
	["mcl_villages:crop_grain_1"] = "mcl_farming:wheat",
	["mcl_villages:crop_grain_2"] = "mcl_farming:wheat_5",
	["mcl_villages:crop_grain_3"] = "mcl_farming:wheat",
	["mcl_villages:crop_root_1"] = "mcl_farming:carrot",
	["mcl_villages:crop_root_2"] = "mcl_farming:potato",
	["mcl_villages:crop_root_3"] = "mcl_farming:carrot",
	["mcl_villages:crop_gourd_1"] = "mcl_farming:potato",
	["mcl_villages:crop_gourd_2"] = "mcl_farming:carrot",
}
for i, f in ipairs(FLORES) do
	SUBST["mcl_villages:crop_flower_" .. i] = f
end

-- Rotação de schematics no Luanti (mapa de coordenadas e de direções)
local function rodar_dir(r, dx, dz)
	if r == 0 then return dx, dz
	elseif r == 90 then return dz, -dx
	elseif r == 180 then return -dx, -dz
	else return -dz, dx end
end

-- Direção da frente (onde fica o path_endpoint) no schematic original
local function frente_do_schematic(s)
	local sx, sy, sz = s.size.x, s.size.y, s.size.z
	for i, d in ipairs(s.data) do
		if d.name == "mcl_villages:path_endpoint" then
			local k = i - 1
			local x = k % sx
			local z = floor(k / (sx * sy))
			local dists = {
				{x, -1, 0}, {sx - 1 - x, 1, 0}, {z, 0, -1}, {sz - 1 - z, 0, 1},
			}
			table.sort(dists, function(a, b) return a[1] < b[1] end)
			return dists[1][2], dists[1][3]
		end
	end
	return 1, 0
end

local function colocar_predio(arq, cx, cz, ylin, yadj, fx, fz)
	local caminho = SCH_VILA .. arq
	local s = core.read_schematic(caminho, {})
	if not s then
		log("schematic não encontrado: " .. arq)
		return
	end
	local dx, dz = frente_do_schematic(s)
	local rot = 0
	for _, r in ipairs({0, 90, 180, 270}) do
		local ax, az = rodar_dir(r, dx, dz)
		if ax == fx and az == fz then rot = r end
	end
	local sxr, szr = s.size.x, s.size.z
	if rot == 90 or rot == 270 then sxr, szr = szr, sxr end
	local base = {x = cx + OX, y = ylin + yadj, z = cz}
	core.place_schematic(base, caminho, tostring(rot), SUBST, true, "place_center_x, place_center_z")
	local x1 = cx - floor((sxr - 1) / 2)
	local z1 = cz - floor((szr - 1) / 2)
	local p1 = P(x1 - 1, base.y - 2, z1 - 1)
	local p2 = P(x1 + sxr, base.y + s.size.y, z1 + szr)
	-- grama debaixo da casa vira terra; terreno exposto vira caminho na porta
	local pontas = core.find_nodes_in_area(p1, p2, {"mcl_villages:path_endpoint"})
	for _, p in ipairs(pontas) do
		core.set_node(p, {name = "air"})
		-- liga a porta à rua por um caminho no chão
		local px = p.x - OX
		local passo = (V.RUA_X[1] > px) and 1 or -1
		local x = px
		while true do
			pintar_caminho(x, p.z)
			if x >= V.RUA_X[1] and x <= V.RUA_X[2] then break end
			x = x + passo
			if abs(x - px) > 30 then break end
		end
	end
	local ok = #pontas > 0 and "porta ligada" or "sem ponto de porta"
	log(("prédio %s rot %d em %d,%d (%s)"):format(arq, rot, cx, cz, ok))
	return {x1 = x1, z1 = z1, x2 = x1 + sxr - 1, z2 = z1 + szr - 1}
end

-- As casas seguem um só modelo (house_2_bed: casa de madeira com telhado em
-- degraus), pedido do professor; frente de 11 m voltada para a rua. Biblioteca,
-- capela e horta ficam com o desenho próprio, no fim da rua.
-- {arquivo, x, z, frente x, primeira época, última época}. As duas primeiras casas
-- e a capela são de 1925; a capela fica de pé até hoje.
local CASA = "house_2_bed.mts"
V.PREDIOS_VILA = {
	{CASA, -59, 12, 1, 3, 3},
	{CASA, -59, 27, 1, 2, 3},
	{CASA, -59, 42, 1, 3, 3},
	{"library.mts", -60, 59, 1, 3, 3},
	{"farm_small_2.mts", -43, 9, -1, 3, 3},
	{CASA, -43, 27, -1, 3, 3},
	{CASA, -43, 42, -1, 2, 3},
	{"chapel.mts", -43, 58, -1, 2, 4},
}

local function construir_vila()
	if EP == 1 then return end
	local vl = V.VILA
	reservar(vl.x1 - 1, vl.z1 - 1, vl.x2 + 1, vl.z2 + 1)
	-- rua principal (norte-sul); de 1975 em diante segue para o sul até a criação
	local z_sul = (EP == 2) and V.ESTRADA_Z[1] or -48
	reservar(V.RUA_X[1] - 1, z_sul - 2, V.RUA_X[2] + 1, vl.z1)
	for z = z_sul, vl.z2 - 1 do
		for x = V.RUA_X[1], V.RUA_X[2] do
			pintar_caminho(x, z)
		end
	end
	local y = vl.y
	for _, b in ipairs(V.PREDIOS_VILA) do
		if EP >= b[5] and EP <= b[6] then
			colocar_predio(b[1], b[2], b[3], y, 1, b[4], 0)
		end
	end
	if EP < 3 then return end
	-- postes de luz na rua
	for z = vl.z1 + 4, vl.z2 - 4, 9 do
		local x = (z % 2 == 0) and V.RUA_X[1] - 1 or V.RUA_X[2] + 1
		if no(x, y + 1, z) == "air" and no(x, y, z) ~= "air" then
			core.place_schematic(P(x, y + 1, z), SCH_VILA .. "lamp_1.mts", "0", nil, false)
		end
	end
end

----------------------------------------------------------------------
-- Lavoura: no plano leste, só fora da faixa de 30 m da margem
----------------------------------------------------------------------
-- Talhões: faixas em z alinhadas aos degraus do rio (z = -64, -32, 0, 32, 64),
-- para nenhum talhão ficar com um degrau no meio.
local LAVOURAS = {
	{ -- plano leste
		xs = {{20, 30}, {33, 43}, {46, 56}, {59, 69}},
		zs = {{-60, -50}, {-46, -35}, {-30, -18}, {-14, -3}, {1, 12}, {20, 30}, {34, 46}, {50, 61}},
	},
}
local CULTURAS = {
	{"mcl_farming:wheat", "mcl_farming:wheat"},
	{"mcl_farming:carrot", "mcl_farming:carrot"},
	{"mcl_farming:wheat_3", "mcl_farming:wheat_4"},
	{"mcl_farming:potato", "mcl_farming:potato"},
	{"mcl_farming:wheat", "mcl_farming:wheat_6"},
	{"mcl_farming:wheat_1", "mcl_farming:wheat_2"},
}

local function pode_plantar(x, z)
	local H, zona, _, _, t, d = V.perfil(x, z)
	local M = V.MARGEM_NUA
	if d > 0 and z >= M.z1 and z <= M.z2 and zona ~= "encosta" and zona ~= "rio" then
		-- trecho sem mata ciliar: a lavoura chega até a beira do rio
		return t >= 1, H
	end
	return zona == "plano" and t >= V.APP + 1, H
end
V.pode_plantar = pode_plantar

-- Em 1925, a roça: só quatro talhões junto da estrada (zs 5 e 6, xs 1 e 2)
V.ROCA = {zs = {[5] = true, [6] = true}, xs = {[1] = true, [2] = true}}

local function construir_lavoura()
	if EP == 1 or EP == 4 then return end
	local lavrado = {}
	local n, talhoes = 0, 0
	for _, L in ipairs(LAVOURAS) do
		for iz, zz in ipairs(L.zs) do
			for ix, xx in ipairs(L.xs) do
				n = n + 1
				local nesta = EP ~= 2 or (V.ROCA.zs[iz] and V.ROCA.xs[ix])
				-- só planta o talhão se ao menos metade dele cabe fora da faixa da margem
				local cabem, total = 0, 0
				for z = zz[1], zz[2] do
					for x = xx[1], xx[2] do
						total = total + 1
						if pode_plantar(x, z) then cabem = cabem + 1 end
					end
				end
				if nesta and cabem * 2 >= total then
					talhoes = talhoes + 1
					local cultura = CULTURAS[(n * 5) % #CULTURAS + 1]
					local xm = floor((xx[1] + xx[2]) / 2)
					reservar(xx[1] - 1, zz[1] - 1, xx[2] + 1, zz[2] + 1)
					for z = zz[1], zz[2] do
						for x = xx[1], xx[2] do
							local ok, H = pode_plantar(x, z)
							if ok then
								lavrado[x .. "," .. z] = true
								if x == xm then
									por(x, H, z, "mclx_core:river_water_source")
									por(x, H + 1, z, "air")
								else
									por(x, H, z, "mcl_farming:soil_wet")
									por(x, H + 1, z, cultura[((x + z) % 2) + 1])
								end
							end
						end
					end
				end
			end
		end
		-- carreadores (caminhos de terra) em volta dos talhões
		for z = L.zs[1][1] - 1, L.zs[#L.zs][2] + 1 do
			for x = L.xs[1][1] - 1, L.xs[#L.xs][2] + 1 do
				if not lavrado[x .. "," .. z] and pode_plantar(x, z) then
					local perto = false
					for dz = -1, 1 do
						for dx = -1, 1 do
							if lavrado[(x + dx) .. "," .. (z + dz)] then perto = true end
						end
					end
					if perto then pintar_caminho(x, z) end
				end
			end
		end
	end
	log("talhões plantados: " .. talhoes)
	if EP == 2 then return end
	-- trecho sem mata ciliar: da beira do rio até o primeiro talhão
	local M, n_nua = V.MARGEM_NUA, 0
	for z = M.z1 + 1, M.z2 - 1 do
		for x = math.ceil(V.centro(z) + V.meia_largura(z)) + 1, M.x2 - 1 do
			local ok, H = pode_plantar(x, z)
			if ok then
				por(x, H, z, "mcl_farming:soil_wet")
				por(x, H + 1, z, (x % 2 == 0) and "mcl_farming:wheat" or "mcl_farming:wheat_6")
				n_nua = n_nua + 1
			end
		end
	end
	log("lavoura na margem sem mata: " .. n_nua .. " blocos")
	-- fardos de feno perto da estrada, na ponta leste da lavoura
	local fardos = {{73, 12}, {74, 12}, {73, 11}, {74, 20}, {75, 20}}
	for _, f in ipairs(fardos) do
		local H = V.perfil(f[1], f[2])
		por(f[1], H + 1, f[2], "mcl_farming:hay_block")
	end
	reservar(71, 10, 77, 21)
end

----------------------------------------------------------------------
-- Criação de animais: cercados no terraço oeste, ao sul da vila
----------------------------------------------------------------------
-- Duas fileiras de cercados separadas por um corredor (z = -34 a -31), que fica
-- no degrau de 1 m do terreno e leva até a rua da vila.
V.CRIACAO = {x1 = -90, x2 = -55, z1 = -46, z2 = -4}
local CERCADOS = {
	{x1 = -90, x2 = -74, z1 = -46, z2 = -35, bicho = "mobs_mc:pig", n = 5, porta = 1},
	{x1 = -70, x2 = -55, z1 = -46, z2 = -35, bicho = "mobs_mc:chicken", n = 8, porta = 1},
	{x1 = -90, x2 = -74, z1 = -30, z2 = -4, bicho = "mobs_mc:cow", n = 6, porta = -1, feno = true},
	{x1 = -70, x2 = -55, z1 = -30, z2 = -4, bicho = "mobs_mc:sheep", n = 7, porta = -1, feno = true},
}

local function construir_criacao()
	if EP ~= 3 then return end
	local C = V.CRIACAO
	reservar(C.x1 - 1, C.z1 - 1, C.x2 + 1, C.z2 + 1)
	local portao = core.registered_nodes["mcl_fences:oak_fence_gate"] and "mcl_fences:oak_fence_gate"
	for _, c in ipairs(CERCADOS) do
		local zp = (c.porta == 1) and c.z2 or c.z1
		local xp = floor((c.x1 + c.x2) / 2)
		local function cerca(x, z)
			local H = V.perfil(x, z)
			if x == xp and z == zp and portao then
				por(x, H + 1, z, portao, 0)
			else
				por(x, H + 1, z, "mcl_fences:oak_fence")
			end
		end
		for x = c.x1, c.x2 do cerca(x, c.z1); cerca(x, c.z2) end
		for z = c.z1 + 1, c.z2 - 1 do cerca(c.x1, z); cerca(c.x2, z) end
		-- bebedouro: três blocos de água no chão, junto da cerca oeste
		local zm = floor((c.z1 + c.z2) / 2)
		for z = zm - 1, zm + 1 do
			local H = V.perfil(c.x1 + 2, z)
			por(c.x1 + 2, H, z, "mclx_core:river_water_source")
			por(c.x1 + 2, H + 1, z, "air")
		end
		-- feno no canto leste dos cercados grandes
		if c.feno then
			for _, f in ipairs({{-2, 2}, {-2, 3}, {-3, 2}}) do
				local x, z = c.x2 + f[1], c.z1 + f[2]
				por(x, V.perfil(x, z) + 1, z, "mcl_farming:hay_block")
			end
		end
	end
	-- corredor entre as fileiras, até a rua, e outro no meio, de norte a sul
	for x = C.x1, V.RUA_X[1] do
		for z = -33, -32 do pintar_caminho(x, z) end
	end
	for z = C.z1, C.z2 do pintar_caminho(-72, z) end
	log("cercados de criação prontos: " .. #CERCADOS)
end

local function dentro_criacao(x, z)
	for _, c in ipairs(CERCADOS) do
		if x > c.x1 and x < c.x2 and z > c.z1 and z < c.z2 then return true end
	end
	return false
end
V.dentro_criacao = dentro_criacao

----------------------------------------------------------------------
-- Estrada, ponte e caminho até o mirante
----------------------------------------------------------------------
-- Asfalto por cima do chão de uma coluna (estrada e ruas de 1975 em diante)
local function asfaltar(x, z, bloco)
	local H = V.perfil(x, z)
	local y, n = topo(x, z, H + 3)
	if not y then return end
	if n == "mcl_core:dirt_with_grass" or n == "mcl_core:coarse_dirt" or n == "mcl_core:dirt"
			or n == "mcl_core:grass_path" or n == CALCADA or n == "mcl_core:sand" or n == "mcl_core:gravel" then
		por(x, y, z, bloco or ASFALTO)
		for dy = 1, 2 do
			local acima = no(x, y + dy, z)
			if acima ~= "air" and (core.get_item_group(acima, "plant") + core.get_item_group(acima, "flower") > 0
					or core.get_item_group(acima, "leaves") > 0) then
				por(x, y + dy, z, "air")
			end
		end
	end
end

local function construir_estrada()
	local z1, z2 = V.ESTRADA_Z[1], V.ESTRADA_Z[2]
	if EP == 1 then
		-- 1890: só uma trilha de terra, no lugar onde a estrada vai passar; o rio se
		-- atravessa a vau
		reservar(V.RUA_X[1], 15, V.MIRANTE.x, 17)
		for x = V.RUA_X[1], V.MIRANTE.x - 3 do
			local _, zona = V.perfil(x, 16)
			if zona ~= "rio" then pintar_caminho(x, 16) end
		end
		return
	end
	reservar(V.RUA_X[1], z1 - 1, V.MIRANTE.x, z2 + 1)
	for x = V.RUA_X[1], V.MIRANTE.x - 3 do
		for z = z1, z2 do
			local _, zona = V.perfil(x, z)
			if zona ~= "rio" then
				if EP >= 3 and not AULA then asfaltar(x, z) else pintar_caminho(x, z) end
			end
		end
	end
	-- ponte de madeira sobre o rio
	local zc = 16
	local cx, rw, W = V.centro(zc), V.meia_largura(zc), V.nivel(zc)
	local xa, xb = floor(cx - rw) - 2, math.ceil(cx + rw) + 2
	local yd = W + 1
	for x = xa, xb do
		for z = z1 - 1, z2 + 1 do
			por(x, yd, z, "mcl_trees:wood_oak")
			por(x, yd + 1, z, "air")
			por(x, yd + 2, z, "air")
		end
		por(x, yd + 1, z1 - 1, "mcl_fences:oak_fence")
		por(x, yd + 1, z2 + 1, "mcl_fences:oak_fence")
	end
	-- pilares
	for _, x in ipairs({xa, floor(cx), xb}) do
		for _, z in ipairs({z1 - 1, z2 + 1}) do
			for y = yd - 1, yd - 5, -1 do
				local n = no(x, y, z)
				if n == "mclx_core:river_water_source" or n == "air" or n == "mclx_core:river_water_flowing" then
					por(x, y, z, "mcl_trees:tree_oak")
				else
					break
				end
			end
		end
		por(x, yd + 2, z1 - 1, "mcl_lanterns:lantern_floor")
		por(x, yd + 2, z2 + 1, "mcl_lanterns:lantern_floor")
	end
	if AULA then V.PONTE = {xa = xa, xb = xb, y = yd} end
	log(("ponte de x=%d a x=%d, y=%d"):format(xa, xb, yd))
	if EP ~= 4 then return end
	-- hoje: ponte nova de concreto ao norte da velha, com a avenida que passa por ela
	local Z = V.AVENIDA_Z
	reservar(V.RUA_X[1], Z[1] - 1, 76, Z[2] + 1)
	for x = xa - 1, xb + 1 do
		for z = Z[1] - 1, Z[2] + 1 do
			local borda = (z == Z[1] - 1 or z == Z[2] + 1)
			por(x, yd, z, borda and CALCADA or ASFALTO)
			por(x, yd + 1, z, borda and CONCRETO or "air")
			por(x, yd + 2, z, "air")
		end
	end
	for _, x in ipairs({xa, xb}) do
		for z = Z[1], Z[2] do
			for y = yd - 1, yd - 6, -1 do
				local n = no(x, y, z)
				if n:find("water") or n == "air" then por(x, y, z, CONCRETO) else break end
			end
		end
	end
	for x = V.RUA_X[1], 74 do
		for z = Z[1], Z[2] do
			local _, zona = V.perfil(x, z)
			if zona ~= "rio" and (x < xa - 1 or x > xb + 1) then asfaltar(x, z) end
		end
	end
	log("ponte nova e avenida")
end

----------------------------------------------------------------------
-- Pasto e mirante na encosta leste
----------------------------------------------------------------------
local function construir_pasto_mirante(y_fixo)
	local PA = V.PASTO
	reservar(PA.x1, PA.z1, PA.x2, PA.z2)
	local function cerca(x, z)
		if EP == 1 then return end
		if z >= V.ESTRADA_Z[1] - 1 and z <= V.ESTRADA_Z[2] + 1 then return end
		local y, n = topo(x, z, 90)
		if y and (n == "mcl_core:dirt_with_grass" or n == "mcl_core:coarse_dirt" or n == "mcl_core:stone"
				or n == "mcl_core:andesite" or n == "mcl_core:dirt") then
			por(x, y + 1, z, "mcl_fences:oak_fence")
		end
	end
	for x = PA.x1, PA.x2 do cerca(x, PA.z1); cerca(x, PA.z2) end
	for z = PA.z1, PA.z2 do cerca(PA.x1, z); cerca(PA.x2, z) end

	-- mirante: deque de madeira sobre pilares
	local M = V.MIRANTE
	local alto = -100
	for x = M.x - 3, M.x + 3 do
		for z = M.z - 3, M.z + 3 do
			alto = max(alto, (topo(x, z, 100)))
		end
	end
	-- nas épocas o deque fica na mesma altura do vale da aula: a vista é a mesma
	local yd = y_fixo and (y_fixo - 1) or (alto + 2)
	for x = M.x - 3, M.x + 3 do
		for z = M.z - 3, M.z + 3 do
			por(x, yd, z, "mcl_trees:wood_oak")
			for y = yd + 1, yd + 4 do por(x, y, z, "air") end
			local borda = (x == M.x - 3 or x == M.x + 3 or z == M.z - 3 or z == M.z + 3)
			if borda and not (x == M.x + 3 and z == M.z) then
				por(x, yd + 1, z, "mcl_fences:oak_fence")
			end
		end
	end
	for _, c in ipairs({{-3, -3}, {3, -3}, {-3, 3}, {3, 3}}) do
		local x, z = M.x + c[1], M.z + c[2]
		for y = yd - 1, V.FUNDO, -1 do
			local n = no(x, y, z)
			if n == "air" or core.get_item_group(n, "plant") > 0 or core.get_item_group(n, "flower") > 0 then
				por(x, y, z, "mcl_trees:tree_oak")
			else
				break
			end
		end
		por(x, yd + 2, z, "mcl_lanterns:lantern_floor")
	end
	-- escada de terra até o deque, do lado leste
	for i = 1, 3 do
		local x = M.x + 3 + i
		local yt = topo(x, M.z, 100) or yd
		for y = yt + 1, yd - i do
			por(x, y, M.z, "mcl_core:dirt")
		end
		por(x, max(yt, yd - i), M.z, "mcl_core:grass_path")
	end
	if not AULA then return end
	V.MIRANTE.y = yd + 1
	armazem:set_string("mirante_y", tostring(yd + 1))
	log(("mirante em %d,%d,%d"):format(M.x, yd + 1, M.z))
end

----------------------------------------------------------------------
-- Placas com o nome do lugar
----------------------------------------------------------------------
-- A placa mostra só o nome (decisão de 18/12/2026). A pergunta de cada lugar
-- fica guardada em "pergunta" para a frase de tela do trecho que usar o lugar.
-- (nome do lugar, pergunta, x, z, direção onde fica o leitor)
V.PLACAS = {}
local function placa_def(nome, texto, pergunta, x, z, lx, lz)
	table.insert(V.PLACAS, {nome = nome, texto = texto, pergunta = pergunta, x = x, z = z, lx = lx, lz = lz})
	reservar(x - 2, z - 2, x + 2, z + 2)
end

local function definir_placas()
	local M = V.MIRANTE
	placa_def("mirante", "MIRANTE",
		"O que é natural e o que é humano?",
		M.x - 2, M.z - 2, 1, 0)
	local zc = -8
	local xc = floor(V.centro(zc) + V.meia_largura(zc) + V.APP + 1)
	placa_def("mata_ciliar", "MATA CILIAR",
		"Por que deixar mata na beira do rio?",
		xc, zc, 1, 0)
	placa_def("lavoura", "LAVOURA",
		"Por que a lavoura fica no plano?",
		40, 13, 0, 1)
	local xp = math.ceil(V.centro(16) + V.meia_largura(16)) + 4
	placa_def("ponte", "PONTE",
		"Para onde corre a água? Por quê?",
		xp, V.ESTRADA_Z[1] - 2, 0, 1)
	placa_def("criacao", "CRIAÇÃO",
		"Por que cercar os animais?",
		-54, -35, 1, 0)
	placa_def("vila", "VILA",
		"Por que perto do rio, mas no alto?",
		-40, 19, 0, -1)
	-- encosta oeste, ao sul da vila
	local ze = -2
	local xe
	for x = -60, -140, -1 do
		local _, zona, _, s = V.perfil(x, ze)
		if zona == "encosta" and s >= 5 then xe = x break end
	end
	placa_def("encosta", "ENCOSTA",
		"O que segura o solo aqui?",
		xe or -95, ze, 1, 0)
	-- cabeceira, ao sul
	local zn = -96
	local xn = floor(V.centro(zn) + V.meia_largura(zn) + 3)
	placa_def("cabeceira", "RIO ACIMA",
		"De onde vem a água deste rio?",
		xn, zn, 1, 0)
end

-- Lugares que ganharam um marco do trecho 1 (marcos.lua): o nome fica no marco, e a
-- placa antiga não é posta. A pergunta continua guardada aqui.
V.PLACAS_NOS_MARCOS = {"mata_ciliar", "lavoura", "ponte", "criacao", "vila", "encosta"}

local function colocar_placas()
	local no_marco = {}
	for _, n in ipairs(V.PLACAS_NOS_MARCOS) do no_marco[n] = true end
	for _, p in ipairs(V.PLACAS) do
		if no_marco[p.nome] then goto proxima end
		local y
		if p.nome == "mirante" then
			y = V.MIRANTE.y
		else
			-- chão de verdade: ignora copa, tronco e plantas acima dele
			y = V.perfil(p.x, p.z) + 4
			while y > V.FUNDO do
				local n = no(p.x, y, p.z)
				local solto = n == "air" or core.get_item_group(n, "leaves") > 0 or core.get_item_group(n, "tree") > 0
					or core.get_item_group(n, "plant") > 0 or core.get_item_group(n, "flower") > 0
					or n:find("vine") ~= nil or n:find("^mcl_flowers:") ~= nil
				if not solto then break end
				y = y - 1
			end
			y = y + 1
		end
		for dy = 0, 3 do por(p.x, y + dy, p.z, "air") end
		-- o texto fica do lado oposto a "dir"; o leitor está em (lx, lz)
		local yaw = core.dir_to_yaw({x = -p.lx, y = 0, z = -p.lz})
		local graus = math.deg(yaw) % 360
		local p2 = floor((graus - 1) / 1.5 + 0.5) % 240
		local pos = {x = p.x, y = y, z = p.z}
		core.set_node(pos, {name = "mcl_signs:standing_sign_oak", param2 = p2})
		local meta = core.get_meta(pos)
		meta:set_string("utext", core.serialize(mcl_signs.string_to_ustring(p.texto)))
		meta:set_string("infotext", p.texto)
		mcl_signs.update_sign(pos)
		p.y = y
		log(("placa %s em %d,%d,%d"):format(p.nome, p.x, y, p.z))
		::proxima::
	end
end

----------------------------------------------------------------------
-- Mata: árvores por grade com sorteio
----------------------------------------------------------------------
local function sch(nome) return SCH_CORE .. "mcl_core_" .. nome .. ".mts" end

local MATA_ENCOSTA = {
	-- copas largas e fechadas
	{sch("dark_oak"), 18}, {sch("oak_large_1"), 7}, {sch("oak_large_2"), 7},
	{sch("oak_large_3"), 7}, {sch("oak_large_4"), 7}, {sch("oak_balloon"), 6}, {sch("oak_classic"), 5},
	{sch("birch_tall"), 3}, {sch("jungle_bush_oak_leaves"), 10}, {sch("jungle_bush_oak_leaves_2"), 8},
}
-- mata ciliar com árvores mais baixas, para o rio aparecer visto do alto
local MATA_CILIAR = {
	{sch("oak_swamp"), 10}, {sch("oak_classic"), 12}, {sch("oak_balloon"), 6}, {sch("birch"), 8},
	{sch("dark_oak"), 5}, {sch("jungle_tree_4"), 4},
	{sch("jungle_bush_oak_leaves"), 14}, {sch("jungle_bush_oak_leaves_2"), 10},
}
local ISOLADAS = {{sch("oak_classic"), 3}, {sch("oak_balloon"), 2}, {sch("oak_large_1"), 1}}
local ARBUSTOS = {{sch("jungle_bush_oak_leaves"), 1}, {sch("jungle_bush_oak_leaves_2"), 1}}

local function sortear(lista, pr)
	local total = 0
	for _, e in ipairs(lista) do total = total + e[2] end
	local r = pr:next(1, total)
	for _, e in ipairs(lista) do
		r = r - e[2]
		if r <= 0 then return e[1] end
	end
	return lista[1][1]
end

local SOLO_ARVORE = {["mcl_core:dirt_with_grass"] = true, ["mcl_core:coarse_dirt"] = true, ["mcl_core:podzol"] = true}

local function plantar_arvore(x, z, arquivo)
	local H = V.perfil(x, z)
	local y, n = topo(x, z, H + 2)
	if not y or not SOLO_ARVORE[n] then return false end
	if no(x, y + 1, z) ~= "air" then return false end
	core.place_schematic(P(x, y + 1, z), arquivo, "random", nil, false, "place_center_x, place_center_z")
	return true
end

-- Pinheiral: pinheiros do mesmo tipo e da mesma altura, em fileiras de 4 em 4 m,
-- em talhões retos separados por aceiros (faixas de terra sem árvore, como nos
-- plantios de verdade). De longe parece mata; a borda reta, os aceiros e as
-- fileiras mostram que foi plantado.
local function plantar_pinheiral()
	if not extras.pinheiral then return end
	local PI, conta = V.PINHEIRAL, 0
	-- aceiros: na borda do pinheiral e a cada 16 m, nas duas direções
	for z = PI.z1, PI.z2 do
		for x = PI.x1, PI.x2 do
			if V.zona_extra(x, z) == "pinheiral" then
				local borda = false
				for _, o in ipairs({{2, 0}, {-2, 0}, {0, 2}, {0, -2}}) do
					if V.zona_extra(x + o[1], z + o[2]) ~= "pinheiral" then borda = true end
				end
				local aceiro = borda or (x - PI.x1) % 12 <= 2 or (z - PI.z1) % 16 <= 1
				local H = V.perfil(x, z)
				local y, n = topo(x, z, H + 2)
				if y and SOLO_ARVORE[n] then
					if aceiro then
						por(x, y, z, "mcl_core:coarse_dirt")
					elseif (x - PI.x1) % 4 == 3 and (z - PI.z1) % 4 == 3 then
						por(x, y, z, "mcl_core:podzol")
						core.place_schematic(P(x, y + 1, z), sch("spruce_tall"), "0", nil, false,
							"place_center_x, place_center_z")
						conta = conta + 1
					else
						por(x, y, z, "mcl_core:podzol")
					end
				end
			end
		end
	end
	log("pinheiros em fileiras: " .. conta)
end

-- Clareira: a mata da encosta foi cortada. Fica o chão de terra e capim, com
-- tocos das árvores derrubadas.
-- Deslizamento de 1975 (épocas 3 e 4): no alto da clareira, a terra foi embora e a
-- rocha aparece; embaixo, a terra caída cobre o pé da encosta, com troncos.
local function deslizamento()
	local C = V.CLAREIRA
	local pr = PcgRandom(1975)
	local cicatriz, deposito = 0, 0
	for z = C.z1, C.z2 do
		for x = C.x1, C.x2 do
			if V.zona_extra(x, z) == "clareira" then
				local H, _, _, sv = V.perfil(x, z)
				local y = topo(x, z, H + 4)
				if y then
					for dy = 1, 4 do por(x, y + dy, z, "air") end
					if sv >= 11 then
						-- cicatriz: tira duas camadas e deixa rocha, cascalho e terra
						por(x, y, z, "air")
						por(x, y - 1, z, "air")
						local r = pr:next(1, 100)
						por(x, y - 2, z, (r <= 40) and "mcl_core:stone" or (r <= 75) and "mcl_core:gravel"
							or "mcl_core:coarse_dirt")
						cicatriz = cicatriz + 1
					else
						-- depósito: a terra que desceu, um ou dois blocos acima do chão
						local alt = (sv < 6) and 2 or 1
						por(x, y, z, "mcl_core:dirt")
						for k = 1, alt do
							por(x, y + k, z, (k == alt) and "mcl_core:coarse_dirt" or "mcl_core:dirt")
						end
						if pr:next(1, 100) <= 4 then
							por(x, y + alt + 1, z, "mcl_trees:tree_oak", 12)
						end
						deposito = deposito + 1
					end
				end
			end
		end
	end
	log(("deslizamento: %d colunas de cicatriz, %d de depósito"):format(cicatriz, deposito))
end

local function abrir_clareira()
	if not extras.clareira then return end
	if EP >= 3 and not AULA then return deslizamento() end
	local C = V.CLAREIRA
	local pr = PcgRandom(1812)
	local tocos = 0
	for z = C.z1, C.z2 do
		for x = C.x1, C.x2 do
			if V.zona_extra(x, z) == "clareira" then
				local H = V.perfil(x, z)
				local y, n = topo(x, z, H + 2)
				if y and n == "mcl_core:dirt_with_grass" then
					local r = pr:next(1, 100)
					if r <= 45 then
						por(x, y, z, "mcl_core:coarse_dirt")
					elseif r <= 55 then
						por(x, y, z, "mcl_core:dirt")
					elseif r <= 59 and no(x, y + 1, z) == "air" then
						por(x, y + 1, z, "mcl_trees:tree_oak")
						tocos = tocos + 1
					end
				end
			end
		end
	end
	log("clareira aberta, tocos: " .. tocos)
end

local function plantar_mata()
	local pr = PcgRandom(20261217)
	local A = V.AREA
	local conta = 0
	local function passada(passo, escolha)
		for gz = A.z1, A.z2, passo do
			for gx = A.x1, A.x2, passo do
				local x = gx + pr:next(0, passo - 1)
				local z = gz + pr:next(0, passo - 1)
				local _, zona, _, s, t, d = V.perfil(x, z)
				local lista, chance, margem = escolha(zona, s, t, d)
				if lista and pr:next(1, 100) <= chance and not reservado(x, z, margem)
						and not V.zona_extra(x, z) and not V.zona_extra(x + 2, z) and not V.zona_extra(x - 2, z)
						and not V.zona_extra(x, z + 2) and not V.zona_extra(x, z - 2) then
					if plantar_arvore(x, z, sortear(lista, pr)) then conta = conta + 1 end
				end
			end
		end
	end
	-- árvores grandes. Em 1890 a mata cobre também o plano e o terraço; em 1925
	-- ela já foi derrubada no plano leste, que vira roça e campo.
	passada(5, function(zona, s, t, d)
		if zona == "rio" then return end
		if zona == "vila" then
			if EP == 1 then return MATA_ENCOSTA, 80, 2 end
			return
		end
		if zona == "encosta" then
			return MATA_ENCOSTA, (s > 70) and 55 or 88, 2
		end
		if t < 2 then return end
		if t < V.APP then
			return MATA_CILIAR, 85, 1
		end
		if EP == 1 then return MATA_ENCOSTA, 80, 2 end
		return ISOLADAS, 4, 3
	end)
	-- reforço da mata ciliar
	passada(4, function(zona, s, t)
		if zona == "rio" or zona == "vila" or zona == "encosta" then return end
		if t >= 2 and t < V.APP then
			return MATA_CILIAR, 60, 1
		end
	end)
	-- sub-bosque
	passada(3, function(zona, s, t)
		if zona == "rio" or zona == "vila" then return end
		if zona == "encosta" or (t < V.APP and t >= 2) then
			return ARBUSTOS, 30, 1
		end
	end)
	log("árvores e arbustos: " .. conta)
end

----------------------------------------------------------------------
-- Vegetação rasteira e cor das folhas (VoxelManip por blocos de 80 m)
----------------------------------------------------------------------
local function vegetacao()
	local g = core.get_content_id
	local c_ar = core.CONTENT_AIR
	local c_grama = g("mcl_core:dirt_with_grass")
	local c_areia = g("mcl_core:sand")
	local c_agua = g("mclx_core:river_water_source")
	local c_capim = g("mcl_flowers:tallgrass")
	local c_capim2, c_capim2t = g("mcl_flowers:double_grass"), g("mcl_flowers:double_grass_top")
	local c_samam = g("mcl_flowers:fern")
	local c_samam2, c_samam2t = g("mcl_flowers:double_fern"), g("mcl_flowers:double_fern_top")
	local c_cana = g("mcl_core:reeds")
	local flores = {}
	for _, f in ipairs(FLORES) do table.insert(flores, g(f)) end
	local p2cor = {}
	for _, nome in ipairs({"mcl_flowers:tallgrass", "mcl_flowers:double_grass", "mcl_flowers:double_grass_top",
			"mcl_flowers:fern", "mcl_flowers:double_fern", "mcl_flowers:double_fern_top", "mcl_core:reeds"}) do
		local def = core.registered_nodes[nome]
		if def and def.paramtype2 == "color" then p2cor[g(nome)] = true end
	end
	local folhas = {}
	for nome, def in pairs(core.registered_nodes) do
		if nome:find("^mcl_trees:leaves_") and def.paramtype2 == "color" then
			folhas[g(nome)] = true
		end
	end
	local TONS = {13, 4, 0, 12, 13}
	-- o pinheiral tem um tom só, verde-azulado (índice 2 da paleta de folhas):
	-- plantio de uma espécie, diferente dos verdes variados da mata
	local TOM_PINHEIRAL = 2
	local PN = V.PINHEIRAL
	local cache_pinheiral = {}
	local function no_pinheiral(x, z)
		if x < PN.x1 - 3 or x > PN.x2 + 3 or z < PN.z1 - 3 or z > PN.z2 + 3 then return false end
		local k = x * 1000 + z
		local v = cache_pinheiral[k]
		if v == nil then
			v = false
			for _, o in ipairs({{0, 0}, {2, 0}, {-2, 0}, {0, 2}, {0, -2}}) do
				if V.zona_extra(x + o[1], z + o[2]) == "pinheiral" then v = true end
			end
			cache_pinheiral[k] = v
		end
		return v
	end

	local pr = PcgRandom(4242)
	local A = V.AREA
	local dados, dados2 = {}, {}
	for bz = A.z1, A.z2, 80 do
		for bx = A.x1, A.x2, 80 do
			local p1 = {x = bx, y = 0, z = bz}
			local p2 = {x = min(bx + 79, A.x2), y = 110, z = min(bz + 79, A.z2)}
			local vm = core.get_voxel_manip()
			local e1, e2 = vm:read_from_map(P(p1.x, p1.y, p1.z), P(p2.x, p2.y, p2.z))
			-- índices em coordenadas locais: a área lida é deslocada de volta por OX
			local area = VoxelArea:new({MinEdge = {x = e1.x - OX, y = e1.y, z = e1.z},
				MaxEdge = {x = e2.x - OX, y = e2.y, z = e2.z}})
			vm:get_data(dados)
			vm:get_param2_data(dados2)
			-- folhas: tons variados de verde, mantendo os bits de distância do tronco
			for z = p1.z, p2.z do
				for y = p1.y, p2.y do
					local vi = area:index(p1.x, y, z)
					for x = p1.x, p2.x do
						if folhas[dados[vi]] then
							local tom = no_pinheiral(x, z) and TOM_PINHEIRAL
								or TONS[(floor(x / 6) * 7 + floor(z / 5) * 3 + floor(y / 9)) % #TONS + 1]
							dados2[vi] = floor(dados2[vi] / 32) * 32 + tom
						end
						vi = vi + 1
					end
				end
			end
			-- chão
			for z = p1.z, p2.z do
				for x = p1.x, p2.x do
					local H, zona, _, _, t = V.perfil(x, z)
					if H >= p1.y and H + 3 <= p2.y then
						local vt = area:index(x, H, z)
						local va = area:index(x, H + 1, z)
						local vb = area:index(x, H + 2, z)
						local cor = V.cor_grama(zona)
						local r = pr:next(1, 1000)
						if dados[vt] == c_grama and dados[va] == c_ar then
							local extra = V.zona_extra(x, z)
							local mata = ((zona == "encosta") or (t < V.APP and zona ~= "vila") or EP == 1)
								and extra ~= "clareira" and extra ~= "margem_nua"
							local function por_planta(cid, cid_topo)
								dados[va] = cid
								dados2[va] = p2cor[cid] and cor or 0
								if cid_topo and dados[vb] == c_ar then
									dados[vb] = cid_topo
									dados2[vb] = p2cor[cid_topo] and cor or 0
								elseif cid_topo then
									dados[va] = c_capim
									dados2[va] = cor
								end
							end
							if mata then
								if r <= 140 then por_planta(c_samam)
								elseif r <= 175 then por_planta(c_samam2, c_samam2t)
								elseif r <= 420 then por_planta(c_capim)
								elseif r <= 450 then por_planta(c_capim2, c_capim2t) end
							elseif zona == "vila" then
								if r <= 60 then por_planta(c_capim)
								elseif r <= 75 then por_planta(flores[pr:next(1, #flores)]) end
							elseif not reservado(x, z) or (x >= V.PASTO.x1 and x <= V.PASTO.x2)
									or dentro_criacao(x, z) then
								if r <= 230 then por_planta(c_capim)
								elseif r <= 265 then por_planta(c_capim2, c_capim2t)
								elseif r <= 300 then por_planta(flores[pr:next(1, #flores)]) end
							end
						end
						-- taboca/cana na beira d'água
						if (dados[vt] == c_grama or dados[vt] == c_areia) and dados[va] == c_ar
								and zona == "varzea" and t < 1.6 and r > 650 then
							local agua = false
							for _, o in ipairs({{1, 0}, {-1, 0}, {0, 1}, {0, -1}}) do
								if dados[area:index(x + o[1], H, z + o[2])] == c_agua then agua = true end
							end
							if agua then
								local alt = 1 + (r % 3)
								for k = 1, alt do
									local vk = area:index(x, H + k, z)
									if dados[vk] == c_ar then
										dados[vk] = c_cana
										dados2[vk] = p2cor[c_cana] and 13 or 0
									end
								end
							end
						end
					end
				end
			end
			vm:set_data(dados)
			vm:set_param2_data(dados2)
			vm:write_to_map(true)
		end
	end
	log("vegetação rasteira e folhas prontas")
end

----------------------------------------------------------------------
-- Animais no pasto
----------------------------------------------------------------------
local function animais()
	if not core.registered_entities["mobs_mc:cow"] or EP == 1 or EP == 4 then return end
	local pr = PcgRandom(99)
	local PA = V.PASTO
	local function soltar(nome, n)
		for _ = 1, n do
			local x = pr:next(PA.x1 + 3, PA.x2 - 3)
			local z = pr:next(PA.z1 + 3, PA.z2 - 3)
			if z < V.ESTRADA_Z[1] - 2 or z > V.ESTRADA_Z[2] + 2 then
				local y = topo(x, z, 100)
				if y then core.add_entity(P(x, y + 1, z), nome) end
			end
		end
	end
	soltar("mobs_mc:cow", 5)
	if core.registered_entities["mobs_mc:sheep"] then soltar("mobs_mc:sheep", 4) end
	-- cercados da criação
	if EP ~= 3 then return end
	for _, c in ipairs(CERCADOS) do
		if core.registered_entities[c.bicho] then
			for _ = 1, c.n do
				local x = pr:next(c.x1 + 2, c.x2 - 2)
				local z = pr:next(c.z1 + 2, c.z2 - 2)
				core.add_entity(P(x, V.perfil(x, z) + 1, z), c.bicho)
			end
		end
	end
end

----------------------------------------------------------------------
-- Hoje (época 4): a vila virou cidade
----------------------------------------------------------------------
-- Calçada e ruas de asfalto no plano leste e no terraço da vila, prédios de
-- concreto, tijolo e vidro, e o rio entre muros de concreto. A capela de 1925 e a
-- ponte velha continuam de pé (construir_vila e construir_estrada).
V.CIDADE = {x1 = -66, x2 = 74, z1 = -62, z2 = 66}
local VIDRO = "mcl_core:glass"
local TELHADO = "mcl_colorblocks:concrete_grey"
local PAREDES = {CONCRETO, CALCADA, "mcl_core:brick_block"}
-- lotes {x1, z1, x2, z2}; ruas entre eles
local LOTES = {}
for _, xx in ipairs({{24, 41}, {48, 70}}) do
	for _, zz in ipairs({{-58, -45}, {-39, -27}, {-21, -6}, {-1, 11}, {27, 40}, {45, 60}}) do
		table.insert(LOTES, {xx[1], zz[1], xx[2], zz[2]})
	end
end
-- no terraço, no lugar das casas da vila (a capela fica)
for _, c in ipairs({{-60, 12}, {-60, 27}, {-60, 42}, {-60, 59}, {-43, 9}, {-43, 30}, {-43, 42}}) do
	table.insert(LOTES, {c[1] - 5, c[2] - 5, c[1] + 4, c[2] + 5})
end
V.LOTES = LOTES

local function predio(x1, z1, x2, z2, andares, parede)
	local base = -100
	for x = x1, x2 do
		for z = z1, z2 do base = max(base, (V.perfil(x, z))) end
	end
	base = base + 1
	for x = x1, x2 do
		for z = z1, z2 do
			for y = V.perfil(x, z), base do por(x, y, z, CALCADA) end
		end
	end
	local alto = base + andares * 4
	for y = base + 1, alto do
		local k = (y - base - 1) % 4
		for x = x1, x2 do
			for z = z1, z2 do
				local borda = x == x1 or x == x2 or z == z1 or z == z2
				if borda then
					local canto = (x == x1 or x == x2) and (z == z1 or z == z2)
					local janela = not canto and (k == 1 or k == 2) and (x + z) % 3 ~= 0
					por(x, y, z, janela and VIDRO or parede)
				else
					por(x, y, z, "air")
				end
			end
		end
	end
	for x = x1, x2 do
		for z = z1, z2 do por(x, alto + 1, z, TELHADO) end
	end
	return alto + 1
end

local function construir_cidade()
	local C = V.CIDADE
	reservar(C.x1, C.z1, C.x2, C.z2)
	-- chão: calçada em tudo o que não é rio nem encosta
	for z = C.z1, C.z2 do
		for x = C.x1, C.x2 do
			local _, zona, _, _, t = V.perfil(x, z)
			if zona ~= "rio" and zona ~= "encosta" then
				asfaltar(x, z, CALCADA)
				-- muro de concreto na beira do rio
				local na_ponte = (z >= V.ESTRADA_Z[1] - 1 and z <= V.ESTRADA_Z[2] + 1)
					or (z >= V.AVENIDA_Z[1] - 1 and z <= V.AVENIDA_Z[2] + 1)
				if t < 1.5 and not na_ponte then
					local H = V.perfil(x, z)
					por(x, H, z, CONCRETO)
					por(x, H + 1, z, CONCRETO)
				end
			end
		end
	end
	-- ruas: entre os lotes do plano leste e a rua da vila
	for z = C.z1, C.z2 do
		for x = 42, 47 do asfaltar(x, z) end
		for x = V.RUA_X[1], V.RUA_X[2] do asfaltar(x, z) end
	end
	for _, zz in ipairs({{-44, -40}, {-26, -22}, {-5, -2}, {42, 44}}) do
		for z = zz[1], zz[2] do
			for x = 22, C.x2 do asfaltar(x, z) end
		end
	end
	local pr = PcgRandom(2026)
	local n, mais_alto = 0, 0
	for i, L in ipairs(LOTES) do
		-- do mirante se vê a ponte velha (corredor da estrada) e a capela, ao norte da
		-- vila: os prédios que ficam na frente dela são baixos; os altos ficam ao sul
		local terraco = L[1] < -30
		local andares
		if terraco then
			andares = pr:next(3, 5)
		elseif L[2] >= 0 then
			andares = (L[1] < 45) and 2 or 3
		else
			andares = pr:next(4, 8)
		end
		local y = predio(L[1], L[2], L[3], L[4], andares, PAREDES[(i % #PAREDES) + 1])
		mais_alto = max(mais_alto, y)
		n = n + 1
	end
	log(("cidade: %d prédios, o mais alto chega a y=%d"):format(n, mais_alto))
end

-- Em 1925, a mata do plano leste foi derrubada: ficam tocos no campo
local function tocos_leste()
	local pr = PcgRandom(1925)
	local conta = 0
	for z = -60, 64 do
		for x = 22, 76 do
			local H, zona, _, _, t = V.perfil(x, z)
			if zona == "plano" and t >= V.APP and not reservado(x, z, 1) and pr:next(1, 100) <= 2 then
				if no(x, H, z) == "mcl_core:dirt_with_grass" and no(x, H + 1, z) == "air" then
					por(x, H + 1, z, "mcl_trees:tree_oak")
					conta = conta + 1
				end
			end
		end
	end
	log("tocos no plano leste: " .. conta)
end

----------------------------------------------------------------------
-- Ordem da montagem
----------------------------------------------------------------------
definir_placas()

local function montar()
	construir_vila()
	construir_lavoura()
	construir_criacao()
	construir_estrada()
	if EP == 4 then construir_cidade() end
	construir_pasto_mirante((not AULA) and V.MIRANTE.y or nil)
	plantar_pinheiral()
	abrir_clareira()
	if EP == 2 then tocos_leste() end
	plantar_mata()
	vegetacao()
	if AULA then colocar_placas() end
	animais()
end

-- Monta a época e (1 a 4) na cópia do vale em x = e * 1000. Outra cópia (como a 5,
-- do vale de antes da vila) passa a época que vai montar em "ep".
V.versao_epocas = 1
function V.construir_epoca(e, ep)
	local t0 = os.clock()
	local salvo = V.reservas
	ep = ep or e
	EP, OX, AULA, extras = ep, e * V.COPIA, false, V.EXTRAS_EPOCA[e] or V.EXTRAS_EPOCA[ep]
	V.reservas = {}
	reservar(V.PASTO.x1, V.PASTO.z1, V.PASTO.x2, V.PASTO.z2)
	if ep >= 2 then reservar(V.VILA.x1 - 1, V.VILA.z1 - 1, V.VILA.x2 + 1, V.VILA.z2 + 1) end
	local ok, erro = pcall(montar)
	EP, OX, AULA, extras = 3, 0, true, EXTRAS_AULA
	V.reservas = salvo
	if not ok then
		log(("erro ao montar a época %d: %s"):format(e, tostring(erro)))
		return false
	end
	log(("época %d pronta em %.1f s"):format(e, os.clock() - t0))
	return true
end

local function construir_epocas(k)
	k = k or 1
	if k > 4 then
		armazem:set_int("epocas", V.versao_epocas)
		V.epocas_prontas = true
		log("linha do tempo pronta: quatro épocas montadas")
		return
	end
	local A, ox = V.AREA, k * V.COPIA
	local t0 = os.clock()
	core.emerge_area({x = A.x1 - 16 + ox, y = V.FUNDO, z = A.z1 - 16}, {x = A.x2 + 16 + ox, y = 120, z = A.z2 + 16},
		function(_, _, faltam)
			if faltam == 0 then
				log(("terreno da época %d gerado em %.1f s"):format(k, os.clock() - t0))
				core.after(0.5, function()
					V.construir_epoca(k)
					construir_epocas(k + 1)
				end)
			end
		end)
end
V.construir_epocas = construir_epocas

local function construir()
	local t0 = os.clock()
	log("montando o vale...")
	montar()
	armazem:set_int("versao", V.versao)
	local lista = {}
	for _, p in ipairs(V.PLACAS) do
		table.insert(lista, ("%s %d,%d,%d"):format(p.nome, p.x, p.y or 0, p.z))
	end
	armazem:set_string("placas", table.concat(lista, ";"))
	V.pronto = true
	log(("vale pronto em %.1f s"):format(os.clock() - t0))
	if V.despejar_mapa then V.despejar_mapa() end
	core.after(1, construir_epocas)
end

-- reservas fixas usadas antes da montagem (para a mata não entrar)
reservar(V.PASTO.x1, V.PASTO.z1, V.PASTO.x2, V.PASTO.z2)
reservar(V.VILA.x1 - 1, V.VILA.z1 - 1, V.VILA.x2 + 1, V.VILA.z2 + 1)

core.register_on_mods_loaded(function()
	if armazem:get_int("versao") == V.versao then
		V.pronto = true
		V.MIRANTE.y = tonumber(armazem:get_string("mirante_y"))
		-- mundo criado antes da linha do tempo: monta só as épocas
		if armazem:get_int("epocas") == V.versao_epocas then
			V.epocas_prontas = true
		else
			core.after(2, construir_epocas)
		end
		return
	end
	core.after(1, function()
		local A = V.AREA
		local t0 = os.clock()
		core.emerge_area({x = A.x1 - 16, y = V.FUNDO, z = A.z1 - 16}, {x = A.x2 + 16, y = 120, z = A.z2 + 16},
			function(_, _, faltam)
				if faltam == 0 then
					log(("terreno gerado em %.1f s"):format(os.clock() - t0))
					core.after(0.5, construir)
				end
			end)
	end)
end)

----------------------------------------------------------------------
-- Entrada no mundo: todo mundo chega no mirante
----------------------------------------------------------------------
local function ao_mirante(player)
	local y = V.MIRANTE.y or tonumber(armazem:get_string("mirante_y"))
	if y then
		player:set_pos({x = V.MIRANTE.x, y = y + 0.5, z = V.MIRANTE.z})
		player:set_look_horizontal(math.pi / 2) -- olhando para oeste, para o vale
		player:set_look_vertical(0.2)
	end
end
V.ao_mirante = ao_mirante

core.register_on_newplayer(function(player)
	core.after(0.5, ao_mirante, player)
end)
core.register_on_respawnplayer(function(player)
	ao_mirante(player)
	return true
end)

-- Jogando sozinho no próprio PC, o professor pode voar, correr, atravessar blocos e
-- se teletransportar (o Luanti não dá isso a quem joga sozinho). Num servidor, não vale.
local PRIVS_PROFESSOR = {"fly", "fast", "noclip", "teleport"}

core.register_on_joinplayer(function(player)
	if core.is_singleplayer() then
		local nome = player:get_player_name()
		local privs = core.get_player_privs(nome)
		local faltava = false
		for _, p in ipairs(PRIVS_PROFESSOR) do
			if not privs[p] then privs[p] = true; faltava = true end
		end
		if faltava then core.set_player_privs(nome, privs) end
	end
	core.after(2, function()
		if player:is_player() then
			player:set_clouds({height = 160, density = 0.35, thickness = 10, speed = {x = -1.5, z = 0.5}})
		end
	end)
end)

core.register_chatcommand("mirante", {
	description = "Volta ao mirante do vale",
	func = function(name)
		local player = core.get_player_by_name(name)
		if player then ao_mirante(player) end
		return true, "No mirante."
	end,
})


