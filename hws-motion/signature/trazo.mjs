/** <svg data-hm="trazo" role="img" aria-label="…">. Se dibuja una vez al entrar en pantalla. Sin movimiento aparece completo. */
export function montar(svg) {
  svg.querySelectorAll("path, line, polyline, circle, rect").forEach((linea, i) => { linea.setAttribute("pathLength", 1); linea.classList.add("hm-trazo"); linea.style.setProperty("--hm-i", Math.min(i, 12)); });
  const mira = new IntersectionObserver(([e]) => { if (e.isIntersecting) { svg.setAttribute("data-hm-visto", ""); mira.disconnect(); } }, { threshold: .35 });
  mira.observe(svg);
  return () => mira.disconnect();
}
