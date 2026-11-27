import { dividir, mod } from "./z7.js";
import { POSICIONES, sindromes } from "./codigo.js";
import { interpolar } from "./lagrange.js";

export const ACCIONES = Object.freeze({
  ACEPTA: "acepta",
  CORRIGE: "corrige",
  RELLENA: "rellena",
  RELLENA_Y_CORRIGE: "rellena y corrige",
  RECHAZA: "rechaza",
});

function posicionesDeHuecos(recibido) {
  return POSICIONES.filter((x) => recibido[x - 1] === null);
}

function conValores(vector, cambios) {
  const copia = [...vector];
  for (const { posicion, valor } of cambios) {
    copia[posicion - 1] = valor;
  }
  return copia;
}

function rellenoDeHueco(posicion, v) {
  return { posicion, v, valor: mod(-v) };
}

function correccionDeError(contexto, X, E) {
  return { posicion: X, valor: mod(contexto.conCeros[X - 1] - E) };
}

function conPalabra(contexto, datos) {
  return { ...contexto, ...datos, sindromesFinales: sindromes(datos.palabra) };
}

function rechazar(contexto, motivo, datos = {}) {
  return { ...contexto, ...datos, accion: ACCIONES.RECHAZA, motivo, palabra: null };
}

function ramaSinHuecos(contexto) {
  const [S1, S2, S3] = contexto.sindromes;
  if (S1 === 0 && S2 === 0 && S3 === 0) {
    return conPalabra(contexto, { accion: ACCIONES.ACEPTA, palabra: [...contexto.conCeros] });
  }
  if (S1 === 0 || S2 === 0) {
    return rechazar(contexto, S1 === 0 ? "S₁ = 0" : "S₂ = 0");
  }
  const X = dividir(S2, S1);
  const E = dividir(S1 * S1, S2);
  const S2X = mod(S2 * X);
  const comprobacion = { S2X, S3, cumple: S2X === S3 };
  if (!comprobacion.cumple) {
    return rechazar(contexto, `S₂X = ${S2X} ≠ ${S3} = S₃`, { error: { X, E }, comprobacion });
  }
  return conPalabra(contexto, {
    accion: ACCIONES.CORRIGE,
    error: { X, E },
    comprobacion,
    palabra: conValores(contexto.conCeros, [correccionDeError(contexto, X, E)]),
  });
}

function ramaUnHueco(contexto) {
  const [u] = contexto.huecos;
  const [S1, S2, S3] = contexto.sindromes;
  const modificados = { T1: mod(S2 - u * S1), T2: mod(S3 - u * S2) };
  const { T1, T2 } = modificados;

  if (T1 === 0 && T2 === 0) {
    const relleno = rellenoDeHueco(u, dividir(S1, u));
    return conPalabra(contexto, {
      accion: ACCIONES.RELLENA,
      modificados,
      rellenos: [relleno],
      palabra: conValores(contexto.conCeros, [relleno]),
    });
  }
  if (T1 === 0 || T2 === 0) {
    return rechazar(contexto, `sólo ${T1 === 0 ? "T₁" : "T₂"} = 0`, { modificados });
  }

  const X = dividir(T2, T1);
  if (X === u) {
    return rechazar(contexto, `X = ${X} es el hueco`, { modificados, posicionPropuesta: X });
  }
  const E = dividir(T1, X * (X - u));
  const relleno = rellenoDeHueco(u, dividir(S1 - E * X, u));
  return conPalabra(contexto, {
    accion: ACCIONES.RELLENA_Y_CORRIGE,
    modificados,
    error: { X, E },
    rellenos: [relleno],
    palabra: conValores(contexto.conCeros, [relleno, correccionDeError(contexto, X, E)]),
  });
}

function ramaDosHuecos(contexto) {
  const [u1, u2] = contexto.huecos;
  const [S1, S2, S3] = contexto.sindromes;
  const T = mod(S3 - (u1 + u2) * S2 + u1 * u2 * S1);
  if (T !== 0) {
    return rechazar(contexto, `T = ${T} ≠ 0`, { modificados: { T } });
  }
  const v2 = dividir(S2 - u1 * S1, u2 * (u2 - u1));
  const v1 = dividir(S1 - u2 * v2, u1);
  const rellenos = [rellenoDeHueco(u1, v1), rellenoDeHueco(u2, v2)];
  return conPalabra(contexto, {
    accion: ACCIONES.RELLENA,
    modificados: { T },
    rellenos,
    palabra: conValores(contexto.conCeros, rellenos),
  });
}

function ramaTresHuecos(contexto) {
  const conocidos = POSICIONES
    .filter((x) => !contexto.huecos.includes(x))
    .map((x) => ({ x, y: contexto.recibido[x - 1] }));
  const rellenos = contexto.huecos.map((posicion) => ({ posicion, valor: interpolar(conocidos, posicion) }));
  return conPalabra(contexto, {
    accion: ACCIONES.RELLENA,
    rellenos,
    palabra: conValores(contexto.conCeros, rellenos),
  });
}

const RAMAS = [
  { nombre: "A", resolver: ramaSinHuecos },
  { nombre: "B", resolver: ramaUnHueco },
  { nombre: "C", resolver: ramaDosHuecos },
  { nombre: "D", resolver: ramaTresHuecos },
];

export function decodificar(recibido) {
  const huecos = posicionesDeHuecos(recibido);
  const conCeros = recibido.map((valor) => valor ?? 0);
  const contexto = { recibido, huecos, conCeros, sindromes: sindromes(conCeros), rama: null };
  if (huecos.length >= RAMAS.length) {
    return rechazar(contexto, `${huecos.length} huecos`);
  }
  const rama = RAMAS[huecos.length];
  return rama.resolver({ ...contexto, rama: rama.nombre });
}
