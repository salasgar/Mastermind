import { Sesion, CONFIG_INICIAL } from './juego.js';
import { calculadora } from './cliente.js';
import { respuesta, textoACodigo, codigoATexto, posibles } from '../motor/index.js';

async function partida(nombre, extra, aviso) {
  const cfg = { ...CONFIG_INICIAL, n: 3, m: 4, estrategia: 'aleatoria', ...extra };
  const s = new Sesion(cfg, calculadora, extra.trampasHumano ? null : '012');
  aviso(`${nombre}: iniciando`);
  await s.iniciar();
  const config = s.config;
  const rival = s.partida.jugadores.B;
  let guardia = 0;
  while (s.estado === 'en-juego') {
    if (++guardia > 60) throw new Error(`${nombre}: la partida no termina`);
    // El humano de la prueba adivina con una estrategia sencilla: un candidato al azar compatible.
    const hist = s.historialPropio();
    const cand = posibles(config, hist);
    const intento = codigoATexto(cand[Math.floor(Math.random() * cand.length)]);
    let resp;
    if (s.respuestasAMano) {
      if (s.cfg.trampasHumano) {
        const r = await calculadora.responderConTrampas(config, s.partida.jugadores.A.historial, s.intentoOrdenador);
        resp = r;
      } else {
        resp = respuesta(s.intentoOrdenador, textoACodigo('012', config));
      }
    }
    aviso(`${nombre}: ronda ${s.rondas.length + 1}`);
    await s.jugar(intento, resp);
  }
  if (!['gana-A', 'gana-B', 'empate'].includes(s.estado)) throw new Error(`${nombre}: estado final raro ${s.estado}`);
  if (rival.trampas && s.estado !== 'en-juego' && s.estado.includes('B') === false && s.estado !== 'empate') {
    // El ordenador con trampas puede perder, pero entonces tiene que haber acabado obligado a un código.
    if (!rival.codigo) throw new Error(`${nombre}: el ordenador perdió sin código fijado`);
  }
  return `${nombre}: ${s.estado} en ${s.rondas.length} rondas`;
}

export async function autoprueba(aviso = () => {}) {
  const lineas = [];
  lineas.push(await partida('sin trampas', {}, aviso));
  lineas.push(await partida('ordenador con trampas', { trampasOrdenador: true }, aviso));
  lineas.push(await partida('respuestas a mano', { respuestasManuales: true }, aviso));
  return lineas;
}
