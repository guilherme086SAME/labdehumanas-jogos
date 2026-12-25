-- Monumentos do Egito antigo, do norte ao sul e cada um na sua época. As formas seguem as medidas
-- conhecidas, com as distâncias entre eles encurtadas. Ver notas/design/luanti-egito-mapa.md

local N = vale_nilo
local floor, abs, max, min = math.floor, math.abs, math.max, math.min
local por = N.por_estr

----------------------------------------------------------------------
-- Pedras e cores. Os templos eram pintados: azul, vermelho, verde e amarelo sobre a pedra clara
----------------------------------------------------------------------
local PED = {handy = 1, not_in_creative_inventory = 1}
local function bloco(nome, desc, tile, extra)
	local d = {description = desc, tiles = {tile}, is_ground_content = false, groups = PED, sounds = mcl_sounds.node_sound_stone_defaults()}
	for k, v in pairs(extra or {}) do d[k] = v end
	core.register_node("vale_nilo:" .. nome, d)
end
local LISO = "mcl_core_sandstone_smooth.png^[colorize:"
bloco("arenito", "Arenito de Tebas", "mcl_core_sandstone_normal.png^[colorize:#e3b878:120")
bloco("quartzito", "Quartzito", LISO .. "#b8764e:170")
bloco("face", "Pedra pintada de vermelho", LISO .. "#b5573a:180")
bloco("azul", "Pedra pintada de azul", LISO .. "#2f6fb0:205")
bloco("vermelho", "Pedra pintada de vermelho", LISO .. "#b23a26:200")
bloco("verde", "Pedra pintada de verde", LISO .. "#3b8f5a:200")
bloco("amarelo", "Pedra pintada de amarelo", LISO .. "#e9b83f:200")
bloco("escuro", "Interior", "default_coal_block.png")
bloco("ouro", "Ponta coberta de metal dourado", "default_gold_block.png")
bloco("coluna", "Coluna pintada", LISO .. "#f2dcae:150", {drawtype = "nodebox", paramtype = "light",
	node_box = {type = "fixed", fixed = {{-0.5, -0.5, -0.3, 0.5, 0.5, 0.3}, {-0.3, -0.5, -0.5, 0.3, 0.5, 0.5}}}})
bloco("coluna_a", "Coluna pintada de azul", LISO .. "#2f6fb0:205", {drawtype = "nodebox", paramtype = "light",
	node_box = {type = "fixed", fixed = {{-0.5, -0.5, -0.3, 0.5, 0.5, 0.3}, {-0.3, -0.5, -0.5, 0.3, 0.5, 0.5}}}})
bloco("coluna_v", "Coluna pintada de vermelho", LISO .. "#b23a26:200", {drawtype = "nodebox", paramtype = "light",
	node_box = {type = "fixed", fixed = {{-0.5, -0.5, -0.3, 0.5, 0.5, 0.3}, {-0.3, -0.5, -0.5, 0.3, 0.5, 0.5}}}})
bloco("capitel", "Capitel em forma de papiro", LISO .. "#3b8f5a:200")
for i, cor in ipairs({"#b23a26", "#2f6fb0", "#f4ead2"}) do
	bloco("bandeira_" .. i, "Bandeira de linho", "wool_white.png^[multiply:" .. cor, {drawtype = "nodebox", paramtype = "light", walkable = false,
		node_box = {type = "fixed", fixed = {-0.06, -0.5, -0.5, 0.06, 0.5, 0.5}}})
end

local V = setmetatable({}, {__index = function(_, k) return "vale_nilo:" .. k end})
local AR = "air"
local function caixa(x1, x2, y1, y2, z1, z2, nome)
	for x = x1, x2 do for y = y1, y2 do for z = z1, z2 do por(x, y, z, nome) end end end
end
-- só as quatro paredes de um retângulo
local function muro(x1, x2, y1, y2, z1, z2, nome)
	caixa(x1, x2, y1, y2, z1, z1, nome) caixa(x1, x2, y1, y2, z2, z2, nome)
	caixa(x1, x1, y1, y2, z1, z2, nome) caixa(x2, x2, y1, y2, z1, z2, nome)
end
local FAIXA = {V.vermelho, V.azul, V.amarelo, V.verde}
-- friso colorido que se repete
local function friso(x1, x2, y, z1, z2)
	for x = x1, x2 do for z = z1, z2 do por(x, y, z, FAIXA[floor((x + z) / 2) % 4 + 1]) end end
