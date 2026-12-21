export function crearAzar(semilla = 1) {
  let a = semilla >>> 0;
  return function azar() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function enteroAlAzar(azar, k) {
  return Math.floor(azar() * k);
}

export function elegirAlAzar(azar, lista) {
  return lista[enteroAlAzar(azar, lista.length)];
}
