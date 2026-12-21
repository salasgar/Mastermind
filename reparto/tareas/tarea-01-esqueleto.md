# Tarea 01 · Esqueleto local del repositorio

Actualizado: 2026-12-21 (tarea 00, s-20261221T005035-0942e798)
Precondición: tarea 00 LISTA · Disparo: automático (lanzador) · Prioridad: baja
Duración esperada: 15 min (tiempo de sesión) · Banda de modelo: BAJO · Encadenable con: 08
Ficheros que toca: `package.json`, `README.md`, `.gitignore`, `.nojekyll`, `index.html`, `tests/esqueleto.test.js` (todos
nuevos, en la raíz de `/Users/salasgar/Documents/git/Mastermind/`)

La banda dice con qué modelo abrir la sesión (tabla en `reparto/proyecto.md`). **Este fichero es la fuente de la banda.**

## Antes de empezar
Protocolo entero en `reparto/proyecto.md`, «Protocolo común de cada tarea». Reclamo con `NN` = `01` y caducidad 45 min;
`sleep 30 && ls hechos/reclamos/` en segundo plano; si ganas, regenera `_ESTADO.md` entero y sigue sin pedir confirmación.
Idempotencia: si alguno de los ficheros ya existe, léelo y complétalo; no lo pises a ciegas.

## Objetivo
Dejar la raíz lista para que las demás tareas solo añadan código: proyecto sin dependencias, pruebas con `npm test`,
nada de Jekyll en GitHub Pages.

## Qué hay que hacer
1. `package.json`: `{"name": "mastermind", "version": "0.1.0", "private": true, "type": "module", "description":
   "Juego de adivinar códigos (muertos y heridos) con reglas configurables y variante con trampas", "scripts": {"test":
   "node --test tests/"}}`. **Sin dependencias.** La ruta `tests/` es a propósito (ver `proyecto.md`, «Decisiones»).
2. `.gitignore`: `.DS_Store`, `.claude/`, `node_modules/`, `reparto/_papelera/`, `*.log`.
3. `.nojekyll` vacío (Pages sirve la raíz tal cual; sin él, Jekyll ignora rutas que empiezan por `_`).
4. `index.html` provisional: `<!doctype html>`, `lang="es"`, `<meta charset="utf-8">`, viewport, título «Mastermind —
   muertos y heridos», un `<h1>` y un párrafo «En construcción». Lo sustituye la tarea 04.
5. `README.md` corto, en español: qué es (dos jugadores, códigos de n cifras en base m, muertos y heridos, variante con
   trampas; remite a `docs/reglas-originales.txt`), cómo probar (`npm test`), cómo verlo en local (`python3 -m
   http.server 8765 --bind 127.0.0.1` y abrir `http://127.0.0.1:8765/`; desde `file://` no funciona), y que el reparto de
   trabajo está en `reparto/`. La 07 lo completa.
6. `tests/esqueleto.test.js`: una prueba con `node:test` que lee `package.json` y comprueba `type === "module"`.
7. `npm test` en verde.

## Cómo saber que ha terminado
Existen los 6 ficheros; `npm test` dice `ℹ pass 1` y `ℹ fail 0`; `git log --oneline -- package.json` muestra tu commit.

## Al terminar
Como en `proyecto.md`: commit con rutas explícitas (`git add package.json README.md .gitignore .nojekyll index.html
tests/esqueleto.test.js && git commit -m "Esqueleto del proyecto (tarea 01)"`), terminada con el hash, `CERRADA`,
tablón, commit de tus `hechos/` + `_ESTADO.md` (+ esta ficha si la tocas), `push` solo si `git remote` muestra `origin`.
**Si estás en verde, encadena la 08** (misma banda, corta; su precondición es esta): reclamo nuevo, protocolo entero otra vez.

## Trampas conocidas
- `node --test` sin ruta recogería `investigacion/**/*.test.js`: por eso `"test": "node --test tests/"`.

## Prohibido
- Añadir dependencias, `node_modules`, empaquetadores o un paso de compilación.
- `git add .`, `-A`, `commit -a`, `stash`, `reset --hard`. Crear el repositorio en GitHub (es la 08).
