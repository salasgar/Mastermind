// Genera docs/investigacion/con-trampas.json a partir de datos/*.jsonl. Desde la raíz del repo:
//   node investigacion/con-trampas/generar-json.js
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const aqui = dirname(fileURLToPath(import.meta.url));
const leer = (f) => (existsSync(join(aqui, 'datos', f)) ? readFileSync(join(aqui, 'datos', f), 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)) : []);
const nombreR = (rs) => (rs && rs.length ? rs.map((r) => r.tipo + (r.k !== undefined ? ` k=${r.k}` : '') + (r.r !== undefined ? ` r=${r.r}` : '')).join(', ') : '—');

// Tabla 1 de Jäger y Peczarski (2009), f(p, c) con p posiciones y c colores (cuenta el intento que acierta).
const JP = {
  2: [null, 1, 3, 3, 4, 4, 5, 5, 6, 6, 7], 3: [null, 1, 3, 4, 4, 5, 5, 6, 6, 6, 7], 4: [null, 1, 4, 4, 4, 5, 5, 6, 6, 7, 7],
  5: [null, 1, 4, 4, 5, 5], 6: [null, 1, 5, 5, 5], 7: [null, 1, 5, 5], 8: [null, 1, 6],
};
const jp = (n, m) => (JP[n] && JP[n][m] !== undefined ? JP[n][m] : null);

const valores = leer('valores.jsonl');
const sinR = valores.filter((v) => !v.restricciones.length);
const conR = valores.filter((v) => v.restricciones.length);
const politicas = leer('politicas.jsonl').filter((p) => !p.nota);
const carrera = leer('carrera.jsonl');

const tablas = [];
tablas.push({
  id: 'valor-minimax',
  titulo: 'Rondas que necesita el mejor adivinador contra el mejor tramposo (V), sin restricciones',
  columnas: ['n', 'm', 'códigos', 'V calculado', 'V de Jäger y Peczarski (2009)', 'cota de recuento', 'segundos'],
  filas: sinR.map((v) => [v.n, v.m, v.codigos ?? v.m ** v.n, v.V, jp(v.n, v.m), v.cotaRecuento ?? null, v.msBusqueda != null ? +((v.msTabla + v.msBusqueda) / 1000).toFixed(1) : null]),
  nota: 'investigacion/con-trampas/calcular-valores.sh y calcular-valores-4x10.sh (valor.js + minimax.js). V cuenta la ronda del acierto. «—» (null en el JSON) = no terminó en el tope de tiempo. La cota de recuento es el menor d con F(d) ≥ códigos, F(1) = 1, F(d) = 1 + (R−1)·F(d−1).',
});
const pares = new Map();
for (const v of conR) {
  const k = `${v.n}×${v.m} ${nombreR(v.restricciones)}`;
  const e = pares.get(k) || { n: v.n, m: v.m, r: nombreR(v.restricciones), codigos: null, validos: null, libres: null };
  if (v.intentos === 'válidos') { e.validos = v.V; e.codigos = v.codigos ?? e.codigos; } else e.libres = v.V;
  pares.set(k, e);
}
tablas.push({
  id: 'valor-con-restricciones',
  titulo: 'V con restricciones: intentos obligados a cumplir las reglas frente a intentos libres',
  columnas: ['n', 'm', 'restricción', 'códigos válidos', 'V (intentos válidos, regla del juego)', 'V (intentos libres, solo para comparar)'],
  filas: [...pares.values()].map((e) => [e.n, e.m, e.r, e.codigos, e.validos, e.libres]),
  nota: 'investigacion/con-trampas/calcular-valores.sh, calcular-valores-4x10.sh y calcular-valores-extra.sh (valor.js). Como referencia, sin restricciones: 4×4 V = 4, 4×6 V = 5. «—» (null en el JSON) = no terminó en el tope de tiempo.',
});
tablas.push({
  id: 'politicas-tramposo',
  titulo: 'Rondas que aguanta cada tramposo: frente al mejor adivinador que conoce su regla y frente a los adivinadores de la app',
  columnas: ['n', 'm', 'restricción', 'V', 'mejor adivinador contra max-candidatos', 'Knuth contra max-candidatos', 'Knuth contra el tramposo que lo explota', 'entropía contra max-candidatos', 'entropía contra el tramposo que la explota', 'Knuth contra dos-pasos'],
  filas: politicas.map((p) => [p.n, p.m, nombreR(p.restricciones), p.V, p.mejorAdivinadorContraMaxCandidatos.garantia, p.contra.knuth['max-candidatos'].max, p.contra.knuth.explotador, p.contra.entropia['max-candidatos'].max, p.contra.entropia.explotador, p.contra.knuth['dos-pasos'].max]),
  nota: 'investigacion/con-trampas/calcular-politicas.sh (comparar-politicas.js). Rondas en el peor de los empates del tramposo. Si «mejor adivinador contra max-candidatos» < V, max-candidatos regala rondas.',
});
const pc = (x) => (x == null ? null : +(100 * x).toFixed(2));
tablas.push({
  id: 'carrera-un-tramposo',
  titulo: 'Carrera: A hace trampas y B juega limpio (código de B al azar); % de partidas que gana / empata / pierde A',
  columnas: ['n', 'm', 'restricción', 'V', 'A óptimo: gana', 'A óptimo: empata', 'A óptimo: pierde', 'A con Knuth: gana', 'A con entropía: gana', 'A con entropía: pierde', 'A con máximo de partes: gana', 'A con máximo de partes: pierde'],
  filas: carrera.map((c) => {
    const e = c.estrategias;
    return [c.n, c.m, nombreR(c.restricciones), c.V, pc(e.optima?.gana), pc(e.optima?.empata), pc(e.optima?.pierde), pc(e.knuth.gana), pc(e.entropia.gana), pc(e.entropia.pierde), pc(e.partes?.gana), pc(e.partes?.pierde)];
  }),
  nota: 'investigacion/con-trampas/calcular-carrera.sh (tabla-carrera.js, carrera.js). B adivina de forma óptima y A responde como el tramposo óptimo, así que B acierta justo en la ronda V. «A óptimo» es programación dinámica exacta («—», null en el JSON, donde no cabe); las demás, exactas sobre los códigos.',
});
tablas.push({
  id: 'contraejemplo-3x5',
  titulo: '3×5, primer intento 012: la respuesta que deja más códigos no es la más difícil',
  columnas: ['respuesta', 'códigos que deja', 'V del conjunto que deja'],
  filas: [['0 muertos 1 herido', 30, 3], ['1 muerto 0 heridos', 27, 4], ['0 muertos 2 heridos', 24, 3], ['1 muerto 1 herido', 18, 3], ['2 muertos 0 heridos', 12, 3], ['0 muertos 0 heridos', 8, 3], ['1 muerto 2 heridos', 3, 2], ['0 muertos 3 heridos', 2, 2]],
  nota: 'node investigacion/con-trampas/contraejemplo.js 3 5. max-candidatos responde «0 muertos 1 herido»; la óptima, «1 muerto 0 heridos».',
});

