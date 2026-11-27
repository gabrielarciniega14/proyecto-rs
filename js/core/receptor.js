import { digitos_a_letra } from "./alfabeto.js";
import { mensaje } from "./codigo.js";
import { ACCIONES, decodificar } from "./decodificador.js";

export function recibirBloque(recibido) {
  const decodificacion = decodificar(recibido);
  if (decodificacion.accion === ACCIONES.RECHAZA) {
    return { decodificacion, digitos: null, letra: null, entregado: false, sospechoso: false };
  }
  const digitos = mensaje(decodificacion.palabra);
  const letra = digitos_a_letra(digitos);
  return { decodificacion, digitos, letra, entregado: !letra.sospechoso, sospechoso: letra.sospechoso };
}

export function leerSinCorregir(recibido) {
  const digitos = mensaje(recibido.map((valor) => valor ?? 0));
  return { digitos, letra: digitos_a_letra(digitos) };
}
