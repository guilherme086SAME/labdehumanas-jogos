-- Relevo do vale, de leste para oeste: colinas de calcário branco (Tura), margem leste,
-- rio, dique natural da margem oeste, tanques de cultivo, beira do deserto (seca o ano
-- todo) e o planalto de Gizé, com a pirâmide.
--
-- O vale foi encurtado: o rio tem uns 90 m e a planície, uns 90 m em cada lado. A pirâmide
-- está em tamanho real (230 m de lado), mas bem mais perto dos campos do que em Gizé.

local N = vale_nilo
local floor, abs, max, min, sin = math.floor, math.abs, math.max, math.min, math.sin

local function clamp(v, a, b) return v < a and a or v > b and b or v end
local function suave(t) t = clamp(t, 0, 1) return t * t * (3 - 2 * t) end
N.clamp, N.suave = clamp, suave

N.FUNDO = -16
N.RIO = 7            -- y da água na seca
N.CHEIA_BOA = 11     -- y da água numa cheia boa
N.CHEIA_FRACA = 9    -- 2 m mais baixa: um terço do campo fica seco
N.AREA = {x1 = -56, x2 = 184, z1 = -208, z2 = 208}  -- onde a água da cheia é calculada

-- Tanques: fileira de campos cercados por diques, um a cada 48 m
N.TANQUE = 48
N.CAMPO = {x1 = -50, x2 = 37, z1 = -21, z2 = 23}    -- o campo do aluno (tanque 0)
N.DIQUE_X = {38, 46}                                -- o dique natural da beira do rio
N.CANAL_Z = {-6, -4}
N.FALHAS = {-15, 6, 17}                             -- centro (z) de cada falha do dique
N.ALDEIA = {x1 = -68, x2 = -54, y = 14}

-- Pirâmide: 230 m de lado, inclinação de 51,8 graus, 51 m prontos dos 146 m
N.PIR = {cx = -213, cz = 0, meia = 115, y0 = 28, alto = 51, inc = 1.273}
N.CIDADE = {x1 = -128, x2 = -58, z1 = -204, z2 = -156, y = 15}  -- cidade dos trabalhadores

local ruido, rocha
local q = {x = 0, y = 0}
local function R(x, z)
	ruido = ruido or PerlinNoise({offset = 0, scale = 1, spread = {x = 60, y = 60, z = 60}, seed = 2566,
		octaves = 3, persistence = 0.5, lacunarity = 2})
	q.x, q.y = x, z
	return ruido:get_2d(q)
end
local function R2(x, z)
	rocha = rocha or PerlinNoise({offset = 0, scale = 1, spread = {x = 9, y = 9, z = 9}, seed = 77,
		octaves = 2, persistence = 0.6, lacunarity = 2})
	q.x, q.y = x, z
	return rocha:get_2d(q)
end
N.R, N.R2 = R, R2

N.BANCOS = {{67, 22, 6, 13}, {64, -64, 5, 11}, {126, -38, 6, 14}}   -- x, z, meia largura, meio comprimento
function N.margem_o(z) return 53 + 2.5 * sin(z / 45) end
function N.margem_l(z) return 141 + 6 * sin(z / 70) end

-- número do tanque e posição z dentro dele (-24 a 23); o dique ocupa -24 a -22
function N.tanque(z)
	local k = floor((z + 24) / 48)
	return k, z - 48 * k
end

local function piso_campo(x)
	if x >= -20 then return 8 elseif x >= -38 then return 9 end
	return 10
end

local function dist_ret(x, z, x1, x2, z1, z2)
	local dx, dz = max(x1 - x, 0, x - x2), max(z1 - z, 0, z - z2)
	return math.sqrt(dx * dx + dz * dz)
end

