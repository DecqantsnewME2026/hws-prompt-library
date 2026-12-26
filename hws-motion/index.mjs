import { capacidad } from "./core/core.mjs";
import { INDUSTRIAS } from "./configuration/industrias.mjs";
import { incluye, MODULOS, planDe, PLANES } from "./configuration/modulos.mjs";

export { capacidad, pulso } from "./core/core.mjs";

/**
 * @typedef {object} Ajustes
 * @property {"esencial"|"profesional"|"signature"|string} plan  Plan contratado. Acepta también los nombres internos del sitio.
 * @property {keyof typeof INDUSTRIAS} [industria]
 * @property {Record<string, string>} [marca]  Variables --hm-* sin el prefijo: { acento: "#7d3518" }.
 * @property {number} [ritmo]  Multiplica las duraciones, de 0.7 a 1.4.
 * @property {number} [intensidad]  Tamaño del gesto, de 0 a 1.
 * @property {string} [particula]
 * @property {string[]} [modulos]  Si se indica, solo estos se mueven.
 * @property {"auto"|"no"} [movimiento]  "no" apaga todo sin mirar el sistema.
 */

/** @param {Ajustes} ajustes */
export function resolver(ajustes) {
  const plan = planDe(ajustes.plan), industria = ajustes.industria ?? "general";
  if (!PLANES.includes(plan)) throw new Error(`Plan desconocido: ${ajustes.plan}`);
  if (!INDUSTRIAS[industria]) throw new Error(`Industria desconocida: ${industria}`);
  for (const id of ajustes.modulos ?? []) if (!MODULOS[id]) throw new Error(`Módulo desconocido: ${id}`);
  const { ritmo, intensidad, particula } = { ...INDUSTRIAS[industria], ...Object.fromEntries(Object.entries(ajustes).filter(([, v]) => v !== undefined)) };
  return { movimiento: "auto", marca: {}, ...ajustes, plan, industria, particula, ritmo: Math.min(1.4, Math.max(.7, ritmo)), intensidad: Math.min(1, Math.max(0, intensidad)) };
}

/**
 * Activa los controles con data-hm dentro de `raiz`.
 * El plan decide solo si se MUEVEN: teclado, foco, estados y errores funcionan en todos.
 * @param {HTMLElement} raiz @param {Ajustes} ajustes
 */
export async function iniciar(raiz, ajustes) {
  const cfg = resolver(ajustes), quieto = matchMedia("(prefers-reduced-motion: reduce)"), baja = capacidad() === "baja";
  const mueve = () => cfg.movimiento !== "no" && !quieto.matches;
  /** Se pregunta en cada gesto, así un cambio en el sistema vale al instante. */
  const anima = (id) => mueve() && incluye(cfg.plan, id) && (!cfg.modulos || cfg.modulos.includes(id));
  const marcar = () => {
    raiz.dataset.hmMov = mueve() ? "si" : "no";
    raiz.querySelectorAll("[data-hm]").forEach((el) => el.toggleAttribute("data-hm-anima", el.dataset.hm.split(" ").some(anima)));
  };
  for (const [clave, valor] of Object.entries({ ritmo: cfg.ritmo, intensidad: cfg.intensidad, ...cfg.marca })) raiz.style.setProperty(`--hm-${clave}`, valor);
  marcar();
  quieto.addEventListener("change", marcar);

  const cierres = [], ctx = { ...cfg, anima, baja };
  await Promise.all([...raiz.querySelectorAll("[data-hm]")].map(async (el) => {
    const cargas = new Set(el.dataset.hm.split(" ").map((id) => { if (!MODULOS[id]?.cargar) throw new Error(`Módulo desconocido: ${id}`); return MODULOS[id].cargar; }));
    const modulos = new Set(await Promise.all([...cargas].map((cargar) => cargar())));
    for (const { montar } of modulos) cierres.push(montar(el, ctx));
  }));
  return { ajustes: cfg, anima, cerrar() { quieto.removeEventListener("change", marcar); cierres.splice(0).forEach((fn) => fn?.()); } };
}
