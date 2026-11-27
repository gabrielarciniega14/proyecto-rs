export const ALFABETO = "ABCDEFGHIJKLMNOPQRSTUVWXYZ ";

const MAYOR_NUMERO = ALFABETO.length - 1;

export function numeroDeSimbolo(simbolo) {
  return ALFABETO.indexOf(simbolo);
}

function numeroADigitos(numero) {
  return [Math.floor(numero / 49), Math.floor(numero / 7) % 7, numero % 7];
}

function digitosANumero([m0, m1, m2]) {
  return 49 * m0 + 7 * m1 + m2;
}

export function letra_a_digitos(letra) {
  return numeroADigitos(numeroDeSimbolo(letra));
}

export function digitos_a_letra(digitos) {
  const numero = digitosANumero(digitos);
  const sospechoso = numero > MAYOR_NUMERO;
  return { numero, simbolo: sospechoso ? null : ALFABETO[numero], sospechoso };
}

export function validarFrase(texto) {
  const frase = texto.toUpperCase();
  const invalidos = [...new Set([...frase].filter((caracter) => !ALFABETO.includes(caracter)))];
  return { frase, invalidos, valida: frase.length > 0 && invalidos.length === 0 };
}

export function limpiarFrase(texto) {
  return [...texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase()]
    .filter((caracter) => ALFABETO.includes(caracter))
    .join("");
}
