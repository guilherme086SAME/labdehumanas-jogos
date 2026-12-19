-- luacheck para o mod do vale: nomes globais que o Luanti e o Mineclonia fornecem
std = "lua51+luajit"
max_line_length = 150
unused_args = false
globals = {"vale_paisagem", "core"}
read_globals = {
	"vector", "VoxelArea", "PcgRandom", "PerlinNoise", "ItemStack", "dump",
	"mcl_signs", "playerphysics", "mcl_mapgen_core", "mcl_weather",
	table = {fields = {"copy", "merge"}},
}
