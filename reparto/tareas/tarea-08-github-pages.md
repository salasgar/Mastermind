# Tarea 08 · Crear el repositorio en GitHub y publicar con Pages

Actualizado: 2026-12-21 (tarea 00, s-20261221T005035-0942e798)
Precondición: tarea 01 LISTA **y** firma A1 en `reparto/autorizaciones.md` · Disparo: automático (lanzador) · Prioridad: baja
Duración esperada: 15 min (tiempo de sesión) · Banda de modelo: BAJO · Encadenable con: — (se encadena tras la 01)
Ficheros que toca: ninguno del producto. Configura el remoto `origin` del repositorio local y los ajustes de GitHub.

La banda dice con qué modelo abrir la sesión (tabla en `reparto/proyecto.md`). **Este fichero es la fuente de la banda.**

## Antes de empezar
Protocolo entero en `reparto/proyecto.md`, «Protocolo común de cada tarea». Reclamo con `NN` = `08` y caducidad 45 min.
Comprueba la firma **en `reparto/autorizaciones.md`**: la línea `Firma y fecha:` de A1 tiene que estar rellena y decir
público con Pages (lo está desde el 2026-12-20). Si dijera «privado, sin Pages», crea el repositorio privado, sáltate los
pasos 3-4 y dilo en la terminada.

## Objetivo
Que el proyecto viva en `https://github.com/salasgar/Mastermind` y la web se vea en
`https://salasgar.github.io/Mastermind/`, como `salasgar/damas-poliedricas`.

## Qué hay que hacer (idempotente: mira antes qué existe)
Desde `/Users/salasgar/Documents/git/Mastermind/`:
1. `gh repo view salasgar/Mastermind` — si responde «Could not resolve to a Repository», no existe (así estaba el
   2026-12-21). Si existe, no lo crees otra vez: comprueba que `git remote -v` apunta a él y sigue en el paso 3.
2. `git status --short` sin nada tuyo pendiente; después
   `gh repo create salasgar/Mastermind --public --source=. --remote=origin --push --description "Juego de adivinar códigos (muertos y heridos) con reglas configurables y variante con trampas"`.
3. Pages desde `main`, raíz: `gh api -X POST repos/salasgar/Mastermind/pages -f 'source[branch]=main' -f 'source[path]=/'`
   (si ya estaba activo, responde 409: vale).
4. `gh repo edit salasgar/Mastermind --homepage https://salasgar.github.io/Mastermind/`
5. Espera la publicación con un bucle en segundo plano, como mucho 10 min:
   `until gh api repos/salasgar/Mastermind/pages --jq .status | grep -q built; do sleep 15; done` y luego
   `curl -sI https://salasgar.github.io/Mastermind/ | head -1` → `HTTP/2 200`.

## Cómo saber que ha terminado
`gh repo view salasgar/Mastermind --json visibility,homepageUrl` da `PUBLIC` y la URL; `gh api
repos/salasgar/Mastermind/pages --jq .status` da `built`; el `curl` da 200; `git status -sb` muestra `main...origin/main`
sin ahead.

## Al terminar
Como en `proyecto.md`. Aquí no hay commit de código: la terminada lleva la URL, el resultado de los tres comprobantes y la
hora. Tras el commit de tus `hechos/` + `_ESTADO.md`, `git push origin main`. Desde ahora **todas las tareas empujan**.

## Trampas conocidas
- Formato de Pages comprobado en `salasgar/damas-poliedricas` (`source: {branch: main, path: /}`, `build_type: legacy`).
  Las órdenes `gh repo create` y `POST …/pages` no se pudieron ensayar sin crear el repositorio; si fallan, anota aquí el
  error exacto y lo que funcionó.
- `.nojekyll` lo pone la 01; sin él, Jekyll ignora `reparto/_ESTADO.md` y similares (no importa para la web, sí para el ruido).

## Prohibido
- Cambiar la visibilidad o los ajustes de cualquier otro repositorio. `git push --force`. Firmar en `autorizaciones.md`.
- Crear el repositorio sin la firma A1 rellena.
