#!/usr/bin/env python3
"""Abre la página con Chrome sin cabeza (protocolo de depuración) y espera en tiempo real a que la autoprueba termine."""
import base64, json, os, socket, struct, subprocess, sys, tempfile, time, urllib.request

url, chrome, limite = sys.argv[1], sys.argv[2], float(sys.argv[3])
perfil = tempfile.mkdtemp()
proc = subprocess.Popen([chrome, '--headless=new', '--disable-gpu', '--no-first-run', '--disable-extensions',
                         f'--user-data-dir={perfil}', '--remote-debugging-port=0', 'about:blank'],
                        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
try:
    puerto = None
    for _ in range(450):
        try:
            puerto = int(open(os.path.join(perfil, 'DevToolsActivePort')).read().split()[0])
            break
        except (OSError, ValueError, IndexError):
            time.sleep(0.2)
    if not puerto:
        print('FALLO: Chrome no abrió el puerto de depuración'); sys.exit(1)
    pestanas = json.load(urllib.request.urlopen(f'http://127.0.0.1:{puerto}/json'))
    destino = [p for p in pestanas if p['type'] == 'page'][0]['webSocketDebuggerUrl']
    ruta = '/' + destino.split('/', 3)[3]
    s = socket.create_connection(('127.0.0.1', puerto), timeout=10)
    clave = base64.b64encode(os.urandom(16)).decode()
    s.sendall(f'GET {ruta} HTTP/1.1\r\nHost: 127.0.0.1:{puerto}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n'
              f'Sec-WebSocket-Key: {clave}\r\nSec-WebSocket-Version: 13\r\n\r\n'.encode())
    buf = b''
    while b'\r\n\r\n' not in buf:
        buf += s.recv(4096)
    buf = buf.split(b'\r\n\r\n', 1)[1]
    s.settimeout(30)

    def enviar(obj):
        d = json.dumps(obj).encode()
        masc = os.urandom(4)
        cab = bytes([0x81])
        if len(d) < 126: cab += bytes([0x80 | len(d)])
        elif len(d) < 65536: cab += bytes([0x80 | 126]) + struct.pack('>H', len(d))
        else: cab += bytes([0x80 | 127]) + struct.pack('>Q', len(d))
        s.sendall(cab + masc + bytes(b ^ masc[i % 4] for i, b in enumerate(d)))

    def leer_n(n):
        global buf
        while len(buf) < n:
            nuevo = s.recv(65536)
            if not nuevo:
                raise ConnectionError('Chrome cerró la conexión')
            buf += nuevo
        r, buf = buf[:n], buf[n:]
        return r

    def recibir():
        while True:
            b1, b2 = leer_n(2)
            ln = b2 & 0x7F
            if ln == 126: ln = struct.unpack('>H', leer_n(2))[0]
            elif ln == 127: ln = struct.unpack('>Q', leer_n(8))[0]
            datos = leer_n(ln)
            if b1 & 0x0F == 1:
                return json.loads(datos)

    def evaluar(expr, ident):
        enviar({'id': ident, 'method': 'Runtime.evaluate', 'params': {'expression': expr, 'returnByValue': True}})
        while True:
            m = recibir()
            if m.get('id') == ident:
                return m['result'].get('result', {}).get('value')

    ident = 1
    enviar({'id': ident, 'method': 'Page.navigate', 'params': {'url': url}})
    fin = time.time() + limite
    texto = ''
    renavegar = time.time() + 30
    while time.time() < fin:
        time.sleep(0.5)
        ident += 1
        try:
            texto = evaluar("(document.getElementById('autoprueba')||{}).textContent||''", ident) or ''
        except (socket.timeout, ConnectionError) as e:
            texto = f'FALLO: se perdió la conexión con Chrome ({e})'
            break
        if 'TODO OK' in texto or 'FALLO' in texto:
            break
        if not texto and time.time() > renavegar:
            ident += 1
            enviar({'id': ident, 'method': 'Page.navigate', 'params': {'url': url}})
            renavegar = time.time() + 30
    print(texto if texto else 'FALLO: no aparece la autoprueba')
    sys.exit(0 if 'TODO OK' in texto else 1)
finally:
    proc.kill()
