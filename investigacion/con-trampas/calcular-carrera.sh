#!/bin/zsh
# Rellena datos/carrera.jsonl (tabla-carrera.js; exacta solo en casos pequeños). Desde cualquier sitio:
#   zsh investigacion/con-trampas/calcular-carrera.sh
cd "$(dirname "$0")"
OUT=datos/carrera.jsonl
caso() { perl -e "alarm 900; exec @ARGV" node --max-old-space-size=8000 tabla-carrera.js "$@" 2>/dev/null >> $OUT; }
for c in "2 4" "2 6" "3 3" "3 4" "4 3" "4 4" "3 5"; do caso ${=c}; done
for c in "3 6" "4 5" "4 6"; do caso ${=c} sin-exacto; done
for R in '[{"tipo":"sin-repeticion"}]' '[{"tipo":"paridad-alterna"}]' '[{"tipo":"sin-consecutivas-iguales"}]'; do caso 4 6 $R sin-exacto; done
