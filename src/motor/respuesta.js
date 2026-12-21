const enIntento = new Int8Array(16);
const enCodigo = new Int8Array(16);

export function respuesta(intento, codigo) {
  const n = intento.length;
  enIntento.fill(0);
  enCodigo.fill(0);
  let muertos = 0;
  for (let i = 0; i < n; i++) {
    const a = intento[i];
    const b = codigo[i];
    if (a === b) muertos++;
    else {
      enIntento[a]++;
      enCodigo[b]++;
    }
  }
  let heridos = 0;
  for (let d = 0; d < 16; d++) heridos += enIntento[d] < enCodigo[d] ? enIntento[d] : enCodigo[d];
  return { muertos, heridos };
}

export function claveRespuesta({ muertos, heridos }, n) {
  return muertos * (n + 1) + heridos;
}
