# Investigación sin trampas: elegir el código (pregunta 1) y adivinarlo (pregunta 2)

Tarea 05 del reparto MM · sesión `s-20261221T113759-745833ef` · 2026-12-21. Las tablas de este documento las genera
`node investigacion/sin-trampas/informe.js` a partir de `investigacion/sin-trampas/datos/`; cada tabla dice qué script
produjo sus cifras. Las rondas se cuentan **incluyendo** el intento que acierta.

Tres etiquetas que no se mezclan: **[D]** demostrado aquí (con la demostración), **[C]** calculado (exacto, por ordenador,
con el script para repetirlo), **[E]** estimado (simulación, con intervalo de confianza). Lo que viene de la bibliografía
lleva su cita **[B]** y solo se cita lo comprobado.

## 1. Respuestas cortas

**Pregunta 1 (elegir el código).** Sí hay estrategia óptima, pero es una **lotería**: un reparto de probabilidades entre
tipos de código. Elegir al azar entre todos los códigos válidos a veces es exactamente óptimo (2×4, 3×3, 4×5) y a veces
no (2×3, 3×4, 4×3, 4×6…), pero siempre se queda muy cerca.

- Lo que se garantiza [D]: existe una lotería óptima (teorema minimax), y se puede tomar uniforme dentro de cada «tipo»
  de código (órbita por simetrías). Sin restricciones, un tipo es el patrón de repeticiones: abcd, aabc, aabb, aaab o aaaa.
- Lo calculado [C, B]:
  - **En 4×6 la lotería óptima** es no usar nunca los 6 códigos de una sola cifra y elegir al azar entre los otros 1290.
    El rival necesita entonces 5600/1290 ≈ 4,3411 rondas de media, frente a 4,3403 si se elige uniforme entre todos
    (Bonnet y Viennot 2016).
  - **En los casos pequeños** la ganancia sobre el azar uniforme va de 0 a 0,09 rondas.
  - **La excepción llamativa** es 4×4 sin cifras consecutivas iguales: lo óptimo es usar siempre cuatro cifras distintas
    (+0,088 rondas).
- **En la práctica, contra el ordenador de la app en 4×10** [C]: lo que más le cuesta es un código con una cifra repetida
  (tipo aabc). Lo que menos, aaaa.

**Pregunta 2 (adivinar).** También hay estrategia óptima [D], pero **depende de qué se quiera optimizar**, y en este
juego no se quiere lo de siempre: es una carrera, y lo que cuenta es P(gano) − P(pierdo), no la media de rondas.

- **Para la media** [C, B]: 4,3403 rondas en 4×6 (Koyama y Lai) y 5,2131 en «Bulls and Cows» (Tanaka). En 4×10 nadie
  ha publicado la media óptima: está entre 4,742 [D] y 5,621, que es lo que consigue la entropía [C].
- **En la carrera** [C]: minimizar la media no es exactamente lo óptimo. Al árbol de media óptima se le puede sacar
  ventaja (hasta +0,017 de saldo en 2×6). El árbol de equilibrio que hemos encontrado tiene la misma media pero menos
  partidas largas.
- **Además, conviene mirar al rival**: si al rival le queda un único código posible, hay que intentar un código
  compatible (se demuestra, [D]). Si se conoce la ronda en que va a acertar, se saca más (+0,053 en 2×6) [C]. En 4×10
  esto pesa menos que elegir bien la heurística: +0,012 frente a +0,14.
- **Entre las estrategias de la app** [C]: la **entropía** gana a la minimax en media y en la carrera (saldo +0,14 en
  4×10). La aleatoria pierde contra la entropía por 0,29 [E].

## 2. Modelo

En dos líneas: el código es un elemento de un conjunto finito C, cada respuesta parte los candidatos y el adivinador es
un árbol de decisión. La partida real es una **carrera simultánea** entre dos de esos procesos.

- **C** es el conjunto de códigos válidos: n cifras en base m que cumplen las restricciones (catálogo de `src/motor`).
  Los intentos también tienen que estar en C, como dice el texto de Juan Luis.
- La respuesta r(g, c) = (muertos, heridos) es la de `src/motor/respuesta.js`. Con n cifras hay como mucho
  b = (n+1)(n+2)/2 − 2 respuestas distintas del acierto (pares con muertos + heridos ≤ n, sin (n−1, 1) ni (n, 0)). En
  4 cifras, b = 13.
- **Candidatos**: los códigos de C compatibles con todas las respuestas recibidas. Si nadie hace trampas, el código del
  rival siempre es uno de ellos.
- **Adivinador determinista**: un árbol que en cada conjunto de candidatos S (y, si mira al rival, según el estado del
  rival) elige un intento g ∈ C. Sea T(c) la ronda en que escribe c. Un **adivinador mixto** sortea un árbol antes de
  empezar.
- **Quien elige el código**: una lotería q sobre C.
- **Tres criterios para adivinar**:
  1. **Media**: E[T] con el código al azar uniforme. Es el problema clásico de Mastermind.
  2. **Peor caso**: máx T. Es el de Knuth, y coincide con jugar contra un rival que hace trampas; eso es de la tarea 06.
  3. **Carrera**: la partida de Juan Luis. A y B adivinan a la vez y gana quien tenga menor T; con igual T, empate. El
     pago de A es P(T_A < T_B) − P(T_A > T_B), y es un juego simétrico de suma cero.
- **Información en la carrera**: cada jugador conoce su propio código, los intentos del rival y sus propias respuestas.
  Por eso **sabe exactamente qué candidatos le quedan al rival**. Una estrategia «que no mira al rival» ignora eso; una
  «que mira» lo usa.
- **Simetrías**: el grupo G de pares (permutación de posiciones, permutación de cifras) que llevan C en C. Una **órbita**
  o «tipo de código» es lo que se obtiene de un código aplicándole G. Sin restricciones, el tipo es el patrón de
  repeticiones; con restricciones, G puede ser más pequeño y los tipos, más finos.

## 3. Demostrado

En dos líneas: existen estrategias óptimas en los tres sentidos, y pueden tomarse simétricas. Además: frente a un rival
que acierta seguro, solo vale intentar un candidato, y hay cotas inferiores de conteo para la media y el peor caso.

**[D1] Existencia.** En el juego «quien elige contra quien adivina» con pago E[T], y en la carrera, hay estrategias
óptimas (en general mixtas) y un valor.

