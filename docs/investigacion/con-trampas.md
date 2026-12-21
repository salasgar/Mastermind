# Investigación con trampas (pregunta 3)

Tarea 06 del reparto MM · sesión `s-20261221T113800-cc517ae1` · 2026-12-21.
Código y datos en `investigacion/con-trampas/` (empieza por su `NOTAS.md`). Las tablas de la sección «Calculado» se
rellenan solas desde `investigacion/con-trampas/datos/` con `node investigacion/con-trampas/generar-json.js`, que
escribe también `docs/investigacion/con-trampas.json`.

Notación: el código tiene **n** cifras en base **m**; **C** es el conjunto de códigos válidos (cumplen las reglas
prefijadas) y los intentos también tienen que estar en C. «4×6» quiere decir 4 cifras en base 6. Las rondas se cuentan
**incluyendo la del acierto**.

## 1. Respuestas cortas

**Quien hace trampas bien obliga al rival a su peor caso, y eso es exactamente un número V que solo depende de n, m y
las reglas** (V = 5 en 4×6; V = 7 en 4×10, según Jäger y Peczarski). Contra él, el mejor adivinador acierta en la
ronda V, ni antes ni después, y el azar no le ayuda.

- **Cómo elegir las respuestas (el tramposo).** La respuesta óptima es la que deja el conjunto de códigos posibles
  **más difícil**, el de mayor V, que **no siempre es el más grande**. La regla «deja más códigos» (la que usa hoy la
  app, `max-candidatos`) es muy buena en 4 cifras —en todos los casos de 4 cifras probados no regala nada— pero
  falla en otros: en 3×5, ante el intento 012, deja 30 códigos que se resuelven en 3 rondas más, cuando podía dejar
  27 que necesitan 4. Una regla un poco más cara, «dos pasos» (dejar el conjunto que peor se deja partir con el
  siguiente intento), no ha fallado en ninguno de los casos en que se ha podido comprobar.
- **Cómo adivinar contra un tramposo.** Minimizar el peor caso (el «minimax» de Knuth), no la información media: el
  adivinador por entropía necesita **6** rondas en 4×6 contra un tramposo, cuando 5 bastan. Knuth alcanza V en todos
  los casos probados salvo 3×2 y 5×2.
- **La carrera.** Si **los dos** pueden hacer trampas y juegan bien, la partida es **empate seguro** (demostrado). Si
  **solo uno** hace trampas, ese **no pierde nunca** y gana muchas veces: en 4×6, contra un código elegido al azar,
  gana el 46 % de las partidas adivinando con Knuth y empata el resto. Hacer trampas nunca perjudica.
- **Las reglas adicionales importan, sobre todo porque los intentos también tienen que cumplirlas**: en 4×4 sin
  cifras repetidas (24 códigos) hacen falta 5 rondas, una más que en 4×4 sin restricciones (256 códigos); si los
  intentos pudieran saltarse la regla, bastarían 4.

## 2. Modelo

**Un tramposo coherente es un adversario que contesta después de ver el intento, con la única condición de que quede
al menos un código compatible.** Su «código» es el conjunto S de códigos que siguen siendo posibles.

- Estado: S ⊆ C, los códigos compatibles con todas las respuestas que el tramposo ha dado. Al principio S = C.
- Ronda: el rival propone g ∈ C. Las respuestas posibles parten S en clases S_r = {c ∈ S : respuesta(g, c) = r}. El
  tramposo elige una clase no vacía (eso es «no contradecirse») y S pasa a ser esa clase. Decir «n muertos» es elegir
  la clase {g}, que solo existe si g ∈ S; con eso acaba su parte de la partida.
- Esto es exactamente la modificación del texto: puede posponer la elección del código y dar cualquier respuesta
  compatible con las anteriores, y cuando solo queda un código está obligado a él (S = {x} solo tiene una clase).
- Decidir si unas respuestas son compatibles es, en general, un problema NP-completo (Stuckman y Zhang, ver
  Bibliografía), pero en los tamaños de la app (hasta 10⁶ códigos) basta con recorrerlos todos, que es lo que hace el
  motor.

**El valor.** Para S con un solo código, V(S) = 1. Si |S| ≥ 2,

  V(S) = 1 + min_g max_{r ≠ acierto} V(S_r),

donde el mínimo recorre los intentos g ∈ C que informan (los que parten S en más de una clase o están en S). V(C) es el
número de rondas del que trata todo lo demás.

**La carrera.** Los dos jugadores adivinan a la vez; A acierta en la ronda T_A y B en la T_B. Gana quien acierta antes;
si aciertan en la misma ronda, empate. Lo que A controla de T_A son sus intentos; lo que controla de T_B son sus
respuestas (si hace trampas) o la elección de su código (si no).

## 3. Demostrado

