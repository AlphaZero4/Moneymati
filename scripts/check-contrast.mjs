// WCAG contrast check for the theme tokens in src/theme/themes.css.
// Classic defines no tokens (it is the original design), so its fallbacks are checked as-is.
// Usage: node scripts/check-contrast.mjs        (exits 1 if a required pair fails)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const css = fs.readFileSync(path.join(root, "src/theme/themes.css"), "utf8");

// Original (Classic) values: the most-used colour behind each token.
const CLASSIC = {
  "--mm-surface": "#ffffff", "--mm-surface-alt": "#f5f0e8", "--mm-surface-tint": "#f0faf4",
  "--mm-ink": "#0d1f0d", "--mm-text": "#555555", "--mm-muted": "#6b7280",
  "--mm-brand": "#11d462", "--mm-brand-strong": "#1a7a4a", "--mm-brand-text": "#11d462", "--mm-deep": "#064e3b",
};

function tokens(theme) {
  const block = css.match(new RegExp(`:root\\[data-theme="${theme}"\\]\\s*{([^}]*)}`));
  const t = { ...CLASSIC };
  if (block) for (const m of block[1].matchAll(/(--mm-[\w-]+):\s*(#[0-9a-f]{6})/gi)) t[m[1]] = m[2];
  return t;
}

const lum = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

// [foreground, background, minimum ratio] — 4.5 body text, 3 large text / UI.
const PAIRS = [
  ["--mm-ink", "--mm-surface", 4.5], ["--mm-ink", "--mm-surface-alt", 4.5], ["--mm-ink", "--mm-surface-tint", 4.5],
  ["--mm-text", "--mm-surface", 4.5], ["--mm-text", "--mm-surface-alt", 4.5],
  ["--mm-muted", "--mm-surface", 3], ["--mm-muted", "--mm-surface-alt", 3],
  ["#ffffff", "--mm-deep", 4.5], ["--mm-brand-text", "--mm-deep", 3], ["#ffffff", "--mm-brand-strong", 3],
];

let failed = 0;
for (const theme of ["classic", "dark", "aqua"]) {
  const t = tokens(theme);
  const val = (k) => (k.startsWith("#") ? k : t[k]);
  for (const [fg, bg, min] of PAIRS) {
    const r = ratio(val(fg), val(bg));
    const ok = r >= min;
    // Classic is the original design and is reported, not enforced.
    if (!ok && theme !== "classic") failed++;
    console.log(`${ok ? "✓" : theme === "classic" ? "·" : "✗"} ${theme.padEnd(7)} ${fg} on ${bg}: ${r.toFixed(2)} (min ${min})`);
  }
}
if (failed) {
  console.error(`\n${failed} pair(s) below the minimum.`);
  process.exit(1);
}
