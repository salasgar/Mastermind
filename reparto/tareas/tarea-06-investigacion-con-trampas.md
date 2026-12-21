# Tarea 06 · Investigación con trampas (pregunta 3)

Actualizado: 2026-12-21 (tarea 00, s-20261221T005035-0942e798)
Precondición: tarea 02 LISTA · Disparo: automático (lanzador) · Prioridad: baja
Duración esperada: 90 min (tiempo de sesión; si no cabe, se suelta A MEDIAS y se continúa) · Banda de modelo: ALTO ·
Encadenable con: —
Ficheros que toca: `investigacion/con-trampas/`, `docs/investigacion/con-trampas.md`, `docs/investigacion/con-trampas.json`.
Puede ir a la vez que la 03, la 04 o la 05.

La banda dice con qué modelo abrir la sesión (tabla en `reparto/proyecto.md`). **Este fichero es la fuente de la banda.**

## Antes de empezar
Protocolo entero en `reparto/proyecto.md`, «Protocolo común de cada tarea». Reclamo con `NN` = `06` y caducidad 180 min;
late cada 20-30 min y estira antes de cálculos largos. Lee **entero** `docs/reglas-originales.txt` (sobre todo «Mi
modificación del juego») y `src/motor/LEEME.md`. Si existe `investigacion/con-trampas/NOTAS.md`, empieza por ahí.

## Objetivo
Responder la pregunta 3: cómo adivinar contra un rival que hace trampas y cómo elegir las respuestas que más le
dificulten al rival reducir las posibilidades. Con la misma separación que la 05: demostrado / calculado / abierto.

## Planteamiento (punto de partida: compruébalo)
- Quien hace trampas es un **adversario adaptativo** limitado a respuestas coherentes con algún código válido: responde
  después de ver el intento. Hipótesis: el número de rondas que necesita un adivinador frente al mejor tramposo es el
  **valor minimax** del árbol de juego (el peor caso de Knuth en 4×6 sería exactamente esto), y aleatorizar no ayuda al
  adivinador. Demuéstralo o di dónde falla.
- La respuesta tramposa óptima no es necesariamente la que deja más candidatos (lo que hace la heurística
  `max-candidatos` de la 03): es la que deja el subconjunto con mayor valor minimax. Cuantifica cuánto pierde la
  heurística en casos pequeños.
- En la carrera: si los dos hacen trampas y juegan bien, y las reglas son las mismas para los dos, ¿la partida está
  decidida (empate)? Si solo uno hace trampas, ¿cuánta ventaja saca? Calcula P(gana), P(empate) en casos pequeños.
- Los intentos deben ser códigos válidos; con restricciones, el valor puede cambiar mucho: inclúyelo.

## Qué hay que hacer
1. Bibliografía comprobada sobre Mastermind adversario / peor caso (Knuth; resultados de peor caso óptimo en otros
   tamaños; «Bulls and Cows» si aplica). Igual que en la 05: lo que no se comprueba no se cita.
2. Cálculo exacto del valor minimax con intentos en C (código propio en `investigacion/con-trampas/`, con memoización por
   conjunto de candidatos y poda) en tantos (n, m) como quepan, con y sin alguna restricción; tiempo de cada caso.
3. Comparar la respuesta tramposa óptima con `max-candidatos`; describir una estrategia tramposa practicable para la app
   (calculable en el navegador en menos de 1 s por respuesta en 4×10) y medir cuánto se acerca a la óptima.
4. Documento `docs/investigacion/con-trampas.md` con las mismas siete secciones que la 05 (Respuestas cortas · Modelo ·
   Demostrado · Calculado · Abierto · Qué debería hacer el ordenador de la app · Bibliografía comprobada).
5. Datos `docs/investigacion/con-trampas.json` con el mismo esquema que la 05: `{"generado", "tablas": [{"id",
   "titulo", "columnas", "filas", "nota"}], "recomendaciones": {"responderConTrampas": "...", "adivinarContraTrampas":
   "..."}}`.
6. `investigacion/con-trampas/NOTAS.md` mientras trabajas.

## Cómo saber que ha terminado
Los dos ficheros de `docs/investigacion/` existen, el JSON es válido (mismo `node -e` que la 05 con su ruta), cada tabla
nombra el script que la produce, `npm test` sigue en verde.

## Al terminar
Como en `proyecto.md`: `git add investigacion/con-trampas docs/investigacion/con-trampas.md
docs/investigacion/con-trampas.json && git commit -m "Investigación con trampas (tarea 06)"`, terminada con hash,
respuesta corta a la pregunta 3 y hallazgos que pidan decisión, `CERRADA`, tablón, commit de `hechos/` + `_ESTADO.md`,
`push` si hay `origin`.

## Trampas conocidas
- Las de la 05 (YouTube irrelevante; `investigacion/` fuera de `npm test`; cálculos largos en segundo plano con latidos).
- El minimax exacto explota rápido: 4×6 sin restricciones es asequible con memoización; 4×10 probablemente no. Di el límite.
- (Añadido por la 06, s-20261221T113800-cc517ae1.) Medido: 4×6 sale en ~3 s y 4×8 en ~15 s con simetría en la raíz;
  sin ella, 3×7 no terminaba en 5 min. 4×9, 4×10, 3×10, 5×5 y 6×4 no terminan en 10 min con JavaScript; de 4×10 solo
  sale «un par solo junto a impares» (4,5 min).
- `node --test investigacion/con-trampas/` (carpeta sola) falla en Node 26: hay que pasar el patrón entre comillas,
  `node --test "investigacion/con-trampas/*.test.js"`.
- En zsh, `${(z)…}` con `${(Q)…}` se come las comillas de un JSON pasado como argumento: escribir cada caso a mano.
- No editar un guion de shell mientras corre en segundo plano: zsh lo lee por trozos.

## Prohibido
- Lo mismo que la 05: no mezclar demostrado, calculado y estimado; no citar sin comprobar.
- Tocar `src/`, `index.html`, `tests/` o los ficheros de la 05. Dependencias. `git add .`, `-A`, `commit -a`, `stash`,
  `reset --hard`.
