import { ambito } from "../core/core.mjs";

/** <input type="checkbox" role="switch" class="hm-interruptor" data-hm="interruptor">. Sin JavaScript sigue siendo una casilla. */
export function montar(input, { anima, intensidad }) {
  const s = ambito();
  s.en(input, "change", () => {
    if (!anima("interruptor")) return;
    const estira = 1 + .3 * intensidad;
    input.animate({ scale: ["1 1", `${estira} ${2 - estira}`, "1 1"] }, { duration: 260, easing: "ease-out", pseudoElement: "::before" });
  });
  return s.cerrar;
}
