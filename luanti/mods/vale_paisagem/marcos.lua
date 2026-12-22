-- Marcos do trecho 1 (bandeiras): uma base baixa de pedra, com o nome em placas, em
-- cada lugar que o aluno classifica. O aluno anda até o marco e finca ali a bandeira,
-- sem mirar de longe (pedido do professor, 18/12/2026). Até 19/12/2026 eram 11 torres
-- de 14 m; o professor aprovou passar a 8 marcos baixos, para o aluno julgar o lugar e
-- não a torre. Só existem no vale da aula (cópia 0).

local V = vale_paisagem
local armazem = core.get_mod_storage()
local floor, ceil, abs, max, min = math.floor, math.ceil, math.abs, math.max, math.min

local function log(msg)
	core.log("action", "[vale_paisagem] " .. msg)
end

-- primeira coluna fora do leito, do lado leste (1) ou oeste (-1)
local function borda(z, lado)
	local c, r = V.centro(z), V.meia_largura(z)
	if lado == 1 then return ceil(c + r) end
	return floor(c - r)
end

-- primeira coluna da encosta com pelo menos s_alvo metros de rampa
local function na_encosta(z, lado, s_alvo)
	local x0 = floor(V.centro(z))
	for i = 1, 250 do
		local x = x0 + i * lado
		local _, zona, _, s = V.perfil(x, z)
		if zona == "encosta" and s >= s_alvo then return x end
	end
	return x0 + 100 * lado
end

-- chave: elemento de atividades.lua (A.ELEMENTOS); placa: nome no marco
function V.definir_marcos()
	local xp = ceil(V.centro(16) + V.meia_largura(16)) + 4
	V.MARCOS = {
		{chave = "rio", placa = "RIO", x = borda(35, 1) + 2, z = 35},
		{chave = "lavoura_margem", placa = "LAVOURA", x = borda(55, 1) + 6, z = 55},
		{chave = "mata_ciliar", placa = "MATA CILIAR", x = borda(-8, 1) + V.APP + 4, z = -8},
		{chave = "mata", placa = "MATA", x = na_encosta(-30, 1, 1), z = -30},
		-- trecho da encosta leste quase sem árvores, ao sul do pasto: o relevo aparece
		{chave = "encosta", placa = "ENCOSTA", x = na_encosta(-14, 1, 6), z = -14},
		{chave = "ponte", placa = "PONTE", x = xp + 2, z = 10},
		{chave = "clareira", placa = "CLAREIRA", x = na_encosta(-12, -1, 1), z = -12},
		{chave = "pinheiral", placa = "PINHEIRAL", x = na_encosta(80, -1, 5), z = 80},
	}
	for i, m in ipairs(V.MARCOS) do m.i = i end
	-- os 11 da versão 1, na ordem em que a altura deles foi guardada
	V.MARCOS_V1 = {
		V.MARCOS[1], V.MARCOS[2], V.MARCOS[3], V.MARCOS[4], V.MARCOS[5],
		{placa = "PASTO", x = 74, z = 28, sai = true},
		V.MARCOS[6],
		{placa = "VILA", x = -37, z = 12, sai = true},
		{placa = "CRIAÇÃO", x = -50, z = -33, sai = true},
		V.MARCOS[7], V.MARCOS[8],
	}
	return V.MARCOS
end
V.definir_marcos()

----------------------------------------------------------------------
-- Diagnóstico: o que há em cada lugar e se dá para chegar a pé do mirante
----------------------------------------------------------------------
local function solto(n)
	if n == "air" then return true end
	local d = core.registered_nodes[n]
	return d and not d.walkable
end

local function chao(x, z, y0)
	for y = y0 or 90, V.FUNDO, -1 do
		local n = core.get_node({x = x, y = y, z = z}).name
		if n ~= "air" and n ~= "ignore" and core.get_item_group(n, "leaves") == 0
				and core.get_item_group(n, "tree") == 0 and not solto(n) then
			return y, n
		end
	end
end
V.chao_marco = chao

