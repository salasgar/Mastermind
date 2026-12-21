# FICHA DEL PROYECTO — Mastermind (reparto MM)

Este fichero **no se regenera nunca**. Guarda lo que el tablón (`_ESTADO.md`) no puede guardar. Montado el 2026-12-20
por la sesión `s-20261219T233128-46398eb8` («MM Coordinadora (montaje mínimo)»), a petición de Juan Luis.

## Qué es

Un proyecto **personal** de Juan Luis, sin relación con el instituto ni con ningún otro repositorio: una aplicación web
para jugar al juego de adivinar códigos («muertos y heridos») con reglas configurables, con su variante «con trampas»,
y para investigar las tres preguntas que él plantea. Todo está en **`docs/reglas-originales.txt`** (copia literal del
texto que dejó, «Reglas del juego de adivinar códigos.txt»): **se lee entero antes de cualquier tarea**. Ese fichero no se edita nunca.

Resumen del texto, para orientarse (manda el original):
- Dos jugadores; cada uno tiene un código de **n cifras en base m** (típico: 4 cifras en base 10). Se admiten cifras
  repetidas y ceros a la izquierda (el ejemplo usa 0093).
- Reglas adicionales opcionales sobre los códigos válidos (ejemplos suyos: junto a una cifra par siempre va una impar;
  no hay dos cifras consecutivas iguales; al menos dos cifras se diferencian en más de 7).
- Cada ronda, **los dos intentan a la vez**; cada uno responde al intento del otro con **muertos** (cifras en su sitio)
  y **heridos** (de las restantes, las que están en el código en otro sitio, contando cada cifra como mucho tantas
  veces como aparece en el código). Gana quien acierta primero; si aciertan los dos en la misma ronda, empate.
- **Modificación con trampas**: un jugador puede no fijar su código y dar cualquier respuesta, siempre que todas sus
  respuestas sean compatibles entre sí con al menos un código válido; cuando solo queda uno, queda obligado a él.
- **Preguntas**: (1) ¿estrategia óptima para elegir el código sin trampas?; (2) ¿estrategia óptima para adivinar sin
  trampas?; (3) lo mismo con trampas (estrategia para elegir las respuestas que más dificulten al rival).
- Al final del texto hay un enlace de YouTube (`https://youtu.be/PLJjugYdGJ0`). Las sesiones no pueden ver vídeos: si
  hace falta, se intenta leer su título y descripción; si no se puede, se dice y se sigue.
  **Comprobado el 2026-12-21 por la tarea 00** (oEmbed de YouTube): es «OCTAEDRO ESTRELLADO - origami modular - tutorial
  paso a paso», del canal VICTORIGAMI. No tiene que ver con el juego; parece pegado por error. **Ninguna tarea lo usa.**
- Una regla del texto que es fácil pasar por alto: **los intentos también tienen que cumplir las reglas** («escribiendo un
  posible código que cumpla las reglas prefijadas»). Las estrategias solo pueden proponer códigos válidos.

## Rutas

| Qué | Dónde |
|---|---|
| Repositorio (y directorio de trabajo de las sesiones) | `/Users/salasgar/Documents/git/Mastermind/` |
| Este reparto | `/Users/salasgar/Documents/git/Mastermind/reparto/` |
| **`hechos/` (la verdad)** | `reparto/hechos/` (en disco, dentro del repo) |
| Tablón | `reparto/_ESTADO.md` (vista derivada) |
| Fichas de tarea | `reparto/tareas/` |
| Salidas que no son código | `reparto/salidas/NN-<nombre>/` |
| Texto original de Juan Luis | `docs/reglas-originales.txt` (solo lectura) |
| GitHub (lo crea la tarea 08, con la firma A1) | `https://github.com/salasgar/Mastermind` · web, si es público: `https://salasgar.github.io/Mastermind/` |

Una sola máquina (el Mac de Juan Luis), disco local: `mv` y `rm` funcionan, pero **nada se borra**: lo que sobre va a
`reparto/_papelera/` (no se comitea).

## Bandas de modelo

Copiado de la skill `reparto` (`referencias/modelos.md`, comprobado el 2026-12-08) y cotejado el 2026-12-20 con
`por_defecto_banda` de `~/.claude/lanzador/config.json`.

| Banda | Modelo | Esfuerzo | Para qué |
|---|---|---|---|
| ALTO | Opus 5.5 | Alto | Investigación matemática (preguntas 1-3): razonamiento largo, resultados que hay que poder demostrar |
| MEDIO | Sonnet 5.5 | Medio | Programar el motor, las estrategias y la interfaz con la especificación de la ficha |
| BAJO | Haiku 5.5 | Medio | Crear el repositorio y la publicación: mecánico y fácil de comprobar |

