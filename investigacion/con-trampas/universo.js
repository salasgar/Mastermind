// Universo de cálculo: códigos válidos (candidatos), intentos permitidos y tabla de respuestas precalculada.
// Un conjunto de candidatos es un Int32Array ordenado de índices en `codigos`.
import { crearConfig, codigosValidos, codigoDe, respuesta, claveRespuesta, indiceDe } from '../../src/motor/index.js';

// intentosLibres: si es true, se puede proponer cualquier código de n cifras en base m aunque no cumpla las
// restricciones (solo para comparar: las reglas de Juan Luis exigen que el intento sea válido).
export function crearUniverso({ n, m, restricciones = [] }, { intentosLibres = false } = {}) {
  const config = crearConfig({ n, m, restricciones });
  const codigos = codigosValidos(config);
  let intentos = codigos;
  if (intentosLibres) {
    intentos = [];
    for (let i = 0; i < m ** n; i++) intentos.push(codigoDe(i, n, m));
  }
  const NC = codigos.length;
  const NG = intentos.length;
  const tabla = new Uint8Array(NG * NC);
  for (let g = 0; g < NG; g++) {
    const base = g * NC;
    for (let c = 0; c < NC; c++) tabla[base + c] = claveRespuesta(respuesta(intentos[g], codigos[c]), n);
  }
  // intentoEnCandidatos[g] = índice del intento g entre los códigos válidos, o -1.
  const posCodigo = new Map(codigos.map((c, i) => [indiceDe(c, m), i]));
  const intentoEnCandidatos = new Int32Array(NG);
  for (let g = 0; g < NG; g++) {
    const i = posCodigo.get(indiceDe(intentos[g], m));
    intentoEnCandidatos[g] = i === undefined ? -1 : i;
  }
  const claveAcierto = n * (n + 1);
  const K = claveAcierto + 1;
  const presentes = new Set(tabla);
  const R = presentes.size; // respuestas distintas que pueden salir, acierto incluido
  // F[d]: máximo de candidatos que un adivinador puede resolver con seguridad en d rondas (cota de recuento).
  const F = [0, 1];
  for (let d = 2; d < 40; d++) F.push(Math.min(Number.MAX_SAFE_INTEGER, 1 + (R - 1) * F[d - 1]));
  const todos = Int32Array.from({ length: NC }, (_, i) => i);
  // Si las reglas no distinguen posiciones ni cifras (sin restricciones, o solo sin-repeticion / max-repeticiones),
  // dos primeros intentos con el mismo patrón de repeticiones (p. ej. 0011 y 2552) son equivalentes por simetría:
  // en la raíz basta probar un representante de cada patrón.
  const simetrico = restricciones.every((r) => r.tipo === 'sin-repeticion' || r.tipo === 'max-repeticiones');
  let representantesRaiz = null;
  if (simetrico) {
    const vistos = new Set();
    representantesRaiz = [];
    for (let g = 0; g < NG; g++) {
      const cuenta = new Map();
      for (const d of intentos[g]) cuenta.set(d, (cuenta.get(d) || 0) + 1);
      const patron = [...cuenta.values()].sort((a, b) => b - a).join('.');
      if (!vistos.has(patron)) {
        vistos.add(patron);
        representantesRaiz.push(g);
      }
    }
  }
  return { n, m, config, codigos, intentos, NC, NG, tabla, intentoEnCandidatos, claveAcierto, K, R, F, todos, representantesRaiz };
}

// Parte S según la respuesta al intento g. Devuelve [{clave, conjunto}] (Int32Array ordenados), acierto incluido.
export function partir(u, S, g) {
  const { tabla, NC, K } = u;
  const base = g * NC;
  const cuenta = new Int32Array(K);
  for (let i = 0; i < S.length; i++) cuenta[tabla[base + S[i]]]++;
  const clases = [];
  const porClave = new Array(K);
  for (let k = 0; k < K; k++) {
    if (cuenta[k]) {
      porClave[k] = { clave: k, conjunto: new Int32Array(cuenta[k]), lleno: 0 };
      clases.push(porClave[k]);
    }
  }
  for (let i = 0; i < S.length; i++) {
    const e = porClave[tabla[base + S[i]]];
    e.conjunto[e.lleno++] = S[i];
  }
  return clases;
}

// Tamaño de la mayor clase que no es el acierto, y número de clases.
export function perfil(u, S, g, cuenta = new Int32Array(u.K)) {
  const { tabla, NC, K, claveAcierto } = u;
  const base = g * NC;
  cuenta.fill(0);
  for (let i = 0; i < S.length; i++) cuenta[tabla[base + S[i]]]++;
  let mayor = 0;
  let clases = 0;
  for (let k = 0; k < K; k++) {
    if (!cuenta[k]) continue;
    clases++;
    if (k !== claveAcierto && cuenta[k] > mayor) mayor = cuenta[k];
  }
  return { mayor, clases };
}

export const claveConjunto = (S) => S.join(',');
