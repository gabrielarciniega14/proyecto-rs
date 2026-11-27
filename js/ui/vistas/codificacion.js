import { h } from "../dom.js";
import { celdasVector, crearTabla, estadoVacio, tarjetaCifra } from "../componentes.js";
import { formatearParabola, formatearVector, simboloVisible } from "../formato.js";

const COLUMNAS = [
  { titulo: "Bloque", clase: "columna-numero" },
  { titulo: "Símbolo" },
  { titulo: "(m₀, m₁, m₂)" },
  { titulo: "Parábola m(x)" },
  { titulo: "Palabra c = (c₁, …, c₆)" },
];

function filaDeBloque(bloque) {
  return h(
    "tr",
    {},
    h("td", { class: "columna-numero" }, bloque.indice),
    h("td", {}, h("span", { class: "simbolo" }, simboloVisible(bloque.simbolo))),
    h("td", { class: "mono" }, formatearVector(bloque.digitos)),
    h("td", { class: "mono" }, `m(x) = ${formatearParabola(bloque.digitos)}`),
    h("td", {}, celdasVector(bloque.palabra)),
  );
}

function cifrasDeCosto(cantidadBloques) {
  return h(
    "div",
    { class: "cifras" },
    tarjetaCifra({ etiqueta: "Bloques", valor: cantidadBloques, detalle: "uno por símbolo" }),
    tarjetaCifra({ etiqueta: "Dígitos del mensaje", valor: cantidadBloques * 3, detalle: "3 por símbolo" }),
    tarjetaCifra({ etiqueta: "Valores enviados", valor: cantidadBloques * 6, detalle: "6 por símbolo" }),
    tarjetaCifra({ etiqueta: "Costo", valor: "×2", detalle: "3 datos + 3 de redundancia", destacada: true }),
  );
}

export function renderizarCodificacion(contenedor, bloques) {
  if (bloques.length === 0) {
    contenedor.replaceChildren(estadoVacio("Escribe una frase válida para ver su parábola y su palabra código."));
    return;
  }
  contenedor.replaceChildren(cifrasDeCosto(bloques.length), crearTabla(COLUMNAS, bloques.map(filaDeBloque)));
}
