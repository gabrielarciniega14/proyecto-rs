import { ESCENARIOS } from "./data/escenarios.js";
import { $ } from "./ui/dom.js";
import { activarOndasEnBotones } from "./ui/efectos.js";
import { iniciarPestanas } from "./ui/pestanas.js";
import { montarCasosDePrueba } from "./ui/vistas/casos-prueba.js";
import { montarEstadistica } from "./ui/vistas/estadistica.js";
import { montarPasoAPaso } from "./ui/vistas/paso-a-paso.js";
import { montarTransmision } from "./ui/vistas/transmision.js";

const pestanas = iniciarPestanas($(".pestanas"));
const pasoAPaso = montarPasoAPaso();

function abrirPasoAPaso(recibido, titulo) {
  pestanas.mostrar("paso-a-paso");
  pasoAPaso.cargar(recibido, titulo);
}

const transmision = montarTransmision({ alPedirCuentas: abrirPasoAPaso });
montarCasosDePrueba({ alPedirCuentas: abrirPasoAPaso });
montarEstadistica();
activarOndasEnBotones(document);

document.addEventListener("click", (evento) => {
  const disparador = evento.target.closest("[data-escenario], [data-ir]");
  if (!disparador) return;
  evento.preventDefault();
  if (disparador.dataset.escenario) {
    pestanas.mostrar("transmision", { desplazar: false });
    transmision.cargarEscenario(ESCENARIOS[disparador.dataset.escenario]);
  } else {
    pestanas.mostrar(disparador.dataset.ir);
  }
});
