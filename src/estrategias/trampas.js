import { codigosValidos, posibles, respuesta, claveRespuesta } from '../motor/index.js';
import { crearAzar, elegirAlAzar, enteroAlAzar } from './azar.js';

export const PRESUPUESTO_TRAMPAS = 1e6;

function clasesDeRespuestas(config, candidatos, intento) {
  const clases = new Map();
  for (const c of candidatos) {
    const r = respuesta(intento, c);
    const k = claveRespuesta(r, config.n);
    const e = clases.get(k);
    if (e) e.codigos.push(c);
    else clases.set(k, { muertos: r.muertos, heridos: r.heridos, codigos: [c] });
  }
  return [...clases.values()];
}

// Lo bien que puede partir un intento la clase: el menor "peor subgrupo" (más alto = clase más difícil para el rival).
function dificultad(config, clase, intentos) {
  const K = clase.length;
  if (K <= 1) return 0;
  let mejor = Infinity;
  const cuenta = new Map();
  for (const g of intentos) {
    cuenta.clear();
    let peor = 0;
    for (const c of clase) {
      const k = claveRespuesta(respuesta(g, c), config.n);
      const v = (cuenta.get(k) || 0) + 1;
      cuenta.set(k, v);
      if (v > peor) peor = v;
    }
    if (peor < K && peor < mejor) mejor = peor;
  }
  return mejor;
}

function intentosParaPartir(config, clase, cupo, azar) {
  const todos = codigosValidos(config);
  if (todos.length <= cupo) return todos;
  const muestra = clase.length <= cupo ? clase.slice() : clase.slice(0, cupo);
  while (muestra.length < cupo) muestra.push(todos[enteroAlAzar(azar, todos.length)]);
  return muestra;
}

export function responderConTrampas(config, historialPropio, intento, { estrategia = 'dos-pasos', azar = crearAzar(1), presupuesto = PRESUPUESTO_TRAMPAS } = {}) {
  if (estrategia !== 'max-candidatos' && estrategia !== 'dos-pasos') throw new Error(`Estrategia de trampas desconocida: ${estrategia}`);
  const candidatos = posibles(config, historialPropio);
  if (candidatos.length === 0) throw new Error('El historial propio es incoherente: no queda ningún código posible.');
  let todas = clasesDeRespuestas(config, candidatos, intento);
  const sinAcierto = todas.filter((r) => r.muertos !== config.n);
  if (sinAcierto.length > 0) todas = sinAcierto;

  const puntuar = estrategia === 'max-candidatos'
    ? (r) => r.codigos.length
    : (() => {
        const cupo = Math.max(1, Math.floor(presupuesto / candidatos.length));
        return (r) => dificultad(config, r.codigos, intentosParaPartir(config, r.codigos, cupo, azar)) * 1e9 + r.codigos.length;
      })();
  let max = -Infinity;
  let mejores = [];
  for (const r of todas) {
    const p = puntuar(r);
    if (p > max) { max = p; mejores = [r]; } else if (p === max) mejores.push(r);
  }
  const r = elegirAlAzar(azar, mejores);
  return { muertos: r.muertos, heridos: r.heridos };
}
