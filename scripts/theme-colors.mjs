// Theme colour tooling.
//
//   node scripts/theme-colors.mjs inventory   list every hex colour by usage kind (text/bg/border/...)
//   node scripts/theme-colors.mjs apply       rewrite mapped colours to var(--token, <original>)
//   node scripts/theme-colors.mjs revert      undo apply (var(--mm-x, <original>) -> <original>)
//
// The rule that keeps the Classic theme identical to the original: every rewritten colour keeps its
// original value as the var() fallback, and Classic defines none of the tokens. Dark and Aqua define
// them in src/theme/themes.css. The mapping lives in src/theme/color-map.json:
//   { "<kind>": { "#RRGGBB": "--mm-token" } }
// Also: dark translucent rgba() text becomes --mm-muted; light opaque rgba() panels --mm-surface-alt. Left alone: unmapped colours, SVG
// attributes, other rgba() values, data fields, and text that sits on a brand/gold fill.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = path.join(ROOT, "src");
const MAP_FILE = path.join(SRC, "theme", "color-map.json");

const HEX = /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![0-9a-zA-Z_-])/g;
const RGBA = /rgba?\(\s*(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})(?:[\s,/]+([\d.]+%?))?\s*\)/g;

const KIND_BY_PROP = [
  [/^(color|caret-?color|text-?decoration-?color|-?webkit-?text-?fill-?color|WebkitTextFillColor)$/i, "text"],
  [/^(background|background-?color|background-?image)$/i, "bg"],
  [/^(border|outline|column-?rule)(-?(top|right|bottom|left|block|inline))?(-?color)?$/i, "border"],
  [/^(box-?shadow|text-?shadow|filter|drop-?shadow)$/i, "shadow"],
  [/^(fill|stroke|stop-?color)$/i, "icon"],
];
const TW_KIND = { bg: "bg", from: "bg", via: "bg", to: "bg", text: "text", border: "border", ring: "border", outline: "border", divide: "border", decoration: "text", fill: "icon", stroke: "icon", shadow: "shadow" };

// Fills whose text must keep its original colour in every theme (brand greens and golds).
const ACCENT_FILL =
  /background(?:-?color)?["']?\s*:\s*["'`]?[^"'`;{}]*#(?:11D462|0EAF50|34D399|22C55E|10B981|4ADE80|16A34A|C9A84C|D4A843|D4AF37|D4A82A|C6A553|FFB600|B8963E)\b/i;

function normalize(hex) {
  let h = hex.slice(1).toUpperCase();
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  return `#${h}`;
}

function kindOf(prop, ctx) {
  for (const [re, kind] of KIND_BY_PROP) if (re.test(prop)) return { kind, ctx, prop };
  return null;
}

