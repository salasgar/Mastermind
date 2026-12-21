import { cumple, codigosValidos, codigoATexto } from './codigos.js';
import { respuesta } from './respuesta.js';
import { filtrar } from './conjuntos.js';

function crearJugador(config, nombre, opciones) {
  if (opciones && opciones.trampas) {
    return { trampas: true, codigo: null, historial: [], posibles: codigosValidos(config) };
  }
  if (!opciones || !opciones.codigo) throw new Error(`El jugador ${nombre} necesita un código o la opción de trampas.`);
  if (!cumple(opciones.codigo, config)) {
    throw new Error(`El código del jugador ${nombre} no cumple las reglas de la partida.`);
  }
  return { trampas: false, codigo: [...opciones.codigo], historial: [], posibles: null };
}

export function crearPartida(config, { A, B } = {}) {
  return {
    config,
    ronda: 0,
    estado: 'en-juego',
    jugadores: { A: crearJugador(config, 'A', A), B: crearJugador(config, 'B', B) },
  };
}

function respuestaValida(r, n) {
  return r && Number.isInteger(r.muertos) && Number.isInteger(r.heridos) &&
    r.muertos >= 0 && r.heridos >= 0 && r.muertos + r.heridos <= n && !(r.muertos === n - 1 && r.heridos === 1);
}

function responder(partida, quien, intentoRival, dada) {
  const { config } = partida;
  const j = partida.jugadores[quien];
  if (j.codigo) {
    const real = respuesta(intentoRival, j.codigo);
    if (dada && (dada.muertos !== real.muertos || dada.heridos !== real.heridos)) {
      throw new Error(`La respuesta del jugador ${quien} es errónea: la correcta es ${real.muertos} muertos y ${real.heridos} heridos.`);
    }
    return { respuesta: real, posibles: j.posibles, fijar: null };
  }
  if (!dada) throw new Error(`El jugador ${quien} juega con trampas y debe dar su respuesta.`);
  if (!respuestaValida(dada, config.n)) throw new Error(`La respuesta del jugador ${quien} no es una respuesta posible.`);
  const resp = { muertos: dada.muertos, heridos: dada.heridos };
  const quedan = filtrar(j.posibles, [{ intento: intentoRival, ...resp }]);
  if (quedan.length === 0) {
    throw new Error(`La respuesta del jugador ${quien} es incompatible con las que ya dio: no queda ningún código posible.`);
  }
  return { respuesta: resp, posibles: quedan, fijar: quedan.length === 1 ? quedan[0] : null };
}

export function jugarRonda(partida, { intentoA, intentoB, respuestaA, respuestaB } = {}) {
  if (partida.estado !== 'en-juego') throw new Error('La partida ya ha terminado.');
  const { config } = partida;
  if (!cumple(intentoA, config)) throw new Error('El intento del jugador A no cumple las reglas de la partida.');
  if (!cumple(intentoB, config)) throw new Error('El intento del jugador B no cumple las reglas de la partida.');

  const rA = responder(partida, 'A', intentoB, respuestaA);
  const rB = responder(partida, 'B', intentoA, respuestaB);

  for (const [quien, r, intento] of [['A', rA, intentoB], ['B', rB, intentoA]]) {
    const j = partida.jugadores[quien];
    j.historial.push({ intento, ...r.respuesta });
    if (j.trampas && !j.codigo) {
      j.posibles = r.posibles;
      if (r.fijar) j.codigo = [...r.fijar];
    }
  }
  partida.ronda++;
  const n = config.n;
  const aciertaA = rB.respuesta.muertos === n;
  const aciertaB = rA.respuesta.muertos === n;
  partida.estado = aciertaA && aciertaB ? 'empate' : aciertaA ? 'gana-A' : aciertaB ? 'gana-B' : 'en-juego';
  return { ronda: partida.ronda, respuestaA: rA.respuesta, respuestaB: rB.respuesta, estado: partida.estado };
}

export function codigoDelJugador(partida, quien) {
  const c = partida.jugadores[quien].codigo;
  return c ? codigoATexto(c) : null;
}
