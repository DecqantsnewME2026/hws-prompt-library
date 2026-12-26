import { acotar, ambito, resorte } from "../core/core.mjs";

/** Mueve solo el contenido del botón: el área para hacer clic queda fija. No corre con el dedo. */
export function montar(boton, { anima, intensidad, baja }) {
  const s = ambito(), dentro = document.createElement("span");
  dentro.className = "hm-iman";
  dentro.append(...boton.childNodes);
  boton.append(dentro);
  const opciones = { rigidez: 180, amortiguacion: 18 }, eje = (n) => resorte(0, (v) => dentro.style.setProperty(n, `${v.toFixed(1)}px`), opciones);
  const x = eje("--hm-x"), y = eje("--hm-y");
  s.en(boton, "pointermove", (e) => {
    if (e.pointerType !== "mouse" || baja || !anima("iman")) return;
    const r = boton.getBoundingClientRect();
    x.ir(acotar((e.clientX - r.left - r.width / 2) * .22, -10, 10) * intensidad);
    y.ir(acotar((e.clientY - r.top - r.height / 2) * .3, -6, 6) * intensidad);
  });
  s.en(boton, "pointerleave", () => { x.ir(0); y.ir(0); });
  s.sumar(() => { x.parar(); y.parar(); boton.replaceChildren(...dentro.childNodes); });
  return s.cerrar;
}
