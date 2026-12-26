import { ambito } from "../core/core.mjs";

const MARGEN = 8;

/** Botón con popovertarget y un <div popover role="menu">. Escape, clic fuera y foco de vuelta son del navegador. */
export function montar(boton) {
  const s = ambito(), menu = document.getElementById(boton.getAttribute("popovertarget"));
  const opciones = () => [...menu.querySelectorAll('[role^="menuitem"]:not(:disabled)')];
  boton.setAttribute("aria-haspopup", "menu");
  boton.setAttribute("aria-expanded", "false");
  menu.classList.add("hm-menu");
  opciones().forEach((o, i) => { o.tabIndex = -1; o.style.setProperty("--hm-i", Math.min(i, 6)); });

  // En celular la hoja inferior la ubica el CSS.
  const ubicar = () => {
    const b = boton.getBoundingClientRect(), ancho = menu.offsetWidth, alto = menu.offsetHeight;
    const aDerecha = b.left + ancho > innerWidth - MARGEN, arriba = b.bottom + alto + MARGEN > innerHeight && b.top > alto + MARGEN;
    menu.style.setProperty("--hm-x", `${Math.max(MARGEN, aDerecha ? b.right - ancho : b.left)}px`);
    menu.style.setProperty("--hm-y", `${arriba ? b.top - alto - MARGEN : b.bottom + MARGEN}px`);
    menu.style.setProperty("--hm-origen", `${arriba ? "bottom" : "top"} ${aDerecha ? "right" : "left"}`);
  };
  s.en(menu, "toggle", (e) => {
    const abierto = e.newState === "open";
    boton.setAttribute("aria-expanded", String(abierto));
    if (abierto) { ubicar(); opciones()[0]?.focus({ preventScroll: true }); }
  });
  s.en(menu, "keydown", (e) => {
    const lista = opciones(), i = lista.indexOf(document.activeElement), n = lista.length;
    const destino = { ArrowDown: (i + 1) % n, ArrowUp: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
    if (e.key === "Tab") menu.hidePopover();
    if (destino === undefined) return;
    e.preventDefault();
    lista[destino].focus();
  });
  s.en(menu, "click", (e) => { if (e.target.closest('[role^="menuitem"]')) { menu.hidePopover(); boton.focus({ preventScroll: true }); } });
  s.en(window, "scroll", () => { if (menu.matches(":popover-open")) ubicar(); }, { passive: true, capture: true });
  s.en(window, "resize", () => { if (menu.matches(":popover-open")) ubicar(); });
  return s.cerrar;
}
