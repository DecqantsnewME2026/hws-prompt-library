import { ambito, anunciador, pedir } from "../core/core.mjs";

export const ESPERA = 1000;

/**
 * <button class="hm-boton hm-boton--peligro" data-hm="mantener" data-hm-objetivo="id" data-hm-pregunta="¿Eliminar esta foto?" data-hm-hecho="Foto eliminada">
 * Mantener confirma directo. Un clic corto, Enter o Espacio abren una confirmación normal.
 * El sitio responde a «hm:confirmar». Con data-hm-deshacer ofrece volver atrás mediante «hm:deshacer».
 */
export function montar(boton, { anima }) {
  const s = ambito(), voz = anunciador(boton), objetivo = document.getElementById(boton.dataset.hmObjetivo ?? "");
  const texto = boton.textContent.trim(), relleno = document.createElement("span");
  relleno.className = "hm-relleno";
  relleno.setAttribute("aria-hidden", "true");
  boton.append(relleno);

  const dialogo = document.createElement("dialog"), pregunta = document.createElement("p"), no = document.createElement("button"), si = document.createElement("button");
  dialogo.className = "hm-dialogo";
  pregunta.textContent = boton.dataset.hmPregunta ?? `¿${texto}?`;
  pregunta.id = `hm-pregunta-${Math.random().toString(36).slice(2, 8)}`;
  dialogo.setAttribute("aria-labelledby", pregunta.id);
  no.type = si.type = "button";
  no.className = "hm-boton hm-boton--linea"; no.textContent = "Cancelar";
  si.className = boton.className; si.textContent = texto;
  dialogo.append(pregunta, no, si);
  boton.after(dialogo);
  s.sumar(() => { relleno.remove(); dialogo.remove(); voz.quitar(); });

  let reloj = 0, ocupado = false, cumplido = false;
  const confirmar = async () => {
    if (ocupado) return;
    ocupado = true;
    boton.setAttribute("aria-disabled", "true");
    try {
      await pedir(boton, "confirmar");
      voz.decir(boton.dataset.hmHecho ?? "Listo");
      if (objetivo) await retirar();
    } catch { voz.decir("No se pudo completar. Intenta de nuevo."); boton.dataset.hmError = ""; }
    ocupado = false;
    boton.removeAttribute("aria-disabled");
  };
  const retirar = async () => {
    const siguiente = objetivo.nextElementSibling ?? objetivo.parentElement;
    if (anima("mantener")) {
      objetivo.style.overflow = "clip";
      await objetivo.animate([{ height: `${objetivo.offsetHeight}px`, opacity: 1 }, { height: 0, opacity: 0, paddingBlock: 0, marginBlock: 0 }], { duration: 260, easing: "ease-in-out" }).finished.catch(() => {});
      objetivo.style.overflow = "";
    }
    objetivo.classList.add("hm-retirado");
    // El aviso vive fuera de lo eliminado para que se alcance a leer.
    const aviso = document.createElement("p"), frase = document.createElement("span");
    aviso.className = "hm-aviso"; aviso.tabIndex = -1;
    frase.textContent = boton.dataset.hmHecho ?? "Listo";
    aviso.append(frase);
    objetivo.after(aviso);
    if (boton.hasAttribute("data-hm-deshacer")) {
      const volver = document.createElement("button");
      volver.type = "button"; volver.className = "hm-boton hm-boton--linea"; volver.textContent = "Deshacer";
      volver.addEventListener("click", async () => {
        try { await pedir(boton, "deshacer"); aviso.remove(); objetivo.classList.remove("hm-retirado"); boton.focus(); } catch { frase.textContent = "No se pudo deshacer. Intenta de nuevo."; }
      });
      aviso.append(volver); volver.focus();
    } else if (siguiente) aviso.focus();
  };
  const soltar = () => { clearTimeout(reloj); reloj = 0; boton.removeAttribute("data-hm-presionado"); };

  s.en(boton, "pointerdown", (e) => {
    cumplido = false;
    delete boton.dataset.hmError;
    if (e.button || ocupado || !anima("mantener")) return;
    boton.setAttribute("data-hm-presionado", "");
    reloj = setTimeout(() => { cumplido = true; soltar(); confirmar(); }, ESPERA);
  });
  for (const tipo of ["pointerup", "pointerleave", "pointercancel", "blur"]) s.en(boton, tipo, soltar);
  s.en(boton, "contextmenu", (e) => { if (reloj || cumplido) e.preventDefault(); });
  s.en(boton, "click", (e) => { e.preventDefault(); if (!cumplido && !ocupado) dialogo.showModal(); cumplido = false; });
  s.en(no, "click", () => dialogo.close());
  s.en(si, "click", () => { dialogo.close(); confirmar(); });
  s.sumar(soltar);
  return s.cerrar;
}
