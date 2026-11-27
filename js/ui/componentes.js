import { ACCIONES } from "../core/decodificador.js";
import { h } from "./dom.js";
import { formatearVector } from "./formato.js";

const ESTILOS_DECISION = {
  [ACCIONES.ACEPTA]: { variante: "acepta", icono: "✓" },
  [ACCIONES.CORRIGE]: { variante: "corrige", icono: "✎" },
  [ACCIONES.RELLENA]: { variante: "rellena", icono: "◌" },
  [ACCIONES.RELLENA_Y_CORRIGE]: { variante: "corrige", icono: "✎" },
  [ACCIONES.RECHAZA]: { variante: "rechaza", icono: "✕" },
};

export function insignia(texto, variante, icono) {
  return h(
    "span",
    { class: `insignia insignia--${variante}` },
    icono ? h("span", { class: "insignia__icono", "aria-hidden": "true" }, icono) : null,
    texto,
  );
}

export function insigniaDecision(accion) {
  const { variante, icono } = ESTILOS_DECISION[accion];
  return insignia(accion, variante, icono);
}

export function insigniaRecepcion({ decodificacion, sospechoso, letra }) {
  if (sospechoso) return insignia(`sospechoso: n = ${letra.numero}`, "rechaza", "?");
  return insigniaDecision(decodificacion.accion);
}

export function celdasVector(valores, estados = []) {
  return h(
    "span",
    { class: "vector", role: "img", "aria-label": formatearVector(valores) },
    valores.map((valor, indice) => h(
      "span",
      { class: estados[indice] ? `vector__celda vector__celda--${estados[indice]}` : "vector__celda", "aria-hidden": "true" },
      valor ?? "",
    )),
  );
}

export function estadosDeAlteraciones(alteraciones) {
  return alteraciones.map((alteracion) => {
    if (!alteracion) return null;
    return alteracion.tipo === "hueco" ? "hueco" : "alterado";
  });
}

export function estadosDeDecodificacion({ error, rellenos = [] }) {
  const estados = Array(6).fill(null);
  for (const { posicion } of rellenos) estados[posicion - 1] = "rellenado";
  if (error) estados[error.X - 1] = "corregido";
  return estados;
}

export function crearTabla(columnas, filas, clase = "") {
  return h(
    "div",
    { class: "tabla-contenedor" },
    h(
      "table",
      { class: `tabla ${clase}`.trim() },
      h("thead", {}, h("tr", {}, columnas.map(({ titulo, clase: claseColumna }) => h("th", { scope: "col", class: claseColumna }, titulo)))),
      h("tbody", {}, filas),
    ),
  );
}

export function tarjetaCifra({ etiqueta, valor, detalle, destacada = false }) {
  return h(
    "div",
    { class: destacada ? "cifra cifra--destacada" : "cifra" },
    h("span", { class: "cifra__etiqueta" }, etiqueta),
    h("span", { class: "cifra__valor" }, valor),
    detalle ? h("span", { class: "cifra__detalle" }, detalle) : null,
  );
}

export function estadoVacio(texto) {
  return h("div", { class: "vacio" }, h("span", { class: "vacio__icono", "aria-hidden": "true" }, "◇"), h("p", {}, texto));
}

export function fraseVisual(simbolos, etiqueta) {
  return h(
    "p",
    { class: "frase", "aria-label": etiqueta },
    simbolos.map(({ simbolo, estado }, indice) => h(
      "span",
      { class: estado ? `frase__simbolo frase__simbolo--${estado}` : "frase__simbolo", style: { "--i": indice } },
      simbolo === " " ? " " : simbolo,
    )),
  );
}

export function botonPequeno(texto, alHacerClic) {
  return h("button", { type: "button", class: "boton boton--fantasma boton--chico", onclick: alHacerClic }, texto);
}
