import { prepararBloques, transmitir } from "../../core/transmision.js";
import { $, $$ } from "../dom.js";
import { estadoVacio } from "../componentes.js";
import { conCarga } from "../efectos.js";
import { montarCaptura } from "./captura.js";
import { renderizarCodificacion } from "./codificacion.js";
import { montarControlesCanal } from "./controles-canal.js";
import { renderizarCorreccion } from "./correccion.js";
import { renderizarDecodificacion } from "./decodificacion.js";
import { renderizarRecibido } from "./recibido.js";

const MENSAJE_PENDIENTE = "Pulsa «Transmitir» en el paso 3 para ver lo que llega.";
const ETAPAS_ANTES_DEL_ENVIO = ["captura", "codificar", "canal"];
const ETAPAS_DESPUES_DEL_ENVIO = ["recibido", "correccion", "decodificacion"];

export function montarTransmision({ alPedirCuentas }) {
  const contenedores = {
    codificacion: $("#codificacion"),
    recibido: $("#recibido"),
    correccion: $("#correccion"),
    decodificacion: $("#decodificacion"),
  };
  const pasosDelPipeline = $$("[data-etapa]");
  const botonTransmitir = $("#boton-transmitir");
  const controles = montarControlesCanal();
  let fraseActual = null;

  function marcarPipeline(etapasListas) {
    for (const paso of pasosDelPipeline) {
      paso.classList.toggle("pipeline__paso--listo", etapasListas.includes(paso.dataset.etapa));
    }
  }

  function reiniciarResultados() {
    for (const etapa of ETAPAS_DESPUES_DEL_ENVIO) {
      contenedores[etapa].replaceChildren(estadoVacio(MENSAJE_PENDIENTE));
    }
    marcarPipeline(fraseActual ? ETAPAS_ANTES_DEL_ENVIO : []);
  }

  function alCambiarFrase(frase) {
    fraseActual = frase;
    const bloques = frase ? prepararBloques(frase) : [];
    renderizarCodificacion(contenedores.codificacion, bloques);
    controles.actualizarBloquesDisponibles(bloques.length);
    botonTransmitir.disabled = !frase;
    reiniciarResultados();
  }

  function transmitirFrase() {
    if (!fraseActual) return;
    const resultado = transmitir(fraseActual, controles.leerConfiguracion());
    renderizarRecibido(contenedores.recibido, resultado);
    renderizarCorreccion(contenedores.correccion, resultado, alPedirCuentas);
    renderizarDecodificacion(contenedores.decodificacion, resultado);
    marcarPipeline([...ETAPAS_ANTES_DEL_ENVIO, ...ETAPAS_DESPUES_DEL_ENVIO]);
    $("#etapa-recibido").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const captura = montarCaptura({ alCambiar: alCambiarFrase });
  botonTransmitir.addEventListener("click", () => conCarga(botonTransmitir, transmitirFrase));

  return {
    cargarEscenario({ frase, canal }) {
      captura.establecerFrase(frase);
      controles.establecer(canal);
      conCarga(botonTransmitir, transmitirFrase);
    },
  };
}
