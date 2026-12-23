import { ESTRATEGIAS } from '../estrategias/index.js';
import { simular } from './cliente.js';
import { pintarRestricciones, leerRestricciones } from './restricciones.js';

const $ = (id) => document.getElementById(id);
const GITHUB = 'https://github.com/salasgar/Mastermind/blob/main/docs/investigacion/';
const DOCUMENTOS = [
  { id: 'sin-trampas', titulo: 'Sin trampas (preguntas 1 y 2)' },
  { id: 'con-trampas', titulo: 'Con trampas (pregunta 3)' },
];
const NOMBRES_RECOMENDACION = {
  elegirCodigo: 'Cómo elegir el código',
  adivinar: 'Cómo adivinar',
  responderConTrampas: 'Cómo responder haciendo trampas',
  adivinarContraTrampas: 'Cómo adivinar contra un tramposo',
};

export async function cargarInvestigacion() {
  const salida = {};
  for (const d of DOCUMENTOS) {
    const r = await fetch(new URL(`../../docs/investigacion/${d.id}.json`, import.meta.url));
    if (!r.ok) throw new Error(`No se pudo cargar ${d.id}.json (${r.status}).`);
    salida[d.id] = await r.json();
  }
  return salida;
}

function celda(v) {
  if (v === null || v === undefined) return '';
  return typeof v === 'number' ? v.toLocaleString('es-ES', { maximumFractionDigits: 4 }) : String(v);
}

function tabla(t) {
  const det = document.createElement('details');
  const sum = document.createElement('summary');
  sum.textContent = t.titulo;
  const envoltorio = document.createElement('div');
  envoltorio.className = 'tabla-ancha';
  const tb = document.createElement('table');
  const cab = tb.createTHead().insertRow();
  for (const c of t.columnas) cab.append(Object.assign(document.createElement('th'), { textContent: c }));
  const cuerpo = tb.createTBody();
  for (const f of t.filas) {
    const tr = cuerpo.insertRow();
    for (const v of f) tr.insertCell().textContent = celda(v);
  }
  envoltorio.append(tb);
  det.append(sum, envoltorio);
  return det;
}

function pintarInvestigacion(datos) {
  const cont = $('lab-investigacion');
  cont.textContent = '';
  for (const d of DOCUMENTOS) {
    const j = datos[d.id];
    const sec = document.createElement('section');
    const h = document.createElement('h3');
    h.textContent = d.titulo;
    sec.append(h);
    const dl = document.createElement('dl');
    for (const [k, texto] of Object.entries(j.recomendaciones || {})) {
      dl.append(Object.assign(document.createElement('dt'), { textContent: NOMBRES_RECOMENDACION[k] || k }));
      dl.append(Object.assign(document.createElement('dd'), { textContent: texto }));
    }
    sec.append(dl);
    for (const t of j.tablas) sec.append(tabla(t));
    const enlace = document.createElement('a');
    enlace.href = `${GITHUB}${d.id}.md`;
    enlace.textContent = `Documento completo: ${d.id}.md`;
    enlace.target = '_blank';
    enlace.rel = 'noopener';
    const p = document.createElement('p');
    p.append(enlace);
    sec.append(p);
    cont.append(sec);
  }
}

function histograma(rondas, total) {
  const cont = $('lab-histograma');
  cont.textContent = '';
  const claves = Object.keys(rondas).map(Number).sort((a, b) => a - b);
  const max = Math.max(...Object.values(rondas));
  for (const k of claves) {
    const fila = document.createElement('div');
    fila.className = 'barra-h';
    const et = Object.assign(document.createElement('span'), { textContent: `${k} ${k === 1 ? 'ronda' : 'rondas'}` });
    const barra = document.createElement('span');
    barra.className = 'relleno';
    barra.style.width = `${(100 * rondas[k]) / max}%`;
    const n = Object.assign(document.createElement('span'), { textContent: `${rondas[k]} (${((100 * rondas[k]) / total).toFixed(1)} %)` });
    fila.append(et, barra, n);
    cont.append(fila);
  }
}

export function mostrarResultado(r, total) {
  const f = (x) => (x === null ? '—' : x.toFixed(2));
  $('lab-resultado').textContent = `Gana A: ${r.ganaA} · Gana B: ${r.ganaB} · Empates: ${r.empates}. ` +
    `Rondas medias hasta acertar: A ${f(r.mediaRondasA)}, B ${f(r.mediaRondasB)}.`;
  histograma(r.rondas, total);
}

function leerSimulacion() {
  const lado = (p) => ({ estrategia: $(`lab-estrategia-${p}`).value, trampas: $(`lab-trampas-${p}`).checked });
  return {
    config: { n: Number($('lab-n').value), m: Number($('lab-m').value), restricciones: leerRestricciones($('lab-restricciones')) },
    A: lado('A'),
    B: lado('B'),
    partidas: Number($('lab-partidas').value),
    semilla: Number($('lab-semilla').value),
  };
}

async function lanzar(ev) {
  ev.preventDefault();
  const err = $('lab-error');
  err.textContent = '';
  const boton = $('lab-simular');
  const progreso = $('lab-progreso');
  boton.disabled = true;
  progreso.hidden = false;
  progreso.value = 0;
  try {
    const datos = leerSimulacion();
    const r = await simular(datos, ({ hechas, total }) => { progreso.max = total; progreso.value = hechas; });
    mostrarResultado(r, datos.partidas);
  } catch (e) {
    err.textContent = e.message;
  } finally {
    boton.disabled = false;
    progreso.hidden = true;
  }
}

export function iniciarLaboratorio() {
  for (const lado of ['A', 'B']) {
    const sel = $(`lab-estrategia-${lado}`);
    for (const k of Object.keys(ESTRATEGIAS.adivinar)) sel.append(new Option(k, k));
    sel.value = 'recomendada';
  }
  pintarRestricciones($('lab-restricciones'), []);
  $('lab-form').addEventListener('submit', lanzar);
  cargarInvestigacion()
    .then(pintarInvestigacion)
    .catch((e) => { $('lab-investigacion').textContent = `No se pudo cargar la investigación: ${e.message}`; });
}
