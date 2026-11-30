#!/bin/bash
# Roda todos os testes de servidor em tools/testes/ (só testes ficam nessa pasta).
# Saídas em tools/.saida/<teste>.txt. Sai com 1 se algum teste falhar (FAIL / RUIM) ou quebrar.
# Uso: bash tools/rodar-testes.sh [pasta-de-saida]
cd "$(dirname "$0")" || exit 2
OUT=${1:-.saida}; mkdir -p "$OUT"; rm -f "$OUT"/*.txt
quebrou=0
for t in testes/[!_]*.js; do n=$(basename "$t" .js); timeout 300 node "$t" > "$OUT/$n.txt" 2>&1 || { echo "QUEBROU: $n (veja $OUT/$n.txt)"; quebrou=$((quebrou+1)); }; done
ok=$(cat "$OUT"/*.txt | grep -c '^ok')
fail=$(grep -H '^FAIL' "$OUT"/*.txt)
ruim=$(grep -H '^RUIM' "$OUT"/*.txt)
[ -n "$fail" ] && echo "$fail"; [ -n "$ruim" ] && echo "$ruim"
nf=$( [ -n "$fail" ] && echo "$fail" | wc -l || echo 0 ); nr=$( [ -n "$ruim" ] && echo "$ruim" | wc -l || echo 0 )
echo "testes: $(ls testes/[!_]*.js | wc -l) | ok: $ok | FAIL: $nf | RUIM: $nr | quebraram: $quebrou"
[ "$nf" = 0 ] && [ "$nr" = 0 ] && [ "$quebrou" = 0 ]