## Prioridad

**Baja** (Juan Luis, 2026-12-20): fila `MM` de `~/.claude/lanzador/config.json`. El lanzador solo abre sesiones de este
reparto cuando sobra cuota según la curva semanal. Ninguna ficha lleva plazo.

## Git en este repositorio

- Las sesiones trabajan **en el árbol principal**, en `main`, sin worktrees: el reparto es casi en serie y como mucho
  van dos sesiones a la vez con ficheros disjuntos (ver «Ficheros que toca» de cada ficha).
- Comitear **con rutas explícitas**: `git commit -m "…" -- ruta1 ruta2` o `git add ruta1 ruta2 && git commit -m "…"` en
  la misma orden. Nunca `git add .`, `-A`, `commit -a`, `stash` ni `reset --hard`: el índice es compartido.
- Después de comitear, `git push origin main` (desde que exista el remoto, tarea 08; antes, solo commit local). Si se rechaza: `git pull --rebase
  origin main` y otra vez `push`; si el rebase choca con algo ajeno, no se fuerza: se anota en `hechos/incidencias/`.
- `reparto/hechos/` funciona **en disco**: los reclamos no hace falta comitearlos uno a uno. Al cerrar una tarea se
  comitean, con rutas explícitas, la terminada, el reclamo propio, el tablón y la ficha si se tocó.
- Mensajes de commit en español. Al final, la línea de atribución que indique el entorno de la sesión.

## Decisiones de reparto que conviene no rediscutir

Tomadas por la coordinadora al montar (Juan Luis delega lo técnico: decidir y explicar). Si él dice otra cosa, manda él.

- **Todo vive en `~/Documents/git/Mastermind`** (Juan Luis, 2026-12-20): no hay carpeta ni ficha en el árbol de
  proyectos; la que había se borró a petición suya.
- **Visibilidad del repositorio: la decide Juan Luis** en `autorizaciones.md` (A1). La propuesta es público y con
  GitHub Pages, como sus otros juegos (`damas-poliedricas`, `Ajedrez-triangular`, `Hero-Quest`). Solo la tarea 08
  (crear el repositorio en GitHub y publicar) espera a esa firma; todo lo demás trabaja en local y sube cuando exista el
  remoto.
- **Sin dependencias ni paso de compilación**: HTML + CSS + JavaScript con módulos ES, servido tal cual por Pages desde
  la raíz de `main`. Cálculos pesados en un **Web Worker** para no congelar la página. Pruebas con `node --test`
  (Node 26 en el Mac; `package.json` con `"type": "module"` y `"test": "node --test tests/"`). **Cambiado por la 00 el
  2026-12-21**: sin la ruta, `node --test` recoge también todos los `*.test.js` de `investigacion/`, que pueden tardar
  minutos (comprobado). Las pruebas de la investigación se lanzan aparte con `node --test investigacion/`.
- **La interfaz, en español** y con su vocabulario: «muertos» y «heridos», «código», «intento», «con trampas».
- **Alcance de la aplicación**: (a) jugar contra el ordenador por rondas simultáneas, con o sin trampas por cada lado;
  (b) un asistente opcional que dice cuántos códigos siguen siendo posibles; (c) un «Laboratorio» con los resultados
  de la investigación y simulaciones ordenador contra ordenador. Dos humanos en el mismo dispositivo: fuera de esta
  tanda (se puede añadir después con una ficha nueva).
- **Reglas adicionales: catálogo cerrado** de tipos de restricción con parámetros (las tres de su texto y unas pocas
  más), no un lenguaje de expresiones: un evaluador de expresiones libres es mucho trabajo y un riesgo para poco uso.
  Añadir un tipo nuevo es añadir una entrada al catálogo del motor.
- **Investigación separada en dos tareas** (sin trampas / con trampas) porque escriben ficheros distintos y pueden ir a
  la vez; el resultado son documentos en `docs/investigacion/` con lo demostrado, lo calculado y lo que queda abierto,
  bien separados. Lo que se calcula por fuerza bruta se calcula de verdad en casos pequeños y se dice hasta dónde llega.
