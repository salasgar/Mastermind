import { Sesion, CONFIG_INICIAL } from './juego.js';
import { calculadora } from './cliente.js';
import { cargarInvestigacion, mostrarResultado } from './laboratorio.js';
import { simular } from './cliente.js';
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

async function laboratorio(aviso) {
  aviso('laboratorio: cargando tablas');
  const datos = await cargarInvestigacion();
  for (const id of ['sin-trampas', 'con-trampas']) {
    if (!datos[id].tablas.length || !Object.keys(datos[id].recomendaciones).length) throw new Error(`laboratorio: ${id} vacío`);
  }
  if (!document.querySelector('#lab-investigacion details')) throw new Error('laboratorio: no se han pintado las tablas');
  aviso('laboratorio: simulando 20 partidas');
  const r = await simular({ config: { n: 3, m: 4, restricciones: [] }, A: { estrategia: 'recomendada' }, B: { estrategia: 'recomendada', trampas: true }, partidas: 20, semilla: 1 });
  if (r.ganaA + r.ganaB + r.empates !== 20) throw new Error('laboratorio: la simulación no suma 20 partidas');
  mostrarResultado(r, 20);
  if (!document.querySelector('#lab-histograma .relleno')) throw new Error('laboratorio: no se pinta el histograma');
  return `laboratorio: ${datos['sin-trampas'].tablas.length}+${datos['con-trampas'].tablas.length} tablas y 20 partidas simuladas (A ${r.ganaA}, B ${r.ganaB}, empates ${r.empates})`;
}

export async function autoprueba(aviso = () => {}) {
  const lineas = [];
  lineas.push(await partida('sin trampas', {}, aviso));
  lineas.push(await partida('ordenador con trampas', { trampasOrdenador: true }, aviso));
  lineas.push(await partida('respuestas a mano', { respuestasManuales: true }, aviso));
  lineas.push(await laboratorio(aviso));
  return lineas;
}
