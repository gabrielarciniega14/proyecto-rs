import { TIPOS_CANAL } from "../../core/canal.js";
import { semillaNueva } from "../../core/rng.js";
import { $, $$, h } from "../dom.js";
import { SUBINDICES } from "../formato.js";

function leerEntero(entrada, minimo, maximo, porDefecto) {
  const valor = Math.round(Number(entrada.value));
  if (entrada.value.trim() === "" || Number.isNaN(valor)) return porDefecto;
  return Math.min(Math.max(valor, minimo), maximo);
}

function actualizarDeslizador(entrada, salida) {
  const valor = Number(entrada.value);
  const progreso = ((valor - Number(entrada.min)) / (Number(entrada.max) - Number(entrada.min))) * 100;
  salida.textContent = valor.toFixed(2);
  entrada.style.setProperty("--progreso", `${progreso}%`);
}

function describirAlteracion({ bloque, posicion, tipo, magnitud }) {
  const accion = tipo === "hueco" ? "se pierde (hueco)" : `error +${magnitud}`;
  return `Bloque ${bloque} · c${SUBINDICES[posicion]} · ${accion}`;
}

export function montarControlesCanal() {
  const opcionesDeTipo = $$("[data-canal]");
  const paneles = $$("[data-opciones]");
  const deslizadores = [
    { entrada: $("#canal-p"), salida: $("#salida-p") },
    { entrada: $("#canal-q"), salida: $("#salida-q") },
  ];
  const editor = {
    bloque: $("#dirigido-bloque"),
    posicion: $("#dirigido-posicion"),
    tipo: $("#dirigido-tipo"),
    magnitud: $("#dirigido-magnitud"),
    lista: $("#lista-alteraciones"),
  };
  const rafaga = { longitud: $("#rafaga-longitud"), inicio: $("#rafaga-inicio"), efecto: $("#rafaga-efecto") };
  const entradaSemilla = $("#canal-semilla");
  const entradaIntentos = $("#canal-intentos");
  const interruptorIntercalado = $("#canal-intercalado");

  let tipoActual = TIPOS_CANAL.ALEATORIO;
  let alteraciones = [];
  let cantidadBloques = 0;

  function seleccionarTipo(tipo) {
    tipoActual = tipo;
    for (const opcion of opcionesDeTipo) {
      opcion.setAttribute("aria-checked", String(opcion.dataset.canal === tipo));
    }
    for (const panel of paneles) {
      panel.hidden = panel.dataset.opciones !== tipo;
    }
  }

  function quitarAlteracion(alteracion) {
    alteraciones = alteraciones.filter((otra) => otra !== alteracion);
    renderizarAlteraciones();
  }

  function renderizarAlteraciones() {
    if (alteraciones.length === 0) {
      editor.lista.replaceChildren(h("li", { class: "alteraciones__vacio" }, "Todavía no hay alteraciones: el canal dejará pasar todo intacto."));
      return;
    }
    editor.lista.replaceChildren(...alteraciones.map((alteracion) => h(
      "li",
      { class: alteracion.bloque > cantidadBloques ? "alteracion alteracion--inactiva" : "alteracion" },
      h("span", { class: `alteracion__marca alteracion__marca--${alteracion.tipo}`, "aria-hidden": "true" }),
      h("span", {}, describirAlteracion(alteracion)),
      alteracion.bloque > cantidadBloques ? h("span", { class: "alteracion__nota" }, "fuera de la frase") : null,
      h("button", {
        type: "button",
        class: "alteracion__quitar",
        "aria-label": `Quitar ${describirAlteracion(alteracion)}`,
        onclick: () => quitarAlteracion(alteracion),
      }, "×"),
    )));
  }

  function agregarAlteracion() {
    const nueva = {
      bloque: Number(editor.bloque.value),
      posicion: Number(editor.posicion.value),
      tipo: editor.tipo.value,
      magnitud: Number(editor.magnitud.value),
    };
    if (!nueva.bloque) return;
    alteraciones = [
      ...alteraciones.filter(({ bloque, posicion }) => bloque !== nueva.bloque || posicion !== nueva.posicion),
      nueva,
    ].sort((a, b) => a.bloque - b.bloque || a.posicion - b.posicion);
    renderizarAlteraciones();
  }

  function actualizarBloquesDisponibles(cantidad) {
    cantidadBloques = cantidad;
    const seleccionado = Number(editor.bloque.value) || 1;
    editor.bloque.replaceChildren(...Array.from({ length: cantidad }, (_, indice) => h("option", { value: indice + 1 }, indice + 1)));
    editor.bloque.value = String(Math.min(seleccionado, Math.max(cantidad, 1)));
    renderizarAlteraciones();
  }

  function leerConfiguracion() {
    return {
      tipo: tipoActual,
      p: Number(deslizadores[0].entrada.value),
      q: Number(deslizadores[1].entrada.value),
      alteraciones,
      rafaga: {
        longitud: leerEntero(rafaga.longitud, 1, 500, 6),
        inicio: leerEntero(rafaga.inicio, 1, 10000, null),
        efecto: rafaga.efecto.value,
      },
      semilla: entradaSemilla.value.trim() || "0",
      intercalado: interruptorIntercalado.checked,
      maxIntentos: leerEntero(entradaIntentos, 1, 10, 5),
    };
  }

  function establecer(configuracion) {
    if (configuracion.tipo) seleccionarTipo(configuracion.tipo);
    if (configuracion.p !== undefined) deslizadores[0].entrada.value = configuracion.p;
    if (configuracion.q !== undefined) deslizadores[1].entrada.value = configuracion.q;
    if (configuracion.alteraciones) alteraciones = [...configuracion.alteraciones];
    if (configuracion.rafaga) {
      rafaga.longitud.value = configuracion.rafaga.longitud;
      rafaga.inicio.value = configuracion.rafaga.inicio ?? "";
      rafaga.efecto.value = configuracion.rafaga.efecto;
    }
    if (configuracion.semilla !== undefined) entradaSemilla.value = configuracion.semilla;
    if (configuracion.intercalado !== undefined) interruptorIntercalado.checked = configuracion.intercalado;
    for (const { entrada, salida } of deslizadores) actualizarDeslizador(entrada, salida);
    renderizarAlteraciones();
  }

  for (const opcion of opcionesDeTipo) {
    opcion.addEventListener("click", () => seleccionarTipo(opcion.dataset.canal));
  }
  for (const { entrada, salida } of deslizadores) {
    entrada.addEventListener("input", () => actualizarDeslizador(entrada, salida));
    actualizarDeslizador(entrada, salida);
  }
  editor.tipo.addEventListener("change", () => {
    editor.magnitud.disabled = editor.tipo.value === "hueco";
  });
  $("#boton-agregar-alteracion").addEventListener("click", agregarAlteracion);
  $("#boton-nueva-semilla").addEventListener("click", () => {
    entradaSemilla.value = semillaNueva();
  });

  renderizarAlteraciones();
  return { leerConfiguracion, establecer, actualizarBloquesDisponibles };
}
