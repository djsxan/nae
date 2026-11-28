#!/bin/bash
# Checagem antes de cada commit: sintaxe de todos os arquivos do jogo + funções globais duplicadas.
# Uso manual: bash tools/checar.sh   (o gancho tools/hooks/pre-commit roda sozinho; ative com
#   git config core.hooksPath tools/hooks)
cd "$(dirname "$0")/.." || exit 2
falhou=0
for f in js/*.js; do node --check "$f" || { echo "SINTAXE: $f"; falhou=1; }; done
node --expose-internals tools/dupfn.js || falhou=1
node tools/ganchos-check.js || falhou=1
[ $falhou = 0 ] && echo "checagem ok" || echo "CHECAGEM FALHOU"
exit $falhou
