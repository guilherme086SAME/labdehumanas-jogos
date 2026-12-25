-- A água do Nilo. Ela sobe e desce 1 m por vez e só passa por onde o caminho está aberto:
-- entra no campo pelo canal ou por uma falha do dique e, na vazante, só fica presa onde
-- não sobrou abertura. Diques e canais funcionam por causa dessa conta, sem truque.

local N = vale_nilo
local floor, abs = math.floor, math.abs
local A = N.AREA
local L1, L2 = A.x2 - A.x1 + 1, A.z2 - A.z1 + 1
local total = L1 * L2

local H, campo = {}, {}        -- altura atual do chão; tanque (k) da margem oeste, 99 = leste
local agua = {}                -- agua[y][i] = true
N.nivel = N.RIO
N.retido = false               -- o campo do aluno segurou a água na vazante?

local function idx(x, z) return (z - A.z1) * L1 + (x - A.x1) + 1 end
local function xz(i) i = i - 1 return A.x1 + i % L1, A.z1 + floor(i / L1) end

local function zerar()
	for z = A.z1, A.z2 do
		for x = A.x1, A.x2 do
			local i = idx(x, z)
			local h, zona = N.altura_inicial(x, z)
			H[i] = h
			campo[i] = (zona == "campo" and N.tanque(z)) or (zona == "campo_l" and 99) or false
		end
	end
	for y = N.RIO + 1, N.CHEIA_BOA do agua[y] = {} end
	N.nivel, N.retido = N.RIO, false
end
zerar()
N.agua_zerar = zerar

-- muda a altura de uma coluna (barro no dique, canal aberto, comporta)
function N.altura_por(x, z, h, nome)
	local i = idx(x, z)
	local antes = H[i]
	H[i] = h
	local lista = {}
	for y = math.min(antes, h) + 1, math.max(antes, h) do
		core.set_node({x = x, y = y, z = z}, {name = y <= h and (nome or "vale_nilo:barro_dique")
			or (y <= N.nivel and "vale_nilo:agua" or "air")})
		if agua[y] then agua[y][i] = (y > h and y <= N.nivel) or nil end
	end
	return lista
end
function N.altura(x, z)
	if x < A.x1 or x > A.x2 or z < A.z1 or z > A.z2 then return (N.perfil(x, z)) end
	return H[idx(x, z)]
end

-- colunas ligadas ao rio na altura y, seguindo só por onde o chão é mais baixo que y
local function ligadas(y)
	local visto, fila, n = {}, {}, 0
	local function entra(i)
		if not visto[i] and H[i] < y then visto[i] = true n = n + 1 fila[n] = i end
	end
	for z = A.z1, A.z2, 8 do entra(idx(95, z)) end
	local p = 1
	while p <= n do
		local i = fila[p]
		p = p + 1
		local x = (i - 1) % L1
		if x > 0 then entra(i - 1) end
		if x < L1 - 1 then entra(i + 1) end
		if i > L1 then entra(i - L1) end
		if i <= total - L1 then entra(i + L1) end
	end
	return fila, n
end

----------------------------------------------------------------------
-- Barcos: refeitos na altura nova da água
----------------------------------------------------------------------
local BARCOS = {{x = 84, z = 34, carga = true}, {x = 104, z = -52, vela = true, carga = true}, {x = 72, z = -96}, {x = 112, z = 96, vela = true}}
local barco_blocos = {}
local function barco(b, y)
	local L = {}
	local function p(x, dy, z, nome, p2) table.insert(L, {{x = b.x + x, y = y + dy, z = b.z + z}, nome, p2 or 0}) end
	for z = -7, 7 do
		local a = abs(z)
		local larg = a == 7 and 0 or a >= 5 and 1 or 2
		local sobe = a == 7 and 2 or a == 6 and 1 or 0
		for x = -larg, larg do
			if abs(x) == larg or sobe > 0 then p(x, sobe + 1, z, "mcl_trees:wood_oak") end
			p(x, sobe, z, "mcl_trees:wood_spruce")
		end
	end
	if b.carga then
		for z = -3, 2 do for x = -1, 1 do if (x + z) % 3 ~= 0 then p(x, 1, z, "vale_nilo:calcario") end end end
	end
	if b.vela then
		for h = 1, 11 do p(0, h, 3, "vale_nilo:tronco") end
		for h = 4, 10 do for x = -4, 4 do p(x, h, 4, "mcl_wool:white") end end
	end
	return L
end
local function barcos_tirar()
	for _, b in ipairs(barco_blocos) do
		core.set_node(b[1], {name = b[1].y <= N.nivel and "vale_nilo:agua" or "air"})
	end
	barco_blocos = {}
end
local function barcos_por()
	for _, b in ipairs(BARCOS) do
		for _, n in ipairs(barco(b, N.nivel)) do
			core.set_node(n[1], {name = n[2], param2 = n[3]})
			table.insert(barco_blocos, n)
		end
	end
end
N.barcos_por, N.barcos_tirar = barcos_por, barcos_tirar
function N.barcos_esquecer() barco_blocos = {} end

