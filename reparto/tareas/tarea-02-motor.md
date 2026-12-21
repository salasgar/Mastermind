# Tarea 02 · Motor del juego (códigos, muertos y heridos, restricciones, partida)

Actualizado: 2026-12-21 (tarea 00, s-20261221T005035-0942e798)
Precondición: tarea 01 LISTA · Disparo: automático (lanzador) · Prioridad: baja
Duración esperada: 45 min (tiempo de sesión) · Banda de modelo: MEDIO · Encadenable con: —
Ficheros que toca: `src/motor/` (todo lo de dentro, incluido `src/motor/LEEME.md`), `tests/motor-*.test.js`

La banda dice con qué modelo abrir la sesión (tabla en `reparto/proyecto.md`). **Este fichero es la fuente de la banda.**

## Antes de empezar
Protocolo entero en `reparto/proyecto.md`, «Protocolo común de cada tarea». Reclamo con `NN` = `02` y caducidad 90 min.
Lee `docs/reglas-originales.txt` entero. Idempotencia: si `src/motor/` ya tiene algo, `git log -- src/motor` y continúa.

## Objetivo
Un motor puro (sin DOM, funciona en Node, en la página y en un Worker) que todas las demás tareas importan: la 03
(estrategias), la 04 (interfaz) y las de investigación 05 y 06. **La API de abajo es el contrato**: se puede añadir, no
cambiar nombres ni formas sin decirlo en la terminada como propuesta.

## Qué hay que hacer
Módulos ES en `src/motor/`, con `index.js` que lo reexporta todo. Contrato mínimo:
- **Configuración**: `crearConfig({n, m, restricciones = []})` valida y devuelve un objeto congelado. Límites: `2 ≤ m ≤
  16`, `1 ≤ n ≤ 8`, `m ** n ≤ 1_000_000`; fuera de ellos, `Error` con mensaje en español.
- **Códigos**: un código es un array de enteros `0…m-1` de longitud `n` (ceros a la izquierda y repeticiones
  permitidos salvo restricción). `codigoATexto(c)` usa `0-9` y `A-F`; `textoACodigo(t, config)` acepta minúsculas y
  lanza `Error` si no vale. Para recorrer rápido, `indiceDe(c, m)` / `codigoDe(i, n, m)` (índice en base m).
- **Respuesta**: `respuesta(intento, codigo)` → `{muertos, heridos}` (heridos: de las no muertas, mínimo de apariciones de
  cada cifra; ver el ejemplo del texto). `claveRespuesta({muertos, heridos}, n)` = `muertos * (n + 1) + heridos`, para
  particiones. Tiene que ser rápida: sin asignar memoria en el bucle (contadores reutilizados de tamaño 16).
- **Catálogo de restricciones** (`src/motor/restricciones.js`), cada una `{tipo, ...parámetros}` con nombre y
  descripción en español para la interfaz:
  `sin-repeticion`; `sin-consecutivas-iguales`; `sin-dos-pares-seguidas` y `paridad-alterna` (las dos lecturas de «junto
  a una cifra par siempre debe ir una cifra impar»: la primera solo prohíbe par junto a par, la segunda exige alternar);
  `diferencia-minima {k}` (hay dos cifras en posiciones distintas cuya diferencia es mayor que `k`; el texto pone k = 7);
  `max-repeticiones {r}` (ninguna cifra aparece más de r veces). La paridad es la del valor de la cifra.
  `cumple(codigo, config)`; añadir un tipo nuevo es añadir una entrada al catálogo.
- **Conjuntos**: `codigosValidos(config)` (cacheado por configuración), `filtrar(candidatos, historial)` con `historial =
  [{intento, muertos, heridos}]`, `posibles(config, historial)`, `esCoherente(config, historial)` (existe al menos un
  código válido compatible: es la regla de las trampas).
- **Partida por rondas simultáneas** (`src/motor/partida.js`): `crearPartida(config, {A: {codigo} | {trampas: true}, B:
  …})`; `jugarRonda(partida, {intentoA, intentoB, respuestaA?, respuestaB?})`. `respuestaX` es la que da el jugador X al
  intento del rival. Para quien tiene código fijo se calcula (y si se da a mano, se comprueba y se rechaza la errónea);
  para quien juega con trampas es obligatoria y se rechaza si deja su historial incoherente; si con ella solo queda un
  código posible, ese pasa a ser su código. Los intentos que no cumplen las reglas se rechazan. Acierta quien recibe `n`
  muertos; tras la ronda, `estado` ∈ `en-juego | gana-A | gana-B | empate`. Errores con mensaje en español.
- `src/motor/LEEME.md`: la API en una página, para las tareas 03-07.

Pruebas en `tests/motor-*.test.js` (obligatorias, además de las que veas):
1. El ejemplo del texto: A tiene 0093 y B 4556; `respuesta([4,5,6,7],[4,5,5,6])` → 2 muertos y 1 herido;
   `respuesta([9,2,0,9],[0,0,9,3])` → 0 muertos y 2 heridos.
2. Recuentos: 4×10 sin restricciones = 10000; 4×6 = 1296; 4×10 `sin-repeticion` = 5040; 4×6 `sin-consecutivas-iguales`
   = 6·5³ = 750. Calcula por fuerza bruta los demás tipos en 3×4 y compáralos con un conteo independiente en la prueba.
3. Simetría de `respuesta` (`respuesta(a,b)` = `respuesta(b,a)`) en 2000 pares al azar de 5×8, y `muertos + heridos ≤ n`.
4. Trampas: una secuencia de respuestas incoherente se rechaza; cuando solo queda un código, queda fijado; empate cuando
   los dos aciertan en la misma ronda.
5. Rendimiento: `filtrar` de los 10000 códigos de 4×10 con 3 intentos en menos de 200 ms.

## Cómo saber que ha terminado
`npm test` en verde con las 5 pruebas de arriba (y las del esqueleto); `src/motor/LEEME.md` existe y nombra cada función
exportada por `src/motor/index.js`.

## Al terminar
Como en `proyecto.md`: `git add src/motor tests/motor-*.test.js && git commit -m "Motor del juego (tarea 02)"`, terminada
con el hash y el recuento de pruebas, `CERRADA`, tablón (pasan a PENDIENTE la 03, la 05 y la 06), commit de `hechos/` +
`_ESTADO.md`, `push` si hay `origin`.

## Trampas conocidas
- Los módulos no cargan desde `file://`: si pruebas en el navegador, con `python3 -m http.server`.

## Prohibido
- Dependencias, DOM o `window` dentro de `src/motor/`. Tocar `index.html`, `src/estrategias/` o `investigacion/`.
- Un lenguaje de expresiones para las reglas: es catálogo cerrado (decisión de `proyecto.md`).
- `git add .`, `-A`, `commit -a`, `stash`, `reset --hard`.
