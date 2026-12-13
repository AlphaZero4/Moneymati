"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { THEMES, THEME_STORAGE_KEY, DEFAULT_THEME, isThemeId, type ThemeId } from "@/theme/themes";

const EVENT = "mm-themechange";

const PaletteIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 22a10 10 0 1 1 10-10c0 2.8-2.2 4-4 4h-1.8a2 2 0 0 0-1.5 3.3c.6.7.3 2.7-2.7 2.7Z" />
    <circle cx="7.5" cy="10.5" r="1.2" fill="currentColor" />
    <circle cx="10.5" cy="6.5" r="1.2" fill="currentColor" />
    <circle cx="15.5" cy="7" r="1.2" fill="currentColor" />
  </svg>
);

const CheckIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

function readTheme(): ThemeId {
  const t = document.documentElement.getAttribute("data-theme");
  return isThemeId(t) ? t : DEFAULT_THEME;
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function applyTheme(next: ThemeId, origin?: { x: number; y: number }) {
  const commit = () => {
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      /* private mode: the choice just won't persist */
    }
    window.dispatchEvent(new Event(EVENT));
  };

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };
  if (!doc.startViewTransition || reduceMotion || !origin) return commit();

  const { x, y } = origin;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  doc
    .startViewTransition(commit)
    .ready.then(() =>
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 450, easing: "ease-out", pseudoElement: "::view-transition-new(root)" },
      ),
    )
    .catch(() => {});
}

/** Palette button + menu (portalled to <body> so page sections can never cover it). */
export default function ThemeSwitcher() {
  const theme = useSyncExternalStore(subscribe, readTheme, () => DEFAULT_THEME);
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ top: 0, right: 0 });
  const rootRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!rootRef.current?.contains(t) && !menuRef.current?.contains(t)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    const close = () => setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", close);
    window.addEventListener("scroll", close, { passive: true });
    menuRef.current?.querySelector<HTMLButtonElement>('[aria-checked="true"]')?.focus();
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", close);
    };
  }, [open]);

  const onMenuKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    const items = [...e.currentTarget.querySelectorAll<HTMLButtonElement>("[role=menuitemradio]")];
    const i = items.indexOf(document.activeElement as HTMLButtonElement);
    const next =
      e.key === "Home" ? 0 : e.key === "End" ? items.length - 1 : (i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
    items[next]?.focus();
  };

  const choose = (id: ThemeId, e: React.MouseEvent | React.KeyboardEvent) => {
    const rect = buttonRef.current?.getBoundingClientRect();
    const fromPointer = "clientX" in e && e.clientX ? { x: e.clientX, y: e.clientY } : undefined;
    const origin = fromPointer ?? (rect ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 } : undefined);
    setOpen(false);
    if (id !== theme) applyTheme(id, origin);
    buttonRef.current?.focus();
  };

  return (
    <div ref={rootRef} className="mm-theme-switcher" style={{ position: "relative" }}>
      <button
        ref={buttonRef}
        type="button"
        aria-label="Change colour theme"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => {
          const r = buttonRef.current?.getBoundingClientRect();
          if (r) setPos({ top: r.bottom + 8, right: Math.max(8, window.innerWidth - r.right) });
          setOpen((o) => !o);
        }}
        title="Theme"
        style={{
          width: 38,
          height: 38,
          borderRadius: "9999px",
          border: "1.5px solid rgba(201,168,76,0.6)",
          background: "transparent",
          color: "#FFFFFF",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
        }}
      >
        <PaletteIcon />
      </button>

      {open && createPortal(
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-label="Colour theme"
          onKeyDown={onMenuKey}
          style={{
            position: "fixed",
            top: pos.top,
            right: pos.right,
            zIndex: 10000,
            minWidth: 190,
            padding: 6,
            borderRadius: 12,
            background: "var(--mm-surface, #FFFFFF)",
            boxShadow: "0 12px 32px rgba(0,0,0,0.22)",
            border: "1px solid rgba(0,0,0,0.08)",
          }}
        >
          {THEMES.map((t) => {
            const active = t.id === theme;
            return (
              <button
                key={t.id}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                onClick={(e) => choose(t.id, e)}
                style={{
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "9px 10px",
                  border: "none",
                  borderRadius: 8,
                  background: active ? "rgba(17,212,98,0.12)" : "transparent",
                  color: "var(--mm-ink, #0D1F0D)",
                  fontFamily: "var(--font-dm-sans), 'DM Sans', sans-serif",
                  fontSize: 14,
                  fontWeight: active ? 700 : 500,
                  cursor: "pointer",
                  textAlign: "left",
                }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: "50%",
                    flexShrink: 0,
                    background: `linear-gradient(135deg, ${t.swatch[0]} 0 50%, ${t.swatch[1]} 50% 100%)`,
                    border: "1px solid rgba(0,0,0,0.15)",
                  }}
                />
                <span style={{ flex: 1 }}>{t.label}</span>
                {active && <CheckIcon />}
              </button>
            );
          })}
        </div>,
        document.body,
      )}
    </div>
  );
}
