# Tarea 03 · Estrategias del ordenador, Web Worker y simulador

Actualizado: 2026-12-21 (tarea 00, s-20261221T005035-0942e798)
Precondición: tarea 02 LISTA · Disparo: automático (lanzador) · Prioridad: baja
Duración esperada: 60 min (tiempo de sesión) · Banda de modelo: MEDIO · Encadenable con: —
Ficheros que toca: `src/estrategias/` (todo lo de dentro, incluido `src/estrategias/LEEME.md`), `src/trabajador.js`,
`tests/estrategias-*.test.js`. Puede ir a la vez que la 05 o la 06 (no comparten ficheros).

La banda dice con qué modelo abrir la sesión (tabla en `reparto/proyecto.md`). **Este fichero es la fuente de la banda.**

## Antes de empezar
Protocolo entero en `reparto/proyecto.md`, «Protocolo común de cada tarea». Reclamo con `NN` = `03` y caducidad 120 min.
Lee `src/motor/LEEME.md` (la API de la 02) y `docs/reglas-originales.txt`.

## Objetivo
Que el ordenador sepa jugar (elegir código, adivinar, responder con trampas) sin congelar la página, y que se puedan
simular muchas partidas ordenador contra ordenador para la interfaz (04) y el Laboratorio (07).

## Qué hay que hacer
Módulos ES puros (sin DOM) en `src/estrategias/`, con `index.js` y un catálogo `ESTRATEGIAS` con nombre y descripción en
español de cada una. Toda aleatoriedad pasa por un generador con semilla (`crearAzar(semilla)`, p. ej. mulberry32):
mismas semillas, mismas partidas.
1. **Adivinar** — `elegirIntento(config, historial, {estrategia, azar, presupuesto})`. Los intentos tienen que ser
   **códigos válidos** (regla del texto). Estrategias: `aleatoria` (un candidato compatible al azar); `minimax` (Knuth:
   el intento cuya peor clase de respuesta es más pequeña; desempate: preferir candidatos compatibles y después el
   índice menor); `entropia` (máxima entropía de la partición; mismo desempate). Si `intentos × candidatos` supera
   `presupuesto` (por defecto 2·10⁷ evaluaciones de `respuesta`), se evalúan todos los candidatos que quepan más una
   muestra al azar del resto de códigos válidos; dilo en `LEEME.md`.
2. **Elegir código** — `elegirCodigo(config, azar)`: uniforme entre los válidos. (La investigación 05 puede recomendar
   otra cosa; la integra la 07.)
3. **Responder con trampas** — `responderConTrampas(config, historialPropio, intento, {estrategia, azar})`, estrategia
   `max-candidatos`: entre las respuestas coherentes, la que deja más códigos posibles; desempate al azar; `n` muertos
   solo si es la única coherente. Nunca devuelve una respuesta incoherente.
4. **Simulador** — `simular({config, A: {estrategia, trampas}, B: {...}, partidas, semilla, alAvanzar})` usando
   `crearPartida`/`jugarRonda` del motor → `{rondas: histograma, ganaA, ganaB, empates, mediaRondasA, mediaRondasB}`.
5. **Worker** — `src/trabajador.js` (`new Worker(new URL('./trabajador.js', import.meta.url), {type: 'module'})`):
   mensajes `{id, orden, datos}` con `orden` ∈ `elegirIntento | elegirCodigo | responderConTrampas | simular |
   contarPosibles`; responde `{id, resultado}` o `{id, error}`; durante `simular`, `{id, progreso}`. `src/estrategias/LEEME.md`
   lo documenta.

Pruebas en `tests/estrategias-*.test.js`:
1. `minimax` en 4×6 sin restricciones, primer intento 0011, contra los 1296 códigos: **ninguna partida pasa de 5
   intentos** (resultado de Knuth, 1977). Memoiza el árbol por historial para que tarde menos de 60 s; anota la media.
2. Ninguna estrategia propone un intento que incumpla las reglas (3×6 con `sin-consecutivas-iguales`, 200 partidas).
3. `responderConTrampas` nunca deja el historial incoherente y solo da `n` muertos cuando es forzoso (300 rondas al azar).
4. `simular` con la misma semilla da el mismo resultado dos veces; los recuentos suman `partidas`.
5. El Worker: con `python3 -m http.server 8765 --bind 127.0.0.1` y Chrome sin cabeza (orden en `proyecto.md`, «Trampas
   comunes») sobre una página de prueba temporal fuera del repositorio o en tu `mktemp -d`, una orden `simular` responde.
   No hace falta que esta prueba quede en `npm test`; di en la terminada que se hizo y cómo.

## Cómo saber que ha terminado
`npm test` en verde (motor + estrategias); la media de `minimax` en 4×6 anotada en la terminada (Knuth da 4,476 con su
desempate; una diferencia pequeña por el desempate es normal, una grande es un error).

## Al terminar
Como en `proyecto.md`: `git add src/estrategias src/trabajador.js tests/estrategias-*.test.js && git commit -m
"Estrategias, Worker y simulador (tarea 03)"`, terminada con hash y medias, `CERRADA`, tablón (pasa a PENDIENTE la 04),
commit de `hechos/` + `_ESTADO.md`, `push` si hay `origin`.

## Trampas conocidas
- Los módulos y los Worker de tipo `module` no cargan desde `file://`: siempre con servidor (comprobado el 2026-12-21).
- `minimax` en 4×10 sin muestreo son 10⁸ evaluaciones en el primer intento: por eso el presupuesto.

- Chrome sin cabeza con Worker: `--virtual-time-budget` no espera al cálculo del Worker (solo a la red), así que las órdenes largas parecen no responder. Prueba corta: `contarPosibles` sí responde. Comprobar `simular` con la interfaz real. En macOS no hay `timeout` ni `sed -i` sin sufijo (tarea 03, 2026-12-21).

## Prohibido
- Cambiar la API de `src/motor/` (es de la 02): si hace falta algo, añádelo en `src/estrategias/` o proponlo en la terminada.
- Tocar `index.html`, `src/ui/`, `investigacion/`. Dependencias. `git add .`, `-A`, `commit -a`, `stash`, `reset --hard`.
