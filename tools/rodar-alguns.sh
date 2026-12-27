#!/bin/bash
# roda só os testes pedidos, P por vez, e resume; uso: P=4 bash tools/rodar-alguns.sh a.js b.js
cd "$(dirname "$0")/.."; mkdir -p tools/.saida/alg; rm -f tools/.saida/alg/*
printf '%s\n' "$@" | xargs -P ${P:-4} -I{} sh -c 'timeout 1200 node tools/testes/{} > tools/.saida/alg/{}.txt 2>&1 || echo "FAIL QUEBROU {}" >> tools/.saida/alg/{}.txt'
echo "ok: $(cat tools/.saida/alg/*.txt | grep -c '^ok')"; grep -H "FAIL" tools/.saida/alg/*.txt | sed 's/.*alg.//' | cut -c1-260
