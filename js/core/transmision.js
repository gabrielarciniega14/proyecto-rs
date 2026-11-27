import { letra_a_digitos, numeroDeSimbolo } from "./alfabeto.js";
import { canal, canalDeReenvio } from "./canal.js";
import { codificar } from "./codigo.js";
import { ACCIONES } from "./decodificador.js";
import { leerSinCorregir, recibirBloque } from "./receptor.js";
import { crearGenerador } from "./rng.js";

export const CATEGORIAS = Object.freeze({
  SIN_ERROR: "sinError",
  CORREGIDO: "corregido",
  RECHAZADO: "rechazado",
  EQUIVOCADO: "equivocado",
});

export function prepararBloque(simbolo, indice) {
  const digitos = letra_a_digitos(simbolo);
  return { indice, simbolo, numero: numeroDeSimbolo(simbolo), digitos, palabra: codificar(digitos) };
}

export function prepararBloques(frase) {
  return [...frase].map((simbolo, posicion) => prepararBloque(simbolo, posicion + 1));
}

export function contarAlteraciones(alteraciones) {
  return {
    errores: alteraciones.filter((alteracion) => alteracion?.tipo === "error").length,
    huecos: alteraciones.filter((alteracion) => alteracion?.tipo === "hueco").length,
  };
}

function crearIntento(recibido, alteraciones) {
  return { recibido, alteraciones, recepcion: recibirBloque(recibido) };
}

function clasificar(bloque, { recepcion }) {
  if (!recepcion.entregado) return CATEGORIAS.RECHAZADO;
  if (recepcion.letra.simbolo !== bloque.simbolo) return CATEGORIAS.EQUIVOCADO;
  return recepcion.decodificacion.accion === ACCIONES.ACEPTA ? CATEGORIAS.SIN_ERROR : CATEGORIAS.CORREGIDO;
}

export function enviarBloque(bloque, primerEnvio, configuracion, generador) {
  const intentos = [crearIntento(primerEnvio.recibido, primerEnvio.alteraciones)];
  while (!intentos.at(-1).recepcion.entregado && intentos.length < configuracion.maxIntentos) {
    const reenvio = canalDeReenvio(bloque.palabra, configuracion, generador);
    intentos.push(crearIntento(reenvio.recibido, reenvio.alteraciones));
  }
  const final = intentos.at(-1).recepcion;
  return {
    ...bloque,
    intentos,
    lecturaSinCorregir: leerSinCorregir(primerEnvio.recibido),
    categoria: clasificar(bloque, intentos[0]),
    simboloEntregado: final.entregado ? final.letra.simbolo : null,
  };
}

export function transmitir(frase, configuracion) {
  const generador = crearGenerador(configuracion.semilla);
  const bloques = prepararBloques(frase);
  const envio = canal(bloques.map((bloque) => bloque.palabra), configuracion, generador);
  const resultados = bloques.map((bloque, indice) => enviarBloque(
    bloque,
    { recibido: envio.recibidas[indice], alteraciones: envio.alteraciones[indice] },
    configuracion,
    generador,
  ));
  return { frase, configuracion, orden: envio.orden, bloques: resultados };
}

export function contarCategorias(bloques) {
  const conteo = Object.fromEntries(Object.values(CATEGORIAS).map((categoria) => [categoria, 0]));
  for (const { categoria } of bloques) conteo[categoria]++;
  return conteo;
}

export function contarSospechososIniciales(bloques) {
  return bloques.filter(({ intentos }) => intentos[0].recepcion.sospechoso).length;
}
