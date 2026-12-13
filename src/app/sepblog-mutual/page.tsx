"use client";
import { withBase } from "@/lib/base-path";
import { apiFetch } from "@/lib/api";

import React, { useState } from "react";
import Image from "next/image";
import Header from "@/components/header";
import Footer from "@/components/footer";
import { useRouter } from "next/navigation";

const relatedArticles = [
  { tag: "READ MORE", image: withBase("/blog-family.svg"), title: "Family's Financial Goals", showTag: false },
  { tag: "READ MORE", image: withBase("/blog-blackswan.svg"), title: "How to deal with losses during black swan events?", showTag: true },
  { tag: "READ MORE", image: withBase("/blog-ulips.svg"), title: "Problem with ULIPs", showTag: true },
];

function Breadcrumb() {
  const router = useRouter();
  return (
    <nav className="breadcrumb anim-breadcrumb" style={{ marginBottom: "20px", display: "flex", alignItems: "center", flexWrap: "wrap" }}>
      <a href={withBase("/")} onClick={e => { e.preventDefault(); router.push("/"); }}>Home</a><span>&gt;</span>
      <a href={withBase("/Blog")} onClick={e => { e.preventDefault(); router.push("/Blog"); }}>Blog</a><span>&gt;</span>
      <a href={withBase("/Blog")} onClick={e => { e.preventDefault(); router.push("/Blog"); }}>Investing</a><span>&gt;</span>
      <span style={{ color: "var(--mm-text, #555)", fontWeight: 400 }}>Mutual Funds: The Midas Touch for your Portfolio</span>
    </nav>
  );
}

