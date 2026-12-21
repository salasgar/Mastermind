import test from 'node:test';
import assert from 'node:assert/strict';
import {
  crearConfig, respuesta, codigosValidos, filtrar, posibles, esCoherente, crearPartida, jugarRonda,
  textoACodigo, codigoATexto, indiceDe, codigoDe, cumple, CATALOGO,
} from '../src/motor/index.js';

const T = (t, c) => textoACodigo(t, c);

test('ejemplo del texto', () => {
  assert.deepEqual(respuesta([4, 5, 6, 7], [4, 5, 5, 6]), { muertos: 2, heridos: 1 });
  assert.deepEqual(respuesta([9, 2, 0, 9], [0, 0, 9, 3]), { muertos: 0, heridos: 2 });
});

test('recuentos de códigos válidos', () => {
  assert.equal(codigosValidos(crearConfig({ n: 4, m: 10 })).length, 10000);
  assert.equal(codigosValidos(crearConfig({ n: 4, m: 6 })).length, 1296);
  assert.equal(codigosValidos(crearConfig({ n: 4, m: 10, restricciones: [{ tipo: 'sin-repeticion' }] })).length, 5040);
  assert.equal(codigosValidos(crearConfig({ n: 4, m: 6, restricciones: [{ tipo: 'sin-consecutivas-iguales' }] })).length, 750);
});

test('cada tipo del catálogo en 3×4 contra un conteo independiente', () => {
  const todos = [];
  for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) for (let c = 0; c < 4; c++) todos.push([a, b, c]);
  const indep = {
    'sin-repeticion': (c) => new Set(c).size === 3,
    'sin-consecutivas-iguales': (c) => c[0] !== c[1] && c[1] !== c[2],
    'sin-dos-pares-seguidas': (c) => !(c[0] % 2 === 0 && c[1] % 2 === 0) && !(c[1] % 2 === 0 && c[2] % 2 === 0),
    'paridad-alterna': (c) => (c[0] + c[1]) % 2 === 1 && (c[1] + c[2]) % 2 === 1,
    'diferencia-minima': (c) => Math.max(...c) - Math.min(...c) > 1,
    'max-repeticiones': (c) => !(c[0] === c[1] && c[1] === c[2]),
  };
  const params = { 'diferencia-minima': { k: 1 }, 'max-repeticiones': { r: 2 } };
  for (const tipo of Object.keys(CATALOGO)) {
    const cfg = crearConfig({ n: 3, m: 4, restricciones: [{ tipo, ...params[tipo] }] });
    const esperado = todos.filter(indep[tipo]).length;
    assert.equal(codigosValidos(cfg).length, esperado, tipo);
  }
});

test('códigos: texto, índices, validación', () => {
  const cfg = crearConfig({ n: 4, m: 16 });
  assert.equal(codigoATexto(T('0a9F', cfg)), '0A9F');
  assert.deepEqual(codigoDe(indiceDe([3, 0, 15, 7], 16), 4, 16), [3, 0, 15, 7]);
  assert.throws(() => textoACodigo('12', cfg));
  assert.throws(() => textoACodigo('12G4', cfg));
  assert.throws(() => crearConfig({ n: 9, m: 2 }));
  assert.throws(() => crearConfig({ n: 8, m: 16 }));
  assert.throws(() => crearConfig({ n: 4, m: 10, restricciones: [{ tipo: 'inventada' }] }));
  assert.equal(cumple([1, 1, 1, 1], crearConfig({ n: 4, m: 10, restricciones: [{ tipo: 'sin-repeticion' }] })), false);
});

test('simetría y cota de respuesta', () => {
  for (let i = 0; i < 2000; i++) {
    const a = Array.from({ length: 5 }, () => Math.floor(Math.random() * 8));
    const b = Array.from({ length: 5 }, () => Math.floor(Math.random() * 8));
    const r = respuesta(a, b);
    assert.deepEqual(r, respuesta(b, a));
    assert.ok(r.muertos + r.heridos <= 5);
  }
});

test('trampas: incoherencia, fijación y empate', () => {
  const cfg = crearConfig({ n: 2, m: 3 });
  assert.equal(esCoherente(cfg, [{ intento: [0, 0], muertos: 2, heridos: 0 }, { intento: [1, 1], muertos: 2, heridos: 0 }]), false);
  assert.equal(posibles(cfg, [{ intento: [0, 1], muertos: 0, heridos: 2 }]).length, 1);

  const p = crearPartida(cfg, { A: { trampas: true }, B: { codigo: [2, 1] } });
  assert.throws(() => jugarRonda(p, { intentoA: [0, 0], intentoB: [0, 0] }), /trampas/);
  jugarRonda(p, { intentoA: [0, 0], intentoB: [0, 1], respuestaA: { muertos: 1, heridos: 0 } });
  assert.equal(p.jugadores.A.codigo, null);
  assert.throws(() => jugarRonda(p, { intentoA: [0, 0], intentoB: [0, 1], respuestaA: { muertos: 2, heridos: 0 } }), /incompatible/);
  assert.equal(p.ronda, 1);

  const q = crearPartida(cfg, { A: { codigo: [0, 1] }, B: { codigo: [2, 2] } });
  assert.throws(() => jugarRonda(q, { intentoA: [2, 2], intentoB: [0, 1], respuestaA: { muertos: 0, heridos: 0 } }), /errónea/);
  const r = jugarRonda(q, { intentoA: [2, 2], intentoB: [0, 1] });
  assert.equal(r.estado, 'empate');
  assert.throws(() => jugarRonda(q, { intentoA: [2, 2], intentoB: [0, 1] }), /terminado/);
});

test('trampas: un único código posible queda fijado', () => {
  const cfg = crearConfig({ n: 2, m: 3 });
  const oculto = [2, 0];
  const p = crearPartida(cfg, { A: { trampas: true }, B: { codigo: [1, 1] } });
  let fijadoEn = null;
  for (const intentoB of [[0, 1], [1, 2], [0, 0], [2, 1]]) {
    jugarRonda(p, { intentoA: [0, 2], intentoB, respuestaA: respuesta(intentoB, oculto) });
    if (p.jugadores.A.codigo && fijadoEn === null) fijadoEn = p.ronda;
    if (p.estado !== 'en-juego') break;
  }
  assert.notEqual(fijadoEn, null);
  assert.deepEqual(p.jugadores.A.codigo, oculto);
  assert.equal(posibles(cfg, p.jugadores.A.historial).length, 1);
  // ya fijado, una respuesta falsa se rechaza
  if (p.estado === 'en-juego') {
    assert.throws(() => jugarRonda(p, { intentoA: [0, 2], intentoB: [2, 0], respuestaA: { muertos: 0, heridos: 0 } }), /errónea/);
  }
});

test('rendimiento de filtrar', () => {
  const cfg = crearConfig({ n: 4, m: 10 });
  const todos = codigosValidos(cfg);
  const sec = [[1, 2, 3, 4], [5, 6, 7, 8], [0, 1, 5, 9]];
  const historial = sec.map((i) => ({ intento: i, ...respuesta(i, [4, 2, 9, 1]) }));
  const t0 = performance.now();
  const r = filtrar(todos, historial);
  assert.ok(performance.now() - t0 < 200);
  assert.ok(r.some((c) => c.join('') === '4291'));
});
