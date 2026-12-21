// Núcleo de cálculo exacto de la tarea 05 (investigación sin trampas).
// Usa el motor de la app (src/motor) para los códigos válidos y las respuestas, y añade lo que hace falta para
// calcular árboles óptimos: tabla de respuestas precalculada, particiones, cotas, programación dinámica con
// memoria por conjunto de candidatos, heurísticas como las de la app y órbitas por simetría.
//
// Convenciones:
// - Un conjunto de candidatos es un Int32Array ORDENADO de índices de `U.codigos`.
// - T(c) = número de la ronda en que el adivinador escribe el código c (el intento que acierta cuenta).
// - Los intentos se eligen siempre entre los códigos válidos (regla de Juan Luis: los intentos cumplen las reglas).

import { crearConfig, codigosValidos, respuesta, claveRespuesta, codigoATexto } from '../../src/motor/index.js';

export function crearUniverso({ n, m, restricciones = [] }) {
  const config = crearConfig({ n, m, restricciones });
  const codigos = codigosValidos(config);
  const N = codigos.length;
  const K = (n + 1) * (n + 1);
  const tabla = new Uint8Array(N * N);
  for (let i = 0; i < N; i++) {
    const a = codigos[i];
    for (let j = 0; j < N; j++) tabla[i * N + j] = claveRespuesta(respuesta(a, codigos[j]), n);
  }
  // Respuestas distintas de «acierto» que pueden salir: (muertos, heridos) con muertos+heridos ≤ n, sin (n-1, 1).
  const ramas = ((n + 1) * (n + 2)) / 2 - 2;
  return {
    config,
    n,
    m,
    codigos,
    N,
    K,
    tabla,
    gana: n * (n + 1),
    ramas,
    textos: codigos.map(codigoATexto),
    todos: Int32Array.from({ length: N }, (_, i) => i),
  };
}

export function nombreCaso({ n, m, restricciones = [] }) {
  const r = restricciones.map((x) => x.tipo + (x.k !== undefined ? `(k=${x.k})` : '') + (x.r !== undefined ? `(r=${x.r})` : ''));
  return `${n}×${m}` + (r.length ? ' ' + r.join(', ') : '');
}

// Partición de S por la respuesta al intento g. Devuelve {partes: [Int32Array], contieneG}.
// La parte del acierto (si g ∈ S) no se incluye en `partes`.
export function partir(U, S, g) {
  const { N, K, tabla, gana } = U;
  const cuenta = new Int32Array(K);
  const fila = g * N;
  for (let i = 0; i < S.length; i++) cuenta[tabla[fila + S[i]]]++;
  const partes = [];
  const pos = new Int32Array(K);
  const arr = new Array(K);
  for (let k = 0; k < K; k++) {
    if (k !== gana && cuenta[k] > 0) {
      arr[k] = new Int32Array(cuenta[k]);
      partes.push(arr[k]);
    }
  }
  for (let i = 0; i < S.length; i++) {
    const k = tabla[fila + S[i]];
    if (k !== gana) arr[k][pos[k]++] = S[i];
  }
  return { partes, contieneG: cuenta[gana] > 0 };
}

// Firma de la partición (para quitar intentos equivalentes sobre S): el vector de respuestas.
function firma(U, S, g) {
  const fila = g * U.N;
  let s = '';
  for (let i = 0; i < S.length; i++) s += String.fromCharCode(65 + U.tabla[fila + S[i]]);
  return s;
}

// Intentos útiles sobre S, uno por partición distinta, prefiriendo (a igual partición) el de índice menor.
// Se descartan los que no separan nada y no están en S.
export function intentosUtiles(U, S) {
  const vistos = new Set();
  const lista = [];
  for (let g = 0; g < U.N; g++) {
    const f = firma(U, S, g);
    if (vistos.has(f)) continue;
    vistos.add(f);
    // inútil: un único valor de respuesta y no es el acierto
    const c0 = f.charCodeAt(0);
    let unico = true;
    for (let i = 1; i < f.length; i++) if (f.charCodeAt(i) !== c0) { unico = false; break; }
    if (unico && c0 - 65 !== U.gana) continue;
    lista.push(g);
  }
  return lista;
}