- **Avisos a Juan Luis**: es un proyecto personal, así que **nada por `correo.py`** (va a su cuenta del instituto). La
  tarea final le deja una notificación de macOS (la misma orden `osascript` que usa `avisar()` en
  `~/.claude/lanzador/lanzador.py`) y el resumen en el README. **Cambiado por la 00 el 2026-12-21**: ya no se escribe en
  `~/.claude/lanzador/pendientes-contigo.md`, porque el lanzador lo reescribe entero en cada pasada
  (`escribir_manuales()`) y la línea se perdería en minutos. El lanzador, además, ya avisa cuando acaba cada sesión.

### Corte (tarea 00, 2026-12-21)

| # | Tarea | Banda | Duración | Precondición | Ficheros que toca |
|---|---|---|---|---|---|
| 01 | Esqueleto local | BAJO | 15 min | — | `package.json`, `README.md`, `.gitignore`, `.nojekyll`, `index.html`, `tests/esqueleto.test.js` |
| 02 | Motor | MEDIO | 45 min | 01 | `src/motor/`, `tests/motor-*.test.js` |
| 03 | Estrategias, Worker y simulador | MEDIO | 60 min | 02 | `src/estrategias/`, `src/trabajador.js`, `tests/estrategias-*.test.js` |
| 04 | Interfaz de juego | MEDIO | 90 min | 03 | `index.html`, `css/`, `src/ui/`, `herramientas/` |
| 05 | Investigación sin trampas (preguntas 1-2) | ALTO | 120 min | 02 | `investigacion/sin-trampas/`, `docs/investigacion/sin-trampas.*` |
| 06 | Investigación con trampas (pregunta 3) | ALTO | 90 min | 02 | `investigacion/con-trampas/`, `docs/investigacion/con-trampas.*` |
| 07 | Laboratorio, README final y aviso | MEDIO | 60 min | 04, 05, 06, 08 | `index.html`, `css/`, `src/ui/`, `herramientas/`, `README.md`; `src/estrategias/` solo si la investigación lo pide |
| 08 | GitHub y Pages | BAJO | 15 min | 01 y firma A1 | ningún fichero del producto: remoto, ajustes de GitHub |

Por qué así, para no rediscutirlo:
- **05 y 06 dependen solo de la 02**, no de la 03: calculan con el motor y escriben su propio código en `investigacion/`,
  así que pueden ir en paralelo con la 03 y la 04. Si quieren comparar con las estrategias de la 03 y aún no está, comparan
  con las suyas.
- **La 07 espera a la 08** para comprobar la web publicada y dar la dirección en el aviso. La 08 solo necesita la 01 y
  la firma A1, que está puesta desde el 2026-12-20: sale pronto.
- **Encadenable: 01+08** (BAJO, cortas, la 08 solo espera a la 01). Ninguna otra: las MEDIO van en serie (02→03→04) y la
  siguiente es más larga que la anterior; las ALTO son largas.
- **Las restricciones del texto, en catálogo** (decisión ya tomada arriba). «Junto a una cifra par siempre debe ir una
  impar» es ambiguo: el catálogo trae las dos lecturas, `sin-dos-pares-seguidas` (cada par solo tiene vecinas impares) y
  `paridad-alterna` (además, ninguna impar junto a otra impar), y la interfaz explica la diferencia.
- **Sesiones a la vez**: como mucho 2 (`max_a_la_vez`). Combinaciones sin ficheros comunes: 02 con 08; 03 con 05 o 06;
  04 con 05 o 06; 05 con 06. La 07 va sola al final.

## Trampas comunes (comprobadas el 2026-12-21 en este Mac)

- **Los módulos ES no cargan desde `file://`** en Chrome (la página se queda sin ejecutar nada y sin error visible):
  probar siempre con servidor, `python3 -m http.server 8765 --bind 127.0.0.1` desde la raíz del repositorio. Con
  servidor, Chrome sin cabeza ejecuta módulos y un `Worker` de tipo `module` (probado).
- Chrome sin cabeza (probado): `"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new
  --disable-gpu --no-first-run --disable-extensions --user-data-dir=$(mktemp -d) --virtual-time-budget=5000
  --dump-dom "http://127.0.0.1:8765/index.html"`.
- `sleep` largo en primer plano lo bloquea el entorno: se lanza en segundo plano (`run_in_background`) o con un bucle
  `until …; do sleep 2; done`.
- `node --test` sin ruta recoge todo `**/*.test.js` del repositorio, `investigacion/` incluida (ver arriba).
- Fechas: `date -u -v+90M +%Y-%m-%dT%H:%M:%SZ` (BSD, macOS). `shuf` no existe en macOS.

## Protocolo común de cada tarea (las fichas lo resumen; aquí está entero)

