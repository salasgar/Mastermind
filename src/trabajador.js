import { crearConfig, posibles } from './motor/index.js';
import { crearAzar, elegirIntento, elegirCodigo, responderConTrampas, simular } from './estrategias/index.js';

const ordenes = {
  elegirIntento: (d) => elegirIntento(crearConfig(d.config), d.historial || [], { estrategia: d.estrategia, azar: crearAzar(d.semilla ?? Date.now()), presupuesto: d.presupuesto }),
  elegirCodigo: (d) => elegirCodigo(crearConfig(d.config), crearAzar(d.semilla ?? Date.now())),
  responderConTrampas: (d) => responderConTrampas(crearConfig(d.config), d.historial || [], d.intento, { estrategia: d.estrategia, azar: crearAzar(d.semilla ?? Date.now()) }),
  contarPosibles: (d) => posibles(crearConfig(d.config), d.historial || []).length,
};

self.onmessage = (e) => {
  const { id, orden, datos = {} } = e.data || {};
  try {
    let resultado;
    if (orden === 'simular') {
      resultado = simular({
        config: crearConfig(datos.config),
        A: datos.A,
        B: datos.B,
        partidas: datos.partidas,
        semilla: datos.semilla,
        alAvanzar: (hechas, total) => self.postMessage({ id, progreso: { hechas, total } }),
      });
    } else if (ordenes[orden]) {
      resultado = ordenes[orden](datos);
    } else {
      throw new Error(`Orden desconocida: ${orden}`);
    }
    self.postMessage({ id, resultado });
  } catch (err) {
    self.postMessage({ id, error: err.message });
  }
};
