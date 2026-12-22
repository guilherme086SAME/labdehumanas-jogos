"""Copia para docs/lab3d/ só o que as experiências usam no navegador.

Uso: python lab3d/publicar.py
O GitHub Pages serve a pasta docs/; as experiências ficam em jogos.labdehumanas.com.br/lab3d/experiencias/...
Ficam de fora: páginas de design, quadros de revisão, testes, a cena 3D da paisagem (paisagem.glb, cena.js,
quadros.html) e o resto do three.js.
"""
import posixpath
import re
import shutil
from pathlib import Path

WEB = Path(__file__).resolve().parent / "web"
DESTINO = Path(__file__).resolve().parents[1] / "docs" / "lab3d"

ARQUIVOS = [
    "componentes/visualizador.js",
    "componentes/painel.js",
    "componentes/termos.js",
    "componentes/carrossel.js",
    "componentes/enquadrar.js",
    "modelos/anatomia-da-terra.glb",
    "modelos/paisagem-moveis.glb",
    "experiencias/anatomia-da-terra/index.html",
    "experiencias/anatomia-da-terra/anatomia-da-terra.js",
    "experiencias/anatomia-da-terra/camadas.js",
    "experiencias/anatomia-da-terra/media/**/*",
    "experiencias/projecoes/index.html",
    "experiencias/projecoes/projecoes.js",
    "experiencias/projecoes/projecao.js",
    "experiencias/projecoes/dados/*",
    "experiencias/projecoes/media/**/*",
    "experiencias/paisagem/panorama.html",
    "experiencias/paisagem/panorama.js",
    "experiencias/paisagem/dados/movimento.json",
    "experiencias/paisagem/panorama/*",
    "experiencias/paisagem/sons/*",
    "modelos/escala-mesa.glb",
    "experiencias/mapa/index.html",
    "experiencias/mapa/escala.js",
    "experiencias/mapa/dados/*",
    "experiencias/mapa/media/**/*",
    "modelos/chuva-encosta.glb",
    "experiencias/chuva/index.html",
    "experiencias/chuva/chuva.js",
    "experiencias/chuva/media/**/*",
    "modelos/hu-parado.glb",
    "modelos/hu-rosto-*.webp",
    "modelos/gasometro.glb",
    "experiencias/sol/index.html",
    "experiencias/sol/sol.js",
    "experiencias/sol/etapas.js",
    "experiencias/sol/hu.js",
    "experiencias/sol/terra.js",
    "experiencias/sol/dados/*",
    "experiencias/sol/media/**/*",
    "vendor/three-0.170.0/LICENSE",
    "vendor/three-0.170.0/build/three.module.js",
    "vendor/three-0.170.0/addons/libs/draco/gltf/draco_decoder.wasm",
    "vendor/three-0.170.0/addons/libs/draco/gltf/draco_wasm_wrapper.js",
    "vendor/three-0.170.0/addons/libs/draco/gltf/draco_decoder.js",
]
# módulos do three.js importados pelas experiências; as dependências deles entram sozinhas
ADDONS = ["controls/OrbitControls.js", "loaders/GLTFLoader.js", "loaders/RGBELoader.js", "objects/Sky.js", "loaders/DRACOLoader.js"]


def addons_com_dependencias():
    base = WEB / "vendor/three-0.170.0/addons"
    feitos, fila = set(), list(ADDONS)
    while fila:
        rel = fila.pop()
        if rel in feitos:
            continue
        feitos.add(rel)
        texto = (base / rel).read_text(encoding="utf-8")
        for dep in re.findall(r"""from\s+['"](\.{1,2}/[^'"]+)['"]""", texto):
            fila.append(posixpath.normpath(posixpath.join(posixpath.dirname(rel), dep)))
    return [f"vendor/three-0.170.0/addons/{r}" for r in sorted(feitos)]


def main():
    if DESTINO.exists():
        shutil.rmtree(DESTINO)
    total = 0
    for padrao in ARQUIVOS + addons_com_dependencias():
        for origem in sorted(WEB.glob(padrao)):
            if not origem.is_file():
                continue
            alvo = DESTINO / origem.relative_to(WEB)
            alvo.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(origem, alvo)
            total += origem.stat().st_size
    print(f"{DESTINO}: {total / 1e6:.1f} MB")


if __name__ == "__main__":
    main()