end
local function gente(x, y, z, yaw, anim, r)
	table.insert(N.GENTE, {pos = {x = x, y = y + 0.5, z = z}, yaw = yaw or 0, anim = anim or "parado", ent = "pessoa", r = r or floor(abs(x + z))})
end
N.VISITA = {}      -- pessoas dos monumentos, postas depois que gente.lua carrega
local function pessoa(...) table.insert(N.VISITA, {...}) end
function N.montar_visita() for _, v in ipairs(N.VISITA) do gente(unpack(v)) end end

local function obelisco(x, z, y, alto)
	caixa(x - 2, x + 2, y + 1, y + 1, z - 2, z + 2, V.granito)
	for h = 2, alto do
		local fino = h > alto * 0.6            -- a pedra afina para cima; só a ponta é dourada
		local cor = h >= alto - 1 and V.ouro or V.granito
		for i = -1, 1 do for j = -1, 1 do
			local n = abs(i) + abs(j)
			if n == 0 or (h < alto and n == 1) or (n == 2 and not fino) then por(x + i, y + h, z + j, cor) end
		end end
	end
end

----------------------------------------------------------------------
-- GIZÉ: Esfinge, templo do vale, calçada e mastabas
----------------------------------------------------------------------
local function esfinge()
	local cz, y = -290, 16
	local function p(x, h, dz, nome) por(x, y + h, cz + dz, nome or V.pedra_1) end
	-- corpo de leão deitado, virado para o nascente
	for x = -186, -137 do
		for h = 1, 11 do
			local anca = x < -168 and h <= 9 and 8 - max(0, h - 6) or 0
			local larg = max(anca, 6 - max(0, h - 8))
			for dz = -larg, larg do
				local fora = x == -186 and h > 9
				if not fora then p(x, h, dz, (h * 3 + x) % 7 == 0 and V.pedra_2 or V.pedra_1) end
			end
		end
	end
	for x = -184, -160 do p(x, 1, -9) p(x, 2, -9) end      -- cauda
	for _, l in ipairs({-1, 1}) do                          -- patas da frente
		for x = -137, -117 do
			for dz = 3, 7 do for h = 1, (x > -120 and 3 or 4) do p(x, h, l * dz, h == 1 and V.pedra_2 or V.pedra_1) end end
		end
		for dz = 3, 7, 2 do p(-116, 1, l * dz) p(-116, 2, l * dz) end
	end
	for x = -140, -133 do for h = 1, 13 do for dz = -5, 5 do    -- peito
		if x < -134 or h < 12 then p(x, h, dz) end
	end end end
	-- cabeça: o pano listrado (nemes) e o rosto pintado de vermelho
	for h = 12, 21 do
		local larg = h <= 14 and 6 or h <= 17 and 5 or h <= 19 and 4 or 3
		for x = -143, -134 do
			for dz = -larg, larg do
				local quina = (x == -143 or x == -134) and abs(dz) == larg
				if not (h == 21 and (x < -141 or x > -136)) and not quina then p(x, h, dz, (h % 2 == 0) and V.azul or V.amarelo) end
			end
		end
	end
	for h = 14, 20 do for dz = -3, 3 do if not (h == 14 and abs(dz) == 3) then p(-133, h, dz, h == 20 and V.amarelo or V.face) end end end
	for _, dz in ipairs({-2, 2}) do
		p(-133, 18, dz, V.polido) p(-132, 19, dz, V.escuro)
		p(-133, 18, dz - dz / 2, V.escuro)
	end
	p(-132, 18, 0, V.face) p(-132, 17, 0, V.face) p(-132, 15, 0, V.vermelho) p(-132, 15, -1, V.vermelho) p(-132, 15, 1, V.vermelho)
	for h = 10, 13 do p(-132, h, 0, V.azul) end             -- barba postiça
	p(-132, 21, 0, V.ouro) p(-132, 20, 0, V.ouro)           -- cobra real na testa
	-- templo da Esfinge e templo do vale de Quéfren: calcário por fora, granito nas pilastras
	for _, t in ipairs({{-108, -78, -302, -278}, {-108, -72, -346, -312}}) do
		local x1, x2, z1, z2 = t[1], t[2], t[3], t[4]
		for e = 0, 1 do muro(x1 + e, x2 - e, y + 1, y + 9, z1 + e, z2 - e, e == 0 and V.polido or V.granito) end
		muro(x1, x2, y + 10, y + 10, z1, z2, V.pedra_3)
		for _, dz in ipairs({7, z2 - z1 - 7}) do             -- duas portas para o rio
			caixa(x2 - 1, x2, y + 1, y + 6, z1 + dz - 1, z1 + dz + 1, AR)
			caixa(x2, x2, y + 7, y + 7, z1 + dz - 2, z1 + dz + 2, V.granito)
		end
		for x = x1 + 6, x2 - 6, 5 do for z = z1 + 5, z2 - 5, 5 do
			caixa(x, x, y + 1, y + 6, z, z, V.granito)
			if x + 5 <= x2 - 6 then caixa(x, x + 5, y + 7, y + 7, z, z, V.granito) end
		end end
	end
	-- calçada até a pirâmide de Quéfren
	for x = -221, -109 do
		local a = 16 + floor((-109 - x) / 112 * 16 + 0.5)
		for dz = -3, 3 do
			local g = N.perfil(x, -326 + dz)
			for h = g, a do por(x, h, -326 + dz, V.pedra_2) end
			for h = a + 1, max(a + 3, g) do por(x, h, -326 + dz, AR) end
			if abs(dz) == 3 then por(x, a + 1, -326 + dz, V.pedra_3) por(x, a + 2, -326 + dz, V.pedra_3) end
		end
	end
	for _, q in ipairs({{-112, -288, 1.6}, {-111, -292, 1.2}, {-70, -290, 1.6}, {-69, -330, 1.4}, {-104, -307, 0.4}}) do pessoa(q[1], y, q[2], q[3]) end
