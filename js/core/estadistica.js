import { ALFABETO } from "./alfabeto.js";
import { TIPOS_CANAL, canal } from "./canal.js";
import { crearGenerador } from "./rng.js";
import {
  contarAlteraciones,
  contarCategorias,
  contarSospechososIniciales,
  enviarBloque,
  prepararBloque,
} from "./transmision.js";

const MAX_INTENTOS = 5;
const FILAS_POR_ERRORES = 5;

function probabilidadesTeoricas(p) {
  const sinError = (1 - p) ** 6;
  const unError = 6 * p * (1 - p) ** 5;
  return { sinError, unError, dosOMas: Math.max(0, 1 - sinError - unError) };
}

function tasaSinCodigo(p) {
  return (1 - p) ** 3;
}

function enviarLetraAlAzar(indice, configuracion, generador) {
  const simbolo = ALFABETO[generador.entero(0, ALFABETO.length - 1)];
  const bloque = prepararBloque(simbolo, indice);
  const envio = canal([bloque.palabra], configuracion, generador);
  return enviarBloque(
    bloque,
    { recibido: envio.recibidas[0], alteraciones: envio.alteraciones[0] },
    configuracion,
    generador,
  );
}

function agruparPorErrores(bloques) {
  const filas = Array.from({ length: FILAS_POR_ERRORES }, (_, errores) => ({ errores, bloques: [] }));
  for (const bloque of bloques) {
    const { errores } = contarAlteraciones(bloque.intentos[0].alteraciones);
    filas[Math.min(errores, FILAS_POR_ERRORES - 1)].bloques.push(bloque);
  }
  return filas.map(({ errores, bloques: grupo }) => ({
    errores,
    esUltima: errores === FILAS_POR_ERRORES - 1,
    total: grupo.length,
    conteo: contarCategorias(grupo),
  }));
}

function resumirTrasReenvios(bloques) {
  const correctas = bloques.filter((bloque) => bloque.simboloEntregado === bloque.simbolo).length;
  const perdidas = bloques.filter((bloque) => bloque.simboloEntregado === null).length;
  const envios = bloques.reduce((total, bloque) => total + bloque.intentos.length, 0);
  return {
    correctas,
    perdidas,
    equivocadas: bloques.length - correctas - perdidas,
    enviosPromedio: envios / bloques.length,
  };
}

export function simularLetras({ cantidad, p, semilla }) {
  const generador = crearGenerador(semilla);
  const configuracion = { tipo: TIPOS_CANAL.ALEATORIO, p, q: 0, intercalado: false, maxIntentos: MAX_INTENTOS };
  const bloques = Array.from({ length: cantidad }, (_, indice) => enviarLetraAlAzar(indice + 1, configuracion, generador));
  return {
    cantidad,
    p,
    conteo: contarCategorias(bloques),
    sospechosos: contarSospechososIniciales(bloques),
    porErrores: agruparPorErrores(bloques),
    trasReenvios: resumirTrasReenvios(bloques),
    teoria: probabilidadesTeoricas(p),
    maxIntentos: MAX_INTENTOS,
  };
}

export function barridoDeP({ valoresP, cantidad, semilla }) {
  return valoresP.map((p) => {
    const { conteo } = simularLetras({ cantidad, p, semilla: `${semilla}-${p}` });
    const teoria = probabilidadesTeoricas(p);
    return {
      p,
      correctasTeoricas: teoria.sinError + teoria.unError,
      correctasObservadas: (conteo.sinError + conteo.corregido) / cantidad,
      equivocadasObservadas: conteo.equivocado / cantidad,
      correctasSinCodigo: tasaSinCodigo(p),
    };
  });
}
