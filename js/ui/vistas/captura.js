import {
  ALFABETO,
  letra_a_digitos,
  limpiarFrase,
  numeroDeSimbolo,
  validarFrase,
} from "../../core/alfabeto.js";
import { $, $$, h } from "../dom.js";
import { formatearVector, simboloVisible } from "../formato.js";

function fichaSimbolo(caracter) {
  const valido = ALFABETO.includes(caracter);
  return h(
    "div",
    { class: valido ? "ficha" : "ficha ficha--invalida" },
    h("span", { class: "ficha__simbolo" }, simboloVisible(caracter)),
    valido
      ? [
        h("span", { class: "ficha__dato" }, `n = ${numeroDeSimbolo(caracter)}`),
        h("span", { class: "ficha__digitos" }, formatearVector(letra_a_digitos(caracter))),
      ]
      : h("span", { class: "ficha__dato" }, "no válido"),
  );
}

function entradaAlfabeto(simbolo) {
  return h(
    "div",
    { class: "alfabeto__entrada" },
    h("span", { class: "alfabeto__simbolo" }, simboloVisible(simbolo)),
    h("span", { class: "alfabeto__numero" }, numeroDeSimbolo(simbolo)),
    h("span", { class: "alfabeto__digitos" }, formatearVector(letra_a_digitos(simbolo))),
  );
}

function mensajeDeValidacion({ frase, invalidos, valida }) {
  if (frase.length === 0) return { texto: "Escribe al menos un símbolo.", variante: "error" };
  if (!valida) {
    const lista = invalidos.map((caracter) => `«${caracter}»`).join(" ");
    return { texto: `Fuera del alfabeto: ${lista}. Sólo se aceptan las letras A–Z y el espacio.`, variante: "error" };
  }
  return { texto: `${frase.length} símbolos válidos: se enviarán ${frase.length} bloques.`, variante: "ok" };
}

export function montarCaptura({ alCambiar }) {
  const entrada = $("#entrada-frase");
  const aviso = $("#aviso-frase");
  const botonLimpiar = $("#boton-limpiar-frase");
  const mosaico = $("#mosaico-simbolos");

  $("#tabla-alfabeto").replaceChildren(...[...ALFABETO].map(entradaAlfabeto));

  function actualizar() {
    const validacion = validarFrase(entrada.value);
    const { texto, variante } = mensajeDeValidacion(validacion);
    aviso.textContent = texto;
    aviso.className = `aviso aviso--${variante}`;
    entrada.setAttribute("aria-invalid", String(!validacion.valida));
    botonLimpiar.hidden = validacion.invalidos.length === 0;
    mosaico.replaceChildren(...[...validacion.frase].map(fichaSimbolo));
    alCambiar(validacion.valida ? validacion.frase : null);
  }

  function establecerFrase(frase) {
    entrada.value = frase;
    actualizar();
  }

  entrada.addEventListener("input", actualizar);
  botonLimpiar.addEventListener("click", () => establecerFrase(limpiarFrase(entrada.value)));
  for (const chip of $$("[data-frase]")) {
    chip.addEventListener("click", () => establecerFrase(chip.dataset.frase));
  }

  actualizar();
  return { establecerFrase };
}