const clave = (S) => S.join(',');

// ------------------------------------------------------------------------------------------------------------
// Media óptima (ponderada): minimiza Σ_c w(c)·T(c). Con pesos uniformes, es la media de Koyama y Lai.
// Memoria por conjunto (el valor se mide con T contado desde 1 en ese nodo; desplazar es sumar W).
// ------------------------------------------------------------------------------------------------------------
export function crearMediaOptima(U, pesos = null) {
  const w = pesos || new Float64Array(U.N).fill(1);
  const memo = new Map();
  const b = U.ramas;
  let nodos = 0;
  function peso(S) {
    let s = 0;
    for (let i = 0; i < S.length; i++) s += w[S[i]];
    return s;
  }
  // Cota inferior: en la profundidad 1 cabe como mucho 1 código, en la 2 como mucho b, en la d, b^(d-1).
  function cota(S) {
    if (S.length === 1) return w[S[0]];
    const ws = Array.from(S, (i) => w[i]).sort((x, y) => y - x);
    let s = 0;
    let d = 1;
    let cupo = 1;
    let usados = 0;
    for (const x of ws) {
      if (usados === cupo) {
        d++;
        cupo *= b;
        usados = 0;
      }
      s += x * d;
      usados++;
    }
    return s;
  }
  const EPS = 1e-9;
  function resolver(S) {
    if (S.length === 1) return w[S[0]];
    if (S.length === 2) {
      const a = w[S[0]];
      const c = w[S[1]];
      return a >= c ? a + 2 * c : c + 2 * a;
    }
    const k = clave(S);
    const m = memo.get(k);
    if (m) return m.v;
    nodos++;
    const W = peso(S);
    const opciones = [];
    for (const g of intentosUtiles(U, S)) {
      const { partes } = partir(U, S, g);
      let lb = W;
      const cotas = partes.map(cota);
      for (const c of cotas) lb += c;
      opciones.push({ g, partes, cotas, lb });
    }
    opciones.sort((x, y) => x.lb - y.lb || x.g - y.g);
    let mejor = Infinity;
    let mejorG = -1;
    for (const o of opciones) {
      if (o.lb >= mejor - EPS) break;
      let acc = W;
      let resto = o.lb - W;
      let ok = true;
      // primero las partes grandes: cortan antes
      const orden = o.partes.map((_, i) => i).sort((x, y) => o.partes[y].length - o.partes[x].length);
      for (const i of orden) {
        acc += resolver(o.partes[i]);
        resto -= o.cotas[i];
        if (acc + resto >= mejor - EPS) {
          ok = false;
          break;
        }
      }
      if (ok && acc < mejor - EPS) {
        mejor = acc;
        mejorG = o.g;
      }
    }
    memo.set(k, { v: mejor, g: mejorG });
    return mejor;
  }
  function elegir(S) {
    if (S.length <= 2) {
      if (S.length === 1) return S[0];
      return w[S[0]] >= w[S[1]] ? S[0] : S[1];
    }
    resolver(S);
    return memo.get(clave(S)).g;
  }
  return { resolver, elegir, memo, nodos: () => nodos };
}

