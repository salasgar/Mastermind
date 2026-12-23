# TABLÓN DE ESTADO — Mastermind (reparto MM)

**VISTA DERIVADA. No se edita a mano y no es la fuente de verdad.** La verdad está en la carpeta `hechos/`: un fichero
por hecho, cada uno con el identificador de la sesión que lo escribió en el nombre. Si la tabla de abajo contradice a
`hechos/`, gana `hechos/` y este tablón hay que regenerarlo entero. Reclamar una tarea **no** es escribir aquí: es
escribir un fichero propio en `hechos/reclamos/`; si este fichero está reservado por otra sesión cuando te toque
regenerarlo, no esperes —tu reclamo ya vale— y regenera cuando puedas. Este párrafo se copia tal cual en cada regeneración.

Ficha del proyecto —rutas, decisiones, protocolo común, frase de arranque—: `proyecto.md`
Autorizaciones firmadas: `autorizaciones.md`
Ninguno de los dos se regenera nunca; este fichero sí, entero.

Regenerado: 2026-12-23T12:28:40Z · por la sesión s-20261223T122354-d1bef200 (al cerrar la 07)

## Antes de hacer nada

0. Lee `proyecto.md`: rutas, reglas de git de este repositorio y el **«Protocolo común de cada tarea»**, con la orden
   exacta para reclamar.
1. Lee este fichero entero.
2. **Lista `hechos/reclamos/`, `hechos/terminadas/`, `hechos/reabiertas/`, `hechos/sustituidas/` y
   `hechos/fallos/`**: la carpeta manda sobre esta tabla. Cuando haya varios rastros de una tarea, gana el más reciente
   por su fecha interna. Las precondiciones se comprueban en `hechos/terminadas/`; las firmas, en `autorizaciones.md`.
3. `date -u`. Toda hora que escribas la genera el comando (`$(date -u …)`).
4. Genera tu sid **en el mismo comando que escribe tu reclamo**
   (`sid="s-$(date -u +%Y%m%dT%H%M%S)-$(head -c4 /dev/urandom | od -An -tx1 | tr -d ' \n')"`) y léelo después del
   nombre de ese fichero, nunca de un fichero de nombre fijo.
5. Reclama: reclamo, `sleep 30 && ls hechos/reclamos/` (en segundo plano: el entorno bloquea `sleep` en primer
   plano), y cede (`CEDIDA`) si otra sesión llegó antes. Si la frase de arranque te nombra una tarea o cadena, esa reclamas.
6. Si ganas, **regenera este tablón entero** y **sigue con la tarea hasta cerrarla o soltarla; no termines el turno para
   pedir confirmación**. Si no hay tarea libre de tu banda, dilo —qué está vivo y cuándo caduca— y para.

El protocolo completo está en la skill `reparto`, `referencias/concurrencia.md`. Lo esencial: cada sesión escribe solo
ficheros con su sid en el nombre, a los de `hechos/` solo se añade (`>>`), nadie edita el fichero de nadie, y este
tablón se regenera a partir de los demás.

## Reglas de operación

0. **Coge una tarea de la banda con la que te han abierto** (la dice la frase de arranque).
1. **Una sesión, una tarea, reclamada.** `caduca:` = `2 ×` la duración de la ficha, mínimo 45 min. Gana el reclamo
   de `abierto:` más antiguo; si empatan, el sid menor. Campos `sesión:`, `tarea:`, `abierto:`, `caduca:`; cierre en
   línea propia que empieza por `CERRADA`, `CEDIDA` o `ABANDONADA`.
2. **Reclamo vivo**: último `caduca:` en el futuro, sin línea de cierre y sin que otro lo nombre en `releva a:`. Uno
   caducado es RELEVABLE: se toma con `releva a: <sid>` en el reclamo propio; el ajeno no se toca.
