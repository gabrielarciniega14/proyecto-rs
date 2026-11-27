import { contarAlteraciones } from "../../core/transmision.js";
import { h } from "../dom.js";
import { celdasVector, crearTabla, estadosDeAlteraciones, fraseVisual } from "../componentes.js";
import { SUBINDICES, describirAlteraciones, simboloVisible } from "../formato.js";

const COLUMNAS = [
  { titulo: "Bloque", clase: "columna-numero" },
  { titulo: "Enviado c" },
  { titulo: "Recibido r" },
  { titulo: "Qué pasó (sólo lo sabe el simulador)" },
  { titulo: "Sin corregir" },
];

function simboloSinCorregir(bloque) {
  const { letra } = bloque.lecturaSinCorregir;
  return letra.sospechoso ? "?" : letra.simbolo;
}

function filaRecibida(bloque) {
  const [primerIntento] = bloque.intentos;
  const leido = simboloSinCorregir(bloque);
  const { letra } = bloque.lecturaSinCorregir;
  return h(
    "tr",
    { class: "entra", style: { "--i": bloque.indice } },
    h("td", { class: "columna-numero" }, bloque.indice),
    h("td", {}, celdasVector(bloque.palabra)),
    h("td", {}, celdasVector(primerIntento.recibido, estadosDeAlteraciones(primerIntento.alteraciones))),
    h("td", { class: "tenue" }, describirAlteraciones(primerIntento.alteraciones)),
    h(
      "td",
      { class: "sin-corte" },
      h("span", { class: leido === bloque.simbolo ? "simbolo" : "simbolo simbolo--danado" }, simboloVisible(leido)),
      letra.sospechoso ? h("span", { class: "nota-celda" }, `n = ${letra.numero}`) : null,
    ),
  );
}

function agruparRanuras(orden, tamanoGrupo) {
  const grupos = [];
  for (let inicio = 0; inicio < orden.length; inicio += tamanoGrupo) {
    grupos.push(orden.slice(inicio, inicio + tamanoGrupo));
  }
  return grupos;
}

function celdaDeFlujo(bloques, { bloque, posicion }) {
  const alteracion = bloques[bloque - 1].intentos[0].alteraciones[posicion - 1];
  return h("span", {
    class: alteracion ? `flujo__celda flujo__celda--${alteracion.tipo}` : "flujo__celda",
    title: `Bloque ${bloque}, c${SUBINDICES[posicion]}`,
  });
}

function resumenDelCanal(bloques) {
  const totales = bloques.reduce((suma, bloque) => {
    const { errores, huecos } = contarAlteraciones(bloque.intentos[0].alteraciones);
    return {
      errores: suma.errores + errores,
      huecos: suma.huecos + huecos,
      danados: suma.danados + (errores + huecos > 0 ? 1 : 0),
    };
  }, { errores: 0, huecos: 0, danados: 0 });
  return `El canal alteró ${totales.errores} valores y borró ${totales.huecos}; ${totales.danados} de ${bloques.length} bloques llegaron dañados.`;
}

function flujoDeEnvio({ orden, bloques, configuracion }) {
  const tamanoGrupo = configuracion.intercalado ? bloques.length : 6;
  const explicacion = configuracion.intercalado
    ? "Intercalado: primero viajan todos los c₁, luego todos los c₂, y así hasta los c₆."
    : "Bloque por bloque: los seis valores de cada símbolo viajan juntos.";
  return h(
    "div",
    { class: "flujo" },
    h("div", { class: "flujo__encabezado" },
      h("span", { class: "etiqueta" }, "Orden de envío"),
      h("span", { class: "ayuda" }, explicacion)),
    h("div", { class: "flujo__celdas" }, agruparRanuras(orden, tamanoGrupo).map((grupo) => h(
      "span",
      { class: "flujo__grupo" },
      grupo.map((ranura) => celdaDeFlujo(bloques, ranura)),
    ))),
    h("div", { class: "leyenda" },
      h("span", { class: "leyenda__elemento" }, h("span", { class: "flujo__celda" }), "intacto"),
      h("span", { class: "leyenda__elemento" }, h("span", { class: "flujo__celda flujo__celda--error" }), "error"),
      h("span", { class: "leyenda__elemento" }, h("span", { class: "flujo__celda flujo__celda--hueco" }), "hueco")),
    h("p", { class: "ayuda" }, resumenDelCanal(bloques)),
  );
}

function fraseSinCorregir(bloques) {
  const simbolos = bloques.map((bloque) => {
    const leido = simboloSinCorregir(bloque);
    return { simbolo: leido, estado: leido === bloque.simbolo ? null : "danado" };
  });
  const danados = simbolos.filter(({ estado }) => estado).length;
  return h(
    "div",
    { class: "panel-frase" },
    h("span", { class: "etiqueta" }, "Así se leería sin corregir"),
    fraseVisual(simbolos, "Frase leída sin corregir"),
    h("p", { class: "ayuda" }, danados === 0
      ? "Aplicando el paso 4 directamente a r, ninguna letra cambia."
      : `Aplicando el paso 4 directamente a r, ${danados} de ${bloques.length} símbolos salen mal sin ningún aviso.`),
  );
}

export function renderizarRecibido(contenedor, transmision) {
  contenedor.replaceChildren(
    flujoDeEnvio(transmision),
    crearTabla(COLUMNAS, transmision.bloques.map(filaRecibida)),
    fraseSinCorregir(transmision.bloques),
  );
}
