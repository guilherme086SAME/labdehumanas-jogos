-- Montagem do vale, feita uma vez quando o mundo é aberto pela primeira vez:
-- vila, lavoura, estrada, ponte, pasto, mirante, mata, vegetação rasteira e placas.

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
V.versao = 2

-- Lugares acrescentados para as atividades (fatia 1, aprovados em 18/12/2026):
-- pinheiral plantado em fileiras e clareira na encosta oeste, de frente para o
-- mirante, e um trecho da margem leste sem mata ciliar, com lavoura até a beira,
-- diante da margem oeste com mata.
V.PINHEIRAL = {x1 = -125, x2 = -45, z1 = 84, z2 = 124, s1 = 3, s2 = 40}
V.CLAREIRA = {x1 = -135, x2 = -75, z1 = -26, z2 = 6, s1 = 1, s2 = 30}
V.MARGEM_NUA = {z1 = 33, z2 = 62, x2 = 19}

-- Devolve "pinheiral", "clareira", "margem_nua" ou nil
function V.zona_extra(x, z)
	local _, zona, _, s, _, d = V.perfil(x, z)
	local P, C, M = V.PINHEIRAL, V.CLAREIRA, V.MARGEM_NUA
	if zona == "encosta" and d < 0 then
		if x >= P.x1 and x <= P.x2 and z >= P.z1 and z <= P.z2 and s >= P.s1 and s <= P.s2 then
			return "pinheiral"
		end
		if x >= C.x1 and x <= C.x2 and z >= C.z1 and z <= C.z2 and s >= C.s1 and s <= C.s2 then
			return "clareira"
		end
	end
	if d > 0 and zona ~= "encosta" and zona ~= "rio" and z >= M.z1 and z <= M.z2 and x <= M.x2 then
		return "margem_nua"
	end
end

local function log(msg)
	core.log("action", "[vale_paisagem] " .. msg)
end

local function no(x, y, z)
	return core.get_node({x = x, y = y, z = z}).name
end
local function por(x, y, z, nome, p2)
	core.set_node({x = x, y = y, z = z}, {name = nome, param2 = p2 or 0})
end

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
	local base = {x = cx, y = ylin + yadj, z = cz}
	core.place_schematic(base, caminho, tostring(rot), SUBST, true, "place_center_x, place_center_z")
	local x1 = cx - floor((sxr - 1) / 2)
	local z1 = cz - floor((szr - 1) / 2)
	local p1 = {x = x1 - 1, y = base.y - 2, z = z1 - 1}
	local p2 = {x = x1 + sxr, y = base.y + s.size.y, z = z1 + szr}
	-- grama debaixo da casa vira terra; terreno exposto vira caminho na porta
	local pontas = core.find_nodes_in_area(p1, p2, {"mcl_villages:path_endpoint"})
	for _, p in ipairs(pontas) do
		core.set_node(p, {name = "air"})
		-- liga a porta à rua por um caminho no chão
		local passo = (V.RUA_X[1] > p.x) and 1 or -1
		local x = p.x
		while true do
			pintar_caminho(x, p.z)
			if x >= V.RUA_X[1] and x <= V.RUA_X[2] then break end
			x = x + passo
			if abs(x - p.x) > 30 then break end
		end
	end
	local ok = #pontas > 0 and "porta ligada" or "sem ponto de porta"
	log(("prédio %s rot %d em %d,%d (%s)"):format(arq, rot, cx, cz, ok))
	return {x1 = x1, z1 = z1, x2 = x1 + sxr - 1, z2 = z1 + szr - 1}
end

