import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { copyCheck } from "./copy-check.mjs";
import { sourceExposure } from "./source-exposure.mjs";

const prose = (tag, n) => Array.from({ length: n }, (_, i) => `${tag}${i}`).join(" ");
function sandbox(tree, run) {
  const base = mkdtempSync(join(tmpdir(), "hws-copy-"));
  try {
    for (const [file, body] of Object.entries(tree)) {
      mkdirSync(dirname(join(base, file)), { recursive: true });
      writeFileSync(join(base, file), body);
    }
    return run(base);
  } finally { rmSync(base, { recursive: true, force: true }); }
}
const check = (tree) => sandbox(tree, (b) => copyCheck({ build: join(b, "own"), suspect: join(b, "sus"), record: tree["rec.json"] ? join(b, "rec.json") : undefined }));
const own = `<p>Diseño ${prose("alfa", 100)}</p>`;

test("a copy is HIGH even with new markup, entities and padding", () => {
  const r = check({ "own/index.html": own, "sus/index.html": `<div><b>Dise&ntilde;o</b> ${prose("alfa", 100)} ${prose("relleno", 900)}</div>` });
  assert.equal(r.level, "HIGH");
  assert.equal(r.text[0].share, 100);
});

test("unrelated and short shared text is LOW", () => {
  assert.equal(check({ "own/index.html": own, "sus/index.html": `<p>${prose("otro", 100)}</p>` }).level, "LOW");
  assert.equal(check({ "own/index.html": own, "sus/index.html": `<p>${prose("alfa", 15)} ${prose("otro", 100)}</p>` }).level, "LOW");
});

test("a partial copy or an identical image is MEDIUM", () => {
  assert.equal(check({ "own/index.html": own, "sus/index.html": `<p>${prose("alfa", 40)} ${prose("otro", 100)}</p>` }).level, "MEDIUM");
  const r = check({ "own/index.html": own, "own/a.jpg": "photo", "sus/index.html": `<p>${prose("otro", 100)}</p>`, "sus/x.jpg": "photo" });
  assert.equal(r.level, "MEDIUM");
  assert.deepEqual(r.images, [{ suspect: "x.jpg", ours: "a.jpg" }]);
});

test("private markers are found; an empty app shell is NOT TESTED", () => {
  const rec = JSON.stringify({ id: "HWS-demo-1234abcd", phrases: ["Una frase única"] });
  const r = check({ "own/index.html": own, "rec.json": rec, "sus/index.html": `<meta content="HWS-demo-1234abcd.2026"><p>una <i>frase</i> única</p>` });
  assert.equal(r.markers.length, 2);
  assert.equal(r.level, "HIGH");
  assert.equal(check({ "own/index.html": own, "sus/index.html": "<div id=root></div>" }).level, "NOT TESTED");
});

test("source exposure reports maps, sources and secrets without printing them", () => {
  const key = "sk_" + "live_" + "a".repeat(24);
  const found = sandbox({
    "app.js": `const k="${key}"\n//# sourceMappingURL=app.js.map`,
    "app.js.map": JSON.stringify({ sourcesContent: ["original"] }),
    "src/a.tsx": "x", ".env": "A=1", ".git/config": "x",
  }, sourceExposure);
  assert.equal(found.length, 6);
  assert.ok(!JSON.stringify(found).includes(key));
  assert.deepEqual(sandbox({ "index.html": "<p>ok</p>", "app.js": "let a=1" }, sourceExposure), []);
});
