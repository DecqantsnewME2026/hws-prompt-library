import { INDUSTRIAS } from "../configuration/industrias.mjs";
import { incluye, MODULOS } from "../configuration/modulos.mjs";
import { iniciar } from "../index.mjs";
import { MUESTRAS } from "./muestras.mjs";

const form = document.getElementById("ajustes"), zona = document.getElementById("modulos"), estado = document.getElementById("estado");
for (const [id, { nombre }] of Object.entries(INDUSTRIAS)) form.industria.add(new Option(nombre, id));
let motor;

async function armar() {
  motor?.cerrar();
  const plan = form.plan.value, industria = form.industria.value, op = (id) => ({ ...motor.ajustes, anima: motor.anima(id) });
  zona.replaceChildren(...Object.entries(MUESTRAS).map(([id, muestra]) => {
    const { codigo, nombre, uso, plan: desde } = MODULOS[id], el = document.createElement("article"), texto = document.createElement("div"), h2 = document.createElement("h2"), p = document.createElement("p"), nota = document.createElement("p");
    h2.textContent = `${codigo} ${nombre}${id === "inclinar" ? " + S04 Elastic Pull" : ""}`;
    p.textContent = uso;
    nota.textContent = `Desde ${desde}. ${incluye(plan, id) ? "Con movimiento en este plan." : "Funciona sin movimiento en este plan."}${INDUSTRIAS[industria].sugeridos.includes(id) ? " Sugerido para el rubro." : ""}`;
    texto.append(h2, p, nota);
    el.append(muestra(op), texto);
    return el;
  }));
  motor = await iniciar(zona, { plan, industria, intensidad: Number(form.intensidad.value) * INDUSTRIAS[industria].intensidad, movimiento: form.quieto.checked ? "no" : "auto" });
  estado.textContent = `Ritmo ${motor.ajustes.ritmo}, intensidad ${motor.ajustes.intensidad.toFixed(2)}, forma ${motor.ajustes.particula}.`;
}
form.addEventListener("change", armar);
form.addEventListener("submit", (e) => e.preventDefault());
await armar();
