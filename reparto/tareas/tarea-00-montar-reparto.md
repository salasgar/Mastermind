# Tarea 00 · Montar el reparto (inventario, corte y fichas 01…NN)

Actualizado: 2026-12-20 (coordinadora s-20261219T233128-46398eb8, que dejó solo esto por petición de Juan Luis: «que el
reparto lo monte una sesión del lanzador cuando el presupuesto lo permita; no me gastes todos los tokens»)
Precondición: ninguna · Disparo: automático (lanzador) · Prioridad: baja
Duración esperada: 60 min (tiempo de sesión) · Banda de modelo: ALTO · Encadenable con: —
Ficheros que toca: `reparto/tareas/` (fichas nuevas), `reparto/proyecto.md` (completar), `reparto/_ESTADO.md`,
`reparto/hechos/notas/<sid>.md`. **Nada de código.**

## Antes de empezar
Desde `/Users/salasgar/Documents/git/Mastermind/`: lee `reparto/proyecto.md` y `docs/reglas-originales.txt`; lista
`reparto/hechos/`; `date -u`; reclama con el sid en el mismo comando:
```
cd /Users/salasgar/Documents/git/Mastermind/reparto && sid="s-$(date -u +%Y%m%dT%H%M%S)-$(head -c4 /dev/urandom | od -An -tx1 | tr -d ' \n')"; printf 'sesión: %s\ntarea: 00\nabierto: %s\ncaduca: %s\n' "$sid" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$(date -u -v+120M +%Y-%m-%dT%H:%M:%SZ)" > "hechos/reclamos/00--$sid.md"; echo "$sid"
```
`sleep 30 && ls hechos/reclamos/`; si otro reclamo vivo de la 00 llegó antes, `CEDIDA` en el tuyo y para.

## Qué hay que hacer
Seguir la skill `reparto` (sus siete pasos y «Al entregar»; es un repositorio git: apartado «Cuando el proyecto es un
repositorio git») para montar el resto del reparto. Eres la coordinadora: no produces código ni reclamas otra tarea.

1. `proyecto.md` ya tiene rutas, bandas, prioridad, reglas de git, decisiones y frase de arranque: revísalo y complétalo
   (tabla de tareas en «Decisiones de reparto» si hace falta). No cambies las decisiones sin un motivo escrito.
2. Escribe las fichas en `reparto/tareas/` con la plantilla de la skill. **Que sean cortas**: Juan Luis vigila la cuota.
   Cada ficha: precondición, banda, duración (de sesión), «Ficheros que toca», «Encadenable con», objetivo, qué hacer,
   cómo saber que ha terminado, trampas, prohibido, «Antes de empezar» y «Al terminar» del protocolo (commit con rutas
   explícitas; push solo si existe `origin`).
3. `_ESTADO.md` con la cabecera «VISTA DERIVADA» de la plantilla y la tabla de todas las tareas (la 00 LISTA al cerrar).
4. Prueba una vez cada orden que pongas en una ficha (`node --test`, `gh`, servidor local, Chrome headless…).
5. `hechos/terminadas/00--<sid>.md` con el número de tareas, cuáles quedan libres y la duración real; `CERRADA`.
6. Inicializa git en `/Users/salasgar/Documents/git/Mastermind` si aún no lo está (`git init -b main`) y comitea
   `reparto/` y `docs/` con rutas explícitas. **No** crees el repositorio en GitHub: eso es de una tarea con la firma A1.

## Corte propuesto por la coordinadora (punto de partida, no obligatorio)
- **01 BAJO** · Esqueleto local: `package.json` (`"type": "module"`, `"test": "node --test"`), `README.md`, `.gitignore`,
  `index.html` provisional. ~20 min.
- **02 MEDIO** · Motor (`src/motor/`, `tests/`): códigos de n cifras en base m (2-16; ceros a la izquierda y repeticiones
  permitidos), muertos y heridos, enumeración de códigos válidos, catálogo de restricciones (las tres del texto: «junto
  a una par, impar» es ambiguo, implementar «nunca dos pares seguidas» y además «paridad alterna», y documentarlo; «no dos
  consecutivas iguales»; «al menos dos cifras con diferencia > k»; más «sin repetición»), filtrado por historial,
  consistencia de respuestas (trampas), estado de partida por rondas simultáneas con empate. Test obligatorio con el
  ejemplo del texto (0093/4556; 4567 → 2 muertos y 1 herido; 9209 → 2 heridos). ~50 min.
- **03 MEDIO** · Estrategias (`src/estrategias/`): adivinar (aleatoria consistente, minimax de Knuth, máxima entropía),
  elegir código (uniforme), responder con trampas (la respuesta que deja más candidatos, nunca incoherente), Web
  Worker y `simular()`. Test: minimax resuelve 4×6 con repetición en ≤ 5 intentos. ~70 min.
- **04 MEDIO** · Interfaz de juego (`index.html`, `css/`, `src/ui/`): configuración, partida contra el ordenador,
  respuestas del humano automáticas o a mano con comprobación, asistente de posibilidades. ~100 min. Tras 03.
- **05 ALTO** · Investigación sin trampas (preguntas 1-2): `investigacion/sin-trampas/`, `docs/investigacion/sin-trampas.md`.
  Ojo: es una carrera simultánea (importa ganar antes que el rival, y cada uno oye las respuestas que da), y elegir el
  código es un juego de suma cero. Exacto en casos pequeños, heurístico en 4×10, bibliografía comprobada. Tras 03.
- **06 ALTO** · Investigación con trampas (pregunta 3): el tramposo es un adversario, así que el valor es el peor caso
  óptimo (minimax exacto, no la heurística de Knuth); calcularlo en casos pequeños. `investigacion/con-trampas/`,
  `docs/investigacion/con-trampas.md`. Tras 03; en paralelo con 04 y 05 (ficheros disjuntos).
- **07 MEDIO** · Laboratorio en la app (resultados de 05-06 y simulaciones ordenador contra ordenador), README final,
  comprobación en Chrome headless y aviso a Juan Luis (notificación de macOS y una línea en
  `~/.claude/lanzador/pendientes-contigo.md`; **nunca `correo.py`**, que va a su cuenta del instituto). Tras 04, 05, 06.
- **08 BAJO** · Crear `salasgar/Mastermind` en GitHub según la firma A1 de `autorizaciones.md`, subir `main`, activar
  Pages y poner la web como `homepage`. Precondición: 01 LISTA y A1 firmada. ~20 min.

## Prohibido
- Escribir código del producto, reclamar otra tarea, crear el repositorio en GitHub o firmar en `autorizaciones.md`.
- Tocar otros repositorios o `~/.claude/`.
- Subagentes en abanico: como mucho uno, y solo si ahorra de verdad.
