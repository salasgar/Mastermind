# Notas de trabajo · tarea 06 (investigación con trampas)

Sesión `s-20261221T113800-cc517ae1`, 2026-12-21. Si una sesión posterior continúa, empieza por aquí.

## Ficheros

| Fichero | Qué hace |
|---|---|
| `universo.js` | Códigos válidos, intentos permitidos, tabla de respuestas precalculada (`Uint8Array`), `partir`, `perfil`, cota de recuento `F[d]`, representantes de la raíz por simetría |
| `minimax.js` | `crearSolver(u)`: `valor(S)` = V(S) exacto por profundización iterativa con memoria por conjunto; `mejorIntento(S)` |
| `politicas.js` | Tramposos (`maxCandidatos`, `dosPasos`, `hibrida`, `optima`, `todas`) y adivinadores (`Knuth`, `Entropia`, `Partes`, `Optimo`); `rondas()` y `mejorRespuestaContra()` |
| `carrera.js` | Programación dinámica de la carrera con un solo tramposo; `rondasContraCodigoFijo` |
| `valor.js` + `calcular-valores.sh`, `calcular-valores-4x10.sh` (en paralelo), `calcular-valores-extra.sh` | Tabla de V → `datos/valores.jsonl` |
| `comparar-politicas.js` + `calcular-politicas.sh` | Tabla de políticas → `datos/politicas.jsonl` |
| `tabla-carrera.js` + `calcular-carrera.sh` | Tabla de la carrera → `datos/carrera.jsonl` |
| `contraejemplo.js` | Primeros intentos en los que max-candidatos no elige la clase más difícil |
| `coste-4x10.js` | Coste de dos-pasos en 4×10 sin tabla (como en el navegador) |
| `generar-json.js` | `docs/investigacion/con-trampas.json` a partir de `datos/` |
| `con-trampas.test.js` | Pruebas: `node --test "investigacion/con-trampas/*.test.js"` (con comillas: en Node 26 una carpeta sola falla) |

## Lo que he ido sabiendo

- V coincide con la tabla 1 de Jäger y Peczarski (2009) en todos los casos que he calculado (2×2…2×10, 3×2…3×9,
  4×2…4×8, 5×2…5×4, 6×2, 6×3). 4×6 = 5 en ~1,5 s. 3×10 y 5×5 no terminan en 300 s con este código.
- La reducción por simetría solo se aplica en la raíz y solo si las reglas no distinguen posiciones ni cifras
  (sin restricciones, `sin-repeticion`, `max-repeticiones`). Sin ella, 3×7 no terminaba en 5 min; con ella, 2,5 s.
- Contraejemplo de max-candidatos, 3×5, intento 012: la mayor clase (0M 1H, 30 códigos) tiene V = 3; la de 1M 0H
  (27 códigos) tiene V = 4. Un adivinador que lo sepa acaba en 4 rondas en lugar de 5.
- max-candidatos no pierde nada en ningún caso de 4 cifras probado (4×3…4×6 y 4×6 con restricciones).
- El adivinador por entropía de la 03 necesita 6 rondas en 4×6 contra un tramposo (incluso contra max-candidatos), y
  5 en 4×6 con paridad alterna (V = 4). Knuth alcanza V en todo lo probado salvo 3×2 y 5×2 (Goddard ya lo marca).
- En 4×10, `elegirIntento` de la 03 tarda 21,5 s en la primera ronda con el presupuesto por defecto (2e7) y
  `respuesta()` del motor cuesta ~0,7 µs: dos-pasos solo cabe en < 1 s con ~1e6 evaluaciones.
- Carrera, un solo tramposo, código del rival uniforme: la estrategia óptima del tramposo a veces acepta un riesgo
  mínimo de perder (4×4: 1/256) para ganar más. La DP exacta llega a 3×5 (55 s); 3×6 y 4×6, solo con heurísticas.
