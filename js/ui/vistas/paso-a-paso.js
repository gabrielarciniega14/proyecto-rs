import { ALFABETO, letra_a_digitos } from "../../core/alfabeto.js";
import { codificar } from "../../core/codigo.js";
import { ACCIONES } from "../../core/decodificador.js";
import { CASOS_ADICIONALES, CASOS_OBLIGATORIOS } from "../../data/casos.js";
import { $, $$, h } from "../dom.js";
import { insigniaDecision, insigniaRecepcion } from "../componentes.js";
import { explicarRecepcion } from "../explicaciones.js";
import { formatearVector, simboloVisible } from "../formato.js";
import { graficaParabola } from "../graficas/parabola.js";
import { renderizarTablasZ7 } from "./tablas-z7.js";

const EJEMPLOS = [...CASOS_OBLIGATORIOS, ...CASOS_ADICIONALES];
const CASO_INICIAL = CASOS_OBLIGATORIOS[1];

function elementoCuenta(contenido) {
  const tramos = contenido.split(" = ");
  return h("div", { class: "cuenta" }, tramos.map((tramo, indice) => [
    indice > 0 ? " = " : null,
    h("span", { class: "cuenta__tramo" }, tramo),
  ]));
}

function elementoLinea(linea) {
  return linea.tipo === "cuenta" ? elementoCuenta(linea.contenido) : h("p", {}, linea.contenido);
}

function elementoPaso(paso, indice) {
  return h(
    "li",
    { class: paso.accion === ACCIONES.RECHAZA ? "paso paso--rechazo entra" : "paso entra", style: { "--i": indice } },
    h("span", { class: "paso__marcador", "aria-hidden": "true" }, paso.numero),
    h(
      "div",
      { class: "paso__contenido" },
      h("h3", { class: "paso__titulo" }, paso.titulo),
      paso.lineas.map(elementoLinea),
      paso.accion ? h("div", { class: "paso__veredicto" }, insigniaDecision(paso.accion)) : null,
    ),
  );
}

function tarjetaResultado(recepcion) {
  const contenido = recepcion.entregado
    ? [h("span", { class: "resultado__simbolo" }, simboloVisible(recepcion.letra.simbolo)), h("span", { class: "ayuda" }, `n = ${recepcion.letra.numero} · mensaje ${formatearVector(recepcion.digitos)}`)]
    : [h("span", { class: "resultado__simbolo resultado__simbolo--vacio" }, "↻"), h("span", { class: "ayuda" }, "Sin letra: se pide el reenvío del bloque.")];
  return h(
    "div",
    { class: "resultado" },
    h("span", { class: "etiqueta" }, "Resultado"),
    insigniaRecepcion(recepcion),
    contenido,
  );
}

function sanearCelda(celda) {
  const ultimo = celda.value.slice(-1);
  celda.value = /^[0-6]$/.test(ultimo) ? ultimo : "";
}

export function montarPasoAPaso() {
  const celdas = $$("#pap-celdas input");
  const selectorLetra = $("#pap-letra");
  const selectorEjemplo = $("#pap-ejemplo");
  const titulo = $("#pap-titulo");
  const linea = $("#pap-linea-tiempo");
  const lateral = $("#pap-lateral");

  const leerRecibido = () => celdas.map((celda) => (celda.value === "" ? null : Number(celda.value)));

  function escribirRecibido(recibido) {
    celdas.forEach((celda, indice) => {
      celda.value = recibido[indice] ?? "";
    });
  }

  function renderizar(recibido, encabezado) {
    const { recepcion, pasos } = explicarRecepcion(recibido);
    titulo.textContent = encabezado ? `${encabezado}: r = ${formatearVector(recibido)}` : `r = ${formatearVector(recibido)}`;
    linea.replaceChildren(...pasos.map(elementoPaso));
    lateral.replaceChildren(tarjetaResultado(recepcion), graficaParabola(recibido, recepcion.decodificacion));
  }

  function cargar(recibido, encabezado) {
    escribirRecibido(recibido);
    renderizar(recibido, encabezado);
  }

  celdas.forEach((celda, indice) => {
    celda.addEventListener("input", () => {
      sanearCelda(celda);
      if (celda.value !== "") celdas[indice + 1]?.focus();
    });
    celda.addEventListener("keydown", (evento) => {
      if (evento.key === "Backspace" && celda.value === "") celdas[indice - 1]?.focus();
      if (evento.key === "Enter") renderizar(leerRecibido());
    });
  });

  selectorLetra.replaceChildren(...[...ALFABETO].map((letra) => h("option", { value: letra }, letra === " " ? "␣ (espacio)" : letra)));
  selectorEjemplo.replaceChildren(
    h("option", { value: "" }, "Elige un caso…"),
    ...EJEMPLOS.map((caso, indice) => h("option", { value: indice }, caso.titulo)),
  );

  $("#pap-codificar").addEventListener("click", () => {
    const letra = selectorLetra.value;
    cargar(codificar(letra_a_digitos(letra)), `Palabra de «${simboloVisible(letra)}»`);
  });
  selectorEjemplo.addEventListener("change", () => {
    if (selectorEjemplo.value === "") return;
    const caso = EJEMPLOS[Number(selectorEjemplo.value)];
    cargar(caso.recibido, caso.titulo);
  });
  $("#pap-decodificar").addEventListener("click", () => renderizar(leerRecibido()));

  renderizarTablasZ7($("#pap-tablas"));
  cargar(CASO_INICIAL.recibido, CASO_INICIAL.titulo);
  return { cargar };
}
