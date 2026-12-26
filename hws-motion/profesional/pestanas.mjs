import { ambito } from "../core/core.mjs";

/** Pestañas WAI-ARIA con un indicador compartido. Las flechas mueven, Inicio y Fin saltan. */
export function montar(raiz, { anima }) {
  const s = ambito(), lista = raiz.querySelector('[role="tablist"]'), botones = [...lista.querySelectorAll('[role="tab"]')];
  const luz = document.createElement("span");
  luz.className = "hm-luz";
  luz.setAttribute("aria-hidden", "true");
  luz.setAttribute("role", "presentation");
  lista.prepend(luz);
  lista.classList.add("hm-lista-lista");
  s.sumar(() => { luz.remove(); lista.classList.remove("hm-lista-lista"); });

  // Se recorta una capa fija en vez de cambiar ancho y posición: no hay recálculo de la página.
  const ubicar = (mover) => {
    const activo = botones.find((b) => b.getAttribute("aria-selected") === "true");
    luz.style.width = "0";
    const ancho = lista.scrollWidth;
    luz.style.width = `${ancho}px`;
    luz.style.transition = mover && anima("pestanas") ? "" : "none";
    luz.style.clipPath = `inset(0 ${ancho - activo.offsetLeft - activo.offsetWidth}px 0 ${activo.offsetLeft}px round var(--hm-radio))`;
  };
  const elegir = (boton, foco) => {
    const cambia = boton.getAttribute("aria-selected") !== "true";
    for (const b of botones) {
      const si = b === boton;
      b.setAttribute("aria-selected", String(si));
      b.tabIndex = si ? 0 : -1;
      document.getElementById(b.getAttribute("aria-controls")).hidden = !si;
    }
    if (foco) boton.focus();
    boton.scrollIntoView({ block: "nearest", inline: "nearest" });
    ubicar(true);
    if (cambia) raiz.dispatchEvent(new CustomEvent("hm:pestana", { bubbles: true, detail: { id: boton.id } }));
  };
  s.en(lista, "click", (e) => { const b = e.target.closest('[role="tab"]'); if (b) elegir(b); });
  s.en(lista, "keydown", (e) => {
    const i = botones.indexOf(e.target), fin = botones.length - 1;
    const destino = { ArrowRight: i === fin ? 0 : i + 1, ArrowLeft: i ? i - 1 : fin, Home: 0, End: fin }[e.key];
    if (i < 0 || destino === undefined) return;
    e.preventDefault();
    elegir(botones[destino], true);
  });
  const mira = new ResizeObserver(() => ubicar(false));
  mira.observe(lista);
  s.sumar(() => mira.disconnect());
  const inicial = botones.find((b) => b.getAttribute("aria-selected") === "true") ?? botones[0];
  for (const b of botones) { const si = b === inicial; b.setAttribute("aria-selected", String(si)); b.tabIndex = si ? 0 : -1; document.getElementById(b.getAttribute("aria-controls")).hidden = !si; }
  ubicar(false);
  return s.cerrar;
}
