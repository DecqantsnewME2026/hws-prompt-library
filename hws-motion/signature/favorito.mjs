import { ambito, anunciador, pedir, pulso } from "../core/core.mjs";

/** Dibujos propios en una caja de 24. Agregar aquí el del rubro. */
export const ICONOS = {
  corazon: "M12 20.5C5.5 15.6 3 12.3 3 8.7 3 6 5 4 7.5 4 9.4 4 11 5 12 6.7 13 5 14.6 4 16.5 4 19 4 21 6 21 8.7c0 3.6-2.5 6.9-9 11.8Z",
  marcador: "M6 3.5h12v17l-6-4.6-6 4.6Z",
  hoja: "M4 20C3 10 9 4 20.5 3.5 21 15 14.5 21 7 18.5Z",
};
const NS = "http://www.w3.org/2000/svg";
let serie = 0;

/** <button data-hm="favorito" aria-pressed="false" data-hm-icono="corazon">Guardar</button>. El sitio responde a «hm:favorito»; si falla, vuelve atrás. */
export function montar(boton, { anima }) {
  const s = ambito(), voz = anunciador(boton), id = `hm-fav-${++serie}`, forma = ICONOS[boton.dataset.hmIcono] ?? ICONOS.corazon;
  const crear = (tag, attrs, ...hijos) => { const el = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v); el.append(...hijos); return el; };
  const svg = crear("svg", { viewBox: "0 0 24 24", width: 26, height: 26, "aria-hidden": "true", class: "hm-icono" },
    crear("clipPath", { id }, crear("path", { d: forma })),
    crear("g", { "clip-path": `url(#${id})` }, crear("path", { class: "hm-ola", d: "M-24 2q6-4 12 0t12 0 12 0 12 0 12 0 12 0V28H-24Z" })),
    crear("path", { d: forma, fill: "none", stroke: "currentColor", "stroke-width": 1.8, "stroke-linejoin": "round" }));
  boton.prepend(svg);
  s.sumar(() => { svg.remove(); voz.quitar(); });

  let ocupado = false;
  s.en(boton, "click", async () => {
    if (ocupado) return;
    ocupado = true;
    const guardar = boton.getAttribute("aria-pressed") !== "true";
    boton.setAttribute("aria-pressed", String(guardar));
    if (guardar) pulso(svg, { anima: anima("favorito") });
    try { await pedir(boton, "favorito", { guardado: guardar }); voz.decir(guardar ? "Guardado en favoritos" : "Quitado de favoritos"); }
    catch { boton.setAttribute("aria-pressed", String(!guardar)); voz.decir("No se pudo guardar. Intenta de nuevo."); }
    ocupado = false;
  });
  return s.cerrar;
}