local function descrever(x, z)
	local H, zona, _, s = V.perfil(x, z)
	local arv, outros = 0, {}
	local altos, baixos = -999, 999
	for dx = -2, 2 do
		for dz = -2, 2 do
			local y = chao(x + dx, z + dz, H + 25) or H
			altos, baixos = max(altos, y), min(baixos, y)
			for dy = 1, 10 do
				local n = core.get_node({x = x + dx, y = y + dy, z = z + dz}).name
				if core.get_item_group(n, "leaves") > 0 or core.get_item_group(n, "tree") > 0 then
					arv = arv + 1
				elseif not solto(n) then
					outros[n] = (outros[n] or 0) + 1
				end
			end
		end
	end
	local lista = {}
	for n, k in pairs(outros) do table.insert(lista, n:gsub("^[^:]+:", "") .. "=" .. k) end
	local copa = 0
	for dx = -6, 6 do
		for dz = -6, 6 do
			for dy = 2, 14 do
				local n = core.get_node({x = x + dx, y = H + dy, z = z + dz}).name
				if core.get_item_group(n, "leaves") > 0 then copa = copa + 1 break end
			end
		end
	end
	return ("%d,%d %s s=%d chão %d a %d, árvore=%d, copa13x13=%d/169, outros: %s"):format(
		x, z, zona, floor(s), baixos, altos, arv, copa, table.concat(lista, " "))
end

