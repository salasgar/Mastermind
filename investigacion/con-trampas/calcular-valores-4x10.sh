#!/bin/zsh
# Casos grandes (4×9, 4×10) en paralelo, cada uno con su tope de tiempo. Añade a datos/valores.jsonl:
#   zsh investigacion/con-trampas/calcular-valores-4x10.sh [segundos-por-caso]
cd "$(dirname "$0")"
TOPE=${1:-600}
OUT=datos/valores.jsonl
caso() {
  local r
  r=$(perl -e "alarm $TOPE; exec @ARGV" node --max-old-space-size=8000 valor.js "$@" 2>/dev/null)
  if [[ -n "$r" ]]; then echo "$r" >> $OUT; else echo "{\"n\":$1,\"m\":$2,\"restricciones\":${3:-[]},\"intentos\":\"${4:-válidos}\",\"V\":null,\"nota\":\"no termina en ${TOPE} s\"}" >> $OUT; fi
}
SR='[{"tipo":"sin-repeticion"}]'
PA='[{"tipo":"paridad-alterna"}]'
DP='[{"tipo":"sin-dos-pares-seguidas"}]'
D7='[{"tipo":"diferencia-minima","k":7}]'
caso 4 9 &
caso 4 10 &
for R in $SR $PA $DP $D7; do caso 4 10 $R & caso 4 10 $R libres & done
wait
