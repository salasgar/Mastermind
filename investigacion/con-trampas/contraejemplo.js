// Busca primeros intentos en los que la respuesta que deja más códigos no es la que deja el conjunto más difícil.
// Uso: node investigacion/con-trampas/contraejemplo.js n m ['restricciones-json']
import { crearUniverso, partir } from './universo.js';
import { crearSolver } from './minimax.js';

const [n, m] = process.argv.slice(2, 4).map(Number);
const restricciones = process.argv[4] ? JSON.parse(process.argv[4]) : [];
const u = crearUniverso({ n, m, restricciones });
const s = crearSolver(u);
const Vt = s.valor(u.todos);
const salida = [];
for (const g of u.representantesRaiz || [...u.todos]) {
  const clases = partir(u, u.todos, g).filter((c) => c.clave !== u.claveAcierto)
    .map((c) => ({ respuesta: `${Math.floor(c.clave / (n + 1))}M ${c.clave % (n + 1)}H`, codigos: c.conjunto.length, V: s.valor(c.conjunto) }))
    .sort((a, b) => b.codigos - a.codigos);
  const mayor = clases[0];
  const maxV = Math.max(...clases.map((c) => c.V));
  if (mayor.V < maxV) salida.push({ intento: u.intentos[g].join(''), clases });
}
console.log(JSON.stringify({ n, m, restricciones, V: Vt, casos: salida }, null, 1));