end

local function mastabas()
	for x = -434, -352, 24 do
		for z = -104, 92, 28 do
			for h = 1, 5 do
				local e = h > 3 and 1 or 0
				muro(x + e, x + 13 - e, 28 + h, 28 + h, z + e, z + 20 - e, V.pedra_2)
			end
			caixa(x + 2, x + 11, 33, 33, z + 2, z + 18, V.pedra_3)
			caixa(x + 13, x + 13, 29, 30, z + 5, z + 5, V.escuro)       -- capela das oferendas
			caixa(x + 13, x + 13, 31, 31, z + 4, z + 6, V.vermelho)
		end
	end
end

----------------------------------------------------------------------
-- MÊNFIS: palácio do Reino Antigo. Reconstituição: quase nada dele foi encontrado
----------------------------------------------------------------------
-- fachada com saliências e reentrâncias, como nos sarcófagos e tumbas da época
local function nichos(x1, x2, z1, z2, y, alto)
	local function parede(x, z, i, dx, dz)
		local dentro = i % 4 == 2
		for h = 1, alto do
			local cor = dentro and (h < alto - 1 and (floor(i / 4) % 2 == 0 and V.vermelho or V.verde) or V.amarelo) or V.polido
			por(x + (dentro and dx or 0), y + h, z + (dentro and dz or 0), cor)
			if dentro then por(x, y + h, z, h < alto - 1 and AR or V.polido) end
		end
		por(x, y + alto + 1, z, V.pedra_3)
	end
	for i = 0, x2 - x1 do parede(x1 + i, z1, i, 0, 1) parede(x1 + i, z2, i, 0, -1) end
	for i = 0, z2 - z1 do parede(x1, z1 + i, i, 1, 0) parede(x2, z1 + i, i, -1, 0) end
end
local function menfis()
	local y = 14
	muro(-138, -62, y + 1, y + 7, -462, -380, V.caiado)
	muro(-137, -63, y + 1, y + 6, -461, -381, V.caiado)
	for x = -138, -62, 2 do por(x, y + 8, -462, V.caiado) por(x, y + 8, -380, V.caiado) end
	for z = -462, -380, 2 do por(-138, y + 8, z, V.caiado) por(-62, y + 8, z, V.caiado) end
	caixa(-63, -62, y + 1, y + 5, -424, -418, AR)             -- porta do nascente
	for _, z in ipairs({-425, -417}) do caixa(-64, -61, y + 1, y + 10, z - 1, z + 1, V.caiado) por(-61, y + 9, z, V.vermelho) end
	nichos(-130, -100, -440, -402, y, 9)
	caixa(-129, -101, y + 9, y + 9, -439, -403, V.esteira)
	caixa(-119, -109, y + 9, y + 9, -426, -416, AR)          -- pátio aberto no meio
	caixa(-101, -100, y + 1, y + 5, -423, -419, AR)
	for x = -126, -104, 5 do for z = -436, -406, 5 do if not (x > -120 and x < -108 and z > -427 and z < -415) then
		caixa(x, x, y + 1, y + 7, z, z, V.coluna_v) por(x, y + 8, z, V.capitel)
	end end end
	caixa(-124, -121, y + 1, y + 1, -423, -419, V.amarelo) por(-123, y + 2, -421, V.ouro)   -- trono
	for x = -99, -65 do for z = -423, -419 do por(x, y, z, V.pedra_3) end end
	for x = -96, -68, 7 do for _, z in ipairs({-426, -416}) do N.palmeira(x, z, 8) end end
	for _, c in ipairs({{-92, -456}, {-80, -456}, {-92, -444}, {-80, -444}, {-92, -400}, {-80, -400}, {-92, -389}, {-80, -389}, {-134, -396}, {-134, -456}}) do
		N.casa(c[1], c[2], y, por)
	end
	for _, q in ipairs({{-75, -421, 1.6}, {-86, -420, 1.5}, {-98, -424, 1.6}, {-98, -418, 1.6}, {-84, -410, 3}, {-72, -432, 0.3}}) do pessoa(q[1], y, q[2], q[3]) end