const salida = {
  generado: new Date().toISOString().slice(0, 10),
  tablas,
  recomendaciones: {
    responderConTrampas:
      'Responder con la regla «dos pasos»: de las respuestas posibles, la que deja el conjunto de códigos que peor se deja partir con el mejor intento siguiente (a igualdad, la que deja más). Con presupuesto de ~1e6 evaluaciones de respuesta (muestra de intentos si no cabe). max-candidatos, la actual, es buena en 4 cifras pero regala rondas en otros tamaños.',
    adivinarContraTrampas:
      'Contra un rival que puede hacer trampas, minimizar el peor caso (minimax de Knuth), no la entropía: la entropía necesita 6 rondas en 4×6 frente a un tramposo, Knuth 5, que es lo mínimo posible.',
  },
};
writeFileSync(join(aqui, '..', '..', 'docs', 'investigacion', 'con-trampas.json'), JSON.stringify(salida, null, 1) + '\n');

// Rellena en el documento los bloques <!-- tabla:id --> … <!-- /tabla --> con la tabla en Markdown.
const rutaMd = join(aqui, '..', '..', 'docs', 'investigacion', 'con-trampas.md');
const celda = (x) => (x === null || x === undefined ? '—' : typeof x === 'number' ? String(x).replace('.', ',') : String(x));
let md = readFileSync(rutaMd, 'utf8');
for (const t of tablas) {
  const cuerpo = [`| ${t.columnas.join(' | ')} |`, `|${t.columnas.map(() => '---').join('|')}|`, ...t.filas.map((f) => `| ${f.map(celda).join(' | ')} |`), '', `*${t.nota}*`].join('\n');
  md = md.replace(new RegExp(`<!-- tabla:${t.id} -->[\\s\\S]*?<!-- /tabla -->`), `<!-- tabla:${t.id} -->\n${cuerpo}\n<!-- /tabla -->`);
}
writeFileSync(rutaMd, md);
console.log('tablas:', tablas.map((t) => `${t.id} (${t.filas.length})`).join(', '));
