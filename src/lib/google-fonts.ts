// Drop-in replacement for `next/font/google`.
// next/font/google downloads every font from Google at build time, which fails
// intermittently on the Hostinger build server. The fonts are instead loaded by
// the browser from Google Fonts (see the @import at the top of app/globals.css),
// and this module returns the same { className, variable, style } shape.

type FontOptions = { variable?: string; [key: string]: unknown };
type FontResult = { className: string; variable: string; style: { fontFamily: string } };

function makeFont(slug: string, family: string, fallback: string) {
  return (options: FontOptions = {}): FontResult => {
    const varName = options.variable ? options.variable.replace(/^--/, "") : "";
    return {
      className: `nf-${slug}`,
      variable: varName ? `nfv-${varName}` : "",
      style: { fontFamily: `'${family}', ${fallback}` },
    };
  };
}

export const Inter = makeFont("inter", "Inter", "sans-serif");
export const DM_Sans = makeFont("dm-sans", "DM Sans", "sans-serif");
export const Playfair_Display = makeFont("playfair", "Playfair Display", "serif");
export const Dancing_Script = makeFont("dancing", "Dancing Script", "cursive");
export const Inria_Serif = makeFont("inria", "Inria Serif", "serif");
