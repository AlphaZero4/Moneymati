"use client";
import { apiFetch } from "@/lib/api";

import React, { useState } from "react";
import { Inter } from "@/lib/google-fonts";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
});

export default function NewsletterBanner() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<{ type: "success" | "error" | "info"; message: string } | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async () => {
    setStatus(null);
    const name = fullName.trim();
    const mail = email.trim();
    if (!name || !mail) {
      setStatus({ type: "error", message: "Please enter full name and email." });
      return;
    }

    setLoading(true);
    try {
      const res = await apiFetch("/api/personalize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: name,
          email: mail,
          phone: "",
          occupation: "subscriber", // lead source flag
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (res.status === 201 || body?.ok) {
        setStatus({ type: "success", message: "Subscribed! We’ve added you to our list." });
        setFullName("");
        setEmail("");
      } else if (res.status === 409 || body?.duplicate) {
        setStatus({ type: "info", message: "You are already subscribed." });
      } else {
        setStatus({ type: "error", message: body?.message || "Subscription failed. Please try again." });
      }
    } catch (err) {
      setStatus({ type: "error", message: "Network error. Please retry." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        .nl-section {
          background-color: var(--mm-deep, #0e3d27);
          padding: 32px 48px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 40px;
          border-radius: 20px;
          max-width: 1040px;
          margin: 0 auto;
          border: 1px solid rgba(255,255,255,0.12);
        }

        .nl-heading {
          margin: 0;
          font-family: var(--font-inter), sans-serif;
          font-weight: 700;
          font-size: 22px;
          line-height: 32px;
          color: #ffffff;
          max-width: 260px;
          flex-shrink: 0;
        }

        .nl-form {
          display: flex;
          flex-direction: column;
          gap: 10px;
          flex: 1;
          max-width: 560px;
        }

        .nl-inputs-row {
          display: flex;
          gap: 12px;
        }

        .nl-input {
          flex: 1;
          height: 58px;
          background: rgba(255, 255, 255, 0.10);
          border: 1px solid rgba(255, 255, 255, 0.20);
          border-radius: 16px;
          padding: 18px 24px 19px;
          font-size: 14px;
          color: #ffffff;
          font-family: var(--font-inter), sans-serif;
          outline: none;
        }

        .nl-input::placeholder {
          color: rgba(255,255,255,0.5);
        }

        .nl-btn {
          width: 100%;
          height: 60px;
          background: var(--mm-surface, #ffffff);
          border: none;
          border-radius: 16px;
          font-size: 15px;
          font-weight: 700;
          color: var(--mm-ink, #0e3d27);
          font-family: var(--font-inter), sans-serif;
          cursor: pointer;
          box-shadow: 0px 25px 50px -12px rgba(0, 0, 0, 0.25);
        }

        .nl-privacy {
          margin: 0;
          font-family: var(--font-inter), sans-serif;
          font-size: 11px;
          color: rgba(255,255,255,0.4);
          text-align: center;
        }

        /* ── Mobile ── */
        @media (max-width: 768px) {
          .nl-section {
            flex-direction: column;
            align-items: stretch;
            padding: 28px 20px;
            gap: 20px;
            border-radius: 16px;
          }

          .nl-heading {
            max-width: 100%;
            font-size: 18px;
            line-height: 27px;
            text-align: center;
          }

          .nl-form {
            max-width: 100%;
          }

          .nl-inputs-row {
            flex-direction: column;
            gap: 10px;
          }

          .nl-input {
            height: 52px;
            padding: 14px 18px;
          }

          .nl-btn {
            height: 52px;
            font-size: 14px;
          }
        }
      `}</style>

      <div
        className={inter.className}
        style={{ backgroundColor: "var(--mm-surface-alt, #f5f0e8)", padding: "40px 48px", width: "100%" }}
      >
        <section className="nl-section">
          {/* Left: Heading */}
          <h2 className="nl-heading">
            Get New Financial Guides Delivered To Your Inbox
          </h2>

          {/* Right: Form */}
          <div className="nl-form">
            {/* Inputs row */}
            <div className="nl-inputs-row">
              <input
                type="text"
                placeholder="Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="nl-input"
              />
              <input
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="nl-input"
              />
            </div>

            {/* Subscribe button */}
            <button onClick={handleSubscribe} className="nl-btn" disabled={loading} style={{ opacity: loading ? 0.85 : 1, cursor: loading ? "wait" : "pointer" }}>
              {loading ? "Submitting..." : "Subscribe Now"}
            </button>

            {/* Privacy note */}
            <p className="nl-privacy">
              We respect your privacy. Unsubscribe at any time.
            </p>
            {status && (
              <p
                className="nl-privacy"
                style={{
                  color: status.type === "success" ? "var(--mm-brand-text, #34d399)" : status.type === "info" ? "#93c5fd" : "#fca5a5",
                  background: "rgba(255,255,255,0.05)",
                  padding: "8px 10px",
                  borderRadius: "10px",
                  marginTop: "4px",
                }}
              >
                {status.message}
              </p>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
