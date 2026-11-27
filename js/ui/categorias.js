import { CATEGORIAS } from "../core/transmision.js";
import { h } from "./dom.js";
import { tarjetaCifra } from "./componentes.js";
import { porcentaje } from "./formato.js";

export const DESCRIPCION_CATEGORIAS = [
  { clave: CATEGORIAS.SIN_ERROR, titulo: "Sin error", detalle: "llegaron intactos y se aceptaron" },
  { clave: CATEGORIAS.CORREGIDO, titulo: "Corregidos", detalle: "un error corregido o huecos rellenados" },
  { clave: CATEGORIAS.RECHAZADO, titulo: "Rechazados", detalle: "se avisó y se pidió reenvío" },
  { clave: CATEGORIAS.EQUIVOCADO, titulo: "Letra equivocada", detalle: "se entregó otra letra sin aviso" },
];

export function cifrasDeCategorias(conteo, total) {
  return h(
    "div",
    { class: "cifras" },
    DESCRIPCION_CATEGORIAS.map(({ clave, titulo, detalle }) => tarjetaCifra({
      etiqueta: titulo,
      valor: conteo[clave],
      detalle: `${porcentaje(conteo[clave] / total)} · ${detalle}`,
      destacada: clave === CATEGORIAS.EQUIVOCADO && conteo[clave] > 0,
    })),
  );
}
