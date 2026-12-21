# Mastermind — muertos y heridos

Juego de adivinar códigos para dos jugadores. Cada uno elige un código de n cifras en base m (por ejemplo, 4 cifras en
base 10). En cada ronda los dos intentan adivinar el del otro, y cada intento se responde con **muertos** (cifras en su
sitio) y **heridos** (cifras presentes en otra posición). Gana quien acierta primero.

Incluye reglas adicionales configurables sobre los códigos válidos y una variante **con trampas**, en la que cada
jugador puede posponer la elección de su código mientras sus respuestas sean compatibles con al menos un código válido.

Las reglas del juego, tal como se escribieron originalmente, están en `docs/reglas-originales.txt`.

## Probar

```
npm test
```

## Ver en local

Los módulos ES no cargan desde `file://`; hay que servir la carpeta:

```
python3 -m http.server 8765 --bind 127.0.0.1
```

Y abrir `http://127.0.0.1:8765/`.

## Reparto de trabajo

La planificación del desarrollo, las tareas y el estado están en `reparto/`.
