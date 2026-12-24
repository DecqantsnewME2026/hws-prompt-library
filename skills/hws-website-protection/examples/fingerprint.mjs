#!/usr/bin/env node
// Private release record for a built site: project id, build signature, SHA-256 per file.
import { createHash, randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { isAbsolute, join, relative, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";

const sha = (data) => createHash("sha256").update(data).digest("hex");

function files(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? files(path) : [path];
  });
}

export function fingerprint({ build, project, records, stamp = false, now = new Date() }) {
  if (!/^[a-z0-9-]+$/.test(project ?? "")) throw new Error("project: use a-z, 0-9 and -");
  const root = resolve(build);
  const store = resolve(records);
  const fromRoot = relative(root, store);
  const outside = isAbsolute(fromRoot) || fromRoot === ".." || fromRoot.startsWith(`..${sep}`);
  if (!outside) throw new Error("records folder must be outside the build folder");
  if (!existsSync(root)) throw new Error(`build folder not found: ${root}`);
  mkdirSync(store, { recursive: true });

  const idFile = join(store, `${project}.project.json`);
  if (!existsSync(idFile)) {
    const created = { id: `HWS-${project}-${randomBytes(4).toString("hex")}`, created: now.toISOString(), phrases: [] };
    writeFileSync(idFile, JSON.stringify(created, null, 2));
  }
  const { id } = JSON.parse(readFileSync(idFile, "utf8"));

  if (stamp) {
    const meta = `<meta name="hws:build" content="${id}.${now.toISOString().slice(0, 10)}">`;
    for (const path of files(root).filter((p) => p.endsWith(".html"))) {
      const html = readFileSync(path, "utf8").replace(/<meta name="(?:hh|hws):build"[^>]*>/g, "");
      writeFileSync(path, html.replace(/<\/head>/i, `${meta}</head>`));
    }
  }

  const manifest = Object.fromEntries(
    files(root)
      .map((path) => [relative(root, path).split(sep).join("/"), sha(readFileSync(path))])
      .sort(([a], [b]) => (a < b ? -1 : 1)),
  );
  const record = { id, date: now.toISOString(), signature: sha(JSON.stringify(manifest)), files: manifest };
  const out = join(store, `${project}.${now.toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(out, JSON.stringify(record, null, 2), { flag: "wx" });
  return { ...record, out };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const option = (name) => args[args.indexOf(name) + 1];
  if (!args[0] || !args.includes("--project") || !args.includes("--records")) {
    console.error("usage: fingerprint.mjs <build-folder> --project <slug> --records <private-folder> [--stamp]");
    process.exit(2);
  }
  const r = fingerprint({ build: args[0], project: option("--project"), records: option("--records"), stamp: args.includes("--stamp") });
  console.log(`${r.id}\nsignature ${r.signature}\n${Object.keys(r.files).length} files -> ${r.out}`);
}
