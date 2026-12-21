// Calcula V (rondas que garantiza el mejor adivinador contra el mejor tramposo) para un caso.
// Uso: node investigacion/con-trampas/valor.js n m ['[{"tipo":"sin-repeticion"}]'] [libres]
// Escribe una línea JSON en la salida estándar.
import { crearUniverso } from './universo.js';
import { crearSolver } from './minimax.js';

const [n, m] = process.argv.slice(2, 4).map(Number);
const restricciones = process.argv[4] ? JSON.parse(process.argv[4]) : [];
const intentosLibres = process.argv[5] === 'libres';
const t0 = Date.now();
const u = crearUniverso({ n, m, restricciones }, { intentosLibres });
const t1 = Date.now();
const s = crearSolver(u);
const V = s.valor(u.todos);
const t2 = Date.now();
const g = s.mejorIntento(u.todos);
console.log(JSON.stringify({
  n, m, restricciones, intentos: intentosLibres ? 'libres' : 'válidos', codigos: u.NC, V,
  primerIntento: u.intentos[g].join(''), cotaRecuento: s.cotaInferior(u.todos),
  msTabla: t1 - t0, msBusqueda: t2 - t1, nodos: s.estad.nodos,
}));
