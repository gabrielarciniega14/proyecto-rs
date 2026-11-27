import { mod } from "../core/z7.js";
import { ACCIONES } from "../core/decodificador.js";

export const SUBINDICES = ["₀", "₁", "₂", "₃", "₄", "₅", "₆"];

export function formatearVector(valores) {
  return `(${valores.map((valor) => valor ?? "□").join(", ")})`;
}

export function formatearParabola([m0, m1, m2]) {
  const terminos = [
    m0 ? `${m0}` : null,
    m1 ? `${m1 === 1 ? "" : m1}x` : null,
    m2 ? `${m2 === 1 ? "" : m2}x²` : null,
  ].filter(Boolean);
  return terminos.length > 0 ? terminos.join(" + ") : "0";
}

export function simboloVisible(simbolo) {
  return simbolo === " " ? "␣" : simbolo;
}

export function porcentaje(fraccion) {
  const valor = fraccion * 100;
  return `${valor.toFixed(valor > 0 && valor < 1 ? 2 : 1)} %`;
}

export function entero(numero) {
  return numero < 0 ? `−${-numero}` : `${numero}`;
}

export function reducir(numero) {
  return mod(numero) === numero ? entero(numero) : `${entero(numero)} ≡ ${mod(numero)}`;
}

export function describirAlteraciones(alteraciones) {
  const descripciones = alteraciones.flatMap((alteracion, indice) => {
    if (!alteracion) return [];
    const posicion = indice + 1;
    return alteracion.tipo === "hueco" ? `hueco en ${posicion}` : `+${alteracion.magnitud} en ${posicion}`;
  });
  return descripciones.length > 0 ? descripciones.join(", ") : "nada";
}

const NOMBRES_MODIFICADOS = { T1: "T₁", T2: "T₂", T: "T" };

function describirRellenos(rellenos) {
  const etiqueta = rellenos.length === 1 ? "hueco" : "huecos";
  return `${etiqueta}: ${rellenos.map(({ posicion, valor }) => `c${SUBINDICES[posicion]} = ${valor}`).join(", ")}`;
}

export function resumirDecision(decodificacion) {
  const { rama, modificados, error, comprobacion, rellenos, accion, motivo } = decodificacion;
  const partes = [];
  if (rama === "D") partes.push("Lagrange");
  if (modificados) {
    partes.push(Object.entries(modificados).map(([nombre, valor]) => `${NOMBRES_MODIFICADOS[nombre]} = ${valor}`).join(", "));
  }
  if (error) partes.push(`X = ${error.X}, E = ${error.E}`);
  if (comprobacion) {
    partes.push(comprobacion.cumple ? `S₂X = ${comprobacion.S2X} = S₃ ✓` : `S₂X = ${comprobacion.S2X} ≠ ${comprobacion.S3} = S₃`);
  } else if (accion === ACCIONES.RECHAZA) {
    partes.push(motivo);
  }
  if (rellenos) partes.push(describirRellenos(rellenos));
  return partes.length > 0 ? partes.join(" · ") : "—";
}
