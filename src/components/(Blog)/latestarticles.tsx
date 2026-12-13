"use client";
import { apiFetch } from "@/lib/api";
import { withBase } from "@/lib/base-path";

import React, { useEffect, useState } from "react";
import { Playfair_Display, DM_Sans } from "@/lib/google-fonts";
import Image from "next/image";
import { blogArticles } from "@/data/blogs";

const playfair = Playfair_Display({ subsets: ["latin"], weight: ["700", "900"], variable: "--font-playfair" });
const dmSans = DM_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], variable: "--font-dm-sans" });

const tags = ["Mutual Funds", "Family", "Risk Migration", "Retirement", "NPS", "MoneyMati", "SmartWomenInvest", "Budgeting"];

/* ── Desktop card ── */
const DesktopArticleCard: React.FC<{ article: (typeof blogArticles)[number] }> = ({ article }) => {
  const imgSrc = article.image && article.image.trim() !== "" ? article.image : "/placeholder.svg";
  return (
    <a
      href={withBase(article.href)}
      style={{
        textDecoration: "none",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "var(--mm-surface, #ffffff)",
        borderRadius: "12px",
        overflow: "hidden",
        boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
        transition: "box-shadow 0.2s ease, transform 0.2s ease",
        cursor: "pointer",
        position: "relative",
        zIndex: 1,
        isolation: "isolate",
        color: "inherit",
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLAnchorElement).style.boxShadow = "0 6px 20px rgba(0,0,0,0.10)";
        (e.currentTarget as HTMLAnchorElement).style.transform = "translateY(-2px)";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLAnchorElement).style.boxShadow = "0 1px 4px rgba(0,0,0,0.06)";
        (e.currentTarget as HTMLAnchorElement).style.transform = "translateY(0)";
      }}
    >
      {/* Image */}
      <div style={{ position: "relative", width: "100%", height: "180px", backgroundColor: "var(--mm-track, #e2e8f0)" }}>
        {imgSrc ? (
          <Image
            src={imgSrc}
            alt={article.title || "Blog cover"}
            fill
            style={{ objectFit: "cover" }}
            onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
          />
        ) : null}
      </div>

      {/* Body — relative so footer can be absolute */}
      <div style={{
        padding: "16px 20px 52px", // bottom padding reserves space for pinned footer
        display: "flex",
        flexDirection: "column",
        gap: "8px",
        flex: 1,
        position: "relative",
      }}>
        <h3 style={{
          margin: 0,
          fontSize: "18px",
          lineHeight: "24px",
          fontWeight: 700,
          color: "var(--mm-ink, #1a1a1a)",
          fontFamily: "var(--font-playfair), serif",
        }}>
          {article.title}
        </h3>

        <p style={{
          margin: 0,
          fontSize: "13px",
          lineHeight: "20px",
          color: "var(--mm-muted, #64748b)",
          fontWeight: 400,
          fontFamily: "var(--font-dm-sans), sans-serif",
          display: "-webkit-box",
          WebkitLineClamp: 3,
          WebkitBoxOrient: "vertical",
          overflow: "hidden",
        }}>
          {article.excerpt}
        </p>

        {/* Footer pinned to bottom-right */}
        <div style={{
          position: "absolute",
          bottom: "14px",
          left: "20px",
          right: "20px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderTop: "1px solid var(--mm-border, #f1f5f9)",
          paddingTop: "10px",
        }}>
          {/* Author */}
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <div style={{
              backgroundColor: "#11D4621A",
              borderRadius: "4px",
              padding: "4px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}>
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                <path d="M4.66667 4.66667C4.025 4.66667 3.47569 4.43819 3.01875 3.98125C2.56181 3.52431 2.33333 2.975 2.33333 2.33333C2.33333 1.69167 2.56181 1.14236 3.01875 0.685417C3.47569 0.228472 4.025 0 4.66667 0C5.30833 0 5.85764 0.228472 6.31458 0.685417C6.77153 1.14236 7 1.69167 7 2.33333C7 2.975 6.77153 3.52431 6.31458 3.98125C5.85764 4.43819 5.30833 4.66667 4.66667 4.66667ZM0 9.33333V7.7C0 7.36944 0.0850694 7.06563 0.255208 6.78854C0.425347 6.51146 0.651389 6.3 0.933333 6.15417C1.53611 5.85278 2.14861 5.62674 2.77083 5.47604C3.39306 5.32535 4.025 5.25 4.66667 5.25C5.30833 5.25 5.94028 5.32535 6.5625 5.47604C7.18472 5.62674 7.79722 5.85278 8.4 6.15417C8.68194 6.3 8.90799 6.51146 9.07812 6.78854C9.24826 7.06563 9.33333 7.36944 9.33333 7.7V9.33333H0ZM1.16667 8.16667H8.16667V7.7C8.16667 7.59306 8.13993 7.49583 8.08646 7.40833C8.03299 7.32083 7.9625 7.25278 7.875 7.20417C7.35 6.94167 6.82014 6.74479 6.28542 6.61354C5.75069 6.48229 5.21111 6.41667 4.66667 6.41667C4.12222 6.41667 3.58264 6.48229 3.04792 6.61354C2.51319 6.74479 1.98333 6.94167 1.45833 7.20417C1.37083 7.25278 1.30035 7.32083 1.24688 7.40833C1.1934 7.49583 1.16667 7.59306 1.16667 7.7V8.16667ZM4.66667 3.5C4.9875 3.5 5.26215 3.38576 5.49062 3.15729C5.7191 2.92882 5.83333 2.65417 5.83333 2.33333C5.83333 2.0125 5.7191 1.73785 5.49062 1.50937C5.26215 1.2809 4.9875 1.16667 4.66667 1.16667C4.34583 1.16667 4.07118 1.2809 3.84271 1.50937C3.61424 1.73785 3.5 2.0125 3.5 2.33333C3.5 2.65417 3.61424 2.92882 3.84271 3.15729C4.07118 3.38576 4.34583 3.5 4.66667 3.5Z" fill="#11D462"/>
              </svg>
            </div>
            <span style={{
              fontSize: "13px",
              color: "var(--mm-text, #475569)",
              fontWeight: 500,
              fontFamily: "var(--font-dm-sans), sans-serif",
            }}>
              {article.author}
            </span>
          </div>

          {/* READ MORE — pinned bottom-right */}
          <span style={{
            display: "inline-flex",
            alignItems: "center",
            padding: "5px 12px",
            border: "1.5px solid var(--mm-border, #d1d5db)",
            borderRadius: "6px",
            fontFamily: "var(--font-dm-sans), sans-serif",
            fontWeight: 700,
            fontSize: "11px",
            letterSpacing: "0.4px",
            color: "var(--mm-ink, #0d2818)",
            whiteSpace: "nowrap",
          }}>
            READ MORE
          </span>
        </div>
      </div>
    </a>
  );
};

/* ── Mobile card ── */
const MobileArticleCard: React.FC<{ article: (typeof blogArticles)[number] }> = ({ article }) => {
  const initials = (article.author || "Blog")
    .split(" ")
    .map((w) => w[0] || "")
    .join("")
    .slice(0, 2)
    .toUpperCase() || "B";
  const primaryTag = Array.isArray(article.tags)
    ? article.tags[0]
    : typeof article.tags === "string"
      ? article.tags.split(",")[0]
      : "Blog";
  const imgSrc = article.image && article.image.trim() !== "" ? article.image : "/placeholder.svg";
  return (
    <a
      href={withBase(article.href)}
      style={{
        textDecoration: "none",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "var(--mm-surface, #ffffff)",
        borderRadius: "16px",
        overflow: "hidden",
        color: "inherit",
        boxShadow: "0 2px 12px rgba(0,0,0,0.08)",
      }}
    >
      <div style={{ position: "relative", width: "100%", height: "200px", backgroundColor: "var(--mm-track, #e2e8f0)" }}>
        {imgSrc ? (
          <Image
            src={imgSrc}
            alt={article.title || "Blog cover"}
            fill
            style={{ objectFit: "cover" }}
            onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
          />
        ) : null}
      </div>

      <div style={{ padding: "16px 16px 20px", display: "flex", flexDirection: "column", gap: "10px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          {article.tags && (
            <span style={{
              fontFamily: "var(--font-dm-sans), sans-serif",
              fontSize: "11px",
              fontWeight: 700,
              letterSpacing: "0.6px",
              textTransform: "uppercase",
              color: "var(--mm-brand-text, #11D462)",
              backgroundColor: "rgba(17,212,98,0.10)",
              padding: "3px 10px",
              borderRadius: "20px",
            }}>{primaryTag}</span>
          )}
          <span style={{ fontSize: "12px", color: "var(--mm-muted, #94a3b8)", fontFamily: "var(--font-dm-sans), sans-serif" }}>{article.readTime}</span>
        </div>

        <h3 style={{
          margin: 0,
          fontSize: "20px",
          lineHeight: "28px",
          fontWeight: 700,
          color: "var(--mm-ink, #1a1a1a)",
          fontFamily: "var(--font-playfair), serif",
        }}>{article.title}</h3>

        <p style={{
          margin: 0,
          fontSize: "13px",
          lineHeight: "20px",
          color: "var(--mm-muted, #64748b)",
          fontFamily: "var(--font-dm-sans), sans-serif",
        }}>{article.excerpt}</p>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: "8px", borderTop: "1px solid var(--mm-border, #f1f5f9)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <div style={{
              width: "28px", height: "28px", borderRadius: "50%",
              backgroundColor: "var(--mm-deep, #004D40)",
              display: "flex", alignItems: "center", justifyContent: "center",
              flexShrink: 0,
            }}>
              <span style={{ fontSize: "10px", fontWeight: 700, color: "#ffffff", fontFamily: "var(--font-dm-sans), sans-serif" }}>{initials}</span>
            </div>
            <span style={{ fontSize: "13px", color: "var(--mm-text, #475569)", fontWeight: 500, fontFamily: "var(--font-dm-sans), sans-serif" }}>{article.author}</span>
          </div>
          <span style={{ fontSize: "13px", fontWeight: 600, color: "var(--mm-ink, #004D40)", fontFamily: "var(--font-dm-sans), sans-serif" }}>Read More →</span>
        </div>
      </div>
    </a>
  );
};

