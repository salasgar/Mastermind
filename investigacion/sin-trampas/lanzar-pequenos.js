// Lanza pequenos.js para varios casos, con un tope de tiempo por caso y varios a la vez.
// Uso: node investigacion/sin-trampas/lanzar-pequenos.js <tope-minutos> <a-la-vez> <índices…>
import { spawn } from 'node:child_process';
const [tope, aLaVez, ...indices] = process.argv.slice(2).map(Number);
const cola = indices.slice();
let vivos = 0;
function siguiente() {
  while (vivos < aLaVez && cola.length) {
    const i = cola.shift();
    vivos++;
    const p = spawn(process.execPath, ['--max-old-space-size=3000', new URL('./pequenos.js', import.meta.url).pathname, String(i)], { stdio: 'inherit' });
    const reloj = setTimeout(() => { console.log(JSON.stringify({ indice: i, agotado: `${tope} min` })); p.kill('SIGKILL'); }, tope * 60000);
    p.on('exit', () => { clearTimeout(reloj); vivos--; siguiente(); });
  }
}
siguiente();
