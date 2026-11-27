import { inverso, mod } from "../core/z7.js";
import { POSICIONES, detalleCoeficiente, detalleSindrome } from "../core/codigo.js";
import { ACCIONES } from "../core/decodificador.js";
import { basesLagrange, denominadorLagrange } from "../core/lagrange.js";
import { recibirBloque } from "../core/receptor.js";
import { SUBINDICES, entero, formatearVector, reducir, simboloVisible } from "./formato.js";

const texto = (contenido) => ({ tipo: "texto", contenido });
const cuenta = (contenido) => ({ tipo: "cuenta", contenido });

function cuentaCociente({ nombre, formula, numerador, divisor, desarrollo }) {
  const reducido = mod(numerador);
  const inv = inverso(divisor);
  let resultado = `${nombre} = ${formula}`;
  if (desarrollo) resultado += ` = ${desarrollo} · ${divisor}⁻¹`;
  resultado += ` = ${entero(numerador)} · ${divisor}⁻¹`;
  resultado += reducido === numerador ? ` = ${reducido} · ${inv}` : ` ≡ ${reducido} · ${inv}`;
  return `${resultado} = ${reducir(reducido * inv)}`;
}

function cuentaSumaPonderada(nombre, { terminos, sumaEntera }, negada = false) {
  const productos = terminos.map(({ valor, peso }) => `${valor}·${peso}`).join(" + ");
  const valores = terminos.map(({ valor, peso }) => valor * peso).join(" + ");
  if (negada) return `${nombre} = −(${productos}) = −(${valores}) = ${reducir(-sumaEntera)}`;
  return `${nombre} = ${productos} = ${valores} = ${reducir(sumaEntera)}`;
}

function lineaCorreccion({ conCeros }, { X, E }) {
  const recibido = conCeros[X - 1];
  return cuenta(`c${SUBINDICES[X]} = r${SUBINDICES[X]} − E = ${recibido} − ${E} = ${reducir(recibido - E)}`);
}

function lineaHueco({ posicion, v }) {
  return cuenta(`hueco en x = ${posicion}: c${SUBINDICES[posicion]} = −v = ${reducir(-v)}`);
}

function pasoHuecos(decodificacion) {
  const { huecos, conCeros } = decodificacion;
  const f = huecos.length;
  const lineas = [texto(f === 0
    ? "f = 0: no hay huecos, se usa la rama A."
    : `f = ${f}: ${f === 1 ? "hay un hueco en la posición" : "hay huecos en las posiciones"} ${huecos.join(", ")}.`)];
  if (f >= 1 && f <= 2) lineas.push(texto("Se pone 0 en cada hueco y se sigue:"), cuenta(`r con ceros = ${formatearVector(conCeros)}`));
  if (f === 3) lineas.push(texto("Con tres huecos se rellena con Lagrange y se pasa al paso 4: no queda ecuación para comprobar."));
  if (f >= 4) lineas.push(texto("Quedan menos de tres valores conocidos: por ellos pasan varias parábolas y no se puede reconstruir."));
  return { numero: "0", titulo: "Contar huecos", lineas };
}

function pasoSindromes(decodificacion) {
  const lineas = [1, 2, 3].map((j) => cuenta(cuentaSumaPonderada(`S${SUBINDICES[j]}`, detalleSindrome(decodificacion.conCeros, j))));
  const todosCero = decodificacion.sindromes.every((valor) => valor === 0);
  lineas.push(texto(todosCero
    ? "Los tres síndromes son cero."
    : "Algún síndrome es distinto de cero: algo cambió en el camino (o hay huecos por rellenar)."));
  return { numero: "1", titulo: "Detectar: síndromes Sⱼ = Σ rₓ·xʲ", lineas };
}

function lineasRamaA(decodificacion) {
  const [S1, S2, S3] = decodificacion.sindromes;
  if (decodificacion.accion === ACCIONES.ACEPTA) {
    return [texto("S₁ = S₂ = S₃ = 0: la palabra llegó sin error y se acepta tal como está.")];
  }
  if (S1 === 0 || S2 === 0) {
    const nulo = S1 === 0 ? "S₁" : "S₂";
    return [texto(`${nulo} = 0 pero no todos los síndromes son cero. Con un solo error de tamaño E en X serían S₁ = E·X ≠ 0 y S₂ = E·X² ≠ 0: hubo dos o más errores.`)];
  }
  const { X, E } = decodificacion.error;
  const { cumple } = decodificacion.comprobacion;
  const lineas = [
    cuenta(cuentaCociente({ nombre: "X", formula: "S₂ · S₁⁻¹", numerador: S2, divisor: S1 })),
    cuenta(cuentaCociente({ nombre: "E", formula: "S₁² · S₂⁻¹", numerador: S1 * S1, divisor: S2 })),
    cuenta(cumple
      ? `S₂ · X = ${S2} · ${X} = ${reducir(S2 * X)} = S₃ ✓`
      : `S₂ · X = ${S2} · ${X} = ${reducir(S2 * X)} ≠ ${S3} = S₃ ✕`),
  ];
  if (!cumple) {
    lineas.push(texto("La comprobación falla: no fue un solo error. «Corregir» aquí entregaría una letra equivocada."));
  } else {
    lineas.push(texto(`La comprobación pasa: un error de tamaño ${E} en la posición ${X}. Se corrige restando:`), lineaCorreccion(decodificacion, { X, E }));
  }
  return lineas;
}

