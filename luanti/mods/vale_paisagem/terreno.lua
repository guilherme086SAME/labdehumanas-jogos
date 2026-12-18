-- Relevo do vale. Uma função de altura serve à geração do terreno e à decoração.
--
-- O rio corre do sul (-Z) para o norte (+Z): o nível da água desce 1 bloco a cada
-- 32 m dentro do vale e sobe 1 bloco a cada 8 m na cabeceira, ao sul.
-- Corte transversal, da água para fora: várzea (W+1), barranco, plano (W+3) ou
-- terraço (W+5, só no lado oeste, onde fica a vila) e, por fim, a encosta.

local V = vale_paisagem
local floor, abs, exp, sin, max, sqrt = math.floor, math.abs, math.exp, math.sin, math.max, math.sqrt

local function clamp(v, a, b)
	if v < a then return a elseif v > b then return b end
	return v
end
local function suave(t)
	t = clamp(t, 0, 1)
	return t * t * (3 - 2 * t)
end
V.clamp, V.suave = clamp, suave

-- O vale se repete a cada 1000 m em X: a cópia 0 (x perto de 0) é o vale da aula
-- de hoje; as cópias 1 a 4 (x perto de 1000, 2000, 3000 e 4000) são as épocas da
-- linha do tempo (P-6.2-L2). Toda conta de relevo usa o x local, entre -500 e 499.
V.COPIA = 1000
function V.copia(x)
	return floor((x + V.COPIA / 2) / V.COPIA)
end
function V.lx(x)
	return x - V.COPIA * floor((x + V.COPIA / 2) / V.COPIA)
end

V.APP = 30 -- faixa de mata ciliar, em metros (Código Florestal, rio com menos de 10 m)
V.FUNDO = -32

-- Vila: plataforma plana e seca no terraço oeste, a mais de 30 m da água
V.VILA = {x1 = -66, x2 = -36, z1 = 6, z2 = 70, y = 17}

local np_relevo = {offset = 0, scale = 1, spread = {x = 40, y = 40, z = 40}, seed = 4401,
	octaves = 3, persistence = 0.5, lacunarity = 2.0}
local np_morro = {offset = 0, scale = 1, spread = {x = 120, y = 120, z = 120}, seed = 771,
	octaves = 2, persistence = 0.5, lacunarity = 2.0}
local np_rocha = {offset = 0, scale = 1, spread = {x = 14, y = 14, z = 14}, seed = 9123,
	octaves = 2, persistence = 0.6, lacunarity = 2.0}
local p_relevo, p_morro, p_rocha
local function ruidos()
	if not p_relevo then
		-- PerlinNoise não depende da semente do mundo: o vale sai sempre igual
		p_relevo = PerlinNoise(np_relevo)
		p_morro = PerlinNoise(np_morro)
		p_rocha = PerlinNoise(np_rocha)
	end
end
local q = {x = 0, y = 0}

function V.rocha(x, z)
	ruidos()
	q.x, q.y = V.lx(x), z
	return p_rocha:get_2d(q)
end

-- Linha central do rio (meandros)
function V.centro(z)
	return -4 + 9 * sin(z / 34) + 3.5 * sin(z / 11 + 1.3)
end

-- Nível da água (y do último bloco de água)
function V.nivel(z)
	if z < -64 then
		return 14 + floor((-64 - z) / 8)
	end
	return 14 - floor((z + 64) / 32)
end

-- Meia largura do leito
function V.meia_largura(z)
	local r = 3.3 + 0.9 * sin(z / 17)
	if z < -64 then
		r = max(1.5, r - (-64 - z) / 30)
	end
	return r
end

-- Devolve: altura do topo (inteiro), zona, nível da água, distância na encosta (s),
-- distância da margem (t), distância assinada do centro do rio (d)
function V.perfil(x, z)
	ruidos()
	x = V.lx(x)
	local W = V.nivel(z)
	local d = x - V.centro(z)
	local rw = V.meia_largura(z)
	local ad = abs(d)
	if ad < rw then
		local f = ad / rw
		local fundo = W - 1 - floor(2.4 * (1 - f * f) + 0.5)
		return fundo, "rio", W, 0, ad - rw, d
	end
	local t = ad - rw
	local plano_w, plano_h, R, esc
	if d > 0 then
		-- o plano e o terraço se estreitam devagar rio acima e rio abaixo (80 m),
		-- para a encosta não virar paredão onde eles diminuem
		plano_w = 25 + 37 * suave((z + 110) / 80) * suave((130 - z) / 80)
		plano_h, R, esc = 3, 36, 34
	else
		local tv = suave((z + 120) / 80) * suave((140 - z) / 80)
		plano_w = 20 + 50 * tv
		plano_h, R, esc = 3 + 2 * tv, 40, 30
	end
	local h, s, zona
	if t < 6 then
		h, s, zona = 1, 0, "varzea"
	elseif t < 9 then
		h, s, zona = 1 + (t - 6) / 3 * (plano_h - 1), 0, "barranco"
	elseif t < 9 + plano_w then
		h, s, zona = plano_h, 0, "plano"
	else
		s = t - 9 - plano_w
		h = plano_h + R * (1 - exp(-s / esc)) * (0.35 + 0.65 * suave(s / 10))
		zona = "encosta"
	end
	q.x, q.y = x, z
	local k = suave(s / 14)
	h = h + k * (p_relevo:get_2d(q) * 5 + p_morro:get_2d(q) * 11)
	local H = floor(W + h + 0.5)
	-- perto da emenda entre duas cópias, as duas encostas chegam à mesma altura
	local ax = abs(x)
	if ax > 420 then
		local b = suave((ax - 420) / 80)
		H = floor((W + h) * (1 - b) + (W + 42) * b + 0.5)
	end

	local vl = V.VILA
	local ox = max(vl.x1 - x, 0, x - vl.x2)
	local oz = max(vl.z1 - z, 0, z - vl.z2)
	local fora = sqrt(ox * ox + oz * oz)
	if fora < 8 then
		local b = suave(fora / 8)
		H = floor(vl.y * (1 - b) + (W + h) * b + 0.5)
		if fora == 0 then
			zona = "vila"
		end
	end
	return H, zona, W, s, t, d