const WeeklyDigest: React.FC = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<{ type: "success" | "error" | "info"; message: string } | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async () => {
    setStatus(null);
    if (!email.trim() || !name.trim()) {
      setStatus({ type: "error", message: "Please enter name and email." });
      return;
    }
    setLoading(true);
    try {
      const res = await apiFetch("/api/personalize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: name.trim(),
          email: email.trim(),
          phone: "",
          occupation: "subscriber",
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 201 || data?.ok) {
        setStatus({ type: "success", message: "Subscribed successfully!" });
        setName("");
        setEmail("");
      } else if (res.status === 409 || data?.duplicate) {
        setStatus({ type: "info", message: "You are already subscribed." });
      } else {
        setStatus({ type: "error", message: data?.message || data?.error || "Subscription failed. Please retry." });
      }
    } catch (err) {
      setStatus({ type: "error", message: "Network error. Please retry." });
    } finally {
      setLoading(false);
    }
  };

  const statusColor =
    status?.type === "success" ? "#16a34a" : status?.type === "info" ? "#2563eb" : "#ef4444";
  const statusBg =
    status?.type === "success" ? "rgba(22,163,74,0.12)" : status?.type === "info" ? "rgba(37,99,235,0.12)" : "rgba(239,68,68,0.12)";

  return (
    <div style={{ backgroundColor: "var(--mm-surface-alt, rgba(240, 247, 244, 0.75))", borderRadius: "16px", padding: "24px", display: "flex", flexDirection: "column", gap: "14px" }}>
      <div style={{ width: "44px", height: "44px", borderRadius: "10px", backgroundColor: "var(--mm-deep, #004D40)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <svg width="20" height="20" fill="none" viewBox="0 0 24 24">
          <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          <polyline points="22,6 12,13 2,6" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </div>
      <div>
        <h3 style={{ margin: "0 0 6px", fontSize: "20px", fontWeight: 700, color: "var(--mm-ink, #1a1a1a)", fontFamily: "var(--font-playfair), serif" }}>Join the Weekly Digest</h3>
        <p style={{ margin: 0, fontSize: "13px", lineHeight: "20px", color: "var(--mm-muted, #64748b)", fontFamily: "var(--font-dm-sans), sans-serif" }}>Get expert financial tips and market insights delivered straight to your inbox every Monday.</p>
      </div>
      <input
        type="text"
        placeholder="Your full name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        style={{ width: "100%", padding: "12px 16px", borderRadius: "8px", border: "1px solid var(--mm-border, #e2e8f0)", backgroundColor: "var(--mm-surface-alt, rgba(255,255,255,0.8))", fontSize: "14px", color: "var(--mm-ink, #1a1a1a)", outline: "none", boxSizing: "border-box", fontFamily: "var(--font-dm-sans), sans-serif" }}
      />
      <input type="email" placeholder="Your email address" value={email} onChange={(e) => setEmail(e.target.value)} style={{ width: "100%", padding: "12px 16px", borderRadius: "8px", border: "1px solid var(--mm-border, #e2e8f0)", backgroundColor: "var(--mm-surface-alt, rgba(255,255,255,0.8))", fontSize: "14px", color: "var(--mm-ink, #1a1a1a)", outline: "none", boxSizing: "border-box", fontFamily: "var(--font-dm-sans), sans-serif" }} />
      <button
        style={{ width: "100%", padding: "14px", borderRadius: "40px", backgroundColor: "var(--mm-deep, #004D40)", border: "none", cursor: loading ? "wait" : "pointer", fontSize: "15px", fontWeight: 700, color: "#ffffff", letterSpacing: "0.2px", fontFamily: "var(--font-dm-sans), sans-serif", opacity: loading ? 0.7 : 1 }}
        onClick={handleSubscribe}
        disabled={loading}
      >
        {loading ? "Submitting..." : "Subscribe Now"}
      </button>
      {status && (
        <p style={{ margin: "4px 0 0", fontSize: "12px", textAlign: "center", color: statusColor, background: statusBg, padding: "8px 10px", borderRadius: "8px", fontFamily: "var(--font-dm-sans), sans-serif" }}>
          {status.message}
        </p>
      )}
      <p style={{ margin: 0, fontSize: "11px", color: "var(--mm-muted, #94a3b8)", textAlign: "center", fontFamily: "var(--font-dm-sans), sans-serif" }}>We respect your privacy. Unsubscribe at any time.</p>
    </div>
  );
};

const PopularTags: React.FC = () => (
  <div style={{ display: "flex", flexDirection: "column", gap: "14px", backgroundColor: "var(--mm-surface-alt, #f5f0e8)", paddingTop: "4px", position: "relative", zIndex: 5, isolation: "isolate" }}>
    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
      <svg width="20" height="16" viewBox="0 0 20 16" fill="none">
        <path d="M2 16C1.45 16 0.979167 15.8042 0.5875 15.4125C0.195833 15.0208 0 14.55 0 14V2C0 1.45 0.195833 0.979167 0.5875 0.5875C0.979167 0.195833 1.45 0 2 0H13C13.3167 0 13.6167 0.0708333 13.9 0.2125C14.1833 0.354167 14.4167 0.55 14.6 0.8L20 8L14.6 15.2C14.4167 15.45 14.1833 15.6458 13.9 15.7875C13.6167 15.9292 13.3167 16 13 16H2ZM2 14H13L17.5 8L13 2H2V14Z" fill="#11D462"/>
      </svg>
      <h3 style={{ margin: 0, fontSize: "18px", fontWeight: 700, color: "var(--mm-ink, #1a1a1a)", fontFamily: "var(--font-playfair), serif" }}>Popular Tags</h3>
    </div>
    <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
      {tags.map((tag) => (
        <span key={tag} style={{ padding: "6px 14px", borderRadius: "8px", border: "1px solid var(--mm-border, #e2e8f0)", fontSize: "13px", fontWeight: 500, color: "var(--mm-text, #475569)", cursor: "pointer", backgroundColor: "var(--mm-surface-alt, #F1F5F9)", transition: "all 0.15s ease", fontFamily: "var(--font-dm-sans), sans-serif" }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLSpanElement).style.backgroundColor = "var(--mm-deep, #004D40)"; (e.currentTarget as HTMLSpanElement).style.color = "#ffffff"; (e.currentTarget as HTMLSpanElement).style.borderColor = "#004D40"; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLSpanElement).style.backgroundColor = "var(--mm-surface-alt, #F1F5F9)"; (e.currentTarget as HTMLSpanElement).style.color = "var(--mm-text, #475569)"; (e.currentTarget as HTMLSpanElement).style.borderColor = "var(--mm-border, #e2e8f0)"; }}
        >{tag}</span>
      ))}
    </div>
  </div>
);

