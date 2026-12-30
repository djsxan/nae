#!/bin/bash
# Refaz a Enciclopédia inteira a partir do jogo (toda versão, depois de mudar VERSION). Desenhos novos: node tools/wiki/fotos-wiki.js
cd "$(dirname "$0")/../.." || exit 2
VER=$(grep -o "VERSION = 'v[0-9.]*'" js/config.js | grep -o "[0-9.]*[0-9]") && export VER && node tools/guia/mkguia.js && node tools/wiki/extrai.js && node tools/wiki/mkwiki.js && node tools/numeros.js
