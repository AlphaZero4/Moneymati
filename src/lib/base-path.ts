const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/**
 * Prefix a root-relative URL (a file in public/ or a route used in a plain <a>) with the
 * deploy base path. Next's <Link> and router already add it, so never wrap their hrefs.
 * Idempotent: an already-prefixed path is returned unchanged.
 */
export function withBase(path: string): string {
  if (!path || !path.startsWith("/") || path.startsWith("//")) return path;
  if (BASE && (path === BASE || path.startsWith(`${BASE}/`))) return path;
  return `${BASE}${path}`;
}