end

----------------------------------------------------------------------
-- MÉDIO IMPÉRIO: templo do Sol em Heliópolis e tumbas de Beni Hasan (Lisht está na lista de pirâmides)
----------------------------------------------------------------------
local function heliopolis()
	local y = 14
	muro(204, 256, y + 1, y + 6, 120, 170, V.caiado)
	caixa(204, 204, y + 1, y + 6, 141, 149, AR)
	for x = 197, 232 do for z = 143, 147 do por(x, y, z, V.pedra_3) end end
	obelisco(214, 135, y, 21) obelisco(214, 155, y, 21)
	muro(230, 250, y + 1, y + 8, 133, 157, V.polido)
	friso(230, 230, y + 9, 133, 157) muro(231, 250, y + 9, y + 9, 133, 157, V.pedra_3)
	caixa(230, 230, y + 1, y + 6, 143, 147, AR)
	for x = 235, 245, 5 do for z = 137, 153, 4 do if z ~= 145 then caixa(x, x, y + 1, y + 6, z, z, V.coluna) por(x, y + 7, z, V.capitel) end end end
	caixa(239, 243, y + 1, y + 2, 143, 147, V.polido)       -- altar a céu aberto
	for z = 124, 166, 14 do N.sicomoro(209, z) end
	for _, q in ipairs({{222, 145, 1.6}, {237, 145, -1.6}, {212, 143, 1.4}}) do pessoa(q[1], y, q[2], q[3]) end
end
local function beni_hasan()
	local y, X = 31, 234
	for i = 0, 4 do
		local z = -712 + i * 16
		-- fachada lisa cortada no morro, varanda com duas colunas e a câmara atrás
		caixa(X, X, y + 1, y + 11, z - 7, z + 8, V.pedra_2)
		caixa(X, X + 3, y + 1, y + 6, z - 3, z + 3, AR)
		for _, dz in ipairs({-1, 1}) do caixa(X, X, y + 1, y + 5, z + dz * 1, z + dz * 1, V.coluna) end
		friso(X, X, y + 7, z - 4, z + 4)
		caixa(X + 3, X + 13, y + 1, y + 6, z - 5, z + 5, AR)
		caixa(X + 3, X + 13, y, y, z - 5, z + 5, V.pedra_3)
		caixa(X + 3, X + 13, y + 7, y + 7, z - 5, z + 5, V.amarelo)
		caixa(X + 14, X + 14, y + 1, y + 6, z - 5, z + 5, V.pedra_3)
		friso(X + 14, X + 14, y + 5, z - 5, z + 5)
		caixa(X + 3, X + 3, y + 1, y + 6, z - 5, z - 2, V.pedra_2) caixa(X + 3, X + 3, y + 1, y + 6, z + 2, z + 5, V.pedra_2)
		for _, dx in ipairs({6, 10}) do for _, dz in ipairs({-3, 3}) do caixa(X + dx, X + dx, y + 1, y + 6, z + dz, z + dz, V.coluna_v) end end
		por(X + 12, y + 3, z, "mcl_nether:glowstone")
	end
	-- caminho que desce até o vale
	for x = 196, 221 do
		local a = 14 + floor((x - 196) / 25 * 17 + 0.5)
		for z = -682, -678 do
			for h = N.perfil(x, z), a do por(x, h, z, V.pedra_2) end
			for h = a + 1, a + 4 do por(x, h, z, AR) end
		end
	end
	for _, q in ipairs({{230, -690, 1.6}, {228, -672, 0.6}, {226, -706, 2}}) do pessoa(q[1], y, q[2], q[3]) end
end

