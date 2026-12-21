# Tarea 04 · Interfaz de juego contra el ordenador

Actualizado: 2026-12-21 (tarea 00, s-20261221T005035-0942e798)
Precondición: tarea 03 LISTA · Disparo: automático (lanzador) · Prioridad: baja
Duración esperada: 90 min (tiempo de sesión) · Banda de modelo: MEDIO · Encadenable con: —
Ficheros que toca: `index.html`, `css/`, `src/ui/`, `herramientas/` (todo nuevo salvo `index.html`, que sustituye al
provisional de la 01). Puede ir a la vez que la 05 o la 06.

La banda dice con qué modelo abrir la sesión (tabla en `reparto/proyecto.md`). **Este fichero es la fuente de la banda.**

## Antes de empezar
Protocolo entero en `reparto/proyecto.md`, «Protocolo común de cada tarea». Reclamo con `NN` = `04` y caducidad 180 min;
late cada 20-30 min. Lee `src/motor/LEEME.md`, `src/estrategias/LEEME.md` y `docs/reglas-originales.txt`.

## Objetivo
Que Juan Luis pueda jugar en el navegador (ordenador o móvil) contra el ordenador, por rondas simultáneas, con las reglas
que elija y con o sin trampas en cada lado. En español y con su vocabulario: «código», «intento», «muertos», «heridos»,
«con trampas».

## Qué hay que hacer
1. **Configuración** (un panel antes de la partida, recordado en `localStorage` con la clave `mastermind.config`): `n` y
   `m` con los límites del motor; restricciones del catálogo con sus parámetros y su descripción (explica la diferencia
   entre las dos lecturas de «junto a una par, una impar»); para cada lado, si juega con trampas; estrategia del ordenador
   para adivinar (las de `ESTRATEGIAS`); si las respuestas del humano las calcula la app (tiene que dar su código) o las
   da él a mano; y el asistente encendido o apagado. Muestra cuántos códigos válidos hay con esas reglas.
2. **Partida**: dos columnas — «Tus intentos» (con las respuestas del ordenador) y «Intentos del ordenador» (con tus
   respuestas). Cada ronda: el humano escribe su intento (se rechaza, con el motivo, si no cumple las reglas), el
   ordenador calcula el suyo en el Worker, y se resuelven a la vez. Respuestas a mano: dos selectores de muertos y
   heridos; si son erróneas (código fijo) o incoherentes (con trampas), se rechazan con una explicación. Final:
   gana/pierde/empate, y se muestran los dos códigos (con trampas, el código al que quedó obligado o los que seguían
   siendo posibles).
3. **Asistente** (opcional): cuántos códigos siguen siendo posibles para ti y, si quiere verlo, cuántos le quedan al
   ordenador.
4. **Diseño**: sin bibliotecas; se ve bien a 390 px de ancho y en escritorio; cifras grandes y legibles; `lang="es"`.
   Deja un enlace o pestaña «Laboratorio» que diga «próximamente» (la 07 lo rellena).
5. **Autoprueba**: con `?autoprueba=1`, la página juega sola una partida corta (3×4, ordenador contra estrategia
   `aleatoria`, respuestas automáticas, y otra con trampas en el ordenador) y escribe `TODO OK` o `FALLO: …` en un
   `<pre id="autoprueba">`. `herramientas/comprobar-web.sh [url]` arranca `python3 -m http.server` en un puerto libre si
   no se le da URL, lanza Chrome sin cabeza con `--dump-dom` sobre `?autoprueba=1` y sale con código 0 solo si aparece
   `TODO OK`. Comprueba que detecta un fallo (rompe algo a propósito en una copia en `mktemp -d`, no en el repositorio).

## Cómo saber que ha terminado
`npm test` en verde; `bash herramientas/comprobar-web.sh` sale con 0 e imprime `TODO OK`; una partida jugada a mano por
ti en Chrome sin cabeza no hace falta, pero sí una captura (`--screenshot`) a 390×844 y a 1280×800 guardada en tu
`mktemp -d` y mirada (el Read de la imagen): di en la terminada qué viste.

## Al terminar
Como en `proyecto.md`: `git add index.html css src/ui herramientas && git commit -m "Interfaz de juego (tarea 04)"`,
terminada con hash, `CERRADA`, tablón, commit de `hechos/` + `_ESTADO.md`, `push` si hay `origin`.

## Trampas conocidas
- Desde `file://` no carga nada (módulos ES): siempre con servidor. Orden de Chrome sin cabeza probada: `proyecto.md`,
  «Trampas comunes».
- El Worker tarda en el primer intento de configuraciones grandes (4×10 o más): enseña «pensando…» y no bloquees la página.

- (04, 2026-12-21) `--dump-dom` con `--virtual-time-budget` no espera al Worker (corta antes o ni arranca): la comprobación usa el protocolo de depuración (`herramientas/leer-autoprueba.py`). Con la máquina cargada por otras sesiones Chrome tarda en arrancar; `comprobar-web.sh` reintenta.
- En 4×10 el primer intento con minimax tarda ~21 s (incidencia de la 06): ver la terminada de la 04.

## Prohibido
- Cambiar `src/motor/` o `src/estrategias/` (si falta algo, en `src/ui/` o propuesta en la terminada).
- Tocar `investigacion/`, `docs/investigacion/` o `README.md`. Bibliotecas o CDN. `git add .`, `-A`, `commit -a`,
  `stash`, `reset --hard`.
