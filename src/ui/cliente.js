let trabajador = null;
let contador = 0;
const pendientes = new Map();

function arrancar() {
  if (trabajador) return trabajador;
  trabajador = new Worker(new URL('../trabajador.js', import.meta.url), { type: 'module' });
  trabajador.onmessage = (e) => {
    const { id, resultado, error } = e.data;
    const p = pendientes.get(id);
    if (!p) return;
    if (e.data.progreso) { p.progreso(e.data.progreso); return; }
    pendientes.delete(id);
    if (error !== undefined) p.rechazar(new Error(error));
    else p.resolver(resultado);
  };
  trabajador.onerror = (e) => {
    for (const p of pendientes.values()) p.rechazar(new Error(e.message || `Fallo al cargar el Worker (${e.filename || 'sin dato'}:${e.lineno || 0})`));
    pendientes.clear();
  };
  return trabajador;
}

export function pedir(orden, datos, { alProgreso, limite = 30000 } = {}) {
  const w = arrancar();
  const id = ++contador;
  return new Promise((resolver, rechazar) => {
    let aviso;
    const armar = () => { clearTimeout(aviso); aviso = setTimeout(() => { pendientes.delete(id); rechazar(new Error(`El Worker no responde a «${orden}».`)); }, limite); };
    armar();
    pendientes.set(id, { resolver: (v) => { clearTimeout(aviso); resolver(v); }, rechazar: (e) => { clearTimeout(aviso); rechazar(e); }, progreso: (p) => { armar(); if (alProgreso) alProgreso(p); } });
    w.postMessage({ id, orden, datos });
  });
}

export function simular(datos, alProgreso) {
  return pedir('simular', datos, { alProgreso, limite: 60000 });
}

export const calculadora = {
  elegirIntento: (config, historial, estrategia, rivalConTrampas = false) => pedir('elegirIntento', { config, historial, estrategia, rivalConTrampas }),
  elegirCodigo: (config) => pedir('elegirCodigo', { config }),
  responderConTrampas: (config, historial, intento) => pedir('responderConTrampas', { config, historial, intento }),
  contarPosibles: (config, historial) => pedir('contarPosibles', { config, historial }),
};