-- O mapa inteiro: do norte (Gizé) ao sul (Tebas), na ordem do Nilo, com as distâncias encurtadas
N.MAPA = {x1 = -470, x2 = 350, z1 = -1080, z2 = 240}
-- Terrenos aplainados para os monumentos: x1, x2, z1, z2, altura, zona, largura da transição
N.PLANOS = {
	{-440, -334, -112, 112, 28, "deserto", 10},    -- mastabas de Gizé
	{-446, -214, -446, -214, 32, "deserto", 14},   -- Quéfren
	{-200, -66, -350, -268, 16, "laje", 9},        -- Esfinge e templo do vale
	{-388, -272, -588, -472, 30, "deserto", 14},   -- Miquerinos
	{-142, -58, -466, -376, 14, "jardim", 10},     -- Mênfis
	{-248, -132, -748, -632, 26, "deserto", 14},   -- Lisht
	{218, 234, -724, -636, 31, "laje", 3},         -- tumbas de Beni Hasan
	{196, 262, 112, 178, 14, "jardim", 16},        -- Heliópolis
	{194, 346, -1012, -888, 14, "jardim", 18},     -- Karnak
	{-262, -58, -1062, -800, 14, "jardim", 8},     -- margem oeste de Tebas
}
function N.plano_livre(x, z, folga)
	for _, p in ipairs(N.PLANOS) do
		if dist_ret(x, z, p[1], p[2], p[3], p[4]) < (folga or 5) then return false end
	end
	return true
end
local function aplainar(x, z, h, zona)
	-- serras altas: o paredão atrás de Deir el-Bahari e o morro das tumbas de Beni Hasan
	if x < -262 and x > -420 and z < -770 and z > -1080 then
		local lado = suave((z + 1080) / 40) * suave((-770 - z) / 30) * suave((x + 420) / 40)
		h = max(h, 14 + (62 + 7 * R(x, z) + 2 * R2(x, z)) * suave((-262 - x) / 12) * lado)
		if h > 20 then zona = "escarpa" end
	end
	if x > 234 and x < 300 and z > -744 and z < -616 then
		h = max(h, 31 + 24 * min(suave((z + 744) / 18), suave((-616 - z) / 18)))
	end
	for _, p in ipairs(N.PLANOS) do
		if x > p[1] - p[7] and x < p[2] + p[7] and z > p[3] - p[7] and z < p[4] + p[7] then
			local d = dist_ret(x, z, p[1], p[2], p[3], p[4])
			if d <= 0 then return p[5], p[6] end
			if d < p[7] then h = p[5] + (h - p[5]) * suave(d / p[7]) end
		end
	end
	return h, zona
end

