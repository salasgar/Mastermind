import { respuesta } from './respuesta.js';
import { codigosValidos } from './codigos.js';

export function filtrar(candidatos, historial) {
  return candidatos.filter((c) => {
    for (const h of historial) {
      const r = respuesta(h.intento, c);
      if (r.muertos !== h.muertos || r.heridos !== h.heridos) return false;
    }
    return true;
  });
}

export function posibles(config, historial) {
  return filtrar(codigosValidos(config), historial);
}

export function esCoherente(config, historial) {
  for (const c of codigosValidos(config)) {
    let ok = true;
    for (const h of historial) {
      const r = respuesta(h.intento, c);
      if (r.muertos !== h.muertos || r.heridos !== h.heridos) {
        ok = false;
        break;
      }
    }
    if (ok) return true;
  }
  return false;
}
