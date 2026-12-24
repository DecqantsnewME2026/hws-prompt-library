import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { beforeEach, test } from "node:test";
import { checkCanary, decoy, resetForTests } from "./canary.mjs";
import { fingerprint } from "./fingerprint.mjs";

beforeEach(resetForTests);
console.warn = () => {};

const logs = [];
const env = { CANARY_TOKEN: "hhc_demo_0000", CANARY_LOG: { put: async (k, v) => logs.push(JSON.parse(v)) } };
const request = (headers = {}) =>
  new Request("https://site.test/api/internal/export?email=a@b.cl", { headers: { "cf-connecting-ip": "203.0.113.7", ...headers } });

test("canary ignores normal and wrong requests", async () => {
  assert.equal(await checkCanary(request(), env, "demo"), null);
  assert.equal(await checkCanary(request({ authorization: "Bearer other" }), env, "demo"), null);
  assert.equal(await checkCanary(request({ "x-api-key": "hhc_demo_0000" }), {}, "demo"), null);
});

test("canary records minimum data, once per hour", async () => {
  logs.length = 0;
  const req = request({ authorization: "Bearer hhc_demo_0000" });
  const event = await checkCanary(req, env, "demo", 1000);
  assert.deepEqual(Object.keys(event).sort(), ["kind", "method", "path", "project", "time"]);
  assert.doesNotMatch(JSON.stringify(logs), /203\.0\.113|a@b\.cl|hhc_/);
  assert.equal(await checkCanary(req, env, "demo", 2000), null);
  assert.ok(await checkCanary(req, env, "demo", 1000 + 3_600_000));
});

test("decoy answers the same 404 with or without the token, even if logging fails", async () => {
  const broken = { ...env, CANARY_LOG: { put: async () => { throw new Error("down"); } } };
  const a = await decoy(request(), broken, "demo");
  const b = await decoy(request({ "x-api-key": "hhc_demo_0000" }), broken, "demo");
  assert.deepEqual([a.status, await a.text()], [404, "Not found"]);
  assert.deepEqual([b.status, await b.text()], [404, "Not found"]);
});

test("fingerprint: stable id, stamp once, hashes, records outside the build", () => {
  const base = mkdtempSync(join(tmpdir(), "hh-fp-"));
  try {
    const build = join(base, "web");
    const records = join(base, "private");
    mkdirSync(join(build, "css"), { recursive: true });
    writeFileSync(join(build, "index.html"), '<html><head><meta name="hh:build" content="old"></head><body>hi</body></html>');
    writeFileSync(join(build, "css", "a.css"), "a{}");
    const first = fingerprint({ build, project: "demo", records, stamp: true, now: new Date("2026-01-01T00:00:00Z") });
    const second = fingerprint({ build, project: "demo", records, stamp: true, now: new Date("2026-01-02T00:00:00Z") });
    assert.match(first.id, /^HWS-demo-[0-9a-f]{8}$/);
    assert.equal(second.id, first.id);
    assert.deepEqual(Object.keys(first.files), ["css/a.css", "index.html"]);
    assert.equal(first.files["css/a.css"], second.files["css/a.css"]);
    assert.equal(readFileSync(join(build, "index.html"), "utf8").match(/(hh|hws):build/g).join(), "hws:build");
    assert.throws(() => fingerprint({ build, project: "demo", records: join(build, "rec") }), /outside/);
    assert.throws(() => fingerprint({ build, project: "../x", records }), /project/);
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
});
