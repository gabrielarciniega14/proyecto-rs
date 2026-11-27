import { barridoDeP, simularLetras } from "../../core/estadistica.js";
import { $, $$, h } from "../dom.js";
import { crearTabla } from "../componentes.js";
import { DESCRIPCION_CATEGORIAS, cifrasDeCategorias } from "../categorias.js";
import { conCarga } from "../efectos.js";
import { porcentaje } from "../formato.js";
import { graficaBarrasAgrupadas } from "../graficas/barras.js";
import { graficaCurvas } from "../graficas/curvas.js";

const VALORES_P_BARRIDO = Array.from({ length: 16 }, (_, indice) => Math.round(indice * 2) / 100);
const MARCAS_P_BARRIDO = [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3];
const LETRAS_POR_PUNTO = 2000;

const SERIES_COMPARACION = [
  { nombre: "Observado", clase: "serie--naranja", etiquetada: true },
  { nombre: "Teórico", clase: "serie--carbon" },
];

const SERIES_BARRIDO = [
  { clave: "correctasTeoricas", nombre: "RS(6,3) teórico", etiquetaFinal: "RS(6,3)", clase: "serie--carbon", marca: "linea" },
  { clave: "correctasObservadas", nombre: "RS(6,3) simulado", clase: "serie--naranja", marca: "punto" },
  { clave: "correctasSinCodigo", nombre: "Sin código, (1 − p)³", etiquetaFinal: "Sin código", clase: "serie--topo", marca: "linea" },
];

function acotar(valor, minimo, maximo, porDefecto) {
  if (!Number.isFinite(valor)) return porDefecto;
  return Math.min(Math.max(valor, minimo), maximo);
}

function filasDeComparacion({ conteo, teoria, cantidad }) {
  return [
    { etiqueta: "Sin error", corta: "Sin error", formula: "(1 − p)⁶", teorico: teoria.sinError, bloques: conteo.sinError },
    { etiqueta: "Un error (se corrige)", corta: "Un error", formula: "6p(1 − p)⁵", teorico: teoria.unError, bloques: conteo.corregido },
    { etiqueta: "Dos o más errores", corta: "Dos o más", formula: "1 − las anteriores", teorico: teoria.dosOMas, bloques: conteo.rechazado + conteo.equivocado },
  ].map((fila) => ({ ...fila, observado: fila.bloques / cantidad }));
}

function tablaComparativa(filas) {
  const columnas = [{ titulo: "Caso" }, { titulo: "Fórmula" }, { titulo: "Teórico", clase: "derecha" }, { titulo: "Observado", clase: "derecha" }, { titulo: "Bloques", clase: "derecha" }];
  return crearTabla(columnas, filas.map((fila) => h(
    "tr",
    {},
    h("td", {}, fila.etiqueta),
    h("td", { class: "mono tenue sin-corte" }, fila.formula),
    h("td", { class: "mono derecha sin-corte" }, porcentaje(fila.teorico)),
    h("td", { class: "mono derecha fuerte sin-corte" }, porcentaje(fila.observado)),
    h("td", { class: "mono derecha" }, fila.bloques),
  )));
}

function celdaDeConteo(valor) {
  return h("td", { class: valor === 0 ? "mono derecha tenue" : "mono derecha" }, valor === 0 ? "·" : valor);
}

function tablaPorErrores(porErrores) {
  const columnas = [
    { titulo: "Errores en el bloque" },
    { titulo: "Bloques", clase: "derecha" },
    ...DESCRIPCION_CATEGORIAS.map(({ titulo }) => ({ titulo, clase: "derecha" })),
  ];
  return crearTabla(columnas, porErrores.map((fila) => h(
    "tr",
    {},
    h("th", { scope: "row", class: "mono" }, fila.esUltima ? `≥ ${fila.errores}` : fila.errores),
    h("td", { class: "mono derecha fuerte" }, fila.total),
    DESCRIPCION_CATEGORIAS.map(({ clave }) => celdaDeConteo(fila.conteo[clave])),
  )));
}

function notaTrasReenvios({ trasReenvios, cantidad, maxIntentos }) {
  const { correctas, equivocadas, perdidas, enviosPromedio } = trasReenvios;
  return h("p", { class: "nota" },
    `Reenviando los rechazados (hasta ${maxIntentos} intentos): ${correctas} de ${cantidad} letras llegan correctas (${porcentaje(correctas / cantidad)}), `,
    `${equivocadas} equivocadas sin aviso y ${perdidas} sin entregar. En promedio se envió ${enviosPromedio.toFixed(3)} veces cada bloque.`);
}

