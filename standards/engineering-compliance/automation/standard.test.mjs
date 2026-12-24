import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { after, test } from "node:test";
import { PROFILES, ROOT, checklists, controlsFor, loadCatalog, validate } from "./build-checklists.mjs";
import { evaluate, render } from "./report.mjs";
import { decide, findSecrets } from "./run-gates.mjs";

const catalog = loadCatalog();
const temp = mkdtempSync(join(tmpdir(), "hws-gates-"));
after(() => rmSync(temp, { recursive: true, force: true }));

function project(name, scripts, files = {}) {
  const dir = join(temp, name);
  mkdirSync(dir);
  execFileSync("git", ["init", "-q"], { cwd: dir });
  writeFileSync(join(dir, "package.json"), JSON.stringify({ scripts }));
  for (const [file, text] of Object.entries(files)) { mkdirSync(dirname(join(dir, file)), { recursive: true }); writeFileSync(join(dir, file), text); }
  return spawnSync(process.execPath, [`${ROOT}automation/run-gates.mjs`, "--dir", dir, "--only", "secretos,build,lint,unitarias"], { encoding: "utf8" });
}

test("el catálogo es válido y los checklists están al día", () => {
  assert.deepEqual(validate(catalog), []);
  for (const [name, text] of checklists(catalog)) assert.equal(readFileSync(`${ROOT}checklists/${name}`, "utf8").replaceAll("\r\n", "\n"), text, name);
});

test("ningún perfil pierde controles críticos y la IA los suma en todos", () => {
  const critical = (profile, ai) => controlsFor(catalog, profile, { ai }).filter((c) => c.severidad === "critica").map((c) => c.id);
  for (const profile of PROFILES) for (const ai of [false, true]) assert.deepEqual(critical(profile, ai), critical("custom-software", ai));
  assert.ok(critical("essential", true).length > critical("essential", false).length);
});

test("validate rechaza un crítico fuera de essential y un NORMATIVO sin fuente", () => {
  const broken = structuredClone(catalog);
  const control = broken.normas.flatMap((n) => n.controles).find((c) => c.severidad === "critica");
  Object.assign(control, { desde: "signature", tipo: "NORMATIVO" });
  assert.equal(validate(broken).length, 2);
});

test("detecta secretos sin mostrar su valor", () => {
  const fake = `ghp_${"a1B2".repeat(9)}`;
  const found = findSecrets(`uno\nclave=${fake}`);
  assert.deepEqual(found, [{ name: "token de GitHub", line: 2 }]);
  assert.deepEqual(findSecrets("GITHUB_TOKEN=tu_token_aqui"), []);
});

test("bloquea ante secretos y compilación rota, sin revelar la clave", () => {
  const fake = `ghp_${"a1B2".repeat(9)}`;
  const leaked = project("secreto", {}, { "config.txt": fake });
  assert.equal(leaked.status, 1);
  assert.ok(!leaked.stdout.includes(fake));
  assert.equal(project("rota", { build: "node -e process.exit(1)" }).status, 1);
});

test("lo ausente queda NOT TESTED y un lint fallido avisa sin bloquear", () => {
  const run = project("sana", { build: "node -e 0", lint: "node -e process.exit(1)" });
  assert.equal(run.status, 0, run.stdout + run.stderr);
  assert.match(run.stdout, /PASS\s+build/);
  assert.match(run.stdout, /FAIL\s+lint/);
  assert.match(run.stdout, /NOT TESTED\s+unitarias/);
});

test("una excepción necesita aprobador y fecha vigente", () => {
  const failed = [{ id: "build", status: "FAIL", blocking: true }];
  const valid = { control: "build", motivo: "x", mitigacion: "y", aprobadoPor: "Persona responsable", vence: "2027-01-10" };
  assert.equal(decide(failed, [valid], "2027-01-10").blocked, false);
  assert.equal(decide(failed, [valid], "2027-01-11").blocked, true);
  assert.equal(decide(failed, [{ ...valid, aprobadoPor: "" }], "2027-01-01").blocked, true);
});

test("el reporte exige evidencia y no aprueba lo que falta", () => {
  const register = { proyecto: "Demo", fecha: "2026-12-24", perfil: "essential", revision: "abc", evidencias: [{ id: "HWS-27001-01", estado: "PASS" }] };
  assert.equal(evaluate(catalog, register).problems.length, 1);
  Object.assign(register.evidencias[0], { evidencia: "docs/SECURITY.md", fecha: "2026-12-24" });
  const result = evaluate(catalog, register);
  assert.deepEqual(result.problems, []);
  assert.ok(result.indicator < 5 && result.openCritical.length > 0);
  assert.match(render(register, result), /No mide cumplimiento ISO/);
});

test("los enlaces internos de la documentación existen", () => {
  const files = readdirSync(ROOT, { recursive: true }).map(String).filter((file) => file.endsWith(".md"));
  for (const file of files) {
    const path = join(ROOT, file);
    for (const [, link] of readFileSync(path, "utf8").matchAll(/\]\((?!https?:|#)([^)#]+)[^)]*\)/g)) assert.ok(existsSync(resolve(dirname(path), link)), `${file}: ${link}`);
  }
});
