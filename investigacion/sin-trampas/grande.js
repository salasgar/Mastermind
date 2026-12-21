// Casos grandes (4×6, 4×8, 4×10 y 4×10 sin repetición = «Bulls and Cows»): aquí no cabe el óptimo exacto, pero sí
// recorrer ENTERO el árbol de las heurísticas deterministas de la app (minimax y entropía) sobre todos los códigos:
// sus medias, máximos y distribuciones son exactas. La «aleatoria entre compatibles» se estima por simulación (IC 95 %).
// También: la carrera entre estrategias (exacta entre árboles; estimada con la aleatoria), la regla «jugársela» y la
// media por tipo de código (patrón de repeticiones), que es lo que importa para elegir el código en la práctica.
// Uso: node investigacion/sin-trampas/grande.js <n> <m> [sin-repeticion] [muestras]   → datos/grande.jsonl
import { appendFileSync } from 'node:fs';
import { crearUniverso, nombreCaso, crearHeuristica, partir, carrera, media } from './nucleo.js';
import { crearAzar } from '../../src/estrategias/index.js';

const L = 30;
const [n, m] = process.argv.slice(2, 4).map(Number);
const restricciones = process.argv.includes('sin-repeticion') ? [{ tipo: 'sin-repeticion' }] : [];
const muestras = Number(process.argv[5] || process.argv[4]) || 20000;
const t0 = Date.now();
const seg = () => Math.round((Date.now() - t0) / 100) / 10;
const caso = { n, m, restricciones };
const U = crearUniverso(caso);
console.error(`${nombreCaso(caso)}: ${U.N} códigos, tabla lista en ${seg()} s`);

function patron(c) {
  const k = new Map();
  for (const d of c) k.set(d, (k.get(d) || 0) + 1);
  return [...k.values()].sort((a, b) => b - a).join('+');
}
const patrones = U.codigos.map(patron);

// Recorre el árbol guardando T(c), y por ronda los nodos y los nodos cuyo intento es compatible; y, para cada código,
// si en la ronda en que se acierta quedaba un único posible.
function recorrer(elegir) {
  const T = new Int32Array(U.N);
  const seguro = new Uint8Array(U.N);
  const nodos = new Float64Array(L + 1);
  const compatibles = new Float64Array(L + 1);
  const pila = [[U.todos, 1]];
  while (pila.length) {
    const [S, t] = pila.pop();
    const g = elegir(S);
    nodos[t]++;
    const { partes, contieneG } = partir(U, S, g);
    if (contieneG) {
      T[g] = t;
      seguro[g] = S.length === 1 ? 1 : 0;
      compatibles[t]++;
    }
    for (const p of partes) pila.push([p, t + 1]);
  }
  const p = new Float64Array(L + 1);
  for (let c = 0; c < U.N; c++) p[T[c]] += 1 / U.N;
  return { T, seguro, nodos, compatibles, p };
}

const fila = { caso: nombreCaso(caso), N: U.N, estrategias: {} };
const arboles = {};
for (const tipo of ['minimax', 'entropia']) {
  const h = crearHeuristica(U, tipo);
  const r = recorrer(h.elegir);
  arboles[tipo] = r;
  const porPatron = {};
  for (let c = 0; c < U.N; c++) {
    const k = patrones[c];
    porPatron[k] ||= { codigos: 0, suma: 0, max: 0 };
    porPatron[k].codigos++;
    porPatron[k].suma += r.T[c];
    porPatron[k].max = Math.max(porPatron[k].max, r.T[c]);
  }
  for (const k in porPatron) porPatron[k].media = porPatron[k].suma / porPatron[k].codigos;
  fila.estrategias[tipo] = {
    primero: U.textos[h.elegir(U.todos)],
    suma: r.T.reduce((a, b) => a + b, 0),
    media: media(r.p),
    max: Math.max(...r.T),
    dist: Array.from(r.p.slice(1, 12)),
    porPatron,
    seg: seg(),
  };
  console.error(`${tipo}: media ${media(r.p).toFixed(4)}, máx ${Math.max(...r.T)} (${seg()} s)`);
}

