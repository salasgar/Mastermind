# Estrategias, Worker y simulador (`src/estrategias/`, `src/trabajador.js`)

Módulos ES puros (sin DOM). Se importa todo desde `src/estrategias/index.js`. Usan la API de `src/motor/`.
Historial = `[{intento, muertos, heridos}]`, como en el motor: para adivinar es el de las respuestas que **el rival** ha dado a
mis intentos (`partida.jugadores[rival].historial`); para responder con trampas, el de **mis** respuestas (`partida.jugadores[yo].historial`).

- `crearAzar(semilla)` → función sin argumentos que da números en [0,1) (mulberry32). Misma semilla, misma secuencia.
- `ESTRATEGIAS`: `{adivinar, trampas, elegirCodigo}`, cada uno con nombre → descripción en español.
- `elegirIntento(config, historial, {estrategia = 'minimax', azar, presupuesto = 2e7})` → código válido (array).
  Estrategias: `aleatoria`, `minimax` (Knuth), `entropia`. Desempate: antes los candidatos (compatibles con el historial) y
  luego el índice menor. Si solo queda un candidato, lo devuelve. Los intentos siempre son códigos válidos.
  **Presupuesto**: si `intentos × candidatos` supera `presupuesto` (evaluaciones de `respuesta`), se evalúan solo
  `floor(presupuesto / candidatos)` intentos: primero los candidatos (todos, o una muestra al azar si no caben) y el resto de
  plazas, una muestra al azar de los demás códigos válidos. En ese caso el resultado depende de `azar` y no se memoiza.
  Sin muestreo, el resultado es determinista y se memoiza por historial (máx. 50.000 entradas).
- `elegirCodigo(config, azar)` → uniforme entre los válidos.
- `responderConTrampas(config, historialPropio, intento, {estrategia = 'max-candidatos', azar})` → `{muertos, heridos}`
  coherente con el historial propio; la respuesta que deja más códigos posibles (empate al azar); `n` muertos solo si es la única.
- `simular({config, A: {estrategia, trampas, presupuesto}, B: {...}, partidas, semilla, alAvanzar(hechas, total)})` →
  `{rondas, ganaA, ganaB, empates, mediaRondasA, mediaRondasB}`. `rondas` es un histograma `{duraciónDeLaPartida: veces}`;
  `mediaRondasX` es la media de rondas que X necesitó para acertar, solo en las partidas en que X acertó (`null` si nunca).
  Con `trampas: true` el jugador no fija código y responde con `responderConTrampas`; sin trampas elige código con `elegirCodigo`.
- `contarPosibles(config, historial)` → cuántos códigos siguen siendo posibles.

## Worker (`src/trabajador.js`)
`new Worker(new URL('./trabajador.js', import.meta.url), {type: 'module'})` (desde `src/ui/`; ajusta la ruta relativa).
Mensaje: `{id, orden, datos}`. Respuesta: `{id, resultado}`, `{id, error}` o, durante `simular`, `{id, progreso: {hechas, total}}`.
`config` va como `{n, m, restricciones}` (el Worker llama a `crearConfig`). `semilla` es opcional (por defecto, la hora).

| `orden` | `datos` | `resultado` |
|---|---|---|
| `elegirIntento` | `{config, historial, estrategia, semilla, presupuesto}` | código (array) |
| `elegirCodigo` | `{config, semilla}` | código (array) |
| `responderConTrampas` | `{config, historial, intento, estrategia, semilla}` | `{muertos, heridos}` |
| `contarPosibles` | `{config, historial}` | número |
| `simular` | `{config, A, B, partidas, semilla}` | el de `simular` |

Medidas (4×6, sin restricciones, `minimax`, primer intento 0011, los 1296 códigos): media 4,4761 intentos, máximo 5 (Knuth: 4,476).