local function construir_vila()
	local vl = V.VILA
	reservar(vl.x1 - 1, vl.z1 - 1, vl.x2 + 1, vl.z2 + 1)
	-- rua principal (norte-sul), que segue para o sul até a criação de animais
	reservar(V.RUA_X[1] - 1, -50, V.RUA_X[2] + 1, vl.z1)
	for z = -48, vl.z2 - 1 do
		for x = V.RUA_X[1], V.RUA_X[2] do
			pintar_caminho(x, z)
		end
	end
	local y = vl.y
	-- As casas seguem um só modelo (house_2_bed: casa de madeira com telhado em
	-- degraus), pedido do professor; frente de 11 m voltada para a rua. Biblioteca,
	-- capela e horta ficam com o desenho próprio, no fim da rua.
	local CASA = "house_2_bed.mts"
	-- lado oeste: frente para leste (+X)
	colocar_predio(CASA, -59, 12, y, 1, 1, 0)
	colocar_predio(CASA, -59, 27, y, 1, 1, 0)
	colocar_predio(CASA, -59, 42, y, 1, 1, 0)
	colocar_predio("library.mts", -60, 59, y, 1, 1, 0)
	-- lado leste: horta junto da estrada, casas e capela frente para oeste (-X)
	colocar_predio("farm_small_2.mts", -43, 9, y, 1, -1, 0)
	colocar_predio(CASA, -43, 27, y, 1, -1, 0)
	colocar_predio(CASA, -43, 42, y, 1, -1, 0)
	colocar_predio("chapel.mts", -43, 58, y, 1, -1, 0)
	-- postes de luz na rua
	for z = vl.z1 + 4, vl.z2 - 4, 9 do
		local x = (z % 2 == 0) and V.RUA_X[1] - 1 or V.RUA_X[2] + 1
		if no(x, y + 1, z) == "air" and no(x, y, z) ~= "air" then
			core.place_schematic({x = x, y = y + 1, z = z}, SCH_VILA .. "lamp_1.mts", "0", nil, false)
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

local function construir_lavoura()
	local lavrado = {}
	local n, talhoes = 0, 0
	for _, L in ipairs(LAVOURAS) do
		for _, zz in ipairs(L.zs) do
			for _, xx in ipairs(L.xs) do
				n = n + 1
				-- só planta o talhão se ao menos metade dele cabe fora da faixa da margem
				local cabem, total = 0, 0
				for z = zz[1], zz[2] do
					for x = xx[1], xx[2] do
						total = total + 1
						if pode_plantar(x, z) then cabem = cabem + 1 end
					end
				end
				if cabem * 2 >= total then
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
local function construir_estrada()
	local z1, z2 = V.ESTRADA_Z[1], V.ESTRADA_Z[2]
	reservar(V.RUA_X[1], z1 - 1, V.MIRANTE.x, z2 + 1)
	for x = V.RUA_X[1], V.MIRANTE.x - 3 do
		for z = z1, z2 do
			local _, zona = V.perfil(x, z)
			if zona ~= "rio" then
				pintar_caminho(x, z)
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
	V.PONTE = {xa = xa, xb = xb, y = yd}
	log(("ponte de x=%d a x=%d, y=%d"):format(xa, xb, yd))
end

----------------------------------------------------------------------
-- Pasto e mirante na encosta leste
----------------------------------------------------------------------
local function construir_pasto_mirante()
	local P = V.PASTO
	reservar(P.x1, P.z1, P.x2, P.z2)
	local function cerca(x, z)
		if z >= V.ESTRADA_Z[1] - 1 and z <= V.ESTRADA_Z[2] + 1 then return end
		local y, n = topo(x, z, 90)
		if y and (n == "mcl_core:dirt_with_grass" or n == "mcl_core:coarse_dirt" or n == "mcl_core:stone"
				or n == "mcl_core:andesite" or n == "mcl_core:dirt") then
			por(x, y + 1, z, "mcl_fences:oak_fence")
		end
	end
	for x = P.x1, P.x2 do cerca(x, P.z1); cerca(x, P.z2) end
	for z = P.z1, P.z2 do cerca(P.x1, z); cerca(P.x2, z) end

	-- mirante: deque de madeira sobre pilares
	local M = V.MIRANTE
	local alto = -100
	for x = M.x - 3, M.x + 3 do
		for z = M.z - 3, M.z + 3 do
			alto = max(alto, (topo(x, z, 100)))
		end
	end
	local yd = alto + 2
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
	V.MIRANTE.y = yd + 1
	armazem:set_string("mirante_y", tostring(yd + 1))
	log(("mirante em %d,%d,%d"):format(M.x, yd + 1, M.z))
end

