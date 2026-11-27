import { $$ } from "./dom.js";

const RELLENO_INDICADOR = 14;

export function iniciarPestanas(navegacion) {
  const pestanas = $$('[role="tab"]', navegacion);

  function moverIndicador(pestana) {
    navegacion.style.setProperty("--indicador-x", `${pestana.offsetLeft + RELLENO_INDICADOR}px`);
    navegacion.style.setProperty("--indicador-ancho", `${pestana.offsetWidth - RELLENO_INDICADOR * 2}px`);
  }

  function pestanaActiva() {
    return pestanas.find((pestana) => pestana.getAttribute("aria-selected") === "true");
  }

  function mostrar(nombre, { desplazar = true } = {}) {
    const destino = pestanas.find((pestana) => pestana.dataset.nombre === nombre) ?? pestanas[0];
    for (const pestana of pestanas) {
      const activa = pestana === destino;
      pestana.setAttribute("aria-selected", String(activa));
      pestana.tabIndex = activa ? 0 : -1;
      document.getElementById(pestana.getAttribute("aria-controls")).hidden = !activa;
    }
    moverIndicador(destino);
    destino.scrollIntoView({ block: "nearest", inline: "nearest" });
    history.replaceState(null, "", `#${destino.dataset.nombre}`);
    if (desplazar) window.scrollTo({ top: 0, behavior: "smooth" });
  }

  navegacion.addEventListener("click", (evento) => {
    const pestana = evento.target.closest('[role="tab"]');
    if (pestana) mostrar(pestana.dataset.nombre);
  });

  navegacion.addEventListener("keydown", (evento) => {
    const desplazamiento = { ArrowRight: 1, ArrowLeft: -1 }[evento.key];
    if (!desplazamiento) return;
    const indice = pestanas.indexOf(pestanaActiva());
    const siguiente = pestanas[(indice + desplazamiento + pestanas.length) % pestanas.length];
    mostrar(siguiente.dataset.nombre);
    siguiente.focus();
  });

  window.addEventListener("resize", () => moverIndicador(pestanaActiva()));
  document.fonts?.ready.then(() => moverIndicador(pestanaActiva()));

  mostrar(location.hash.slice(1), { desplazar: false });
  return { mostrar };
}
