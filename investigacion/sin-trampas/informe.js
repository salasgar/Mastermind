// Junta los datos de datos/*.jsonl en las tablas del documento y del Laboratorio:
//   - escribe docs/investigacion/sin-trampas.json (esquema de la ficha de la tarea 05);
// No calcula nada nuevo: cada cifra viene del script que se nombra en la nota de su tabla.
// Escribe también docs/investigacion/sin-trampas.md: plantilla.md con las tablas en el sitio de <!-- TABLAS -->.
// Uso: node investigacion/sin-trampas/informe.js
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const dir = new URL('./datos/', import.meta.url);
function leer(nombre) {
  const f = new URL(nombre, dir);
  if (!existsSync(f)) return [];
  const porCaso = new Map();
  for (const l of readFileSync(f, 'utf8').split('\n')) {
    if (!l.trim()) continue;
    const d = JSON.parse(l);
    porCaso.set(d.caso, d); // si un caso se repite, vale la última línea
  }
  return [...porCaso.values()];
}
const r = (x, k = 4) => (x === null || x === undefined ? '—' : Number(x.toFixed(k)));
const signo = (x, k = 4) => (x >= 0 ? '+' : '') + r(x, k);
const orden = (lista, casos) => casos.map((c) => lista.find((d) => d.caso === c)).filter(Boolean);

const pequenos = leer('pequenos.jsonl');
const conflicto = leer('conflicto.jsonl');
const juego = leer('juego-codigo.jsonl');
const carrera = leer('carrera.jsonl');
const grande = leer('grande.jsonl');
const ordenCasos = pequenos.map((d) => d.caso);

const tablas = [];

tablas.push({
  id: 'medias-exactas',
  titulo: 'Adivinar sin trampas: media óptima exacta y estrategias de la app (códigos al azar)',
  columnas: ['Caso', 'Códigos', 'Media óptima', 'Suma óptima', 'Peor caso óptimo', 'Entropía (media / máx.)', 'Minimax (media / máx.)', 'Aleatoria entre compatibles', 'Primer intento óptimo', 'Segundos'],
  filas: pequenos.map((d) => [
    d.caso,
    d.N,
    r(d.mediaOptima.media),
    `${d.mediaOptima.suma}/${d.N}`,
    d.peorOptimo ? d.peorOptimo.rondas : '—',
    `${r(d.entropia.suma / d.N)} / ${d.entropia.max}`,
    `${r(d.minimax.suma / d.N)} / ${d.minimax.max}`,
    d.aleatoria ? r(d.aleatoria.media) : '—',
    d.mediaOptima.primero,
    r(d.segTotal, 1),
  ]),
  nota: 'Exacto: árbol óptimo por programación dinámica sobre todos los intentos válidos (investigacion/sin-trampas/pequenos.js, que llama a nucleo.js). Las heurísticas se recorren enteras; la aleatoria es su media exacta sobre el azar. Rondas contadas incluyendo el intento que acierta.',
});

tablas.push({
  id: 'media-contra-peor-caso',
  titulo: '¿Se puede ser óptimo en media y en peor caso a la vez?',
  columnas: ['Caso', 'Peor caso óptimo', 'Media óptima', 'Mejor media sin pasar del peor caso óptimo', '¿Choque?'],
  filas: orden(conflicto, ordenCasos).map((d) => [d.caso, d.peorOptimo, `${d.sumaOptima}/${d.N} = ${r(d.mediaOptima)}`, `${d.sumaConPeorOptimo}/${d.N} = ${r(d.mediaConPeorOptimo)}`, d.sumaConPeorOptimo > d.sumaOptima ? 'sí' : 'no']),
  nota: 'investigacion/sin-trampas/conflicto.js. Exacto.',
});

tablas.push({
  id: 'elegir-codigo',
  titulo: 'Elegir el código: valor del juego (quien elige contra quien adivina, pago = rondas medias) frente a elegir al azar',
  columnas: ['Caso', 'Rondas medias si el código es uniforme', 'Valor del juego (elección óptima)', 'Ganancia', 'Pesos óptimos por tipo de código (uniforme entre paréntesis)'],
  filas: orden(juego, ordenCasos).map((d) => [
    d.caso,
    r(d.mediaUniformeOptima),
    r(d.valor),
    signo(d.valor - d.mediaUniformeOptima),
    d.representantes.map((rep, k) => `${rep}: ${r(d.pesosOrbitas[k], 3)} (${r(d.tamanos[k] / d.N, 3)})`).join(' · '),
  ]),
  nota: 'investigacion/sin-trampas/juego-codigo.js: doble oráculo; el juego restringido se resuelve con lp.js y la mejor respuesta es exacta, así que el valor es exacto (diferencia entre las dos cotas < 1e-9). Cada tipo de código es una órbita por permutaciones de posiciones y de cifras que respetan las reglas; el representante es el menor código de la órbita. Los pesos óptimos pueden no ser únicos.',
});

