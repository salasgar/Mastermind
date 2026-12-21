import { posibles, respuesta, claveRespuesta } from '../motor/index.js';
import { crearAzar, elegirAlAzar } from './azar.js';

export function responderConTrampas(config, historialPropio, intento, { estrategia = 'max-candidatos', azar = crearAzar(1) } = {}) {
  if (estrategia !== 'max-candidatos') throw new Error(`Estrategia de trampas desconocida: ${estrategia}`);
  const candidatos = posibles(config, historialPropio);
  if (candidatos.length === 0) throw new Error('El historial propio es incoherente: no queda ningún código posible.');
  const clases = new Map();
  for (const c of candidatos) {
    const r = respuesta(intento, c);
    const k = claveRespuesta(r, config.n);
    const e = clases.get(k);
    if (e) e.cuenta++;
    else clases.set(k, { muertos: r.muertos, heridos: r.heridos, cuenta: 1 });
  }
  let todas = [...clases.values()];
  const sinAcierto = todas.filter((r) => r.muertos !== config.n);
  if (sinAcierto.length > 0) todas = sinAcierto;
  const max = Math.max(...todas.map((r) => r.cuenta));
  const mejores = todas.filter((r) => r.cuenta === max);
  const r = elegirAlAzar(azar, mejores);
  return { muertos: r.muertos, heridos: r.heridos };
}
