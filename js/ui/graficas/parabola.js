import { POSICIONES } from "../../core/codigo.js";
import { h, svg } from "../dom.js";
import { estadosDeDecodificacion } from "../componentes.js";
import { formatearVector } from "../formato.js";

const ANCHO = 360;
const ALTO = 300;
const MARGEN = { arriba: 16, derecha: 16, abajo: 44, izquierda: 44 };
const VALORES = [0, 1, 2, 3, 4, 5, 6];

const escalaX = (x) => MARGEN.izquierda + ((x - 0.5) / 6) * (ANCHO - MARGEN.izquierda - MARGEN.derecha);
const escalaY = (y) => ALTO - MARGEN.abajo - ((y + 0.5) / 7) * (ALTO - MARGEN.arriba - MARGEN.abajo);

function rejilla() {
  const horizontales = VALORES.map((y) => [
    svg("line", { class: "grafica__rejilla", x1: MARGEN.izquierda, x2: ANCHO - MARGEN.derecha, y1: escalaY(y), y2: escalaY(y) }),
    svg("text", { class: "grafica__eje", x: MARGEN.izquierda - 12, y: escalaY(y), "text-anchor": "end", "dominant-baseline": "middle" }, y),
  ]);
  const verticales = POSICIONES.map((x) => [
    svg("line", { class: "grafica__rejilla", x1: escalaX(x), x2: escalaX(x), y1: MARGEN.arriba, y2: ALTO - MARGEN.abajo }),
    svg("text", { class: "grafica__eje", x: escalaX(x), y: ALTO - MARGEN.abajo + 18, "text-anchor": "middle" }, x),
  ]);
  const titulos = [
    svg("text", { class: "grafica__titulo-eje", x: (ANCHO + MARGEN.izquierda) / 2, y: ALTO - 6, "text-anchor": "middle" }, "posición x"),
    svg("text", { class: "grafica__titulo-eje", x: 12, y: (ALTO - MARGEN.abajo) / 2, "text-anchor": "middle", transform: `rotate(-90 12 ${(ALTO - MARGEN.abajo) / 2})` }, "valor en ℤ₇"),
  ];
  return [horizontales, verticales, titulos];
}

function describirPunto(x, recibido, final, estado) {
  if (recibido === null) return `x = ${x}: hueco${final !== undefined ? `, se rellena con ${final}` : ""}`;
  if (final === undefined) return `x = ${x}: llegó ${recibido}`;
  if (estado === "corregido") return `x = ${x}: llegó ${recibido}, se corrige a ${final}`;
  return `x = ${x}: ${final}`;
}

function marcasDePosicion(x, recibido, final, estado) {
  const cx = escalaX(x);
  const marcas = [];
  if (final !== undefined && recibido !== null && recibido !== final) {
    marcas.push(svg("line", { class: "parabola__conector", x1: cx, x2: cx, y1: escalaY(recibido), y2: escalaY(final) }));
  }
  if (recibido !== null && (final === undefined || recibido !== final)) {
    marcas.push(svg("circle", { class: final === undefined ? "parabola__recibido" : "parabola__recibido parabola__recibido--alterado", cx, cy: escalaY(recibido), r: 6 }));
  }
  if (final !== undefined) {
    if (estado === "rellenado") {
      marcas.push(svg("circle", { class: "parabola__aro-hueco", cx, cy: escalaY(final), r: 10 }));
    }
    marcas.push(svg("circle", { class: estado ? "parabola__final parabola__final--cambiado" : "parabola__final", cx, cy: escalaY(final), r: 6 }));
  }
  return svg(
    "g",
    { class: "parabola__posicion", style: { "--i": x } },
    svg("title", {}, describirPunto(x, recibido, final, estado)),
    marcas,
  );
}

function leyenda(hayPalabra) {
  const elementos = hayPalabra
    ? [["parabola__final", "palabra entregada"], ["parabola__final parabola__final--cambiado", "corregido o rellenado"], ["parabola__recibido parabola__recibido--alterado", "valor que llegó"]]
    : [["parabola__recibido", "valor recibido (bloque rechazado)"]];
  return h("div", { class: "leyenda" }, elementos.map(([clase, etiqueta]) => h(
    "span",
    { class: "leyenda__elemento" },
    svg("svg", { width: 14, height: 14, viewBox: "0 0 14 14", "aria-hidden": "true" }, svg("circle", { class: clase, cx: 7, cy: 7, r: 5 })),
    etiqueta,
  )));
}

export function graficaParabola(recibido, decodificacion) {
  const { palabra } = decodificacion;
  const estados = palabra ? estadosDeDecodificacion(decodificacion) : [];
  const descripcion = palabra
    ? `Puntos (x, cₓ) de la palabra ${formatearVector(palabra)} sobre la cuadrícula ℤ₇ × ℤ₇`
    : `Puntos recibidos ${formatearVector(recibido)}; el bloque se rechazó`;
  return h(
    "figure",
    { class: "grafica grafica--parabola" },
    svg(
      "svg",
      { viewBox: `0 0 ${ANCHO} ${ALTO}`, role: "img", "aria-label": descripcion },
      rejilla(),
      POSICIONES.map((x) => marcasDePosicion(x, recibido[x - 1], palabra?.[x - 1], estados[x - 1])),
    ),
    h("figcaption", {}, leyenda(Boolean(palabra))),
  );
}