-- altura do chão e zona de cada coluna, antes de o aluno mexer
function N.perfil(x, z)
	local mo, ml = N.margem_o(z), N.margem_l(z)
	if x > mo and x < ml then
		for _, b in ipairs(N.BANCOS) do     -- bancos de areia, fora d'água só na seca
			local e = ((x - b[1]) / b[3]) ^ 2 + ((z - b[2]) / b[4]) ^ 2 + 0.25 * R2(x, z)
			if e < 0.5 then return 8, "ilha" elseif e < 1 then return 7, "ilha" end
		end
		local f = (x - mo) / (ml - mo) * 2 - 1
		return floor(6.4 - 4.5 * (1 - f * f)), "rio"
	end
	if x >= ml then
		local d = x - ml
		if d < 6 then return floor(7 + d * 0.9), "margem" end
		if d < 9 then return 12, "dique" end
		local _, zt = N.tanque(z)
		if d < 46 then
			if zt <= -22 then return 12, "dique" end
			return d < 32 and 9 or 10, "campo_l"
		end
		if d < 60 then
			local h, zona = aplainar(x, z, 10 + (d - 46) / 3.5, "deserto")
			return floor(h + 0.5), zona
		end
		local h = 14 + 44 * suave((d - 60 + 9 * R(x, z)) / 42) + 5 * R(x + 300, z) * suave((d - 60) / 30)
		local zona
		h, zona = aplainar(x, z, max(14, h), "tura")
		return floor(h), zona
	end
	if x > 46 then
		local t = (x - 46) / (mo - 46)
		return floor(12 - 5 * clamp(t, 0, 1) + 0.5), "margem"
	end
	if x >= 38 then return 12, "dique" end
	if x >= -50 then
		local _, zt = N.tanque(z)
		if zt <= -22 then return 12, "dique" end
		return piso_campo(x), "campo"
	end
	if x >= -54 then return 14 - (x + 54), "beira" end
	-- beira do deserto, escarpa e planalto
	local C = N.CIDADE
	local recuo = 46 * suave((-128 - z) / 22)     -- vale seco ao sul da pirâmide
	local dp = dist_ret(x, z, N.PIR.cx - 115, N.PIR.cx + 115, -115, 115)
	local h
	if x > -70 - recuo then
		h = 14
	else
		local t = (-70 - recuo - x + 3 * R2(x, z)) / 16
		h = 14 + 14 * suave(t)
	end
	local zona = (h > 14.5 and h < 27.5) and "escarpa" or "deserto"
	-- estrada que sobe da cidade ao canteiro
	if x >= -106 and x <= -99 and z >= -158 and z <= -122 then
		h, zona = min(28, 15 + (z + 158) / 36 * 13), "caminho"
	elseif h > 27.5 then
		h = 28 + (2.5 + 4 * max(0, R(x, z))) * suave((dp - 14) / 60) * (1 + R(x + 90, z - 40))
	elseif dist_ret(x, z, C.x1, C.x2, C.z1, C.z2) < 1 and h < 17 then
		h, zona = C.y, "cidade"
	end
	h, zona = aplainar(x, z, h, zona)
	return floor(h + 0.5), zona
end

-- Pirâmides. A de Quéops tem dois estados: em obras (na atividade) e pronta (ao explorar o mapa)
N.pir_pronta = false
N.PIRS = {
	{cx = -213, cz = 0, meia = 115, alto = 146, inc = 1.273, obra = true},     -- Quéops
	{cx = -330, cz = -330, meia = 107.5, alto = 143, inc = 1.333, granito = 1, depois = true}, -- Quéfren
	{cx = -330, cz = -530, meia = 52.5, alto = 65, inc = 1.25, granito = 14},   -- Miquerinos
	{cx = -190, cz = -690, meia = 52.5, alto = 61, inc = 1.165},               -- Senusret I, em Lisht
}
-- altura do topo da pirâmide numa coluna, o material e a pirâmide; nil fora dela
function N.piramide(x, z)
	for i, q in ipairs(N.PIRS) do
		local d = max(abs(x - q.cx), abs(z - q.cz))
		if d <= q.meia + 14 and (N.pir_pronta or not q.depois) then
			if not q.obra or N.pir_pronta then
				if d <= q.meia then return min(q.alto, floor((q.meia - d) * q.inc) + 1), "pronta", q end
				return
			end
			local P = N.PIR
			local n = 0
			if d <= P.meia then
				-- miolo mais alto e desigual: as fiadas novas não sobem todas juntas
				local alto = P.alto
				if d < 52 then alto = alto + 4 end
				if d < 40 and x < P.cx + 14 then alto = alto + 5 end
				if d < 28 and z > P.cz - 10 then alto = alto + 5 end
				n = min(alto, floor((P.meia - d) * P.inc) + 1)
			end
			-- rampa de tijolo cru encostada na face leste, subindo para o norte
			local rampa = 0
			if x > P.cx and z >= -119 and z <= 100 then
				local r = floor((z + 119) * 0.155) + 1
				if r <= 34 then
					local face = P.cx + P.meia - r / P.inc
					if x <= face + 6 and d >= P.meia - r / P.inc - 1 and abs(z) <= 119 and x <= -90 then rampa = r end
				end
			end
			if rampa > n then return rampa, "rampa", q end
			if n > 0 then return n, "pedra", q end
			return
		end
	end
end