function renderizarSimulacion(contenedor, datos) {
  const filas = filasDeComparacion(datos);
  contenedor.replaceChildren(
    h("div", { class: "subseccion entra" },
      h("h3", {}, `Clasificación de ${datos.cantidad} bloques con p = ${datos.p}`),
      cifrasDeCategorias(datos.conteo, datos.cantidad),
      datos.sospechosos > 0
        ? h("p", { class: "ayuda" }, `De los rechazados, ${datos.sospechosos} se decodificaron a una palabra con n > 26 y la regla de sospecha los detuvo.`)
        : null),
    h("div", { class: "subseccion entra", style: { "--i": 1 } },
      h("h3", {}, "Observado contra la binomial"),
      h("div", { class: "dos-columnas" },
        tablaComparativa(filas),
        graficaBarrasAgrupadas({
          grupos: filas.map(({ corta, observado, teorico }) => ({ etiqueta: corta, valores: [observado, teorico] })),
          series: SERIES_COMPARACION,
          descripcion: `Porcentaje observado y teórico de bloques sin error, con un error y con dos o más errores para p = ${datos.p}`,
        }))),
    h("div", { class: "subseccion entra", style: { "--i": 2 } },
      h("h3", {}, "Errores reales contra la decisión del receptor"),
      h("p", { class: "ayuda" }, "Con dos errores el algoritmo siempre rechaza. Con tres o más puede «corregir» hacia otra palabra, pero con tres la regla n > 26 la detiene: las letras equivocadas sin aviso vienen de bloques con cuatro o más errores. Prueba p = 0.30 con 20 000 letras para verlas."),
      tablaPorErrores(datos.porErrores),
      notaTrasReenvios(datos)),
  );
}

function tablaDelBarrido(puntos) {
  const columnas = [
    { titulo: "p" },
    { titulo: "RS teórico", clase: "derecha" },
    { titulo: "RS simulado", clase: "derecha" },
    { titulo: "RS: letra equivocada", clase: "derecha" },
    { titulo: "Sin código", clase: "derecha" },
    { titulo: "Sin código: letra equivocada", clase: "derecha" },
  ];
  return crearTabla(columnas, puntos.map((punto) => h(
    "tr",
    {},
    h("td", { class: "mono" }, punto.p.toFixed(2)),
    h("td", { class: "mono derecha" }, porcentaje(punto.correctasTeoricas)),
    h("td", { class: "mono derecha" }, porcentaje(punto.correctasObservadas)),
    h("td", { class: "mono derecha" }, porcentaje(punto.equivocadasObservadas)),
    h("td", { class: "mono derecha" }, porcentaje(punto.correctasSinCodigo)),
    h("td", { class: "mono derecha" }, porcentaje(1 - punto.correctasSinCodigo)),
  )));
}

function renderizarBarrido(contenedor, puntos) {
  contenedor.replaceChildren(
    h("div", { class: "entra" },
      graficaCurvas({
        puntos: puntos.map((punto) => ({ x: punto.p, valores: punto })),
        series: SERIES_BARRIDO,
        marcasX: MARCAS_P_BARRIDO,
        formatoX: (valor) => valor.toFixed(2),
        descripcion: "Porcentaje de letras correctas al primer envío contra p, para RS(6,3) y para enviar los tres dígitos sin código",
      }),
      h("details", { class: "desplegable" },
        h("summary", {}, "Ver los datos de la gráfica"),
        tablaDelBarrido(puntos))),
  );
}

export function montarEstadistica() {
  const entradaCantidad = $("#est-cantidad");
  const entradaP = $("#est-p");
  const entradaSemilla = $("#est-semilla");
  const botonSimular = $("#est-simular");
  const botonBarrido = $("#est-barrido");
  const chipsDeP = $$("[data-p]");

  function marcarChip() {
    for (const chip of chipsDeP) {
      chip.setAttribute("aria-pressed", String(Number(chip.dataset.p) === Number(entradaP.value)));
    }
  }

  function simular() {
    const cantidad = Math.round(acotar(Number(entradaCantidad.value), 10, 50000, 1000));
    const p = acotar(Number(entradaP.value), 0, 0.5, 0.05);
    entradaCantidad.value = cantidad;
    entradaP.value = p;
    marcarChip();
    conCarga(botonSimular, () => {
      renderizarSimulacion($("#est-resultado"), simularLetras({ cantidad, p, semilla: entradaSemilla.value.trim() || "0" }));
    });
  }

  function calcularBarrido() {
    conCarga(botonBarrido, () => {
      const puntos = barridoDeP({ valoresP: VALORES_P_BARRIDO, cantidad: LETRAS_POR_PUNTO, semilla: entradaSemilla.value.trim() || "0" });
      renderizarBarrido($("#est-barrido-resultado"), puntos);
    });
  }

  for (const chip of chipsDeP) {
    chip.addEventListener("click", () => {
      entradaP.value = chip.dataset.p;
      simular();
    });
  }
  entradaP.addEventListener("input", marcarChip);
  botonSimular.addEventListener("click", simular);
  botonBarrido.addEventListener("click", calcularBarrido);

  simular();
  calcularBarrido();
}
