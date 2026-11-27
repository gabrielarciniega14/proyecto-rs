import { mod, potencia } from "./z7.js";

export const POSICIONES = [1, 2, 3, 4, 5, 6];

function evaluarParabola([m0, m1, m2], x) {
  return mod(m0 + m1 * x + m2 * x * x);
}

export function codificar(digitos) {
  return POSICIONES.map((x) => evaluarParabola(digitos, x));
}

function sumaPonderada(vector, exponente) {
  const terminos = POSICIONES.map((x, indice) => ({
    valor: vector[indice] ?? 0,
    peso: potencia(x, exponente),
  }));
  const sumaEntera = terminos.reduce((total, { valor, peso }) => total + valor * peso, 0);
  return { exponente, terminos, sumaEntera };
}

export function detalleSindrome(recibido, j) {
  const suma = sumaPonderada(recibido, j);
  return { ...suma, resultado: mod(suma.sumaEntera) };
}

export function sindromes(recibido) {
  return [1, 2, 3].map((j) => detalleSindrome(recibido, j).resultado);
}

// Proposición 2: m_ℓ = −Σ cₓ·x^(6−ℓ); para ℓ = 0 el peso es x⁶ = 1.
export function detalleCoeficiente(palabra, indice) {
  const suma = sumaPonderada(palabra, 6 - indice);
  return { ...suma, resultado: mod(-suma.sumaEntera) };
}

export function mensaje(palabra) {
  return [0, 1, 2].map((indice) => detalleCoeficiente(palabra, indice).resultado);
}
