import { ACCIONES } from "../../core/decodificador.js";
import { recibirBloque } from "../../core/receptor.js";
import { CASOS_ADICIONALES, CASOS_OBLIGATORIOS } from "../../data/casos.js";
import { $, h } from "../dom.js";
import { botonPequeno, celdasVector, insignia } from "../componentes.js";
import { formatearVector, simboloVisible } from "../formato.js";

function textoDecision(accion, error) {
  return error ? `${accion} (X = ${error.X}, E = ${error.E})` : accion;
}

function simboloObtenido({ letra }) {
  if (!letra) return "reenvío";
  return letra.sospechoso ? `n = ${letra.numero} > 26` : simboloVisible(letra.simbolo);
}

function comprobacionesDelCaso({ esperado }, recepcion) {
  const { decodificacion, letra } = recepcion;
  const errorCorregido = decodificacion.accion !== ACCIONES.RECHAZA ? decodificacion.error : undefined;
  const filas = [];
  if (esperado.sindromes) {
    filas.push(["Síndromes", formatearVector(esperado.sindromes), formatearVector(decodificacion.sindromes)]);
  }
  filas.push([
    "Decisión",
    textoDecision(esperado.accion, esperado.X ? { X: esperado.X, E: esperado.E } : undefined),
    textoDecision(decodificacion.accion, errorCorregido),
  ]);
  if (esperado.motivo) filas.push(["Motivo", esperado.motivo, decodificacion.motivo ?? "—"]);
  if (esperado.palabra) {
    filas.push(["Palabra", formatearVector(esperado.palabra), decodificacion.palabra ? formatearVector(decodificacion.palabra) : "—"]);
  }
  if (esperado.simbolo !== undefined) filas.push(["Símbolo", simboloVisible(esperado.simbolo), simboloObtenido(recepcion)]);
  if (esperado.sospechoso) filas.push(["Regla n > 26", "sospechoso", letra?.sospechoso ? "sospechoso" : "no"]);
  return filas.map(([nombre, valorEsperado, aplicacion]) => ({ nombre, valorEsperado, aplicacion, coincide: valorEsperado === aplicacion }));
}

function evaluarCaso(caso) {
  const recepcion = recibirBloque(caso.recibido);
  const comprobaciones = comprobacionesDelCaso(caso, recepcion);
  return { comprobaciones, aprobado: comprobaciones.every(({ coincide }) => coincide) };
}

function tablaDeComprobaciones(comprobaciones) {
  return h(
    "table",
    { class: "caso__tabla" },
    h("thead", {}, h("tr", {}, h("th", { scope: "col" }, ""), h("th", { scope: "col" }, "Esperado"), h("th", { scope: "col" }, "Aplicación"))),
    h("tbody", {}, comprobaciones.map(({ nombre, valorEsperado, aplicacion, coincide }) => h(
      "tr",
      { class: coincide ? "" : "caso__fila--falla" },
      h("th", { scope: "row" }, nombre),
      h("td", { class: "mono" }, valorEsperado),
      h("td", { class: "mono" }, h("span", { class: "caso__marca", "aria-label": coincide ? "coincide" : "no coincide" }, coincide ? "✓" : "✕"), aplicacion),
    ))),
  );
}

function tarjetaCaso(caso, indice, alPedirCuentas) {
  const { comprobaciones, aprobado } = evaluarCaso(caso);
  const estadosRecibido = caso.recibido.map((valor) => (valor === null ? "hueco" : null));
  return h(
    "article",
    { class: "caso entra", style: { "--i": indice } },
    h(
      "header",
      { class: "caso__encabezado" },
      h("div", {}, h("h3", {}, caso.titulo), caso.origen ? h("p", { class: "ayuda" }, caso.origen) : null),
      aprobado ? insignia("coincide", "acepta", "✓") : insignia("no coincide", "rechaza", "✕"),
    ),
    h("div", { class: "caso__vector" }, h("span", { class: "etiqueta" }, "Recibido r"), celdasVector(caso.recibido, estadosRecibido)),
    tablaDeComprobaciones(comprobaciones),
    h("div", { class: "caso__acciones" }, botonPequeno("Ver paso a paso →", () => alPedirCuentas(caso.recibido, caso.titulo))),
  );
}

function resumen(casos, etiqueta) {
  const aprobados = casos.filter((caso) => evaluarCaso(caso).aprobado).length;
  return h(
    "div",
    { class: aprobados === casos.length ? "marcador marcador--completo" : "marcador" },
    h("span", { class: "marcador__valor" }, `${aprobados} / ${casos.length}`),
    h("span", { class: "marcador__etiqueta" }, etiqueta),
  );
}

export function montarCasosDePrueba({ alPedirCuentas }) {
  $("#casos-resumen").replaceChildren(
    resumen(CASOS_OBLIGATORIOS, "casos obligatorios reproducidos"),
    resumen(CASOS_ADICIONALES, "casos adicionales con huecos y límites"),
  );
  $("#casos-obligatorios").replaceChildren(...CASOS_OBLIGATORIOS.map((caso, indice) => tarjetaCaso(caso, indice, alPedirCuentas)));
  $("#casos-adicionales").replaceChildren(...CASOS_ADICIONALES.map((caso, indice) => tarjetaCaso(caso, indice, alPedirCuentas)));
}
