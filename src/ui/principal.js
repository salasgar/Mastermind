import { CATALOGO } from '../motor/index.js';
import { ESTRATEGIAS } from '../estrategias/index.js';
import { calculadora } from './cliente.js';
import { Sesion, CONFIG_INICIAL, contarValidos, motivoInvalido, configDelMotor } from './juego.js';

const $ = (id) => document.getElementById(id);
const CLAVE = 'mastermind.config';

function leerGuardada() {
  try {
    const g = JSON.parse(localStorage.getItem(CLAVE));
    if (g && typeof g === 'object') return { ...CONFIG_INICIAL, ...g };
  } catch (e) { /* sin almacenamiento */ }
  return { ...CONFIG_INICIAL };
}
function guardar(cfg) {
  try { localStorage.setItem(CLAVE, JSON.stringify(cfg)); } catch (e) { /* sin almacenamiento */ }
}

let cfg = leerGuardada();
let sesion = null;

function pintarRestricciones() {
  const cont = $('cfg-restricciones');
  cont.textContent = '';
  for (const [tipo, def] of Object.entries(CATALOGO)) {
    const activa = cfg.restricciones.find((r) => r.tipo === tipo);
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

function leerFormulario() {
  const restricciones = [];
  for (const cb of $('cfg-restricciones').querySelectorAll('input[type=checkbox]')) {
    if (!cb.checked) continue;
    const r = { tipo: cb.dataset.tipo };
    for (const c of $('cfg-restricciones').querySelectorAll(`input.parametro[data-tipo="${r.tipo}"]`)) {
      r[c.dataset.param] = Number(c.value);
    }
    restricciones.push(r);
  }
  return {
    n: Number($('cfg-n').value),
    m: Number($('cfg-m').value),
    restricciones,
    trampasHumano: $('cfg-trampas-humano').checked,
    trampasOrdenador: $('cfg-trampas-ordenador').checked,
    estrategia: $('cfg-estrategia').value,
    respuestasManuales: $('cfg-manual').checked,
    asistente: $('cfg-asistente').checked,
  };
}

function volcarFormulario() {
  $('cfg-n').value = cfg.n;
  $('cfg-m').value = cfg.m;
  $('cfg-trampas-humano').checked = cfg.trampasHumano;
  $('cfg-trampas-ordenador').checked = cfg.trampasOrdenador;
  $('cfg-estrategia').value = cfg.estrategia;
  $('cfg-manual').checked = cfg.respuestasManuales;
  $('cfg-asistente').checked = cfg.asistente;
}

function refrescarConfig() {
  const f = leerFormulario();
  const err = $('error-config');
  err.textContent = '';
  $('desc-estrategia').textContent = ESTRATEGIAS.adivinar[f.estrategia] || '';
  $('fila-manual').hidden = f.trampasHumano;
  $('fila-codigo').hidden = f.trampasHumano;
  $('cuenta-validos').textContent = '';
  try {
    const total = contarValidos(f);
    $('cuenta-validos').textContent = `Con estas reglas hay ${total.toLocaleString('es-ES')} códigos válidos.`;
    return f;
  } catch (e) {
    err.textContent = e.message;
    return null;
  }
}

function opciones(sel, hasta) {
  sel.textContent = '';
  for (let i = 0; i <= hasta; i++) sel.append(new Option(String(i), String(i)));
}

function fila(texto, resp, n) {
  const li = document.createElement('li');
  const c = document.createElement('span');
  c.className = 'codigo';
  c.textContent = texto;
  const r = document.createElement('span');
  r.className = 'resp';
  r.textContent = resp.muertos === n ? '¡Acertado!' : `${resp.muertos} muertos · ${resp.heridos} heridos`;
  li.append(c, r);
  return li;
}

async function empezar() {
  const f = refrescarConfig();
  if (!f) return;
  $('error-config').textContent = '';
  const codigo = $('cfg-codigo').value.trim().toUpperCase();
  if (!f.trampasHumano) {
    const m = motivoInvalido(codigo, configDelMotor(f));
    if (m) { $('error-config').textContent = `Tu código: ${m}`; return; }
  }
  cfg = { ...cfg, ...f };
  guardar(cfg);
  $('empezar').disabled = true;
  try {
    sesion = new Sesion(cfg, calculadora, codigo);
    $('pensando').hidden = false;
    $('panel-config').hidden = true;
    $('panel-partida').hidden = false;
    await sesion.iniciar();
    pintarPartida();
  } catch (e) {
    $('panel-config').hidden = false;
    $('panel-partida').hidden = true;
    $('error-config').textContent = e.message;
  } finally {
    $('empezar').disabled = false;
  }
}

function pintarPartida() {
  const n = sesion.config.n;
  $('titulo-partida').textContent = `Partida · ${n} cifras en base ${sesion.config.m}` +
    (cfg.trampasHumano ? ' · tú con trampas' : '') + (cfg.trampasOrdenador ? ' · ordenador con trampas' : '');
  $('lista-humano').textContent = '';
  $('lista-ordenador').textContent = '';
  for (const f of sesion.rondas) {
    $('lista-humano').append(fila(f.intentoHumano, f.respuestaOrdenador, n));
    $('lista-ordenador').append(fila(f.intentoOrdenador, f.respuestaHumano, n));
  }
  const fin = sesion.estado !== 'en-juego';
  $('form-ronda').hidden = fin;
  $('resultado').hidden = !fin;
  $('pensando').hidden = true;
  $('intento-ordenador').textContent = sesion.intentoOrdenador ? sesion.intentoOrdenador.map((d) => '0123456789ABCDEF'[d]).join('') : '…';
  $('respuestas-mano').hidden = !sesion.respuestasAMano;
  if (sesion.respuestasAMano) { opciones($('sel-muertos'), n); opciones($('sel-heridos'), n); }
  $('error-ronda').textContent = '';
  $('intento').value = '';
  if (fin) pintarFinal(); else $('intento').focus();
  pintarAsistente();
}

function textoRevelado(quien) {
  const r = sesion.revelar(quien);
  if (r.fijo) return r.fijo;
  return `no llegó a fijarlo; seguían siendo posibles ${r.total} códigos` + (r.posibles.length ? ` (por ejemplo ${r.posibles.slice(0, 5).join(', ')})` : '');
}

function pintarFinal() {
  const e = sesion.estado;
  const titulo = e === 'empate' ? 'Empate' : e === 'gana-A' ? '¡Has ganado!' : 'Ha ganado el ordenador';
  const div = $('resultado');
  div.textContent = '';
  const h = document.createElement('strong');
  h.textContent = `${titulo} en ${sesion.rondas.length} ${sesion.rondas.length === 1 ? 'ronda' : 'rondas'}.`;
  const p1 = document.createElement('p');
  p1.textContent = `Tu código: ${textoRevelado('A')}.`;
  const p2 = document.createElement('p');
  p2.textContent = `Código del ordenador: ${textoRevelado('B')}.`;
  div.append(h, p1, p2);
}

async function pintarAsistente() {
  const el = $('asistente');
  if (!cfg.asistente || !sesion || !sesion.partida) { el.hidden = true; return; }
  el.hidden = false;
  try {
    const a = await sesion.asistente();
    el.textContent = `Asistente: al código del ordenador le quedan ${a.paraTi.toLocaleString('es-ES')} posibilidades; ` +
      `al tuyo, ${a.delOrdenador.toLocaleString('es-ES')} (según lo que has respondido).`;
  } catch (e) { el.textContent = ''; }
}

async function jugarRonda(ev) {
  ev.preventDefault();
  const err = $('error-ronda');
  err.textContent = '';
  $('jugar').disabled = true;
  try {
    const resp = sesion.respuestasAMano
      ? { muertos: Number($('sel-muertos').value), heridos: Number($('sel-heridos').value) } : undefined;
    $('pensando').hidden = false;
    await sesion.jugar($('intento').value.trim().toUpperCase(), resp);
    pintarPartida();
  } catch (e) {
    err.textContent = e.message;
    $('pensando').hidden = true;
  } finally {
    $('jugar').disabled = false;
  }
}

function cambiarPestana(lab) {
  $('vista-juego').hidden = lab;
  $('vista-lab').hidden = !lab;
  $('pestana-juego').classList.toggle('activa', !lab);
  $('pestana-lab').classList.toggle('activa', lab);
}

function iniciar() {
  for (const [k, d] of Object.entries(ESTRATEGIAS.adivinar)) $('cfg-estrategia').append(new Option(k, k));
  pintarRestricciones();
  volcarFormulario();
  refrescarConfig();
  $('panel-config').addEventListener('input', refrescarConfig);
  $('panel-config').addEventListener('change', refrescarConfig);
  $('empezar').addEventListener('click', empezar);
  $('form-ronda').addEventListener('submit', jugarRonda);
  $('otra').addEventListener('click', () => { $('panel-partida').hidden = true; $('panel-config').hidden = false; });
  $('pestana-juego').addEventListener('click', () => cambiarPestana(false));
  $('pestana-lab').addEventListener('click', () => cambiarPestana(true));

  if (new URLSearchParams(location.search).get('autoprueba') === '1') {
    const pre = $('autoprueba');
    pre.hidden = false;
    pre.textContent = 'Ejecutando…';
    import('./autoprueba.js')
      .then((m) => m.autoprueba((t) => { pre.textContent = t; }))
      .then((lineas) => { pre.textContent = `${lineas.join('\n')}\nTODO OK`; })
      .catch((e) => { pre.textContent = `FALLO: ${e.message}`; });
  }
}

iniciar();