end

-- Cor da grama (índice da paleta do Mineclonia)
function V.cor_grama(zona)
	if zona == "plano" or zona == "vila" then
		return 0
	end
	return 13
end

local c = {}
local function ids()
	local g = core.get_content_id
	c.ar = core.CONTENT_AIR
	c.pedra = g("mcl_core:stone")
	c.andesito = g("mcl_core:andesite")
	c.granito = g("mcl_core:granite")
	c.terra = g("mcl_core:dirt")
	c.grama = g("mcl_core:dirt_with_grass")
	c.terra_grossa = g("mcl_core:coarse_dirt")
	c.cascalho = g("mcl_core:gravel")
	c.areia = g("mcl_core:sand")
	c.argila = g("mcl_core:clay")
	c.agua = g("mclx_core:river_water_source")
	c.base = g("mcl_core:bedrock")
end

local function gerar(vm, data, data2, emin, emax, area, minp, maxp)
	if maxp.y < V.FUNDO or minp.y > 220 then
		return false
	end
	if not c.ar then ids() end
	local x0, z0 = minp.x - 1, minp.z - 1
	local nx = maxp.x - minp.x + 3
	local Hs, Zs, Ws, Ss, Ts, Ds = {}, {}, {}, {}, {}, {}
	for z = minp.z - 1, maxp.z + 1 do
		for x = minp.x - 1, maxp.x + 1 do
			local i = (z - z0) * nx + (x - x0) + 1
			Hs[i], Zs[i], Ws[i], Ss[i], Ts[i], Ds[i] = V.perfil(x, z)
		end
	end
	local y1 = max(minp.y, V.FUNDO)
	for z = minp.z, maxp.z do
		for x = minp.x, maxp.x do
			local i = (z - z0) * nx + (x - x0) + 1
			local H, zona, W = Hs[i], Zs[i], Ws[i]
			local inc = max(abs(Hs[i + 1] - H), abs(Hs[i - 1] - H), abs(Hs[i + nx] - H), abs(Hs[i - nx] - H))
			local r = V.rocha(x, z)
			local topo, p2, sub = c.grama, V.cor_grama(zona), c.terra
			if zona == "rio" then
				local f = abs(Ds[i]) / V.meia_largura(z)
				if r > 0.45 then
					topo = c.argila
				elseif f > 0.65 and r > -0.1 then
					topo = c.areia
				else
					topo = c.cascalho
				end
				sub, p2 = c.cascalho, 0
			elseif inc >= 4 or (inc == 3 and r > 0.1) or (zona == "encosta" and Ss[i] > 24 and r > 0.72) then
				topo = (r > 0.35) and c.andesito or c.pedra
				sub, p2 = topo, 0
			elseif inc >= 2 and r > 0.3 then
				topo, p2 = c.terra_grossa, 0
			elseif zona == "varzea" and Ts[i] < 1.2 and r > 0.15 then
				topo, sub, p2 = c.areia, c.areia, 0
			end
			local pedra = (r > 0.45) and c.andesito or c.pedra
			for y = y1, maxp.y do
				local vi = area:index(x, y, z)
				if y > H then
					if zona == "rio" and y <= W then
						data[vi] = c.agua
					else
						data[vi] = c.ar
					end
					data2[vi] = 0
				elseif y == H then
					data[vi], data2[vi] = topo, p2
				elseif y >= H - 3 then
					data[vi], data2[vi] = sub, 0
				elseif y == V.FUNDO then
					data[vi], data2[vi] = c.base, 0
				else
					data[vi], data2[vi] = pedra, 0
				end
			end
		end
	end
	return true, false
end

mcl_mapgen_core.register_generator("vale_paisagem", gerar, nil, 2, true)

