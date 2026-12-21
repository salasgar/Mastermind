// Políticas del tramposo (eligen la clase = la respuesta) y del adivinador (eligen el intento), sobre un universo.
// Una política de tramposo recibe (S, g) y devuelve la lista de clases empatadas entre las que elegiría al azar.
import { partir, perfil } from './universo.js';

function clasesSinAcierto(u, S, g) {
  const todas = partir(u, S, g);
  const sin = todas.filter((c) => c.clave !== u.claveAcierto);
  return sin.length ? sin : todas; // si solo queda el acierto, no hay más remedio
}

function empatadas(clases, puntuar) {
  let mejor = -Infinity;
  let lista = [];
  for (const c of clases) {
    const p = puntuar(c);
    if (p > mejor + 1e-12) {
      mejor = p;
      lista = [c];
    } else if (Math.abs(p - mejor) <= 1e-12) lista.push(c);
  }
  return lista;
}

// La de src/estrategias/trampas.js: la clase más grande (empates al azar).
export const maxCandidatos = (u) => (S, g) => empatadas(clasesSinAcierto(u, S, g), (c) => c.conjunto.length);

// La óptima: la clase con mayor valor minimax V; a igualdad, la más grande.
export const optima = (u, solver) => (S, g) =>
  empatadas(clasesSinAcierto(u, S, g), (c) => solver.valor(c.conjunto) * 1e7 + c.conjunto.length);

// Knuth reducido a la clase: puntuación de la clase = lo mejor que puede partirla un intento (su peor subclase).
export function puntuacionKnuth(u, K, cuenta = new Int32Array(u.K)) {
  if (K.length <= 1) return 0;
  let mejor = Infinity;
  for (let g = 0; g < u.NG; g++) {
    const { mayor, clases } = perfil(u, K, g, cuenta);
    if (clases === 1 && mayor === K.length) continue;
    if (mayor < mejor) mejor = mayor;
  }
  return mejor;
}

// Dos pasos: la clase cuya mejor partición deja la peor subclase más grande; a igualdad, la más grande.
export const dosPasos = (u) => {
  const cuenta = new Int32Array(u.K);
  return (S, g) => empatadas(clasesSinAcierto(u, S, g), (c) => puntuacionKnuth(u, c.conjunto, cuenta) * 1e7 + c.conjunto.length);
};

// Híbrida (la practicable en la app): max-candidatos mientras el tramposo tenga más de `umbral` códigos posibles
// y dos-pasos a partir de ahí (su coste es proporcional a intentos × |S|).
export const hibrida = (u, umbral) => {
  const mc = maxCandidatos(u);
  const dp = dosPasos(u);
  return (S, g) => (S.length > umbral ? mc(S, g) : dp(S, g));
};

// --- Adivinadores deterministas (mismas reglas de desempate que src/estrategias/adivinar.js) ---
function contiene(S, x) {
  let lo = 0, hi = S.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (S[mid] === x) return true;
    if (S[mid] < x) lo = mid + 1;
    else hi = mid - 1;
  }
  return false;
}

function adivinadorPor(u, puntuar) {
  const cache = new Map();
  const cuenta = new Int32Array(u.K);
  return (S) => {
    if (S.length === 1) {
      for (let g = 0; g < u.NG; g++) if (u.intentoEnCandidatos[g] === S[0]) return g;
    }
    const clave = S.join(',');
    if (cache.has(clave)) return cache.get(clave);
    let mejor = -1, mejorP = Infinity, mejorEsC = false;
    for (let g = 0; g < u.NG; g++) {
      const p = puntuar(S, g, cuenta);
      const eC = u.intentoEnCandidatos[g] >= 0 && contiene(S, u.intentoEnCandidatos[g]);
      if (p < mejorP - 1e-12 || (Math.abs(p - mejorP) <= 1e-12 && eC && !mejorEsC)) {
        mejor = g; mejorP = p; mejorEsC = eC;
      }
    }
    cache.set(clave, mejor);
    return mejor;
  };
}

export const adivinadorKnuth = (u) =>
  adivinadorPor(u, (S, g, cuenta) => {
    const base = g * u.NC;
    cuenta.fill(0);
    let peor = 0;
    for (let i = 0; i < S.length; i++) { const v = ++cuenta[u.tabla[base + S[i]]]; if (v > peor) peor = v; }
    return peor;
  });