**Cuatro resultados con demostración completa: el valor contra un tramposo es V y el azar no ayuda; V es el peor caso
del juego limpio; si los dos hacen trampas, empate; hacer trampas nunca perjudica.** Más una condición suficiente para
que `max-candidatos` sea óptima.

**Teorema 1 (el valor de jugar contra un tramposo).** (a) Hay una estrategia determinista para adivinar que acierta en
V(C) rondas como mucho contra cualquier tramposo coherente (y, en particular, contra cualquier código fijo).
(b) Hay una estrategia del tramposo que, contra **cualquier** estrategia de adivinar, también aleatoria, hace que la
partida dure al menos V(C) rondas **con probabilidad 1**. Por tanto el valor es V(C) y aleatorizar no le sirve de nada
al adivinador.

*Demostración.* (a) Por inducción en |S|. Si |S| = 1 se propone ese código y se acierta en 1 ronda. Si no, se propone
un g que alcance el mínimo de la definición: o el tramposo dice «n muertos» (se acaba en esta ronda) o deja una clase
S_r con V(S_r) ≤ V(S) − 1, y por inducción quedan como mucho V(S) − 1 rondas.
(b) El tramposo σ*: ante g, si |S| ≥ 2 elige una clase distinta del acierto con V(S_r) máximo (existe, porque S tiene
algún código distinto de g). Fijada una partida cualquiera (una realización de los intentos), sea L las rondas que
faltan desde el estado S (si la partida no acaba nunca, no hay nada que probar); se ve que L ≥ V(S) por inducción
en L. Si L = 1, el tramposo ha dicho «n muertos», luego
S = {g} y V(S) = 1. Si L > 1 y el intento g informa, el nuevo estado S' cumple V(S') = max_r V(S_r) ≥ V(S) − 1 por la
definición de V como mínimo, y por inducción L − 1 ≥ V(S'). Si g no informa, S' = S y L − 1 ≥ V(S), aún mejor. Como la
desigualdad vale para cada realización, vale con probabilidad 1 para cualquier adivinador aleatorio. ∎

**Teorema 2 (V es el peor caso del juego sin trampas).** V(C) = min sobre estrategias deterministas de adivinar de
max sobre códigos fijos x ∈ C de las rondas que se necesitan contra x.

*Demostración.* «≤»: un código fijo es un tramposo particular, así que la estrategia de 1(a) acierta en V(C) rondas
como mucho contra cada x. «≥»: contra una estrategia determinista, σ* produce una partida que, al acabar, es coherente
con el último código que queda, x; esa misma estrategia contra el código fijo x recibe las mismas respuestas y tarda
lo mismo, que por 1(b) es al menos V(C). ∎

Consecuencia: **hacer trampas óptimamente es obligar al rival a su peor caso**, y lo que se sabe del peor caso del
Mastermind (Knuth: 5 en 4×6; la tabla de Jäger y Peczarski) se aplica tal cual. El planteamiento de la ficha («el peor
caso de Knuth en 4×6 sería exactamente esto») es correcto.

**Teorema 3 (los dos hacen trampas, mismas reglas: empate).** Cada jugador tiene una estrategia que le garantiza no
perder; con juego óptimo por los dos lados, la partida acaba en empate en la ronda V(C).

*Demostración.* A adivina con 1(a), luego T_A ≤ V, y responde con σ*, luego T_B ≥ V hagan lo que hagan los intentos
de B (1(b) vale contra cualquier adivinador, también uno que mire la otra mitad de la partida). Así T_A ≤ V ≤ T_B y A
no pierde. Lo mismo para B. Si los dos lo hacen, T_A = T_B = V. ∎
(Si cada jugador tuviera reglas distintas para su código, ganaría con seguridad el que tiene que adivinar el conjunto
de menor V. No es el juego del texto: las reglas prefijadas son las mismas para los dos.)

**Teorema 4 (hacer trampas nunca perjudica; si solo uno las hace, el otro no puede ganar).** (a) Cualquier cosa que
pueda hacer un jugador limpio la puede imitar un tramposo (responder según un código que tiene en la cabeza), así que
el mejor resultado con trampas es al menos el mejor sin ellas. (b) Si solo A hace trampas y juega con 1(a) y σ*, B no
gana nunca: T_A ≤ V ≤ T_B. Y si B adivina con 1(a), T_B = V exactamente. ∎

Con (b) la carrera de un solo tramposo se reduce a una pregunta sin trampas: **¿con qué probabilidad acierta A el
código fijo de B antes de la ronda V?** Si acierta antes gana, si acierta en la V empata. Su mejor estrategia ya no
es la de peor caso: puede aceptar un pequeño riesgo de pasarse de V (y perder) a cambio de acertar antes más veces.
Lo calculado está en la sección 4.

**Proposición 5 (cuándo `max-candidatos` es óptima).** Sea R el número de respuestas distintas posibles (acierto
incluido) y F(1) = 1, F(d) = 1 + (R − 1)·F(d − 1). Contra el tramposo que siempre deja la clase más grande, cualquier
adivinador necesita al menos L rondas, siendo L el menor d con F(d) ≥ |C| (la «cota de recuento» de las tablas). Por
tanto, si V(C) = L, `max-candidatos` es óptima.

*Demostración.* Si F(d − 1) < |S| ≤ F(d), cualquier intento deja como mucho R − 1 clases distintas del acierto, así
que la mayor tiene al menos (|S| − 1)/(R − 1) > (F(d − 1) − 1)/(R − 1) = F(d − 2) códigos; por inducción, desde ella
hacen falta al menos d − 1 rondas más. ∎
Pasa, por ejemplo, en 2×3, 2×5, 3×2, 4×4 y 4×6 con paridad alterna. **No** pasa en 4×6 (L = 4, V = 5): allí que
`max-candidatos` no pierda nada es un hecho calculado, no demostrado.

## 4. Calculado

**V calculado de forma exacta sin restricciones hasta 4×8, 5×4 y 6×3, y en 18 configuraciones con
restricciones; donde hay valor publicado, coincide en todos.** Además: cuánto pierde `max-candidatos`, cómo les va a
los adivinadores de la app contra un tramposo y la carrera con un solo tramposo.

**Método.** `minimax.js` calcula V(S) por profundización iterativa: ¿se puede acertar seguro en d rondas? Poda con la
cota de recuento (un intento que deja una clase de más de F(d − 1) códigos no sirve), descarta intentos que dan las
mismas respuestas que otro ya probado, guarda cada conjunto ya resuelto con su intervalo [V mínimo, V máximo], y en el
primer intento prueba solo uno de cada patrón de repeticiones (0000, 0001, 0011, 0012, 0123 en 4×6) cuando las reglas
no distinguen posiciones ni cifras. Es una búsqueda exhaustiva: cuando dice V = 5, ha comprobado que con 4 rondas no
hay estrategia. La tabla de respuestas se precalcula (|C|² bytes: 100 MB en 4×10). Tiempos en un Mac de 8 núcleos,
Node 26, un solo hilo.

### 4.1 El valor V

Orden para reproducirla: `zsh investigacion/con-trampas/calcular-valores.sh 300` (tope de 300 s por caso) y, para
4×9 y 4×10, `zsh investigacion/con-trampas/calcular-valores-4x10.sh 600` (en paralelo, tope de 600 s por caso).

<!-- tabla:valor-minimax -->
| n | m | códigos | V calculado | V de Jäger y Peczarski (2009) | cota de recuento | segundos |
|---|---|---|---|---|---|---|
| 2 | 2 | 4 | 3 | 3 | 2 | 0 |
| 2 | 3 | 9 | 3 | 3 | 3 | 0 |
| 2 | 4 | 16 | 4 | 4 | 3 | 0 |
| 2 | 5 | 25 | 4 | 4 | 4 | 0 |
| 2 | 6 | 36 | 5 | 5 | 4 | 0 |
| 2 | 7 | 49 | 5 | 5 | 4 | 0 |
| 2 | 8 | 64 | 6 | 6 | 4 | 0 |
| 2 | 9 | 81 | 6 | 6 | 4 | 0,1 |
| 2 | 10 | 100 | 7 | 7 | 5 | 0,1 |
| 3 | 2 | 8 | 3 | 3 | 3 | 0 |
| 3 | 3 | 27 | 4 | 4 | 3 | 0 |
| 3 | 4 | 64 | 4 | 4 | 3 | 0,1 |
| 3 | 5 | 125 | 5 | 5 | 4 | 0,1 |
| 3 | 6 | 216 | 5 | 5 | 4 | 0,3 |
| 3 | 7 | 343 | 6 | 6 | 4 | 1,1 |
| 3 | 8 | 512 | 6 | 6 | 4 | 0,4 |
| 3 | 9 | 729 | 6 | 6 | 5 | 0,4 |
| 3 | 10 | 1000 | — | 7 | — | — |
| 4 | 2 | 16 | 4 | 4 | 3 | 0 |
| 4 | 3 | 81 | 4 | 4 | 3 | 0,1 |
| 4 | 4 | 256 | 4 | 4 | 4 | 0,1 |
| 4 | 5 | 625 | 5 | 5 | 4 | 0,3 |
| 4 | 6 | 1296 | 5 | 5 | 4 | 3 |
| 4 | 7 | 2401 | 6 | 6 | 5 | 37,8 |
| 4 | 8 | 4096 | 6 | 6 | 5 | 15,3 |
| 5 | 2 | 32 | 4 | 4 | 3 | 0 |
| 5 | 3 | 243 | 4 | 4 | 3 | 0,1 |
| 5 | 4 | 1024 | 5 | 5 | 4 | 0,7 |
| 5 | 5 | 3125 | — | 5 | — | — |
| 6 | 2 | 64 | 5 | 5 | 3 | 0 |
| 6 | 3 | 729 | 5 | 5 | 4 | 1,3 |
| 6 | 4 | 4096 | — | 5 | — | — |
| 4 | 10 | 10000 | — | 7 | — | — |
| 4 | 9 | 6561 | — | 7 | — | — |

*investigacion/con-trampas/calcular-valores.sh y calcular-valores-4x10.sh (valor.js + minimax.js). V cuenta la ronda del acierto. «—» (null en el JSON) = no terminó en el tope de tiempo. La cota de recuento es el menor d con F(d) ≥ códigos, F(1) = 1, F(d) = 1 + (R−1)·F(d−1).*
<!-- /tabla -->

Coincide con la tabla 1 de Jäger y Peczarski (2009) en todos los casos que han terminado. Jäger y Peczarski
advierten que la fila de 2 posiciones de Goddard (2004) tiene errores; en las casillas en que las dos tablas difieren
(2×3, 2×5, 2×7 y 2×9, según la transcripción de Goddard que se usó) los cálculos de aquí dan la razón a Jäger y
Peczarski. El límite práctico de este código está en unos pocos miles de códigos: 3×10, 5×5 y 6×4 no terminan en
5 minutos, y 4×7 tarda 38 s.

### 4.2 Las restricciones y la regla de que los intentos sean válidos

Orden: los mismos guiones, `calcular-valores.sh` (casos de 4×6 y 3×6), `calcular-valores-4x10.sh` (4×10) y
`calcular-valores-extra.sh` (casos pequeños con restricciones fuertes). «Intentos libres» es una variante que no es
del juego: se puede proponer un código que no cumple las reglas. Está para medir cuánto cuesta esa regla.

<!-- tabla:valor-con-restricciones -->
| n | m | restricción | códigos válidos | V (intentos válidos, regla del juego) | V (intentos libres, solo para comparar) |
|---|---|---|---|---|---|
| 4 | 6 | sin-repeticion | 360 | 5 | 5 |
| 4 | 6 | sin-consecutivas-iguales | 750 | 5 | 5 |
| 4 | 6 | paridad-alterna | 162 | 4 | 4 |
| 4 | 6 | sin-dos-pares-seguidas | 648 | 5 | 5 |
| 4 | 6 | max-repeticiones r=2 | 1170 | 5 | 5 |
| 4 | 6 | diferencia-minima k=3 | 690 | 5 | 5 |
| 3 | 6 | sin-repeticion | 120 | 5 | 5 |
| 3 | 6 | sin-consecutivas-iguales | 150 | 5 | 5 |
| 3 | 6 | paridad-alterna | 54 | 4 | 4 |
| 3 | 6 | sin-dos-pares-seguidas | 135 | 5 | 5 |
| 4 | 4 | sin-repeticion | 24 | 5 | 4 |
| 4 | 4 | paridad-alterna | 32 | 4 | 3 |
| 3 | 4 | sin-repeticion | 24 | 4 | 4 |
| 3 | 5 | diferencia-minima k=3 | 24 | 4 | 4 |
| 4 | 5 | diferencia-minima k=3 | 194 | 5 | 4 |
| 3 | 6 | diferencia-minima k=4 | 30 | 4 | 4 |
| 4 | 6 | diferencia-minima k=4 | 302 | 5 | 5 |
| 4 | 10 | sin-dos-pares-seguidas | 5000 | 6 | — |
| 4 | 10 | paridad-alterna | — | — | — |
| 4 | 10 | diferencia-minima k=7 | — | — | — |
| 4 | 10 | sin-repeticion | — | — | — |

*investigacion/con-trampas/calcular-valores.sh, calcular-valores-4x10.sh y calcular-valores-extra.sh (valor.js). Como referencia, sin restricciones: 4×4 V = 4, 4×6 V = 5. «—» (null en el JSON) = no terminó en el tope de tiempo.*
<!-- /tabla -->

Lo que se ve: con restricciones suaves (4×6 sin repetición, sin consecutivas iguales…) V no cambia. Con restricciones
que dejan pocos códigos, **la regla de que los intentos sean válidos cuesta una ronda** (4×4 sin repetición, 4×4 con
paridad alterna, 4×5 con diferencia mínima 3), y **menos códigos no significa partida más corta**: 4×4 sin repetición
tiene 24 códigos y necesita 5 rondas; 4×4 sin restricciones tiene 256 y necesita 4. Con un intento como 0011 (que
repite cifras) se aprende mucho de una permutación; sin poder repetir, no. En 4×10 solo ha terminado «un par solo
junto a impares» (5000 códigos, 4,5 min): V = 6, una ronda menos que sin restricciones (7, según Jäger y Peczarski).
Los demás casos de 4×10, incluido el de las cifras distintas (Bulls and Cows), no terminan en 10 minutos.

### 4.3 Las políticas del tramposo

Orden: `zsh investigacion/con-trampas/calcular-politicas.sh 600` (`comparar-politicas.js`). Políticas: `max-candidatos`
(la de `src/estrategias/trampas.js`), `dos-pasos` (deja la clase cuya mejor partición con un intento deja la subclase
mayor; a igualdad, la más grande), `optima` (la de mayor V; a igualdad, la más grande) y «el que explota» a un
adivinador concreto (conoce su estrategia y elige en cada ronda lo que más le alarga). Adivinadores: Knuth y
entropía, con las mismas reglas de desempate que `src/estrategias/adivinar.js`, y el óptimo (minimax exacto). «Mejor
adivinador contra max-candidatos» es lo que consigue un adivinador que conoce la regla del tramposo y la aprovecha,
con los empates de `max-candidatos` en su contra.

<!-- tabla:politicas-tramposo -->
| n | m | restricción | V | mejor adivinador contra max-candidatos | Knuth contra max-candidatos | Knuth contra el tramposo que lo explota | entropía contra max-candidatos | entropía contra el tramposo que la explota | Knuth contra dos-pasos |
|---|---|---|---|---|---|---|---|---|---|
| 3 | 2 | — | 3 | 3 | 4 | 4 | 3 | 3 | 4 |
| 5 | 2 | — | 4 | 4 | 5 | 5 | 5 | 5 | 5 |
| 2 | 4 | — | 4 | 4 | 4 | 4 | 4 | 4 | 4 |
| 2 | 6 | — | 5 | 5 | 5 | 5 | 5 | 5 | 5 |
| 2 | 8 | — | 6 | 6 | 6 | 6 | 6 | 6 | 6 |
| 2 | 10 | — | 7 | 7 | 7 | 7 | 7 | 7 | 7 |
| 3 | 3 | — | 4 | 4 | 4 | 4 | 4 | 4 | 4 |
| 3 | 4 | — | 4 | 4 | 4 | 4 | 4 | 4 | 4 |
| 3 | 5 | — | 5 | 4 | 5 | 5 | 5 | 5 | 5 |
| 3 | 6 | — | 5 | 5 | 5 | 5 | 5 | 5 | 5 |
| 3 | 7 | — | 6 | 5 | 6 | 6 | 6 | 6 | 6 |
| 4 | 3 | — | 4 | 4 | 4 | 4 | 4 | 4 | 4 |
| 4 | 4 | — | 4 | 4 | 4 | 4 | 4 | 4 | 4 |
| 4 | 5 | — | 5 | 5 | 5 | 5 | 5 | 5 | 5 |
| 4 | 6 | — | 5 | 5 | 5 | 5 | 6 | 6 | 5 |
| 4 | 6 | sin-repeticion | 5 | 5 | 5 | 5 | 5 | 5 | 5 |
| 3 | 6 | sin-repeticion | 5 | 5 | 5 | 5 | 5 | 5 | 5 |
| 4 | 6 | sin-consecutivas-iguales | 5 | 5 | 5 | 5 | 5 | 5 | 5 |
| 3 | 6 | sin-consecutivas-iguales | 5 | 5 | 5 | 5 | 5 | 5 | 5 |
| 4 | 6 | paridad-alterna | 4 | 4 | 4 | 4 | 5 | 5 | 4 |
| 3 | 6 | paridad-alterna | 4 | 4 | 4 | 4 | 4 | 4 | 4 |
| 4 | 6 | sin-dos-pares-seguidas | 5 | 5 | 5 | 5 | 5 | 5 | 5 |
| 3 | 6 | sin-dos-pares-seguidas | 5 | 4 | 5 | 5 | 4 | 5 | 5 |

*investigacion/con-trampas/calcular-politicas.sh (comparar-politicas.js). Rondas en el peor de los empates del tramposo. Si «mejor adivinador contra max-candidatos» < V, max-candidatos regala rondas.*
<!-- /tabla -->

- `max-candidatos` **regala una ronda** al adivinador que la conoce en 3×5, 3×7 y 3×6 con «un par solo junto a
  impares» (y en 3×3 si los empates, que la app decide al azar, le salen mal). En los demás casos, incluidos todos los
  de 4 cifras, aguanta V.
- `dos-pasos` aguanta V contra el mejor adivinador en 3×3 y 3×5, que es donde se ha podido comprobar (en los demás,
  esa comprobación sin la cota de recuento no termina); contra Knuth, entropía, «máximo de partes» y el adivinador
  óptimo consigue siempre al menos V rondas.
- Usar `dos-pasos` solo al final (con 60 códigos o menos, y `max-candidatos` antes) **no** arregla 3×5: el error de
  `max-candidatos` está en la primera respuesta, como muestra la tabla siguiente. Por eso la propuesta de la sección 6
  es `dos-pasos` desde el principio, con presupuesto.
- El contraejemplo más pequeño de que «más códigos» no es «más difícil», comprobable a mano con la tabla
  (`node investigacion/con-trampas/contraejemplo.js 3 5`):

<!-- tabla:contraejemplo-3x5 -->
| respuesta | códigos que deja | V del conjunto que deja |
|---|---|---|
| 0 muertos 1 herido | 30 | 3 |
| 1 muerto 0 heridos | 27 | 4 |
| 0 muertos 2 heridos | 24 | 3 |
| 1 muerto 1 herido | 18 | 3 |
| 2 muertos 0 heridos | 12 | 3 |
| 0 muertos 0 heridos | 8 | 3 |
| 1 muerto 2 heridos | 3 | 2 |
| 0 muertos 3 heridos | 2 | 2 |

*node investigacion/con-trampas/contraejemplo.js 3 5. max-candidatos responde «0 muertos 1 herido»; la óptima, «1 muerto 0 heridos».*
<!-- /tabla -->

- **Entropía es mala contra un tramposo**: en 4×6 necesita 6 rondas (V = 5), incluso contra el `max-candidatos` de la
  app; en 4×6 con paridad alterna, 5 (V = 4). Knuth alcanza V en todo lo probado salvo 3×2 y 5×2, que son
  casos que Goddard (2004) marca como «la estrategia voraz de Knuth no es óptima» (también marca 6×2, donde aquí Knuth
  sí alcanza V = 5: puede depender del desempate).

### 4.4 La carrera con un solo tramposo

Orden: `zsh investigacion/con-trampas/calcular-carrera.sh` (`tabla-carrera.js`, `carrera.js`). A hace trampas y
juega bien; B juega limpio con un código elegido al azar (como hace la app, `elegirCodigo` uniforme) y adivina de
forma óptima, así que B acierta justo en la ronda V (teorema 4). «A óptimo» maximiza P(gana) − P(pierde) por
programación dinámica exacta; solo cabe hasta 256 códigos (4×4 tarda unos 6 s; 3×5, unos 11 s). Las otras columnas son exactas
también, pero para estrategias fijas, y dan cotas inferiores de lo que puede conseguir A.

<!-- tabla:carrera-un-tramposo -->
| n | m | restricción | V | A óptimo: gana | A óptimo: empata | A óptimo: pierde | A con Knuth: gana | A con entropía: gana | A con entropía: pierde | A con máximo de partes: gana | A con máximo de partes: pierde |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 2 | 4 | — | 4 | 81,25 | 18,75 | 0 | 81,25 | 81,25 | 0 | 81,25 | 0 |
| 2 | 6 | — | 5 | 88,89 | 11,11 | 0 | 86,11 | 88,89 | 0 | 86,11 | 0 |
| 3 | 3 | — | 4 | 96,3 | 3,7 | 0 | 92,59 | 96,3 | 0 | 96,3 | 0 |
| 3 | 4 | — | 4 | 67,19 | 32,81 | 0 | 54,69 | 64,06 | 0 | 64,06 | 0 |
| 4 | 3 | — | 4 | 85,19 | 14,81 | 0 | 71,6 | 85,19 | 0 | 85,19 | 0 |
| 4 | 4 | — | 4 | 41,8 | 57,81 | 0,39 | 36,72 | 39,45 | 0 | 40,63 | 1,56 |
| 3 | 5 | — | 5 | 99,2 | 0,8 | 0 | 96,8 | 98,4 | 0 | 96 | 0 |
| 3 | 6 | — | 5 | — | — | — | 75 | 80,09 | 0 | 80,09 | 0 |
| 4 | 5 | — | 5 | — | — | — | 74,72 | 87,84 | 0 | 85,92 | 0 |
| 4 | 6 | — | 5 | — | — | — | 46,45 | 53,09 | 0,93 | 55,56 | 0,54 |
| 4 | 6 | sin-repeticion | 5 | — | — | — | 68,89 | 75,56 | 0 | 72,78 | 0 |
| 4 | 6 | paridad-alterna | 4 | — | — | — | 29,01 | 45,68 | 0,62 | 48,15 | 0,62 |
| 4 | 6 | sin-consecutivas-iguales | 5 | — | — | — | 62 | 71,6 | 0 | 72,53 | 0 |

*investigacion/con-trampas/calcular-carrera.sh (tabla-carrera.js, carrera.js). B adivina de forma óptima y A responde como el tramposo óptimo, así que B acierta justo en la ronda V. «A óptimo» es programación dinámica exacta («—», null en el JSON, donde no cabe); las demás, exactas sobre los códigos.*
<!-- /tabla -->

- En 4×6, A gana el 46,5 % (602 de 1296 códigos) adivinando con Knuth y no pierde nunca. Con «máximo de partes» gana
  el 55,6 % pero pierde el 0,5 %; con entropía, 53,1 % y 0,9 %. El óptimo exacto no cabe: está por encima de
  P(gana) − P(pierde) = 0,550.
- El óptimo también acepta a veces un riesgo: en 4×4 gana el 41,8 % y pierde el 0,4 % (1 código de 256), mejor
  balance que no arriesgar nada.
- Con restricciones que hacen la partida corta (4×6 con paridad alterna, V = 4) la ventaja del tramposo baja: con
  Knuth gana el 29 %.

### 4.5 Coste en 4×10 (lo que la app tendría que calcular)

`node investigacion/con-trampas/coste-4x10.js 2e6`: sin tabla precalculada, como en el navegador, una evaluación de
`respuesta()` del motor cuesta ~0,7 µs en este Mac. `dos-pasos` con un presupuesto de 10⁶ evaluaciones tardó entre
50 y 160 ms por respuesta; con 2·10⁶, entre 0,3 y 2 s (medidas ruidosas: había otros cálculos en marcha en la
máquina). En una partida de muestra contra el minimax de la
app, `dos-pasos` eligió en cada ronda la misma clase que `max-candidatos`, y el adivinador acertó en la ronda 7,
que es V(4×10) según Jäger y Peczarski. Aparte: `elegirIntento` de `src/estrategias/` tarda **21,5 s** en la
primera ronda de 4×10 con el presupuesto por defecto (2·10⁷); se mide con la opción `--medir-intento` del mismo
guion.

## 5. Abierto

**Lo que no he podido calcular ni demostrar: el óptimo exacto de la carrera en 4×6 y mayores, la mejor manera de
elegir código del jugador limpio contra un tramposo, V en 4×9 y 4×10 con este código, y si `dos-pasos` aguanta V
siempre.**

- **V en 4×9, 4×10, 3×10, 5×5 y 6×4.** Este código no los termina en 5 minutos. Jäger y Peczarski dan 7, 7, 7, 5 y 5.
  Las filas de 4×10 con restricciones que no terminaron (sin repetición, paridad alterna, diferencia mínima 7, y
  todas con intentos libres) también quedan abiertas; para 4×10 sin repetición (el «Bulls and Cows») Wikipedia da 7,
  pero no he podido comprobar la fuente original. Para llegar ahí haría falta simetría también por debajo de la raíz
  o un programa en un lenguaje compilado.
- **La carrera óptima en 4×6.** La programación dinámica exacta no cabe (habría que recorrer millones de estados con
  1296 intentos cada uno). Cota inferior: 0,550 de saldo (P(gana) − P(pierde)) con «máximo de partes».
- **Cómo debe elegir su código el jugador limpio** cuando sabe que el rival hace trampas: es un juego de suma cero
  entre la distribución del código de B y la estrategia de A, como la pregunta 1 de la tarea 05 pero con otra
  función de pago (ganar antes de V). Aquí solo está el caso uniforme. Por simetría, el óptimo de B puede tomarse
  uniforme dentro de cada patrón de repeticiones, así que en 4×6 serían solo 5 pesos; el cálculo de la mejor
  respuesta de A para cada reparto de pesos es el que no cabe.
- **¿`dos-pasos` aguanta V siempre?** Comprobado solo en 3×3 y 3×5 contra el mejor adivinador, y contra Knuth y
  entropía en todos los casos de la tabla. No hay ningún argumento de que deba aguantar siempre; es una regla de dos
  jugadas y es fácil imaginar conjuntos en que la tercera jugada cambia el orden.
- **Explotar a un adivinador concreto.** Si el tramposo conoce la estrategia del rival puede pasar de V (Knuth en
  3×2 necesita 4 con V = 3; entropía en 4×6, 6 con V = 5). Contra un humano no se conoce su estrategia; no he
  estudiado modelos de jugador humano.

## 6. Qué debería hacer el ordenador de la app

**Responder con trampas con `dos-pasos` (con presupuesto) en vez de `max-candidatos`, y adivinar con minimax (no
entropía) cuando el humano juega con trampas.** Son propuestas: el cambio en `src/estrategias/` lo hace, si se
decide, la tarea 07.

1. **Responder con trampas** (`responderConTrampas`): estrategia nueva `dos-pasos`. De las respuestas posibles que no
   son «n muertos» (salvo que sea la única), quedarse con la clase K que maximiza la puntuación de Knuth de K
   (min sobre intentos g de la mayor subclase que deja g), y a igualdad la mayor. Con presupuesto de ~10⁶
   evaluaciones de `respuesta` (si intentos × |S| no cabe, una muestra de intentos que empiece por los candidatos),
   tarda menos de 1 s en 4×10 en el navegador. En los tamaños pequeños es exacta y gratis. Mantener
   `max-candidatos` como opción, porque es la que la gente entiende («deja todos los códigos que puede»).
2. **Adivinar contra un humano que ha elegido jugar con trampas**: usar `minimax` (Knuth). Entropía y «máximo de
   partes» son mejores contra un código fijo (más victorias en la carrera) pero contra un tramposo pueden necesitar
   una ronda más que V. La tarea 05 propone pasar el ordenador de minimax a entropía por defecto
   (`docs/investigacion/sin-trampas.md`); las dos cosas son compatibles si la regla es **entropía cuando el humano
   juega limpio y minimax cuando juega con trampas** (la app lo sabe: es una opción de la partida).
3. **Rendimiento**: `elegirIntento` en 4×10 tarda 21,5 s en la primera ronda con el presupuesto por defecto. Por
   simetría, el primer intento solo depende del patrón de repeticiones (en 4×10, cinco opciones): se puede fijar de
   antemano (0123 o 0011, por ejemplo) o bajar el presupuesto.
4. **Para el Laboratorio**: la tabla de V (es el «cuánto aguanta un tramposo perfecto»), el teorema del empate
   cuando los dos hacen trampas, el contraejemplo de 3×5 y la tabla de la carrera con un solo tramposo.

## 7. Bibliografía comprobada

**Comprobado** quiere decir que se ha leído el artículo o su resumen en la fuente; **parcial**, que la referencia y el
resultado están confirmados por citas de otros artículos que sí se han leído. Comprobación hecha el 2026-12-21 por un
subagente de esta sesión con búsqueda web.

- **W. Jäger y M. Peczarski**, «The number of pessimistic guesses in Generalized Mastermind», *Information Processing
  Letters* 109(12), 2009, pp. 635–641. Comprobado (texto completo). Tabla 1: valores exactos del peor caso f(p, c) para
  p ≤ 8 posiciones y c ≤ 10 colores, contando el intento que acierta; f(2, c) = ⌊c/2⌋ + 2; f(4, 6) = 5. Es la tabla
  con la que se cotejan los cálculos de 4.1.
- **W. Goddard**, «Mastermind Revisited», *J. Combinatorial Mathematics and Combinatorial Computing* 51, 2004,
  pp. 215–220. Comprobado (texto completo). Tablas de la media óptima y del peor caso para tamaños pequeños; marca
  dónde la estrategia voraz de Knuth no es óptima en el peor caso (3×2, 5×2, entre otros). Jäger y Peczarski señalan
  errores en su fila de 2 posiciones, y los cálculos de aquí les dan la razón a ellos.
- **D. E. Knuth**, «The computer as master mind», *J. Recreational Mathematics* 9(1), 1976, pp. 1–6. Parcial (cita
  confirmada en Goddard y en Jäger y Peczarski; el texto original no se pudo leer). Peor caso 5 en 4×6 con la
  estrategia que minimiza en cada paso el máximo de candidatos.
- **K. Koyama y T. W. Lai**, «An optimal Mastermind strategy», *J. Recreational Mathematics* 25(4), 1993,
  pp. 251–256. Parcial (citado por Goddard): media óptima 5625/1296 ≈ 4,340 en 4×6. Es la referencia de la media; aquí
  solo se menciona para contrastar con el peor caso.
- **J. Stuckman y G.-Q. Zhang**, «Mastermind is NP-complete», *INFOCOMP Journal of Computer Science* 5, 2006,
  pp. 25–28; preprint arXiv:cs/0512049. Comprobado (resumen en arXiv). Decidir si hay un código compatible con unas
  respuestas dadas es NP-completo: es la comprobación de coherencia que el tramposo tiene que hacer.
- **V. Chvátal**, «Mastermind», *Combinatorica* 3(3–4), 1983, pp. 325–329. Parcial: con m fijo, el peor caso crece
  como O(n log m / log n).
- **B. Doerr, C. Doerr, R. Spöhel y H. Thomas**, «Playing Mastermind with many colors», *Journal of the ACM* 63(5),
  2016, artículo 42, doi:10.1145/2987372. Comprobado (resumen): con n colores y n posiciones, O(n log log n)
  preguntas.
- **No comprobado**: el valor 7 del peor caso de Bulls and Cows (4 cifras distintas de 10) y su media 26274/5040, que
  Wikipedia atribuye a A. Slovesnov; no se encontró la fuente original. Tampoco se encontró ningún trabajo que estudie
  como tal el Mastermind con un adversario que no fija el código ni la carrera de dos jugadores: el adversario
  adaptativo aparece solo como técnica para demostrar cotas inferiores, que es lo que dice el teorema 2.
- El enlace de YouTube del texto original es un vídeo de papiroflexia (comprobado por la tarea 00) y no se usa.
