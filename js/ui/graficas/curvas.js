import { h, svg } from "../dom.js";
import { porcentaje } from "../formato.js";
import { crearGlobo, leyendaDeSeries } from "./globo.js";

const ANCHO = 960;
const ALTO = 380;
const MARGEN = { arriba: 20, derecha: 100, abajo: 48, izquierda: 56 };
const MARCAS_Y = [0, 0.25, 0.5, 0.75, 1];

const fondoDelEje = ALTO - MARGEN.abajo;
const escalaY = (valor) => fondoDelEje - valor * (ALTO - MARGEN.arriba - MARGEN.abajo);

function crearEscalaX(minimo, maximo) {
  return (valor) => MARGEN.izquierda + ((valor - minimo) / (maximo - minimo)) * (ANCHO - MARGEN.izquierda - MARGEN.derecha);
}

function rejilla(escalaX, marcasX, formatoX) {
  const horizontales = MARCAS_Y.map((valor) => [
    svg("line", { class: "grafica__rejilla", x1: MARGEN.izquierda, x2: ANCHO - MARGEN.derecha, y1: escalaY(valor), y2: escalaY(valor) }),
    svg("text", { class: "grafica__eje", x: MARGEN.izquierda - 10, y: escalaY(valor), "text-anchor": "end", "dominant-baseline": "middle" }, `${valor * 100} %`),
  ]);
  const etiquetasX = marcasX.map((valor) => svg(
    "text",
    { class: "grafica__eje", x: escalaX(valor), y: fondoDelEje + 20, "text-anchor": "middle" },
    formatoX(valor),
  ));
  return [horizontales, etiquetasX];
}

function marcasDeSerie(serie, puntos, escalaX) {
  const coordenadas = puntos.map((punto) => [escalaX(punto.x), escalaY(punto.valores[serie.clave])]);
  if (serie.marca === "punto") {
    return coordenadas.map(([x, y]) => svg("circle", { class: `curva__punto ${serie.clase}`, cx: x, cy: y, r: 4 }));
  }
  const [ultimoX, ultimoY] = coordenadas.at(-1);
  return [
    svg("path", { class: `curva__linea ${serie.clase}`, d: coordenadas.map(([x, y], indice) => `${indice === 0 ? "M" : "L"}${x},${y}`).join(" ") }),
    svg("text", { class: "grafica__etiqueta-final", x: ultimoX + 10, y: ultimoY, "dominant-baseline": "middle" }, serie.etiquetaFinal ?? serie.nombre),
  ];
}

export function graficaCurvas({ puntos, series, marcasX, formatoX, descripcion }) {
  const escalaX = crearEscalaX(puntos[0].x, puntos.at(-1).x);
  const lienzo = svg("svg", { viewBox: `0 0 ${ANCHO} ${ALTO}`, role: "img", "aria-label": descripcion });
  const area = h("div", { class: "grafica__area" }, lienzo);
  const contenedor = h("div", { class: "grafica" }, leyendaDeSeries(series), area);
  const globo = crearGlobo(area);
  const guia = svg("line", { class: "grafica__guia", y1: MARGEN.arriba, y2: fondoDelEje, x1: 0, x2: 0 });
  let indiceActivo = 0;

  function activar(indice) {
    indiceActivo = Math.min(Math.max(indice, 0), puntos.length - 1);
    const punto = puntos[indiceActivo];
    const x = escalaX(punto.x);
    const escala = lienzo.getBoundingClientRect().width / ANCHO;
    guia.setAttribute("x1", x);
    guia.setAttribute("x2", x);
    guia.classList.add("grafica__guia--visible");
    const cima = Math.min(...series.map((serie) => escalaY(punto.valores[serie.clave])));
    globo.mostrar(x * escala, cima * escala, `p = ${formatoX(punto.x)}`, series.map((serie) => ({
      clase: serie.clase,
      etiqueta: serie.nombre,
      valor: porcentaje(punto.valores[serie.clave]),
    })));
  }

  function desactivar() {
    guia.classList.remove("grafica__guia--visible");
    globo.ocultar();
  }

  const zona = svg("rect", {
    class: "grafica__zona",
    x: MARGEN.izquierda,
    y: MARGEN.arriba,
    width: ANCHO - MARGEN.izquierda - MARGEN.derecha,
    height: fondoDelEje - MARGEN.arriba,
    tabindex: 0,
    "aria-label": "Recorre los valores de p con las flechas izquierda y derecha",
  });
  zona.addEventListener("pointermove", (evento) => {
    const rectangulo = lienzo.getBoundingClientRect();
    const x = ((evento.clientX - rectangulo.left) / rectangulo.width) * ANCHO;
    const distancias = puntos.map((punto) => Math.abs(escalaX(punto.x) - x));
    activar(distancias.indexOf(Math.min(...distancias)));
  });
  zona.addEventListener("pointerleave", desactivar);
  zona.addEventListener("focus", () => activar(indiceActivo));
  zona.addEventListener("blur", desactivar);
  zona.addEventListener("keydown", (evento) => {
    const paso = { ArrowRight: 1, ArrowLeft: -1 }[evento.key];
    if (!paso) return;
    evento.preventDefault();
    activar(indiceActivo + paso);
  });

  lienzo.append(...[
    rejilla(escalaX, marcasX, formatoX),
    svg("line", { class: "grafica__base", x1: MARGEN.izquierda, x2: ANCHO - MARGEN.derecha, y1: fondoDelEje, y2: fondoDelEje }),
    svg("text", { class: "grafica__titulo-eje", x: (MARGEN.izquierda + ANCHO - MARGEN.derecha) / 2, y: ALTO - 6, "text-anchor": "middle" }, "probabilidad p de que cambie cada valor"),
    guia,
    series.map((serie) => marcasDeSerie(serie, puntos, escalaX)),
    zona,
  ].flat(Infinity));
  return contenedor;
}
