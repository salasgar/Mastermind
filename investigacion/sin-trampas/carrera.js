// Pregunta 2 en la carrera simultánea (lo que de verdad se juega): gana quien acierta en menos rondas.
// Códigos uniformes en C para los dos. Para cada caso:
//  1. Distribución de T de varias estrategias (media óptima, peor caso óptimo, heurísticas de la app, aleatoria
//     entre compatibles) y la matriz de saldos P(gano) − P(pierdo) entre ellas.
//  2. Equilibrio entre estrategias «que no miran al rival» (árboles deterministas y sus mezclas), por doble oráculo:
//     mejor respuesta exacta = maximizar E[u(T)] con u(t) = P(T_rival > t) − P(T_rival < t).
//     Da cuánto se le puede sacar a quien solo minimiza la media («explotabilidad»).
//  3. Cuánto vale conocer el plazo: si el rival juega un árbol determinista conocido, como yo sé mi código, sé en qué
//     ronda va a acertar (d) y juego para maximizar P(T < d) − P(T > d).
//  4. La regla práctica «jugársela»: seguir el árbol de la media óptima, pero si al rival le queda un único código
//     posible (acierta seguro en esta ronda), intentar un código compatible (lo único que da opción a empatar).
// Uso: node investigacion/sin-trampas/carrera.js <índice en casos.js>…   → datos/carrera.jsonl
import { appendFileSync } from 'node:fs';
import { CASOS } from './casos.js';
import {
  crearUniverso, nombreCaso, crearMediaOptima, crearPeorCasoOptimo, crearHeuristica, crearUtilidadOptima, evaluarArbol,
  distribucionAleatoria, partir, carrera, media,
} from './nucleo.js';
import { resolverJuego } from './lp.js';

const L = 40;

function distDeT(U, T) {
  const p = new Float64Array(L + 1);
  for (let c = 0; c < U.N; c++) p[T[c]] += 1 / U.N;
  return p;
}

function utilContra(mezcla) {
  // u(t) = Σ_j q_j (P(T_j > t) − P(T_j < t))
  const u = new Float64Array(L + 2);
  for (let t = 0; t <= L + 1; t++) {
    let s = 0;
    for (const { q, p } of mezcla) {
      let mayor = 0;
      let menor = 0;
      for (let k = 0; k <= L; k++) {
        if (k > t) mayor += p[k];
        else if (k < t) menor += p[k];
      }
      s += q * (mayor - menor);
    }
    u[t] = s;
  }
  return (c, t) => u[Math.min(t, L + 1)];
}

// Nodos del árbol por ronda: cuántos hay y en cuántos el intento es compatible (está en el conjunto).
function nodosPorRonda(U, elegir) {
  const nodos = new Float64Array(L + 1);
  const compatibles = new Float64Array(L + 1);
  const pila = [[U.todos, 1]];
  while (pila.length) {
    const [S, t] = pila.pop();
    const g = elegir(S, t);
    nodos[t]++;
    const { partes, contieneG } = partir(U, S, g);
    if (contieneG) compatibles[t]++;
    for (const p of partes) pila.push([p, t + 1]);
  }
  return { nodos, compatibles };
}

// Para el rival (árbol determinista) y cada código mío: ronda en que acierta y si en esa ronda le quedaba un único posible.
function plazosRival(U, elegir) {
  const ronda = new Int32Array(U.N);
  const seguro = new Uint8Array(U.N);
  const pila = [[U.todos, 1]];
  while (pila.length) {
    const [S, t] = pila.pop();
    const g = elegir(S, t);
    const { partes, contieneG } = partir(U, S, g);
    if (contieneG) {
      ronda[g] = t;
      seguro[g] = S.length === 1 ? 1 : 0;
    }
    for (const p of partes) pila.push([p, t + 1]);
  }
  return { ronda, seguro };
}

