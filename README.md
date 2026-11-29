# Transmisor Reed–Solomon RS(6, 3) sobre ℤ₇

Aplicación web que hace, frente al usuario, todo el recorrido de un mensaje protegido con el código de Reed–Solomon con parábolas: captura una frase, la codifica, la envía por un canal con ruido, muestra lo que llega, detecta y corrige con síndromes y reconstruye la frase.

Es HTML, CSS y JavaScript sin dependencias ni paso de compilación. La aritmética de ℤ₇, los síndromes y las decisiones del decodificador son código propio.

**Equipo:** Gabriel García Arciniega y Martín Camarillo Huitrón.

## Publicar en GitHub Pages

1. Crea un repositorio en GitHub y sube el contenido de esta carpeta tal cual (con `index.html` en la raíz).
2. En el repositorio, entra a **Settings → Pages**.
3. En **Build and deployment** elige **Deploy from a branch**, la rama `main` y la carpeta `/ (root)`. Guarda.
4. En uno o dos minutos la página queda en `https://<usuario>.github.io/<repositorio>/`.

El archivo `.nojekyll` evita que GitHub procese el sitio con Jekyll.

## Probarlo en tu computadora

Los módulos de JavaScript no se cargan abriendo `index.html` con doble clic (el navegador los bloquea en `file://`). Levanta un servidor local desde esta carpeta:

```bash
python -m http.server 8000
```

y abre `http://localhost:8000`.

## Qué hay en la página

| Pestaña | Contenido |
|---|---|
| Transmisión | Los seis pasos del pipeline: captura, codificación, canal (aleatorio, dirigido o ráfaga, con semilla), recibido, detección y corrección con reenvío, y decodificación. |
| Paso a paso | Un solo bloque con todas sus cuentas y su gráfica en la cuadrícula ℤ₇ × ℤ₇. |
| Casos de prueba | Los cuatro casos obligatorios de la sección 12.3 y casos con huecos y límites del algoritmo, comparados con el resultado esperado. |
| Estadística | Miles de letras al azar, clasificación en cuatro categorías, comparación con la binomial y curva de letras correctas contra p. |
| Aportación | Huecos (ramas B, C y D), intercalado contra ráfagas y visualizaciones, con su fundamento. |

## Estructura del código

```
index.html              estructura de la página
css/                    base, layout, componentes, vistas y animaciones
js/main.js              arranque: pestañas y vistas
js/core/                lógica pura, sin DOM
  z7.js                 aritmética módulo 7 e inversos
  alfabeto.js           letra ↔ número ↔ dígitos en base 7 (letra_a_digitos, digitos_a_letra)
  codigo.js             codificar, sindromes, mensaje
  decodificador.js      decodificar: ramas A, B, C y D de la sección 9
  lagrange.js           interpolación para tres huecos
  receptor.js           decodificar + mensaje + regla n > 26
  canal.js              canal: aleatorio, dirigido, ráfaga e intercalado
  rng.js                generador con semilla reproducible
  transmision.js        envío de una frase con reenvío de bloques rechazados
  estadistica.js        simulación de muchas letras y barrido de p
js/data/                casos de prueba y escenarios de ejemplo
js/ui/                  componentes de interfaz, gráficas y una vista por sección
```