----------------------------------------------------------------------
-- Escrita no mapa, em faixas, para o jogo não engasgar
----------------------------------------------------------------------
-- muda = {[i] = {y1 = nome, ...}}; chao = {[i] = nome}
local function escrever(faixas, ao_fim)
	local z = A.z1
	local cid = core.get_content_id
	local ar, ag = core.CONTENT_AIR, cid("vale_nilo:agua")
	local planta = {}
	local function troca(id)
		if planta[id] == nil then
			local d = core.registered_nodes[core.get_name_from_content_id(id)]
			planta[id] = (id == ar or id == ag or (d and d.drawtype == "plantlike" and not d.walkable and core.get_item_group(d.name, "fica_na_agua") == 0)) or false
		end
		return planta[id]
	end
	local function passo()
		local z2 = math.min(z + 63, A.z2)
		N.editar({x = A.x1, y = 7, z = z}, {x = A.x2, y = 13, z = z2}, function(d, d2, area)
			for zz = z, z2 do
				for x = A.x1, A.x2 do
					local m = faixas[idx(x, zz)]
					if m then
						for _, t in ipairs(m) do
							local vi = area:index(x, t[1], zz)
							if t[3] or troca(d[vi]) then d[vi], d2[vi] = cid(t[2]), t[4] or 0 end
						end
					end
				end
			end
		end)
		z = z2 + 1
		if z > A.z2 then if ao_fim then ao_fim() end else core.after(0, passo) end
	end
	passo()
end
N.escrever_colunas = escrever

-- leva a água de um nível ao vizinho; ao_fim é chamado quando o mapa está pronto
local function um_nivel(y_novo, ao_fim)
	local m = {}
	barcos_tirar()
	N.lotus_tirar()
	if y_novo > N.nivel then
		local fila, n = ligadas(y_novo)
		for k = 1, n do
			local i = fila[k]
			if not agua[y_novo][i] then
				agua[y_novo][i] = true
				m[i] = {{y_novo, "vale_nilo:agua"}}
			end
		end
	else
		local y = N.nivel
		local fila, n = ligadas(y)
		for k = 1, n do
			local i = fila[k]
			if agua[y][i] then
				agua[y][i] = nil
				m[i] = {{y, "air"}}
				if y == H[i] + 1 and not campo[i] then     -- o capim da margem volta a aparecer
					local x, z = xz(i)
					local h, zona = N.altura_inicial(x, z)
					local p, g = N.planta_natural(x, z, h, zona)
					if p and h == H[i] then m[i] = {{y, p, false, g}} end
				end
				if campo[i] and y == H[i] + 1 then
					-- o campo do aluno só guarda umidade se a água ficou parada nele
					local lodo = campo[i] ~= 0 or N.retido
					table.insert(m[i], {H[i], lodo and "vale_nilo:lodo" or "vale_nilo:terra_seca", true})
				end
			end
		end
	end
	N.nivel = y_novo
	escrever(m, function() barcos_por() N.lotus_por() if ao_fim then ao_fim() end end)
end

-- anda até o nível pedido, 1 m a cada `pausa` segundos
function N.agua_ate(y, pausa, ao_fim, a_cada)
	N.agua_mexendo = true
	local function passo()
		if N.nivel == y then
			N.agua_mexendo = false
			if ao_fim then ao_fim() end
			return
		end
		um_nivel(N.nivel + (y > N.nivel and 1 or -1), function()
			if a_cada then a_cada(N.nivel) end
			core.after(pausa, passo)
		end)
	end
	passo()
end

-- quantas colunas do campo do aluno estão com água agora (0 a 1)
function N.campo_molhado()
	local C, n, t = N.CAMPO, 0, 0
	for z = C.z1, C.z2 do
		for x = C.x1, C.x2 do
			local i = idx(x, z)
			t = t + 1
			if H[i] < N.CHEIA_BOA and agua[H[i] + 1] and agua[H[i] + 1][i] then n = n + 1 end
		end
	end
	return n / t
end

-- Escoa a água presa nos tanques: os canais estão abertos de novo e o rio está baixo
function N.escoar(ao_fim)
	local m = {}
	for y = N.RIO + 1, N.CHEIA_BOA do
		local fila, n = ligadas(y)
		for k = 1, n do
			local i = fila[k]
			if agua[y][i] then
				agua[y][i] = nil
				m[i] = m[i] or {}
				table.insert(m[i], {y, "air"})
				if campo[i] and y == H[i] + 1 then table.insert(m[i], {H[i], "vale_nilo:lodo", true}) end
			end
		end
	end
	escrever(m, ao_fim)
end

-- Troca as plantas dos campos. dentro(x, z, k) diz que planta fica em cada coluna (nil = não muda)
function N.plantar(dentro, ao_fim)
	local m = {}
	for i = 1, total do
		if campo[i] then
			local x, z = xz(i)
			local p, solo = dentro(x, z, campo[i], H[i])
			if p then
				m[i] = {{H[i] + 1, p, false, p:find("trigo") and 3 or 0}}
				if solo then table.insert(m[i], {H[i], solo, true}) end
			end
		end
	end
	escrever(m, ao_fim)
end

-- Comportas dos canais: k = nil fecha/abre as dos vizinhos; k = 0, a do aluno
function N.comporta(fechar, k_aluno)
	for k = -4, 4 do
		if (k_aluno and k == 0) or (not k_aluno and k ~= 0) then
			for z = N.CANAL_Z[1] + 48 * k, N.CANAL_Z[2] + 48 * k do
				for x = 38, 39 do
					if z >= A.z1 and z <= A.z2 then N.altura_por(x, z, fechar and 12 or 8) end
				end
			end
		end
	end
end
