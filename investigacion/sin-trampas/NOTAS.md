# Notas de trabajo de la tarea 05 (investigación sin trampas)

Sesión s-20261221T113759-745833ef, 2026-12-21, 11:38-12:25 UTC. **Tarea cerrada**: el resultado está en
`docs/investigacion/sin-trampas.md` y `.json`. Estas notas quedan para quien quiera seguir (sección «Abierto»).

## Ficheros
- `nucleo.js`: lo que sabe hacer el código.
  - tabla de respuestas y particiones;
  - media óptima exacta (ponderada), utilidad general exacta (para la carrera) y peor caso óptimo exacto;
  - las heurísticas de la app reimplementadas, comprobadas nodo a nodo contra `elegirIntento`;
  - aleatoria entre compatibles (distribución exacta) y órbitas por simetría.
- `lp.js`: símplex para juegos matriciales.
- `nucleo.test.js`: 11 pruebas. Se lanzan con `node --test "investigacion/sin-trampas/*.test.js"`.
- Scripts de cálculo: `casos.js`, `pequenos.js` (+ `lanzar-pequenos.js`), `conflicto.js`, `juego-codigo.js`,
  `carrera.js`, `grande.js` y `cotas.js`. Escriben en `datos/*.jsonl`, una línea por caso; si un caso se repite, vale la
  última.
- Documento: `informe.js` toma `plantilla.md` y los datos y escribe `docs/investigacion/sin-trampas.{md,json}`.
  **El texto se edita en `plantilla.md`, no en docs/**, y después se vuelve a pasar `informe.js`.

## Para seguir (lo que no cupo)
- 4×4 sí acabó (905/256, 1005 s en total, 782 de ellos en la aleatoria). La media óptima exacta de 3×6, 4×5, 4×6 sin
  repetición y 4×6 no acabó en 20 min con el Mac a carga 100 (había otras dos sesiones).
  Con la máquina libre, `node investigacion/sin-trampas/lanzar-pequenos.js 60 2 9 12 17 13`. Valores esperados:
  - 4×6: 5625/1296 (Koyama y Lai).
  - Juego del código, según Bonnet y Viennot: 4×4 = 1629/460, 4×5 = 2463/625 (con `juego-codigo.js`).
- Mejora posible del núcleo: memoria por clases de simetría (canonizar S bajo el estabilizador). Daría bastante en 4×6.
- La carrera «que mira al rival» (abierto A2) necesitaría un modelo de juego con información privada. Primer paso
  barato: la regla «jugársela» generalizada; cuando el rival tiene k candidatos, maximizar P(acierto en ≤ r rondas),
  con r estimado a partir de k.