export default function MutualFundsMidas() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const subscribe = async () => {
    if (!email.trim()) return;
    const res = await apiFetch("/api/subscribers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim() }),
    });
    if (res.ok) setSubscribed(true);
    else alert("Could not subscribe right now. Please try again.");
  };

  return (
    <>
      <Header />
      <div className="mfm-page" style={{ fontFamily: "'Inter', sans-serif", background: "var(--mm-surface-alt, #f5f3ee)", minHeight: "100vh" }}>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,800;0,900;1,700&family=Dancing+Script:wght@700&family=Inter:wght@400;500;600;700;800&display=swap');

          .mfm-page * { box-sizing: border-box; }

          .breadcrumb a { color: var(--mm-text, #555); text-decoration: none; font-size: 13px; font-family: 'Inter', sans-serif; }
          .breadcrumb a:hover { text-decoration: underline; }
          .breadcrumb span { color: var(--mm-text, #555); font-size: 13px; font-family: 'Inter', sans-serif; margin: 0 4px; }

          .tag-pill { display: inline-block; background: var(--mm-track, #e8e6df); border-radius: 9999px; padding: 5px 14px; font-family: 'Inter', sans-serif; font-size: 13px; color: var(--mm-ink, #444); margin-right: 8px; margin-bottom: 8px; font-weight: 500; }

          .newsletter-input { flex: 1; padding: 12px 18px; border-radius: 9999px; border: 1px solid var(--mm-border, #ddd); background: var(--mm-surface, #fff); font-family: 'Inter', sans-serif; font-size: 14px; color: var(--mm-ink, #333); outline: none; min-width: 0; }
          .newsletter-input::placeholder { color: var(--mm-muted, #aaa); }

          .join-btn { background: #2d5a3d; color: #fff; border: none; border-radius: 9999px; padding: 12px 28px; font-family: 'Inter', sans-serif; font-size: 14px; font-weight: 700; cursor: pointer; white-space: nowrap; }
          .join-btn:hover { background: var(--mm-deep, #234a31); }

          .related-card { background: var(--mm-surface, #fff); border-radius: 12px; overflow: hidden; }
          .read-more-link { font-family: 'Inter', sans-serif; font-size: 12px; font-weight: 700; color: var(--mm-brand-strong, #2d8a5e); text-decoration: none; letter-spacing: 0.5px; text-transform: uppercase; }
          .read-more-link:hover { text-decoration: underline; }

          .page-container { max-width: 1100px; margin: 0 auto; padding: 0; }

          /* ── Reusable layout classes ── */
          .hero-wrapper { padding-bottom: 48px; max-width: 1100px; margin: 0 auto; }
          .body-container { max-width: 1100px; margin: 0 auto; padding: 0; }
          .related-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 20px; }
          .newsletter-row { display: flex; gap: 10px; max-width: 460px; margin: 0 auto 12px; }

          @keyframes fadeInUp   { from { opacity: 0; transform: translateY(40px); }  to { opacity: 1; transform: translateY(0); } }
          @keyframes fadeIn     { from { opacity: 0; }                                to { opacity: 1; } }
          @keyframes scaleIn    { from { opacity: 0; transform: scale(0.95); }        to { opacity: 1; transform: scale(1); } }
          @keyframes cardIn     { from { opacity: 0; transform: translateY(24px); }   to { opacity: 1; transform: translateY(0); } }

          .anim-breadcrumb { animation: fadeIn    0.5s ease 0.1s  both; }
          .anim-badge      { animation: fadeIn    0.5s ease 0.2s  both; }
          .anim-title      { animation: fadeInUp  0.7s ease 0.25s both; }
          .anim-meta       { animation: fadeIn    0.5s ease 0.4s  both; }
          .anim-hero-img   { animation: scaleIn   0.8s ease 0.3s  both; }
          .anim-body       { animation: fadeInUp  0.6s ease 0.4s  both; }
          .anim-insight    { animation: fadeInUp  0.6s ease 0.5s  both; }
          .anim-section    { animation: fadeInUp  0.6s ease 0.55s both; }
          .anim-quote      { animation: scaleIn   0.7s ease 0.6s  both; }
          .anim-tags       { animation: fadeIn    0.6s ease 0.65s both; }
          .anim-newsletter { animation: scaleIn   0.7s ease 0.5s  both; }
          .anim-related-hd { animation: fadeInUp  0.6s ease 0.55s both; }
          .anim-rel-card-1 { animation: cardIn   0.6s ease 0.6s  both; }
          .anim-rel-card-2 { animation: cardIn   0.6s ease 0.7s  both; }
          .anim-rel-card-3 { animation: cardIn   0.6s ease 0.8s  both; }

          /* ── Mobile styles ── */
          @media (max-width: 768px) {
            .page-container { padding: 0 20px; }
            .body-container { padding: 0 20px; }
            .hero-wrapper { padding: 0 20px 32px; }

            .anim-hero-img { border-radius: 12px !important; }

            /* Quote block: tighten padding and remove br */
            .anim-quote { padding: 20px 20px !important; text-align: left !important; }

            /* Related articles: single column */
            .related-grid { grid-template-columns: 1fr; }

            /* Newsletter: stack input + button */
            .newsletter-row { flex-direction: column; gap: 10px; max-width: 100%; }
            .newsletter-input { width: 100%; }
            .join-btn { width: 100%; text-align: center; }

            /* Section top padding */
            .mfm-page > div:first-child { padding-top: 24px !important; }
          }

          @media (max-width: 480px) {
            .page-container { padding: 0 16px; }
            .body-container { padding: 0 16px; }
            .hero-wrapper { padding: 0 16px 24px; }

            .anim-insight { padding: 16px 18px !important; }
          }
        `}</style>

        {/* ── Breadcrumb + Title + Meta ── */}
        <div style={{ background: "var(--mm-surface-alt, #f5f3ee)", padding: "40px 0 0" }}>
          <div className="page-container">
            <Breadcrumb />

            {/* Badge */}
            <div className="anim-badge" style={{ display: "inline-block", background: "rgba(6,78,59,0.10)", border: "1px solid rgba(6,78,59,0.15)", borderRadius: 9999, padding: "4px 12px", marginBottom: 18, fontFamily: "'Inter', sans-serif", fontSize: 11, fontWeight: 600, color: "var(--mm-ink, #064E3B)", letterSpacing: "0.8px", textTransform: "uppercase" }}>
              Featured Article
            </div>

            {/* Title */}
            <h1 className="anim-title" style={{ marginBottom: 16, lineHeight: 1.1 }}>
              <span style={{ fontFamily: "'Playfair Display', serif", fontWeight: 900, fontSize: "clamp(28px,5vw,54px)", color: "var(--mm-ink, #0d1f0d)" }}>
                Mutual Funds:
              </span>
              {" "}
              <span style={{ fontFamily: "'Dancing Script', cursive", fontWeight: 700, fontSize: "clamp(28px,5vw,54px)", color: "var(--mm-ink, #064E3B)" }}>
                The Midas touch for your Portfolio
              </span>
            </h1>

            {/* Meta */}
            <div className="anim-meta" style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: 20, fontFamily: "'Inter', sans-serif", fontSize: 13, color: "var(--mm-muted, #888)" }}>
              <span>Oct 24, 2023</span>
              <span style={{ width: 4, height: 4, borderRadius: "50%", background: "#888", display: "inline-block" }} />
              <span>6 min read</span>
            </div>
          </div>

          {/* ── Hero Image ── */}
          <div className="hero-wrapper">
            <div
              className="anim-hero-img"
              style={{
                borderRadius: "16px",
                overflow: "hidden",
                width: "100%",
                position: "relative",
                aspectRatio: "16/7",
                backgroundColor: "var(--mm-deep, #111)",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={withBase("/Hero Section2.svg")}
                alt="Mutual Funds Investment"
                style={{
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  width: "120%",
                  height: "120%",
                  transform: "translate(-50%, -50%)",
                  objectFit: "cover",
                  objectPosition: "center",
                  display: "block",
                }}
              />
            </div>
          </div>
        </div>

        {/* ── Article Body ── */}
        <div style={{ paddingBottom: 8 }}>
          <div className="body-container">

            <p className="anim-body" style={{ fontFamily: "'Inter', sans-serif", fontSize: 15, lineHeight: 1.85, color: "var(--mm-ink, #222)", marginBottom: 20 }}>
              Add the midas touch to your portfolio 🌟
            </p>

            <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 15, lineHeight: 1.85, color: "var(--mm-ink, #333)", marginBottom: 20 }}>
              As the founder of Moneymati, I've seen firsthand how a well-structured asset allocation strategy can be the game-changer in building wealth. It's not just about chasing returns—it's about balancing growth, stability, and risk.
            </p>

            <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 15, lineHeight: 1.85, color: "var(--mm-ink, #333)", marginBottom: 28 }}>
              A 50 debt and 50 equity asset allocation is subject to higher volatility as shown over a 10 year period. A 60 equity, 40 debt fund as internationally accepted too has shown moderate returns.
            </p>

            {/* Gold Insight Card */}
            <div className="anim-insight" style={{ background: "var(--mm-surface-tint, #f0faf4)", border: "1px solid var(--mm-border, #c3e6d0)", borderRadius: 12, padding: "22px 28px", marginBottom: 32 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                <span style={{ fontSize: 16 }}>⚡</span>
                <span style={{ fontFamily: "'Inter', sans-serif", fontWeight: 700, fontSize: 15, color: "var(--mm-ink, #0d1f0d)" }}>The 10% Gold Insight</span>
              </div>
              <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 14, color: "var(--mm-ink, #333)", lineHeight: 1.8, margin: 0 }}>
                One powerful insight we've observed over the last decade: adding just <strong>10% gold</strong> to a diversified portfolio can enhance overall returns by at least <strong>15%</strong>.
              </p>
            </div>

            <h2 className="anim-section" style={{ fontFamily: "'Inter', sans-serif", fontWeight: 700, fontSize: 22, color: "var(--mm-ink, #0d1f0d)", marginBottom: 14 }}>
              Enhanced Returns
            </h2>
            <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 15, lineHeight: 1.85, color: "var(--mm-ink, #333)", marginBottom: 32 }}>
              Historical data consistently shows that gold can boost portfolio performance while reducing drawdowns. It acts as a stabilizer when equity markets face turbulence, providing that essential "Midas Touch" that protects and grows your wealth simultaneously.
            </p>

            {/* Quote block */}
            <div className="anim-quote" style={{ borderLeft: "3px solid var(--mm-brand, #11D462)", background: "var(--mm-surface, #f8fdf9)", borderRadius: "0 12px 12px 0", padding: "28px 36px", marginBottom: 36, textAlign: "center" }}>
              <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 15, lineHeight: 1.85, color: "var(--mm-ink, #333)", margin: 0, fontStyle: "italic" }}>
                "💬 I'd love to hear your thoughts! Have you experienced the magic of diversification in your investments?"
              </p>
            </div>

            <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 15, lineHeight: 1.85, fontWeight: 700, color: "var(--mm-ink, #0d1f0d)", marginBottom: 36 }}>
              Follow Moneymati for more updates on strategic asset allocation, wealth preservation, and staying resilient in volatile markets.
            </p>

            {/* Tags */}
            <div className="anim-tags" style={{ marginBottom: 56 }}>
              {["#mutualfunds", "#assetallocation", "#investing", "#goldinvestment", "#financialplanning", "#moneymati", "#wealthbuilding"].map(tag => (
                <span key={tag} className="tag-pill">{tag}</span>
              ))}
            </div>
          </div>
        </div>

        {/* ── Newsletter ── */}
        <div style={{ background: "var(--mm-surface-alt, #F8F6F1)", padding: "48px 0 0" }}>
          <div className="page-container">
            <div className="anim-newsletter" style={{ textAlign: "center", maxWidth: 540, margin: "0 auto", paddingBottom: 56 }}>
              <div style={{ width: 52, height: 52, borderRadius: "50%", background: "#2d5a3d", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
                <svg width="22" height="17" viewBox="0 0 22 18" fill="none">
                  <path d="M1 1H21V17H1V1Z" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M1 1L11 10L21 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <h2 style={{ fontFamily: "'Inter', sans-serif", fontWeight: 800, fontSize: 26, color: "var(--mm-ink, #0d1f0d)", marginBottom: 10 }}>Stay Ahead with MoneyMati</h2>
              <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 14, color: "var(--mm-text, #555)", lineHeight: 1.7, marginBottom: 28 }}>
                Get exclusive insights on Indian markets, fund analysis, and retirement<br />strategies delivered to your inbox every Sunday.
              </p>
              {subscribed ? (
                <div style={{ background: "var(--mm-surface-tint, #e6f4ec)", borderRadius: 9999, padding: "14px 28px", fontFamily: "'Inter', sans-serif", color: "var(--mm-text, #2d5a3d)", fontWeight: 700, fontSize: 14 }}>
                  ✅ You're subscribed! Check your inbox.
                </div>
              ) : (
                <div className="newsletter-row">
                  <input className="newsletter-input" type="email" placeholder="your@email.com" value={email} onChange={e => setEmail(e.target.value)} onKeyDown={e => e.key === "Enter" && subscribe()} />
                  <button className="join-btn" onClick={() => subscribe()}>Join Newsletter</button>
                </div>
              )}
              <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 12, color: "var(--mm-muted, #888)" }}>
                No spam, just premium financial wisdom.{" "}
                <a href="#" style={{ color: "var(--mm-brand-strong, #2d8a5e)" }}>Unsubscribe</a> anytime.
              </p>
            </div>

            {/* Related Analysis */}
            <div style={{ maxWidth: 880, margin: "0 auto", paddingBottom: 56 }}>
              <div className="anim-related-hd" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ width: 4, height: 22, background: "var(--mm-brand-hover, #2d8a5e)", borderRadius: 2 }} />
                  <h2 style={{ fontFamily: "'Inter', sans-serif", fontWeight: 800, fontSize: 20, color: "var(--mm-ink, #0d1f0d)", margin: 0 }}>Related Analysis</h2>
                </div>
                <a href="#" style={{ fontFamily: "'Inter', sans-serif", fontSize: 14, color: "var(--mm-ink, #333)", textDecoration: "none", fontWeight: 500 }}>View all →</a>
              </div>

              <div className="related-grid">
                {relatedArticles.map((article, i) => (
                  <div key={i} className={`related-card anim-rel-card-${i + 1}`} style={{ cursor: "pointer" }}>
                    <div style={{ height: 160, overflow: "hidden", position: "relative" }}>
                      <Image src={article.image} alt={article.title} fill style={{ objectFit: "cover" }} />
                    </div>
                    <div style={{ padding: "16px 16px 20px" }}>
                      {article.showTag && (
                        <a href="#" className="read-more-link" style={{ display: "block", marginBottom: 6 }}>{article.tag}</a>
                      )}
                      <h3 style={{ fontFamily: "'Inter', sans-serif", fontWeight: 700, fontSize: 15, color: "var(--mm-ink, #111)", lineHeight: 1.4, margin: 0 }}>{article.title}</h3>
                      {!article.showTag && (
                        <a href="#" className="read-more-link" style={{ display: "block", marginTop: 6 }}>{article.tag}</a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}