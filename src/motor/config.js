import { validarRestriccion } from './restricciones.js';

export function crearConfig({ n, m, restricciones = [] } = {}) {
  if (!Number.isInteger(n) || n < 1 || n > 8) throw new Error('El número de cifras n debe ser un entero entre 1 y 8.');
  if (!Number.isInteger(m) || m < 2 || m > 16) throw new Error('La base m debe ser un entero entre 2 y 16.');
  if (m ** n > 1_000_000) throw new Error('Demasiados códigos posibles: m elevado a n no puede superar 1.000.000.');
  if (!Array.isArray(restricciones)) throw new Error('Las restricciones deben ir en una lista.');
  const copia = restricciones.map((r) => {
    validarRestriccion(r);
    return Object.freeze({ ...r });
  });
  return Object.freeze({ n, m, restricciones: Object.freeze(copia) });
}
