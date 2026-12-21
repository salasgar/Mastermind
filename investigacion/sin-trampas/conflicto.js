// ¿Chocan la media y el peor caso? Para cada caso: peor caso óptimo D, media óptima sin límite, y mejor media
// posible entre los árboles que nunca pasan de D rondas (utilidad −t hasta D y castigo enorme después: es decreciente,
// así que vale crearUtilidadOptima). Si la segunda media es mayor, no hay un árbol que sea óptimo en las dos cosas.
// Uso: node investigacion/sin-trampas/conflicto.js <índices…>  → datos/conflicto.jsonl
import { appendFileSync } from 'node:fs';
import { CASOS } from './casos.js';
import { crearUniverso, nombreCaso, crearMediaOptima, crearPeorCasoOptimo, crearUtilidadOptima } from './nucleo.js';

for (const i of process.argv.slice(2).map(Number)) {
  const t0 = Date.now();
  const U = crearUniverso(CASOS[i]);
  const D = crearPeorCasoOptimo(U).resolver(U.todos);
  const suma = crearMediaOptima(U).resolver(U.todos);
  const CASTIGO = 1e6;
  const v = crearUtilidadOptima(U, (c, t) => (t <= D ? -t : -CASTIGO - t), null, { maxRonda: D + 2 }).resolver(U.todos, 1);
  const fila = { caso: nombreCaso(CASOS[i]), N: U.N, peorOptimo: D, sumaOptima: suma, sumaConPeorOptimo: -v, mediaOptima: suma / U.N, mediaConPeorOptimo: -v / U.N, seg: Math.round((Date.now() - t0) / 100) / 10 };
  appendFileSync(new URL('./datos/conflicto.jsonl', import.meta.url), JSON.stringify(fila) + '\n');
  console.log(JSON.stringify(fila));
}