// ------------------------------------------------------------------------------------------------------------
// Utilidad general: maximiza Σ_c w(c)·u_c(T(c)), con u_c decreciente en T. Sirve para la carrera (mejor respuesta
// a la distribución de rondas del rival). `util(c, t)` da u_c(t); memoria por (conjunto, ronda).
// ------------------------------------------------------------------------------------------------------------
export function crearUtilidadOptima(U, util, pesos = null, { maxRonda = 30 } = {}) {
  const w = pesos || new Float64Array(U.N).fill(1);
  const memo = new Map();
  const b = U.ramas;
  const EPS = 1e-12;
  // Cota superior: un código como mucho en la ronda t, b como mucho en la t+1, el resto en t+2 o más tarde.
  function cota(S, t) {
    let base = 0;
    const g1 = [];
    const g2 = [];
    for (let i = 0; i < S.length; i++) {
      const c = S[i];
      const u2 = util(c, t + 2);
      base += w[c] * u2;
      g1.push(w[c] * (util(c, t) - u2));
      g2.push(w[c] * (util(c, t + 1) - u2));
    }
    g1.sort((x, y) => y - x);
    g2.sort((x, y) => y - x);
    let s = base + (g1[0] || 0);
    for (let i = 0; i < Math.min(b, g2.length); i++) s += g2[i];
    return s;
  }
  function resolver(S, t) {
    if (S.length === 1) return w[S[0]] * util(S[0], t);
    if (t > maxRonda) {
      let s = 0;
      for (let i = 0; i < S.length; i++) s += w[S[i]] * util(S[i], maxRonda + 1);
      return s;
    }
    const k = clave(S) + '|' + t;
    const m = memo.get(k);
    if (m) return m.v;
    const opciones = [];
    for (const g of intentosUtiles(U, S)) {
      const { partes, contieneG } = partir(U, S, g);
      let ub = contieneG ? w[g] * util(g, t) : 0;
      const base = ub;
      const cotas = partes.map((p) => cota(p, t + 1));
      for (const c of cotas) ub += c;
      opciones.push({ g, partes, cotas, ub, base });
    }
    opciones.sort((x, y) => y.ub - x.ub || x.g - y.g);
    let mejor = -Infinity;
    let mejorG = -1;
    for (const o of opciones) {
      if (o.ub <= mejor + EPS) break;
      let acc = o.base;
      let resto = o.ub - o.base;
      let ok = true;
      const orden = o.partes.map((_, i) => i).sort((x, y) => o.partes[y].length - o.partes[x].length);
      for (const i of orden) {
        acc += resolver(o.partes[i], t + 1);
        resto -= o.cotas[i];
        if (acc + resto <= mejor + EPS) {
          ok = false;
          break;
        }
      }
      if (ok && acc > mejor + EPS) {
        mejor = acc;
        mejorG = o.g;
      }
    }
    memo.set(k, { v: mejor, g: mejorG });
    return mejor;
  }
  function elegir(S, t) {
    if (S.length === 1) return S[0];
    resolver(S, t);
    return memo.get(clave(S) + '|' + t).g;
  }
  return { resolver, elegir, memo };
}

// ------------------------------------------------------------------------------------------------------------
// Peor caso óptimo: mínimo número de rondas que garantiza acertar (Knuth: 5 en 4×6).
// ------------------------------------------------------------------------------------------------------------
export function crearPeorCasoOptimo(U) {
  const memo = new Map(); // clave -> {v, g} exacto
  const fallos = new Map(); // clave -> mayor d probado imposible
  const b = U.ramas;
  // máximo número de códigos que se resuelven en d rondas: 1 + b + b² + … + b^(d-1)
  const cap = (d) => {
    let s = 0;
    let p = 1;
    for (let i = 0; i < d; i++) {
      s += p;
      p *= b;
    }
    return s;
  };
  // ¿Se puede resolver S en d rondas como mucho? Si sí, devuelve el intento.
  function puede(S, d) {
    if (S.length === 1) return d >= 1 ? S[0] : -1;
    if (d <= 1 || S.length > cap(d)) return -1;
    const k = clave(S);
    const m = memo.get(k);
    if (m) return m.v <= d ? m.g : -1;
    if ((fallos.get(k) || 0) >= d) return -1;
    const opciones = [];
    for (const g of intentosUtiles(U, S)) {
      const { partes } = partir(U, S, g);
      let max = 0;
      for (const p of partes) if (p.length > max) max = p.length;
      if (max > cap(d - 1)) continue;
      opciones.push({ g, partes, max });
    }
    opciones.sort((x, y) => x.max - y.max || x.g - y.g);
    for (const o of opciones) {
      let ok = true;
      const orden = o.partes.slice().sort((x, y) => y.length - x.length);
      for (const p of orden) {
        if (puede(p, d - 1) < 0) {
          ok = false;
          break;
        }
      }
      if (ok) return o.g;
    }
    fallos.set(k, Math.max(fallos.get(k) || 0, d));
    return -1;
  }
  function resolver(S) {
    for (let d = 1; ; d++) {
      const g = puede(S, d);
      if (g >= 0) {
        if (S.length > 1) memo.set(clave(S), { v: d, g });
        return d;
      }
    }
  }
  function elegir(S) {
    if (S.length === 1) return S[0];
    const d = resolver(S);
    return puede(S, d);
  }
  return { resolver, elegir };
}

