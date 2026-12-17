-- Ferramenta de conferência: com vale_paisagem_mapa = true na configuração, grava
-- mapa_topo.txt na pasta do mundo (uma letra e uma altura por coluna), que
-- ferramentas/mapa.py transforma numa planta vista de cima.

local V = vale_paisagem
if not core.settings:get_bool("vale_paisagem_mapa", false) then return end

local function classe(nome)
	if nome:find("water") then return "W" end
	if nome:find("leaves") or nome:find("^mcl_trees:tree_") or nome:find("vine") or nome:find("cocoa") then return "T" end
	if nome == "mcl_core:grass_path" then return "P" end
	if nome:find("^mcl_farming:") then return "F" end
	if nome == "mcl_core:stone" or nome == "mcl_core:andesite" or nome == "mcl_core:granite" then return "S" end
	if nome == "mcl_core:sand" or nome == "mcl_core:gravel" or nome == "mcl_core:clay" then return "A" end
	if nome == "mcl_core:dirt_with_grass" or nome == "mcl_core:coarse_dirt" or nome == "mcl_core:dirt" then return "G" end
	if nome:find("^mcl_flowers:") or nome == "mcl_core:reeds" then return "G" end
	if nome:find("sign") then return "X" end
	return "B"
end

function V.despejar_mapa()
	local A = V.AREA
	local linhas = {}
	local cache = {}
	for z = A.z1, A.z2 do
		local l = {}
		for x = A.x1, A.x2 do
			local y = 110
			local nome
			while y > V.FUNDO do
				nome = core.get_node({x = x, y = y, z = z}).name
				if nome ~= "air" and not nome:find("^mcl_flowers:") then break end
				y = y - 1
			end
			cache[nome] = cache[nome] or classe(nome)
			l[#l + 1] = cache[nome] .. y
		end
		linhas[#linhas + 1] = table.concat(l, " ")
	end
	local f = io.open(core.get_worldpath() .. "/mapa_topo.txt", "w")
	f:write(("%d %d %d %d\n"):format(A.x1, A.z1, A.x2, A.z2))
	f:write(table.concat(linhas, "\n"))
	f:close()
	core.log("action", "[vale_paisagem] mapa_topo.txt gravado")
end
