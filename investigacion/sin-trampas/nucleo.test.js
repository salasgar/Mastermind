// Pruebas de la tarea 05: casos que se pueden hacer a mano. Se lanzan con `node --test investigacion/sin-trampas/`.
import test from 'node:test';
import assert from 'node:assert/strict';
import { resolverJuego } from './lp.js';
import {
  crearUniverso,
  crearMediaOptima,
  crearPeorCasoOptimo,
  crearHeuristica,
  crearUtilidadOptima,
  evaluarArbol,
  orbitas,
  distribucionAleatoria,
  carrera,
} from './nucleo.js';
import { elegirIntento, crearAzar } from '../../src/estrategias/index.js';
import { indiceDe } from '../../src/motor/index.js';

test('juego matricial: piedra, papel o tijera vale 0 con (1/3, 1/3, 1/3)', () => {
  const r = resolverJuego([
    [0, 1, -1],
    [-1, 0, 1],
    [1, -1, 0],
  ]);
  assert.ok(Math.abs(r.valor) < 1e-9);
  for (const x of [...r.p, ...r.q]) assert.ok(Math.abs(x - 1 / 3) < 1e-9);
  assert.ok(Math.abs(r.holgura) < 1e-9);
});

test('juego matricial 2×2 sin punto de silla: [[1,3],[4,2]] vale 5/2 con p=(1/2,1/2), q=(1/4,3/4)', () => {
  // filas minimizan: p·(1,3)+(1−p)·(4,2) igual en las dos columnas → 1p+4−4p = 3p+2−2p → p = 1/2, valor 5/2.
  const r = resolverJuego([
    [1, 3],
    [4, 2],
  ]);
  assert.ok(Math.abs(r.valor - 2.5) < 1e-9);
  assert.ok(Math.abs(r.p[0] - 0.5) < 1e-9);
  assert.ok(Math.abs(r.q[0] - 0.25) < 1e-9);
});

test('n = 1: adivinar una cifra de m cuesta (m+1)/2 de media y m en el peor caso', () => {
  for (const m of [2, 3, 5]) {
    const U = crearUniverso({ n: 1, m });
    assert.equal(crearMediaOptima(U).resolver(U.todos), (m * (m + 1)) / 2);
    assert.equal(crearPeorCasoOptimo(U).resolver(U.todos), m);
  }
});

test('2×2 (00, 01, 10, 11): media óptima 2 (suma 8) y peor caso 3, hecho a mano', () => {
  // Intento 01: acierta 01 (T=1); 10 responde 0 muertos 2 heridos (T=2); 00 y 11 responden los dos 1 muerto 0 heridos
  // → hace falta otra ronda: T = 2 y 3. Suma 1+2+2+3 = 8. Con 00 de primero: 00 (1), 01 y 10 dan 1-0, 11 da 0-0 (2)
  // → 1 + 2 + (2+3) = 8. Peor caso 3 en ambos; no se puede en 2 (en la ronda 2 solo se resuelve un código por rama
  // y hay a lo sumo una rama con 2).
  const U = crearUniverso({ n: 2, m: 2 });
  assert.equal(crearMediaOptima(U).resolver(U.todos), 8);
  assert.equal(crearPeorCasoOptimo(U).resolver(U.todos), 3);
});

test('las heurísticas reimplementadas eligen lo mismo que la app (3×4 y 2×5 con restricción)', () => {
  for (const caso of [{ n: 3, m: 4 }, { n: 2, m: 5, restricciones: [{ tipo: 'sin-repeticion' }] }]) {
    const U = crearUniverso(caso);
    for (const tipo of ['minimax', 'entropia']) {
      const h = crearHeuristica(U, tipo);
      // recorrido completo comparando cada elección con elegirIntento de la app
      const pila = [[U.todos, []]];
      while (pila.length) {
        const [S, hist] = pila.pop();
        const g = h.elegir(S);
        const app = elegirIntento(U.config, hist, { estrategia: tipo, azar: crearAzar(1), presupuesto: 1e12 });
        assert.equal(indiceDe(app, U.m), indiceDe(U.codigos[g], U.m));
        const porClave = new Map();
        for (const c of S) {
          const k = U.tabla[g * U.N + c];
          if (k === U.gana) continue;
          if (!porClave.has(k)) porClave.set(k, []);
          porClave.get(k).push(c);
        }
        for (const [k, p] of porClave) {
          const muertos = Math.floor(k / (U.n + 1));
          pila.push([Int32Array.from(p), [...hist, { intento: U.codigos[g], muertos, heridos: k - muertos * (U.n + 1) }]]);
        }
      }
    }
  }
});

test('la media óptima no supera a ninguna heurística y el peor caso óptimo no supera su máximo', () => {
  const U = crearUniverso({ n: 3, m: 3 });
  const opt = crearMediaOptima(U).resolver(U.todos);
  for (const tipo of ['minimax', 'entropia']) {
    const T = evaluarArbol(U, crearHeuristica(U, tipo).elegir);
    const suma = T.reduce((a, b) => a + b, 0);
    assert.ok(opt <= suma);
    assert.ok(crearPeorCasoOptimo(U).resolver(U.todos) <= Math.max(...T));
  }
});

test('el árbol de la media óptima reproduce su valor al recorrerlo', () => {
  const U = crearUniverso({ n: 3, m: 3 });
  const R = crearMediaOptima(U);
  const T = evaluarArbol(U, (S) => R.elegir(S));
  assert.equal(T.reduce((a, b) => a + b, 0), R.resolver(U.todos));
});

test('utilidad lineal −t da lo mismo que la media óptima', () => {
  const U = crearUniverso({ n: 2, m: 4 });
  const a = crearMediaOptima(U).resolver(U.todos);
  const b = crearUtilidadOptima(U, (c, t) => -t).resolver(U.todos, 1);
  assert.ok(Math.abs(a + b) < 1e-9);
});

test('órbitas: 4×3 sin restricciones tiene 4 órbitas (patrones aaaa, aaab, aabb, aabc); 1 en 3×3 sin repetición', () => {
  // con m = 3 y n = 4 no cabe abcd; las órbitas son las particiones de 4 en a lo sumo 3 partes: 4, 3+1, 2+2, 2+1+1.
  assert.equal(orbitas(crearUniverso({ n: 4, m: 3 })).lista.length, 4);
  assert.equal(orbitas(crearUniverso({ n: 3, m: 3, restricciones: [{ tipo: 'sin-repeticion' }] })).lista.length, 1);
});

test('aleatorio entre compatibles con n = 1: T uniforme en 1..m', () => {
  const U = crearUniverso({ n: 1, m: 4 });
  const D = distribucionAleatoria(U, 10);
  for (let c = 0; c < 4; c++) for (let t = 1; t <= 4; t++) assert.ok(Math.abs(D[c * 11 + t] - 0.25) < 1e-12);
});

test('carrera: dos copias de la misma distribución dan saldo 0', () => {
  const p = [0, 0.2, 0.5, 0.3];
  const r = carrera(p, p);
  assert.ok(Math.abs(r.saldo) < 1e-12);
  assert.ok(Math.abs(r.ganaA + r.empate + r.ganaB - 1) < 1e-12);
});
