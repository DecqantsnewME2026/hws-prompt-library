// Primitivas compartidas. Nacen de src/js/effects/kit.mjs de hwssoluciones.cl.

export const acotar = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));

/** Un paso de resorte amortiguado. estado: {x, v}. Devuelve true mientras se mueve. */
export function pasoResorte(estado, meta, dt, { rigidez = 170, amortiguacion = 26 } = {}) {
  const pasos = Math.max(1, Math.ceil(dt * 120)), h = dt / pasos;
  for (let i = 0; i < pasos; i++) {
    estado.v += (rigidez * (meta - estado.x) - amortiguacion * estado.v) * h;
    estado.x += estado.v * h;
  }
  if (Math.abs(meta - estado.x) < .005 && Math.abs(estado.v) < .05) { estado.x = meta; estado.v = 0; return false; }
  return true;
}

/** Resorte que solo pide cuadros mientras se mueve. */
export function resorte(inicial, pintar, opciones) {
  const estado = { x: inicial, v: 0 };
  let meta = inicial, id = 0, antes = 0;
  const cuadro = (t) => {
    const sigue = pasoResorte(estado, meta, Math.min((t - antes) / 1000, 1 / 30), opciones);
    antes = t;
    pintar(estado.x);
    id = sigue ? requestAnimationFrame(cuadro) : 0;
  };
  const parar = () => { cancelAnimationFrame(id); id = 0; };
  return {
    ir(valor) { meta = valor; if (!id) { antes = performance.now(); id = requestAnimationFrame(cuadro); } },
    fijar(valor) { parar(); meta = estado.x = valor; estado.v = 0; pintar(valor); },
    parar,
  };
}

/** Resistencia progresiva: por mucho que se tire, nunca pasa de `tope`. */
export const elastico = (exceso, tope = 28) => Math.sign(exceso) * tope * (1 - 1 / (Math.abs(exceso) / (tope * 2) + 1));

/** Junta los oyentes para poder desmontar un módulo de una vez. */
export function ambito() {
  const pendientes = [];
  return {
    en(objetivo, tipo, fn, opciones) { objetivo.addEventListener(tipo, fn, opciones); pendientes.push(() => objetivo.removeEventListener(tipo, fn, opciones)); },
    sumar(fn) { pendientes.push(fn); },
    cerrar() { pendientes.splice(0).reverse().forEach((fn) => fn()); },
  };
}

/** Pide al sitio que haga el trabajo real. Si nadie llama a `responder(promesa)` falla: nunca se muestra un éxito que no ocurrió. */
export async function pedir(el, nombre, datos = {}) {
  let trabajo;
  el.dispatchEvent(new CustomEvent(`hm:${nombre}`, { bubbles: true, detail: { ...datos, responder(promesa) { trabajo = promesa; } } }));
  if (trabajo === undefined) throw new Error(`Falta responder a hm:${nombre}`);
  return trabajo;
}

/** Zona que lee en voz alta los cambios de estado. */
export function anunciador(junto) {
  const zona = document.createElement("span");
  zona.className = "hm-sr";
  zona.setAttribute("role", "status");
  junto.after(zona);
  return { decir(texto) { zona.textContent = texto; }, quitar() { zona.remove(); } };
}

/** `baja` apaga los efectos exigentes. Solo usa señales del navegador, no identifica a la persona. */
export function capacidad(nav = globalThis.navigator ?? {}) {
  return nav.connection?.saveData || nav.deviceMemory <= 2 || nav.hardwareConcurrency <= 2 ? "baja" : "normal";
}

/** Pulso de confirmación (Esencial). Llamar cuando el cambio ya quedó guardado. */
export function pulso(el, { anima = true } = {}) {
  if (anima) el.animate({ scale: [1, 1.05, 1] }, { duration: 220, easing: "ease-out" });
}
