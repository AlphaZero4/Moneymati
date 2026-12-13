// Theme colour tooling.
//
//   node scripts/theme-colors.mjs inventory   -> list every hex colour by usage kind (text/bg/border/...)
//   node scripts/theme-colors.mjs apply       -> rewrite mapped colours to var(--token, #original)
//
// The design rule that keeps the Classic theme pixel-identical: every rewritten colour keeps its
// original value as the var() fallback, and the Classic theme defines none of the tokens. Dark and
// Aqua define the tokens in src/styles/themes.css. Mapping lives in src/theme/color-map.json:
//   { "<kind>": { "#RRGGBB": "--mm-token" } }
// Colours that are not mapped, SVG attributes, rgba() values and data fields stay as they are.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.join(ROOT, "src");
const MAP_FILE = path.join(SRC, "theme", "color-map.json");

const HEX = /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![0-9a-zA-Z_-])/g;

const KIND_BY_PROP = [
  [/^(color|caret-?color|text-?decoration-?color|-?webkit-?text-?fill-?color|WebkitTextFillColor)$/i, "text"],
  [/^(background|background-?color|background-?image)$/i, "bg"],
  [/^(border|outline|column-?rule)(-?(top|right|bottom|left|block|inline))?(-?color)?$/i, "border"],
  [/^(box-?shadow|text-?shadow|filter|drop-?shadow)$/i, "shadow"],
  [/^(fill|stroke|stop-?color)$/i, "icon"],
];
const TW_KIND = { bg: "bg", from: "bg", via: "bg", to: "bg", text: "text", border: "border", ring: "border", outline: "border", divide: "border", decoration: "text", fill: "icon", stroke: "icon", shadow: "shadow" };

function normalize(hex) {
  let h = hex.slice(1).toUpperCase();
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  return `#${h}`;
}

/** Decide what a colour at `index` in `src` is used for, or null when it must not be touched. */
function classify(src, index) {
  const lineStart = src.lastIndexOf("\n", index - 1) + 1;
  const before = src.slice(lineStart, index);
  // already tokenized: var(--x, #hex)
  if (/var\(--[\w-]+,\s*$/.test(before)) return null;
  // Tailwind arbitrary value: bg-[#hex], hover:text-[#hex]
  const tw = before.match(/(?:^|[\s"'`:])(bg|from|via|to|text|border|ring|outline|divide|decoration|fill|stroke|shadow)(?:-[a-z]+)?-\[$/);
  if (tw) return { kind: TW_KIND[tw[1]], ctx: "tailwind" };
  // element.style.prop = "..."
  const assign = before.match(/\.style\.(\w+)\s*=\s*["'`][^"'`]*$/);
  if (assign) return kindOf(assign[1], "assign");
  // JSX / SVG attribute: fill="#hex" (left alone; presentation attributes don't reliably take var())
  if (/\b[\w-]+=["'][^"']*$/.test(before) && !/:\s*["'`]?[^:]*$/.test(before.slice(before.lastIndexOf("=")))) return null;
  // nearest "prop:" on the line (JS object key or CSS declaration)
  const decl = before.match(/["']?([A-Za-z-]+)["']?\s*:\s*[^:]*$/);
  if (decl) return kindOf(decl[1], "decl");
  return null;
}

function kindOf(prop, ctx) {
  for (const [re, kind] of KIND_BY_PROP) if (re.test(prop)) return { kind, ctx, prop };
  return null;
}

function* sourceFiles(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* sourceFiles(p);
    else if (/\.(tsx?|css)$/.test(e.name) && !p.includes(`${path.sep}theme${path.sep}`)) yield p;
  }
}

function inventory() {
  const counts = new Map();
  let skipped = 0;
  for (const file of sourceFiles(SRC)) {
    const src = fs.readFileSync(file, "utf8");
    for (const m of src.matchAll(HEX)) {
      const c = classify(src, m.index);
      if (!c) { skipped++; continue; }
      const key = `${c.kind}\t${normalize(m[0])}`;
      const entry = counts.get(key) ?? { n: 0, files: new Set() };
      entry.n++;
      entry.files.add(path.relative(SRC, file));
      counts.set(key, entry);
    }
  }
  const rows = [...counts].sort((a, b) => b[1].n - a[1].n);
  for (const [key, { n, files }] of rows) console.log(`${String(n).padStart(4)}\t${key}\t${files.size} files`);
  console.error(`\n${rows.length} (kind, colour) pairs; ${skipped} occurrences left untouched (attributes/data).`);
}

const ACCENT_FILL = /background(?:-?color)?["']?\s*:\s*["'`]?[^"'`;]*#(?:11D462|0EAF50|34D399|22C55E|10B981|4ADE80|C9A84C|D4A843|D4AF37)\b/i;
function onAccentFill(src, index) {
  const start = src.lastIndexOf("\n", index - 1) + 1;
  const end = src.indexOf("\n", index);
  return ACCENT_FILL.test(src.slice(start, end < 0 ? undefined : end));
}

function apply() {
  const map = JSON.parse(fs.readFileSync(MAP_FILE, "utf8"));
  let total = 0;
  for (const file of sourceFiles(SRC)) {
    const src = fs.readFileSync(file, "utf8");
    let out = "";
    let last = 0;
    let n = 0;
    for (const m of src.matchAll(HEX)) {
      const c = classify(src, m.index);
      const token = c && map[c.kind]?.[normalize(m[0])];
      if (!token) continue;
      // Dark text sitting on a brand/gold fill must stay dark in every theme.
      if (c.kind === "text" && onAccentFill(src, m.index)) continue;
      // Tailwind arbitrary values can't contain spaces.
      const sep = c.ctx === "tailwind" ? "," : ", ";
      out += src.slice(last, m.index) + `var(${token}${sep}${m[0]})`;
      last = m.index + m[0].length;
      n++;
    }
    if (n) {
      fs.writeFileSync(file, out + src.slice(last));
      total += n;
      console.log(`${String(n).padStart(4)}  ${path.relative(ROOT, file)}`);
    }
  }
  console.log(`\n${total} colour(s) tokenized.`);
}

const mode = process.argv[2];
if (mode === "inventory") inventory();
else if (mode === "apply") apply();
else {
  console.error("usage: node scripts/theme-colors.mjs inventory|apply");
  process.exit(2);
}
