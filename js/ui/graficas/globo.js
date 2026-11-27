import { h } from "../dom.js";

export function crearGlobo(contenedor) {
  const globo = h("div", { class: "globo", "aria-hidden": "true" });
  contenedor.append(globo);
  return {
    mostrar(x, y, titulo, filas) {
      globo.replaceChildren(
        h("strong", { class: "globo__titulo" }, titulo),
        filas.map(({ clase, etiqueta, valor }) => h(
          "span",
          { class: "globo__fila" },
          h("span", { class: `globo__muestra ${clase}` }),
          h("span", {}, etiqueta),
          h("span", { class: "globo__valor" }, valor),
        )),
      );
      globo.style.left = `${x}px`;
      globo.style.top = `${y}px`;
      globo.classList.add("globo--visible");
    },
    ocultar() {
      globo.classList.remove("globo--visible");
    },
  };
}

export function leyendaDeSeries(series) {
  return h("div", { class: "leyenda" }, series.map(({ clase, nombre, marca = "bloque" }) => h(
    "span",
    { class: "leyenda__elemento" },
    h("span", { class: `leyenda__muestra leyenda__muestra--${marca} ${clase}`, "aria-hidden": "true" }),
    nombre,
  )));
}
