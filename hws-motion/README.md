# HWS Global Motion & Interaction Standard V3

Sistema de movimiento común para los sitios y sistemas de HWS. Sin dependencias: CSS, Web Animations y View Transitions.

## Antes de elegir una animación
1. ¿Qué plan contrató el cliente?
2. ¿Cuál es su rubro? Ver `configuration/industrias.mjs`.
3. ¿Qué problema de uso resuelve? Sin respuesta, no va.
4. ¿Qué se adapta a su marca?
5. ¿Qué módulo ya existe aquí o en el proyecto?
6. ¿Cumple accesibilidad y rendimiento?

Una animación principal por página. No se tocan portadas protegidas ni diseños aprobados.

## Planes
Son acumulativos y regulan solo el movimiento. Teclado, foco, errores, estados y función son iguales en todos.

| Código | Módulo | Desde | Se usa con |
|---|---|---|---|
| F01 | Confirmación con pulso | Esencial | `pulso()` |
| F02 | Respuesta inmediata | Esencial | clase `hm-boton` |
| P01 | Toggle Squash | Profesional | `data-hm="interruptor"` |
| P02 | Gliding Tab | Profesional | `data-hm="pestanas"` |
| P03 | Menu from the Button | Profesional | `data-hm="menu"` |
| P04 | Skeleton Handoff | Profesional | `data-hm="esqueleto"` |
| P05 | Search Unroll | Profesional | `data-hm="buscador"` |
| S01 | Hold to Delete / Hold to Confirm | Signature | `data-hm="mantener"` |
| S02 | Button to Progress | Signature | `data-hm="progreso"` |
| S03 | Drag Tilt | Signature | `data-hm="inclinar"` |
| S04 | Elastic Pull | Signature | `data-hm="tirar"` |
| S05 | Liquid Heart | Signature | `data-hm="favorito"` |
| S06 | Magnetic Button | Signature | `data-hm="iman"` |
| S07 | Diagrama que se dibuja | Signature | `data-hm="trazo"` |
| S08 | Shared Element Morphing | Signature | `transformar()` |
| S09 | Product-to-Cart Morph | Signature | `carrito()` |
| S10 | Fabric Motion | Signature | `tela()` |
| S11 | Efecto de marca | Signature | `celebrar()` |

Nombres comerciales: HWS Foundation Motion (Esencial), HWS Advanced Motion (Profesional) y HWS Signature Motion (Signature). En hwssoluciones.cl el tercer plan se llama Superior.

## Uso
```html
<link rel="stylesheet" href="hws-motion/hws-motion.css">
<button type="button" class="hm-boton" data-hm="progreso" data-hm-exito="Solicitud enviada">Enviar</button>
```
```js
import { iniciar } from "./hws-motion/index.mjs";
const motor = await iniciar(document.body, { plan: "signature", industria: "turismo", marca: { acento: "#7d3518" } });
boton.addEventListener("hm:enviar", ({ detail }) => detail.responder(fetch("/api/solicitud", opciones).then((r) => { if (!r.ok) throw new Error(); })));
```
- El HTML exacto de cada módulo está en el comentario de su archivo y, funcionando, en `lab/muestras.mjs`.
- `iniciar` descarga solo los módulos presentes en la página. `motor.cerrar()` los desmonta.
- Los controles deben estar **dentro** de la raíz que recibe `iniciar`.
- Los eventos `hm:confirmar`, `hm:deshacer`, `hm:enviar`, `hm:favorito` y `hm:buscar` exigen `detail.responder(promesa)`. Sin respuesta se muestra una falla, nunca un éxito inventado.
- El avance de S02 es el que informa el sitio. Sin dato, la barra es indeterminada.
- **Webpay:** animar antes de redirigir y dar éxito solo con la confirmación del servidor.
- Para fijar los módulos de un proyecto: `modulos: ["menu", "progreso"]`.
- React u otro framework: llamar a `iniciar` al montar y a `cerrar` al desmontar.

## Accesibilidad
- [ ] Todo se usa con teclado y con el foco a la vista
- [ ] Movimiento reducido probado, y la función completa
- [ ] Cada cambio se anuncia y no depende solo del color
- [ ] «Mantener» conserva su confirmación normal con clic, Enter o Espacio
- [ ] Contraste AA con los colores de la marca, en claro y oscuro
- [ ] Toques de 44 px o más

## Rendimiento
- [ ] Solo `transform`, `opacity`, `clip-path` o trazos. Excepción: S01 cierra la altura una vez, al eliminar
- [ ] Sin bucles, salvo una carga en curso
- [ ] Nada demora una acción ni la respuesta del servidor
- [ ] LCP, INP y CLS medidos en el proyecto. No se declaran sin medir

## Probar
- `node --test hws-motion/tests/motion.test.mjs`
- Servir el repositorio y abrir `hws-motion/tests/navegador.html`: el título termina en TODO OK
- `hws-motion/lab/`: Motion Lab. Interno, con `noindex`; no enlazarlo desde sitios públicos sin aprobación

Revisado el 2026-12-26 en Chromium, WebKit y Firefox de escritorio, más celular simulado. Pendiente: teléfonos reales y lector de pantalla.

## Mantener
Un proyecto copia `core`, `profesional`, `signature`, `configuration`, `index.mjs` y `hws-motion.css`. Los arreglos se hacen aquí y después se copian. No guardar aquí datos de clientes.
