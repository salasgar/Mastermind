import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearConfig, esCoherente, respuesta } from '../src/motor/index.js';
import { crearAzar, elegirIntento, responderConTrampas, simular, ESTRATEGIAS } from '../src/estrategias/index.js';

test('el primer intento en 4×10 es rápido (presupuesto acotado en la primera ronda)', () => {
  const config = crearConfig({ n: 4, m: 10 });
  const t = Date.now();
  const g = elegirIntento(config, [], { estrategia: 'recomendada' });
  assert.equal(g.length, 4);
  assert.ok(Date.now() - t < 5000, `tardó ${Date.now() - t} ms`);
});

test('«recomendada» = entropía contra un rival limpio y minimax contra uno con trampas', () => {
  const config = crearConfig({ n: 3, m: 5 });
  const h = [{ intento: [0, 1, 2], muertos: 0, heridos: 1 }];
  assert.deepEqual(elegirIntento(config, h, { estrategia: 'recomendada' }), elegirIntento(config, h, { estrategia: 'entropia' }));
  assert.deepEqual(elegirIntento(config, h, { estrategia: 'recomendada', rivalConTrampas: true }), elegirIntento(config, h, { estrategia: 'minimax' }));
});

test('dos-pasos responde siempre de forma coherente y está en el catálogo', () => {
  assert.ok(ESTRATEGIAS.trampas['dos-pasos'] && ESTRATEGIAS.adivinar.recomendada);
  const config = crearConfig({ n: 3, m: 5 });
  const azar = crearAzar(5);
  for (let p = 0; p < 40; p++) {
    const historial = [];
    for (let k = 0; k < 4; k++) {
      const intento = [0, 1, 2].map(() => Math.floor(azar() * 5));
      const r = responderConTrampas(config, historial, intento, { azar });
      historial.push({ intento, ...r });
      assert.ok(esCoherente(config, historial), JSON.stringify(historial));
    }
  }
});

test('contraejemplo de la 06: en 3×5 ante 012, dos-pasos deja 27 códigos (max-candidatos, 30)', () => {
  const config = crearConfig({ n: 3, m: 5 });
  const r = responderConTrampas(config, [], [0, 1, 2], { estrategia: 'dos-pasos', azar: crearAzar(3) });
  const total = [];
  for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) for (let c = 0; c < 5; c++) total.push([a, b, c]);
  const queda = total.filter((c) => { const x = respuesta([0, 1, 2], c); return x.muertos === r.muertos && x.heridos === r.heridos; }).length;
  assert.equal(queda, 27);
});

test('simular con trampas en un lado termina y no pierde nunca el tramposo coherente', () => {
  const config = crearConfig({ n: 3, m: 4 });
  const s = simular({ config, A: { estrategia: 'recomendada', trampas: true }, B: { estrategia: 'recomendada' }, partidas: 30, semilla: 4 });
  assert.equal(s.ganaB, 0);
  assert.equal(s.ganaA + s.empates, 30);
});
