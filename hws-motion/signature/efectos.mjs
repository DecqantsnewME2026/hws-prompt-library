// Efectos que el sitio llama cuando el resultado ya es real.
import { pulso } from "../core/core.mjs";

/**
 * S08. Une la tarjeta con su detalle. `cambiar` modifica la página y devuelve el elemento de llegada.
 * Donde no hay View Transitions el cambio es inmediato.
 */
export async function transformar(origen, cambiar, { anima = true } = {}) {
  if (!anima || !document.startViewTransition) return void await cambiar();
  let llegada;
  origen.style.viewTransitionName = "hm-elemento";
  const paso = document.startViewTransition(async () => {
    origen.style.viewTransitionName = "";
    llegada = await cambiar();
    if (llegada) llegada.style.viewTransitionName = "hm-elemento";
  });
  await paso.updateCallbackDone;
  await paso.finished.catch(() => {});
  if (llegada) llegada.style.viewTransitionName = "";
}

/** S09. Llamar solo cuando el producto ya quedó en el carro. */
export async function carrito(imagen, carro, { anima = true } = {}) {
  if (!anima) return;
  const a = imagen.getBoundingClientRect(), b = carro.getBoundingClientRect(), copia = imagen.cloneNode(true);
  copia.removeAttribute("id");
  copia.setAttribute("aria-hidden", "true");
  Object.assign(copia.style, { position: "fixed", left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px`, margin: 0, pointerEvents: "none", zIndex: 999 });
  document.body.append(copia);
  const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
  await copia.animate([
    { transform: "none", opacity: 1 },
    { transform: `translate(${dx * .55}px, ${dy * .55 - 36}px) scale(.55)`, opacity: 1, offset: .55 },
    { transform: `translate(${dx}px, ${dy}px) scale(.08)`, opacity: .3 },
  ], { duration: 460, easing: "cubic-bezier(.4, 0, .3, 1)" }).finished.catch(() => {});
  copia.remove();
  pulso(carro);
}

const borde = (x, fase) => `polygon(0% 0%, ${Array.from({ length: 13 }, (_, i) => `${(x + Math.sin(i / 1.9 + fase) * 5).toFixed(1)}% ${(i / 12 * 100).toFixed(1)}%`).join(", ")}, 0% 100%)`;
/** S10. Cambia la foto de una prenda con un borde que ondea. `nueva` es un <img> con sus medidas. */
export async function tela(marco, nueva, { anima = true } = {}) {
  await nueva.decode?.().catch(() => {});
  const vieja = marco.querySelector("img:last-of-type");
  marco.append(nueva);
  if (anima) await nueva.animate({ clipPath: [borde(-8, 0), borde(50, 2.2), borde(108, 4.4)] }, { duration: 620, easing: "cubic-bezier(.45, .05, .35, 1)" }).finished.catch(() => {});
  vieja?.remove();
}

const FORMAS = { punto: "50%", confeti: "1px", petalo: "80% 0", hoja: "0 100%", hilo: "2px" };
/** S11. Una sola ráfaga corta, con las formas y el color de la marca. */
export async function celebrar(ancla, { anima = true, baja = false, particula = "punto", intensidad = 1 } = {}) {
  if (!anima || baja || !FORMAS[particula]) return;
  const capa = document.createElement("span"), r = ancla.getBoundingClientRect(), n = Math.round(14 * intensidad);
  capa.className = "hm-rafaga";
  capa.setAttribute("aria-hidden", "true");
  Object.assign(capa.style, { left: `${r.left + r.width / 2}px`, top: `${r.top + r.height / 2}px` });
  const pasos = Array.from({ length: n }, (_, i) => {
    const p = document.createElement("i"), ang = i / n * Math.PI * 2, d = r.width / 2 + 24 + i % 3 * 16;
    p.style.borderRadius = FORMAS[particula];
    if (particula === "hilo") Object.assign(p.style, { width: "2px", height: "14px" });
    capa.append(p);
    return [p, `translate(${Math.cos(ang) * d}px, ${Math.sin(ang) * d * .7}px) rotate(${i * 47}deg)`];
  });
  document.body.append(capa);
  await Promise.all(pasos.map(([p, fin]) => p.animate([{ transform: "scale(0)", opacity: 1 }, { transform: fin, opacity: 1, offset: .65 }, { transform: `${fin} translateY(18px)`, opacity: 0 }], { duration: 720, easing: "cubic-bezier(.15, .8, .3, 1)", fill: "forwards" }).finished.catch(() => {})));
  capa.remove();
}
