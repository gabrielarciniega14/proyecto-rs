const P = 7;

export function mod(valor) {
  return ((valor % P) + P) % P;
}

export function potencia(base, exponente) {
  let resultado = 1;
  for (let paso = 0; paso < exponente; paso++) {
    resultado = mod(resultado * base);
  }
  return resultado;
}

export function inverso(valor) {
  const reducido = mod(valor);
  if (reducido === 0) {
    throw new RangeError("El 0 no tiene inverso en ℤ7.");
  }
  // Pequeño teorema de Fermat: a⁶ = 1 en ℤ7, así que a⁻¹ = a⁵.
  return potencia(reducido, P - 2);
}

export function dividir(dividendo, divisor) {
  return mod(dividendo * inverso(divisor));
}