----------------------------------------------------------------------
-- NOVO IMPÉRIO: Tebas. Templos dos deuses no nascente; tumbas e templos dos mortos no poente
----------------------------------------------------------------------
-- torre de pilone, com paredes inclinadas e moldura no alto
local function torre(x1, x2, z1, z2, y, alto)
	for h = 1, alto do
		local e = floor(h / 9)
		for x = x1 + (e > 2 and 2 or e), x2 - (e > 2 and 2 or e) do
			for z = z1 + e, z2 - e do
				local borda = x == x1 + min(e, 2) or x == x2 - min(e, 2) or z == z1 + e or z == z2 - e
				if borda or h == alto then por(x, y + h, z, (z == z1 + e or z == z2 - e) and V.vermelho or V.arenito) end
			end
		end
	end
	local e = floor(alto / 9)
	for x = x1 + min(e, 2) - 1, x2 - min(e, 2) + 1 do
		for z = z1 + e - 1, z2 - e + 1 do
			if x <= x1 + min(e, 2) or x >= x2 - min(e, 2) or z <= z1 + e or z >= z2 - e then
				por(x, y + alto + 1, z, FAIXA[floor((x + z) / 2) % 4 + 1]) por(x, y + alto + 2, z, V.arenito)
			end
		end
	end
end
local function colosso(x, z, y, s, pedra)       -- rei sentado; s = 1 olha para o nascente, -1 para o poente
	local function b(dx1, dx2, h1, h2, larg, nome)
		for dx = dx1, dx2 do caixa(x + s * dx, x + s * dx, y + h1, y + h2, z - larg, z + larg, nome or pedra) end
	end
	b(-4, 5, 1, 2, 4)                       -- base
	b(-4, 1, 3, 8, 3)                       -- trono
	b(-4, -3, 9, 12, 3)                     -- encosto
	for _, l in ipairs({-2, 1}) do
		for dx = 2, 3 do caixa(x + s * dx, x + s * dx, y + 3, y + 8, z + l, z + l + 1, pedra) end    -- pernas
		caixa(x + s * 4, x + s * 4, y + 3, y + 3, z + l, z + l + 1, pedra)
	end
	b(-2, 0, 9, 13, 2) b(-2, 0, 13, 13, 3)  -- tronco e ombros
	for _, dz in ipairs({-3, 3}) do caixa(x - (s > 0 and 2 or 0), x + (s > 0 and 0 or 2), y + 9, y + 13, z + dz, z + dz, pedra) end
	b(-3, 0, 14, 17, 2, V.azul) b(-2, 0, 18, 18, 1, V.azul)      -- pano da cabeça
	b(1, 1, 14, 17, 1)                       -- rosto
	por(x + s * 1, y + 16, z - 1, V.escuro) por(x + s * 1, y + 16, z + 1, V.escuro) por(x + s * 2, y + 15, z, pedra)
	por(x + s * 1, y + 13, z, V.azul) por(x + s * 1, y + 12, z, V.azul)
	b(-2, 0, 19, 20, 1, V.vermelho) b(-1, -1, 21, 22, 0, V.polido)     -- coroa dupla
end
local function coluna(x, z, y, alto, larga)
	for h = 1, alto do
		local cor = (h == alto - 3 or h == 3) and V.azul or (h == alto - 4 or h == 4) and V.vermelho or V.pedra_3
		por(x, y + h, z, cor)
		if larga then for _, d in ipairs({{1, 0}, {-1, 0}, {0, 1}, {0, -1}}) do por(x + d[1], y + h, z + d[2], cor) end end
	end
	for i = -1, 1 do for j = -1, 1 do por(x + i, y + alto + 1, z + j, V.capitel) end end
	if larga then for i = -2, 2 do for j = -2, 2 do if abs(i) + abs(j) < 4 then por(x + i, y + alto + 2, z + j, V.amarelo) end end end end
end

