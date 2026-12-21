import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearConfig, codigosValidos, cumple, esCoherente, respuesta, textoACodigo } from '../src/motor/index.js';
import { crearAzar, elegirIntento, elegirCodigo, responderConTrampas, simular } from '../src/estrategias/index.js';

function jugarContra(config, secreto, estrategia, primero) {
  const historial = [];
  for (let k = 1; k <= 20; k++) {
    const intento = k === 1 && primero ? primero : elegirIntento(config, historial, { estrategia });
    const r = respuesta(intento, secreto);
    if (r.muertos === config.n) return k;
    historial.push({ intento, ...r });
  }
  throw new Error('no termina');
}

test('minimax en 4×6 con 0011 inicial: ninguna partida pasa de 5 intentos (Knuth)', () => {
  const config = crearConfig({ n: 4, m: 6 });
  const primero = textoACodigo('0011', config);
  let suma = 0;
  let max = 0;
  const todos = codigosValidos(config);
  for (const s of todos) {
    const k = jugarContra(config, s, 'minimax', primero);
    suma += k;
    if (k > max) max = k;
  }
  const media = suma / todos.length;
  console.log(`minimax 4x6: media ${media.toFixed(4)}, máximo ${max}`);
  assert.ok(max <= 5);
  assert.ok(media > 4.2 && media < 4.8);
});

test('ninguna estrategia propone intentos que incumplan las reglas (3×6 sin consecutivas iguales)', () => {
  const config = crearConfig({ n: 3, m: 6, restricciones: [{ tipo: 'sin-consecutivas-iguales' }] });
  const azar = crearAzar(7);
  for (const estrategia of ['aleatoria', 'minimax', 'entropia']) {
    for (let p = 0; p < 200; p++) {
      const secreto = elegirCodigo(config, azar);
      assert.ok(cumple(secreto, config));
      const historial = [];
      for (let k = 0; k < 20; k++) {
        const intento = elegirIntento(config, historial, { estrategia, azar });
        assert.ok(cumple(intento, config), `${estrategia}: ${intento}`);
        const r = respuesta(intento, secreto);
        if (r.muertos === config.n) break;
        historial.push({ intento, ...r });
      }
    }
  }
});

test('responderConTrampas mantiene el historial coherente y solo da n muertos si es forzoso', () => {
  const config = crearConfig({ n: 3, m: 4 });
  const azar = crearAzar(3);
  const n = config.n;
  for (let p = 0; p < 300; p++) {
    const historial = [];
    const ronda = Math.floor(azar() * 6) + 1;
    for (let k = 0; k < ronda; k++) {
      const intento = elegirCodigo(config, azar);
      const r = responderConTrampas(config, historial, intento, { azar });
      historial.push({ intento, ...r });
      assert.ok(esCoherente(config, historial));
      if (r.muertos === n) {
        const sin = codigosValidos(config).filter((c) => respuesta(intento, c).muertos !== n);
        const previos = historial.slice(0, -1);
        const quedan = sin.filter((c) => previos.every((h) => { const q = respuesta(h.intento, c); return q.muertos === h.muertos && q.heridos === h.heridos; }));
        assert.equal(quedan.length, 0);
      }
    }
  }
});

test('simular es reproducible y los recuentos suman las partidas', () => {
  const config = crearConfig({ n: 3, m: 5 });
  const opciones = { config, A: { estrategia: 'minimax' }, B: { estrategia: 'aleatoria', trampas: true }, partidas: 40, semilla: 11 };
  const a = simular(opciones);
  const b = simular(opciones);
  assert.deepEqual(a, b);
  assert.equal(a.ganaA + a.ganaB + a.empates, 40);
  assert.equal(Object.values(a.rondas).reduce((x, y) => x + y, 0), 40);
});

test('simular con trampas en ambos lados termina', () => {
  const config = crearConfig({ n: 3, m: 4 });
  const r = simular({ config, A: { trampas: true }, B: { trampas: true, estrategia: 'entropia' }, partidas: 20, semilla: 5 });
  assert.equal(r.ganaA + r.ganaB + r.empates, 20);
});
