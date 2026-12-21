# Tarea 05 · Investigación sin trampas: elegir el código (pregunta 1) y adivinar (pregunta 2)

Actualizado: 2026-12-21 (tarea 00, s-20261221T005035-0942e798)
Precondición: tarea 02 LISTA · Disparo: automático (lanzador) · Prioridad: baja
Duración esperada: 120 min (tiempo de sesión; es larga: si no cabe, se suelta A MEDIAS y se continúa) · Banda de modelo:
ALTO · Encadenable con: —
Ficheros que toca: `investigacion/sin-trampas/` (código y datos de esta tarea), `docs/investigacion/sin-trampas.md`,
`docs/investigacion/sin-trampas.json`. Puede ir a la vez que la 03, la 04 o la 06.

La banda dice con qué modelo abrir la sesión (tabla en `reparto/proyecto.md`). **Este fichero es la fuente de la banda.**

## Antes de empezar
Protocolo entero en `reparto/proyecto.md`, «Protocolo común de cada tarea». Reclamo con `NN` = `05` y caducidad 240 min;
late cada 20-30 min y estira `caduca:` antes de cualquier cálculo largo. Lee **entero** `docs/reglas-originales.txt` y
`src/motor/LEEME.md`. Si existe `investigacion/sin-trampas/NOTAS.md`, una sesión anterior lo dejó a medias: empieza por ahí.

## Objetivo
Responder con rigor las preguntas 1 y 2 de Juan Luis, separando tres cosas que no se pueden mezclar: **lo demostrado**
(con la demostración), **lo calculado** (con parámetros, método y orden para reproducirlo) y **lo abierto** (conjeturas,
con la evidencia que las apoya). Y dejar a la 07 datos para el Laboratorio.

## Planteamiento (punto de partida de la coordinadora: compruébalo, no lo des por bueno)
- Conjunto de códigos válidos C (n cifras, base m, restricciones). Los intentos también están en C.
- **No es el Mastermind clásico de un solo jugador**: es una carrera simultánea. Gana quien necesita menos rondas; con
  las mismas, empate. Lo que importa no es la media de intentos sino P(gano) − P(pierdo), y eso depende de toda la
  distribución del número de rondas, no solo de la media ni del peor caso.
- Cada jugador ve los intentos del rival y las respuestas que él mismo da: sabe cuántos códigos le quedan posibles al
  rival. Hipótesis a estudiar: la estrategia óptima de adivinar **depende del estado del rival** (si el rival va a acertar
  seguro en la ronda siguiente, conviene jugarse un candidato compatible aunque informe menos).
- Pregunta 1 es un juego de suma cero entre la distribución del código y la estrategia del adivinador. Sin restricciones,
  el grupo de simetrías (permutar posiciones × permutar cifras) **no** actúa transitivamente sobre C (0000 y 0123 están
  en órbitas distintas), así que «uniforme» no es óptimo por simetría sin más: lo óptimo se puede buscar uniforme dentro de
  cada órbita, con pesos por órbita a calcular. Con restricciones, la simetría se rompe más.

## Qué hay que hacer
1. **Bibliografía comprobada**: lo que se sepa del valor óptimo en media (Koyama y Lai), en peor caso (Knuth), del juego
   de suma cero entre quien elige y quien adivina, y de Bulls and Cows. Cada referencia se comprueba (autor, año, título,
   resultado) con búsqueda web antes de citarla; lo que no se pueda comprobar no se cita, se dice que no se encontró.
2. **Cálculo exacto en casos pequeños** (código propio en `investigacion/sin-trampas/`, importando `src/motor/`): para
   varios (n, m) pequeños, con y sin alguna restricción, (a) la estrategia que minimiza la media y su distribución de
   rondas; (b) el valor de la carrera simultánea entre dos jugadores óptimos y entre óptimo y minimizador de la media; (c)
   la distribución óptima del código frente al mejor adivinador (juego matricial o equivalente; di qué resolvedor usas y
   compruébalo con un caso que se pueda hacer a mano). Di hasta dónde llega cada cálculo y cuánto tarda.
3. **4×10 y similares**: estimación con heurísticas y simulación (si la 03 ya está LISTA, `src/estrategias/`; si no,
   las tuyas), con intervalos de confianza.
4. **Documento** `docs/investigacion/sin-trampas.md`, en español y para Juan Luis (profesor de matemáticas: se puede ser
   técnico, pero cada sección empieza con la respuesta en dos líneas): Respuestas cortas a las preguntas 1 y 2 · Modelo ·
   Demostrado · Calculado (tablas; orden para reproducir cada una) · Abierto · Qué debería hacer el ordenador de la app ·
   Bibliografía comprobada.
5. **Datos** `docs/investigacion/sin-trampas.json`: `{"generado": fecha, "tablas": [{"id", "titulo", "columnas":
   [...], "filas": [[...]], "nota"}], "recomendaciones": {"elegirCodigo": "...", "adivinar": "..."}}`. Es lo que la 07
   pinta en el Laboratorio: tablas pequeñas (decenas de filas), nada de volcados.
6. Mientras trabajas, `investigacion/sin-trampas/NOTAS.md` con lo que vas sabiendo, por si la sesión se corta.

## Cómo saber que ha terminado
Existen `docs/investigacion/sin-trampas.md` (con las siete secciones) y `.json` (JSON válido: `node -e
"JSON.parse(require('fs').readFileSync('docs/investigacion/sin-trampas.json','utf8'))"`); cada cifra de las tablas sale de
un script de `investigacion/sin-trampas/` que se nombra junto a la tabla; `npm test` sigue en verde.

## Al terminar
Como en `proyecto.md`: `git add investigacion/sin-trampas docs/investigacion/sin-trampas.md
docs/investigacion/sin-trampas.json && git commit -m "Investigación sin trampas (tarea 05)"`, terminada con el hash, las
respuestas cortas a las preguntas 1 y 2 y **los hallazgos que pidan una decisión de Juan Luis** (p. ej. si cambiar lo
que hace el ordenador), `CERRADA`, tablón, commit de `hechos/` + `_ESTADO.md`, `push` si hay `origin`.

## Trampas conocidas
- El enlace de YouTube del texto es un vídeo de origami (comprobado el 2026-12-21): no se usa.
- Las pruebas de `investigacion/` no entran en `npm test` (`node --test tests/`); si escribes `*.test.js` aquí, se lanzan
  con `node --test investigacion/sin-trampas/`.
- Cálculos de más de 10 min: en segundo plano, con latidos; nunca resultados solo en `/tmp`.
- (s-20261221T113759-745833ef) `node --test investigacion/sin-trampas/` con la carpeta como ruta **falla en Node 26**
  («Cannot find module»): hay que pasar el patrón, `node --test "investigacion/sin-trampas/*.test.js"`.
- (ídem) Con la 04 y la 06 a la vez, la carga del Mac pasó de 100 y los cálculos exactos de 216 a 1296 códigos no
  acabaron en 20 min. Los casos de hasta ~160 códigos van en segundos; 4×10 con heurísticas, ~3 min (tabla de 100 MB).

## Prohibido
- Presentar como demostrado lo que solo se ha calculado, o como calculado lo que se ha estimado.
- Citar referencias sin comprobarlas.
- Tocar `src/`, `index.html`, `tests/` o los ficheros de la 06. Dependencias. `git add .`, `-A`, `commit -a`, `stash`,
  `reset --hard`.