local function karnak()
	local y, Z = 14, -950
	caixa(230, 298, y, y, Z - 30, Z + 30, V.pedra_3) caixa(312, 334, y, y, Z - 14, Z + 14, V.pedra_3)
	-- cais, avenida e esfinges com cabeça de carneiro
	caixa(195, 201, y, y, Z - 9, Z + 9, V.pedra_2)
	for x = 200, 330 do for dz = -3, 3 do por(x, y, Z + dz, V.pedra_3) end end
	for x = 203, 221, 6 do
		for _, l in ipairs({-7, 7}) do
			caixa(x, x + 3, y + 1, y + 1, Z + l - 1, Z + l + 1, V.pedra_2)
			for dz = 0, 1 do
				local z = Z + l + (l > 0 and -dz or dz)
				caixa(x + 1, x + 2, y + 2, y + 2, z, z, V.arenito)
			end
			local f = Z + l + (l > 0 and -1 or 1)
			por(x + 1, y + 3, f, V.arenito) por(x + 2, y + 3, f, V.arenito) por(x + 1, y + 3, f + (l > 0 and -1 or 1), V.amarelo)
		end
	end
	-- pilone de entrada, mastros com bandeiras e dois reis sentados
	torre(230, 238, Z + 6, Z + 38, y, 28) torre(230, 238, Z - 38, Z - 6, y, 28)
	caixa(231, 237, y + 15, y + 19, Z - 7, Z + 7, V.arenito) friso(230, 230, y + 20, Z - 7, Z + 7) caixa(231, 237, y + 20, y + 20, Z - 7, Z + 7, V.arenito)
	for i, dz in ipairs({-31, -22, -13, 13, 22, 31}) do
		caixa(228, 228, y + 1, y + 36, Z + dz, Z + dz, V.poste)
		for h = 32, 35 do for k = 1, 4 do por(228, y + h, Z + dz + k, V["bandeira_" .. (i % 3 + 1)]) end end
	end
	colosso(224, Z - 13, y, -1, V.granito) colosso(224, Z + 13, y, -1, V.granito)
	-- pátio com colunas dos dois lados
	for x = 242, 262, 5 do for _, dz in ipairs({-32, 32}) do coluna(x, Z + dz, y, 9) end end
	for _, dz in ipairs({-1, 1}) do caixa(240, 264, y + 11, y + 11, Z + dz * 33 - 3, Z + dz * 33 + 3, V.arenito) end
	-- sala das colunas: as duas fileiras do meio são mais altas e deixam a luz entrar por cima
	muro(266, 298, y + 1, y + 14, Z - 30, Z + 30, V.arenito) friso(266, 266, y + 15, Z - 30, Z + 30) friso(298, 298, y + 15, Z - 30, Z + 30)
	caixa(266, 266, y + 1, y + 13, Z - 4, Z + 4, AR) caixa(298, 298, y + 1, y + 11, Z - 3, Z + 3, AR)
	for x = 270, 294, 6 do
		for _, dz in ipairs({-6, 6}) do coluna(x, Z + dz, y, 18, true) end
		for _, dz in ipairs({-26, -21, -16, -11, 11, 16, 21, 26}) do coluna(x, Z + dz, y, 11) end
		for _, l in ipairs({-1, 1}) do
			caixa(x - 1, x + 1, y + 13, y + 13, min(Z + l * 9, Z + l * 29), max(Z + l * 9, Z + l * 29), V.arenito)
		end
		caixa(x - 1, x + 1, y + 21, y + 21, Z - 9, Z + 9, V.arenito)
		por(x, y + 21, Z, V.azul)
	end
	for _, dz in ipairs({-8, 8}) do caixa(267, 297, y + 20, y + 20, Z + dz, Z + dz, V.arenito) end
	-- obeliscos da rainha-faraó Hatshepsut e o santuário
	obelisco(305, Z - 9, y, 29) obelisco(305, Z + 9, y, 29)
	muro(312, 334, y + 1, y + 9, Z - 14, Z + 14, V.arenito) caixa(313, 333, y + 10, y + 10, Z - 13, Z + 13, V.arenito)
	friso(312, 312, y + 10, Z - 14, Z + 14) caixa(312, 312, y + 1, y + 6, Z - 2, Z + 2, AR)
	muro(320, 330, y + 1, y + 6, Z - 5, Z + 5, V.granito) caixa(320, 320, y + 1, y + 4, Z - 1, Z + 1, AR)
	caixa(326, 328, y + 1, y + 1, Z - 1, Z + 1, V.ouro) por(327, y + 2, Z, "mcl_nether:glowstone")
	-- muro de tijolo em volta e o lago sagrado
	for e = 0, 1 do
		caixa(238, 342, y + 1, y + 9 - e, Z - 58 + e, Z - 58 + e, V.adobe) caixa(238, 342, y + 1, y + 9 - e, Z + 58 - e, Z + 58 - e, V.adobe)
		caixa(342 - e, 342 - e, y + 1, y + 9 - e, Z - 58, Z + 58, V.adobe)
		for _, l in ipairs({-1, 1}) do caixa(236 + e, 236 + e, y + 1, y + 9 - e, min(Z + l * 39, Z + l * 58), max(Z + l * 39, Z + l * 58), V.adobe) end
	end
	caixa(294, 326, y, y, Z - 53, Z - 35, V.pedra_2)
	caixa(296, 324, y - 3, y - 1, Z - 51, Z - 37, V.agua) caixa(296, 324, y, y, Z - 51, Z - 37, AR)
	for i = 0, 9 do por(299 + i * 2, y, Z - 50 + (i * 5) % 12, V["lotus_" .. (i % 3 == 0 and "branco" or i % 3 == 1 and "azul" or "folha")]) end
	for x = 244, 290, 9 do N.palmeira(x, Z - 46, 8) N.sicomoro(x + 4, Z + 47) end
	for x = 300, 334, 9 do N.acacia(x, Z + 46) end
	for _, z in ipairs({-990, -978, -966, -934, -922, -910}) do N.palmeira(214, z, 8) end
	for _, q in ipairs({{212, Z, 1.6}, {216, Z + 2, 1.6}, {216, Z - 2, 1.6}, {252, Z - 6, 0.4}, {256, Z + 8, 2.6}, {301, Z, 1.6}, {285, Z, 1.6}, {318, Z - 34, 3}}) do pessoa(q[1], y, q[2], q[3]) end
