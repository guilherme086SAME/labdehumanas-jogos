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
		if d < 60 then return floor(10 + (d - 46) / 3.5 + 0.5), "deserto" end
		local h = 14 + 44 * suave((d - 60 + 9 * R(x, z)) / 42) + 5 * R(x + 300, z) * suave((d - 60) / 30)
		return floor(max(14, h)), "tura"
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
	return floor(h + 0.5), zona
end

-- Pirâmide em obras: altura do topo numa coluna, ou nil fora dela
function N.piramide(x, z)
	local P = N.PIR
	local d = max(abs(x - P.cx), abs(z - P.cz))
	local n = 0
	if d <= P.meia then n = min(P.alto, floor((P.meia - d) * P.inc) + 1) end
	-- rampa de tijolo cru encostada na face leste, subindo para o norte
	local rampa = 0
	if x > P.cx and z >= -119 and z <= 100 then
		local r = floor((z + 119) * 0.155) + 1
		if r <= 34 then
			local face = P.cx + P.meia - r / P.inc
			if x <= face + 6 and d >= P.meia - r / P.inc - 1 and abs(z) <= 119 and x <= -90 then rampa = r end
		end
	end
	if rampa > n then return rampa, "rampa" end
	if n > 0 then return n, "pedra" end
end
