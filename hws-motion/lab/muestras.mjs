// Ejemplo mínimo de cada módulo: sirve de vista en el Lab, de prueba y de código para copiar.
import { pulso } from "../core/core.mjs";
import { carrito, celebrar, tela, transformar } from "../signature/efectos.mjs";

export const html = (codigo) => { const t = document.createElement("template"); t.innerHTML = codigo; const f = document.createElement("div"); f.className = "escena"; f.append(t.content); return f; };
const color = (tono) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 3"><rect width="4" height="3" fill="${tono}"/></svg>`)}`;
const responde = (el, nombre, trabajo = () => Promise.resolve()) => el.addEventListener(`hm:${nombre}`, ({ detail }) => detail.responder(trabajo(detail)));
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

/** Cada muestra recibe `op(id)`, que entrega las opciones vigentes para los efectos sueltos. */
export const MUESTRAS = {
  pulso(op) { const e = html(`<button type="button" class="hm-boton">Guardar cambio</button>`); e.firstChild.onclick = () => pulso(e.firstChild, op("pulso")); return e; },
  respuesta: () => html(`<button type="button" class="hm-boton hm-boton--linea">Presióname</button>`),
  interruptor: () => html(`<label><input type="checkbox" role="switch" class="hm-interruptor" data-hm="interruptor"> Avisos</label>`),
  pestanas: () => html(`<div class="hm-pestanas" data-hm="pestanas"><div role="tablist" aria-label="Ejemplo"><button type="button" role="tab" id="t1" aria-controls="p1" aria-selected="true">Uno</button><button type="button" role="tab" id="t2" aria-controls="p2" aria-selected="false">Segundo largo</button></div><div role="tabpanel" id="p1" aria-labelledby="t1">Panel uno</div><div role="tabpanel" id="p2" aria-labelledby="t2" hidden>Panel dos</div></div>`),
  menu: () => html(`<button type="button" class="hm-boton hm-boton--linea" data-hm="menu" popovertarget="m1">Opciones</button><div id="m1" popover role="menu" aria-label="Opciones"><button type="button" role="menuitem">Editar</button><button type="button" role="menuitem">Compartir</button></div>`),
  esqueleto() {
    const e = html(`<div data-hm="esqueleto" aria-busy="false"><div class="molde" data-hm-molde aria-hidden="true"><span class="hm-hueso"></span><span class="hm-hueso"></span></div><div class="molde" data-hm-contenido><b>Contenido</b><span>Listo para leer</span></div></div><button type="button" class="hm-boton hm-boton--linea">Cargar</button>`);
    e.lastChild.onclick = async () => { e.firstChild.setAttribute("aria-busy", "true"); await espera(900); e.firstChild.setAttribute("aria-busy", "false"); };
    return e;
  },
  buscador() {
    const e = html(`<form role="search" class="hm-buscador" data-hm="buscador"><button type="button" aria-label="Buscar"><svg viewBox="0 0 24 24" width="22" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/></svg></button><div data-hm-campo><input type="search" aria-label="Buscar módulo"><ul data-hm-sugerencias></ul></div></form>`);
    responde(e.firstChild, "buscar", async ({ consulta }) => ["Menú", "Pestañas", "Galería"].filter((t) => t.toLowerCase().includes(consulta.toLowerCase())).map((texto) => ({ texto, url: "#modulos" })));
    e.firstChild.onsubmit = (ev) => ev.preventDefault();
    return e;
  },
  mantener() {
    const e = html(`<div id="borrable"><button type="button" class="hm-boton hm-boton--peligro" data-hm="mantener" data-hm-objetivo="borrable" data-hm-deshacer data-hm-pregunta="¿Eliminar el ejemplo?" data-hm-hecho="Ejemplo eliminado.">Eliminar</button></div>`);
    responde(e, "confirmar"); responde(e, "deshacer");
    return e;
  },
  progreso() {
    const e = html(`<button type="button" class="hm-boton" data-hm="progreso" data-hm-repetir>Enviar</button>`);
    responde(e, "enviar", async ({ avance }) => { for (const v of [.3, .6, 1]) { avance(v); await espera(200); } });
    return e;
  },
  inclinar: () => html(`<div class="hm-galeria" data-hm="inclinar tirar" role="region" aria-label="Galería" tabindex="0"><ul>${"<li></li>".repeat(7)}</ul></div>`),
  favorito() { const e = html(`<button type="button" data-hm="favorito" aria-pressed="false">Guardar</button>`); responde(e, "favorito"); return e; },
  iman: () => html(`<button type="button" class="hm-boton" data-hm="iman">Acción principal</button>`),
  trazo: () => html(`<svg data-hm="trazo" viewBox="0 0 160 80" width="200" fill="none" stroke="currentColor" stroke-width="2" role="img" aria-label="Esquema de ejemplo"><rect x="6" y="20" width="40" height="40"/><path d="M46 40h60"/><circle cx="126" cy="40" r="20"/></svg>`),
  transformar(op) {
    const e = html(`<button type="button" class="hm-boton hm-boton--linea">Abrir</button><div class="cuadro"></div>`);
    e.firstChild.onclick = () => transformar(e.querySelector(".cuadro"), () => { const c = e.querySelector(".cuadro"); c.style.width = c.style.width ? "" : "15rem"; return c; }, op("transformar"));
    return e;
  },
  carrito(op) {
    const e = html(`<img class="cuadro" src="${color("#b4552d")}" alt="Producto" width="144" height="96"><button type="button" class="hm-boton">Agregar</button><b>Carro: <span>0</span></b>`);
    e.children[1].onclick = () => { e.querySelector("span").textContent++; carrito(e.firstChild, e.lastChild, op("carrito")); };
    return e;
  },
  tela(op) {
    const e = html(`<div class="tela"><img src="${color("#c9b48c")}" alt="Color crudo"></div><button type="button" class="hm-boton hm-boton--linea">Cambiar color</button>`);
    let n = 0;
    e.lastChild.onclick = () => { const i = new Image(); i.src = color(["#b4552d", "#5f7a4c", "#c9b48c"][n++ % 3]); i.alt = "Otro color"; tela(e.firstChild, i, op("tela")); };
    return e;
  },
  celebrar(op) { const e = html(`<button type="button" class="hm-boton">Confirmar</button>`); e.firstChild.onclick = () => celebrar(e.firstChild, op("celebrar")); return e; },
};
