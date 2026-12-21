#!/bin/zsh
# Casos con restricciones fuertes, donde exigir intentos válidos sí cambia V. Añade a datos/valores.jsonl:
#   zsh investigacion/con-trampas/calcular-valores-extra.sh
cd "$(dirname "$0")"
OUT=datos/valores.jsonl
for R in '[{"tipo":"sin-repeticion"}]' '[{"tipo":"paridad-alterna"}]'; do
  for L in "" libres; do node valor.js 4 4 $R $L >> $OUT; done
done
caso() { node valor.js "$@" >> $OUT; node valor.js "$@" libres >> $OUT; }
caso 3 4 '[{"tipo":"sin-repeticion"}]'
caso 3 5 '[{"tipo":"diferencia-minima","k":3}]'
caso 4 5 '[{"tipo":"diferencia-minima","k":3}]'
caso 3 6 '[{"tipo":"diferencia-minima","k":4}]'
caso 4 6 '[{"tipo":"diferencia-minima","k":4}]'
