function hashDeTexto(texto) {
  let hash = 2166136261;
  for (const caracter of texto) {
    hash ^= caracter.codePointAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

// mulberry32: generador pequeño y determinista; la misma semilla repite exactamente la simulación.
export function crearGenerador(semilla) {
  let estado = hashDeTexto(String(semilla));

  function siguiente() {
    estado = (estado + 0x6d2b79f5) >>> 0;
    let t = estado;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  return {
    entero: (minimo, maximo) => minimo + Math.floor(siguiente() * (maximo - minimo + 1)),
    ocurre: (probabilidad) => siguiente() < probabilidad,
  };
}

export function semillaNueva() {
  return String(100000 + Math.floor(Math.random() * 900000));
}
