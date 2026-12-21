// Cotas inferiores por conteo (demostradas en el documento): con n cifras hay b = (n+1)(n+2)/2 − 2 respuestas posibles
// distintas del acierto, así que en la ronda d se pueden acertar como mucho b^(d−1) códigos.
// Uso: node investigacion/sin-trampas/cotas.js <n> <N códigos> …
const args = process.argv.slice(2).map(Number);
for (let i = 0; i < args.length; i += 2) {
  const [n, N] = [args[i], args[i + 1]];
  const b = ((n + 1) * (n + 2)) / 2 - 2;
  let resto = N, d = 1, cupo = 1, suma = 0;
  while (resto > 0) { const k = Math.min(cupo, resto); suma += k * d; resto -= k; d++; cupo *= b; }
  let peor = 1, cap = 1, p = 1;
  while (cap < N) { p *= b; cap += p; peor++; }
  console.log(JSON.stringify({ n, N, b, sumaMinima: suma, mediaMinima: suma / N, peorCasoMinimo: peor }));
}
