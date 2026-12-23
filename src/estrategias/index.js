import { posibles } from '../motor/index.js';
export { crearAzar } from './azar.js';
export { elegirIntento, elegirCodigo, PRESUPUESTO_POR_DEFECTO } from './adivinar.js';
export { responderConTrampas } from './trampas.js';
export { simular } from './simulador.js';

export function contarPosibles(config, historial) {
  return posibles(config, historial).length;
}

export const ESTRATEGIAS = Object.freeze({
  adivinar: Object.freeze({
    recomendada: 'La que recomienda la investigación: entropía si el rival juega limpio y minimax si puede hacer trampas.',
    aleatoria: 'Propone al azar un código que aún puede ser el del rival. Sencilla, pero necesita más intentos.',
    minimax: 'Estrategia de Knuth: propone el intento cuya peor respuesta posible deja el menor número de códigos.',
    entropia: 'Propone el intento que más información da de media (máxima entropía de las respuestas posibles).',
  }),
  trampas: Object.freeze({
    'dos-pasos': 'Responde con la respuesta que deja los códigos posibles más difíciles de partir con el mejor intento siguiente (a igualdad, la que deja más). Es la recomendada.',
    'max-candidatos': 'Responde con la respuesta compatible que deja más códigos posibles para ti, para retrasar al rival; solo dice «todos muertos» si no le queda otra.',
  }),
  elegirCodigo: Object.freeze({
    uniforme: 'Elige un código válido al azar, con la misma probabilidad para todos.',
  }),
});
