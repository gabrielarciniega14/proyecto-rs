const ESPACIO_SVG = "http://www.w3.org/2000/svg";

function asignarPropiedades(elemento, propiedades) {
  for (const [clave, valor] of Object.entries(propiedades)) {
    if (valor === null || valor === undefined || valor === false) continue;
    if (clave === "style" && typeof valor === "object") {
      for (const [propiedad, valorEstilo] of Object.entries(valor)) {
        elemento.style.setProperty(propiedad, valorEstilo);
      }
    } else if (clave === "dataset") {
      Object.assign(elemento.dataset, valor);
    } else if (clave.startsWith("on") && typeof valor === "function") {
      elemento.addEventListener(clave.slice(2), valor);
    } else {
      elemento.setAttribute(clave, valor === true ? "" : String(valor));
    }
  }
}

function agregarHijos(elemento, hijos) {
  for (const hijo of hijos.flat(Infinity)) {
    if (hijo === null || hijo === undefined || hijo === false) continue;
    elemento.append(hijo instanceof Node ? hijo : String(hijo));
  }
}

export function h(etiqueta, propiedades = {}, ...hijos) {
  const elemento = document.createElement(etiqueta);
  asignarPropiedades(elemento, propiedades ?? {});
  agregarHijos(elemento, hijos);
  return elemento;
}

export function svg(etiqueta, propiedades = {}, ...hijos) {
  const elemento = document.createElementNS(ESPACIO_SVG, etiqueta);
  asignarPropiedades(elemento, propiedades ?? {});
  agregarHijos(elemento, hijos);
  return elemento;
}

export function $(selector, raiz = document) {
  return raiz.querySelector(selector);
}

export function $$(selector, raiz = document) {
  return [...raiz.querySelectorAll(selector)];
}
