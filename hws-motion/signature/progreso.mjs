import { ambito, anunciador, acotar, pedir } from "../core/core.mjs";

/**
 * <button class="hm-boton" data-hm="progreso" data-hm-cargando="Enviando" data-hm-exito="Solicitud enviada" data-hm-falla="No se envió. Reintentar">
 * El sitio responde a «hm:enviar» con la promesa del trabajo real y puede informar `avance(0 a 1)`.
 * Sin avance real la barra es indeterminada. Con Webpay: animar hasta redirigir y dar éxito solo con la confirmación del servidor.
 */
export function montar(boton, { anima }) {
  const s = ambito(), voz = anunciador(boton), inicial = boton.textContent.trim();
  const rotulo = document.createElement("span"), barra = document.createElement("span");
  rotulo.textContent = inicial;
  barra.className = "hm-barra";
  barra.setAttribute("aria-hidden", "true");
  boton.replaceChildren(rotulo, barra);
  boton.classList.add("hm-progreso");
  s.sumar(() => { voz.quitar(); boton.textContent = inicial; boton.classList.remove("hm-progreso"); });

  const estado = (fase, texto) => {
    boton.dataset.hmFase = fase;
    rotulo.textContent = texto;
    voz.decir(texto);
    boton.toggleAttribute("aria-disabled", false);
    if (fase === "cargando" || (fase === "exito" && !boton.hasAttribute("data-hm-repetir"))) boton.setAttribute("aria-disabled", "true");
  };
  s.en(boton, "click", async (e) => {
    if (boton.type === "submit") e.preventDefault();
    if (boton.getAttribute("aria-disabled") === "true" || (boton.form && !boton.form.reportValidity())) return;
    boton.style.minWidth = `${boton.offsetWidth}px`; // El botón nunca se encoge bajo el dedo.
    boton.style.removeProperty("--hm-avance");
    estado("cargando", boton.dataset.hmCargando ?? "Enviando");
    try {
      await pedir(boton, "enviar", { avance(v) { boton.dataset.hmFase = "avance"; boton.style.setProperty("--hm-avance", acotar(v)); } });
      estado("exito", boton.dataset.hmExito ?? "Listo");
      if (anima("progreso")) rotulo.animate({ opacity: [0, 1], translate: ["0 .4rem", "0 0"] }, { duration: 200, easing: "ease-out" });
    } catch { estado("falla", boton.dataset.hmFalla ?? "No se pudo. Reintentar"); }
  });
  return s.cerrar;
}