const Pagination: React.FC<{ current: number; total: number; onChange: (p: number) => void }> = ({ current, total, onChange }) => (
  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", paddingTop: "8px" }}>
    <button onClick={() => onChange(Math.max(1, current - 1))} style={{ width: "36px", height: "36px", borderRadius: "50%", border: "1px solid var(--mm-border, #e2e8f0)", backgroundColor: "var(--mm-surface, #fff)", cursor: "pointer", fontSize: "16px", color: "var(--mm-text, #475569)", display: "flex", alignItems: "center", justifyContent: "center" }}>‹</button>
    {Array.from({ length: total }, (_, i) => i + 1).map((p) => (
      <button key={p} onClick={() => onChange(p)} style={{ width: "36px", height: "36px", borderRadius: "50%", border: current === p ? "none" : "1px solid var(--mm-border, #e2e8f0)", backgroundColor: current === p ? "var(--mm-deep, #004D40)" : "var(--mm-surface, #fff)", cursor: "pointer", fontSize: "14px", fontWeight: 600, color: current === p ? "#fff" : "var(--mm-text, #475569)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--font-dm-sans), sans-serif" }}>{p}</button>
    ))}
    <button onClick={() => onChange(Math.min(total, current + 1))} style={{ width: "36px", height: "36px", borderRadius: "50%", border: "1px solid var(--mm-border, #e2e8f0)", backgroundColor: "var(--mm-surface, #fff)", cursor: "pointer", fontSize: "16px", color: "var(--mm-text, #475569)", display: "flex", alignItems: "center", justifyContent: "center" }}>›</button>
  </div>
);

