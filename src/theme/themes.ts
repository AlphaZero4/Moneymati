// Site themes. Colours live in ./themes.css; components use var(--mm-*, <original>) so the
// Classic theme (which defines no tokens) renders exactly like the original site.
// To add a theme: add an entry here, add a [data-theme="<id>"] block in themes.css.

export const THEMES = [
  { id: "classic", label: "Classic", swatch: ["#0D1F0D", "#11D462"] },
  { id: "dark", label: "Dark", swatch: ["#0F1A15", "#11D462"] },
  // Pantone Color of the Year 2027: Aqua Splash (PANTONE 14-4812).
  { id: "aqua", label: "Aqua Splash", swatch: ["#0C3B40", "#85CED1"] },
] as const;

export type ThemeId = (typeof THEMES)[number]["id"];

export const THEME_STORAGE_KEY = "moneymati.theme";

const ids = THEMES.map((t) => t.id) as readonly string[];
const fromEnv = process.env.NEXT_PUBLIC_DEFAULT_THEME ?? "";
export const DEFAULT_THEME: ThemeId = (ids.includes(fromEnv) ? fromEnv : "classic") as ThemeId;

export function isThemeId(value: unknown): value is ThemeId {
  return typeof value === "string" && ids.includes(value);
}

/** Runs in <head> before first paint, so the saved theme never flashes. */
export const themeBootScript = `(function(){var d=${JSON.stringify(DEFAULT_THEME)},ok=${JSON.stringify(ids)},t=d;try{var s=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});if(ok.indexOf(s)>-1)t=s;}catch(e){}document.documentElement.setAttribute("data-theme",t);})();`;
