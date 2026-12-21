// Carrera cuando solo A hace trampas y B juega limpio (B fija su código al empezar, con probabilidades `pesos`).
// A responde como el tramposo óptimo, así que B, aunque adivine de forma óptima, acierta exactamente en la ronda V.
// A adivina el código fijo de B: gana si acierta antes de la ronda V, empata si acierta en la V, pierde si no.
// mejorEstrategia() da la estrategia de A que maximiza P(gana) − P(pierde) (programación dinámica exacta).
import { partir, perfil } from './universo.js';

export function crearCarrera(u, V, pesos = null) {
  const w = pesos || new Float64Array(u.NC).fill(1 / u.NC);
  const memo = new Map();
  const cuenta = new Int32Array(u.K);
  const maxPorClave = new Float64Array(u.K);
  const peso = (S) => { let s = 0; for (let i = 0; i < S.length; i++) s += w[S[i]]; return s; };
  const enS = (S, g) => {
    const x = u.intentoEnCandidatos[g];
    if (x < 0) return false;
    let lo = 0, hi = S.length - 1;
    while (lo <= hi) { const mid = (lo + hi) >> 1; if (S[mid] === x) return true; if (S[mid] < x) lo = mid + 1; else hi = mid - 1; }
    return false;
  };
  // Valor (pago esperado sin normalizar) y masas de ganar / empatar / perder desde la ronda t con candidatos S.
  function valor(S, t) {
    if (S.length === 0) return { pago: 0, gana: 0, empata: 0, pierde: 0 };
    if (t === V) {
      // Última ronda útil: A propone el candidato más probable; si acierta empata, si no pierde.
      let mejor = 0;
      for (let i = 0; i < S.length; i++) if (w[S[i]] > mejor) mejor = w[S[i]];
      const total = peso(S);
      return { pago: -(total - mejor), gana: 0, empata: mejor, pierde: total - mejor };
    }
    const clave = t + '|' + S.join(',');
    const m = memo.get(clave);
    if (m) return m;
    if (t === V - 1) {
      // Fórmula cerrada: tras el intento g, en cada clase K A propondrá en la ronda V su código más probable.
      const total = peso(S);
      let mejorP = null;
      for (let g = 0; g < u.NG; g++) {
        maxPorClave.fill(0);
        const base = g * u.NC;
        let wg = 0;
        for (let i = 0; i < S.length; i++) {
          const k = u.tabla[base + S[i]];
          const x = w[S[i]];
          if (k === u.claveAcierto) wg = x;
          else if (x > maxPorClave[k]) maxPorClave[k] = x;
        }
        let empata = 0;
        for (let k = 0; k < u.K; k++) empata += maxPorClave[k];
        const r = { pago: wg - (total - wg - empata), gana: wg, empata, pierde: total - wg - empata, g };
        if (!mejorP || r.pago > mejorP.pago + 1e-12 || (Math.abs(r.pago - mejorP.pago) <= 1e-12 && r.gana > mejorP.gana + 1e-12)) mejorP = r;
      }
      memo.set(clave, mejorP);
      return mejorP;
    }
    let mejor = null;
    const vistos = new Set();
    // En la raíz, con pesos uniformes y reglas simétricas, basta un intento por patrón de repeticiones.
    const recorrido = S.length === u.NC && !pesos && u.representantesRaiz ? u.representantesRaiz : null;
    for (let ig = 0; ig < (recorrido ? recorrido.length : u.NG); ig++) {
      const g = recorrido ? recorrido[ig] : ig;
      const dentro = enS(S, g);
      const { clases } = perfil(u, S, g, cuenta);
      if (clases === 1 && !dentro) continue;
      let firma = '';
      const base = g * u.NC;
      for (let i = 0; i < S.length; i++) firma += String.fromCharCode(65 + u.tabla[base + S[i]]);
      if (vistos.has(firma)) continue;
      vistos.add(firma);
      const r = { pago: 0, gana: 0, empata: 0, pierde: 0, g };
      for (const c of partir(u, S, g)) {
        if (c.clave === u.claveAcierto) { const p = peso(c.conjunto); r.pago += p; r.gana += p; continue; }
        const sub = valor(c.conjunto, t + 1);
        r.pago += sub.pago; r.gana += sub.gana; r.empata += sub.empata; r.pierde += sub.pierde;
      }
      if (!mejor || r.pago > mejor.pago + 1e-12 || (Math.abs(r.pago - mejor.pago) <= 1e-12 && r.gana > mejor.gana + 1e-12)) mejor = r;
    }
    memo.set(clave, mejor);
    return mejor;
  }
  return { valor: () => valor(u.todos, 1), memo };
}

// Rondas que necesita un adivinador determinista (función S → intento) contra cada código fijo.
export function rondasContraCodigoFijo(u, adivinador) {
  const T = new Int32Array(u.NC);
  function bajar(S, t) {
    const g = adivinador(S);
    for (const c of partir(u, S, g)) {
      if (c.clave === u.claveAcierto) T[c.conjunto[0]] = t;
      else bajar(c.conjunto, t + 1);
    }
  }
  bajar(u.todos, 1);
  return T;
}
