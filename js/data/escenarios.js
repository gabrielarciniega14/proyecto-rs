import { TIPOS_CANAL } from "../core/canal.js";

const error = (bloque, posicion, magnitud) => ({ bloque, posicion, tipo: "error", magnitud });
const hueco = (bloque, posicion) => ({ bloque, posicion, tipo: "hueco" });

const RAFAGA_DE_DIEZ = { longitud: 10, inicio: 13, efecto: "error" };

export const ESCENARIOS = {
  "hola-mundo": {
    frase: "HOLA MUNDO",
    canal: {
      tipo: TIPOS_CANAL.DIRIGIDO,
      intercalado: false,
      alteraciones: [
        error(2, 3, 4),
        error(4, 6, 2),
        hueco(5, 2),
        error(6, 2, 1),
        error(6, 5, 3),
        error(7, 1, 5),
        hueco(7, 4),
        error(9, 4, 6),
        hueco(10, 1),
        hueco(10, 5),
      ],
    },
  },
  borrados: {
    frase: "REED SOLOMON",
    canal: { tipo: TIPOS_CANAL.ALEATORIO, p: 0.04, q: 0.12, intercalado: false, semilla: "huecos" },
  },
  "rafaga-sin-intercalar": {
    frase: "HOLA MUNDO",
    canal: { tipo: TIPOS_CANAL.RAFAGA, rafaga: RAFAGA_DE_DIEZ, intercalado: false, semilla: "rafaga" },
  },
  "rafaga-intercalada": {
    frase: "HOLA MUNDO",
    canal: { tipo: TIPOS_CANAL.RAFAGA, rafaga: RAFAGA_DE_DIEZ, intercalado: true, semilla: "rafaga" },
  },
};