if (carrera.length) {
  tablas.push({
    id: 'carrera-exacta',
    titulo: 'Carrera simultánea (códigos al azar): saldo P(gano) − P(pierdo) de la media óptima contra otras estrategias',
    columnas: ['Caso', 'contra peor caso óptimo', 'contra minimax', 'contra entropía', 'contra aleatoria', 'Lo más que se le saca a la media óptima', 'Conociendo la ronda en que acierta el rival', 'Regla «jugársela»'],
    filas: orden(carrera, ordenCasos).map((d) => {
      const i = d.nombres.indexOf('media-optima');
      const s = (k) => (d.nombres.includes(k) ? signo(d.saldos[i][d.nombres.indexOf(k)]) : '—');
      return [d.caso, s('peor-caso-optimo'), s('minimax'), s('entropia'), s('aleatoria'), signo(d.explotabilidadMediaOptima), signo(d.conociendoElPlazo), signo(d.reglaJugarsela.con.saldo - d.reglaJugarsela.sin.saldo, 5)];
    }),
    nota: 'investigacion/sin-trampas/carrera.js. Exacto. «Lo más que se le saca»: mejor respuesta exacta entre estrategias que no miran al rival. «Conociendo la ronda»: si el rival juega un árbol determinista conocido, como uno sabe su propio código sabe en qué ronda acertará el rival y juega para eso. «Jugársela»: si al rival le queda un único código posible, intentar un código compatible (ganancia sobre no hacerlo).',
  });
  tablas.push({
    id: 'carrera-equilibrio',
    titulo: 'Carrera: la estrategia de equilibrio (entre las que no miran al rival) frente a la de media óptima',
    columnas: ['Caso', 'Media del equilibrio', 'Media óptima', 'Distribución de rondas del equilibrio (1, 2, 3…)', 'Distribución de la media óptima (1, 2, 3…)'],
    filas: orden(carrera, ordenCasos).map((d) => {
      const e = d.equilibrio.length === 1 ? d.equilibrio[0] : null;
      const dist = (v) => v.slice(0, 7).map((x) => r(x, 3)).join(' · ');
      const mo = d.estrategias.find((x) => x.nombre === 'media-optima');
      return [d.caso, e ? r(e.media) : `mezcla de ${d.equilibrio.length}, media ${r(d.equilibrioMedia)}`, r(mo.media), e ? dist(e.dist) : '—', dist(mo.dist)];
    }),
    nota: 'investigacion/sin-trampas/carrera.js (doble oráculo con mejor respuesta exacta; termina cuando nadie saca nada). Exacto.',
  });
}

