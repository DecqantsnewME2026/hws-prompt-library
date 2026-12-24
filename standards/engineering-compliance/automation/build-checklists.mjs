#!/usr/bin/env node
// Uso: node build-checklists.mjs [--check]. Con --check falla si un checklist no coincide con controls.json.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const ROOT = fileURLToPath(new URL("..", import.meta.url));
export const PROFILES = ["essential", "professional", "signature", "custom-software"];
export const SEVERITIES = ["critica", "alta", "media", "baja"];
const REQUIRED = ["id", "tipo", "objetivo", "aplicabilidad", "verificacion", "evidencia", "severidad", "responsable", "desde", "etapa", "accion"];

export const loadCatalog = () => JSON.parse(readFileSync(`${ROOT}controls.json`, "utf8"));

export function validate(catalog) {
  const problems = [];
  const ids = new Set();
  const keys = new Set(catalog.normas.map((norma) => norma.clave));
  for (const norma of catalog.normas) {
    if (!norma.enlace.startsWith("https://www.iso.org/")) problems.push(`${norma.clave}: el enlace no es de iso.org`);
    for (const control of norma.controles) {
      for (const field of REQUIRED) if (!control[field]) problems.push(`${control.id}: falta ${field}`);
      if (ids.has(control.id)) problems.push(`${control.id}: identificador repetido`);
      ids.add(control.id);
      if (!["HWS", "REC", "NORMATIVO"].includes(control.tipo)) problems.push(`${control.id}: tipo desconocido`);
      if (control.tipo === "NORMATIVO" && !control.fuente) problems.push(`${control.id}: NORMATIVO exige una fuente leída`);
      if (!SEVERITIES.includes(control.severidad)) problems.push(`${control.id}: severidad desconocida`);
      if (!PROFILES.includes(control.desde)) problems.push(`${control.id}: perfil desconocido`);
      if (!(control.etapa >= 1 && control.etapa <= 9)) problems.push(`${control.id}: etapa fuera de 1 a 9`);
      if (control.severidad === "critica" && control.desde !== "essential") problems.push(`${control.id}: un control crítico aplica desde essential`);
      if (control.relacionada && !keys.has(control.relacionada)) problems.push(`${control.id}: norma relacionada desconocida`);
    }
  }
  return problems;
}

export function controlsFor(catalog, profile, { ai = false } = {}) {
  const level = PROFILES.indexOf(profile);
  if (level < 0) throw new Error(`Perfil desconocido: ${profile}`);
  return catalog.normas.flatMap((norma) => norma.controles)
    .filter((control) => PROFILES.indexOf(control.desde) <= level && (ai || control.modulo !== "ai"));
}

const render = (norma, catalog) => `# ${norma.norma}: ${norma.tema}

Archivo generado desde \`controls.json\`. Edita ese archivo y corre \`node automation/build-checklists.mjs\`.

- **Norma de referencia:** ${norma.norma}
- **Edición consultada:** ${norma.edicion}
- **Estado de la edición:** ${norma.estado}
- **Enlace oficial:** ${norma.enlace}
- **Fecha de consulta:** ${catalog.consultado}
- **Límite:** HWS consultó la ficha pública, no el texto completo. Estos controles son propios y no citan cláusulas ni acreditan cumplimiento.

${norma.controles.map((c) => `## ${c.id} · ${c.objetivo}

| Campo | Valor |
|---|---|
| Tipo | ${{ HWS: "Control interno de HWS", REC: "Recomendación técnica", NORMATIVO: "Requisito normativo verificado" }[c.tipo]} |
| Aplicabilidad | ${c.aplicabilidad}. ${c.modulo === "ai" ? "Módulo AI, en cualquier perfil" : `Desde el perfil ${c.desde}`} |
| Etapa | ${c.etapa} |
| Verificación | ${c.verificacion} |
| Evidencia requerida | ${c.evidencia} |
| Severidad | ${c.severidad === "critica" ? "crítica" : c.severidad} |
| Responsable | ${c.responsable} |
| Estado inicial | NOT TESTED |
| Acción correctiva | ${c.accion} |${c.relacionada ? `\n| Norma relacionada | [${catalog.normas.find((n) => n.clave === c.relacionada).norma}](./iso-${c.relacionada}.md) |` : ""}
`).join("\n")}`;

export const checklists = (catalog) => new Map(catalog.normas.map((norma) => [`iso-${norma.clave}.md`, render(norma, catalog)]));

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const catalog = loadCatalog();
  const problems = validate(catalog);
  const files = checklists(catalog);
  const dir = `${ROOT}checklists/`;
  mkdirSync(dir, { recursive: true });
  if (process.argv.includes("--check")) {
    const present = new Set(readdirSync(dir));
    for (const [name, text] of files) {
      if (!present.delete(name)) problems.push(`${name}: falta`);
      else if (readFileSync(dir + name, "utf8").replaceAll("\r\n", "\n") !== text) problems.push(`${name}: desactualizado`);
    }
    for (const name of present) problems.push(`${name}: no está en controls.json`);
  } else if (!problems.length) for (const [name, text] of files) writeFileSync(dir + name, text);
  if (problems.length) { console.error(problems.join("\n")); process.exit(1); }
  console.log(`${files.size} checklists, ${catalog.normas.flatMap((n) => n.controles).length} controles`);
}
