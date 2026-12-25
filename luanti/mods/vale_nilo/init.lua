-- Um ano no vale do Nilo (Lab de Humanas)
-- Página de design: notas/design/luanti-vale-do-nilo.md
-- Norte = +Z, Leste = +X, 1 bloco = 1 metro. O Nilo corre para o norte.
vale_nilo = {}
local caminho = core.get_modpath("vale_nilo")
for _, f in ipairs({"terreno", "construcoes", "natureza", "mapa", "cheia", "gente", "tela", "atividade", "captura"}) do
	dofile(caminho .. "/" .. f .. ".lua")
end