// Aleatoria entre compatibles (la estrategia «aleatoria» de la app), por simulación.
{
  const azar = crearAzar(20261221);
  const cuenta = new Float64Array(L + 1);
  const porPatron = {};
  const enS = new Int32Array(U.N);
  for (let k = 0; k < muestras; k++) {
    const codigo = Math.floor(azar() * U.N);
    let S = U.todos;
    let t = 1;
    for (;;) {
      const g = S[Math.floor(azar() * S.length)];
      if (g === codigo) break;
      const clave = U.tabla[g * U.N + codigo];
      let j = 0;
      for (let i = 0; i < S.length; i++) if (U.tabla[g * U.N + S[i]] === clave) enS[j++] = S[i];
      S = enS.slice(0, j);
      t++;
    }
    cuenta[t]++;
    const pk = patrones[codigo];
    porPatron[pk] ||= { muestras: 0, suma: 0 };
    porPatron[pk].muestras++;
    porPatron[pk].suma += t;
  }
  const p = cuenta.map((x) => x / muestras);
  const mu = media(p);
  let v = 0;
  for (let t = 0; t <= L; t++) v += p[t] * (t - mu) ** 2;
  const ic = 1.96 * Math.sqrt(v / muestras);
  for (const k in porPatron) porPatron[k].media = porPatron[k].suma / porPatron[k].muestras;
  // Carrera contra la entropía: saldo = E[f(T_aleatoria)] con f(t) = P(T_E > t) − P(T_E < t), exacta para cada t.
  const pE = arboles.entropia.p;
  const f = (t) => {
    let s = 0;
    for (let k = 0; k <= L; k++) s += pE[k] * Math.sign(k - t);
    return s;
  };
  let sf = 0;
  let sf2 = 0;
  for (let t = 0; t <= L; t++) {
    sf += p[t] * f(t);
    sf2 += p[t] * f(t) ** 2;
  }
  fila.estrategias.aleatoria = {
    muestras,
    media: mu,
    ic95: [mu - ic, mu + ic],
    max: p.findLastIndex((x) => x > 0),
    dist: Array.from(p.slice(1, 12)),
    porPatron,
    saldoContraEntropia: sf,
    saldoContraEntropiaIc95: [sf - 1.96 * Math.sqrt((sf2 - sf * sf) / muestras), sf + 1.96 * Math.sqrt((sf2 - sf * sf) / muestras)],
    seg: seg(),
  };
  console.error(`aleatoria: media ${mu.toFixed(4)} ± ${ic.toFixed(4)} (${seg()} s)`);
}

fila.carreraMinimaxContraEntropia = carrera(arboles.minimax.p, arboles.entropia.p);

// Regla «jugársela», con los dos jugando el mismo árbol (entropía y minimax).
fila.reglaJugarsela = {};
for (const tipo of ['minimax', 'entropia']) {
  const { T, seguro, nodos, compatibles, p } = arboles[tipo];
  const acum = new Float64Array(L + 2);
  for (let t = 1; t <= L + 1; t++) acum[t] = acum[t - 1] + p[t - 1];
  let gana = 0;
  let eSin = 0;
  let eCon = 0;
  for (let c = 0; c < U.N; c++) {
    const d = T[c];
    gana += acum[d] / U.N;
    eSin += compatibles[d] / U.N / U.N;
    eCon += (seguro[c] ? nodos[d] : compatibles[d]) / U.N / U.N;
  }
  fila.reglaJugarsela[tipo] = { saldoSin: gana - (1 - gana - eSin), saldoCon: gana - (1 - gana - eCon), empateSin: eSin, empateCon: eCon };
}
fila.seg = seg();
appendFileSync(new URL('./datos/grande.jsonl', import.meta.url), JSON.stringify(fila) + '\n');
console.log(JSON.stringify(fila));