**Antes de empezar**, desde `/Users/salasgar/Documents/git/Mastermind/reparto/`: lee `_ESTADO.md`, lista `hechos/`
(reclamos, terminadas, fallos, reabiertas, sustituidas) y comprueba la precondición en `hechos/terminadas/`, no en el
tablón; `date -u`. Reclama con el sid generado en el mismo comando (la caducidad, `2 ×` la duración de la ficha, mínimo
45 min; `<CAD>` en minutos):
```
cd /Users/salasgar/Documents/git/Mastermind/reparto && sid="s-$(date -u +%Y%m%dT%H%M%S)-$(head -c4 /dev/urandom | od -An -tx1 | tr -d ' \n')"; printf 'sesión: %s\ntarea: NN\nabierto: %s\ncaduca: %s\n' "$sid" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$(date -u -v+<CAD>M +%Y-%m-%dT%H:%M:%SZ)" > "hechos/reclamos/NN--$sid.md"; echo "$sid"
```
Después `sleep 30 && ls hechos/reclamos/` (en segundo plano). Si hay otro reclamo vivo de la misma tarea con `abierto:`
anterior (o igual y sid menor), añade `CEDIDA` al tuyo y para. Uno caducado se releva con `releva a: <sid>` en el tuyo
(el suyo no se toca) y se mira con `git status` y `git log` qué dejó. Si ganas, regenera `_ESTADO.md` entero (todas las
filas contra `hechos/` y `date -u`; Banda y Encadenable copiadas de las fichas; leyenda de bandas de aquí) y sigue
hasta cerrar o soltar, sin terminar el turno para pedir confirmación. A tu reclamo solo se añade (`>>`): latidos
`- $(date -u +%H:%M:%SZ) <qué haces>` y, antes de algo largo, una línea `caduca:` nueva.

**Al terminar**, por este orden: pruebas en verde (`npm test`) → commit del código, solo los ficheros que declara la
ficha, con rutas explícitas (sale el hash) → `hechos/terminadas/NN--<sid>.md` con qué se hizo, el hash, el resultado de
las pruebas, la hora y la duración real → `CERRADA` en el reclamo → incidencias si las hubo → regenerar `_ESTADO.md`
entero → trampas nuevas a la ficha → un commit con rutas explícitas de tus ficheros de `hechos/`, `_ESTADO.md` y la
ficha → `git push origin main` si existe `origin` (`git remote` lo dice) → foto del momento (EN CURSO · LIBRES ·
BLOQUEADAS) y frases de arranque solo para las LIBRES, una por sesión que quepa a la vez, con el nombre delante.

**Si paras sin terminar**: `hechos/fallos/NN--<sid>.md` con hasta dónde llegaste y una línea `parada por: sesión
agotada` (o `avería`, o `mal cortada` con la ruta de la incidencia), y `ABANDONADA` en el reclamo. Lo que esté a medias
y funcione se comitea; lo que no, se deja sin comitear y se dice en el fallo.

**Una decisión que dure** (una API pública distinta de la que fija la ficha, un formato de datos, quitar algo del
alcance) no la toma una tarea MEDIO o BAJO: se entrega como propuesta en la terminada, o se para con el latido
`BLOQUEADA por decisión`.

## Frase de arranque para una sesión nueva

> `MM T<NN> (<BANDA>)` — Trabaja en el reparto de `/Users/salasgar/Documents/git/Mastermind/reparto/`.
> He abierto esta sesión con un modelo de banda <BANDA> (<modelo>, esfuerzo <esfuerzo>), y el
> nombre de esta sesión es el que encabeza este mensaje. Lee `reparto/proyecto.md`, `docs/reglas-originales.txt` y
> `reparto/_ESTADO.md`, lista la carpeta `reparto/hechos/`, reclama la tarea NN siguiendo el protocolo del tablón, dime
> en tu primer mensaje qué tarea has reclamado —o por qué no has podido— y con qué identificador de sesión, y
> sigue con ella hasta cerrarla o soltarla sin esperar confirmación.

**Quien cierre o suelte una tarea repite las frases**, solo para las tareas LIBRES en ese momento, con la foto delante
(EN CURSO · LIBRES · BLOQUEADAS).

## Nombres de sesión

Abreviatura: **`MM`**. Una tarea, `MM T<NN> (<BANDA>)`; una cadena, `MM T<NN>+T<MM> (<BANDA>)`; quien monta o coordina,
`MM Coordinadora T<rango> (ALTO)`.

## Automatismos activos

Solo el lanzador (`~/.claude/lanzador/`, fila `MM` de `config.json`, prioridad baja, `max_a_la_vez` 2). Ningún cron ni
launchd propio.