// ------------------------------------------------------------------------------------------------------------
// Heurísticas de la app (src/estrategias/adivinar.js), reimplementadas sobre la tabla para ir rápido. Mismo criterio:
// puntuación mínima; a igualdad, antes un candidato; después, el índice menor. Se comprueba contra la app en las pruebas.
// ------------------------------------------------------------------------------------------------------------
export function crearHeuristica(U, tipo) {
  const { N, K, tabla } = U;
  const cuenta = new Int32Array(K);
  function puntuar(g, S) {
    cuenta.fill(0);
    const fila = g * N;
    for (let i = 0; i < S.length; i++) cuenta[tabla[fila + S[i]]]++;
    if (tipo === 'minimax') {
      let p = 0;
      for (let k = 0; k < K; k++) if (cuenta[k] > p) p = cuenta[k];
      return p;
    }
    let s = 0;
    for (let k = 0; k < K; k++) if (cuenta[k] > 0) s += cuenta[k] * Math.log(cuenta[k]);
    return s;
  }
  function elegir(S) {
    if (S.length === 1) return S[0];
    if (tipo === 'aleatoria') throw new Error('La aleatoria no es determinista: usa evaluarAleatoria.');
    const enS = new Uint8Array(N);
    for (let i = 0; i < S.length; i++) enS[S[i]] = 1;
    let mejor = -1;
    let mp = Infinity;
    let mejorEnS = false;
    for (let g = 0; g < N; g++) {
      const p = puntuar(g, S);
      const e = enS[g] === 1;
      if (p < mp - 1e-12 || (Math.abs(p - mp) <= 1e-12 && e && !mejorEnS)) {
        mejor = g;
        mp = p;
        mejorEnS = e;
      }
    }
    return mejor;
  }
  return { elegir };
}

// Recorre el árbol que define `elegir(S, t)` desde S y devuelve T(c) para cada código (Int32Array de tamaño N; 0 fuera de S).
export function evaluarArbol(U, elegir, S = U.todos, t0 = 1) {
  const T = new Int32Array(U.N);
  const pila = [[S, t0]];
  while (pila.length) {
    const [s, t] = pila.pop();
    const g = elegir(s, t);
    const { partes, contieneG } = partir(U, s, g);
    if (contieneG) T[g] = t;
    for (const p of partes) pila.push([p, t + 1]);
  }
  return T;
}

// Adivinador «aleatorio entre los compatibles» (el de la app): distribución exacta de T por código, en promedio sobre su azar.
// Devuelve Float64Array D con D[c*(L+1)+t] = P(T(c) = t) para t ≤ L.
export function distribucionAleatoria(U, L = 20) {
  const memo = new Map();
  const { N } = U;
  function dist(S) {
    // devuelve Map código -> Float64Array(L+1) con P(T = t), contando desde 1 en este nodo
    const k = clave(S);
    if (memo.has(k)) return memo.get(k);
    const res = new Map();
    for (const c of S) res.set(c, new Float64Array(L + 1));
    const q = 1 / S.length;
    for (const g of S) {
      const { partes } = partir(U, S, g);
      res.get(g)[1] += q;
      for (const p of partes) {
        const sub = dist(p);
        for (const c of p) {
          const a = sub.get(c);
          const r = res.get(c);
          for (let t = 1; t < L; t++) r[t + 1] += q * a[t];
        }
      }
    }
    memo.set(k, res);
    return res;
  }
  const r = dist(U.todos);
  const D = new Float64Array(N * (L + 1));
  for (const [c, a] of r) D.set(a, c * (L + 1));
  return D;
}

