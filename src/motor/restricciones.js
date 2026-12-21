const esPar = (d) => d % 2 === 0;

function exigirEnteroPositivo(params, nombre) {
  if (!Number.isInteger(params[nombre]) || params[nombre] < 0) {
    throw new Error(`El parámetro «${nombre}» debe ser un entero no negativo.`);
  }
}

export const CATALOGO = {
  'sin-repeticion': {
    nombre: 'Sin cifras repetidas',
    descripcion: 'Ninguna cifra aparece más de una vez en el código.',
    parametros: [],
    cumple(c, p, m) {
      const vistas = new Uint8Array(m);
      for (const d of c) {
        if (vistas[d]) return false;
        vistas[d] = 1;
      }
      return true;
    },
  },
  'sin-consecutivas-iguales': {
    nombre: 'Sin cifras consecutivas iguales',
    descripcion: 'Dos cifras contiguas nunca son iguales.',
    parametros: [],
    cumple(c) {
      for (let i = 1; i < c.length; i++) if (c[i] === c[i - 1]) return false;
      return true;
    },
  },
  'sin-dos-pares-seguidas': {
    nombre: 'Un par solo junto a impares',
    descripcion:
      'Junto a una cifra par solo puede haber cifras impares (dos pares seguidas están prohibidas), pero se permiten dos impares seguidas.',
    parametros: [],
    cumple(c) {
      for (let i = 1; i < c.length; i++) if (esPar(c[i]) && esPar(c[i - 1])) return false;
      return true;
    },
  },
  'paridad-alterna': {
    nombre: 'Pares e impares alternados',
    descripcion:
      'Las cifras alternan par e impar: ni dos pares ni dos impares seguidas (lectura estricta de «junto a un par va un impar»).',
    parametros: [],
    cumple(c) {
      for (let i = 1; i < c.length; i++) if (esPar(c[i]) === esPar(c[i - 1])) return false;
      return true;
    },
  },
  'diferencia-minima': {
    nombre: 'Dos cifras muy distintas',
    descripcion: 'Hay al menos dos cifras (en posiciones distintas) cuya diferencia es mayor que k.',
    parametros: ['k'],
    validar(p) {
      exigirEnteroPositivo(p, 'k');
    },
    cumple(c, p) {
      let min = Infinity;
      let max = -Infinity;
      for (const d of c) {
        if (d < min) min = d;
        if (d > max) max = d;
      }
      return c.length >= 2 && max - min > p.k;
    },
  },
  'max-repeticiones': {
    nombre: 'Repeticiones limitadas',
    descripcion: 'Ninguna cifra aparece más de r veces en el código.',
    parametros: ['r'],
    validar(p) {
      exigirEnteroPositivo(p, 'r');
      if (p.r < 1) throw new Error('El parámetro «r» debe ser al menos 1.');
    },
    cumple(c, p, m) {
      const cuenta = new Uint8Array(m);
      for (const d of c) if (++cuenta[d] > p.r) return false;
      return true;
    },
  },
};

export function validarRestriccion(r) {
  const def = r && CATALOGO[r.tipo];
  if (!def) throw new Error(`Tipo de restricción desconocido: «${r && r.tipo}».`);
  if (def.validar) def.validar(r);
}

export function cumpleRestriccion(codigo, r, m) {
  return CATALOGO[r.tipo].cumple(codigo, r, m);
}
