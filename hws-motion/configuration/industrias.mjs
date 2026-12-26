// Punto de partida por rubro. `sugeridos` orienta la elección: se instala solo lo que resuelve algo en ese sitio.
export const INDUSTRIAS = {
  general: { nombre: "General", ritmo: 1, intensidad: 1, particula: "punto", sugeridos: ["pestanas", "menu", "progreso"] },
  comercio: { nombre: "Tienda y retail", ritmo: .95, intensidad: 1, particula: "confeti", sugeridos: ["carrito", "favorito", "inclinar", "tirar", "esqueleto", "buscador"] },
  moda: { nombre: "Moda y textil", ritmo: 1.1, intensidad: .9, particula: "hilo", sugeridos: ["tela", "favorito", "transformar", "carrito"] },
  belleza: { nombre: "Belleza y bienestar", ritmo: 1.15, intensidad: .8, particula: "petalo", sugeridos: ["pestanas", "transformar", "progreso", "celebrar"] },
  turismo: { nombre: "Turismo y alojamiento", ritmo: 1.1, intensidad: .9, particula: "hoja", sugeridos: ["transformar", "inclinar", "favorito", "progreso", "celebrar"] },
  industrial: { nombre: "Industria y empresas", ritmo: .9, intensidad: .5, particula: "ninguna", sugeridos: ["trazo", "pestanas", "progreso", "menu"] },
  noticias: { nombre: "Noticias y editorial", ritmo: .9, intensidad: .5, particula: "ninguna", sugeridos: ["esqueleto", "buscador", "pestanas", "favorito"] },
  software: { nombre: "Software y paneles", ritmo: .85, intensidad: .7, particula: "ninguna", sugeridos: ["menu", "pestanas", "interruptor", "progreso", "mantener"] },
  educacion: { nombre: "Educación", ritmo: 1, intensidad: .8, particula: "punto", sugeridos: ["buscador", "pestanas", "progreso", "transformar"] },
};