----------------------------------------------------------------------
-- Placas com perguntas
----------------------------------------------------------------------
-- (texto da placa, texto ao apontar, x, z, direção onde fica o leitor)
V.PLACAS = {}
local function placa_def(nome, texto, ajuda, x, z, lx, lz)
	table.insert(V.PLACAS, {nome = nome, texto = texto, ajuda = ajuda, x = x, z = z, lx = lx, lz = lz})
	reservar(x - 2, z - 2, x + 2, z + 2)
end

local function definir_placas()
	local M = V.MIRANTE
	placa_def("mirante", "MIRANTE\nO que é natural e o que é humano?",
		"Daqui se vê o vale inteiro. O que a natureza fez e o que as pessoas fizeram?",
		M.x - 2, M.z - 2, 1, 0)
	local zc = -8
	local xc = floor(V.centro(zc) + V.meia_largura(zc) + V.APP + 1)
	placa_def("mata_ciliar", "MATA CILIAR\nPor que deixar mata na beira do rio?",
		"A lavoura termina aqui, a 30 m da margem. Para que serve a mata entre a plantação e o rio?",
		xc, zc, 1, 0)
	placa_def("lavoura", "LAVOURA\nPor que a lavoura fica no plano?",
		"Compare o plano com a encosta. Onde é mais fácil plantar, molhar a terra e colher?",
		40, 13, 0, 1)
	local xp = math.ceil(V.centro(16) + V.meia_largura(16)) + 4
	placa_def("ponte", "PONTE\nPara onde corre a água? Por quê?",
		"Olhe o rio dos dois lados da ponte. Para que lado ele desce?",
		xp, V.ESTRADA_Z[1] - 2, 0, 1)
	placa_def("criacao", "CRIAÇÃO\nPor que cercar os animais?",
		"Vaca, ovelha, porco e galinha foram domesticados. O que eles comem e bebem aqui? O que as pessoas tiram deles?",
		-54, -35, 1, 0)
	placa_def("vila", "VILA\nPor que perto do rio, mas no alto?",
		"A vila está num terraço, acima da várzea. O que acontece com a várzea numa cheia?",
		-40, 19, 0, -1)
	-- encosta oeste, ao sul da vila
	local ze = -2
	local xe
	for x = -60, -140, -1 do
		local _, zona, _, s = V.perfil(x, ze)
		if zona == "encosta" and s >= 5 then xe = x break end
	end
	placa_def("encosta", "ENCOSTA\nO que segura o solo aqui?",
		"A mata desta encosta foi cortada. Compare com a mata ao lado: o que segura o solo numa chuva forte?",
		xe or -95, ze, 1, 0)
	-- cabeceira, ao sul
	local zn = -96
	local xn = floor(V.centro(zn) + V.meia_largura(zn) + 3)
	placa_def("cabeceira", "RIO ACIMA\nDe onde vem a água deste rio?",
		"Daqui para o sul o vale sobe. Siga a água: ela corre do alto para o ponto mais baixo.",
		xn, zn, 1, 0)
end

local function colocar_placas()
	for _, p in ipairs(V.PLACAS) do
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
		meta:set_string("infotext", p.ajuda)
		mcl_signs.update_sign(pos)
		p.y = y
		log(("placa %s em %d,%d,%d"):format(p.nome, p.x, y, p.z))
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
	core.place_schematic({x = x, y = y + 1, z = z}, arquivo, "random", nil, false, "place_center_x, place_center_z")
	return true
end

