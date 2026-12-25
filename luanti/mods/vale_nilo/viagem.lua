-- Viagem pelo Egito antigo: lista de lugares por época, com a data e uma frase sobre cada um
local N = vale_nilo
local T = N.tela

-- quem = o que é e de quando; pos = onde o aluno chega; olhar = para onde olha
N.LUGARES = {
	{epoca = 1, nome = "Pirâmide de Quéops", quando = "cerca de 2560 a.C.", pos = {-40, 16, 60}, olhar = {-213, 80, 0}, marca = {-150, 60, 0},
		txt = "Tumba do faraó Quéops. Tinha 146 m de altura e era coberta de calcário branco e liso."},
	{epoca = 1, nome = "Esfinge e pirâmide de Quéfren", quando = "cerca de 2520 a.C.", pos = {-109, 17, -273}, olhar = {-138, 27, -290}, marca = {-137, 42, -290},
		txt = "Quéfren foi filho de Quéops. A Esfinge foi esculpida na rocha: corpo de leão e cabeça de rei. Restos de tinta mostram que ela era colorida."},
	{epoca = 1, nome = "Pirâmide de Miquerinos", quando = "cerca de 2500 a.C.", pos = {-245, 31, -500}, olhar = {-330, 55, -530}, marca = {-300, 70, -530},
		txt = "A menor das três grandes pirâmides de Gizé, com 65 m. A parte de baixo era de granito vermelho."},
	{epoca = 1, nome = "Mastabas de Gizé", quando = "cerca de 2550 a.C.", pos = {-335, 29, -81}, olhar = {-420, 29, -70}, marca = {-395, 42, 0},
		txt = "Tumbas de parentes e funcionários do faraó, em fileiras. O tamanho e o lugar da tumba mostravam a posição de cada um."},
	{epoca = 1, nome = "Mênfis e o palácio real", quando = "cerca de 2500 a.C.", pos = {-50, 16, -421}, olhar = {-115, 20, -421}, marca = {-100, 34, -421},
		txt = "Mênfis era a capital. Quase nada do palácio foi encontrado, porque era de tijolo cru. Este é uma reconstituição, com base em desenhos de fachada em tumbas."},
	{epoca = 2, nome = "Heliópolis, templo do Sol", quando = "cerca de 1940 a.C.", pos = {196, 16, 145}, olhar = {232, 24, 145}, marca = {214, 42, 145},
		txt = "O faraó Senusret I ergueu dois obeliscos para o deus-sol. Um deles continua de pé, no Cairo, com quase 21 m."},
	{epoca = 2, nome = "Pirâmide de Senusret I, em Lisht", quando = "cerca de 1930 a.C.", pos = {-112, 24, -660}, olhar = {-190, 50, -690}, marca = {-170, 70, -690},
		txt = "No Médio Império, os reis voltaram a construir pirâmides, bem menores que as de Gizé."},
	{epoca = 2, nome = "Tumbas de Beni Hasan", quando = "2050 a 1850 a.C.", pos = {222, 33, -676}, olhar = {236, 35, -680}, marca = {233, 46, -680},
		txt = "Governadores das províncias cavavam as próprias tumbas na rocha. Isso mostra a força deles nessa época."},
	{epoca = 3, nome = "Templo de Amon, em Karnak", quando = "cerca de 1250 a.C.", pos = {199, 16, -950}, olhar = {234, 28, -950}, marca = {234, 54, -950},
		txt = "Casa do deus Amon, ampliada por muitos reis. A sala das colunas foi terminada por Ramsés II. Os obeliscos são da rainha-faraó Hatshepsut, uns 200 anos antes."},
	{epoca = 3, nome = "Templo de Hatshepsut", quando = "cerca de 1470 a.C.", pos = {-130, 16, -870}, olhar = {-220, 26, -870}, marca = {-215, 48, -870},
		txt = "Uma mulher governou como faraó por cerca de 20 anos. O templo funerário dela tem três terraços ao pé do paredão."},
	{epoca = 3, nome = "Palácio de Malkata", quando = "cerca de 1370 a.C.", pos = {-92, 16, -1020}, olhar = {-150, 20, -1020}, marca = {-145, 34, -1020},
		txt = "Palácio de Amenófis III. Palácio era casa de gente viva, feito de tijolo cru. Tumba e templo eram de pedra, para durar."},
	{epoca = 3, nome = "Colossos de Memnon", quando = "cerca de 1350 a.C.", pos = {-57, 16, -949}, olhar = {-78, 24, -949}, marca = {-78, 40, -949},
		txt = "Duas estátuas de Amenófis III, com uns 18 m. Guardavam a entrada do templo funerário dele, que quase desapareceu."},
}
local EPOCAS = {
	{"Antigo Império", "2700 a 2200 a.C."}, {"Médio Império", "2050 a 1700 a.C."}, {"Novo Império", "1550 a 1070 a.C."},
}
local COR = {"#8A5A1E", "#2F6B52", "#2B5D8C"}
local esc = core.formspec_escape

