// Pregunta 1 (elegir el código), como juego de suma cero: quien elige el código quiere que el rival tarde más
// (pago = E[T]); quien adivina quiere que tarde menos. Se resuelve por «doble oráculo»:
//   - el que elige mezcla órbitas (dentro de cada órbita, uniforme: basta, por simetría);
//   - el que adivina mezcla árboles deterministas, cada uno «simetrizado» (se le aplica una simetría al azar,
//     así que contra cualquier código de una órbita tarda lo mismo de media: la media de la órbita);
//   - en cada vuelta se resuelve el juego restringido con lp.js y se busca el mejor árbol contra la mezcla de
//     órbitas (media óptima ponderada, exacta). Si no mejora el valor, la solución es exacta para el juego entero.
// Uso: node investigacion/sin-trampas/juego-codigo.js <índice en casos.js>…   → datos/juego-codigo.jsonl
import { appendFileSync } from 'node:fs';
import { CASOS } from './casos.js';
import { crearUniverso, nombreCaso, crearMediaOptima, evaluarArbol, orbitas } from './nucleo.js';
import { resolverJuego } from './lp.js';

export function resolverJuegoCodigo(U, { maxVueltas = 60, log = () => {} } = {}) {
  const O = orbitas(U);
  const K = O.lista.length;
  const mediaPorOrbita = (T) => O.lista.map((o) => o.reduce((s, c) => s + T[c], 0) / o.length);
  const arboles = [];
  const filas = [];
  // Árbol inicial: el de la media óptima con códigos uniformes.
  const R0 = crearMediaOptima(U);
  const suma0 = R0.resolver(U.todos);
  const T0 = evaluarArbol(U, (S) => R0.elegir(S));
  arboles.push({ primero: U.textos[R0.elegir(U.todos)], T: T0 });
  filas.push(mediaPorOrbita(T0));
  let sol;
  let vueltas = 0;
  let mejorRespuesta;
  for (; vueltas < maxVueltas; vueltas++) {
    sol = resolverJuego(filas);
    const w = new Float64Array(U.N);
    O.lista.forEach((o, k) => o.forEach((c) => (w[c] = sol.q[k] / o.length)));
    const R = crearMediaOptima(U, w);
    mejorRespuesta = R.resolver(U.todos);
    log(`vuelta ${vueltas}: valor restringido ${sol.valor.toFixed(6)}, mejor árbol contra esa mezcla ${mejorRespuesta.toFixed(6)}`);
    if (mejorRespuesta >= sol.valor - 1e-9) break;
    const T = evaluarArbol(U, (S) => R.elegir(S));
    arboles.push({ primero: U.textos[R.elegir(U.todos)], T });
    filas.push(mediaPorOrbita(T));
  }
  const representantes = O.lista.map((o) => U.textos[o[0]]);
  return {
    N: U.N,
    orbitas: K,
    tamanos: O.lista.map((o) => o.length),
    representantes,
    mediaUniformeOptima: suma0 / U.N,
    valor: sol.valor,
    cotaGarantizadaAdivinador: sol.maxCol, // max por órbita de la mezcla de árboles
    cotaGarantizadaElector: mejorRespuesta, // lo mejor que puede hacer el adivinador contra la mezcla de órbitas
    pesosOrbitas: sol.q,
    arbolesUsados: sol.p.filter((x) => x > 1e-9).length,
    arbolesProbados: arboles.length,
    primerosIntentos: arboles.map((a, i) => [a.primero, sol.p[i]]).filter((x) => x[1] > 1e-9),
    // Contra el árbol de la media óptima (sin simetrizar), el peor código individual y la peor órbita.
    peorCodigoContraMediaOptima: { rondas: Math.max(...T0), codigo: U.textos[T0.indexOf(Math.max(...T0))] },
    mediaPorOrbitaArbolMediaOptima: filas[0],
    vueltas,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  for (const i of process.argv.slice(2).map(Number)) {
    const caso = CASOS[i];
    const t0 = Date.now();
    const U = crearUniverso(caso);
    const r = resolverJuegoCodigo(U, { log: (s) => console.error(nombreCaso(caso), s) });
    const fila = { caso: nombreCaso(caso), ...r, seg: Math.round((Date.now() - t0) / 100) / 10 };
    appendFileSync(new URL('./datos/juego-codigo.jsonl', import.meta.url), JSON.stringify(fila) + '\n');
    console.log(JSON.stringify(fila));
  }
}