function lineasRamaB(decodificacion) {
  const [u] = decodificacion.huecos;
  const [S1, S2, S3] = decodificacion.sindromes;
  const { T1, T2 } = decodificacion.modificados;
  const lineas = [
    cuenta(`T₁ = S₂ − u·S₁ = ${S2} − ${u}·${S1} = ${reducir(S2 - u * S1)}`),
    cuenta(`T₂ = S₃ − u·S₂ = ${S3} − ${u}·${S2} = ${reducir(S3 - u * S2)}`),
  ];
  if (decodificacion.accion === ACCIONES.RELLENA) {
    return [
      ...lineas,
      texto("T₁ = T₂ = 0: no hubo error, sólo el hueco."),
      cuenta(cuentaCociente({ nombre: "v", formula: "S₁ · u⁻¹", numerador: S1, divisor: u })),
      lineaHueco(decodificacion.rellenos[0]),
    ];
  }
  if (T1 === 0 || T2 === 0) {
    return [...lineas, texto("Sólo uno de T₁, T₂ es cero. Con un hueco y un solo error ambos serían distintos de cero: hubo más errores.")];
  }
  if (decodificacion.accion === ACCIONES.RECHAZA) {
    return [
      ...lineas,
      cuenta(cuentaCociente({ nombre: "X", formula: "T₂ · T₁⁻¹", numerador: T2, divisor: T1 })),
      texto("La posición propuesta coincide con el hueco: no corresponde a un solo error."),
    ];
  }
  const { X, E } = decodificacion.error;
  return [
    ...lineas,
    texto("T₁ y T₂ son distintos de cero: además del hueco hay un error."),
    cuenta(cuentaCociente({ nombre: "X", formula: "T₂ · T₁⁻¹", numerador: T2, divisor: T1 })),
    cuenta(`X(X − u) = ${X}·(${X} − ${u}) = ${X}·${entero(X - u)} = ${reducir(X * (X - u))}`),
    cuenta(cuentaCociente({ nombre: "E", formula: "T₁ · (X(X − u))⁻¹", numerador: T1, divisor: mod(X * (X - u)) })),
    cuenta(cuentaCociente({ nombre: "v", formula: "(S₁ − E·X) · u⁻¹", desarrollo: `(${S1} − ${E}·${X})`, numerador: S1 - E * X, divisor: u })),
    lineaHueco(decodificacion.rellenos[0]),
    lineaCorreccion(decodificacion, { X, E }),
  ];
}

function lineasRamaC(decodificacion) {
  const [u1, u2] = decodificacion.huecos;
  const [S1, S2, S3] = decodificacion.sindromes;
  const lineas = [
    cuenta(`T = S₃ − (u₁ + u₂)·S₂ + u₁u₂·S₁ = ${S3} − ${u1 + u2}·${S2} + ${u1 * u2}·${S1} = ${reducir(S3 - (u1 + u2) * S2 + u1 * u2 * S1)}`),
  ];
  if (decodificacion.accion === ACCIONES.RECHAZA) {
    return [...lineas, texto("T ≠ 0: además de los dos huecos hubo al menos un error. Con dos huecos se detecta, pero no se puede corregir.")];
  }
  const [primero, segundo] = decodificacion.rellenos;
  return [
    ...lineas,
    texto("T = 0: no hubo error; sólo hay que rellenar."),
    cuenta(`u₂(u₂ − u₁) = ${u2}·(${u2} − ${u1}) = ${reducir(u2 * (u2 - u1))}`),
    cuenta(cuentaCociente({
      nombre: "v₂",
      formula: "(S₂ − u₁·S₁) · (u₂(u₂ − u₁))⁻¹",
      desarrollo: `(${S2} − ${u1}·${S1})`,
      numerador: S2 - u1 * S1,
      divisor: mod(u2 * (u2 - u1)),
    })),
    cuenta(cuentaCociente({
      nombre: "v₁",
      formula: "(S₁ − u₂·v₂) · u₁⁻¹",
      desarrollo: `(${S1} − ${u2}·${segundo.v})`,
      numerador: S1 - u2 * segundo.v,
      divisor: u1,
    })),
    lineaHueco(primero),
    lineaHueco(segundo),
  ];
}