3. **Estira la caducidad antes de una operación larga** y late mientras dura. Tras cualquier pausa, antes de escribir:
   `date -u`, tu reclamo y las líneas `releva a:`; si te han relevado, `ABANDONADA (relevado)` y no toques nada.
4. **Cada sesión escribe solo lo suyo**; a `hechos/` solo se añade.
5. **Cada ficha declara los ficheros que toca; dos tareas que compartan uno no van en paralelo.** Commits con rutas
   explícitas (`git commit -m "…" -- rutas` o `git add rutas && git commit …` en la misma orden); nunca `git add .`,
   `-A`, `commit -a`, `stash` ni `reset --hard`: el índice es compartido. Orden de cierre: pruebas en verde → commit
   del código → terminada con el hash, `CERRADA`, tablón, ficha → commit de tus `hechos/`, `_ESTADO.md` y la ficha →
   `push` si existe `origin`.
6. **Idempotencia**: antes de actuar, mira qué hay hecho (`git log`, `git status`) y continúa desde ahí.
7. **Nada se borra**: lo que sobre va a `_papelera/`. Nada irreversible sin firma en `autorizaciones.md`.
8. **Si una tarea falla o se queda a medias**: `hechos/fallos/NN--<sid>.md` con una línea `parada por: sesión
   agotada` (A MEDIAS), `avería` (FALLIDA) o `mal cortada` (MAL CORTADA, con la ruta de la incidencia), y
   `ABANDONADA` en el reclamo. Choques, en `hechos/incidencias/<sid>.md`.
9. **Un cierre en falso se anula con `hechos/reabiertas/`, no se borra. Una tarea mal cortada no se renumera.**
10. **No modificar nunca** `docs/reglas-originales.txt` ni `autorizaciones.md`.
11. **Encadena solo en verde** (sin señales de sesión larga; tarea libre de tu banda, corta, sin esperas). Si no, cierra,
    da la foto (EN CURSO · LIBRES · BLOQUEADAS) y las frases de arranque solo para las LIBRES, y para.
12. **Quien monta o coordina no reclama ni escribe código.**

## Tabla de tareas

LISTA si el rastro más reciente es una terminada; EN CURSO con reclamo vivo; RELEVABLE con reclamo caducado sin cierre
ni relevo; A MEDIAS / FALLIDA / MAL CORTADA según la línea `parada por:` del fallo; REABIERTA, SUSTITUIDA según su
fichero; BLOQUEADA si falta una precondición; PENDIENTE en lo demás. «Banda» y «Encadenable con» se copian de las fichas.

| # | Tarea | Fichero | Precondición | Duración | Banda | Encadenable con | Ficheros que toca | Estado | Reclamo vivo (sid · caduca) |
|---|---|---|---|---|---|---|---|---|---|
| 00 | Montar el reparto | tareas/tarea-00-montar-reparto.md | — | 60 min | ALTO | — | `reparto/` | LISTA | |
| 01 | Esqueleto local | tareas/tarea-01-esqueleto.md | 00 LISTA | 15 min | BAJO | 08 | `package.json`, `README.md`, `.gitignore`, `.nojekyll`, `index.html`, `tests/esqueleto.test.js` | LISTA | |
| 02 | Motor | tareas/tarea-02-motor.md | 01 LISTA | 45 min | MEDIO | — | `src/motor/`, `tests/motor-*.test.js` | LISTA | |
| 03 | Estrategias, Worker y simulador | tareas/tarea-03-estrategias.md | 02 LISTA | 60 min | MEDIO | — | `src/estrategias/`, `src/trabajador.js`, `tests/estrategias-*.test.js` | LISTA | |
| 04 | Interfaz de juego | tareas/tarea-04-interfaz.md | 03 LISTA | 90 min | MEDIO | — | `index.html`, `css/`, `src/ui/`, `herramientas/` | LISTA | |
| 05 | Investigación sin trampas (preguntas 1-2) | tareas/tarea-05-investigacion-sin-trampas.md | 02 LISTA | 120 min | ALTO | — | `investigacion/sin-trampas/`, `docs/investigacion/sin-trampas.*` | LISTA | |
| 06 | Investigación con trampas (pregunta 3) | tareas/tarea-06-investigacion-con-trampas.md | 02 LISTA | 90 min | ALTO | — | `investigacion/con-trampas/`, `docs/investigacion/con-trampas.*` | LISTA | |
| 07 | Laboratorio, README final y aviso | tareas/tarea-07-laboratorio-y-cierre.md | 04, 05, 06, 08 LISTAS | 60 min | MEDIO | — | `index.html`, `css/`, `src/ui/`, `herramientas/`, `README.md` (+ `src/estrategias/` si procede) | LISTA | |
| 08 | GitHub y Pages | tareas/tarea-08-github-pages.md | 01 LISTA y firma A1 (mírala en `autorizaciones.md`) | 15 min | BAJO | — (va tras la 01) | ninguno del producto (remoto y ajustes de GitHub) | LISTA | |

