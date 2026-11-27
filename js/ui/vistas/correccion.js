import { h } from "../dom.js";
import {
  botonPequeno,
  celdasVector,
  crearTabla,
  estadosDeAlteraciones,
  estadosDeDecodificacion,
  insigniaRecepcion,
} from "../componentes.js";
import { formatearVector, resumirDecision } from "../formato.js";

const COLUMNAS = [
  { titulo: "Bloque", clase: "columna-numero" },
  { titulo: "Recibido r" },
  { titulo: "(S₁, S₂, S₃)" },
  { titulo: "Rama" },
  { titulo: "Decisión" },
  { titulo: "Detalle" },
  { titulo: "Palabra entregada" },
  { titulo: "" },
];

function etiquetaDeIntento(bloque, numero) {
  return numero === 0 ? `Bloque ${bloque.indice}` : `Bloque ${bloque.indice}, reenvío ${numero}`;
}

function filaDeIntento(bloque, intento, numero, alPedirCuentas) {
  const { decodificacion } = intento.recepcion;
  return h(
    "tr",
    { class: numero > 0 ? "entra fila-reenvio" : "entra", style: { "--i": bloque.indice } },
    h("td", { class: "columna-numero" }, numero === 0 ? bloque.indice : h("span", { class: "etiqueta-reenvio", title: `Reenvío ${numero}` }, `↻ ${numero}`)),
    h("td", {}, celdasVector(intento.recibido, estadosDeAlteraciones(intento.alteraciones))),
    h("td", { class: "mono sin-corte" }, formatearVector(decodificacion.sindromes)),
    h("td", { class: "mono" }, decodificacion.rama ?? "—"),
    h("td", {}, insigniaRecepcion(intento.recepcion)),
    h("td", { class: "detalle mono" }, resumirDecision(decodificacion)),
    h("td", {}, decodificacion.palabra
      ? celdasVector(decodificacion.palabra, estadosDeDecodificacion(decodificacion))
      : h("span", { class: "tenue" }, "—")),
    h("td", { class: "columna-accion" }, botonPequeno("Cuentas →", () => alPedirCuentas(intento.recibido, etiquetaDeIntento(bloque, numero)))),
  );
}

function filaDeBloquePerdido(bloque) {
  return h(
    "tr",
    { class: "fila-perdida" },
    h("td", { class: "columna-numero" }, bloque.indice),
    h("td", { colspan: COLUMNAS.length - 1 }, `Se agotaron los ${bloque.intentos.length} intentos: el bloque queda sin entregar.`),
  );
}

function filasDeBloque(bloque, alPedirCuentas) {
  const filas = bloque.intentos.map((intento, numero) => filaDeIntento(bloque, intento, numero, alPedirCuentas));
  if (bloque.simboloEntregado === null) filas.push(filaDeBloquePerdido(bloque));
  return filas;
}

function resumenDeReenvios(reenvios, maxIntentos) {
  if (reenvios === 0) return "Ningún bloque tuvo que reenviarse.";
  const pedidos = reenvios === 1 ? "Se pidió 1 reenvío" : `Se pidieron ${reenvios} reenvíos`;
  return `${pedidos} por el mismo canal (máximo ${maxIntentos} intentos por bloque). Las filas ↻ muestran cada reenvío.`;
}

export function renderizarCorreccion(contenedor, transmision, alPedirCuentas) {
  const reenvios = transmision.bloques.reduce((total, bloque) => total + bloque.intentos.length - 1, 0);
  contenedor.replaceChildren(
    crearTabla(COLUMNAS, transmision.bloques.flatMap((bloque) => filasDeBloque(bloque, alPedirCuentas)), "tabla--compacta"),
    h("p", { class: "ayuda" }, resumenDeReenvios(reenvios, transmision.configuracion.maxIntentos)),
  );
}