export function analizarCarrera(U, { log = () => {} } = {}) {
  const res = {};
  const Rm = crearMediaOptima(U);
  Rm.resolver(U.todos);
  const elegirMedia = (S) => Rm.elegir(S);
  const Tm = evaluarArbol(U, elegirMedia);
  const Rp = crearPeorCasoOptimo(U);
  const Tp = evaluarArbol(U, (S) => Rp.elegir(S));
  const estr = {
    'media-optima': distDeT(U, Tm),
    'peor-caso-optimo': distDeT(U, Tp),
    minimax: distDeT(U, evaluarArbol(U, crearHeuristica(U, 'minimax').elegir)),
    entropia: distDeT(U, evaluarArbol(U, crearHeuristica(U, 'entropia').elegir)),
  };
  if (U.N <= 400) {
    const D = distribucionAleatoria(U, L);
    const p = new Float64Array(L + 1);
    for (let c = 0; c < U.N; c++) for (let t = 0; t <= L; t++) p[t] += D[c * (L + 1) + t] / U.N;
    estr.aleatoria = p;
  }
  const nombres = Object.keys(estr);
  res.estrategias = nombres.map((k) => ({ nombre: k, media: media(estr[k]), max: estr[k].findLastIndex((x) => x > 1e-15), dist: Array.from(estr[k].slice(1, 12)) }));
  res.saldos = nombres.map((a) => nombres.map((b) => carrera(estr[a], estr[b]).saldo));
  res.nombres = nombres;

  // 2. Doble oráculo
  const pool = [{ nombre: 'media-optima', p: estr['media-optima'] }];
  let sol;
  let explotabilidad = null;
  const w = new Float64Array(U.N).fill(1 / U.N);
  for (let vuelta = 0; vuelta < 40; vuelta++) {
    const M = pool.map((fi) => pool.map((co) => carrera(co.p, fi.p).saldo));
    sol = pool.length === 1 ? { valor: 0, p: [1], q: [1] } : resolverJuego(M);
    const mezcla = pool.map((x, i) => ({ q: sol.q[i], p: x.p })).filter((x) => x.q > 1e-12);
    const util = utilContra(mezcla);
    const R = crearUtilidadOptima(U, util, w, { maxRonda: L - 2 });
    const v = R.resolver(U.todos, 1);
    if (vuelta === 0) {
      explotabilidad = v;
      const T = evaluarArbol(U, (S, t) => R.elegir(S, t));
      const p = distDeT(U, T);
      res.mejorRespuestaAMediaOptima = { saldo: v, media: media(p), dist: Array.from(p.slice(1, 12)), primero: U.textos[R.elegir(U.todos, 1)] };
    }
    log(`vuelta ${vuelta}: ${pool.length} árboles, la mejor respuesta saca ${v.toFixed(6)}`);
    if (v <= 1e-9) break;
    const T = evaluarArbol(U, (S, t) => R.elegir(S, t));
    pool.push({ nombre: `mr${vuelta}`, p: distDeT(U, T) });
  }
  res.explotabilidadMediaOptima = explotabilidad;
  res.equilibrio = pool.map((x, i) => ({ peso: sol.q[i], media: media(x.p), dist: Array.from(x.p.slice(1, 12)) })).filter((x) => x.peso > 1e-9);
  res.equilibrioMedia = res.equilibrio.reduce((s, x) => s + x.peso * x.media, 0);

  // 3. Valor de conocer el plazo contra la media óptima
  const pm = estr['media-optima'];
  let conPlazo = 0;
  for (let d = 1; d <= L; d++) {
    if (pm[d] < 1e-15) continue;
    const R = crearUtilidadOptima(U, (c, t) => Math.sign(d - t), w, { maxRonda: L - 2 });
    conPlazo += pm[d] * R.resolver(U.todos, 1);
  }
  res.conociendoElPlazo = conPlazo;

  // 4. Regla «jugársela» (yo: árbol de la media óptima; rival: el mismo árbol, determinista)
  const { nodos, compatibles } = nodosPorRonda(U, elegirMedia);
  const { ronda, seguro } = plazosRival(U, elegirMedia);
  const PA = estr['media-optima'];
  const acumA = new Float64Array(L + 2); // P(T_A < t)
  for (let t = 1; t <= L + 1; t++) acumA[t] = acumA[t - 1] + PA[t - 1];
  let gana = 0;
  let empateSin = 0;
  let empateCon = 0;
  for (let c = 0; c < U.N; c++) {
    const d = ronda[c];
    gana += acumA[d] / U.N;
    empateSin += compatibles[d] / U.N / U.N;
    empateCon += (seguro[c] ? nodos[d] : compatibles[d]) / U.N / U.N;
  }
  const pierdeSin = 1 - gana - empateSin;
  const pierdeCon = 1 - gana - empateCon;
  res.reglaJugarsela = {
    sin: { gana, empate: empateSin, pierde: pierdeSin, saldo: gana - pierdeSin },
    con: { gana, empate: empateCon, pierde: pierdeCon, saldo: gana - pierdeCon },
    rondasConRivalSeguro: Array.from(seguro).reduce((a, b) => a + b, 0) / U.N,
  };
  return res;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  for (const i of process.argv.slice(2).map(Number)) {
    const caso = CASOS[i];
    const t0 = Date.now();
    const U = crearUniverso(caso);
    const r = analizarCarrera(U, { log: (s) => console.error(nombreCaso(caso), s) });
    const fila = { caso: nombreCaso(caso), N: U.N, ...r, seg: Math.round((Date.now() - t0) / 100) / 10 };
    appendFileSync(new URL('./datos/carrera.jsonl', import.meta.url), JSON.stringify(fila) + '\n');
    console.log(JSON.stringify(fila));
  }
}