function lineasRamaD(decodificacion) {
  const conocidos = POSICIONES
    .filter((x) => !decodificacion.huecos.includes(x))
    .map((x) => ({ x, y: decodificacion.recibido[x - 1] }));
  const lineas = [texto(`Se conocen ${conocidos.map(({ x, y }) => `c${SUBINDICES[x]} = ${y}`).join(", ")}: tres puntos fijan la parábola.`)];
  for (const punto of conocidos) {
    const factores = conocidos.filter((otro) => otro !== punto).map((otro) => `(${punto.x} − ${otro.x})`).join("");
    const denominador = denominadorLagrange(punto, conocidos);
    lineas.push(cuenta(`denominador de L${SUBINDICES[punto.x]}: ${factores} = ${reducir(denominador)}, inverso ${inverso(denominador)}`));
  }
  for (const posicion of decodificacion.huecos) {
    const bases = basesLagrange(conocidos, posicion);
    const terminos = conocidos.map(({ y }, indice) => `${y}·${bases[indice]}`).join(" + ");
    const suma = conocidos.reduce((total, { y }, indice) => total + y * bases[indice], 0);
    lineas.push(cuenta(`c${SUBINDICES[posicion]} = Σ cᵢ·Lᵢ(${posicion}) = ${terminos} = ${reducir(suma)}`));
  }
  return lineas;
}

const LINEAS_POR_RAMA = { A: lineasRamaA, B: lineasRamaB, C: lineasRamaC, D: lineasRamaD };

function pasoDecision(decodificacion) {
  return {
    numero: "2",
    titulo: `Decidir y corregir · rama ${decodificacion.rama}`,
    lineas: LINEAS_POR_RAMA[decodificacion.rama](decodificacion),
    accion: decodificacion.accion,
  };
}

function pasoComprobar(decodificacion) {
  const lineas = [cuenta(`síndromes de ${formatearVector(decodificacion.palabra)} = ${formatearVector(decodificacion.sindromesFinales)} ✓`)];
  lineas.push(texto(decodificacion.rama === "D"
    ? "Con tres huecos los síndromes salen cero por construcción: si un valor conocido traía error, el receptor no puede saberlo."
    : "La palabra entregada es palabra código: las cuentas fueron correctas."));
  return { numero: "3", titulo: "Comprobar las cuentas", lineas };
}

function pasoMensaje(palabra) {
  const nombresDePeso = ["x⁶ = 1", "x⁵", "x⁴"];
  return {
    numero: "4",
    titulo: "Recuperar el mensaje (Proposición 2)",
    lineas: [
      texto("m₀ = −Σcₓ, m₁ = −Σcₓx⁵, m₂ = −Σcₓx⁴, con los pesos de la tabla de potencias."),
      ...[0, 1, 2].map((indice) => cuenta(`${cuentaSumaPonderada(`m${SUBINDICES[indice]}`, detalleCoeficiente(palabra, indice), true)}   (pesos ${nombresDePeso[indice]})`)),
    ],
  };
}

function pasoSimbolo({ digitos, letra }) {
  const [m0, m1, m2] = digitos;
  const lineas = [cuenta(`n = 49·${m0} + 7·${m1} + ${m2} = ${letra.numero}`)];
  lineas.push(texto(letra.sospechoso
    ? `n = ${letra.numero} > 26: ningún símbolo usa ese número. El bloque es sospechoso y se pide reenvío.`
    : `n = ${letra.numero} corresponde al símbolo «${simboloVisible(letra.simbolo)}».`));
  return { numero: "5", titulo: "Decodificar el símbolo", lineas, simbolo: letra.sospechoso ? null : letra.simbolo };
}

function pasoRechazo() {
  return {
    numero: "✕",
    titulo: "Rechazar",
    lineas: [texto("Hubo más errores de los que el código puede corregir: se avisa, no se entrega letra y se pide el reenvío del bloque.")],
    accion: ACCIONES.RECHAZA,
  };
}

export function explicarRecepcion(recibido) {
  const recepcion = recibirBloque(recibido);
  const { decodificacion } = recepcion;
  const f = decodificacion.huecos.length;
  const pasos = [pasoHuecos(decodificacion)];

  if (f <= 2) pasos.push(pasoSindromes(decodificacion));
  if (f <= 3) pasos.push(pasoDecision(decodificacion));
  if (decodificacion.accion === ACCIONES.RECHAZA) {
    pasos.push(pasoRechazo());
    return { recepcion, pasos };
  }
  pasos.push(pasoComprobar(decodificacion), pasoMensaje(decodificacion.palabra), pasoSimbolo(recepcion));
  return { recepcion, pasos };
}
