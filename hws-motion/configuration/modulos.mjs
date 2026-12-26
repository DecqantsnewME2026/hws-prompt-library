// Única lista de módulos: de aquí salen el control por plan, el Motion Lab y la matriz del README.
export const PLANES = ["esencial", "profesional", "signature"];
/** En hwssoluciones.cl el tercer plan se llama «Superior». */
export const ALIAS = { presencia: "esencial", impulso: "profesional", experiencia: "signature", superior: "signature", medida: "signature" };

const pro = (nombre) => () => import(`../profesional/${nombre}.mjs`);
const sig = (nombre) => () => import(`../signature/${nombre}.mjs`);

/** `cargar` solo existe en los módulos que se activan con data-hm. Los demás son funciones que el sitio llama. */
export const MODULOS = {
  pulso: { codigo: "F01", nombre: "Confirmación con pulso", plan: "esencial", uso: "Confirma que un cambio quedó guardado." },
  respuesta: { codigo: "F02", nombre: "Respuesta inmediata", plan: "esencial", uso: "El botón acusa el toque al instante." },
  interruptor: { codigo: "P01", nombre: "Toggle Squash", plan: "profesional", uso: "Preferencias, filtros y modo oscuro.", cargar: pro("interruptor") },
  pestanas: { codigo: "P02", nombre: "Gliding Tab", plan: "profesional", uso: "Categorías, precios y secciones de un panel.", cargar: pro("pestanas") },
  menu: { codigo: "P03", nombre: "Menu from the Button", plan: "profesional", uso: "Acciones, filtros y menú de usuario.", cargar: pro("menu") },
  esqueleto: { codigo: "P04", nombre: "Skeleton Handoff", plan: "profesional", uso: "Catálogos, noticias y disponibilidad que cargan.", cargar: pro("esqueleto") },
  buscador: { codigo: "P05", nombre: "Search Unroll", plan: "profesional", uso: "Buscar en catálogos, noticias o servicios.", cargar: pro("buscador") },
  mantener: { codigo: "S01", nombre: "Hold to Delete / Hold to Confirm", plan: "signature", uso: "Eliminar o confirmar algo importante.", cargar: sig("mantener") },
  progreso: { codigo: "S02", nombre: "Button to Progress", plan: "signature", uso: "Enviar, subir archivos o preparar un pago.", cargar: sig("progreso") },
  inclinar: { codigo: "S03", nombre: "Drag Tilt", plan: "signature", uso: "Galerías de productos y portafolios.", cargar: sig("galeria") },
  tirar: { codigo: "S04", nombre: "Elastic Pull", plan: "signature", uso: "Límite de galerías y carruseles.", cargar: sig("galeria") },
  favorito: { codigo: "S05", nombre: "Liquid Heart", plan: "signature", uso: "Guardar productos, alojamientos o artículos.", cargar: sig("favorito") },
  iman: { codigo: "S06", nombre: "Magnetic Button", plan: "signature", uso: "Una sola acción principal, solo con mouse.", cargar: sig("iman") },
  trazo: { codigo: "S07", nombre: "Diagrama que se dibuja", plan: "signature", uso: "Esquemas técnicos para empresas.", cargar: sig("trazo") },
  transformar: { codigo: "S08", nombre: "Shared Element Morphing", plan: "signature", uso: "De la tarjeta al detalle." },
  carrito: { codigo: "S09", nombre: "Product-to-Cart Morph", plan: "signature", uso: "El producto viaja al carro cuando ya se agregó." },
  tela: { codigo: "S10", nombre: "Fabric Motion", plan: "signature", uso: "Cambiar el color o la foto de una prenda." },
  celebrar: { codigo: "S11", nombre: "Efecto de marca", plan: "signature", uso: "Cierre de una compra o reserva confirmada." },
};

export const planDe = (plan) => ALIAS[plan] ?? plan;
/** ¿El plan contratado incluye el movimiento de este módulo? Un plan desconocido no habilita nada. */
export function incluye(plan, modulo) {
  const nivel = PLANES.indexOf(planDe(plan)), pide = PLANES.indexOf(MODULOS[modulo]?.plan);
  return nivel >= 0 && pide >= 0 && nivel >= pide;
}