export const adivinadorEntropia = (u) =>
  adivinadorPor(u, (S, g, cuenta) => {
    const base = g * u.NC;
    cuenta.fill(0);
    for (let i = 0; i < S.length; i++) cuenta[u.tabla[base + S[i]]]++;
    let s = 0;
    for (let k = 0; k < u.K; k++) if (cuenta[k]) s += cuenta[k] * Math.log(cuenta[k]);
    return s;
  });

// Máximo número de partes (Kooi): el intento que deja más respuestas distintas posibles.
export const adivinadorPartes = (u) =>
  adivinadorPor(u, (S, g, cuenta) => {
    const base = g * u.NC;
    cuenta.fill(0);
    let partes = 0;
    for (let i = 0; i < S.length; i++) if (cuenta[u.tabla[base + S[i]]]++ === 0) partes++;
    return -partes;
  });

// Adivinador minimax exacto (usa el resolvedor).
export const adivinadorOptimo = (u, solver) => (S) => solver.mejorIntento(S);

// El tramposo que explota a un adivinador concreto: considera todas las respuestas (rondas().max da su valor).
export const todas = (u) => (S, g) => clasesSinAcierto(u, S, g);

// Rondas de un adivinador determinista contra un tramposo: media (empates del tramposo al azar) y máximo.
export function rondas(u, adivinador, tramposo, S = u.todos, memo = new Map()) {
  const clave = S.join(',');
  const m = memo.get(clave);
  if (m) return m;
  const g = adivinador(S);
  let r;
  if (S.length === 1 && u.intentoEnCandidatos[g] === S[0]) r = { media: 1, max: 1 };
  else {
    const opciones = tramposo(S, g);
    let media = 0, max = 0;
    for (const c of opciones) {
      if (c.clave === u.claveAcierto) { media += 1; max = Math.max(max, 1); continue; }
      const sub = rondas(u, adivinador, tramposo, c.conjunto, memo);
      media += 1 + sub.media;
      max = Math.max(max, 1 + sub.max);
    }
    r = { media: media / opciones.length, max };
  }
  memo.set(clave, r);
  return r;
}

// Lo mejor que puede hacer un adivinador que conoce la política del tramposo:
//   'garantia': rondas que el adivinador asegura aunque los empates del tramposo le salgan mal (= lo que el tramposo
//               puede llegar a conseguir con suerte);
//   'minimo'  : rondas si los empates le salen bien al adivinador (= lo que el tramposo garantiza con seguridad).
export function mejorRespuestaContra(u, tramposo, modo = 'garantia', { eligeLaMayor = false } = {}) {
  // eligeLaMayor: el tramposo siempre se queda con una clase de tamaño máximo, así que vale la cota de recuento.
  const memo = new Map();
  const cuenta = new Int32Array(u.K);
  function puede(S, d) {
    if (S.length === 1) return d >= 1;
    if (d <= 1) return false;
    if (eligeLaMayor && S.length > u.F[d]) return false;
    const clave = S.join(',');
    let e = memo.get(clave);
    if (!e) { e = { lo: 2, hi: Infinity }; memo.set(clave, e); }
    if (d >= e.hi) return true;
    if (d < e.lo) return false;
    const lista = [];
    const vistos = new Set();
    for (let g = 0; g < u.NG; g++) {
      const { mayor, clases } = perfil(u, S, g, cuenta);
      if (clases === 1 && !(u.intentoEnCandidatos[g] >= 0 && contiene(S, u.intentoEnCandidatos[g]))) continue;
      let firma = '';
      const base = g * u.NC;
      for (let i = 0; i < S.length; i++) firma += String.fromCharCode(65 + u.tabla[base + S[i]]);
      if (vistos.has(firma)) continue;
      vistos.add(firma);
      lista.push({ g, mayor });
    }
    lista.sort((a, b) => a.mayor - b.mayor);
    let ok = false;
    for (const { g } of lista) {
      const opciones = tramposo(S, g);
      let res;
      if (modo === 'garantia') res = opciones.every((c) => c.clave === u.claveAcierto || puede(c.conjunto, d - 1));
      else res = opciones.some((c) => c.clave === u.claveAcierto || puede(c.conjunto, d - 1));
      if (res) { ok = true; break; }
    }
    if (ok) e.hi = Math.min(e.hi, d);
    else e.lo = Math.max(e.lo, d + 1);
    return ok;
  }
  let d = 1;
  while (!puede(u.todos, d)) d++;
  return d;
}
