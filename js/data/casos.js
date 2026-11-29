const HUECO = null;

export const CASOS_OBLIGATORIOS = [
  {
    titulo: "Palabra código intacta",
    recibido: [1, 2, 3, 4, 5, 6],
    esperado: { sindromes: [0, 0, 0], accion: "acepta", palabra: [1, 2, 3, 4, 5, 6], simbolo: "H" },
  },
  {
    titulo: "Un error en la posición 3",
    recibido: [2, 4, 3, 1, 3, 5],
    esperado: { sindromes: [5, 1, 3], accion: "corrige", X: 3, E: 4, palabra: [2, 4, 6, 1, 3, 5], simbolo: "O" },
  },
  {
    titulo: "Un error en la posición 6",
    recibido: [0, 0, 0, 0, 0, 2],
    esperado: { sindromes: [5, 2, 5], accion: "corrige", X: 6, E: 2, palabra: [0, 0, 0, 0, 0, 0], simbolo: "A" },
  },
  {
    titulo: "Dos errores: la comprobación falla",
    recibido: [6, 2, 6, 0, 0, 4],
    esperado: { sindromes: [3, 2, 5], accion: "rechaza", motivo: "S₂X = 6 ≠ 5 = S₃" },
  },
];

export const CASOS_ADICIONALES = [
  {
    titulo: "Un hueco",
    origen: "Bloque 5 de «HOLA MUNDO»",
    recibido: [1, HUECO, 5, 1, 0, 2],
    esperado: { sindromes: [4, 1, 2], accion: "rellena", palabra: [1, 5, 5, 1, 0, 2], simbolo: " " },
  },
  {
    titulo: "Un hueco y un error",
    origen: "Bloque 7 de «HOLA MUNDO»",
    recibido: [6, 0, 4, HUECO, 6, 4],
    esperado: { sindromes: [2, 0, 6], accion: "rellena y corrige", X: 1, E: 5, palabra: [1, 0, 4, 6, 6, 4], simbolo: "U" },
  },
  {
    titulo: "Dos huecos",
    origen: "Bloque 10 de «HOLA MUNDO»",
    recibido: [HUECO, 4, 6, 1, HUECO, 5],
    esperado: { sindromes: [4, 0, 1], accion: "rellena", palabra: [2, 4, 6, 1, 3, 5], simbolo: "O" },
  },
  {
    titulo: "Tres huecos con Lagrange",
    origen: "Caso propio: la letra L con su primera mitad perdida",
    recibido: [HUECO, HUECO, HUECO, 5, 0, 3],
    esperado: { accion: "rellena", palabra: [5, 4, 4, 5, 0, 3], simbolo: "L" },
  },
  {
    titulo: "Dos huecos y un error",
    origen: "Sección 9.3, ejemplo C.2",
    recibido: [4, HUECO, 4, HUECO, 6, 2],
    esperado: { sindromes: [2, 3, 6], accion: "rechaza" },
  },
  {
    titulo: "Un hueco y dos errores",
    origen: "Sección 9.2, ejemplo B.3",
    recibido: [5, 5, HUECO, 3, 6, 6],
    esperado: { sindromes: [2, 5, 1], accion: "rechaza" },
  },
  {
    titulo: "Tres errores se corrigen mal",
    origen: "Sección 9.5: la regla n > 26 lo atrapa",
    recibido: [2, 3, 1, 3, 3, 5],
    esperado: { sindromes: [5, 4, 6], accion: "corrige", X: 5, E: 1, palabra: [2, 3, 1, 3, 2, 5], sospechoso: true },
  },
  {
    titulo: "Cuatro errores pasan sin ser vistos",
    origen: "Sección 9.5: la regla n > 26 lo atrapa",
    recibido: [1, 2, 0, 2, 1, 4],
    esperado: { sindromes: [0, 0, 0], accion: "acepta", palabra: [1, 2, 0, 2, 1, 4], sospechoso: true },
  },
  {
    titulo: "Cuatro errores: letra equivocada sin aviso",
    origen: "Caso propio: se envió A = (0, 0, 0, 0, 0, 0)",
    recibido: [2, 6, 5, 6, 0, 0],
    esperado: { sindromes: [4, 6, 2], accion: "corrige", X: 5, E: 5, palabra: [2, 6, 5, 6, 2, 0], simbolo: "I" },
  },
];