*Demostración.*
- *Juego del código*: los códigos son finitos. Se puede suponer que el adivinador nunca hace un intento que no
  separa nada y no acierta (todos los candidatos dan la misma respuesta y g no es el código). Quitar ese intento
  adelanta una ronda todos los códigos de esa rama y no retrasa ninguno, así que esos árboles quedan dominados.
- Los árboles sin intentos inútiles tienen profundidad ≤ |C| y son un número finito. El juego es entonces un juego
  matricial finito y vale el teorema minimax de von Neumann.
- *Carrera*: hay que imponer un tope de R = |C| rondas, con empate si se llega a él. El tope no cambia nada para quien
  juegue con sensatez: intentar siempre un candidato acierta en ≤ |C| rondas.
- Con el tope, las estrategias puras (lo que hago según todo lo que he visto) son finitas, y otra vez vale el teorema
  minimax. Como el juego es simétrico (mismas reglas para los dos y pago antisimétrico), su valor es 0. ∎

**[D2] Simetría.** Hay una lotería óptima para quien elige que es uniforme dentro de cada órbita, y una estrategia óptima
para quien adivina que es «simetrizada».

*Demostración.*
- Para h = (π, σ) ∈ G, r(h g, h c) = r(g, c). Los muertos cuentan las posiciones con la misma cifra, y π y σ las
  conservan. La suma muertos + heridos es Σ_d min(#d en g, #d en c), y σ solo renombra las cifras.
- Por tanto, si el árbol τ adivina c en T rondas, el árbol hτ (aplicar h a cada intento) adivina hc en las mismas T, y
  E_{hq}[T_{hτ}] = E_q[T_τ].
- Sea q óptima, es decir, q maximiza f(q) = min_τ E_q[T_τ]. Entonces f(hq) = f(q) para todo h, y f es cóncava (mínimo
  de funciones lineales). Por eso q̄ = (1/|G|) Σ_h hq cumple f(q̄) ≥ f(q): q̄ también es óptima, y es constante en cada
  órbita.
- El argumento simétrico vale para el adivinador: sortear h ∈ G uniforme y jugar hτ. ∎

**[D3] Simetrizar cualquier árbol acota lo que puede ganar quien elige.**
- Si el adivinador juega hτ con h uniforme en G, la ronda media en que acierta un código c es la **media de T_τ en la
  órbita de c**: hc recorre la órbita de c de forma uniforme, por órbita-estabilizador.
- Por tanto, si v es el valor del juego del código y τ cualquier árbol:

  media óptima con código uniforme ≤ v ≤ máx_órbitas (media de T_τ en la órbita).

  La primera desigualdad sale de que quien elige puede jugar uniforme; la segunda, de la estrategia simetrizada. ∎
- Consecuencia práctica: **si el ordenador sortea una simetría al empezar, un humano no puede aprovecharse de que su
  árbol sea fijo.** Contra un árbol fijo conocido sí se puede: basta elegir uno de los códigos que el árbol tarda más en
  encontrar, y ese máximo está por encima de la media (tabla `grandes-por-tipo`).

**[D4] El pago de la carrera sin mirar al rival.** Si ninguno mira al otro, T_A y T_B son independientes y el pago de A
es E[u(T_A)], con u(t) = P(T_B > t) − P(T_B < t).

- u es decreciente, pero no es lineal.
- Por eso **la mejor respuesta maximiza una utilidad esperada, no minimiza la media**. Solo coinciden si u es afín
  donde importa.
- La mejor respuesta exacta se calcula con la misma programación dinámica que la media, cambiando −t por u(t)
  (`crearUtilidadOptima` en `nucleo.js`).

*Demostración.* P(gana A) − P(gana B) = Σ_t P(T_A = t) [P(T_B > t) − P(T_B < t)], por independencia. ∎

**[D5] «Jugársela».** Supongamos que en la ronda t el rival tiene un único candidato y lo va a intentar (lo hace
cualquier estrategia sensata). Entonces el mejor intento propio es el candidato más probable, y con el código al azar
uniforme da lo mismo cuál de ellos. Cualquier intento que no sea candidato da probabilidad 0 de empatar.

*Demostración.* El rival acierta en la ronda t, así que ya no se puede ganar. Se empata si y solo si se acierta en esta
misma ronda, y eso pasa con la probabilidad (a posteriori) de que el código sea el intento: 0 si no es candidato y
1/|S| si lo es (con prior uniforme). ∎

**[D6] Cotas por conteo.**
- En la ronda d se pueden acertar como mucho b^(d−1) códigos: un árbol tiene como mucho b^(d−1) nodos en el nivel d y
  cada uno acierta como mucho un código. Repartiendo los N códigos en los niveles más bajos posibles:
  - **Media**: E[T] ≥ (Σ_d d · k_d)/N, con k_d = min(b^(d−1), lo que quede).
  - **Peor caso**: máx T ≥ el menor D con 1 + b + … + b^(D−1) ≥ N.
- Con n = 4 (b = 13) (`node investigacion/sin-trampas/cotas.js 4 1296 4 10000 4 5040`):
  - 4×6: E ≥ 3,847 y peor caso ≥ 4.
  - 4×10: E ≥ 4,742 y peor caso ≥ 5.
  - 4×10 sin repetición: E ≥ 4,488 y peor caso ≥ 5.
- Son cotas flojas (los óptimos reales son 4,340 y 5 en 4×6), pero son las únicas demostradas aquí para 4×10. ∎

## 4. Calculado

En dos líneas: con programación dinámica exacta sobre conjuntos de candidatos, y juegos matriciales resueltos por
símplex, se han resuelto las tres preguntas en casos de hasta 256 códigos (la media) o unos 160 (los juegos). En 4×6, 4×8 y 4×10 se han recorrido
enteras las estrategias de la app.

**Método.**
- `nucleo.js` precalcula la tabla de respuestas |C|×|C| usando `src/motor`.
- **Árbol óptimo** (media ponderada, utilidad general o peor caso): búsqueda en profundidad con memoria por conjunto de
  candidatos. Considera todos los intentos válidos, quitando los que dan la misma partición. Poda con la cota [D6]
  aplicada a cada parte.
- **Juegos matriciales**: `lp.js` (símplex con regla de Bland). Cada solución se certifica: la mejor respuesta de cada
  lado iguala el valor con diferencia < 1e-9.
- **Juego del código y equilibrio de la carrera**: por **doble oráculo**. Se resuelve el juego restringido a unas pocas
  estrategias, se calcula la mejor respuesta exacta contra la solución y se añade, hasta que no mejora. Cuando para, la
  solución es exacta para el juego entero.

**Comprobaciones.**
- `node --test "investigacion/sin-trampas/*.test.js"`: 11 pruebas.
  - Piedra, papel o tijera, y un 2×2 resuelto a mano, para el resolvedor.
  - n = 1, donde lo óptimo es (m+1)/2 de media y m en el peor caso.
  - 2×2 hecho a mano (media 8/4, peor caso 3).
  - Las heurísticas reimplementadas eligen lo mismo que `elegirIntento` de la app en todos los nodos de 3×4 y 2×5.
  - El árbol óptimo reproduce su valor.
- **Contra la bibliografía**:
  - Minimax en 4×6 da 5801/1296 = 4,4761 con 0011, como la tabla de Ville para el criterio de Knuth (y como el LEEME de
    la app). La entropía da 5722/1296 = 4,4151 con 0123. Ville da 5723 para la entropía de Neuwirth y anota 5722 para Kooi; la diferencia puede venir de cómo se deshacen los empates.
  - Los valores del juego del código que salen aquí coinciden **exactamente** con los de Bonnet y Viennot (2016):
    - 2×3: 29/12;
    - 3×4: 219/68 = 3,220588;
    - 4×3: 67/22 = 3,045455.
  - En 2×3, además, la lotería óptima es la de Pearson (1982): 1/6 a cada «aa» y 1/12 a cada «ab».
  - Los peores casos óptimos coinciden con dos fórmulas publicadas:
    - la de Goddard para 2 cifras, ⌊m/2⌋ + 2: 3, 4, 4, 5, 6 y 7 en 2×3, 2×4, 2×5, 2×6, 2×8 y 2×10;
    - la de Jäger y Peczarski para 3 cifras, ⌊(m−1)/3⌋ + 4 para m ≥ 5: 5 en 3×5.

**Cómo reproducir cada tabla** (desde la raíz del repositorio; los tiempos son de este Mac, con la máquina muy cargada
por otras sesiones):
- `medias-exactas`: `node investigacion/sin-trampas/lanzar-pequenos.js 20 4 <índices de casos.js>`, o un caso suelto
  con `node investigacion/sin-trampas/pequenos.js <índice>`.
- `media-contra-peor-caso`: `node investigacion/sin-trampas/conflicto.js <índices>`.
- `elegir-codigo`: `node investigacion/sin-trampas/juego-codigo.js <índices>`.
- `carrera-exacta` y `carrera-equilibrio`: `node investigacion/sin-trampas/carrera.js <índices>`.
- `grandes`, `grandes-por-tipo` y `grandes-carrera`: `node investigacion/sin-trampas/grande.js 4 6 20000`,
  `… 4 8 50000`, `… 4 10 sin-repeticion 50000` y `… 4 10 50000`. El de 4×10 tarda unos 3 min y necesita unos 100 MB
  para la tabla.
- Después, `node investigacion/sin-trampas/informe.js` rehace `docs/investigacion/sin-trampas.json` y estas tablas.

**Hasta dónde llega el cálculo exacto.**
- La media óptima sale en segundos hasta unos 100 códigos y en decenas de segundos hasta 160. 4×4 (256 códigos) tardó
  221 s: 905/256 = 3,5352.
- 3×6 (216), 4×5 (625), 4×6 sin repetición (360) y 4×6 (1296) no terminaron dentro del tope de 20 min por caso con la
  máquina cargada; ver «Abierto». Para 4×6 la bibliografía da el valor (5625/1296).
- El juego del código y el equilibrio de la carrera son más caros: rehacen la programación dinámica en cada vuelta.

**Tabla `medias-exactas` · Adivinar sin trampas: media óptima exacta y estrategias de la app (códigos al azar)**

| Caso | Códigos | Media óptima | Suma óptima | Peor caso óptimo | Entropía (media / máx.) | Minimax (media / máx.) | Aleatoria entre compatibles | Primer intento óptimo | Segundos |
|---|---|---|---|---|---|---|---|---|---|
| 2×3 | 9 | 2,3333 | 21/9 | 3 | 2,3333 / 3 | 2,6667 / 4 | 2,4815 | 01 | 0 |
| 2×4 | 16 | 2,8125 | 45/16 | 4 | 2,8125 / 4 | 2,8125 / 4 | 2,9427 | 01 | 0 |
| 2×5 | 25 | 3,24 | 81/25 | 4 | 3,24 / 4 | 3,36 / 5 | 3,4033 | 01 | 0,1 |
| 2×6 | 36 | 3,6667 | 132/36 | 5 | 3,6667 / 5 | 3,6667 / 5 | 3,8727 | 01 | 0,1 |
| 3×3 | 27 | 2,7037 | 73/27 | 4 | 2,7037 / 4 | 2,7407 / 4 | 2,8807 | 001 | 0 |
| 3×4 | 64 | 3,2188 | 206/64 | 4 | 3,25 / 4 | 3,375 / 4 | 3,367 | 001 | 0,5 |
| 4×3 | 81 | 3,037 | 246/81 | 4 | 3,0864 / 4 | 3,1728 / 4 | 3,2169 | 0012 | 0,4 |
| 2×8 | 64 | 4,4375 | 284/64 | 6 | 4,4375 / 6 | 4,4531 / 6 | 4,826 | 01 | 2,8 |
| 3×5 | 125 | 3,608 | 451/125 | 5 | 3,624 / 5 | 3,704 / 5 | 3,8189 | 012 | 22,8 |
| 2×10 | 100 | 5,17 | 517/100 | 7 | 5,17 / 7 | 5,2 / 7 | 5,7937 | 01 | 25,6 |
| 3×5 sin-repeticion | 60 | 3,2667 | 196/60 | 4 | 3,2667 / 4 | 3,35 / 4 | 3,3014 | 012 | 0,2 |
| 3×6 sin-repeticion | 120 | 3,6333 | 436/120 | 5 | 3,6333 / 5 | 3,75 / 5 | 3,6927 | 012 | 4,4 |
| 4×5 sin-repeticion | 120 | 3,85 | 462/120 | 5 | 3,8583 / 5 | 3,975 / 5 | 3,9484 | 0123 | 38,6 |
| 3×6 sin-consecutivas-iguales | 150 | 3,7067 | 556/150 | 5 | 3,74 / 5 | 3,86 / 5 | 3,8868 | 012 | 24 |
| 4×4 sin-consecutivas-iguales | 108 | 3,2037 | 346/108 | 4 | 3,2685 / 4 | 3,2685 / 4 | 3,4014 | 0102 | 6,5 |
| 4×6 paridad-alterna | 162 | 3,4321 | 556/162 | 4 | 3,4815 / 5 | 3,6852 / 4 | 3,6279 | 0103 | 8,4 |
| 3×6 sin-dos-pares-seguidas | 135 | 3,6667 | 495/135 | 5 | 3,7037 / 5 | 3,8593 / 5 | 3,9693 | 013 | 23,7 |
| 3×6 diferencia-minima(k=3) | 78 | 3,3846 | 264/78 | 4 | 3,4103 / 4 | 3,5641 / 4 | 3,649 | 024 | 0,6 |
| 4×4 | 256 | 3,5352 | 905/256 | 4 | 3,5625 / 4 | 3,5898 / 4 | 3,7494 | 0012 | 1005,1 |

Exacto: árbol óptimo por programación dinámica sobre todos los intentos válidos (investigacion/sin-trampas/pequenos.js, que llama a nucleo.js). Las heurísticas se recorren enteras; la aleatoria es su media exacta sobre el azar. Rondas contadas incluyendo el intento que acierta.

**Tabla `media-contra-peor-caso` · ¿Se puede ser óptimo en media y en peor caso a la vez?**

| Caso | Peor caso óptimo | Media óptima | Mejor media sin pasar del peor caso óptimo | ¿Choque? |
|---|---|---|---|---|
| 2×3 | 3 | 21/9 = 2,3333 | 21/9 = 2,3333 | no |
| 2×4 | 4 | 45/16 = 2,8125 | 45/16 = 2,8125 | no |
| 2×5 | 4 | 81/25 = 3,24 | 81/25 = 3,24 | no |
| 2×6 | 5 | 132/36 = 3,6667 | 132/36 = 3,6667 | no |
| 3×3 | 4 | 73/27 = 2,7037 | 73/27 = 2,7037 | no |
| 3×4 | 4 | 206/64 = 3,2188 | 206/64 = 3,2188 | no |
| 4×3 | 4 | 246/81 = 3,037 | 246/81 = 3,037 | no |
| 3×5 sin-repeticion | 4 | 196/60 = 3,2667 | 196/60 = 3,2667 | no |
| 4×6 paridad-alterna | 4 | 556/162 = 3,4321 | 556/162 = 3,4321 | no |
| 3×6 diferencia-minima(k=3) | 4 | 264/78 = 3,3846 | 265/78 = 3,3974 | sí |

investigacion/sin-trampas/conflicto.js. Exacto.

**Tabla `elegir-codigo` · Elegir el código: valor del juego (quien elige contra quien adivina, pago = rondas medias) frente a elegir al azar**

| Caso | Rondas medias si el código es uniforme | Valor del juego (elección óptima) | Ganancia | Pesos óptimos por tipo de código (uniforme entre paréntesis) |
|---|---|---|---|---|
| 2×3 | 2,3333 | 2,4167 | +0,0833 | 00: 0,5 (0,333) · 01: 0,5 (0,667) |
| 2×4 | 2,8125 | 2,8125 | +0 | 00: 0,25 (0,25) · 01: 0,75 (0,75) |
| 2×5 | 3,24 | 3,2667 | +0,0267 | 00: 0,333 (0,2) · 01: 0,667 (0,8) |
| 3×3 | 2,7037 | 2,7037 | +0 | 000: 0,111 (0,111) · 001: 0,667 (0,667) · 012: 0,222 (0,222) |
| 3×4 | 3,2188 | 3,2206 | +0,0018 | 000: 0,118 (0,063) · 001: 0,529 (0,563) · 012: 0,353 (0,375) |
| 4×3 | 3,037 | 3,0455 | +0,0084 | 0000: 0 (0,037) · 0001: 0,364 (0,296) · 0011: 0,273 (0,222) · 0012: 0,364 (0,444) |
| 3×5 sin-repeticion | 3,2667 | 3,2667 | +0 | 012: 1 (1) |
| 4×4 sin-consecutivas-iguales | 3,2037 | 3,2917 | +0,088 | 0101: 0 (0,111) · 0102: 0 (0,444) · 0120: 0 (0,222) · 0123: 1 (0,222) |
| 4×6 paridad-alterna | 3,4321 | 3,4324 | +0,0003 | 0101: 0,135 (0,111) · 0103: 0,541 (0,444) · 0123: 0,324 (0,444) |
| 3×6 diferencia-minima(k=3) | 3,3846 | 3,3919 | +0,0073 | 004: 0,081 (0,077) · 005: 0,081 (0,077) · 014: 0,162 (0,154) · 015: 0,162 (0,154) · 024: 0,324 (0,308) · 025: 0,108 (0,154) · 044: 0,081 (0,077) |

investigacion/sin-trampas/juego-codigo.js: doble oráculo; el juego restringido se resuelve con lp.js y la mejor respuesta es exacta, así que el valor es exacto (diferencia entre las dos cotas < 1e-9). Cada tipo de código es una órbita por permutaciones de posiciones y de cifras que respetan las reglas; el representante es el menor código de la órbita. Los pesos óptimos pueden no ser únicos.

**Tabla `carrera-exacta` · Carrera simultánea (códigos al azar): saldo P(gano) − P(pierdo) de la media óptima contra otras estrategias**

| Caso | contra peor caso óptimo | contra minimax | contra entropía | contra aleatoria | Lo más que se le saca a la media óptima | Conociendo la ronda en que acierta el rival | Regla «jugársela» |
|---|---|---|---|---|---|---|---|
| 2×3 | +0,0988 | +0,2469 | +0 | +0,0988 | +0 | +0 | +0 |
| 2×4 | +0,1797 | +0 | +0 | +0,0785 | +0 | +0 | +0 |
| 2×5 | +0,1344 | +0,0992 | +0,0192 | +0,0877 | 0 | +0,0192 | +0 |
| 2×6 | +0,1188 | +0,0015 | -0,0069 | +0,0862 | +0,017 | +0,0532 | +0,00463 |
| 3×3 | +0,1811 | +0,0261 | 0 | +0,1266 | 0 | 0 | +0 |
| 3×4 | +0,4854 | +0,1274 | +0,0239 | +0,1048 | +0,0039 | +0,0083 | +0 |
| 4×3 | +0,4681 | +0,12 | +0,0401 | +0,139 | +0,0008 | +0,0069 | +0 |
| 3×5 sin-repeticion | +0,4 | +0,07 | +0 | +0,0348 | +0 | +0,0028 | +0 |
| 3×6 sin-consecutivas-iguales | +0,3312 | +0,1165 | +0,0295 | +0,1233 | +0,0052 | +0,0088 | +0,00213 |
| 4×4 sin-consecutivas-iguales | +0,3457 | +0,0556 | +0,0535 | +0,1398 | 0 | +0,0009 | +0,00009 |
| 4×6 paridad-alterna | +0,4273 | +0,213 | +0,0425 | +0,121 | +0,0102 | +0,0171 | +0,00613 |
| 3×6 sin-dos-pares-seguidas | +0,3599 | +0,1362 | +0,0335 | +0,1787 | +0,0137 | +0,0249 | +0,00461 |
| 3×6 diferencia-minima(k=3) | +0,3711 | +0,1593 | +0,0242 | +0,1435 | +0,0173 | +0,0204 | +0,00937 |

investigacion/sin-trampas/carrera.js. Exacto. «Lo más que se le saca»: mejor respuesta exacta entre estrategias que no miran al rival. «Conociendo la ronda»: si el rival juega un árbol determinista conocido, como uno sabe su propio código sabe en qué ronda acertará el rival y juega para eso. «Jugársela»: si al rival le queda un único código posible, intentar un código compatible (ganancia sobre no hacerlo).

**Tabla `carrera-equilibrio` · Carrera: la estrategia de equilibrio (entre las que no miran al rival) frente a la de media óptima**

| Caso | Media del equilibrio | Media óptima | Distribución de rondas del equilibrio (1, 2, 3…) | Distribución de la media óptima (1, 2, 3…) |
|---|---|---|---|---|
| 2×3 | 2,3333 | 2,3333 | 0,111 · 0,444 · 0,444 · 0 · 0 · 0 · 0 | 0,111 · 0,444 · 0,444 · 0 · 0 · 0 · 0 |
| 2×4 | 2,8125 | 2,8125 | 0,063 · 0,25 · 0,5 · 0,188 · 0 · 0 · 0 | 0,063 · 0,25 · 0,5 · 0,188 · 0 · 0 · 0 |
| 2×5 | 3,24 | 3,24 | 0,04 · 0,16 · 0,4 · 0,32 · 0,08 · 0 · 0 | 0,04 · 0,16 · 0,4 · 0,32 · 0,08 · 0 · 0 |
| 2×6 | 3,6667 | 3,6667 | 0,028 · 0,056 · 0,278 · 0,5 · 0,139 · 0 · 0 | 0,028 · 0,111 · 0,222 · 0,444 · 0,194 · 0 · 0 |
| 3×3 | 2,7037 | 2,7037 | 0,037 · 0,259 · 0,667 · 0,037 · 0 · 0 · 0 | 0,037 · 0,259 · 0,667 · 0,037 · 0 · 0 · 0 |
| 3×4 | 3,2188 | 3,2188 | 0,016 · 0,078 · 0,578 · 0,328 · 0 · 0 · 0 | 0,016 · 0,094 · 0,547 · 0,344 · 0 · 0 · 0 |
| 4×3 | 3,037 | 3,037 | 0,012 · 0,086 · 0,753 · 0,148 · 0 · 0 · 0 | 0,012 · 0,099 · 0,728 · 0,16 · 0 · 0 · 0 |
| 3×5 sin-repeticion | 3,2667 | 3,2667 | 0,017 · 0,083 · 0,517 · 0,383 · 0 · 0 · 0 | 0,017 · 0,083 · 0,517 · 0,383 · 0 · 0 · 0 |
| 3×6 sin-consecutivas-iguales | 3,7067 | 3,7067 | 0,007 · 0,04 · 0,287 · 0,573 · 0,093 · 0 · 0 | 0,007 · 0,04 · 0,26 · 0,627 · 0,067 · 0 · 0 |
| 4×4 sin-consecutivas-iguales | 3,2037 | 3,2037 | 0,009 · 0,102 · 0,565 · 0,324 · 0 · 0 · 0 | 0,009 · 0,102 · 0,565 · 0,324 · 0 · 0 · 0 |
| 4×6 paridad-alterna | 3,4321 | 3,4321 | 0,006 · 0,068 · 0,451 · 0,438 · 0,037 · 0 · 0 | 0,006 · 0,068 · 0,426 · 0,488 · 0,012 · 0 · 0 |
| 3×6 sin-dos-pares-seguidas | 3,6667 | 3,6667 | 0,007 · 0,03 · 0,319 · 0,578 · 0,067 · 0 · 0 | 0,007 · 0,044 · 0,267 · 0,637 · 0,044 · 0 · 0 |
| 3×6 diferencia-minima(k=3) | 3,3846 | 3,3846 | 0,013 · 0,064 · 0,5 · 0,372 · 0,051 · 0 · 0 | 0,013 · 0,064 · 0,462 · 0,449 · 0,013 · 0 · 0 |

investigacion/sin-trampas/carrera.js (doble oráculo con mejor respuesta exacta; termina cuando nadie saca nada). Exacto.

**Tabla `grandes` · Casos grandes: estrategias de la app recorridas sobre todos los códigos**

| Caso | Estrategia | Primer intento | Rondas medias | Máximo | Distribución (1, 2, 3…) |
|---|---|---|---|---|---|
| 4×6 | minimax | 0011 | 4,4761 (5801/1296) | 5 | 0,001 · 0,005 · 0,048 · 0,411 · 0,535 · 0 · 0 · 0 · 0 |
| 4×6 | entropia | 0123 | 4,4151 (5722/1296) | 6 | 0,001 · 0,003 · 0,055 · 0,472 · 0,46 · 0,009 · 0 · 0 · 0 |
| 4×6 | aleatoria | (al azar) | 4,64 ± 0,012 | 8 | 0,001 · 0,011 · 0,076 · 0,326 · 0,442 · 0,134 · 0,01 · 0 · 0 |
| 4×8 | minimax | 0123 | 5,1831 (21230/4096) | 6 | 0 · 0 · 0,014 · 0,122 · 0,53 · 0,334 · 0 · 0 · 0 |
| 4×8 | entropia | 0123 | 5,0508 (20688/4096) | 7 | 0 · 0,001 · 0,017 · 0,145 · 0,602 · 0,233 · 0,001 · 0 · 0 |
| 4×8 | aleatoria | (al azar) | 5,422 ± 0,009 | 9 | 0 · 0,004 · 0,026 · 0,135 · 0,362 · 0,343 · 0,114 · 0,015 · 0,001 |
| 4×10 sin-repeticion | minimax | 0123 | 5,3847 (27139/5040) | 7 | 0 · 0,001 · 0,009 · 0,102 · 0,421 · 0,427 · 0,04 · 0 · 0 |
| 4×10 sin-repeticion | entropia | 0123 | 5,2429 (26424/5040) | 8 | 0 · 0,001 · 0,012 · 0,121 · 0,493 · 0,353 · 0,019 · 0 · 0 |
| 4×10 sin-repeticion | aleatoria | (al azar) | 5,474 ± 0,009 | 9 | 0 · 0,003 · 0,021 · 0,119 · 0,355 · 0,37 · 0,122 · 0,01 · 0 |
| 4×10 | minimax | 0123 | 5,8103 (58103/10000) | 7 | 0 · 0 · 0,005 · 0,038 · 0,237 · 0,581 · 0,139 · 0 · 0 |
| 4×10 | entropia | 0123 | 5,6209 (56209/10000) | 8 | 0 · 0,001 · 0,007 · 0,049 · 0,33 · 0,542 · 0,072 · 0 · 0 |
| 4×10 | aleatoria | (al azar) | 6,169 ± 0,01 | 11 | 0 · 0,001 · 0,011 · 0,06 · 0,2 · 0,349 · 0,261 · 0,092 · 0,022 |

investigacion/sin-trampas/grande.js. Minimax y entropía: exacto (árbol entero). Aleatoria: simulación con 50.000 partidas (20.000 en 4×6), intervalo de confianza del 95 %; su «máximo» es el de la muestra.

**Tabla `grandes-por-tipo` · Casos grandes: rondas medias que necesita cada estrategia según el tipo de código (patrón de repeticiones)**

| Caso | Tipo (repeticiones) | Códigos | Minimax | Entropía | Aleatoria (simulada) |
|---|---|---|---|---|---|
| 4×6 | 4 | 6 | 4,167 | 4 | 4,26 |
| 4×6 | 3+1 | 120 | 4,45 | 4,417 | 4,57 |
| 4×6 | 2+2 | 90 | 4,378 | 4,311 | 4,6 |
| 4×6 | 2+1+1 | 720 | 4,472 | 4,515 | 4,67 |
| 4×6 | 1+1+1+1 | 360 | 4,522 | 4,247 | 4,62 |
| 4×8 | 4 | 8 | 4,625 | 4,5 | 4,85 |
| 4×8 | 3+1 | 224 | 5,228 | 4,955 | 5,38 |
| 4×8 | 2+2 | 168 | 5,101 | 5,012 | 5,4 |
| 4×8 | 2+1+1 | 2016 | 5,181 | 5,173 | 5,46 |
| 4×8 | 1+1+1+1 | 1680 | 5,191 | 4,924 | 5,38 |
| 4×10 sin-repeticion | 1+1+1+1 | 5040 | 5,385 | 5,243 | 5,47 |
| 4×10 | 4 | 10 | 5,5 | 5 | 5,6 |
| 4×10 | 3+1 | 360 | 5,733 | 5,653 | 6,13 |
| 4×10 | 2+2 | 270 | 5,715 | 5,6 | 6,16 |
| 4×10 | 2+1+1 | 4320 | 5,846 | 5,734 | 6,24 |
| 4×10 | 1+1+1+1 | 5040 | 5,791 | 5,524 | 6,11 |

investigacion/sin-trampas/grande.js. «2+1+1» = una cifra repetida dos veces y otras dos distintas (p. ej. 0012); «1+1+1+1» = cuatro distintas. Minimax y entropía: exacto; aleatoria: simulación (pocas muestras en los tipos raros).

**Tabla `grandes-carrera` · Casos grandes: carrera entre estrategias de la app (saldo P(gana la primera) − P(gana la segunda))**

| Caso | Minimax contra entropía | Aleatoria contra entropía | Regla «jugársela» con entropía (ganancia) | Regla «jugársela» con minimax (ganancia) |
|---|---|---|---|---|
| 4×6 | -0,0603 (gana 0,248, empata 0,443, pierde 0,309) | -0,156 ± 0,008 | +0,0065 | +0,0049 |
| 4×8 | -0,1049 (gana 0,24, empata 0,415, pierde 0,345) | -0,227 ± 0,006 | +0,0068 | +0,0058 |
| 4×10 sin-repeticion | -0,102 (gana 0,263, empata 0,372, pierde 0,365) | -0,145 ± 0,005 | +0,0055 | +0,0059 |
| 4×10 | -0,1394 (gana 0,228, empata 0,405, pierde 0,367) | -0,29 ± 0,006 | +0,0115 | +0,0105 |

investigacion/sin-trampas/grande.js. Entre árboles deterministas, exacto; con la aleatoria, simulación con IC 95 %. «Jugársela»: los dos juegan el mismo árbol y uno de ellos, cuando al rival le queda un único código posible, intenta un código compatible.

**Lectura de las tablas.**
- *Elegir el código.*
  - Cuando la lotería óptima no es la uniforme, lo que cambia es el peso de los tipos «raros». En 2×3, 2×5 y 3×4 conviene
    elegir **más** a menudo los códigos de una sola cifra; en 4×3 y 4×6, **nunca**. Así que no hay una regla simple del
    tipo «evita las repeticiones».
  - En todos los casos la ganancia es pequeña, salvo con «sin consecutivas iguales» en 4×4.
- *Adivinar en media.* La entropía empata con el óptimo en 9 de los 19 casos pequeños y se queda a menos de 0,07 en el
  resto. Minimax queda siempre igual o peor que la entropía en media (hasta 0,33 en 2×3), aunque a veces tiene mejor
  peor caso.
- *Media frente a peor caso.* Solo en uno de los diez casos comprobados (3×6 con diferencia mínima k = 3) hay que
  renunciar a algo: 1/78 de ronda. En 4×6 pasa lo mismo, con 1/1296 de ronda: Koyama y Lai necesitan 6 intentos y con
  5 la mejor media es 5626/1296.
- *Carrera.*
  - **Contra el árbol de media óptima se puede ganar** en 2×6, 3×4, 4×3, 4×6 paridad alterna, 3×6 diferencia mínima y
    3×6 sin consecutivas iguales.
  - El árbol que lo hace y que resulta ser el equilibrio tiene, en todos los casos calculados, la **misma media** que el
    óptimo pero **menos partidas largas**. Por ejemplo, en 2×6 la media óptima deja un 19,4 % de partidas de 5 rondas y
    el equilibrio un 13,9 %.
  - Tener la misma media no basta: en 2×6 la entropía y nuestro árbol de media óptima tienen los dos 132/36, y la
    entropía gana la carrera por 0,0069.
  - Tanaka (2022) encontró lo mismo en Bulls and Cows: la estrategia fija «más fuerte» tiene media 5,221, peor que la
    óptima (5,213), y gana al 50,208 % contra ella.
- *Mirar al rival.*
  - Conocer la ronda en que acertará el rival vale entre 0 y +0,053 según el caso.
  - La regla «jugársela» vale poco en los casos pequeños, porque el árbol óptimo casi siempre intenta ya un candidato
    cuando importa. En los grandes, con las heurísticas de la app, da +0,005 a +0,012.

## 5. Abierto

En dos líneas: falta el óptimo de la carrera completa (con estrategias que miran al rival) y todo lo exacto en 4×10.
Lo que sigue son conjeturas con su evidencia, no resultados.

- **[A1] La media óptima en 4×10 con repetición (10 000 códigos).**
  - No está publicada; el agente de bibliografía no la encontró.
  - Cotas: 4,742 [D6] ≤ E* ≤ 5,6209 [C]; la segunda es la entropía de la app, que empieza con 0123.
  - El peor caso óptimo es 7 (Jäger y Peczarski 2009) [B].
- **[A2] El equilibrio de la carrera que mira al rival.**
  - Con códigos privados es un juego de información incompleta: cada uno sabe su código, y con él cuánto le falta al
    rival si el rival es predecible. No se ha calculado.
  - Cotas parciales:
    - frente a un rival determinista y conocido, saber su ronda de acierto da hasta +0,053 (tabla `carrera-exacta`);
    - frente a un rival desconocido, solo [D5] está demostrado.
  - Conjetura razonable: lo que de verdad paga es lo que hace [D5] en un caso extremo, jugársela un poco antes cuando
    el rival va a acertar pronto. No sabemos cuánto antes.
- **[A3] ¿Hay siempre un árbol de media óptima que sea equilibrio de la carrera sin mirar al rival?**
  - Ha pasado en los 12 casos calculados: el equilibrio tiene siempre la media óptima, y siempre es un único árbol, sin mezcla.
  - Pero en Bulls and Cows la estrategia «más fuerte» de Tanaka tiene media mayor que la óptima. Falta saber si algún
    otro árbol de media óptima también es imbatible. Abierto.
- **[A4] La lotería óptima del código en la carrera** (pago P(gano) − P(pierdo), no E[T]).
  - Solo se ha calculado el juego con pago E[T].
  - Conjetura: casi uniforme, como en el de E[T], porque lo que mueve el pago son las mismas órbitas «fáciles» y
    «difíciles».
- **[A5] Casos exactos que no cupieron**:
  - Medias óptimas de 3×6, 4×5, 4×6 sin repetición y 4×6.
  - El juego del código en 3×6 «un par solo junto a impares» quedó sin cerrar tras 35 vueltas del doble oráculo. Las
    cotas valen igual: el valor está entre 3,6451 y 3,6989, y la uniforme da 495/135 = 3,6667.
  - En 4×4 el árbol de media óptima encontrado necesita 5 rondas y el peor caso óptimo es 4. No se ha calculado si hay
    un árbol óptimo en las dos cosas. Los valores del juego del código para
  4×4 (1629/460) y 4×5 (2463/625, donde la uniforme es óptima) están en Bonnet y Viennot (2016) [B], pero aquí no se han
  recalculado.

## 6. Qué debería hacer el ordenador de la app

En dos líneas: adivinar con entropía, sortear una simetría al empezar y jugársela cuando el rival vaya a acertar seguro.
Elegir su código al azar uniforme sigue siendo una buena decisión.

Son **propuestas**; cambiarlas toca `src/estrategias/` y lo decide Juan Luis (la tarea 07 puede hacerlo «si procede»).

1. **Estrategia por defecto para adivinar: `entropia`**, no `minimax`.
   - En media es mejor en todos los casos grandes: 4,415 contra 4,476 en 4×6 y 5,621 contra 5,810 en 4×10.
   - En la carrera, que es lo que se juega, gana a minimax por +0,06 (4×6), +0,10 (4×8 y Bulls and Cows) y +0,14 (4×10)
     de saldo.
   - En Bulls and Cows se queda a 0,030 rondas del óptimo de Tanaka: 26424 contra 26274/5040.
  - Su peor caso es una ronda mayor (8 contra 7 en 4×10). Si se quiere un nivel «prudente», minimax.
   - `aleatoria` sirve de nivel fácil: pierde 0,29 de saldo contra la entropía en 4×10.
2. **Sortear una simetría al empezar cada partida.**
   - Es una permutación de cifras y de posiciones que respete las reglas; para hallarla basta con comprobarla sobre C.
   - El ordenador juega el árbol transformado. No cuesta nada en media [D2, D3], y el humano no puede aprender qué
     códigos le cuestan más al árbol fijo.
   - Ese aprendizaje existe: contra la entropía de 4×10, los códigos tipo aabc piden 5,73 rondas de media, frente a
     5,52 los de cifras distintas y 5,0 los aaaa (tabla `grandes-por-tipo`).
3. **Regla «jugársela»** [D5]: si al humano le queda un único código posible, el ordenador intenta un candidato suyo.
   - El ordenador lo sabe sin hacer trampas: le basta contar los códigos compatibles con sus propias respuestas, lo que
     ya hace `contarPosibles`.
   - Gana +0,012 de saldo en 4×10 con entropía (exacto) y no cuesta nada.
4. **Elegir su código: uniforme entre los válidos**, como ahora.
   - Lo óptimo apenas se distingue: +0,0008 rondas en 4×6.
   - Si se quiere afinar, hay dos excepciones baratas: en 4×6 sin restricciones, no usar nunca aaaa; en 4×4 sin
     consecutivas iguales, usar solo códigos de cifras distintas.
   - Contra un humano no hay nada que explotar de forma sistemática, porque la mejor lotería es casi uniforme.

## 7. Bibliografía comprobada

En dos líneas: todo lo citado lo comprobó el 2026-12-21 un agente con búsqueda web, sobre el texto del artículo o sobre
fuentes secundarias fiables (lo que solo se vio de segunda mano se dice). No se cita nada que no se haya comprobado.

- **Knuth, D. E.** (1976–77). «The Computer as Master Mind». *J. Recreational Mathematics* 9(1), 1–6.
  - Comprobado en el texto (OCR en archive.org): el adivinador puede acertar siempre en 5 intentos o menos en 4×6, con
    la regla de minimizar el máximo de posibilidades restantes.
  - Su media (4,476 o 4,478) no está en el texto: viene de Ville y de Jäger y Peczarski.
- **Koyama, K. y Lai, T. W.** (1993). «An Optimal Mastermind Strategy». *J. Recreational Mathematics* 25(4), 251–256.
  Algunas fuentes lo fechan en 1994.
  - Original no visto. Resultado comprobado en Ville (2013), en Jäger y Peczarski (2009) y en la FAQ de sci.math.
  - Media óptima 5625/1296 = 4,3403, con 6 intentos en el peor caso; con un máximo de 5, la mejor media es 5626/1296.
- **Ville, G.** (2013). «An Optimal Mastermind (4,7) Strategy and More Results in the Expected Case». arXiv:1305.1010.
  - Comprobado en el texto.
  - Tabla de heurísticas en 4×6:
    - Knuth (máximo de posibilidades restantes) 5801/1296;
    - Irving (tamaño esperado) 5696;
    - Neuwirth (entropía) 5723, aunque Ville anota que Kooi da 5722;
    - Kooi («most parts») 5668;
    - óptimo 5625.
  - Media óptima 4×7 = 11228/2401.
- **Kooi, B.** (2005). «Yet Another Mastermind Strategy». *ICGA Journal* 28(1), 13–20. Metadatos comprobados (Crossref);
  resultado, vía Ville.
- **Neuwirth, E.** (1982). «Some strategies for Mastermind». *Zeitschrift für Operations Research* 26, B257–B278.
  - Metadatos comprobados (Crossref).
  - Su cifra original no se pudo comprobar; en 4×6 se usa la de Ville.
- **Chvátal, V.** (1983). «Mastermind». *Combinatorica* 3(3), 325–329. Metadatos comprobados; contenido vía Goddard:
  asintótica O(n log k / log n) intentos para k fijo.
- **Goddard, W.** (2004). «Mastermind revisited». *J. Combin. Math. Combin. Comput.* 51, 215–220. Comprobado en el
  preprint: tablas de media y peor caso para tamaños pequeños.
- **Jäger, G. y Peczarski, M.** (2009). «The number of pessimistic guesses in Generalized Mastermind». *Information
  Processing Letters* 109(12), 635–641.
  - Comprobado en el texto.
  - Peores casos óptimos hasta 8 cifras y 10 colores; en particular, 7 en 4×10 con repetición.
- **Jäger, G. y Peczarski, M.** (2015). «The worst case number of questions in Generalized AB game with and without
  white-peg answers». *Discrete Applied Mathematics* 184, 20–31 (arXiv:1306.1713).
  - Comprobado.
  - Peor caso óptimo de Bulls and Cows (4 cifras distintas de 10): 7.
- **Tanaka, T.** (1996). «An Optimal MOO Strategy». *Proc. 3rd Game Programming Workshop*, 202–209, en japonés.
  Traducción: arXiv:2207.04845.
  - Comprobado en el texto.
  - Media óptima de Bulls and Cows: 26274/5040 = 5,2131, con 7 intentos en el peor caso.
  - Sección 6: la estrategia fija que más gana contra la óptima tiene media 5,221 y gana el 50,208 % de las partidas.
    Contra ella ninguna estrategia fija pasa del 50 %.
- **Bonnet, F. y Viennot, S.** (2016). «Nash Equilibrium in Mastermind». *Computers and Games* (CG 2016), LNCS 10068,
  115–128.
  - Comprobado en el texto.
  - Valor del juego entre quien elige el código y quien adivina (pago E[T]) para todos los tamaños hasta 4×6:
    - 4×6: 5600/1290, sin los 6 códigos de una sola cifra y uniforme en el resto;
    - 2×3: 29/12; 3×4: 219/68; 4×3: 67/22; 4×4: 1629/460;
    - 4×5: 2463/625, igual que con la uniforme.
- **Pearson, K. R.** (1982). «Reducing two person, zero sum games with underlying symmetry». *J. Austral. Math. Soc.
  (Ser. A)* 33, 152–161. Metadatos comprobados; contenido vía Bonnet y Viennot: en 2×3, 1/6 a cada código de una cifra
  y 1/12 a cada uno de dos cifras, con valor 29/12.
- **Stuckman, J. y Zhang, G.-Q.** (2006). «Mastermind is NP-Complete». *INFOCOMP J. Computer Science* 5(2), 25–28
  (arXiv:cs/0512049). Decidir si hay un código compatible con unas respuestas es NP-completo.
- **Goodrich, M. T.** (2009). «On the algorithmic complexity of the Mastermind game with black-peg results».
  *Information Processing Letters* 109(13), 675–678.

**No comprobado y por eso no citado como fuente**:
- las medias originales de Irving (1978/79) y Neuwirth (1982);
- la página 226 de *Selected Papers on Fun and Games* de Knuth (2011);
- de Bondt (2004).

**No se encontró** ningún trabajo sobre la carrera simultánea en Mastermind con repetición, ni la media óptima de 4×10
con repetición.