/** Decide what a colour at `index` in `src` is used for, or null when it must not be touched. */
function classify(src, index) {
  const lineStart = src.lastIndexOf("\n", index - 1) + 1;
  const before = src.slice(lineStart, index);
  if (/var\(--[\w-]+,\s*$/.test(before)) return null; // already tokenized
  // Tailwind arbitrary value: bg-[#hex], hover:text-[#hex]
  const tw = before.match(/(?:^|[\s"'`:])(bg|from|via|to|text|border|ring|outline|divide|decoration|fill|stroke|shadow)(?:-[a-z]+)?-\[$/);
  if (tw) return { kind: TW_KIND[tw[1]], ctx: "tailwind" };
  // element.style.prop = "..."
  const assign = before.match(/\.style\.(\w+)\s*=\s*["'`][^"'`]*$/);
  if (assign) return kindOf(assign[1], "assign");
  // JSX / SVG attribute: fill="#hex" (left alone; presentation attributes don't reliably take var())
  if (/\b[\w-]+=["'][^"']*$/.test(before) && !/:\s*["'`]?[^:]*$/.test(before.slice(before.lastIndexOf("=")))) return null;
  // ternary value: color: cond ? "#a" : "#b"
  const ternary = before.match(/["']?([A-Za-z-]+)["']?\s*:\s*[^:;{}]*\?[^:;{}]*:\s*["'`][^"'`]*$/);
  if (ternary) return kindOf(ternary[1], "decl");
  // nearest "prop:" on the line (JS object key or CSS declaration)
  const decl = before.match(/["']?([A-Za-z-]+)["']?\s*:\s*[^:]*$/);
  if (decl) return kindOf(decl[1], "decl");
  return null;
}

/** True when the style object / CSS rule around `index` paints an accent (brand/gold) fill. */
function onAccentFill(src, index) {
  const open = src.lastIndexOf("{", index);
  const close = src.indexOf("}", index);
  const block = src.slice(open < 0 ? 0 : open, close < 0 ? undefined : close);
  return ACCENT_FILL.test(block);
}

const luminance = (r, g, b) => {
  const f = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};

function* sourceFiles(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* sourceFiles(p);
    else if (/\.(tsx?|css)$/.test(e.name) && !p.includes(`${path.sep}theme${path.sep}`)) yield p;
  }
}

/** Every replacement apply() would make in `src`: [{index, length, text}] */
function replacements(src, map) {
  const out = [];
  for (const m of src.matchAll(HEX)) {
    const c = classify(src, m.index);
    const token = c && map[c.kind]?.[normalize(m[0])];
    if (!token) continue;
    if (c.kind === "text" && onAccentFill(src, m.index)) continue;
    const sep = c.ctx === "tailwind" ? "," : ", "; // Tailwind arbitrary values can't contain spaces
    out.push({ index: m.index, length: m[0].length, text: `var(${token}${sep}${m[0]})` });
  }
  for (const m of src.matchAll(RGBA)) {
    const c = classify(src, m.index);
    if (!c || c.ctx === "tailwind") continue;
    const alpha = m[4] === undefined ? 1 : m[4].endsWith("%") ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
    const lum = luminance(+m[1], +m[2], +m[3]);
    let token = null;
    if (c.kind === "text" && lum < 0.1 && alpha >= 0.4 && !onAccentFill(src, m.index)) token = "--mm-muted"; // dark text
    if (c.kind === "bg" && lum > 0.85 && alpha >= 0.6) token = "--mm-surface-alt"; // light panels
    if (token) out.push({ index: m.index, length: m[0].length, text: `var(${token}, ${m[0]})` });
  }
  return out.sort((a, b) => a.index - b.index);
}

function inventory() {
  const counts = new Map();
  for (const file of sourceFiles(SRC)) {
    const src = fs.readFileSync(file, "utf8");
    for (const m of src.matchAll(HEX)) {
      const c = classify(src, m.index);
      if (!c) continue;
      const key = `${c.kind}\t${normalize(m[0])}`;
      const entry = counts.get(key) ?? { n: 0, files: new Set() };
      entry.n++;
      entry.files.add(path.relative(SRC, file));
      counts.set(key, entry);
    }
  }
  for (const [key, { n, files }] of [...counts].sort((a, b) => b[1].n - a[1].n)) {
    console.log(`${String(n).padStart(4)}\t${key}\t${files.size} files`);
  }
}

function apply() {
  const map = JSON.parse(fs.readFileSync(MAP_FILE, "utf8"));
  let total = 0;
  for (const file of sourceFiles(SRC)) {
    const src = fs.readFileSync(file, "utf8");
    const reps = replacements(src, map);
    if (!reps.length) continue;
    let out = "";
    let last = 0;
    for (const r of reps) {
      out += src.slice(last, r.index) + r.text;
      last = r.index + r.length;
    }
    fs.writeFileSync(file, out + src.slice(last));
    total += reps.length;
    console.log(`${String(reps.length).padStart(4)}  ${path.relative(ROOT, file)}`);
  }
  console.log(`\n${total} colour(s) tokenized.`);
}

function revert() {
  let total = 0;
  for (const file of sourceFiles(SRC)) {
    const src = fs.readFileSync(file, "utf8");
    let n = 0;
    const out = src.replace(/var\(--mm-[\w-]+,\s?(#[0-9a-fA-F]{3,8}|rgba?\([^()]*\))\)/g, (_, original) => {
      n++;
      return original;
    });
    if (n) {
      fs.writeFileSync(file, out);
      total += n;
    }
  }
  console.log(`${total} colour(s) restored.`);
}

const modes = { inventory, apply, revert };
const mode = modes[process.argv[2]];
if (!mode) {
  console.error("usage: node scripts/theme-colors.mjs inventory|apply|revert");
  process.exit(2);
}
mode();
