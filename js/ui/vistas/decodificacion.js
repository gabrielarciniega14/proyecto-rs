import { contarCategorias } from "../../core/transmision.js";
import { h } from "../dom.js";
import { celdasVector, crearTabla, fraseVisual, insignia } from "../componentes.js";
import { cifrasDeCategorias } from "../categorias.js";
import { formatearVector, simboloVisible } from "../formato.js";

const COLUMNAS = [
  { titulo: "Bloque", clase: "columna-numero" },
  { titulo: "Palabra c" },
  { titulo: "Mensaje (m₀, m₁, m₂)" },
  { titulo: "n = 49m₀ + 7m₁ + m₂" },
  { titulo: "Símbolo" },
];

function filaDecodificada(bloque) {
  const final = bloque.intentos.at(-1).recepcion;
  const celdaNumero = h("td", { class: "columna-numero" }, bloque.indice);
  if (!final.entregado) {
    return h("tr", { class: "entra fila-perdida", style: { "--i": bloque.indice } }, celdaNumero,
      h("td", { colspan: COLUMNAS.length - 1 }, "Sin entregar: no hay palabra verificada de la cual leer el mensaje."));
  }
  const correcto = final.letra.simbolo === bloque.simbolo;
  return h(
    "tr",
    { class: "entra", style: { "--i": bloque.indice } },
    celdaNumero,
    h("td", {}, celdasVector(final.decodificacion.palabra)),
    h("td", { class: "mono" }, formatearVector(final.digitos)),
    h("td", { class: "mono" }, final.letra.numero),
    h("td", {}, h("span", { class: correcto ? "simbolo" : "simbolo simbolo--danado" }, simboloVisible(final.letra.simbolo))),
  );
}

function comparacionDeFrases(bloques) {
  const recibidos = bloques.map((bloque) => {
    if (bloque.simboloEntregado === null) return { simbolo: "□", estado: "perdido" };
    return { simbolo: bloque.simboloEntregado, estado: bloque.simboloEntregado === bloque.simbolo ? null : "danado" };
  });
  const distintos = recibidos.filter(({ estado }) => estado).length;
  return h(
    "div",
    { class: "comparacion-frases" },
    h("div", { class: "panel-frase" },
      h("span", { class: "etiqueta" }, "Frase enviada"),
      fraseVisual(bloques.map(({ simbolo }) => ({ simbolo, estado: null })), "Frase enviada")),
    h("div", { class: "panel-frase panel-frase--resultado" },
      h("span", { class: "etiqueta" }, "Frase recibida"),
      fraseVisual(recibidos, "Frase recibida"),
      distintos === 0
        ? insignia("la frase llegó completa", "acepta", "✓")
        : insignia(`${distintos} símbolos no coinciden`, "rechaza", "✕")),
  );
}

export function renderizarDecodificacion(contenedor, transmision) {
  const { bloques } = transmision;
  contenedor.replaceChildren(
    crearTabla(COLUMNAS, bloques.map(filaDecodificada)),
    comparacionDeFrases(bloques),
    h("div", { class: "subseccion" },
      h("h3", {}, "Clasificación de los bloques al primer envío"),
      h("p", { class: "ayuda" }, "El simulador conoce lo que se envió; el receptor no. Por eso puede contar las letras equivocadas que pasaron sin aviso."),
      cifrasDeCategorias(contarCategorias(bloques), bloques.length)),
  );
}
