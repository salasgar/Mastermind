#!/usr/bin/env bash
# Uso: herramientas/comprobar-web.sh [url-base]. Sale con 0 solo si la autoprueba imprime TODO OK.
set -u
RAIZ="$(cd "$(dirname "$0")/.." && pwd)"
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
URL="${1:-}"
SERVIDOR=""
if [ -z "$URL" ]; then
  PUERTO=$(python3 -c 'import socket;s=socket.socket();s.bind(("127.0.0.1",0));print(s.getsockname()[1])')
  python3 -m http.server "$PUERTO" --bind 127.0.0.1 --directory "$RAIZ" >/dev/null 2>&1 &
  SERVIDOR=$!
  trap 'kill $SERVIDOR 2>/dev/null' EXIT
  URL="http://127.0.0.1:$PUERTO"
  for _ in $(seq 1 50); do curl -s -o /dev/null "$URL/" && break; sleep 0.1; done
fi
# Con la máquina muy cargada, Chrome a veces no arranca bien la página: se reintenta hasta 3 veces solo en ese caso.
for intento in 1 2 3; do
  SALIDA=$(python3 "$RAIZ/herramientas/leer-autoprueba.py" "${URL%/}/index.html?autoprueba=1" "$CHROME" "${LIMITE:-120}")
  CODIGO=$?
  case "$SALIDA" in
    *"no aparece la autoprueba"*|*"Fallo al cargar el Worker"*|*"se perdió la conexión"*|*"puerto de depuración"*) continue ;;
    *) break ;;
  esac
done
echo "$SALIDA"
exit $CODIGO
