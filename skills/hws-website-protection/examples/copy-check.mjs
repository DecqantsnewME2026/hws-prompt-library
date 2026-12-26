#!/usr/bin/env node
// Compares a suspected copy with our own build. Local and read-only: no contact with the other site.
// A result is a reason to investigate, never proof of plagiarism.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { extname, relative, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { walk } from "./source-exposure.mjs";

const IMAGES = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif", ".svg"]);
const SIZE = 8; // words per sequence
const MIN_SHARED = 20;
const sha = (data) => createHash("sha256").update(data).digest("hex");
const slash = (root, path) => relative(root, path).split(sep).join("/");
const isHtml = (path) => /\.html?$/i.test(path);

const NAMED = { nbsp: " ", amp: "&", quot: '"', lt: "<", gt: ">", ntilde: "ñ", aacute: "á", eacute: "é", iacute: "í", oacute: "ó", uacute: "ú" };
function decode(text) {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (all, code) => {
    if (code[0] !== "#") return NAMED[code.toLowerCase()] ?? " ";
    const n = /^#x/i.test(code) ? parseInt(code.slice(2), 16) : Number(code.slice(1));
    return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : " ";
  });
}

export function words(html) {
  const text = decode(html.replace(/<!--[\s\S]*?-->/g, " ").replace(/<(script|style|noscript)\b[\s\S]*?<\/\1\s*>/gi, " ").replace(/<[^>]+>/g, " "));
  return text.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
}

function sequences(list) {
  const out = new Set();
  for (let i = 0; i + SIZE <= list.length; i++) out.add(list.slice(i, i + SIZE).join(" "));
  return out;
}

export function copyCheck({ build, suspect, record }) {
  const ours = walk(build);
  const theirs = walk(suspect);
  const pages = ours.filter(isHtml).map((p) => ({ page: slash(build, p), seq: sequences(words(readFileSync(p, "utf8"))) }));
  const suspectHtml = theirs.filter(isHtml).map((p) => ({ page: slash(suspect, p), html: readFileSync(p, "utf8") }));
  if (!pages.length || !suspectHtml.length) throw new Error("both folders need at least one HTML page");

  const matches = [];
  let suspectWords = 0;
  for (const s of suspectHtml) {
    const list = words(s.html);
    suspectWords += list.length;
    const seq = sequences(list);
    for (const o of pages) {
      const shared = [...seq].filter((x) => o.seq.has(x));
      if (shared.length < MIN_SHARED) continue;
      // Larger of both shares, so padding the copy with extra text does not hide it.
      const share = Math.max(shared.length / seq.size, shared.length / o.seq.size);
      matches.push({ suspect: s.page, ours: o.page, share: Math.round(share * 100), examples: [shared[0], shared[Math.floor(shared.length / 2)]] });
    }
  }
  matches.sort((a, b) => b.share - a.share);

  const own = new Map(ours.filter((p) => IMAGES.has(extname(p).toLowerCase())).map((p) => [sha(readFileSync(p)), slash(build, p)]));
  const images = theirs
    .filter((p) => IMAGES.has(extname(p).toLowerCase()))
    .map((p) => ({ suspect: slash(suspect, p), ours: own.get(sha(readFileSync(p))) }))
    .filter((x) => x.ours);

  const data = record ? JSON.parse(readFileSync(record, "utf8")) : {};
  const raw = suspectHtml.map((s) => s.html).join("\n");
  const plain = ` ${suspectHtml.map((s) => words(s.html).join(" ")).join(" | ")} `;
  const markers = [];
  if (data.id && raw.includes(data.id)) markers.push("project id");
  for (const phrase of data.phrases ?? []) {
    const clean = words(phrase).join(" ");
    if (clean && plain.includes(` ${clean} `)) markers.push(`phrase: ${phrase}`);
  }

  const top = matches[0]?.share ?? 0;
  let level = "LOW";
  if (markers.length || top >= 50) level = "HIGH";
  else if (top >= 15 || images.length) level = "MEDIUM";
  else if (suspectWords < 50) level = "NOT TESTED";
  return { level, date: new Date().toISOString(), markers, text: matches.slice(0, 10), images, suspectWords };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const option = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
  if (!args[0] || !args[1] || args[1].startsWith("--")) {
    console.error("usage: copy-check.mjs <our-build> <saved-suspect-folder> [--record <private>/<slug>.project.json] [--out <private>/report.json]");
    process.exit(2);
  }
  const report = copyCheck({ build: args[0], suspect: args[1], record: option("--record") });
  console.log(JSON.stringify(report, null, 2));
  if (option("--out")) writeFileSync(option("--out"), JSON.stringify(report, null, 2), { flag: "wx" });
  console.log("\nReview by hand. This is a lead, not proof of plagiarism.");
}
