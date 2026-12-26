import { acotar, ambito, elastico, resorte } from "../core/core.mjs";

const GRADOS = 5;

/**
 * <div class="hm-galeria" data-hm="inclinar tirar" role="region" aria-label="…" tabindex="0"><ul><li>…</li></ul></div>
 * El desplazamiento es el nativo: dedo, rueda y flechas funcionan igual. Con mouse además se arrastra.
 */
export function montar(caja, { anima, intensidad, baja }) {
  const s = ambito(), pista = caja.firstElementChild;
  let previo = caja.scrollLeft, cuando = 0, quieto;
  const inclina = () => anima("inclinar") && !baja;
  const giro = resorte(0, (g) => {
    pista.style.setProperty("--hm-giro", `${g.toFixed(2)}deg`);
    pista.style.setProperty("--hm-alza", `${(-Math.abs(g)).toFixed(2)}px`);
  }, { rigidez: 210, amortiguacion: 20 });
  const borde = resorte(0, (x) => { pista.style.translate = x ? `${x.toFixed(1)}px 0` : ""; }, { rigidez: 260, amortiguacion: 33 });
  s.sumar(() => { giro.parar(); borde.parar(); clearTimeout(quieto); pista.removeAttribute("style"); });

  s.en(caja, "scroll", () => {
    const t = performance.now(), dt = Math.max(8, t - cuando), v = (caja.scrollLeft - previo) / dt;
    const reciente = dt < 120;
    previo = caja.scrollLeft; cuando = t;
    if (!inclina()) return;
    if (reciente) giro.ir(acotar(v * 2.4, -GRADOS, GRADOS) * intensidad);
    clearTimeout(quieto);
    quieto = setTimeout(() => giro.ir(0), 60);
  }, { passive: true });

  let arrastre = null;
  s.en(caja, "pointerdown", (e) => {
    if (e.pointerType !== "mouse" || e.button) return;
    arrastre = { x: e.clientX, desde: caja.scrollLeft, movio: false, v: 0, xAntes: e.clientX, tAntes: performance.now() };
  });
  s.en(window, "pointermove", (e) => {
    if (!arrastre) return;
    const dx = e.clientX - arrastre.x;
    if (!arrastre.movio && Math.abs(dx) < 6) return;
    if (!arrastre.movio) { arrastre.movio = true; caja.dataset.hmArrastra = ""; }
    const t = performance.now(), dt = Math.max(1, t - arrastre.tAntes);
    arrastre.v = .7 * arrastre.v + .3 * ((arrastre.xAntes - e.clientX) / dt);
    arrastre.xAntes = e.clientX; arrastre.tAntes = t;
    const quiere = arrastre.desde - dx, fin = caja.scrollWidth - caja.clientWidth;
    caja.scrollLeft = quiere;
    const exceso = quiere < 0 ? -quiere : quiere > fin ? fin - quiere : 0;
    if (anima("tirar")) borde.fijar(elastico(exceso));
  });
  const terminar = () => {
    if (!arrastre) return;
    const { movio, v, tAntes } = arrastre;
    arrastre = null;
    if (!movio) return;
    borde.ir(0);
    if (anima("inclinar") && performance.now() - tAntes < 80) caja.scrollBy({ left: acotar(v * 220, -500, 500), behavior: "smooth" });
    setTimeout(() => delete caja.dataset.hmArrastra); // Después del clic que suelta el mouse.
  };
  s.en(window, "pointerup", terminar);
  s.en(window, "pointercancel", terminar);
  s.en(caja, "click", (e) => { if ("hmArrastra" in caja.dataset) { e.preventDefault(); e.stopPropagation(); } }, { capture: true });
  s.en(caja, "dragstart", (e) => e.preventDefault());
  return s.cerrar;
}
