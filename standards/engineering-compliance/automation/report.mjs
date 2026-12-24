#!/usr/bin/env node
// Uso: node report.mjs evidencias.json [--out reporte.md]. Formato de entrada en templates/evidence-register.md.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { controlsFor, loadCatalog } from "./build-checklists.mjs";

const STATUSES = ["PASS", "FAIL", "PARTIAL", "NOT TESTED", "N/A", "HUMAN REVIEW"];
const WEIGHT = { critica: 8, alta: 4, media: 2, baja: 1 };

export function evaluate(catalog, register) {
  const controls = controlsFor(catalog, register.perfil, { ai: register.ia === true });
  const entries = new Map(register.evidencias.map((entry) => [entry.id, entry]));
  const known = new Set(controls.map((control) => control.id));
  const problems = register.evidencias.filter((entry) => !known.has(entry.id)).map((entry) => `${entry.id}: fuera del perfil ${register.perfil}`);
  if (entries.size !== register.evidencias.length) problems.push("Hay controles repetidos en el registro");
  const rows = controls.map((control) => {
    const entry = entries.get(control.id) ?? { estado: "NOT TESTED", evidencia: "" };
    if (!STATUSES.includes(entry.estado)) problems.push(`${control.id}: estado desconocido`);
    if (["PASS", "FAIL", "PARTIAL"].includes(entry.estado) && !(entry.evidencia && entry.fecha)) problems.push(`${control.id}: ${entry.estado} exige evidencia y fecha`);
    if (["N/A", "HUMAN REVIEW"].includes(entry.estado) && !entry.evidencia) problems.push(`${control.id}: ${entry.estado} exige un motivo`);
    return { ...control, ...entry };
  });
  const applicable = rows.filter((row) => row.estado !== "N/A");
  const total = applicable.reduce((sum, row) => sum + WEIGHT[row.severidad], 0);
  const earned = applicable.reduce((sum, row) => sum + WEIGHT[row.severidad] * ({ PASS: 1, PARTIAL: 0.5 }[row.estado] ?? 0), 0);
  return {
    problems, rows,
    indicator: total ? Math.floor((earned / total) * 100) : null,
    openCritical: applicable.filter((row) => row.severidad === "critica" && row.estado !== "PASS"),
  };
}

const cell = (text = "") => String(text).replaceAll("|", "\\|").replaceAll("\n", " ");

export function render(register, { rows, indicator, openCritical }) {
  const count = (status) => rows.filter((row) => row.estado === status).length;
  return `# Reporte técnico: ${register.proyecto}

- **Fecha:** ${register.fecha}
- **Perfil:** ${register.perfil}${register.ia ? " con módulo AI" : ""}
- **Revisión evaluada:** ${register.revision}
- **Indicador interno de preparación:** ${indicator ?? "sin controles aplicables"}${indicator === null ? "" : " de 100"}
- **Controles críticos abiertos:** ${openCritical.length}

El indicador es una cuenta interna de HWS. No mide cumplimiento ISO ni equivale a una certificación o auditoría externa.

| ${STATUSES.join(" | ")} |
|${STATUSES.map(() => "---:").join("|")}|
| ${STATUSES.map(count).join(" | ")} |

## Controles críticos abiertos

${openCritical.length ? openCritical.map((row) => `- **${row.id}** (${row.estado}): ${row.objetivo}. ${row.correccion ?? row.accion}.`).join("\n") : "Ninguno."}

## Detalle

| Control | Objetivo | Severidad | Estado | Evidencia | Fecha | Acción |
|---|---|---|---|---|---|---|
${rows.map((row) => `| ${row.id} | ${cell(row.objetivo)} | ${row.severidad === "critica" ? "crítica" : row.severidad} | ${row.estado} | ${cell(row.evidencia)} | ${row.fecha ?? ""} | ${["PASS", "N/A"].includes(row.estado) ? "" : cell(row.correccion ?? row.accion)} |`).join("\n")}
`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const register = JSON.parse(readFileSync(process.argv[2], "utf8"));
  const result = evaluate(loadCatalog(), register);
  if (result.problems.length) { console.error(result.problems.join("\n")); process.exit(1); }
  const out = process.argv.indexOf("--out");
  if (out < 0) console.log(render(register, result));
  else writeFileSync(process.argv[out + 1], render(register, result));
  console.error(`Indicador interno ${result.indicator}, críticos abiertos ${result.openCritical.length}`);
}