-- Pinheiral: pinheiros do mesmo tipo e da mesma altura, em fileiras de 4 em 4 m,
-- em talhões retos separados por aceiros (faixas de terra sem árvore, como nos
-- plantios de verdade). De longe parece mata; a borda reta, os aceiros e as
-- fileiras mostram que foi plantado.
local function plantar_pinheiral()
	local P, conta = V.PINHEIRAL, 0
	-- aceiros: na borda do pinheiral e a cada 16 m, nas duas direções
	for z = P.z1, P.z2 do
		for x = P.x1, P.x2 do
			if V.zona_extra(x, z) == "pinheiral" then
				local borda = false
				for _, o in ipairs({{2, 0}, {-2, 0}, {0, 2}, {0, -2}}) do
					if V.zona_extra(x + o[1], z + o[2]) ~= "pinheiral" then borda = true end
				end
				local aceiro = borda or (x - P.x1) % 12 <= 2 or (z - P.z1) % 16 <= 1
				local H = V.perfil(x, z)
				local y, n = topo(x, z, H + 2)
				if y and SOLO_ARVORE[n] then
					if aceiro then
						por(x, y, z, "mcl_core:coarse_dirt")
					elseif (x - P.x1) % 4 == 3 and (z - P.z1) % 4 == 3 then
						por(x, y, z, "mcl_core:podzol")
						core.place_schematic({x = x, y = y + 1, z = z}, sch("spruce_tall"), "0", nil, false,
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
local function abrir_clareira()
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
				local _, zona, _, s, t = V.perfil(x, z)
				local lista, chance, margem = escolha(zona, s, t)
				if lista and pr:next(1, 100) <= chance and not reservado(x, z, margem)
						and not V.zona_extra(x, z) and not V.zona_extra(x + 2, z) and not V.zona_extra(x - 2, z)
						and not V.zona_extra(x, z + 2) and not V.zona_extra(x, z - 2) then
					if plantar_arvore(x, z, sortear(lista, pr)) then conta = conta + 1 end
				end
			end
		end
	end
	-- árvores grandes
	passada(5, function(zona, s, t)
		if zona == "rio" or zona == "vila" then return end
		if zona == "encosta" then
			return MATA_ENCOSTA, (s > 70) and 55 or 88, 2
		end
		if t < 2 then return end
		if t < V.APP then
			return MATA_CILIAR, 85, 1
		end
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
			local e1, e2 = vm:read_from_map(p1, p2)
			local area = VoxelArea:new({MinEdge = e1, MaxEdge = e2})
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
							local mata = ((zona == "encosta") or (t < V.APP and zona ~= "vila"))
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
	if not core.registered_entities["mobs_mc:cow"] then return end
	local pr = PcgRandom(99)
	local P = V.PASTO
	local function soltar(nome, n)
		for _ = 1, n do
			local x = pr:next(P.x1 + 3, P.x2 - 3)
			local z = pr:next(P.z1 + 3, P.z2 - 3)
			if z < V.ESTRADA_Z[1] - 2 or z > V.ESTRADA_Z[2] + 2 then
				local y = topo(x, z, 100)
				if y then core.add_entity({x = x, y = y + 1, z = z}, nome) end
			end
		end
	end
	soltar("mobs_mc:cow", 5)
	if core.registered_entities["mobs_mc:sheep"] then soltar("mobs_mc:sheep", 4) end
	-- cercados da criação
	for _, c in ipairs(CERCADOS) do
		if core.registered_entities[c.bicho] then
			for _ = 1, c.n do
				local x = pr:next(c.x1 + 2, c.x2 - 2)
				local z = pr:next(c.z1 + 2, c.z2 - 2)
				core.add_entity({x = x, y = V.perfil(x, z) + 1, z = z}, c.bicho)
			end
		end
	end
end

----------------------------------------------------------------------
-- Ordem da montagem
----------------------------------------------------------------------
definir_placas()

local function construir()
	local t0 = os.clock()
	log("montando o vale...")
	construir_vila()
	construir_lavoura()
	construir_criacao()
	construir_estrada()
	construir_pasto_mirante()
	plantar_pinheiral()
	abrir_clareira()
	plantar_mata()
	vegetacao()
	colocar_placas()
	animais()
	armazem:set_int("versao", V.versao)
	local lista = {}
	for _, p in ipairs(V.PLACAS) do
		table.insert(lista, ("%s %d,%d,%d"):format(p.nome, p.x, p.y or 0, p.z))
	end
	armazem:set_string("placas", table.concat(lista, ";"))
	V.pronto = true
	log(("vale pronto em %.1f s"):format(os.clock() - t0))
	if V.despejar_mapa then V.despejar_mapa() end
end

-- reservas fixas usadas antes da montagem (para a mata não entrar)
reservar(V.PASTO.x1, V.PASTO.z1, V.PASTO.x2, V.PASTO.z2)
reservar(V.VILA.x1 - 1, V.VILA.z1 - 1, V.VILA.x2 + 1, V.VILA.z2 + 1)

core.register_on_mods_loaded(function()
	if armazem:get_int("versao") == V.versao then
		V.pronto = true
		V.MIRANTE.y = tonumber(armazem:get_string("mirante_y"))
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