end

local function hatshepsut()       -- Deir el-Bahari: três terraços ao pé do paredão
	local Z = -870
	local function terraco(x, y0, larg)     -- pórtico de pilares voltado para o nascente e o piso de cima
		for z = Z - larg, Z + larg do
			if abs(z - Z) > 5 then
				for h = 1, 6 do por(x - 4, y0 + h, z, FAIXA[floor(z / 5) % 4 + 1] == V.azul and h == 4 and V.azul or h == 5 and V.amarelo or V.polido) end
				if (z - Z) % 3 == 0 then caixa(x, x, y0 + 1, y0 + 6, z, z, V.polido) caixa(x - 2, x - 2, y0 + 1, y0 + 6, z, z, V.polido) end
				caixa(x - 3, x - 3, y0 + 7, y0 + 7, z, z, V.polido)
			end
			caixa(x - 4, x, y0 + 7, y0 + 7, z, z, V.polido) por(x + 1, y0 + 7, z, FAIXA[z % 4 + 1])
			if abs(z - Z) > 4 then por(x, y0 + 8, z, V.polido) end
		end
	end
	local function rampa(x1, x2, y0)
		for x = x2, x1, -1 do
			local a = y0 + min(7, floor((x2 - x) / (x2 - x1) * 7 + 0.5))
			caixa(x, x, y0, a, Z - 4, Z + 4, V.polido)
			for _, dz in ipairs({-5, 5}) do caixa(x, x, y0, a + 1, Z + dz, Z + dz, V.pedra_3) end
			caixa(x, x, a + 1, a + 4, Z - 4, Z + 4, AR)
		end
	end
	caixa(-228, -205, 15, 20, Z - 40, Z + 40, V.pedra_2) caixa(-228, -205, 21, 21, Z - 40, Z + 40, V.polido)
	terraco(-201, 14, 40)
	caixa(-268, -230, 15, 27, Z - 40, Z + 40, V.pedra_2) caixa(-268, -230, 28, 28, Z - 40, Z + 40, V.polido)
	caixa(-268, -226, 29, 38, Z - 40, Z + 40, AR)
	terraco(-226, 21, 40)
	terraco(-250, 28, 30)
	caixa(-262, -254, 29, 35, Z - 30, Z + 30, V.polido) caixa(-262, -250, 35, 35, Z - 30, Z + 30, V.polido)
	caixa(-268, -250, 29, 32, Z - 2, Z + 2, AR) caixa(-269, -269, 29, 33, Z - 3, Z + 3, V.ouro) por(-267, 31, Z - 2, "mcl_nether:glowstone")
	for z = Z - 27, Z + 27, 6 do if abs(z - Z) > 5 then      -- estátuas da rainha como Osíris
		caixa(-249, -249, 29, 32, z, z, V.polido) por(-249, 33, z, V.face) por(-249, 34, z, V.polido) por(-249, 30, z, V.vermelho)
	end end
	rampa(-201, -176, 14) rampa(-226, -205, 21)
	for x = -200, -100 do for dz = -3, 3 do por(x, 14, Z + dz, V.pedra_3) end end
	for x = -168, -108, 12 do
		N.acacia(x, Z - 14) N.acacia(x, Z + 14)
		for _, l in ipairs({-6, 6}) do                         -- esfinges da rainha
			caixa(x + 2, x + 5, 15, 15, Z + l, Z + l, V.arenito) por(x + 5, 16, Z + l, V.face) por(x + 4, 16, Z + l, V.azul) por(x + 4, 17, Z + l, V.amarelo)
		end
	end
	for _, q in ipairs({{-150, Z, 1.6}, {-154, Z + 2, 1.6}, {-196, Z + 12, -1.6}, {-214, Z - 16, -1.4}, {-238, Z + 3, -1.6}}) do
		pessoa(q[1], q[1] > -200 and 14 or q[1] > -226 and 21 or 28, q[2], q[3])
	end
