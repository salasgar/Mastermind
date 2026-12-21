// Valor minimax exacto: V(S) = número de rondas (contando la del acierto) que necesita el mejor adivinador
// contra el mejor tramposo cuando los códigos posibles del tramposo son S.
//   V({x}) = 1;   V(S) = 1 + min_g max_{K clase de S según g, K ≠ acierto} V(K)   si |S| ≥ 2.
// Se calcula con profundización iterativa: resoluble(S, d) = ¿hay estrategia que acierte seguro en ≤ d rondas?
// Memoria por conjunto (clave exacta) con cotas {lo, hi}: V(S) ∈ [lo, hi].
import { partir, perfil, claveConjunto } from './universo.js';

export function crearSolver(u) {
  const memo = new Map();
  const cuenta = new Int32Array(u.K);
  const estad = { nodos: 0 };

  function cotaInferior(S) {
    if (S.length <= 1) return 1;
    let d = 2;
    while (u.F[d] < S.length) d++;
    return d;
  }

  function resoluble(S, d) {
    if (S.length === 1) return d >= 1;
    if (d <= 1) return false;
    if (S.length > u.F[d]) return false;
    const clave = claveConjunto(S);
    let e = memo.get(clave);
    if (e) {
      if (d >= e.hi) return true;
      if (d < e.lo) return false;
    } else {
      e = { lo: cotaInferior(S), hi: Infinity, mejor: -1 };
      memo.set(clave, e);
      if (d < e.lo) return false;
    }
    estad.nodos++;
    // Intentos útiles, ordenados por la peor clase (Knuth) y, a igualdad, candidatos primero.
    const lim = u.F[d - 1];
    const lista = [];
    const vistos = new Set();
    const esRaiz = S.length === u.NC && u.representantesRaiz;
    const recorrido = esRaiz ? u.representantesRaiz : null;
    for (let ig = 0; ig < (recorrido ? recorrido.length : u.NG); ig++) {
      const g = recorrido ? recorrido[ig] : ig;
      const { mayor, clases } = perfil(u, S, g, cuenta);
      if (mayor > lim) continue;
      const enS = u.intentoEnCandidatos[g] >= 0 && contiene(S, u.intentoEnCandidatos[g]);
      if (clases === 1 && !enS) continue; // no informa
      // Intentos con la misma respuesta para cada candidato son equivalentes.
      let firma = '';
      const base = g * u.NC;
      for (let i = 0; i < S.length; i++) firma += String.fromCharCode(65 + u.tabla[base + S[i]]);
      if (vistos.has(firma)) continue;
      vistos.add(firma);
      lista.push({ g, mayor, enS });
    }
    lista.sort((a, b) => a.mayor - b.mayor || (b.enS ? 1 : 0) - (a.enS ? 1 : 0) || a.g - b.g);
    let ok = false;
    for (const { g } of lista) {
      const clases = partir(u, S, g)
        .filter((c) => c.clave !== u.claveAcierto)
        .sort((a, b) => b.conjunto.length - a.conjunto.length);
      let todas = true;
      for (const c of clases) {
        if (!resoluble(c.conjunto, d - 1)) {
          todas = false;
          break;
        }
      }
      if (todas) {
        ok = true;
        e.mejor = g;
        break;
      }
    }
    if (ok) e.hi = Math.min(e.hi, d);
    else e.lo = Math.max(e.lo, d + 1);
    return ok;
  }

  function valor(S) {
    if (S.length === 1) return 1;
    let d = cotaInferior(S);
    const e = memo.get(claveConjunto(S));
    if (e) {
      if (e.lo === e.hi) return e.lo;
      d = Math.max(d, e.lo);
    }
    while (!resoluble(S, d)) d++;
    return d;
  }

  // Un intento óptimo para S (el primero que encuentra la búsqueda).
  function mejorIntento(S) {
    if (S.length === 1) {
      for (let g = 0; g < u.NG; g++) if (u.intentoEnCandidatos[g] === S[0]) return g;
    }
    const v = valor(S);
    const e = memo.get(claveConjunto(S));
    if (e && e.mejor >= 0 && e.hi === v) return e.mejor;
    // Puede faltar si V(S) se dedujo sin pasar por la búsqueda; se fuerza.
    memo.delete(claveConjunto(S));
    resoluble(S, v);
    return memo.get(claveConjunto(S)).mejor;
  }

  return { valor, resoluble, mejorIntento, memo, estad, cotaInferior };
}

function contiene(S, x) {
  let lo = 0;
  let hi = S.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (S[mid] === x) return true;
    if (S[mid] < x) lo = mid + 1;
    else hi = mid - 1;
  }
  return false;
}
