# Motor del juego (`src/motor/`)

Módulos ES puros (sin DOM): valen en Node, en la página y en un Worker. Se importa todo desde `src/motor/index.js`.
Un código es un array de enteros `0…m-1` de longitud `n`.

- `crearConfig({n, m, restricciones = []})`: valida (1≤n≤8, 2≤m≤16, m^n ≤ 1.000.000) y devuelve un objeto congelado.
- `CATALOGO`: tipos de restricción, cada uno con `nombre`, `descripcion` y `parametros`. Tipos: `sin-repeticion`,
  `sin-consecutivas-iguales`, `sin-dos-pares-seguidas`, `paridad-alterna`, `diferencia-minima {k}`, `max-repeticiones {r}`.
- `codigoATexto(c)`, `textoACodigo(t, config)` (acepta minúsculas; lanza `Error` si no vale), `indiceDe(c, m)`,
  `codigoDe(i, n, m)`.
- `cumple(codigo, config)`: ¿es un código válido (rango, longitud y restricciones)?
- `codigosValidos(config)`: lista congelada de todos los códigos válidos, cacheada por configuración.
- `respuesta(intento, codigo)` → `{muertos, heridos}`; `claveRespuesta({muertos, heridos}, n)` = `muertos*(n+1)+heridos`.
- `filtrar(candidatos, historial)`, `posibles(config, historial)`, `esCoherente(config, historial)`, con
  `historial = [{intento, muertos, heridos}]`.
- `crearPartida(config, {A, B})` con `A`/`B` = `{codigo}` o `{trampas: true}`; `jugarRonda(partida, {intentoA, intentoB,
  respuestaA?, respuestaB?})` (`respuestaX` es la que da X al intento del rival; obligatoria con trampas, comprobada si
  se da con código fijo) → `{ronda, respuestaA, respuestaB, estado}`. `partida.estado` ∈ `en-juego | gana-A | gana-B |
  empate`. `partida.jugadores.X` = `{trampas, codigo (null mientras no esté fijado), historial, posibles}`; el historial
  de X son las respuestas que X ha dado (`intento` = el del rival). `codigoDelJugador(partida, 'A'|'B')` → texto o `null`.
