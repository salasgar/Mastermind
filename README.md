# Mastermind — muertos y heridos

**Jugar:** https://salasgar.github.io/Mastermind/

Juego de adivinar códigos para dos jugadores. Cada uno elige un código de n cifras en base m (por ejemplo, 4 cifras en
base 10). En cada ronda los dos intentan adivinar el del otro, y cada intento se responde con **muertos** (cifras en su
sitio) y **heridos** (cifras presentes en otra posición). Gana quien acierta primero.

Incluye reglas adicionales configurables sobre los códigos válidos y una variante **con trampas**, en la que cada
jugador puede posponer la elección de su código mientras sus respuestas sean compatibles con al menos un código válido.

## Cómo se juega

Cada jugador elige un código de n cifras en base m (el caso típico: 4 cifras en base 10; se admiten repeticiones y ceros
a la izquierda). En cada ronda los dos intentan a la vez adivinar el código del otro, y cada uno responde al intento
del rival con **muertos** (cifras en su sitio) y **heridos** (de las restantes, las que están en el código en otro
sitio, contando cada cifra como mucho tantas veces como aparece en el código). Gana quien acierta primero; si aciertan
los dos en la misma ronda, empatan. **Los intentos también tienen que cumplir las reglas** de la partida.

Ejemplo del texto original: A tiene 0093 y B tiene 4556. A intenta 4567 y B intenta 9209. B responde a A «2 muertos y
1 herido» (el 4 y el 5 están en su sitio; el 6 está en el código de B, pero en otro sitio). A responde a B «2 heridos»
(el 9 y un 0 están en el código de A, pero en otro sitio; el segundo 9 no cuenta porque A solo tiene un 9).

## La variante con trampas

Un jugador puede no fijar su código y dar cualquier respuesta, siempre que **todas sus respuestas sean compatibles
entre sí** con al menos un código válido. Cuando solo queda un código posible, queda obligado a él. En la web se activa
por cada lado («tú con trampas», «el ordenador con trampas»).

## Reglas adicionales (catálogo)

Sin cifras repetidas · sin cifras consecutivas iguales · «un par solo junto a impares» y «pares e impares alternados»
(las dos lecturas de «junto a una cifra par siempre va una impar») · dos cifras muy distintas (diferencia mayor que k) ·
repeticiones limitadas (ninguna cifra más de r veces). Cada una tiene sus parámetros en la web.

## Las tres preguntas, en corto

Documentos completos: [sin trampas](docs/investigacion/sin-trampas.md) · [con trampas](docs/investigacion/con-trampas.md).

1. **Elegir el código (sin trampas).** Sí hay estrategia óptima, y es una lotería sobre tipos de código. Elegir al azar
   con probabilidad uniforme es casi óptimo: en 4×6 solo conviene no usar nunca `aaaa` (gana 0,0008 rondas) y, en casos
   pequeños, la ganancia máxima es de 0,09 rondas.
2. **Adivinar (sin trampas).** Depende del criterio: para minimizar la media, la estrategia de Knuth (5625/1296 rondas
   en 4×6); en la carrera simultánea, la entropía gana a minimax (+0,14 de saldo en 4×10) y a la aleatoria.
3. **Con trampas.** Quien hace trampas bien obliga al rival a su peor caso: el mejor adivinador acierta justo en la
   ronda V (5 en 4×6, 7 en 4×10). Hay que elegir respuestas que dejen el conjunto más difícil, no el más grande
   («dos pasos»), y adivinar contra un tramposo con minimax, no con entropía. Si los dos hacen trampas, empate seguro;
   si solo uno, no pierde nunca.

La estrategia «recomendada» de la web aplica esto: entropía si el rival juega limpio, minimax si puede hacer trampas;
y el ordenador responde con «dos pasos» cuando juega con trampas.

## Probar

```
npm test                         # pruebas del motor y las estrategias
bash herramientas/comprobar-web.sh   # abre la web en Chrome sin cabeza y ejecuta la autoprueba (debe decir TODO OK)
```

`bash herramientas/comprobar-web.sh https://salasgar.github.io/Mastermind/` comprueba la versión publicada. Las pruebas
de la investigación se lanzan aparte (`node --test investigacion/`) y pueden tardar minutos.

## Ver en local

Los módulos ES no cargan desde `file://`; hay que servir la carpeta:

```
python3 -m http.server 8765 --bind 127.0.0.1
```

Y abrir `http://127.0.0.1:8765/`. La pestaña **Laboratorio** muestra las tablas de la investigación y un simulador de
ordenador contra ordenador.

## Texto original

Las reglas, tal como se escribieron originalmente, están en `docs/reglas-originales.txt`.

## Reparto de trabajo

La planificación del desarrollo, las tareas y el estado están en `reparto/`.
