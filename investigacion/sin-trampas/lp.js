// Resolvedor de juegos matriciales de suma cero por el método símplex (tablero denso, regla de Bland).
// Sin dependencias. Pensado para matrices pequeñas (decenas de filas y columnas).
// Cada solución se comprueba al final: max_j (pM)_j y min_i (Mq)_i tienen que coincidir con el valor (certificado).

// max c·x  s.a.  A x ≤ b, x ≥ 0, con b ≥ 0. Devuelve {x, y (duales), valor}.
export function simplex(A, b, c) {
  const filas = A.length;
  const cols = c.length;
  const ancho = cols + filas + 1;
  const T = [];
  for (let i = 0; i < filas; i++) {
    const f = new Float64Array(ancho);
    for (let j = 0; j < cols; j++) f[j] = A[i][j];
    f[cols + i] = 1;
    f[ancho - 1] = b[i];
    T.push(f);
  }
  const z = new Float64Array(ancho);
  for (let j = 0; j < cols; j++) z[j] = -c[j];
  const base = Array.from({ length: filas }, (_, i) => cols + i);
  const EPS = 1e-12;
  for (let iter = 0; iter < 100000; iter++) {
    let e = -1;
    for (let j = 0; j < ancho - 1; j++) if (z[j] < -EPS) { e = j; break; } // Bland: primera columna que mejora
    if (e < 0) break;
    let s = -1;
    let mejor = Infinity;
    for (let i = 0; i < filas; i++) {
      if (T[i][e] > EPS) {
        const r = T[i][ancho - 1] / T[i][e];
        if (r < mejor - EPS || (Math.abs(r - mejor) <= EPS && base[i] < base[s])) {
          mejor = r;
          s = i;
        }
      }
    }
    if (s < 0) throw new Error('Problema no acotado');
    const piv = T[s][e];
    for (let j = 0; j < ancho; j++) T[s][j] /= piv;
    for (let i = 0; i < filas; i++) {
      if (i === s) continue;
      const f = T[i][e];
      if (f !== 0) for (let j = 0; j < ancho; j++) T[i][j] -= f * T[s][j];
    }
    const f = z[e];
    for (let j = 0; j < ancho; j++) z[j] -= f * T[s][j];
    base[s] = e;
  }
  const x = new Float64Array(cols);
  for (let i = 0; i < filas; i++) if (base[i] < cols) x[base[i]] = T[i][ancho - 1];
  const y = new Float64Array(filas);
  for (let i = 0; i < filas; i++) y[i] = z[cols + i];
  return { x, y, valor: z[ancho - 1] };
}

// Juego matricial: M[i][j] = pago que el jugador de las filas (minimiza) entrega al de las columnas (maximiza).
// Devuelve {valor, p (filas), q (columnas), holgura} donde holgura = max_j (pM)_j − min_i (Mq)_i (≈ 0 si es exacto).
export function resolverJuego(M) {
  const f = M.length;
  const k = M[0].length;
  let min = Infinity;
  for (const fila of M) for (const v of fila) if (v < min) min = v;
  const desp = 1 - min;
  // Filas: max Σx s.a. (M+desp)ᵀ x ≤ 1, x ≥ 0  →  v = 1/Σx, p = x·v; los duales dan q.
  const A = [];
  for (let j = 0; j < k; j++) {
    const r = new Float64Array(f);
    for (let i = 0; i < f; i++) r[i] = M[i][j] + desp;
    A.push(r);
  }
  const { x, y } = simplex(A, new Float64Array(k).fill(1), new Float64Array(f).fill(1));
  const sx = x.reduce((a, b) => a + b, 0);
  const sy = y.reduce((a, b) => a + b, 0);
  const p = Array.from(x, (v) => v / sx);
  const q = Array.from(y, (v) => v / sy);
  const valor = 1 / sx - desp;
  let maxCol = -Infinity;
  for (let j = 0; j < k; j++) {
    let s = 0;
    for (let i = 0; i < f; i++) s += p[i] * M[i][j];
    if (s > maxCol) maxCol = s;
  }
  let minFila = Infinity;
  for (let i = 0; i < f; i++) {
    let s = 0;
    for (let j = 0; j < k; j++) s += M[i][j] * q[j];
    if (s < minFila) minFila = s;
  }
  return { valor, p, q, holgura: maxCol - minFila, maxCol, minFila };
}
