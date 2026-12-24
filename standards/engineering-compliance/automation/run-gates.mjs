#!/usr/bin/env node
// Uso: node run-gates.mjs [--dir proyecto] [--out resultado.json] [--only secretos,build]
// Usa los scripts del proyecto y las herramientas disponibles. No instala nada.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT_GATES = [
  { id: "build", names: ["build"], blocking: true },
  { id: "tipos", names: ["typecheck", "type-check", "check-types"], blocking: true },
  { id: "lint", names: ["lint"], blocking: false },
  { id: "unitarias", names: ["test:unit", "test"], blocking: true },
  { id: "integracion", names: ["test:integration"], blocking: true },
  { id: "e2e", names: ["test:e2e", "e2e", "test:web"], blocking: true },
  { id: "accesibilidad", names: ["test:a11y"], blocking: false },
  { id: "rendimiento", names: ["test:perf", "lhci"], blocking: false },
];

const SECRET_PATTERNS = [
  ["clave privada", /-----BEGIN (?:RSA |EC |OPENSSH |PGP )?PRIVATE KEY(?: BLOCK)?-----\s+[A-Za-z0-9+/=]{20}/],
  ["token de GitHub", /\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{60,})\b/],
  ["clave de AWS", /\bAKIA[0-9A-Z]{16}\b/],
  ["clave de Google", /\bAIza[0-9A-Za-z_-]{35}\b/],
  ["secreto OAuth de Google", /\bGOCSPX-[0-9A-Za-z_-]{28}\b/],
  ["token de Slack", /\bxox[abprs]-[0-9A-Za-z-]{20,}\b/],
  ["clave activa de Stripe", /\b[sr]k_live_[0-9A-Za-z]{20,}\b/],
  ["clave de Anthropic", /\bsk-ant-[0-9A-Za-z_-]{40,}\b/],
];

export const findSecrets = (text) => SECRET_PATTERNS.flatMap(([name, pattern]) => {
  const match = pattern.exec(text);
  return match ? [{ name, line: text.slice(0, match.index).split("\n").length }] : [];
});

export function activeException(exceptions, id, today) {
  return exceptions.find((item) => item.control === id && item.motivo && item.mitigacion && item.aprobadoPor
    && /^\d{4}-\d{2}-\d{2}$/.test(item.vence ?? "") && item.vence >= today);
}

export function decide(results, exceptions, today) {
  const evaluated = results.map((result) => {
    if (result.status !== "FAIL" || !result.blocking) return result;
    const exception = activeException(exceptions, result.id, today);
    return exception ? { ...result, exception: `${exception.aprobadoPor}, vence ${exception.vence}` } : result;
  });
  return { blocked: evaluated.some((r) => r.status === "FAIL" && r.blocking && !r.exception), results: evaluated };
}

// npm necesita shell en Windows. Los argumentos son constantes de este archivo.
const npm = (dir, args) => spawnSync(`npm ${args.join(" ")}`, { cwd: dir, shell: true, encoding: "utf8", maxBuffer: 64e6 });
const has = (tool) => spawnSync(tool, ["version"], { stdio: "ignore" }).status === 0;

function scanSecrets(dir) {
  const base = { id: "secretos", blocking: true };
  if (has("gitleaks")) {
    const run = spawnSync("gitleaks", ["git", "--redact", "--no-banner", "--exit-code", "3", "."], { cwd: dir, encoding: "utf8" });
    if (run.status === 0) return { ...base, status: "PASS", detail: "gitleaks: código e historial" };
    if (run.status === 3) return { ...base, status: "FAIL", detail: "gitleaks encontró posibles secretos. Revisa la salida con valores ocultos" };
  }
  let files;
  try {
    files = execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], { cwd: dir, encoding: "utf8", maxBuffer: 64e6 }).split("\0").filter(Boolean);
  } catch { return { ...base, status: "NOT TESTED", detail: "La carpeta no es un repositorio git" }; }
  const found = files.flatMap((file) => {
    const path = join(dir, file);
    if (!existsSync(path) || !statSync(path).isFile() || statSync(path).size > 2e6) return [];
    return findSecrets(readFileSync(path, "utf8")).map(({ name, line }) => `${file}:${line} (${name})`);
  });
  return found.length
    ? { ...base, status: "FAIL", detail: found.join("; ") }
    : { ...base, status: "PARTIAL", detail: `${files.length} archivos sin patrones conocidos. Falta el historial de git: instala gitleaks` };
}

function auditDependencies(dir) {
  const base = { id: "dependencias", blocking: true };
  if (!existsSync(join(dir, "package-lock.json"))) return { ...base, status: "NOT TESTED", detail: "No hay package-lock.json" };
  try {
    const { critical, high, moderate, low } = JSON.parse(npm(dir, ["audit", "--json"]).stdout).metadata.vulnerabilities;
    const detail = `críticas ${critical}, altas ${high}, moderadas ${moderate}, bajas ${low}`;
    return { ...base, status: critical ? "FAIL" : high ? "PARTIAL" : "PASS", detail };
  } catch { return { ...base, status: "NOT TESTED", detail: "npm audit no entregó un resultado legible" }; }
}

function runScript(dir, scripts, { id, names, blocking }) {
  const name = names.find((candidate) => scripts[candidate]);
  if (!name) return { id, blocking, status: "NOT TESTED", detail: `Sin script: ${names.join(", ")}` };
  const run = npm(dir, ["run", name]);
  const tail = `${run.stdout}\n${run.stderr}`.trim().split("\n").slice(-12).join("\n");
  return { id, blocking, status: run.status === 0 ? "PASS" : "FAIL", detail: `npm run ${name}`, ...(run.status !== 0 && { tail }) };
}

function readExceptions(dir) {
  const path = join(dir, ".hws/exceptions.json");
  return existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : [];
}

export function runGates(dir, only) {
  const manifest = join(dir, "package.json");
  const scripts = existsSync(manifest) ? JSON.parse(readFileSync(manifest, "utf8")).scripts ?? {} : {};
  const wanted = (id) => !only || only.includes(id);
  const results = [];
  if (wanted("secretos")) results.push(scanSecrets(dir));
  if (wanted("dependencias")) results.push(auditDependencies(dir));
  for (const gate of SCRIPT_GATES) if (wanted(gate.id)) results.push(runScript(dir, scripts, gate));
  return decide(results, readExceptions(dir), new Date().toISOString().slice(0, 10));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const option = (name) => { const at = process.argv.indexOf(name); return at < 0 ? undefined : process.argv[at + 1]; };
  const outcome = runGates(resolve(option("--dir") ?? "."), option("--only")?.split(","));
  for (const r of outcome.results) {
    console.log(`${r.status.padEnd(10)} ${r.id.padEnd(14)} ${r.detail}${r.exception ? ` [excepción: ${r.exception}]` : ""}`);
    if (r.tail) console.log(r.tail);
  }
  console.log(outcome.blocked ? "BLOQUEADO: hay controles críticos sin cumplir" : "SIN BLOQUEOS AUTOMÁTICOS: falta la revisión humana");
  if (option("--out")) writeFileSync(option("--out"), `${JSON.stringify(outcome, null, 2)}\n`);
  process.exitCode = outcome.blocked ? 1 : 0;
}