end

local function malkata()          -- palácio de Amenófis III: tijolo cru caiado e pintado, jardins e lago
	local y = 14
	muro(-196, -96, y + 1, y + 4, -1056, -984, V.caiado)
	caixa(-96, -96, y + 1, y + 4, -1023, -1017, AR)
	-- alas do palácio
	local function ala(x1, x2, z1, z2, alto)
		muro(x1, x2, y + 1, y + alto, z1, z2, V.caiado)
		caixa(x1 + 1, x2 - 1, y, y, z1 + 1, z2 - 1, V.azul)                   -- chão pintado como um lago
		for x = x1 + 1, x2 - 1 do for z = z1 + 1, z2 - 1 do if (x * 5 + z * 3) % 13 == 0 then por(x, y, z, V.verde) end end end
		muro(x1, x2, y + 2, y + 2, z1, z2, V.vermelho) muro(x1, x2, y + alto + 1, y + alto + 1, z1, z2, V.verde)
		caixa(x1 + 1, x2 - 1, y + alto, y + alto, z1 + 1, z2 - 1, V.esteira)
		for z = z1 + 3, z2 - 3, 5 do caixa(x2, x2, y + 3, y + 4, z, z, AR) end
	end
	ala(-186, -146, -1036, -1004, 8)
	for x = -181, -151, 6 do for z = -1031, -1009, 5 do if abs(z + 1020) > 2 then
		caixa(x, x, y + 1, y + 6, z, z, V.coluna_v) por(x, y + 7, z, V.capitel)
	end end end
	caixa(-146, -146, y + 1, y + 6, -1023, -1017, AR)
	caixa(-184, -180, y + 1, y + 1, -1023, -1017, V.vermelho) caixa(-183, -182, y + 2, y + 3, -1021, -1019, V.ouro)      -- trono
	por(-179, y + 7, -1014, "mcl_nether:glowstone") por(-179, y + 7, -1026, "mcl_nether:glowstone")
	ala(-186, -160, -1052, -1041, 6) ala(-186, -160, -999, -988, 6)
	caixa(-160, -160, y + 1, y + 3, -1048, -1045, AR) caixa(-160, -160, y + 1, y + 3, -995, -992, AR)
	-- varanda de colunas azuis na frente
	for z = -1034, -1006, 4 do if abs(z + 1020) > 3 then caixa(-142, -142, y + 1, y + 6, z, z, V.coluna_a) por(-142, y + 7, z, V.amarelo) end end
	caixa(-145, -141, y + 8, y + 8, -1035, -1005, V.esteira) caixa(-141, -141, y + 8, y + 8, -1035, -1005, V.vermelho)
	-- jardim e lago
	for x = -140, -88 do for z = -1021, -1019 do por(x, y, z, V.pedra_3) end end
	for _, l in ipairs({{-1048, -1028}, {-1012, -992}}) do
		caixa(-133, -103, y, y, l[1] - 1, l[2] + 1, V.pedra_3)
		caixa(-132, -104, y - 2, y - 1, l[1], l[2], V.agua) caixa(-132, -104, y, y, l[1], l[2], AR)
		for i = 0, 23 do por(-131 + (i * 7) % 27, y, l[1] + (i * 11) % 20, V["lotus_" .. (i % 4 == 0 and "azul" or i % 4 == 1 and "branco" or "folha")]) end
	end
	for z = -1050, -990, 10 do if abs(z + 1020) > 4 then N.palmeira(-137, z, 7) N.sicomoro(-100, z) end end
	for _, q in ipairs({{-138, -1020, 1.6}, {-120, -1020, -1.4}, {-170, -1020, 1.6}, {-140, -1014, 1.6}, {-140, -1026, 1.6}}) do pessoa(q[1], y, q[2], q[3]) end
end

N.quando_existe("depois")     -- posteriores a Quéops: não aparecem durante a atividade
esfinge()
N.quando_existe(nil)
mastabas()
menfis()
heliopolis()
beni_hasan()
karnak()
hatshepsut()
malkata()
colosso(-78, -958, 14, 1, V.quartzito)
colosso(-78, -940, 14, 1, V.quartzito)
for _, z in ipairs({-972, -926}) do N.sicomoro(-82, z) end
