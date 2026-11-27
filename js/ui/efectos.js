const movimientoReducido = window.matchMedia("(prefers-reduced-motion: reduce)");

function crearOnda(boton, evento) {
  const rectangulo = boton.getBoundingClientRect();
  const tamano = Math.max(rectangulo.width, rectangulo.height) * 2;
  const onda = document.createElement("span");
  onda.className = "boton__onda";
  onda.style.setProperty("--tamano", `${tamano}px`);
  onda.style.setProperty("--x", `${evento.clientX - rectangulo.left}px`);
  onda.style.setProperty("--y", `${evento.clientY - rectangulo.top}px`);
  onda.addEventListener("animationend", () => onda.remove(), { once: true });
  boton.append(onda);
}

export function activarOndasEnBotones(raiz = document) {
  raiz.addEventListener("pointerdown", (evento) => {
    const boton = evento.target.closest(".boton, .chip, .pestana, .segmentado__opcion");
    if (!boton || boton.disabled || movimientoReducido.matches) return;
    crearOnda(boton, evento);
  });
}

export function conCarga(boton, tarea) {
  boton.disabled = true;
  boton.classList.add("boton--cargando");
  boton.setAttribute("aria-busy", "true");
  window.setTimeout(() => {
    try {
      tarea();
    } finally {
      boton.disabled = false;
      boton.classList.remove("boton--cargando");
      boton.removeAttribute("aria-busy");
    }
  }, 280);
}