local function v(t) return {x = t[1], y = t[2], z = t[3]} end
function N.ir_lugar(p, i)
	local L = N.LUGARES[i]
	-- nunca abaixo do chão, onde o terreno é irregular
	L.pos[2] = math.max(L.pos[2], N.perfil(L.pos[1], L.pos[3]) + 1)
	p:set_pos(v(L.pos))
	local d = vector.subtract(v(L.olhar), vector.offset(v(L.pos), 0, 1.6, 0))
	p:set_look_horizontal(math.atan2(-d.x, d.z))
	p:set_look_vertical(math.atan2(-d.y, math.sqrt(d.x * d.x + d.z * d.z)))
	T.frase(L.nome .. "\n" .. L.quando .. " · " .. EPOCAS[L.epoca][1])
	T.texto(p, L.nome, "<b>" .. EPOCAS[L.epoca][1] .. "</b>, " .. L.quando .. "\n\n" .. L.txt, "Ver de perto", nil, 7.4)
end
function N.janela_viagem(p)
	local f = {"formspec_version[6]size[19,12.6]bgcolor[#00000060;true]box[0,0;19,12.6;#14202EFF]box[0,0;19,0.12;#E2B04A]",
		"style_type[label;font_size=*1.5;font=bold;textcolor=#FFE36E]label[0.6,0.85;Viagem pelo Egito antigo]",
		"style_type[label;font_size=*1.05;font=normal;textcolor=#FFFFFF]label[0.6,1.6;", esc("Escolha um lugar. O norte do vale fica em Gizé; Tebas fica bem ao sul."), "]"}
	local n = {0, 0, 0}
	for e, E in ipairs(EPOCAS) do
		local x = 0.6 + (e - 1) * 6.05
		table.insert(f, ("box[%f,2.2;5.7,1.4;%sFF]style_type[label;font_size=*1.2;font=bold;textcolor=#FFFFFF]label[%f,2.65;%s]"):format(x, COR[e], x + 0.2, esc(E[1])))
		table.insert(f, ("style_type[label;font_size=*1;font=normal;textcolor=#FFFFFF]label[%f,3.2;%s]"):format(x + 0.2, esc(E[2])))
	end
	for i, L in ipairs(N.LUGARES) do
		local x = 0.6 + (L.epoca - 1) * 6.05
		local y = 3.8 + n[L.epoca] * 1.3
		n[L.epoca] = n[L.epoca] + 1
		local nome = L.nome
		table.insert(f, ("style[ir_%d;bgcolor=#2F4A66;textcolor=#FFFFFF;font_size=*1.05]button_exit[%f,%f;5.7,1.15;ir_%d;%s]"):format(i, x, y, i, esc(nome)))
	end
	table.insert(f, "style[aula;bgcolor=#2E8B57;textcolor=#FFFFFF;font_size=*1.1;font=bold]button_exit[0.6,11.1;8.7,1;aula;Fazer a atividade do vale do Nilo]")
	table.insert(f, "style[fechar;bgcolor=#46586B;textcolor=#FFFFFF;font_size=*1.1]button_exit[9.7,11.1;8.7,1;fechar;Continuar por aqui]")
	T.abrir(p, table.concat(f), function(q, c)
		if c.aula then N.ir_etapa(1) return end
		for i in ipairs(N.LUGARES) do if c["ir_" .. i] then N.ir_lugar(q, i) return end end
	end)
end

-- nomes flutuantes: só os monumentos próximos, para não encher a tela
local antes, dt0 = "", 0
core.register_globalstep(function(dt)
	dt0 = dt0 + dt
	if dt0 < 1.5 then return end
	dt0 = 0
	if not (N.S and N.S.fase == "livre") then antes = "" return end
	local p = core.get_connected_players()[1]
	if not p then return end
	local L, chave = {}, ""
	for i, l in ipairs(N.LUGARES) do
		local d = vector.distance(p:get_pos(), v(l.marca))
		if d < 330 and d > 45 then table.insert(L, {l.nome, v(l.marca)}) chave = chave .. i .. "," end
	end
	if chave ~= antes then antes = chave T.lugares(L) end
end)