// ------------------------------------------------------------------------------------------------------------
// Simetrías: pares (permutación de posiciones, permutación de cifras) que llevan C en C. Conservan las respuestas.
// ------------------------------------------------------------------------------------------------------------
function* permutaciones(k) {
  const a = Array.from({ length: k }, (_, i) => i);
  const c = new Array(k).fill(0);
  yield a.slice();
  let i = 0;
  while (i < k) {
    if (c[i] < i) {
      const j = i % 2 === 0 ? 0 : c[i];
      [a[j], a[i]] = [a[i], a[j]];
      yield a.slice();
      c[i]++;
      i = 0;
    } else {
      c[i] = 0;
      i++;
    }
  }
}

export function orbitas(U) {
  const { n, m, codigos, N } = U;
  const idx = new Map(codigos.map((c, i) => [c.join(','), i]));
  const padre = Int32Array.from({ length: N }, (_, i) => i);
  const raiz = (x) => (padre[x] === x ? x : (padre[x] = raiz(padre[x])));
  let grupo = 0;
  const posiciones = [...permutaciones(n)];
  for (const sigma of permutaciones(m)) {
    for (const pi of posiciones) {
      const imagen = new Int32Array(N);
      let ok = true;
      for (let i = 0; i < N && ok; i++) {
        const c = codigos[i];
        const d = new Array(n);
        for (let p = 0; p < n; p++) d[pi[p]] = sigma[c[p]];
        const j = idx.get(d.join(','));
        if (j === undefined) ok = false;
        else imagen[i] = j;
      }
      if (!ok) continue;
      grupo++;
      for (let i = 0; i < N; i++) {
        const a = raiz(i);
        const b = raiz(imagen[i]);
        if (a !== b) padre[Math.max(a, b)] = Math.min(a, b);
      }
    }
  }
  const porRaiz = new Map();
  for (let i = 0; i < N; i++) {
    const r = raiz(i);
    if (!porRaiz.has(r)) porRaiz.set(r, []);
    porRaiz.get(r).push(i);
  }
  const lista = [...porRaiz.values()].sort((x, y) => x[0] - y[0]);
  const de = new Int32Array(N);
  lista.forEach((o, k) => o.forEach((i) => (de[i] = k)));
  return { lista, de, grupo };
}

// Distribución de T (vector por ronda) de un árbol determinista con códigos según pesos (suman 1).
export function distribucionT(T, pesos, L = 20) {
  const p = new Float64Array(L + 1);
  for (let c = 0; c < T.length; c++) if (pesos[c] > 0) p[T[c]] += pesos[c];
  return p;
}

// Carrera: P(gana A), P(empate), P(gana B) con T_A ~ pA, T_B ~ pB independientes.
export function carrera(pA, pB) {
  let ganaA = 0;
  let empate = 0;
  let ganaB = 0;
  for (let s = 0; s < pA.length; s++) {
    if (!pA[s]) continue;
    for (let t = 0; t < pB.length; t++) {
      if (!pB[t]) continue;
      const x = pA[s] * pB[t];
      if (s < t) ganaA += x;
      else if (s === t) empate += x;
      else ganaB += x;
    }
  }
  return { ganaA, empate, ganaB, saldo: ganaA - ganaB };
}

export const media = (p) => p.reduce((s, x, t) => s + x * t, 0);
export const uniforme = (U) => new Float64Array(U.N).fill(1 / U.N);