export default function LatestArticles() {
  const [page, setPage] = useState(1);
  const [articles, setArticles] = useState(blogArticles);
  const PAGE_SIZE = 4;

  useEffect(() => {
    let cancelled = false;
    apiFetch("/api/blog?published=true")
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        const incoming = Array.isArray(data?.data) ? data.data : [];
        const published = incoming.filter((p) => p.published !== false);
        const merged = [...published, ...blogArticles].reduce((acc, item) => {
          const key = (item.slug ?? item.id ?? item.title ?? "").toString();
          if (!key) return acc;
          if (!acc.some((x) => (x.slug ?? x.id ?? x.title ?? "").toString() === key)) {
            acc.push(item);
          }
          return acc;
        }, [] as typeof blogArticles);
        setArticles(merged.length ? merged : blogArticles);
      })
      .catch(() => setArticles(blogArticles));
    return () => { cancelled = true; };
  }, []);

  useEffect(() => { setPage(1); }, [articles.length]);

  const totalPages = Math.max(1, Math.ceil(articles.length / PAGE_SIZE));
  const visibleArticles = articles.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <section
      className={`${playfair.variable} ${dmSans.variable}`}
      style={{ backgroundColor: "var(--mm-surface-alt, #f5f0e8)", padding: "48px 40px", position: "relative", overflow: "hidden" }}
    >
      <style>{`
        @media (max-width: 640px) {
          .latest-section {
            padding: 24px 16px !important;
          }
          .latest-grid {
            display: flex !important;
            flex-direction: column !important;
            gap: 0 !important;
          }
          .desktop-cards-grid { display: none !important; }
          .mobile-cards-list {
            display: flex !important;
            flex-direction: column !important;
            gap: 12px !important;
          }
          .latest-sidebar { margin-top: 20px; }
        }
      `}</style>

      <div className="latest-deco" style={{ position: "absolute", top: "200px", left: "50%", transform: "translateX(-50%)", zIndex: 0, opacity: 0.6, pointerEvents: "none", display: "flex" }}>
        <svg width="965" height="306" viewBox="0 0 965 306" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M0 305.5C15.4354 299.924 31.8263 293.98 47.2054 288.444C190.536 236.862 333.766 186.541 477.968 138.103C622.177 90.5243 766.394 40.9642 914.866 7.55337C930.335 4.39589 948.679 1.0486 964.5 0C948.674 0.982021 930.312 4.26774 914.829 7.36718C766.199 40.2597 621.867 89.5736 477.65 137.155C333.437 185.597 190.289 236.175 47.1406 288.266C31.7818 293.858 15.4126 299.861 0 305.5Z" fill="#677E73"/>
        </svg>
        <svg width="965" height="306" viewBox="0 0 965 306" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ marginLeft: "-800px" }}>
          <path d="M0 305.5C15.4354 299.924 31.8263 293.98 47.2054 288.444C190.536 236.862 333.766 186.541 477.968 138.103C622.177 90.5243 766.394 40.9642 914.866 7.55337C930.335 4.39589 948.679 1.0486 964.5 0C948.674 0.982021 930.312 4.26774 914.829 7.36718C766.199 40.2597 621.867 89.5736 477.65 137.155C333.437 185.597 190.289 236.175 47.1406 288.266C31.7818 293.858 15.4126 299.861 0 305.5Z" fill="#677E73"/>
        </svg>
      </div>

      <div style={{ maxWidth: "1200px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "32px", position: "relative", zIndex: 1 }}>
        <div className="latest-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr 300px", gap: "24px", alignItems: "start" }}>
          <div className="latest-articles-col" style={{ gridColumn: "1 / 3", display: "flex", flexDirection: "column", gap: "20px", position: "relative", zIndex: 1, isolation: "isolate", backgroundColor: "var(--mm-surface-alt, #f5f0e8)" }}>
            <div className="latest-articles-header" style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <h2 style={{ margin: 0, fontSize: "28px", fontWeight: 900, color: "var(--mm-ink, #1a1a1a)", fontFamily: "var(--font-playfair), serif" }}>Latest Insights</h2>
            </div>

            <div className="desktop-cards-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
              {visibleArticles.map((article) => (
                <DesktopArticleCard key={article.id ?? article.title} article={article} />
              ))}
            </div>

            <div className="mobile-cards-list" style={{ display: "none" }}>
              {visibleArticles.map((article) => (
                <MobileArticleCard key={article.id ?? article.title} article={article} />
              ))}
            </div>
          </div>

          <div className="latest-sidebar" style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            <WeeklyDigest />
            <PopularTags />
          </div>
        </div>

        <Pagination current={page} total={totalPages} onChange={setPage} />
      </div>
    </section>
  );
}
