#!/bin/zsh
# Rellena datos/politicas.jsonl (comparar-politicas.js en varios casos, tope de tiempo por caso). Desde cualquier sitio:
#   zsh investigacion/con-trampas/calcular-politicas.sh [segundos-por-caso]
cd "$(dirname "$0")"
TOPE=${1:-600}
OUT=datos/politicas.jsonl
caso() {
  local r
  r=$(perl -e "alarm $TOPE; exec @ARGV" node --max-old-space-size=8000 comparar-politicas.js "$@" 2>/dev/null)
  if [[ -n "$r" ]]; then echo "$r" >> $OUT; else echo "{\"n\":$1,\"m\":$2,\"restricciones\":${3:-[]},\"nota\":\"no termina en ${TOPE} s\"}" >> $OUT; fi
}
for c in "3 2" "5 2" "2 4" "2 6" "2 8" "2 10" "3 3" "3 4" "3 5" "3 6" "3 7" "4 3" "4 4" "4 5" "4 6"; do caso ${=c}; done
for R in '[{"tipo":"sin-repeticion"}]' '[{"tipo":"sin-consecutivas-iguales"}]' '[{"tipo":"paridad-alterna"}]' '[{"tipo":"sin-dos-pares-seguidas"}]'; do caso 4 6 $R; caso 3 6 $R; done
