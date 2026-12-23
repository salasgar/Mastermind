import { CATALOGO } from '../motor/index.js';

export function pintarRestricciones(cont, lista) {
  cont.textContent = '';
  for (const [tipo, def] of Object.entries(CATALOGO)) {
    const activa = lista.find((r) => r.tipo === tipo);
    const fila = document.createElement('div');
    fila.className = 'restriccion';
    const et = document.createElement('label');
    et.className = 'casilla';
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = !!activa;
    cb.dataset.tipo = tipo;
    et.append(cb, ` ${def.nombre}`);
    fila.append(et);
    for (const p of def.parametros) {
      const campo = document.createElement('input');
      campo.type = 'number';
      campo.min = '0';
      campo.className = 'parametro';
      campo.dataset.tipo = tipo;
      campo.dataset.param = p;
      campo.setAttribute('aria-label', `${def.nombre}: ${p}`);
      campo.value = activa ? activa[p] : (p === 'k' ? 7 : 2);
      fila.append(' ', p, ' = ', campo);
    }
    const d = document.createElement('p');
    d.className = 'nota';
    d.textContent = def.descripcion;
    fila.append(d);
    cont.append(fila);
  }
}

export function leerRestricciones(cont) {
  const restricciones = [];
  for (const cb of cont.querySelectorAll('input[type=checkbox]')) {
    if (!cb.checked) continue;
    const r = { tipo: cb.dataset.tipo };
    for (const c of cont.querySelectorAll(`input.parametro[data-tipo="${r.tipo}"]`)) {
      r[c.dataset.param] = Number(c.value);
    }
    restricciones.push(r);
  }
  return restricciones;
}
