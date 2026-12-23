import { codigosValidos, posibles, respuesta, claveRespuesta, indiceDe } from '../motor/index.js';
import { crearAzar, elegirAlAzar, enteroAlAzar } from './azar.js';

export const PRESUPUESTO_POR_DEFECTO = 2e7;
const PRESUPUESTO_PRIMERA_RONDA = 2e6;
const MAX_CACHE = 50000;
const cache = new Map();

function puntuar(intento, candidatos, n, tipo) {
  const cuenta = new Map();
  for (const c of candidatos) {
    const k = claveRespuesta(respuesta(intento, c), n);
    cuenta.set(k, (cuenta.get(k) || 0) + 1);
  }
  if (tipo === 'minimax') {
    let peor = 0;
    for (const v of cuenta.values()) if (v > peor) peor = v;
    return peor;
  }
  let s = 0;
  for (const v of cuenta.values()) s += v * Math.log(v);
  return s;
}

function elegirPool(config, candidatos, presupuesto, azar) {
  const todos = codigosValidos(config);
  const maxIntentos = Math.max(1, Math.floor(presupuesto / candidatos.length));
  if (todos.length <= maxIntentos) return { pool: todos, muestreado: false };
  const pool = [];
  const usados = new Set();
  const hayCandidatos = candidatos.length <= maxIntentos ? candidatos : muestra(candidatos, maxIntentos, azar);
  for (const c of hayCandidatos) {
    pool.push(c);
    usados.add(indiceDe(c, config.m));
  }
  const resto = maxIntentos - pool.length;
  if (resto > 0) {
    let intentos = 0;
    while (pool.length < maxIntentos && intentos < resto * 20 + 100) {
      intentos++;
      const c = todos[enteroAlAzar(azar, todos.length)];
      const i = indiceDe(c, config.m);
      if (!usados.has(i)) {
        usados.add(i);
        pool.push(c);
      }
    }
  }
  return { pool, muestreado: true };
}

function muestra(lista, k, azar) {
  const copia = lista.slice();
  for (let i = 0; i < k; i++) {
    const j = i + enteroAlAzar(azar, copia.length - i);
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia.slice(0, k);
}

function mejorIntento(config, candidatos, tipo, presupuesto, azar) {
  const { pool, muestreado } = elegirPool(config, candidatos, presupuesto, azar);
  const esCand = new Set(candidatos.map((c) => indiceDe(c, config.m)));
  let mejor = null;
  let mejorPunt = Infinity;
  let mejorEsCand = false;
  for (const intento of pool) {
    const p = puntuar(intento, candidatos, config.n, tipo);
    const eC = esCand.has(indiceDe(intento, config.m));
    const mejora = p < mejorPunt - 1e-12 || (Math.abs(p - mejorPunt) <= 1e-12 && eC && !mejorEsCand);
    if (mejora) {
      mejor = intento;
      mejorPunt = p;
      mejorEsCand = eC;
    }
  }
  return { intento: mejor, muestreado };
}

export function elegirIntento(config, historial, { estrategia = 'minimax', azar = crearAzar(1), presupuesto = PRESUPUESTO_POR_DEFECTO, rivalConTrampas = false } = {}) {
  if (estrategia === 'recomendada') estrategia = rivalConTrampas ? 'minimax' : 'entropia';
  if (historial.length === 0) presupuesto = Math.min(presupuesto, PRESUPUESTO_PRIMERA_RONDA);
  const candidatos = posibles(config, historial);
  if (candidatos.length === 0) throw new Error('No queda ningún código posible: las respuestas del historial son incoherentes.');
  if (candidatos.length === 1) return [...candidatos[0]];
  if (estrategia === 'aleatoria') return [...elegirAlAzar(azar, candidatos)];
  if (estrategia !== 'minimax' && estrategia !== 'entropia') throw new Error(`Estrategia de adivinar desconocida: ${estrategia}`);

  const clave = JSON.stringify([config.n, config.m, config.restricciones, estrategia, presupuesto, historial.map((h) => [h.intento.join(','), h.muertos, h.heridos])]);
  const guardado = cache.get(clave);
  if (guardado) return [...guardado];
  const { intento, muestreado } = mejorIntento(config, candidatos, estrategia, presupuesto, azar);
  if (!muestreado) {
    if (cache.size >= MAX_CACHE) cache.clear();
    cache.set(clave, intento);
  }
  return [...intento];
}

export function elegirCodigo(config, azar = crearAzar(1)) {
  return [...elegirAlAzar(azar, codigosValidos(config))];
}
