#!/bin/bash
# Roda todos os testes de servidor em tools/testes/ (só testes ficam nessa pasta).
# Saídas em tools/.saida/<teste>.txt. Sai com 1 se algum teste falhar (FAIL / RUIM) ou quebrar.
# Uso: bash tools/rodar-testes.sh [pasta-de-saida]     (P=3: quantos testes ao mesmo tempo; P=1 roda um por vez)
# 01/12: em paralelo; 02/12: no máximo 3 por padrão — com carga máxima por horas o PC desligou sozinho (Kernel-Power 41).
cd "$(dirname "$0")" || exit 2
node limpa-perfis.js 2>/dev/null   # perfis de navegador que os testes deixam na pasta temporária
OUT=${1:-.saida}; mkdir -p "$OUT"; rm -f "$OUT"/*.txt "$OUT"/*.quebrou
export OUT
ls testes/[!_]*.js | xargs -P "${P:-3}" -I{} bash -c 'n=$(basename "{}" .js); timeout 1200 node "{}" > "$OUT/$n.txt" 2>&1 || { echo "QUEBROU: $n (veja $OUT/$n.txt)"; touch "$OUT/$n.quebrou"; }'
quebrou=$(ls "$OUT"/*.quebrou 2>/dev/null | wc -l); rm -f "$OUT"/*.quebrou
ok=$(cat "$OUT"/*.txt | grep -c '^ok')
fail=$(grep -H '^FAIL' "$OUT"/*.txt)
ruim=$(grep -H '^RUIM' "$OUT"/*.txt)
[ -n "$fail" ] && echo "$fail"; [ -n "$ruim" ] && echo "$ruim"
nf=$( [ -n "$fail" ] && echo "$fail" | wc -l || echo 0 ); nr=$( [ -n "$ruim" ] && echo "$ruim" | wc -l || echo 0 )
echo "testes: $(ls testes/[!_]*.js | wc -l) | ok: $ok | FAIL: $nf | RUIM: $nr | quebraram: $quebrou"
[ "$nf" = 0 ] && [ "$nr" = 0 ] && [ "$quebrou" = 0 ]
