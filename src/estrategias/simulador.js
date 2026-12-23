import { crearPartida, jugarRonda } from '../motor/index.js';
import { crearAzar } from './azar.js';
import { elegirIntento, elegirCodigo } from './adivinar.js';
import { responderConTrampas } from './trampas.js';

const MAX_RONDAS = 200;

function jugador(opciones = {}) {
  return { estrategia: opciones.estrategia || 'minimax', trampas: !!opciones.trampas, presupuesto: opciones.presupuesto, estrategiaTrampas: opciones.estrategiaTrampas };
}

export function simular({ config, A, B, partidas = 100, semilla = 1, alAvanzar } = {}) {
  const azar = crearAzar(semilla);
  const J = { A: jugador(A), B: jugador(B) };
  const rondas = {};
  const total = { ganaA: 0, ganaB: 0, empates: 0 };
  const suma = { A: 0, B: 0 };
  const aciertos = { A: 0, B: 0 };

  for (let p = 0; p < partidas; p++) {
    const partida = crearPartida(config, {
      A: J.A.trampas ? { trampas: true } : { codigo: elegirCodigo(config, azar) },
      B: J.B.trampas ? { trampas: true } : { codigo: elegirCodigo(config, azar) },
    });
    while (partida.estado === 'en-juego') {
      if (partida.ronda >= MAX_RONDAS) throw new Error('La partida no termina: demasiadas rondas.');
      const intentoA = elegirIntento(config, partida.jugadores.B.historial, { estrategia: J.A.estrategia, rivalConTrampas: J.B.trampas, azar, presupuesto: J.A.presupuesto });
      const intentoB = elegirIntento(config, partida.jugadores.A.historial, { estrategia: J.B.estrategia, rivalConTrampas: J.A.trampas, azar, presupuesto: J.B.presupuesto });
      const orden = { intentoA, intentoB };
      if (J.A.trampas) orden.respuestaA = responderConTrampas(config, partida.jugadores.A.historial, intentoB, { azar, estrategia: J.A.estrategiaTrampas });
      if (J.B.trampas) orden.respuestaB = responderConTrampas(config, partida.jugadores.B.historial, intentoA, { azar, estrategia: J.B.estrategiaTrampas });
      jugarRonda(partida, orden);
    }
    rondas[partida.ronda] = (rondas[partida.ronda] || 0) + 1;
    if (partida.estado === 'gana-A') total.ganaA++;
    else if (partida.estado === 'gana-B') total.ganaB++;
    else total.empates++;
    if (partida.estado !== 'gana-B') { suma.A += partida.ronda; aciertos.A++; }
    if (partida.estado !== 'gana-A') { suma.B += partida.ronda; aciertos.B++; }
    if (alAvanzar) alAvanzar(p + 1, partidas);
  }
  return {
    rondas,
    ...total,
    mediaRondasA: aciertos.A ? suma.A / aciertos.A : null,
    mediaRondasB: aciertos.B ? suma.B / aciertos.B : null,
  };
}
