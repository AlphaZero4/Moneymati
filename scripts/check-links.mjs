// Post-build check: every internal href/src/url() in the exported HTML must resolve to a built file.
// Case-sensitive (GitHub Pages is), even on case-insensitive local file systems.
// Usage: node scripts/check-links.mjs [outDir] [basePath]
import fs from "node:fs";
import path from "node:path";

const out = path.resolve(process.argv[2] ?? "out");
const base = (process.argv[3] ?? process.env.NEXT_PUBLIC_BASE_PATH ?? "/Moneymati").replace(/\/$/, "");

const dirCache = new Map();
function existsExact(abs) {
  const rel = path.relative(out, abs);
  if (rel.startsWith("..")) return false;
  let dir = out;
  for (const part of rel.split(path.sep).filter(Boolean)) {
    if (!dirCache.has(dir)) dirCache.set(dir, fs.existsSync(dir) ? new Set(fs.readdirSync(dir)) : new Set());
    if (!dirCache.get(dir).has(part)) return false;
    dir = path.join(dir, part);
  }
  return true;
}

function* walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (p.endsWith(".html")) yield p;
  }
}

function resolves(urlPath) {
  let p = urlPath.split(/[?#]/)[0].replace(/&amp;/g, "&");
  try {
    p = decodeURIComponent(p);
  } catch {
    return false;
  }
  if (base && (p === base || p.startsWith(`${base}/`))) p = p.slice(base.length) || "/";
  else if (base) return false; // root-relative link that forgot the base path
  const file = path.join(out, p);
  const isFile = existsExact(file) && fs.statSync(file).isFile();
  return isFile || existsExact(path.join(file, "index.html")) || existsExact(`${file}.html`);
}

function candidates(attr, value) {
  if (attr === "srcset") return value.split(",").map((s) => s.trim().split(/\s+/)[0]);
  return [value.trim()];
}

const broken = [];
let checked = 0;
function check(file, attr, value) {
  for (const c of candidates(attr, value)) {
    if (!c.startsWith("/") || c.startsWith("//")) continue;
    checked++;
    if (!resolves(c)) broken.push(`${path.relative(out, file)} -> ${c}`);
  }
}

for (const file of walk(out)) {
  const html = fs.readFileSync(file, "utf8");
  // A withBase() call that ended up inside CSS/HTML text instead of being evaluated.
  if (html.includes("withBase(")) broken.push(`${path.relative(out, file)} -> unevaluated withBase( in markup`);
  for (const m of html.matchAll(/\b(href|src|srcset|poster|data)="([^"]+)"/g)) check(file, m[1], m[2]);
  // url('/a (1).svg') quoted (may contain parentheses), or url(/a.svg) unquoted
  for (const m of html.matchAll(/url\((?:&quot;|&#x27;|'|")(\/.+?)(?:&quot;|&#x27;|'|")\)/g)) check(file, "url", m[1]);
  for (const m of html.matchAll(/url\((\/[^)"'&\s]+)\)/g)) check(file, "url", m[1]);
}

if (broken.length) {
  const unique = [...new Set(broken)];
  console.error(`✗ ${unique.length} broken internal link(s):\n  ${unique.join("\n  ")}`);
  process.exit(1);
}
console.log(`✓ ${checked} internal links OK`);
