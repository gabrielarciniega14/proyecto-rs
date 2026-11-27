import { dividir, mod } from "./z7.js";

export function denominadorLagrange(punto, puntos) {
  return puntos
    .filter((otro) => otro !== punto)
    .reduce((producto, otro) => producto * (punto.x - otro.x), 1);
}

export function basesLagrange(puntos, x) {
  return puntos.map((punto) => {
    const numerador = puntos
      .filter((otro) => otro !== punto)
      .reduce((producto, otro) => producto * (x - otro.x), 1);
    return dividir(numerador, denominadorLagrange(punto, puntos));
  });
}

export function interpolar(puntos, x) {
  const bases = basesLagrange(puntos, x);
  return mod(puntos.reduce((total, punto, indice) => total + punto.y * bases[indice], 0));
}
