#!/bin/zsh
# Rellena datos/valores.jsonl con V para muchos casos (cada uno con tope de tiempo). Desde la raíz del repo:
#   zsh investigacion/con-trampas/calcular-valores.sh [segundos-por-caso]
cd "$(dirname "$0")"
TOPE=${1:-600}
OUT=datos/valores.jsonl
caso() {
  local r
  r=$(perl -e "alarm $TOPE; exec @ARGV" node --max-old-space-size=8000 valor.js "$@" 2>/dev/null)
  if [[ -n "$r" ]]; then echo "$r" >> $OUT; else echo "{\"n\":$1,\"m\":$2,\"restricciones\":${3:-[]},\"intentos\":\"${4:-válidos}\",\"V\":null,\"nota\":\"no termina en ${TOPE} s\"}" >> $OUT; fi
  tail -1 $OUT
}
SR='[{"tipo":"sin-repeticion"}]'
SC='[{"tipo":"sin-consecutivas-iguales"}]'
PA='[{"tipo":"paridad-alterna"}]'
DP='[{"tipo":"sin-dos-pares-seguidas"}]'
R2='[{"tipo":"max-repeticiones","r":2}]'
for m in 2 3 4 5 6 7 8 9 10; do caso 2 $m; done
for m in 2 3 4 5 6 7 8 9 10; do caso 3 $m; done
for m in 2 3 4 5 6 7 8; do caso 4 $m; done
for m in 2 3 4 5; do caso 5 $m; done
for m in 2 3 4; do caso 6 $m; done
for R in $SR $SC $PA $DP $R2 '[{"tipo":"diferencia-minima","k":3}]'; do caso 4 6 $R; caso 4 6 $R libres; done
for R in $SR $SC $PA $DP; do caso 3 6 $R; caso 3 6 $R libres; done
# Los casos de 4×9 y 4×10 están en calcular-valores-4x10.sh (en paralelo).