-- Busca em largura pelos lugares onde um aluno fica de pé, a partir do mirante.
-- Sobe 1 bloco por passo, desce quanto for (o mundo não tem dano), nada na água.
-- Cerca não se pula (1,5 m de altura).
local function caminhos()
	local M = V.MIRANTE
	local p1 = {x = -150, y = 0, z = -80}
	local p2 = {x = 130, y = 80, z = 110}
	local vm = core.get_voxel_manip()
	local e1, e2 = vm:read_from_map(p1, p2)
	local area = VoxelArea(e1, e2)
	local data = vm:get_data()
	local anda, liquido, cerca = {}, {}, {}
	local function tipo(c)
		if anda[c] == nil then
			local n = core.get_name_from_content_id(c)
			local d = core.registered_nodes[n]
			anda[c] = (d and d.walkable) and true or (n == "ignore")
			liquido[c] = d and d.liquidtype and d.liquidtype ~= "none" or false
			cerca[c] = n:find("fence") ~= nil or n:find("wall") ~= nil or n:find("pane") ~= nil
		end
	end
	local function solido(x, y, z)
		if not area:contains(x, y, z) then return true end
		local c = data[area:index(x, y, z)]
		tipo(c)
		return anda[c], liquido[c], cerca[c]
	end
	local function de_pe(x, y, z)
		local s_pe, l_pe = solido(x, y, z)
		if s_pe then return false end
		if solido(x, y + 1, z) then return false end
		if l_pe then return true end
		local s_b, _, c_b = solido(x, y - 1, z)
		return s_b and not c_b
	end
	local dist, fila, ini = {}, {}, 1
	local function chave(x, y, z) return area:index(x, y, z) end
	local x0, y0, z0 = M.x, M.y, M.z
	if not de_pe(x0, y0, z0) then return nil, "mirante: posição inicial não é de pé" end
	dist[chave(x0, y0, z0)] = 0
	fila[1] = {x0, y0, z0}
	local viz = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}}
	while fila[ini] do
		local x, y, z = fila[ini][1], fila[ini][2], fila[ini][3]
		ini = ini + 1
		local d = dist[chave(x, y, z)]
		local na_agua = select(2, solido(x, y, z))
		for _, v in ipairs(viz) do
			local nx, nz = x + v[1], z + v[2]
			if nx >= p1.x and nx <= p2.x and nz >= p1.z and nz <= p2.z then
				local alvo
				if not solido(x, y + 2, z) and de_pe(nx, y + 1, nz) then
					alvo = y + 1
				elseif de_pe(nx, y, nz) then
					alvo = y
				elseif not solido(nx, y, nz) and not solido(nx, y + 1, nz) then
					for ny = y - 1, y - 40, -1 do
						if solido(nx, ny, nz) then break end
						if de_pe(nx, ny, nz) then alvo = ny break end
					end
				end
				if na_agua and not alvo and not solido(x, y + 2, z) and de_pe(nx, y + 1, nz) then alvo = y + 1 end
				if alvo then
					local k = chave(nx, alvo, nz)
					if not dist[k] then
						dist[k] = d + 1
						fila[#fila + 1] = {nx, alvo, nz}
					end
				end
			end
		end
	end
	return function(x, z, raio)
		local melhor
		for dx = -raio, raio do
			for dz = -raio, raio do
				for y = 0, 79 do
					local k = area:contains(x + dx, y, z + dz) and chave(x + dx, y, z + dz)
					local dd = k and dist[k]
					if dd and (not melhor or dd < melhor) then melhor = dd end
				end
			end
		end
		return melhor
	end, #fila
end
V.caminhos_marcos = caminhos

core.register_chatcommand("teste_marcos", {
	description = "Teste: o que há em cada marco e se dá para chegar a pé do mirante",
	privs = {professor = true},
	func = function()
		local linhas = {}
		local medir, n = caminhos()
		if not medir then return false, n end
		table.insert(linhas, ("lugares de pé alcançados do mirante: %d"):format(n))
		for _, m in ipairs(V.MARCOS) do
			local d = medir(m.x, m.z, 4)
			table.insert(linhas, ("%s (y=%s): %s; a pé: %s"):format(m.placa, tostring(m.y), descrever(m.x, m.z),
				d and (d .. " passos") or "NÃO ALCANÇA"))
		end
		return true, table.concat(linhas, "\n")
	end,
})

----------------------------------------------------------------------
-- Construção: base de pedra, torre de tronco e tábua, mastro com lanterna
----------------------------------------------------------------------
-- A torre tem 14 m: passa da copa da mata e se vê do mirante. A placa com o nome
-- fica nos quatro lados da base. Em volta, num raio de 5 m, a mata e a plantação
-- saem, para sobrar chão para as bandeiras da turma.
local PEDRA = "mcl_core:stonebrick"

local function por(x, y, z, nome, p2)
	core.set_node({x = x, y = y, z = z}, {name = nome, param2 = p2 or 0})
end

local function vegetal(n)
	return core.get_item_group(n, "leaves") > 0 or core.get_item_group(n, "tree") > 0
		or core.get_item_group(n, "plant") > 0 or core.get_item_group(n, "flower") > 0
		or n:find("vine") ~= nil or n:find("^mcl_flowers:") ~= nil or n:find("^mcl_farming:") ~= nil
end

local function placa(x, y, z, lx, lz, texto)
	local yaw = core.dir_to_yaw({x = -lx, y = 0, z = -lz})
	local p2 = floor((math.deg(yaw) % 360 - 1) / 1.5 + 0.5) % 240
	local pos = {x = x, y = y, z = z}
	core.set_node(pos, {name = "mcl_signs:standing_sign_oak", param2 = p2})
	local meta = core.get_meta(pos)
	meta:set_string("utext", core.serialize(mcl_signs.string_to_ustring(texto)))
	meta:set_string("infotext", texto)
	mcl_signs.update_sign(pos)
end

local function construir_marco(m)
	local x, z = m.x, m.z
	local H = V.perfil(x, z)
	for dx = -5, 5 do
		for dz = -5, 5 do
			local g = chao(x + dx, z + dz, H + 30) or H
			for y = g + 1, g + 28 do
				local n = core.get_node({x = x + dx, y = y, z = z + dz}).name
				if vegetal(n) then por(x + dx, y, z + dz, "air") end
			end
			-- terra arada sem plantação vira grama
			local n = core.get_node({x = x + dx, y = g, z = z + dz}).name
			if n:find("^mcl_farming:soil") then por(x + dx, g, z + dz, "mcl_core:dirt_with_grass") end
		end
	end
	local gy = -100
	for dx = -2, 2 do
		for dz = -2, 2 do gy = max(gy, chao(x + dx, z + dz, H + 30) or H) end
	end
	-- base de 5 × 5 m, com alicerce até o chão
	for dx = -2, 2 do
		for dz = -2, 2 do
			local g = chao(x + dx, z + dz, gy + 1) or gy
			for y = g + 1, gy + 1 do por(x + dx, y, z + dz, PEDRA) end
			for y = gy + 2, gy + 4 do por(x + dx, y, z + dz, "air") end
		end
	end
	for _, l in ipairs({{1, 0}, {-1, 0}, {0, 1}, {0, -1}}) do
		placa(x + 2 * l[1], gy + 2, z + 2 * l[2], l[1], l[2], m.placa)
	end
	m.y = gy + 1
end
V.construir_marco = construir_marco
function V.placa_em(pos, lx, lz, texto) placa(pos.x, pos.y, pos.z, lx, lz, texto) end

-- placas antigas que dão nome a um lugar que agora tem marco (deixá-las criaria
-- dois nomes para o mesmo lugar, como ENCOSTA ao lado da CLAREIRA)
local function tirar_placas_antigas()
	local nomes = {}
	for _, s in ipairs(V.PLACAS_NOS_MARCOS) do nomes[s] = true end
	for item in (armazem:get_string("placas") or ""):gmatch("[^;]+") do
		local nome, x, y, z = item:match("^(%S+) ([%-%d]+),([%-%d]+),([%-%d]+)$")
		if nome and nomes[nome] then
			local pos = {x = tonumber(x), y = tonumber(y), z = tonumber(z)}
			if core.get_node(pos).name:find("^mcl_signs:") then
				core.remove_node(pos)
				log("placa antiga tirada: " .. nome)
			end
		end
	end
end

V.versao_marcos = 2

local function guardar()
	local ys = {}
	for _, m in ipairs(V.MARCOS) do table.insert(ys, m.y) end
	armazem:set_string("marcos_y", table.concat(ys, ","))
	armazem:set_int("marcos", V.versao_marcos)
end

-- Versão 1 -> 2: tira as torres (fica a base com as placas) e desfaz os três marcos que
-- saíram (PASTO, VILA, CRIAÇÃO): a base vira grama e sobra uma placa com o nome do lugar
local function migrar_v1(ys)
	for i, m in ipairs(V.MARCOS_V1) do
		local gy = ys[i] and (ys[i] - 1)
		if gy then
			for dx = -2, 2 do
				for dz = -2, 2 do
					for y = gy + 2, gy + 15 do por(m.x + dx, y, m.z + dz, "air") end
				end
			end
			if m.sai then
				for dx = -2, 2 do
					for dz = -2, 2 do por(m.x + dx, gy + 1, m.z + dz, "mcl_core:dirt_with_grass") end
				end
				placa(m.x, gy + 2, m.z, 0, -1, m.placa)
			else
				m.y = gy + 1
				for _, l in ipairs({{1, 0}, {-1, 0}, {0, 1}, {0, -1}}) do
					placa(m.x + 2 * l[1], gy + 2, m.z + 2 * l[2], l[1], l[2], m.placa)
				end
			end
		end
	end
end

local function construir_marcos(ys_v1)
	local faltam
	local t0 = os.clock()
	local lista = ys_v1 and V.MARCOS_V1 or V.MARCOS
	faltam = #lista
	for _, m in ipairs(lista) do
		core.emerge_area({x = m.x - 8, y = V.FUNDO, z = m.z - 8}, {x = m.x + 8, y = 120, z = m.z + 8},
			function(_, _, resto)
				if resto > 0 then return end
				faltam = faltam - 1
				if faltam > 0 then return end
				if ys_v1 then
					migrar_v1(ys_v1)
				else
					for _, mm in ipairs(V.MARCOS) do construir_marco(mm) end
					tirar_placas_antigas()
				end
				guardar()
				V.marcos_prontos = true
				local onde = {}
				for _, mm in ipairs(V.MARCOS) do
					table.insert(onde, ("%s %d,%s,%d"):format(mm.chave, mm.x, tostring(mm.y), mm.z))
				end
				log(("%d marcos prontos em %.1f s%s: %s"):format(#V.MARCOS, os.clock() - t0,
					ys_v1 and " (torres da versão 1 trocadas por bases baixas)" or "", table.concat(onde, "; ")))
			end)
	end
end

-- Espera o vale da aula ficar pronto; num mundo que já tem os marcos, só lê a altura
local esperando = 0
core.register_globalstep(function(dtime)
	if V.marcos_prontos or V.marcos_construindo then return end
	esperando = esperando + dtime
	if esperando < 1 or not V.pronto then return end
	esperando = 0
	if armazem:get_int("marcos") == V.versao_marcos then
		local i = 0
		for y in armazem:get_string("marcos_y"):gmatch("[^,]+") do
			i = i + 1
			if V.MARCOS[i] then V.MARCOS[i].y = tonumber(y) end
		end
		V.marcos_prontos = true
		return
	end
	V.marcos_construindo = true
	local ys_v1
	if armazem:get_int("marcos") == 1 then
		ys_v1 = {}
		for y in armazem:get_string("marcos_y"):gmatch("[^,]+") do table.insert(ys_v1, tonumber(y)) end
	end
	construir_marcos(ys_v1)
end)

-- O marco mais perto do jogador, se ele estiver a até 7 m (na horizontal) dele
V.RAIO_MARCO = 7
function V.marco_perto(pos)
	local melhor, dm
	for _, m in ipairs(V.MARCOS) do
		local dx, dz = pos.x - m.x, pos.z - m.z
		local d = math.sqrt(dx * dx + dz * dz)
		if d <= V.RAIO_MARCO and (not m.y or abs(pos.y - m.y) <= 12) and (not dm or d < dm) then
			melhor, dm = m, d
		end
	end
	return melhor
end

-- Lugares de bandeira em volta do marco: dois anéis, a 4 e a 5 m do centro
function V.lugares_bandeira(m)
	local L = {}
	for _, r in ipairs({4, 5}) do
		for dx = -r, r do
			for dz = -r, r do
				if math.max(abs(dx), abs(dz)) == r then table.insert(L, {x = m.x + dx, z = m.z + dz}) end
			end
		end
	end
	return L
end
