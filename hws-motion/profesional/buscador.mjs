import { ambito, anunciador, pedir } from "../core/core.mjs";

const ESPERA = 180;

/**
 * <form role="search" data-hm="buscador"><button type="button" aria-label="Buscar">…</button>
 *   <div data-hm-campo><input type="search" aria-label="…"><ul data-hm-sugerencias></ul></div></form>
 * El sitio responde a «hm:buscar» con una promesa de [{ texto, url }]. Sin JavaScript el campo queda abierto.
 */
export function montar(form) {
  const s = ambito(), abrir = form.querySelector("button"), campo = form.querySelector("[data-hm-campo]");
  const input = campo.querySelector("input"), lista = campo.querySelector("[data-hm-sugerencias]"), voz = anunciador(lista);
  let turno = 0, espera;
  campo.id ||= `hm-campo-${Math.random().toString(36).slice(2, 8)}`;
  abrir.setAttribute("aria-controls", campo.id);
  s.sumar(() => { clearTimeout(espera); voz.quitar(); });

  const mostrar = (abierto, foco = true) => {
    form.dataset.hmAbierto = abierto ? "si" : "no";
    abrir.setAttribute("aria-expanded", String(abierto));
    if (abierto) { if (foco) input.focus(); return; }
    clearTimeout(espera); turno++;
    input.value = ""; lista.replaceChildren(); voz.decir("");
    if (foco) abrir.focus();
  };
  const buscar = async () => {
    const consulta = input.value.trim(), mio = ++turno;
    if (!consulta) { lista.replaceChildren(); voz.decir(""); return; }
    let filas = [], fallo = false;
    try { filas = await pedir(form, "buscar", { consulta }) ?? []; } catch { fallo = true; }
    if (mio !== turno) return; // Llegó tarde: ya hay otra búsqueda.
    lista.replaceChildren(...filas.map(({ texto, url }) => {
      const li = document.createElement("li"), a = document.createElement("a");
      a.textContent = texto; a.href = url; li.append(a);
      return li;
    }));
    const aviso = fallo ? "No pudimos buscar. Intenta de nuevo." : filas.length ? "" : "Sin resultados. Prueba con otra palabra.";
    if (aviso) { const li = document.createElement("li"); li.textContent = aviso; lista.append(li); }
    voz.decir(aviso || `${filas.length} ${filas.length === 1 ? "resultado" : "resultados"}`);
  };
  mostrar(false, false);
  s.en(abrir, "click", () => mostrar(form.dataset.hmAbierto !== "si"));
  s.en(input, "input", () => { clearTimeout(espera); espera = setTimeout(buscar, ESPERA); });
  s.en(form, "keydown", (e) => { if (e.key === "Escape" && form.dataset.hmAbierto === "si") { e.preventDefault(); mostrar(false); } });
  s.en(form, "focusout", (e) => { if (e.relatedTarget && !form.contains(e.relatedTarget) && !input.value) mostrar(false, false); });
  s.sumar(() => { delete form.dataset.hmAbierto; });
  return s.cerrar;
}
