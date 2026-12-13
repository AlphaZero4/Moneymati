// Data seam between the UI and the backend.
//
// Components call apiFetch("/api/...") exactly where they used to call fetch("/api/..."), and get a
// standard Response with the same JSON shape the old Next.js API routes returned.
//
// Phase 1 (static GitHub Pages, no server):
//   - reads return [] or seed data, so components show their built-in static content;
//   - form submissions (appointments, leads, newsletter) are POSTed as JSON to
//     NEXT_PUBLIC_FORM_ENDPOINT (Google Apps Script / Web3Forms / Formspree), or, when that is
//     not set, open a pre-filled email to NEXT_PUBLIC_CONTACT_EMAIL;
//   - admin and account endpoints answer 503 "coming soon".
// Phase 2 replaces the body of apiFetch (e.g. with Supabase); callers do not change.
// The original route handlers are in Documentation/phase2/server-reference/api/.

import { SOCIAL_POSTS } from "@/data/socialPosts";

const FORM_ENDPOINT = process.env.NEXT_PUBLIC_FORM_ENDPOINT ?? "";
// Web3Forms identifies the form by a public access key (safe to expose by design).
const FORM_ACCESS_KEY = process.env.NEXT_PUBLIC_FORM_ACCESS_KEY ?? "";
// Apps Script web apps only accept "simple" CORS requests, so they get text/plain; others get JSON.
const IS_APPS_SCRIPT = /^https:\/\/script\.google(usercontent)?\.com\//.test(FORM_ENDPOINT);
const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "support@moneymati.com";

/** Lead-type submissions the static site can forward. */
const FORM_ROUTES: Record<string, string> = {
  "/api/appointments": "Appointment request",
  "/api/personalize": "Personalised plan / newsletter sign-up",
  "/api/subscribers": "Newsletter subscription",
  "/api/contact": "Contact message",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

const comingSoon = () =>
  json({ error: "This feature is coming soon. Please email us instead." }, 503);

function readBody(init?: RequestInit): Record<string, unknown> {
  if (typeof init?.body !== "string") return {};
  try {
    const parsed: unknown = JSON.parse(init.body);
    return parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

async function submitForm(kind: string, data: Record<string, unknown>): Promise<Response> {
  const submittedAt = new Date().toISOString();

  if (FORM_ENDPOINT) {
    try {
      const res = await fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": IS_APPS_SCRIPT ? "text/plain;charset=utf-8" : "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          ...(FORM_ACCESS_KEY ? { access_key: FORM_ACCESS_KEY, subject: `Moneymati website: ${kind}` } : {}),
          kind,
          submittedAt,
          ...data,
        }),
      });
      if (!res.ok) return json({ error: "Could not send your request. Please try again." }, 502);
    } catch {
      return json({ error: "Network error. Please retry." }, 502);
    }
    return json({ ok: true, ...data, createdAt: submittedAt });
  }

  if (typeof window === "undefined") return comingSoon();
  const lines = Object.entries(data)
    .filter(([, v]) => v !== undefined && v !== null && String(v).trim() !== "")
    .map(([k, v]) => `${k}: ${String(v)}`);
  const href =
    `mailto:${CONTACT_EMAIL}` +
    `?subject=${encodeURIComponent(`Moneymati website: ${kind}`)}` +
    `&body=${encodeURIComponent(lines.join("\n"))}`;
  window.location.href = href;
  return json({ ok: true, via: "email", ...data, createdAt: submittedAt });
}

export async function apiFetch(path: string, init?: RequestInit): Promise<Response> {
  const method = (init?.method ?? "GET").toUpperCase();
  const route = path.split("?")[0].replace(/\/$/, "");

  if (method === "POST" && route in FORM_ROUTES) return submitForm(FORM_ROUTES[route], readBody(init));
  if (method === "POST" && route === "/api/logout") return json({ ok: true });

  if (method === "GET") {
    switch (route) {
      case "/api/social/latest":
        return json({ items: SOCIAL_POSTS, source: "fallback" });
      case "/api/webinars":
      case "/api/reviews":
      case "/api/blog":
        return json({ items: [] }); // components merge these with their static content
    }
  }

  return comingSoon();
}
