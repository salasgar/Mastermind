// Pruebas de la investigación con trampas (no entran en npm test): node --test investigacion/con-trampas/
import test from 'node:test';
import assert from 'node:assert/strict';
import { crearUniverso, partir } from './universo.js';
import { crearSolver } from './minimax.js';
import { maxCandidatos, adivinadorKnuth, rondas, todas, mejorRespuestaContra } from './politicas.js';
import { crearCarrera } from './carrera.js';
import { responderConTrampas, crearAzar } from '../../src/estrategias/index.js';

const V = (n, m, restricciones = []) => { const u = crearUniverso({ n, m, restricciones }); return crearSolver(u).valor(u.todos); };

test('una sola cifra: hay que probar las m (el tramposo dice siempre «no»)', () => {
  for (const m of [2, 3, 5, 7]) assert.equal(V(1, m), m);
});

test('2×2 a mano: 00,01,10,11 necesita 3 rondas', () => {
  // Para acabar en 2, el primer intento tendría que separar los otros 3 códigos; ninguno lo hace: 00 deja 01 y 10
  // juntos (1 muerto) y 01 deja 00 y 11 juntos (1 muerto); 11 y 10 son simétricos.
  assert.equal(V(2, 2), 3);
});

test('coincide con la tabla de Jäger y Peczarski (2009) en casos rápidos', () => {
  const tabla = { '2,3': 3, '2,4': 4, '2,6': 5, '2,10': 7, '3,3': 4, '3,5': 5, '3,7': 6, '4,4': 4, '4,5': 5, '4,6': 5, '5,2': 4 };
  for (const [k, v] of Object.entries(tabla)) {
    const [n, m] = k.split(',').map(Number);
    assert.equal(V(n, m), v, `f(${n},${m})`);
  }
});

test('el tramposo óptimo obliga a cualquier adivinador a V rondas (comprobado contra Knuth en 4×4)', () => {
  const u = crearUniverso({ n: 4, m: 4 });
  const s = crearSolver(u);
  assert.equal(rondas(u, adivinadorKnuth(u), todas(u)).max, s.valor(u.todos));
});

test('max-candidatos de aquí elige el mismo tamaño de clase que src/estrategias/trampas.js', () => {
  const u = crearUniverso({ n: 3, m: 5 });
  const mc = maxCandidatos(u);
  for (const g of [0, 7, 31, 62]) {
    const elegidas = mc(u.todos, g);
    const r = responderConTrampas(u.config, [], u.intentos[g], { azar: crearAzar(3) });
    const clase = partir(u, u.todos, g).find((c) => c.clave === r.muertos * 4 + r.heridos);
    assert.equal(clase.conjunto.length, elegidas[0].conjunto.length);
  }
});

test('3×5: max-candidatos regala una ronda al mejor adivinador', () => {
  const u = crearUniverso({ n: 3, m: 5 });
  assert.equal(mejorRespuestaContra(u, maxCandidatos(u), 'garantia', { eligeLaMayor: true }), 4);
  assert.equal(crearSolver(u).valor(u.todos), 5);
});

test('carrera 2×4: P(gana) del tramposo con la estrategia óptima = 13/16', () => {
  const u = crearUniverso({ n: 2, m: 4 });
  const r = crearCarrera(u, crearSolver(u).valor(u.todos)).valor();
  assert.ok(Math.abs(r.gana - 13 / 16) < 1e-12);
  assert.ok(Math.abs(r.gana + r.empata + r.pierde - 1) < 1e-12);
});
