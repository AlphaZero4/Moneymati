// Serve the static export (out/) under the base path, like GitHub Pages does.
// Usage: node scripts/serve-out.mjs [port]   (after `npm run build`)
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { pipeline } from "node:stream";

const out = path.resolve("out");
const base = (process.env.NEXT_PUBLIC_BASE_PATH ?? "/Moneymati").replace(/\/$/, "");
const port = Number(process.argv[2] ?? process.env.PORT ?? 4321);

const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp",
  ".gif": "image/gif", ".ico": "image/x-icon", ".pdf": "application/pdf", ".mp4": "video/mp4", ".txt": "text/plain",
  ".woff2": "font/woff2", ".mjs": "text/javascript",
};

function resolveFile(urlPath) {
  const file = path.resolve(out, `.${urlPath}`);
  const rel = path.relative(out, file);
  if (rel.startsWith("..") || path.isAbsolute(rel)) return null; // outside out/
  for (const f of [file, path.join(file, "index.html"), `${file}.html`]) {
    if (fs.existsSync(f) && fs.statSync(f).isFile()) return f;
  }
  return null;
}

http
  .createServer((req, res) => {
    let p;
    try {
      p = decodeURIComponent(new URL(req.url ?? "/", "http://x").pathname);
    } catch {
      res.writeHead(400).end();
      return;
    }
    if (base && p === "/") {
      res.writeHead(302, { Location: `${base}/` }).end();
      return;
    }
    if (base && !(p === base || p.startsWith(`${base}/`))) p = "/__missing__";
    else p = p.slice(base.length) || "/";
    const file = resolveFile(p);
    const status = file ? 200 : 404;
    const target = file ?? path.join(out, "404.html");
    res.writeHead(status, { "Content-Type": TYPES[path.extname(target)] ?? "application/octet-stream" });
    pipeline(fs.createReadStream(target), res, () => {}); // destroys the stream if the client disconnects
  })
  .listen(port, () => console.log(`Serving out/ at http://localhost:${port}${base}/`));
