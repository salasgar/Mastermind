// Mide en 4×10 (sin tabla precalculada, como en el navegador) cuánto cuesta la política dos-pasos frente a
// max-candidatos, en las primeras respuestas de una partida contra el adivinador minimax de src/estrategias.
// Uso: node investigacion/con-trampas/coste-4x10.js [presupuesto] [--medir-intento]
import { crearConfig, codigosValidos, respuesta, claveRespuesta, posibles } from '../../src/motor/index.js';
import { elegirIntento, crearAzar } from '../../src/estrategias/index.js';

const presupuesto = Number(process.argv[2] || 2e7);
const config = crearConfig({ n: 4, m: 10 });
const todos = codigosValidos(config);
const azar = crearAzar(7);
const K = 4 * 5 + 1;
const acierto = 4 * 5;

function clases(S, g) {
  const mapa = new Map();
  for (const c of S) {
    const k = claveRespuesta(respuesta(g, c), 4);
    if (!mapa.has(k)) mapa.set(k, []);
    mapa.get(k).push(c);
  }
  return [...mapa.entries()].filter(([k]) => k !== acierto);
}
// Puntuación Knuth de una clase con una muestra de intentos (candidatos primero) que cabe en el presupuesto.
function puntuacion(Kc, cupo) {
  const muestra = [...Kc];
  while (muestra.length < cupo) muestra.push(todos[Math.floor(azar() * todos.length)]);
  muestra.length = Math.min(muestra.length, cupo);
  let mejor = Infinity;
  const cuenta = new Int32Array(K);
  for (const g of muestra) {
    cuenta.fill(0);
    let peor = 0;
    for (const c of Kc) { const v = ++cuenta[claveRespuesta(respuesta(g, c), 4)]; if (v > peor) peor = v; }
    if (peor < Kc.length && peor < mejor) mejor = peor;
  }
  return mejor;
}

// Referencia: lo que tarda el primer intento del adivinador minimax de la app con su presupuesto por defecto.
if (process.argv.includes('--medir-intento')) {
  const t = Date.now();
  elegirIntento(config, [], { estrategia: 'minimax', azar: crearAzar(1) });
  console.log(JSON.stringify({ elegirIntentoPrimeraRondaMs: Date.now() - t }));
}

const historialMio = [];
let S = todos;
const filas = [];
for (let ronda = 1; ronda <= 6 && S.length > 1; ronda++) {
  const intento = elegirIntento(config, historialMio, { estrategia: 'minimax', azar: crearAzar(ronda) });
  const cls = clases(S, intento).sort((a, b) => b[1].length - a[1].length);
  const t0 = Date.now();
  const cupo = Math.min(todos.length, Math.max(1, Math.floor(presupuesto / S.length)));
  let mejor = null;
  for (const [k, Kc] of cls) {
    const p = Kc.length === 1 ? 0 : puntuacion(Kc, cupo);
    if (!mejor || p > mejor.p || (p === mejor.p && Kc.length > mejor.n)) mejor = { k, p, n: Kc.length };
  }
  const ms = Date.now() - t0;
  filas.push({ ronda, candidatos: S.length, intento: intento.join(''), maxCandidatos: cls[0][1].length, dosPasos: mejor.n, puntuacionDosPasos: mejor.p, ms });
  const elegida = cls.find(([k]) => k === mejor.k);
  const r = { muertos: Math.floor(mejor.k / 5), heridos: mejor.k % 5 };
  historialMio.push({ intento, ...r });
  S = elegida[1];
}
console.log(JSON.stringify({ presupuesto, filas }));
