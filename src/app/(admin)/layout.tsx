import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";

// Phase 1: the admin panel needs the backend (Phase 2), so its pages are not reachable yet.
// The original server-side role check is in Documentation/phase2/server-reference/.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AdminLayout({ children: _children }: { children: ReactNode }) {
  return (
    <main
      style={{
        minHeight: "70vh",
        display: "grid",
        placeItems: "center",
        padding: 24,
        textAlign: "center",
        fontFamily: "'Inter', sans-serif",
      }}
    >
      <div>
        <h1 style={{ fontSize: 28, marginBottom: 8 }}>Admin panel is coming soon</h1>
        <p style={{ opacity: 0.7, marginBottom: 20 }}>
          It will be enabled once the backend is connected.
        </p>
        <Link href="/" style={{ fontWeight: 600, textDecoration: "underline" }}>
          Back to home
        </Link>
      </div>
    </main>
  );
}
