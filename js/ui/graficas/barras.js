import { h, svg } from "../dom.js";
import { porcentaje } from "../formato.js";
import { crearGlobo, leyendaDeSeries } from "./globo.js";

const ANCHO = 560;
const ALTO = 300;
const MARGEN = { arriba: 28, derecha: 12, abajo: 40, izquierda: 48 };
const GROSOR = 24;
const SEPARACION = 4;
const RADIO = 4;

const fondoDelEje = ALTO - MARGEN.abajo;
const altoUtil = ALTO - MARGEN.arriba - MARGEN.abajo;

function maximoRedondeado(valor) {
  return Math.min(1, Math.max(0.2, Math.ceil(valor * 5) / 5));
}

function rutaBarra(x, y, ancho, alto) {
  const radio = Math.min(RADIO, alto, ancho / 2);
  return [
    `M${x},${y + alto}`,
    `V${y + radio}`,
    `Q${x},${y} ${x + radio},${y}`,
    `H${x + ancho - radio}`,
    `Q${x + ancho},${y} ${x + ancho},${y + radio}`,
    `V${y + alto}`,
    "Z",
  ].join(" ");
}

function rejilla(maximo, escalaY) {
  const paso = maximo > 0.4 ? 0.2 : 0.1;
  const divisiones = Math.round(maximo / paso);
  return Array.from({ length: divisiones + 1 }, (_, indice) => {
    const valor = indice * paso;
    return [
      svg("line", { class: "grafica__rejilla", x1: MARGEN.izquierda, x2: ANCHO - MARGEN.derecha, y1: escalaY(valor), y2: escalaY(valor) }),
      svg("text", { class: "grafica__eje", x: MARGEN.izquierda - 10, y: escalaY(valor), "text-anchor": "end", "dominant-baseline": "middle" }, `${Math.round(valor * 100)} %`),
    ];
  });
}

export function graficaBarrasAgrupadas({ grupos, series, descripcion }) {
  const maximo = maximoRedondeado(Math.max(...grupos.flatMap(({ valores }) => valores)));
  const escalaY = (valor) => fondoDelEje - (valor / maximo) * altoUtil;
  const anchoBanda = (ANCHO - MARGEN.izquierda - MARGEN.derecha) / grupos.length;
  const anchoGrupo = series.length * GROSOR + (series.length - 1) * SEPARACION;

  const lienzo = svg("svg", { viewBox: `0 0 ${ANCHO} ${ALTO}`, role: "img", "aria-label": descripcion });
  const area = h("div", { class: "grafica__area" }, lienzo);
  const contenedor = h("div", { class: "grafica" }, leyendaDeSeries(series), area);
  const globo = crearGlobo(area);

  function mostrarGlobo(grupo, centro) {
    const escala = lienzo.getBoundingClientRect().width / ANCHO;
    const cima = escalaY(Math.max(...grupo.valores));
    globo.mostrar(centro * escala, cima * escala, grupo.etiqueta, series.map((serie, indice) => ({
      clase: serie.clase,
      etiqueta: serie.nombre,
      valor: porcentaje(grupo.valores[indice]),
    })));
  }

  const marcasDeGrupos = grupos.map((grupo, indiceGrupo) => {
    const centro = MARGEN.izquierda + anchoBanda * (indiceGrupo + 0.5);
    const inicio = centro - anchoGrupo / 2;
    const barras = grupo.valores.map((valor, indice) => {
      const alto = fondoDelEje - escalaY(valor);
      const x = inicio + indice * (GROSOR + SEPARACION);
      return [
        alto >= 0.5 ? svg("path", { class: `grafica__barra ${series[indice].clase}`, d: rutaBarra(x, escalaY(valor), GROSOR, alto) }) : null,
        series[indice].etiquetada
          ? svg("text", { class: "grafica__valor", x: x + GROSOR / 2, y: escalaY(valor) - 7, "text-anchor": "middle" }, porcentaje(valor))
          : null,
      ];
    });
    const zona = svg("rect", {
      class: "grafica__zona",
      x: centro - anchoBanda / 2,
      y: MARGEN.arriba,
      width: anchoBanda,
      height: altoUtil,
      tabindex: 0,
      "aria-label": `${grupo.etiqueta}: ${series.map((serie, indice) => `${serie.nombre} ${porcentaje(grupo.valores[indice])}`).join(", ")}`,
    });
    for (const evento of ["pointerenter", "focus"]) zona.addEventListener(evento, () => mostrarGlobo(grupo, centro));
    for (const evento of ["pointerleave", "blur"]) zona.addEventListener(evento, globo.ocultar);
    return [
      barras,
      svg("text", { class: "grafica__categoria", x: centro, y: fondoDelEje + 24, "text-anchor": "middle" }, grupo.etiqueta),
      zona,
    ];
  });

  const base = svg("line", { class: "grafica__base", x1: MARGEN.izquierda, x2: ANCHO - MARGEN.derecha, y1: fondoDelEje, y2: fondoDelEje });
  lienzo.append(...[rejilla(maximo, escalaY), marcasDeGrupos, base].flat(Infinity).filter(Boolean));
  return contenedor;
}
