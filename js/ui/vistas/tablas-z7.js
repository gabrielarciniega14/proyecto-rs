import { POSICIONES } from "../../core/codigo.js";
import { inverso, mod, potencia } from "../../core/z7.js";
import { h } from "../dom.js";

function tablaReferencia(titulo, encabezados, filas) {
  return h(
    "div",
    { class: "referencia" },
    h("h4", {}, titulo),
    h(
      "table",
      { class: "tabla-referencia" },
      h("thead", {}, h("tr", {}, encabezados.map((encabezado) => h("th", { scope: "col" }, encabezado)))),
      h("tbody", {}, filas.map(([cabeza, ...celdas]) => h("tr", {}, h("th", { scope: "row" }, cabeza), celdas.map((celda) => h("td", {}, celda))))),
    ),
  );
}

export function renderizarTablasZ7(contenedor) {
  contenedor.replaceChildren(
    tablaReferencia("Multiplicar", ["×", ...POSICIONES], POSICIONES.map((a) => [a, ...POSICIONES.map((b) => mod(a * b))])),
    tablaReferencia("Opuestos e inversos", ["a", ...POSICIONES], [
      ["−a", ...POSICIONES.map((a) => mod(-a))],
      ["a⁻¹", ...POSICIONES.map(inverso)],
    ]),
    tablaReferencia("Potencias xʲ", ["", ...POSICIONES.map((x) => `x=${x}`)], [1, 2, 3, 4, 5, 6].map((j) => [
      `x${"¹²³⁴⁵⁶"[j - 1]}`,
      ...POSICIONES.map((x) => potencia(x, j)),
    ])),
  );
}
