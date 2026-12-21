// Tabla «pequenos»: para un caso (índice en casos.js), media óptima exacta, peor caso óptimo exacto y las heurísticas
// de la app recorridas sobre todos los códigos. Escribe una línea JSON por caso en datos/pequenos.jsonl.
// Uso: node investigacion/sin-trampas/pequenos.js <índice> [--sin-peor]
import { appendFileSync } from 'node:fs';
import { CASOS } from './casos.js';
import {
  crearUniverso, nombreCaso, crearMediaOptima, crearPeorCasoOptimo, crearHeuristica, evaluarArbol, orbitas, distribucionAleatoria,
} from './nucleo.js';

const i = Number(process.argv[2]);
const caso = CASOS[i];
const t0 = Date.now();
const U = crearUniverso(caso);
const fila = { caso: nombreCaso(caso), n: caso.n, m: caso.m, restricciones: caso.restricciones || [], N: U.N };
const seg = (t) => Math.round((Date.now() - t) / 100) / 10;
if (U.N <= 2000 && caso.m <= 7) {
  const O = orbitas(U);
  fila.orbitas = O.lista.length;
  fila.grupo = O.grupo;
}
for (const tipo of ['minimax', 'entropia']) {
  const t = Date.now();
  const T = evaluarArbol(U, crearHeuristica(U, tipo).elegir);
  fila[tipo] = { suma: T.reduce((a, b) => a + b, 0), max: Math.max(...T), primero: U.textos[crearHeuristica(U, tipo).elegir(U.todos)], seg: seg(t) };
}
if (U.N <= 400) {
  const t = Date.now();
  const L = 30;
  const D = distribucionAleatoria(U, L);
  let s = 0;
  for (let c = 0; c < U.N; c++) for (let k = 1; k <= L; k++) s += k * D[c * (L + 1) + k];
  fila.aleatoria = { media: s / U.N, seg: seg(t) };
}
{
  const t = Date.now();
  const R = crearMediaOptima(U);
  const suma = R.resolver(U.todos);
  const T = evaluarArbol(U, (S) => R.elegir(S));
  fila.mediaOptima = { suma, media: suma / U.N, max: Math.max(...T), primero: U.textos[R.elegir(U.todos)], nodos: R.nodos(), seg: seg(t) };
}
if (!process.argv.includes('--sin-peor')) {
  const t = Date.now();
  fila.peorOptimo = { rondas: crearPeorCasoOptimo(U).resolver(U.todos), seg: seg(t) };
}
fila.segTotal = seg(t0);
appendFileSync(new URL('./datos/pequenos.jsonl', import.meta.url), JSON.stringify(fila) + '\n');
console.log(JSON.stringify(fila));
