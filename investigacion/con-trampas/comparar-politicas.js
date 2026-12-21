// Tabla: cuánto aguanta cada política de tramposo frente a distintos adivinadores.
// Uso: node investigacion/con-trampas/comparar-politicas.js n m ['restricciones-json']
import { crearUniverso } from './universo.js';
import { crearSolver } from './minimax.js';
import * as P from './politicas.js';

const [n, m] = process.argv.slice(2, 4).map(Number);
const restricciones = process.argv[4] && process.argv[4].startsWith('[') ? JSON.parse(process.argv[4]) : [];
const t0 = Date.now();
const u = crearUniverso({ n, m, restricciones });
const solver = crearSolver(u);
const V = solver.valor(u.todos);
const tramposos = { 'max-candidatos': P.maxCandidatos(u), 'hibrida-60': P.hibrida(u, 60), 'dos-pasos': P.dosPasos(u), optima: P.optima(u, solver) };
const adivinadores = { knuth: P.adivinadorKnuth(u), entropia: P.adivinadorEntropia(u), partes: P.adivinadorPartes(u), optimo: P.adivinadorOptimo(u, solver) };
const res = { n, m, restricciones, codigos: u.NC, V, contra: {} };
for (const [na, a] of Object.entries(adivinadores)) {
  const fila = {};
  for (const [nt, t] of Object.entries(tramposos)) {
    const r = P.rondas(u, a, t);
    fila[nt] = { media: +r.media.toFixed(3), max: r.max };
  }
  fila['explotador'] = P.rondas(u, a, P.todas(u)).max;
  res.contra[na] = fila;
}
// Adivinador que conoce la política del tramposo (solo con la cota de recuento, que vale para max-candidatos).
res.mejorAdivinadorContraMaxCandidatos = {
  garantia: P.mejorRespuestaContra(u, tramposos['max-candidatos'], 'garantia', { eligeLaMayor: true }),
  conSuerte: P.mejorRespuestaContra(u, tramposos['max-candidatos'], 'minimo', { eligeLaMayor: true }),
};
// Lo mismo contra dos-pasos e híbrida (sin cota de recuento, que aquí no vale): solo si se pide, es lento.
if (process.argv.includes('--contra-dos-pasos')) {
  for (const nt of ['dos-pasos', 'hibrida-60']) {
    res['mejorAdivinadorContra-' + nt] = { garantia: P.mejorRespuestaContra(u, tramposos[nt], 'garantia') };
  }
}
res.ms = Date.now() - t0;
console.log(JSON.stringify(res));