Bandas hoy (de `proyecto.md`, comprobado el 2026-12-08): ALTO = Opus 5.5, esfuerzo Alto · MEDIO = Sonnet 5.5, esfuerzo
Medio · BAJO = Haiku 5.5, esfuerzo Medio.

## Registro de finalizaciones

Derivado de `hechos/terminadas/`. Una línea por fichero, más reciente arriba.

- LISTA · tarea 07 · 2026-12-23 12:28 · s-20261223T122354-d1bef200 · commit fd3c6ee · npm test en verde (19 pruebas) y comprobar-web.sh local y publicado TODO OK · reparto/hechos/terminadas/
- LISTA · tarea 06 · 2026-12-21 12:32 · s-20261221T113800-cc517ae1 · commit 75ece6b · npm test en verde (14 pruebas) + 7 de investigacion/con-trampas · reparto/hechos/terminadas/
- LISTA · tarea 04 · 2026-12-21 12:23 · s-20261221T113800-b1a1e203 · commit 7b6432d · npm test en verde (14 pruebas) y comprobar-web.sh TODO OK · reparto/hechos/terminadas/
- LISTA · tarea 05 · 2026-12-21 12:20 · s-20261221T113759-745833ef · commit c518e9f · npm test en verde (14 pruebas) + 11 de investigacion/sin-trampas · reparto/hechos/terminadas/
- LISTA · tarea 08 · 2026-12-21 11:38 · s-20261221T113806-1fca76b5 · sin commit de código (GitHub y Pages ya estaban; comprobado) · reparto/hechos/terminadas/
- LISTA · tarea 03 · 2026-12-21 10:55 · s-20261221T104539-187c3ba8 · commit f31975c · npm test en verde (14 pruebas) · reparto/hechos/terminadas/
- LISTA · tarea 02 · 2026-12-21 10:30 · s-20261221T102601-791bb9c7 · commit 5bf9927 · npm test en verde (9 pruebas) · reparto/hechos/terminadas/
- LISTA · tarea 01 · 2026-12-21 09:47 · s-20261221T094546-8543b32b · commit 0688f79 · npm test en verde (1 prueba) · reparto/hechos/terminadas/
- LISTA · tarea 00 · 2026-12-21 00:58 · s-20261221T005035-0942e798 · 8 fichas nuevas (01-08), proyecto.md completado, git init · reparto/tareas/

## Incidencias de coordinación

Derivado de `hechos/incidencias/`.

- s-20261221T113800-cc517ae1 (tarea 06), 12:21Z · hallazgo para la 04 y la 07, no un choque: `elegirIntento` tarda 21,5 s en la primera ronda de 4×10; propuesta de `dos-pasos` y de minimax contra tramposos · reparto/hechos/incidencias/s-20261221T113800-cc517ae1.md

Los automatismos activos y las rutas del proyecto están en `proyecto.md`, no aquí.
