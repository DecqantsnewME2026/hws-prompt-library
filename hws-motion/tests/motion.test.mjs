// node --test hws-motion/tests
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { capacidad, elastico, pasoResorte } from "../core/core.mjs";
import { INDUSTRIAS } from "../configuration/industrias.mjs";
import { incluye, MODULOS, PLANES } from "../configuration/modulos.mjs";
import { resolver } from "../index.mjs";

test("los planes son acumulativos y Esencial tiene dos módulos", () => {
  const cuenta = (plan) => Object.keys(MODULOS).filter((id) => incluye(plan, id)).length;
  assert.equal(cuenta("esencial"), 2);
  for (const id of Object.keys(MODULOS)) PLANES.reduce((antes, plan) => { const ahora = incluye(plan, id); assert.ok(!antes || ahora, id); return ahora; }, false);
  assert.equal(cuenta("experiencia"), Object.keys(MODULOS).length);
  assert.equal(incluye("otro", "menu"), false);
});
test("un ajuste mal escrito avisa en vez de callarse", () => {
  assert.throws(() => resolver({ plan: "premium" }), /Plan/);
  assert.throws(() => resolver({ plan: "signature", industria: "x" }), /Industria/);
  assert.throws(() => resolver({ plan: "signature", modulos: ["x"] }), /Módulo/);
  assert.equal(resolver({ plan: "impulso", intensidad: 9 }).intensidad, 1);
});
test("cada rubro sugiere módulos que existen", () => { for (const { sugeridos } of Object.values(INDUSTRIAS)) for (const id of sugeridos) assert.ok(MODULOS[id], id); });
test("el tirón nunca pasa de su tope y conserva la dirección", () => { for (const x of [-9999, -40, 40, 9999]) { assert.ok(Math.abs(elastico(x)) < 28); assert.equal(Math.sign(elastico(x)), Math.sign(x)); } });
test("el resorte llega a su meta y se detiene", () => { const e = { x: 0, v: 0 }; let n = 0; while (pasoResorte(e, 1, 1 / 60) && ++n < 300); assert.equal(e.x, 1); assert.ok(n < 90); });
test("un equipo modesto o con ahorro de datos baja la exigencia", () => { assert.equal(capacidad({ connection: { saveData: true } }), "baja"); assert.equal(capacidad({ hardwareConcurrency: 8 }), "normal"); });
test("la documentación nombra todos los módulos", () => { const doc = readFileSync(new URL("../README.md", import.meta.url), "utf8"); for (const { codigo, nombre } of Object.values(MODULOS)) assert.ok(doc.includes(codigo) && doc.includes(nombre), codigo); });
