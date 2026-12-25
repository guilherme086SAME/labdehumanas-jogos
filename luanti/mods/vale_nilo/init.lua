-- Um ano no vale do Nilo (Lab de Humanas)
-- Página de design: notas/design/luanti-vale-do-nilo.md
-- Norte = +Z, Leste = +X, 1 bloco = 1 metro. O Nilo corre para o norte.
vale_nilo = {}
local caminho = core.get_modpath("vale_nilo")
for _, f in ipairs({"terreno", "construcoes", "natureza", "monumentos", "mapa", "cheia", "gente", "tela", "viagem", "atividade", "captura"}) do
	dofile(caminho .. "/" .. f .. ".lua")
end

-- Alcance da vista: com o padrão do jogo (190 m), a ponta das pirâmides some de longe. O mundo pede mais
-- alcance ao abrir e devolve a configuração do jogador ao fechar.
do
	local antes = {}
	for nome, valor in pairs({viewing_range = 400, max_block_send_distance = 32, client_mapblock_limit = 20000}) do
		local atual = core.settings:get(nome)
		if (tonumber(atual) or 0) < valor then
			antes[nome] = atual or false
			core.settings:set(nome, tostring(valor))
		end
	end
	core.register_on_shutdown(function()
		for nome, v in pairs(antes) do
			if v then core.settings:set(nome, v) else core.settings:remove(nome) end
		end
	end)
end
