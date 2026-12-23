import { crearConfig, crearPartida, jugarRonda, cumple, codigoATexto, textoACodigo, codigosValidos } from '../motor/index.js';

export const CONFIG_INICIAL = Object.freeze({
  n: 4,
  m: 10,
  restricciones: [],
  trampasHumano: false,
  trampasOrdenador: false,
  estrategia: 'recomendada',
  respuestasManuales: false,
  asistente: true,
  verRivales: false,
});

export function configDelMotor(c) {
  return crearConfig({ n: c.n, m: c.m, restricciones: c.restricciones });
}

export function motivoInvalido(texto, config) {
  const t = (texto || '').trim();
  if (t.length !== config.n) return `El código debe tener exactamente ${config.n} cifras.`;
  let codigo;
  try {
    codigo = textoACodigo(t, config);
  } catch (e) {
    return e.message;
  }
  if (!cumple(codigo, config)) return 'Ese código no cumple las reglas de la partida.';
  return null;
}

// Humano = A, ordenador = B. `calc` es la calculadora (Worker en la página, funciones directas en pruebas).
export class Sesion {
  constructor(cfg, calc, codigoHumano) {
    this.cfg = cfg;
    this.calc = calc;
    this.config = configDelMotor(cfg);
    this.codigoHumano = codigoHumano || null;
    this.rondas = [];
    this.intentoOrdenador = null;
    this.partida = null;
  }

  static comprobarCodigoHumano(cfg, texto) {
    return motivoInvalido(texto, configDelMotor(cfg));
  }

  async iniciar() {
    const { config, cfg, calc } = this;
    const A = cfg.trampasHumano ? { trampas: true } : { codigo: textoACodigo(this.codigoHumano, config) };
    const B = cfg.trampasOrdenador ? { trampas: true } : { codigo: await calc.elegirCodigo(config) };
    this.partida = crearPartida(config, { A, B });
    await this.prepararRonda();
  }

  get respuestasAMano() {
    return this.cfg.trampasHumano || this.cfg.respuestasManuales;
  }

  async prepararRonda() {
    const historialRival = this.partida.jugadores.A.historial;
    this.intentoOrdenador = await this.calc.elegirIntento(this.config, historialRival, this.cfg.estrategia, this.cfg.trampasHumano);
  }

  get estado() {
    return this.partida.estado;
  }

  // respuestaHumano: {muertos, heridos} a mano (si procede). Lanza Error con el motivo si algo no vale.
  async jugar(textoIntento, respuestaHumano) {
    const motivo = motivoInvalido(textoIntento, this.config);
    if (motivo) throw new Error(motivo);
    const intentoA = textoACodigo(textoIntento.trim(), this.config);
    const intentoB = this.intentoOrdenador;
    let respuestaB;
    if (this.cfg.trampasOrdenador) {
      respuestaB = await this.calc.responderConTrampas(this.config, this.partida.jugadores.B.historial, intentoA);
    }
    const r = jugarRonda(this.partida, {
      intentoA,
      intentoB,
      respuestaA: this.respuestasAMano ? respuestaHumano : undefined,
      respuestaB,
    });
    const fila = {
      ronda: r.ronda,
      intentoHumano: codigoATexto(intentoA),
      respuestaOrdenador: r.respuestaB,
      intentoOrdenador: codigoATexto(intentoB),
      respuestaHumano: r.respuestaA,
    };
    this.rondas.push(fila);
    if (this.partida.estado === 'en-juego') await this.prepararRonda();
    return fila;
  }

  // Lo que sabe el humano del código del ordenador: las respuestas del ordenador a sus intentos.
  historialPropio() {
    return this.rondas.map((f) => ({
      intento: textoACodigo(f.intentoHumano, this.config),
      muertos: f.respuestaOrdenador.muertos,
      heridos: f.respuestaOrdenador.heridos,
    }));
  }

  async asistente() {
    const paraTi = await this.calc.contarPosibles(this.config, this.historialPropio());
    const hist = this.partida.jugadores.A.historial;
    const delOrdenador = await this.calc.contarPosibles(this.config, hist);
    return { paraTi, delOrdenador };
  }

  // Códigos que revela el final: con código fijo, el código; con trampas, el fijado o los que seguían siendo posibles.
  revelar(quien) {
    const j = this.partida.jugadores[quien];
    if (j.codigo) return { fijo: codigoATexto(j.codigo), posibles: [] };
    const lista = j.posibles || [];
    return { fijo: null, total: lista.length, posibles: lista.slice(0, 20).map(codigoATexto) };
  }
}

export function contarValidos(cfg) {
  return codigosValidos(configDelMotor(cfg)).length;
}
