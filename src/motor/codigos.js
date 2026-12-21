import { cumpleRestriccion } from './restricciones.js';

const SIMBOLOS = '0123456789ABCDEF';

export function codigoATexto(c) {
  return c.map((d) => SIMBOLOS[d]).join('');
}

export function textoACodigo(t, config) {
  if (typeof t !== 'string' || t.length !== config.n) {
    throw new Error(`El código debe tener exactamente ${config.n} cifras.`);
  }
  const c = [];
  for (const ch of t.toUpperCase()) {
    const d = SIMBOLOS.indexOf(ch);
    if (d < 0 || d >= config.m) throw new Error(`La cifra «${ch}» no existe en base ${config.m}.`);
    c.push(d);
  }
  return c;
}

export function indiceDe(c, m) {
  let i = 0;
  for (const d of c) i = i * m + d;
  return i;
}

export function codigoDe(i, n, m) {
  const c = new Array(n);
  for (let k = n - 1; k >= 0; k--) {
    c[k] = i % m;
    i = (i - c[k]) / m;
  }
  return c;
}

export function cumple(codigo, config) {
  const { n, m, restricciones } = config;
  if (!Array.isArray(codigo) || codigo.length !== n) return false;
  for (const d of codigo) if (!Number.isInteger(d) || d < 0 || d >= m) return false;
  for (const r of restricciones) if (!cumpleRestriccion(codigo, r, m)) return false;
  return true;
}

const cache = new Map();

export function codigosValidos(config) {
  const clave = JSON.stringify([config.n, config.m, config.restricciones]);
  let lista = cache.get(clave);
  if (!lista) {
    lista = [];
    const total = config.m ** config.n;
    for (let i = 0; i < total; i++) {
      const c = codigoDe(i, config.n, config.m);
      if (cumple(c, config)) lista.push(c);
    }
    Object.freeze(lista);
    cache.set(clave, lista);
  }
  return lista;
}
