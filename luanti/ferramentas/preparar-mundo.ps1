# Cria (ou atualiza) o mundo "vale-paisagens" no Luanti portátil deste PC
# e copia o mod do repositório para dentro dele.
#   -Recriar  apaga o mundo e gera tudo de novo
param(
    [switch]$Recriar,
    [string]$Luanti = "$env:LOCALAPPDATA\Programs\Luanti",
    # pasta do mundo em worlds\ (outra, para testar sem mexer no mundo em uso)
    [string]$Mundo = 'vale-paisagens'
)
$ErrorActionPreference = 'Stop'
$raiz = Split-Path -Parent $PSScriptRoot
$mundo = Join-Path $Luanti "worlds\$Mundo"

if ($Recriar -and (Test-Path $mundo)) { Remove-Item -Recurse -Force $mundo }
New-Item -ItemType Directory -Force (Join-Path $mundo 'worldmods') | Out-Null

if (-not (Test-Path (Join-Path $mundo 'world.mt'))) {
    @"
gameid = mineclonia
world_name = Vale da aula de paisagens
backend = sqlite3
player_backend = sqlite3
auth_backend = sqlite3
mod_storage_backend = sqlite3
creative_mode = true
enable_damage = false
"@ | Set-Content -Encoding ascii (Join-Path $mundo 'world.mt')
    @"
mg_name = singlenode
mcl_singlenode_mapgen = false
seed = 20261217
chunksize = 5
[end_of_params]
"@ | Set-Content -Encoding ascii (Join-Path $mundo 'map_meta.txt')
}

$destino = Join-Path $mundo 'worldmods\vale_paisagem'
if (Test-Path $destino) { Remove-Item -Recurse -Force $destino }
Copy-Item -Recurse (Join-Path $raiz 'mods\vale_paisagem') $destino
Write-Output "Mundo pronto em $mundo"
