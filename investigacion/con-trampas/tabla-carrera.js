// Tabla: carrera con un solo tramposo (A) frente a un jugador limpio (B) que elige su código al azar uniforme.
// Uso: node investigacion/con-trampas/tabla-carrera.js n m ['restricciones-json'] [sin-exacto]
import { crearUniverso } from './universo.js';
import { crearSolver } from './minimax.js';
import { crearCarrera, rondasContraCodigoFijo } from './carrera.js';
import { adivinadorKnuth, adivinadorEntropia, adivinadorPartes } from './politicas.js';

const [n, m] = process.argv.slice(2, 4).map(Number);
const restricciones = process.argv[4] && process.argv[4].startsWith('[') ? JSON.parse(process.argv[4]) : [];
const exacto = !process.argv.includes('sin-exacto');
const t0 = Date.now();
const u = crearUniverso({ n, m, restricciones });
const V = crearSolver(u).valor(u.todos);
const res = { n, m, restricciones, codigos: u.NC, V, estrategias: {} };
const r4 = (x) => +x.toFixed(4);
for (const [nombre, a] of [['knuth', adivinadorKnuth(u)], ['entropia', adivinadorEntropia(u)], ['partes', adivinadorPartes(u)]]) {
  const T = rondasContraCodigoFijo(u, a);
  let gana = 0, empata = 0, pierde = 0;
  for (const t of T) { if (t < V) gana++; else if (t === V) empata++; else pierde++; }
  res.estrategias[nombre] = { gana: r4(gana / u.NC), empata: r4(empata / u.NC), pierde: r4(pierde / u.NC), maxRondas: Math.max(...T) };
}
if (exacto) {
  const r = crearCarrera(u, V).valor();
  res.estrategias.optima = { gana: r4(r.gana), empata: r4(r.empata), pierde: r4(r.pierde) };
}
res.ms = Date.now() - t0;
console.log(JSON.stringify(res));
