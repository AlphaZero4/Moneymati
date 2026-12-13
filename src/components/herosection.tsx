"use client";
import { apiFetch } from "@/lib/api";
import { withBase } from "@/lib/base-path";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createPortal } from "react-dom";
import { Dancing_Script, Playfair_Display, DM_Sans } from "@/lib/google-fonts";

const dancingScript = Dancing_Script({ subsets: ["latin"], variable: "--font-dancing" });
const playfairDisplay = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", style: ["normal", "italic"] });
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans" });

function BookingModal({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [datetime, setDatetime] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);
  const [bookedDetails, setBookedDetails] = useState<any>(null);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    setMounted(true);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  function formatDatetime(value: string) {
    if (!value) return "";
    const date = new Date(value);
    return date.toLocaleString("en-IN", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function validate() {
    const newErrors: { [key: string]: string } = {};
    if (!fullName.trim()) newErrors.fullName = "Full name is required.";
    if (!email.trim()) newErrors.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) newErrors.email = "Enter a valid email.";
    if (!phone.trim()) newErrors.phone = "Phone number is required.";
    if (!datetime) newErrors.datetime = "Please select a date and time.";
    return newErrors;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    try {
      const res = await apiFetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, phone, datetime }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        const msg = data?.error || "Booking failed. Please try again.";
        setErrors({ form: msg });
        return;
      }
      const created = await res.json();
      setBookedDetails(created);
      setShowSuccess(true);

      if (typeof window !== "undefined") {
        const storageKey = "bookings";
        const bookingRecord = {
          id: created?.id ?? Date.now(),
          title: "Financial Consultation",
          datetime,
          displayTime: formatDatetime(datetime),
          status: "Scheduled",
        };
        try {
          const existing = JSON.parse(localStorage.getItem(storageKey) || "[]");
          const cleaned = Array.isArray(existing) ? existing.filter((b: any) => b && b.id !== bookingRecord.id) : [];
          localStorage.setItem(storageKey, JSON.stringify([bookingRecord, ...cleaned]));
          window.dispatchEvent(new StorageEvent("storage", { key: storageKey, newValue: JSON.stringify([bookingRecord, ...cleaned]) }));
        } catch {
          // ignore storage errors
        }
      }
    } catch {
      setErrors({ form: "Network error. Please retry." });
    }
  }

  const inputStyle: React.CSSProperties = {
    padding: "14px 12px 14px 68px",
    borderRadius: 9999,
    border: "none",
    background: "var(--mm-surface-tint, #f6faf6)",
    width: "100%",
    color: "var(--mm-ink, #374151)",
    lineHeight: "20px",
    fontSize: 14,
    boxSizing: "border-box" as const,
    outline: "none",
  };

  const iconWrapStyle: React.CSSProperties = {
    position: "absolute",
    left: 12,
    top: "50%",
    transform: "translateY(-50%)",
    width: 44,
    height: 44,
    borderRadius: 9999,
    background: "var(--mm-surface-tint, #f1f6f3)",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    color: "var(--mm-muted, #6b7280)",
    flexShrink: 0,
  };

  const labelStyle: React.CSSProperties = {
    display: "block",
    fontSize: 11,
    fontWeight: 800,
    textTransform: "uppercase",
    letterSpacing: "0.6px",
    color: "var(--mm-muted, #6b7280)",
    marginBottom: 4,
  };

  const errorStyle: React.CSSProperties = {
    color: "#ef4444",
    fontSize: 11,
    marginTop: 4,
    paddingLeft: 16,
  };

  const bookingForm = (
    <>
      <div
        className="booking-wrapper"
        style={{
          width: "100%",
          maxWidth: 960,
          borderRadius: 28,
          overflow: "hidden",
          display: "flex",
          boxShadow: "0 30px 80px rgba(0,0,0,0.6)",
          background: "var(--mm-surface, #fff)",
        }}
      >
        {/* LEFT PANEL — hidden on mobile via CSS */}
        <div
          className="booking-left-panel"
          style={{
            width: 300,
            background: "var(--mm-deep, #102218)",
            color: "#fff",
            padding: 32,
            display: "flex",
            flexDirection: "column",
            gap: 12,
            flexShrink: 0,
          }}
        >
          <img src={withBase("/best new moneymati logo.svg")} alt="MoneyMati" style={{ width: 68, height: 68, borderRadius: 8 }} />
          <h3 style={{ margin: 0, fontSize: 18, color: "#fff", fontWeight: 900, letterSpacing: 0.6 }}>MONEYMATI</h3>
          <p style={{ marginTop: 6, color: "#cfe9d5", lineHeight: 1.5, fontSize: 13 }}>
            Secure your financial future with a personalized premium consultation.
          </p>
          <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 14 }}>
            {[
              { icon: "✓", text: "Free 30-minute session" },
              { icon: "✓", text: "Senior wealth advisor" },
              { icon: "✓", text: "Personalized financial plan" },
              { icon: "✓", text: "No commitment required" },
            ].map((item) => (
              <div key={item.text} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 20, height: 20, borderRadius: 9999, background: "rgba(14,175,80,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, color: "var(--mm-brand-text, #0EAF50)", fontWeight: 900, flexShrink: 0 }}>
                  {item.icon}
                </div>
                <span style={{ fontSize: 13, color: "#cfe9d5" }}>{item.text}</span>
              </div>
            ))}
          </div>
          <div style={{ flex: 1 }} />
          <div style={{ opacity: 0.06, height: 80, width: 80, borderRadius: 9999, background: "var(--mm-deep, #0b281f)" }} />
        </div>

        {/* RIGHT PANEL */}
        <div
          className="booking-right-panel"
          style={{ flex: 1, padding: 36, position: "relative", background: "var(--mm-surface, #fff)", overflowY: "auto", maxHeight: "90vh" }}
        >
          {/* Mobile top bar — hidden on desktop via CSS */}
          <div
            className="booking-mobile-topbar"
            style={{ display: "none", alignItems: "center", gap: 10, marginBottom: 20 }}
          >
            <img src={withBase("/best new moneymati logo.svg")} alt="MoneyMati" style={{ width: 36, height: 36, borderRadius: 6 }} />
            <span style={{ fontWeight: 900, fontSize: 15, color: "var(--mm-ink, #0b2f24)", letterSpacing: 0.5 }}>MONEYMATI</span>
          </div>

          <button
            onClick={onClose}
            aria-label="Close"
            style={{ position: "absolute", right: 18, top: 18, background: "transparent", border: "none", cursor: "pointer", fontSize: 20, color: "var(--mm-text, #475569)", lineHeight: 1 }}
          >✕</button>

          <p style={{ margin: 0, color: "#a0533a", fontSize: 12, fontWeight: 700, letterSpacing: 1.2 }}>APPOINTMENT REQUEST</p>
          <h2 className="booking-title" style={{ margin: "8px 0 4px", fontSize: 28, color: "var(--mm-ink, #0b2f24)", lineHeight: 1.1 }}>Book Consultation</h2>
          <p style={{ margin: "0 0 16px", color: "var(--mm-muted, #6b7280)", fontSize: 14 }}>Fill the form and we'll reach out to confirm your appointment.</p>

          {/* Mobile benefit pills — hidden on desktop via CSS */}
          <div
            className="booking-mobile-benefits"
            style={{ display: "none", flexWrap: "wrap" as const, gap: 8, marginBottom: 16 }}
          >
            {["Free 30-min session", "Senior advisor", "No commitment"].map((t) => (
              <span key={t} style={{ background: "var(--mm-surface-tint, #f0faf4)", color: "var(--mm-ink, #0b3a2f)", fontSize: 11, fontWeight: 700, padding: "5px 12px", borderRadius: 9999, border: "1px solid var(--mm-border, #c6e8d1)" }}>{t}</span>
            ))}
          </div>

          <form onSubmit={handleSubmit} style={{ display: "grid", gap: 12 }}>
            {errors.form && <p style={{ ...errorStyle, paddingLeft: 0 }}>{errors.form}</p>}
            <div>
              <label style={labelStyle}>Full Name</label>
              <div style={{ position: "relative" }}>
                <span style={iconWrapStyle}>
                  <svg width="15" height="15" viewBox="0 0 15 15" fill="none"><path d="M7.06705 7.45566C6.03262 7.45566 5.15173 7.09198 4.42437 6.36462C3.69701 5.63726 3.33333 4.75637 3.33333 3.72194C3.33333 2.68751 3.69701 1.80858 4.42437 1.08515C5.15173 0.361717 6.03262 0 7.06705 0C8.10148 0 8.98237 0.361717 9.70973 1.08515C10.4371 1.80858 10.8008 2.68751 10.8008 3.72194C10.8008 4.75637 10.4371 5.63726 9.70973 6.36462C8.98237 7.09198 8.10148 7.45566 7.06705 7.45566ZM0 14.9231V12.1658C0 11.6206 0.141921 11.1194 0.425763 10.6624C0.709605 10.2053 1.08671 9.85654 1.55708 9.61598C2.44174 9.17758 3.34406 8.84681 4.26402 8.62368C5.18399 8.40055 6.11833 8.28899 7.06705 8.28899C8.03082 8.28899 8.97285 8.39859 9.89314 8.61779C10.8134 8.837 11.7081 9.1658 12.577 9.60421C13.0474 9.84362 13.4245 10.1908 13.7083 10.6456C13.9922 11.1005 14.1341 11.607 14.1341 12.1652V14.9231H0Z" fill="#475569"/></svg>
                </span>
                <input value={fullName} onChange={(e) => { setFullName(e.target.value); setErrors((prev) => ({ ...prev, fullName: "" })); }} placeholder="Jane Doe" style={inputStyle} />
              </div>
              {errors.fullName && <p style={errorStyle}>{errors.fullName}</p>}
            </div>
            <div>
              <label style={labelStyle}>Email</label>
              <div style={{ position: "relative" }}>
                <span style={iconWrapStyle}>
                  <svg width="16" height="12" viewBox="0 0 16 12" fill="none"><path d="M1 2.5H15" stroke="#475569" strokeWidth="0.8" strokeLinecap="round" strokeLinejoin="round"/><path d="M1 2.5V10.5C1 11.0523 1.44772 11.5 2 11.5H14C14.5523 11.5 15 11.0523 15 10.5V2.5" stroke="#475569" strokeWidth="0.8" strokeLinecap="round" strokeLinejoin="round"/><path d="M1 2.5L8 7.5L15 2.5" stroke="#475569" strokeWidth="0.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </span>
                <input type="email" value={email} onChange={(e) => { setEmail(e.target.value); setErrors((prev) => ({ ...prev, email: "" })); }} placeholder="you@email.com" style={inputStyle} />
              </div>
              {errors.email && <p style={errorStyle}>{errors.email}</p>}
            </div>
            <div>
              <label style={labelStyle}>Phone Number</label>
              <div style={{ position: "relative" }}>
                <span style={iconWrapStyle}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.86 19.86 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.86 19.86 0 0 1 2.08 4.18 2 2 0 0 1 4 2h3a2 2 0 0 1 2 1.72c.12.9.42 1.76.9 2.54a2 2 0 0 1-.45 2.11L9.91 9.91a14 14 0 0 0 6 6l1.54-1.54a2 2 0 0 1 2.11-.45c.78.48 1.64.78 2.54.9A2 2 0 0 1 22 16.92z" stroke="#475569" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </span>
                <input type="tel" value={phone} onChange={(e) => { setPhone(e.target.value); setErrors((prev) => ({ ...prev, phone: "" })); }} placeholder="+91 9876543210" style={inputStyle} />
              </div>
              {errors.phone && <p style={errorStyle}>{errors.phone}</p>}
            </div>
            <div>
              <label style={labelStyle}>Preferred Date &amp; Time</label>
              <div style={{ position: "relative" }}>
                <span style={iconWrapStyle}>
                  <svg width="16" height="18" viewBox="0 0 16 18" fill="none"><path d="M2 3h12M4 1v4M12 1v4M2 3v12h12V3z" stroke="#475569" strokeWidth="0.9" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </span>
                <input type="datetime-local" value={datetime} min={new Date().toISOString().slice(0, 16)} onChange={(e) => { setDatetime(e.target.value); setErrors((prev) => ({ ...prev, datetime: "" })); }} style={inputStyle} />
              </div>
              {errors.datetime && <p style={errorStyle}>{errors.datetime}</p>}
            </div>
            <button
              type="submit"
              style={{ marginTop: 8, background: "var(--mm-deep, #0b3a2f)", color: "#fff", padding: "14px 22px", borderRadius: 9999, border: "none", fontWeight: 800, cursor: "pointer", fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, transition: "opacity 0.2s" }}
              onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.85")}
              onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
            >
              <span>Book Now</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M5 12h14M13 5l6 7-6 7" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </button>
            <p style={{ fontSize: 12, color: "var(--mm-muted, #94a3b8)", marginTop: 4, textAlign: "center" }}>
              By booking, you agree to our{" "}
              <span style={{ color: "var(--mm-brand-text, #0EAF50)", fontWeight: 700, cursor: "pointer" }}>Terms of Service</span>{" "}
              and{" "}
              <span style={{ color: "var(--mm-brand-text, #0EAF50)", fontWeight: 700, cursor: "pointer" }}>Privacy Policy</span>.
            </p>
          </form>
        </div>
      </div>
    </>
  );

  const successModal = (
    <div style={{ width: "100%", maxWidth: 480, borderRadius: 24, overflow: "hidden", display: "flex", flexDirection: "column", boxShadow: "0 30px 80px rgba(0,0,0,0.5)", background: "var(--mm-surface, #fff)", padding: 32 }}>
      <div style={{ display: "flex", justifyContent: "center", marginBottom: 16 }}>
        <div style={{ width: 72, height: 72, borderRadius: 9999, background: "var(--mm-surface-tint, #dff6e6)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width={32} height={32} viewBox="0 0 24 24" fill="none"><path d="M20 6L9 17l-5-5" stroke="#0EAF50" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </div>
      </div>
      <h2 style={{ margin: "0 0 8px", fontSize: 26, color: "var(--mm-ink, #0b2f24)", textAlign: "center", fontWeight: 900 }}>Consultation Booked!</h2>
      <p style={{ textAlign: "center", color: "var(--mm-text, #42506b)", margin: "0 0 20px", fontSize: 14, lineHeight: 1.6 }}>
        Your session with our senior advisor has been confirmed. A calendar invitation has been sent to{" "}
        <strong style={{ color: "var(--mm-ink, #0b2f24)" }}>{bookedDetails?.email}</strong>.
      </p>
      <div style={{ width: "100%", background: "var(--mm-surface-tint, #f6faf6)", borderRadius: 16, padding: 16, display: "flex", gap: 14, alignItems: "flex-start", marginBottom: 20 }}>
        <div style={{ width: 48, height: 48, borderRadius: 10, background: "var(--mm-track, #e0f0e7)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <svg width={22} height={22} viewBox="0 0 24 24" fill="none"><path d="M8 7V3M16 7V3M3 11h18M5 21h14a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2z" stroke="#0b3a2f" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 10, color: "var(--mm-muted, #94a3b8)", fontWeight: 800, letterSpacing: 0.8, textTransform: "uppercase" }}>Scheduled For</div>
          <div style={{ fontWeight: 800, color: "var(--mm-ink, #0b2f24)", marginTop: 4, fontSize: 14, lineHeight: 1.4 }}>{bookedDetails?.datetime ? formatDatetime(bookedDetails.datetime) : "—"}</div>
          <div style={{ height: 12 }} />
          <div style={{ fontSize: 10, color: "var(--mm-muted, #94a3b8)", fontWeight: 800, letterSpacing: 0.8, textTransform: "uppercase" }}>Client Name</div>
          <div style={{ fontWeight: 800, color: "var(--mm-ink, #0b2f24)", marginTop: 4, fontSize: 14 }}>{bookedDetails?.fullName}</div>
          <div style={{ height: 12 }} />
          <div style={{ fontSize: 10, color: "var(--mm-muted, #94a3b8)", fontWeight: 800, letterSpacing: 0.8, textTransform: "uppercase" }}>Advisor</div>
          <div style={{ fontWeight: 800, color: "var(--mm-ink, #0b2f24)", marginTop: 4, fontSize: 14 }}>Wealth Management Executive</div>
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <button onClick={() => { onClose(); router.push("/"); }} style={{ background: "var(--mm-deep, #0b2f24)", color: "#fff", padding: "14px 22px", borderRadius: 9999, border: "none", fontWeight: 800, cursor: "pointer", fontSize: 15, transition: "opacity 0.2s" }} onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.85")} onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}>Back to Homepage</button>
        <button onClick={() => { if (!bookedDetails?.datetime) return; const start = new Date(bookedDetails.datetime); const end = new Date(start.getTime() + 30 * 60 * 1000); const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z"; const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=MoneyMati+Consultation&dates=${fmt(start)}/${fmt(end)}&details=Your+MoneyMati+wealth+consultation`; window.open(url, "_blank"); }} style={{ background: "transparent", border: "1.5px solid var(--mm-border, #cfe9d5)", color: "var(--mm-ink, #0b2f24)", padding: "13px 18px", borderRadius: 9999, fontWeight: 700, cursor: "pointer", fontSize: 15, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M8 7V3M16 7V3M3 11h18M5 21h14a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2z" stroke="#0b2f24" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>
          Add to Google Calendar
        </button>
      </div>
    </div>
  );

  const modal = (
    <div
      style={{ position: "fixed", inset: 0, zIndex: 140000, background: "rgba(0,0,0,0.65)", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px 16px", backdropFilter: "blur(4px)" }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      {showSuccess ? successModal : bookingForm}
    </div>
  );

  if (!mounted) return null;
  return createPortal(modal, document.body);
}

export default function HeroSection() {
  const [showBooking, setShowBooking] = useState(false);
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const elements = heroRef.current?.querySelectorAll("[data-animate]");
    elements?.forEach((el, i) => {
      const htmlEl = el as HTMLElement;
      htmlEl.style.opacity = "0";
      htmlEl.style.transform = "translateY(24px)";
      htmlEl.style.transition = `opacity 0.7s ease ${i * 0.12}s, transform 0.7s ease ${i * 0.12}s`;
      requestAnimationFrame(() => {
        htmlEl.style.opacity = "1";
        htmlEl.style.transform = "translateY(0)";
      });
    });
  }, []);

  return (
    <>
      <style>{`
        /* ── Hero CTA buttons ── */
        @media (max-width: 1023px) {
          .hero-mobile-image-section {
            display: flex !important;
            width: 100% !important;
            min-height: 360px !important;
            position: relative !important;
            margin-top: 16px !important;
            justify-content: center !important;
            padding-bottom: 72px !important;
          }
          .hero-mobile-advisor-img {
            width: 100% !important;
            height: 360px !important;
            top: auto !important;
            right: auto !important;
            left: auto !important;
            position: relative !important;
            border-radius: 20px !important;
          }
          .hero-mobile-chart-img {
            width: 52% !important;
            bottom: 0px !important;
            left: 4px !important;
          }
          .hero-section-wrap {
            padding-bottom: 16px !important;
          }
          .hero-mobile-mb {
            margin-bottom: 8px !important;
          }
          .hero-cta-wrap {
            flex-direction: column !important;
            gap: 12px !important;
            width: 100% !important;
          }
          .hero-cta-btn-primary,
          .hero-cta-btn-secondary {
            width: 100% !important;
            flex: 1 1 100% !important;
            height: 72px !important;
            font-size: 17px !important;
            font-weight: 700 !important;
            padding: 0 24px !important;
            box-sizing: border-box !important;
          }
        }
        @media (min-width: 1024px) {
          .hero-cta-btn-primary,
          .hero-cta-btn-secondary {
            width: 342px !important;
          }
        }

        /* ── Booking modal mobile ── */
        @media (max-width: 767px) {
          .booking-left-panel {
            display: none !important;
          }
          .booking-mobile-topbar {
            display: flex !important;
          }
          .booking-mobile-benefits {
            display: flex !important;
          }
          .booking-right-panel {
            padding: 20px !important;
            max-height: 88vh !important;
          }
          .booking-wrapper {
            border-radius: 20px !important;
            max-width: 100% !important;
          }
          .booking-title {
            font-size: 22px !important;
          }
        }
      `}</style>

      <section
        ref={heroRef}
        className={`relative overflow-hidden ${dancingScript.variable} ${playfairDisplay.variable} ${dmSans.variable}`}
        style={{
          backgroundImage: `url('${withBase("/Rectangle 5.svg")}')`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          fontFamily: "var(--font-dm-sans), sans-serif",
        }}
      >
        <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: `url('${withBase("/Perspective Grid.svg")}')`, backgroundSize: "cover", backgroundPosition: "center", backgroundRepeat: "no-repeat", opacity: 0.4 }} />
        <div className="absolute bottom-0 left-0 right-0 h-32 pointer-events-none" style={{ background: "linear-gradient(to top, rgba(20,50,35,0.6), transparent)" }} />

        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12 pt-12 pb-8 flex flex-col lg:flex-row items-center gap-10" style={{ minHeight: "600px" }}>

          {/* LEFT: Text Content */}
          <div className="flex-1 flex flex-col justify-center max-w-xl">

            <p data-animate className="mb-6" style={{ color: "#C6A553", fontFamily: "var(--font-dm-sans), sans-serif", fontWeight: 500, fontSize: "14px", lineHeight: "20px", letterSpacing: "0.7px", textTransform: "uppercase", verticalAlign: "middle" }}>
              Empowering Women to Take Control of Their Finances
            </p>

            <h1 data-animate className="mb-6" style={{ color: "#ffffff" }}>
              <span className="block font-bold" style={{ fontSize: "clamp(2.5rem, 5vw, 4rem)", lineHeight: 1.15, fontFamily: "var(--font-playfair), serif" }}>Build Wealth</span>
              <span className="block font-bold" style={{ fontSize: "clamp(2.5rem, 5vw, 4rem)", lineHeight: 1.15, fontFamily: "var(--font-playfair), serif" }}>
                With{" "}
                <em style={{ color: "#ffffff", fontStyle: "italic", fontFamily: "var(--font-playfair), serif" }}>Confidence</em>
              </span>
              <span className="block" style={{ fontSize: "72px", lineHeight: "72px", letterSpacing: "0", fontFamily: "var(--font-dancing), cursive", fontWeight: 700, color: "#C6A553" }}>
                &amp; Clarity
              </span>
            </h1>

            <p data-animate className="mb-10 leading-relaxed" style={{ color: "#b8cdb8", fontSize: "0.95rem", fontFamily: "var(--font-dm-sans), sans-serif", maxWidth: "380px" }}>
              Expert guidance, practical tools, and a supportive community to help you navigate your financial journey with confidence, purpose, and clarity.
            </p>

            {/* CTA Buttons */}
            <div data-animate className="flex gap-4 mb-14 hero-mobile-mb hero-cta-wrap" style={{ width: "100%" }}>
              <button
                onClick={() => setShowBooking(true)}
                className="transition-all duration-200 hover:scale-105 active:scale-95 hero-cta-btn-primary"
                style={{
                  height: "64px",
                  borderRadius: "9999px",
                  backgroundColor: "#FFB600",
                  color: "var(--mm-ink, #1a3a2a)",
                  fontFamily: "var(--font-dm-sans), sans-serif",
                  fontWeight: 600,
                  fontSize: "14px",
                  whiteSpace: "nowrap",
                  border: "none",
                  cursor: "pointer",
                  boxShadow: "0 4px 20px rgba(255,182,0,0.35)",
                  padding: "0 32px",
                }}
              >
                Book a Free Appointment
              </button>

              {showBooking && <BookingModal onClose={() => setShowBooking(false)} />}

              <button
                className="px-6 py-3 rounded-full font-semibold text-sm transition-all duration-200 hover:bg-white/10 hero-cta-btn-secondary"
                style={{
                  backgroundColor: "transparent",
                  color: "#ffffff",
                  fontFamily: "var(--font-dm-sans), sans-serif",
                  border: "1.5px solid rgba(255,255,255,0.5)",
                  cursor: "pointer",
                  height: "64px",
                  padding: "0 32px",
                  whiteSpace: "nowrap",
                }}
              >
                Register for Webinar
              </button>
            </div>

            {/* Stats */}
            <div data-animate className="flex gap-10">
              {[
                { value: "5,200+", label: "Women Empowered" },
                { value: "200+", label: "Resources Shared" },
                { value: "50+", label: "Success Stories" },
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="font-bold" style={{ color: "#ffffff", fontSize: "1.4rem", fontFamily: "var(--font-playfair), serif" }}>{stat.value}</p>
                  <p style={{ color: "var(--mm-muted, #8aad8a)", fontSize: "0.75rem", fontFamily: "var(--font-dm-sans), sans-serif" }}>{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT: Image Card */}
          <div data-animate className="hero-mobile-image-section flex-1 flex justify-center lg:justify-end items-center relative" style={{ minHeight: "560px", paddingBottom: "0" }}>
            <img src={withBase("/Financial chart.svg")} alt="Financial chart" className="absolute hero-mobile-chart-img" style={{ bottom: "-60px", left: "-10px", width: "65%", zIndex: 1, borderRadius: "12px" }} />
            <div className="absolute rounded-3xl overflow-hidden hero-mobile-advisor-img" style={{ top: "0", right: "0", width: "75%", height: "85%", boxShadow: "0 30px 80px rgba(0,0,0,0.5)", zIndex: 2 }}>
              <img src={withBase("/Financial advisor.svg")} alt="Financial advisor" className="w-full h-full object-cover" />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}