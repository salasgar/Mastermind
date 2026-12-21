# Tarea 07 · Laboratorio, README final, comprobación de la web y aviso a Juan Luis

Actualizado: 2026-12-21 (tarea 00, s-20261221T005035-0942e798)
Precondición: tareas 04, 05, 06 y 08 LISTAS · Disparo: automático (lanzador) · Prioridad: baja
Duración esperada: 60 min (tiempo de sesión) · Banda de modelo: MEDIO · Encadenable con: —
Ficheros que toca: `index.html`, `css/`, `src/ui/`, `herramientas/`, `README.md`; `src/estrategias/` solo en el caso del
paso 3. Va sola: es la última.

La banda dice con qué modelo abrir la sesión (tabla en `reparto/proyecto.md`). **Este fichero es la fuente de la banda.**

## Antes de empezar
Protocolo entero en `reparto/proyecto.md`, «Protocolo común de cada tarea». Reclamo con `NN` = `07` y caducidad 120 min.
Lee las terminadas de 04, 05, 06 y 08 en `reparto/hechos/terminadas/`, `docs/investigacion/sin-trampas.md` y
`con-trampas.md` (al menos sus «Respuestas cortas» y «Qué debería hacer el ordenador»), y `src/ui/`.

## Objetivo
Cerrar el proyecto: que la web enseñe lo investigado y deje simular, que el README lo cuente, que la versión publicada
funcione y que Juan Luis se entere.

## Qué hay que hacer
1. **Laboratorio** (la pestaña que la 04 dejó en «próximamente»): carga `docs/investigacion/sin-trampas.json` y
   `con-trampas.json` con `fetch` y pinta sus tablas y recomendaciones, con un enlace a cada `.md` en GitHub
   (`https://github.com/salasgar/Mastermind/blob/main/docs/investigacion/…`). Debajo, un simulador ordenador contra
   ordenador: configuración (n, m, restricciones), estrategia y trampas de cada lado, número de partidas, semilla;
   corre en el Worker (`orden: 'simular'`) con barra de progreso y enseña victorias, empates y el histograma de rondas
   (barras en HTML/CSS o SVG, sin bibliotecas).
2. Amplía la autoprueba de la 04 (`?autoprueba=1`) para que cubra el Laboratorio: tablas cargadas y una simulación de 20
   partidas en 3×4.
3. **Solo si 05 o 06 recomiendan** en su JSON (`recomendaciones`) un cambio concreto del ordenador que sea barato
   (≤ 30 min, en `src/estrategias/`, con su prueba en `tests/estrategias-*.test.js`), hazlo y añádelo como estrategia
   nueva del catálogo, sin quitar las que hay. Si es más que eso, no lo hagas: escríbelo en la terminada como propuesta
   de ficha nueva para Juan Luis.
4. **README final**: qué es y enlace a la web; cómo se juega (con el ejemplo 0093/4556 del texto); la variante con
   trampas; las restricciones del catálogo; las respuestas cortas a las tres preguntas, con enlace a los dos documentos;
   cómo probar (`npm test`, `bash herramientas/comprobar-web.sh`) y verlo en local; que el texto original es
   `docs/reglas-originales.txt`.
5. **Comprobaciones**: `npm test` en verde; `bash herramientas/comprobar-web.sh` en local da `TODO OK`; después del
   `push`, espera a que Pages publique (`gh api repos/salasgar/Mastermind/pages/builds/latest --jq .status` hasta
   `built`, bucle en segundo plano, como mucho 10 min) y `bash herramientas/comprobar-web.sh
   https://salasgar.github.io/Mastermind/` da `TODO OK`. Capturas a 390×844 y 1280×800 del Laboratorio, miradas.
6. **Aviso** (nunca `correo.py`: va a su cuenta del instituto). Notificación de macOS, la misma orden que `avisar()` de
   `~/.claude/lanzador/lanzador.py`:
   `osascript -e 'display notification "La web y la investigación están listas: salasgar.github.io/Mastermind" with title "Mastermind" sound name "Glass"'`.
   No escribas en `~/.claude/lanzador/pendientes-contigo.md`: el lanzador lo reescribe en cada pasada.

## Cómo saber que ha terminado
Los dos `comprobar-web.sh` (local y publicado) salen con 0; `npm test` en verde; README con las seis partes del paso 4.

## Al terminar
Como en `proyecto.md`: commit con rutas explícitas de lo que hayas tocado de la lista de arriba (`git add index.html css
src/ui herramientas README.md [src/estrategias tests/estrategias-…] && git commit -m "Laboratorio, README y cierre
(tarea 07)"`), `push`, comprobación publicada, terminada con hash y resultados, `CERRADA`, tablón (todo LISTA), commit de
`hechos/` + `_ESTADO.md`, `push`, notificación. En el mensaje final: las respuestas cortas a las tres preguntas y las
propuestas de fichas nuevas, si las hay (p. ej. dos humanos en el mismo dispositivo, que quedó fuera de esta tanda).

## Trampas conocidas
- Desde `file://` no carga nada: con servidor. `fetch` de los JSON también necesita servidor.
- La orden `osascript` no se ensayó al montar (eran la 1 de la madrugada); la usa el lanzador a diario.

## Prohibido
- Tocar `src/motor/`, `investigacion/` o `docs/investigacion/` (son de 02, 05 y 06; si hay un error, `hechos/reabiertas/`
  no lo escribes tú: anótalo como hallazgo en la terminada).
- `correo.py`. Bibliotecas o CDN. `git add .`, `-A`, `commit -a`, `stash`, `reset --hard`, `push --force`.
