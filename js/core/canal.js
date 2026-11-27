import { mod } from "./z7.js";

export const TIPOS_CANAL = Object.freeze({
  ALEATORIO: "aleatorio",
  DIRIGIDO: "dirigido",
  RAFAGA: "rafaga",
});

const LONGITUD_BLOQUE = 6;

function ordenDeEnvio(cantidadBloques, intercalado) {
  const ranuras = [];
  if (intercalado) {
    for (let posicion = 1; posicion <= LONGITUD_BLOQUE; posicion++) {
      for (let bloque = 1; bloque <= cantidadBloques; bloque++) ranuras.push({ bloque, posicion });
    }
  } else {
    for (let bloque = 1; bloque <= cantidadBloques; bloque++) {
      for (let posicion = 1; posicion <= LONGITUD_BLOQUE; posicion++) ranuras.push({ bloque, posicion });
    }
  }
  return ranuras;
}

function danoAleatorio(ranura, generador) {
  return { ...ranura, tipo: "error", magnitud: generador.entero(1, 6) };
}

function alteracionesAleatorias(orden, { p = 0, q = 0 }, generador) {
  return orden.flatMap((ranura) => {
    if (q > 0 && generador.ocurre(q)) return [{ ...ranura, tipo: "hueco" }];
    if (generador.ocurre(p)) return [danoAleatorio(ranura, generador)];
    return [];
  });
}

function alteracionesDirigidas(alteraciones, cantidadBloques) {
  return alteraciones.filter(({ bloque }) => bloque >= 1 && bloque <= cantidadBloques);
}

function alteracionesDeRafaga(orden, { longitud, inicio, efecto }, generador) {
  const largo = Math.max(1, Math.min(longitud, orden.length));
  const primera = inicio
    ? Math.min(Math.max(inicio, 1), orden.length)
    : generador.entero(1, orden.length - largo + 1);
  return orden
    .slice(primera - 1, primera - 1 + largo)
    .map((ranura) => (efecto === "hueco" ? { ...ranura, tipo: "hueco" } : danoAleatorio(ranura, generador)));
}

function generarAlteraciones(orden, configuracion, generador, cantidadBloques) {
  switch (configuracion.tipo) {
    case TIPOS_CANAL.ALEATORIO:
      return alteracionesAleatorias(orden, configuracion, generador);
    case TIPOS_CANAL.DIRIGIDO:
      return alteracionesDirigidas(configuracion.alteraciones ?? [], cantidadBloques);
    case TIPOS_CANAL.RAFAGA:
      return alteracionesDeRafaga(orden, configuracion.rafaga, generador);
    default:
      throw new Error(`Tipo de canal desconocido: ${configuracion.tipo}`);
  }
}

export function canal(palabras, configuracion, generador) {
  const orden = ordenDeEnvio(palabras.length, configuracion.intercalado);
  const recibidas = palabras.map((palabra) => [...palabra]);
  const alteraciones = palabras.map(() => Array(LONGITUD_BLOQUE).fill(null));

  for (const evento of generarAlteraciones(orden, configuracion, generador, palabras.length)) {
    const bloque = evento.bloque - 1;
    const indice = evento.posicion - 1;
    if (evento.tipo === "hueco") {
      alteraciones[bloque][indice] = { tipo: "hueco" };
      recibidas[bloque][indice] = null;
    } else {
      alteraciones[bloque][indice] = { tipo: "error", magnitud: evento.magnitud };
      recibidas[bloque][indice] = mod(palabras[bloque][indice] + evento.magnitud);
    }
  }
  return { recibidas, alteraciones, orden };
}

// Los errores dirigidos y las ráfagas son eventos únicos: el reenvío sólo atraviesa el ruido aleatorio.
export function canalDeReenvio(palabra, configuracion, generador) {
  const configuracionDeReenvio = configuracion.tipo === TIPOS_CANAL.ALEATORIO
    ? { ...configuracion, intercalado: false }
    : { tipo: TIPOS_CANAL.DIRIGIDO, alteraciones: [] };
  const { recibidas, alteraciones } = canal([palabra], configuracionDeReenvio, generador);
  return { recibido: recibidas[0], alteraciones: alteraciones[0] };
}
