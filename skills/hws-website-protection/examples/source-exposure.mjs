#!/usr/bin/env node
// Read-only: finds what lets someone rebuild the original source from a published folder.
import { readdirSync, readFileSync } from "node:fs";
import { basename, extname, join, relative, sep } from "node:path";
import { pathToFileURL } from "node:url";

const TEXT = new Set([".html", ".htm", ".css", ".js", ".mjs", ".cjs", ".json", ".txt", ".svg", ".xml"]);
const SOURCE = new Set([".ts", ".tsx", ".jsx", ".scss", ".sass", ".less", ".vue", ".svelte", ".astro", ".psd", ".fig", ".sketch"]);
const SECRETS = [
  ["private key", /-----BEGIN (?:[A-Z]+ )?PRIVATE KEY-----/],
  ["live payment key", /\b[sr]k_live_[A-Za-z0-9]{16,}/],
  ["AWS key", /\bAKIA[0-9A-Z]{16}\b/],
  ["GitHub token", /\bgh[pousr]_[A-Za-z0-9]{36,}/],
];

export function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === ".git" ? [path] : walk(path);
    return entry.isFile() ? [path] : [];
  });
}

export function sourceExposure(build) {
  const findings = [];
  for (const path of walk(build)) {
    const file = relative(build, path).split(sep).join("/");
    const name = basename(path);
    const ext = extname(path).toLowerCase();
    const add = (issue) => findings.push({ file, issue });
    if (name === ".git") { add("git history published"); continue; }
    if (/^\.env(\.|$)/.test(name)) add("environment file published");
    if (SOURCE.has(ext)) add("editable source published");
    if (ext === ".map") {
      let full = false;
      try { full = (JSON.parse(readFileSync(path, "utf8")).sourcesContent ?? []).some(Boolean); } catch { /* still a map */ }
      add(full ? "source map contains the original source" : "source map published");
    }
    if (!TEXT.has(ext)) continue;
    const text = readFileSync(path, "utf8");
    if (/[#@]\s*sourceMappingURL=/.test(text)) add("sourceMappingURL reference");
    // The value is never printed, only its kind.
    for (const [kind, pattern] of SECRETS) if (pattern.test(text)) add(`possible secret: ${kind}`);
  }
  return findings;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (!process.argv[2]) { console.error("usage: source-exposure.mjs <build-folder>"); process.exit(2); }
  const findings = sourceExposure(process.argv[2]);
  for (const { file, issue } of findings) console.log(`FAIL ${file}: ${issue}`);
  if (!findings.length) console.log("PASS no maps, editable source or known secret patterns found");
  process.exitCode = findings.length ? 1 : 0;
}
