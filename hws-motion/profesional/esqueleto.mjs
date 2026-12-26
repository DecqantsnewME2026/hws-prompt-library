/**
 * <div data-hm="esqueleto" aria-busy="true"><div data-hm-molde aria-hidden="true">…</div><div data-hm-contenido>…</div></div>
 * El relevo lo hace el CSS cuando el sitio pone aria-busy="false". Nunca agrega espera.
 */
export function montar(caja) {
  if (!caja.hasAttribute("aria-busy")) caja.setAttribute("aria-busy", "false");
}