if (grande.length) {
  const filas = [];
  for (const d of grande) {
    for (const [k, e] of Object.entries(d.estrategias)) {
      filas.push([d.caso, k, e.primero || '(al azar)', e.ic95 ? `${r(e.media, 3)} ± ${r((e.ic95[1] - e.ic95[0]) / 2, 3)}` : `${r(e.media)} (${e.suma}/${d.N})`, e.max, e.dist.slice(0, 9).map((x) => r(x, 3)).join(' · ')]);
    }
  }
  tablas.push({
    id: 'grandes',
    titulo: 'Casos grandes: estrategias de la app recorridas sobre todos los códigos',
    columnas: ['Caso', 'Estrategia', 'Primer intento', 'Rondas medias', 'Máximo', 'Distribución (1, 2, 3…)'],
    filas,
    nota: 'investigacion/sin-trampas/grande.js. Minimax y entropía: exacto (árbol entero). Aleatoria: simulación con 50.000 partidas (20.000 en 4×6), intervalo de confianza del 95 %; su «máximo» es el de la muestra.',
  });
  const filasP = [];
  for (const d of grande) {
    const pats = Object.keys(d.estrategias.minimax.porPatron);
    for (const p of pats) {
      const mm = d.estrategias.minimax.porPatron[p];
      const en = d.estrategias.entropia.porPatron[p];
      const al = d.estrategias.aleatoria.porPatron[p];
      filasP.push([d.caso, p, mm.codigos, r(mm.media, 3), r(en.media, 3), al ? r(al.media, 2) : '—']);
    }
  }
  tablas.push({
    id: 'grandes-por-tipo',
    titulo: 'Casos grandes: rondas medias que necesita cada estrategia según el tipo de código (patrón de repeticiones)',
    columnas: ['Caso', 'Tipo (repeticiones)', 'Códigos', 'Minimax', 'Entropía', 'Aleatoria (simulada)'],
    filas: filasP,
    nota: 'investigacion/sin-trampas/grande.js. «2+1+1» = una cifra repetida dos veces y otras dos distintas (p. ej. 0012); «1+1+1+1» = cuatro distintas. Minimax y entropía: exacto; aleatoria: simulación (pocas muestras en los tipos raros).',
  });
  tablas.push({
    id: 'grandes-carrera',
    titulo: 'Casos grandes: carrera entre estrategias de la app (saldo P(gana la primera) − P(gana la segunda))',
    columnas: ['Caso', 'Minimax contra entropía', 'Aleatoria contra entropía', 'Regla «jugársela» con entropía (ganancia)', 'Regla «jugársela» con minimax (ganancia)'],
    filas: grande.map((d) => [
      d.caso,
      `${signo(d.carreraMinimaxContraEntropia.saldo)} (gana ${r(d.carreraMinimaxContraEntropia.ganaA, 3)}, empata ${r(d.carreraMinimaxContraEntropia.empate, 3)}, pierde ${r(d.carreraMinimaxContraEntropia.ganaB, 3)})`,
      `${signo(d.estrategias.aleatoria.saldoContraEntropia, 3)} ± ${r((d.estrategias.aleatoria.saldoContraEntropiaIc95[1] - d.estrategias.aleatoria.saldoContraEntropiaIc95[0]) / 2, 3)}`,
      signo(d.reglaJugarsela.entropia.saldoCon - d.reglaJugarsela.entropia.saldoSin, 4),
      signo(d.reglaJugarsela.minimax.saldoCon - d.reglaJugarsela.minimax.saldoSin, 4),
    ]),
    nota: 'investigacion/sin-trampas/grande.js. Entre árboles deterministas, exacto; con la aleatoria, simulación con IC 95 %. «Jugársela»: los dos juegan el mismo árbol y uno de ellos, cuando al rival le queda un único código posible, intenta un código compatible.',
  });
}

const RECOMENDACIONES = {
  elegirCodigo:
    'Al azar uniforme entre los códigos válidos: casi óptimo (en 4×6 lo óptimo, no usar nunca aaaa, solo gana 0,0008 rondas; en los casos pequeños, hasta 0,09). Excepción calculada: en 4×4 sin cifras consecutivas iguales conviene usar siempre cuatro cifras distintas. Contra el ordenador de la app en 4×10, lo que más le cuesta es un código con una cifra repetida (tipo aabc).',
  adivinar:
    'Entropía, con una simetría sorteada al empezar (no cuesta nada y evita que el humano aprenda los códigos que más le cuestan al árbol fijo) y la regla «jugársela»: si al rival le queda un único código posible, intentar un código compatible. En la carrera la entropía gana a minimax (+0,14 de saldo en 4×10) y la aleatoria pierde (−0,29). Minimizar la media no es exactamente lo óptimo en la carrera, pero el equilibrio calculado en casos pequeños tiene la misma media con menos partidas largas.',
};

const salida = {
  generado: new Date().toISOString().slice(0, 10),
  tablas,
  recomendaciones: RECOMENDACIONES,
};
writeFileSync(new URL('../../docs/investigacion/sin-trampas.json', import.meta.url), JSON.stringify(salida, null, 1) + '\n');

let md = '';
for (const t of tablas) {
  md += `\n**Tabla \`${t.id}\` · ${t.titulo}**\n\n`;
  md += '| ' + t.columnas.join(' | ') + ' |\n';
  md += '|' + t.columnas.map(() => '---').join('|') + '|\n';
  // En el documento, coma decimal (en el JSON los números van como números).
  for (const f of t.filas) md += '| ' + f.map((x) => String(x).replace(/(\d)\.(\d)/g, '$1,$2')).join(' | ') + ' |\n';
  md += `\n${t.nota}\n`;
}
// El documento es plantilla.md con las tablas en el sitio de <!-- TABLAS -->.
const plantilla = readFileSync(new URL('./plantilla.md', import.meta.url), 'utf8');
writeFileSync(new URL('../../docs/investigacion/sin-trampas.md', import.meta.url), plantilla.replace('<!-- TABLAS -->', md.trim()));
console.log(md);
