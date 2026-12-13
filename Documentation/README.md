# Moneymati: documentation

| Doc | What's in it |
|---|---|
| [functional-requirements.md](functional-requirements.md) | Every feature: how it worked originally, what it does now, and the $0 way to restore it |
| [hosting-and-costs.md](hosting-and-costs.md) | Free hosting and backend options, the Apps Script form endpoint, and when to start paying |
| [custom-domain.md](custom-domain.md) | Pointing moneymati.com at GitHub Pages (Phase 2) without breaking Zoho mail |
| [phase2/server-reference/](phase2/server-reference/) | Original API routes, Prisma schema and auth, kept for the backend phase (not built) |

## Status
- **Phase 1 (done):**
  - static site on GitHub Pages;
  - three themes;
  - forms send to a form endpoint or by email;
  - accounts and admin are hidden.
- **Phase 2 (later):**
  - a backend (zero-service or Supabase, see hosting-and-costs);
  - accounts and admin;
  - then the domain cutover.

## Run locally
```bash
npm ci
npm run dev                  # http://localhost:3000/Moneymati/
npm run build && npm start   # serve the static export like Pages: http://localhost:4321/Moneymati/
npm run check:links          # after a build: every internal link and asset resolves (case-sensitive)
npm run check:contrast       # theme colour pairs meet WCAG minimums
```

## Deploy
- **Automatic:** every push or merge to `main` runs `.github/workflows/deploy.yml`, which builds, checks links and publishes to Pages.
- **Pull requests:** `.github/workflows/ci.yml` runs type-check, lint (report only), build, link check and contrast check.

## Settings
Set these under repo *Settings*, then *Secrets and variables*, then *Actions*, then *Variables*. All are optional.

| Variable | Default | Purpose |
|---|---|---|
| `NEXT_PUBLIC_BASE_PATH` | `/Moneymati` | Set it to `/` after the custom-domain cutover |
| `NEXT_PUBLIC_DEFAULT_THEME` | `classic` | `classic`, `dark` or `aqua` |
| `NEXT_PUBLIC_CONTACT_EMAIL` | `support@moneymati.com` | Where form submissions are emailed when no endpoint is set |
| `NEXT_PUBLIC_FORM_ENDPOINT` | none | JSON POST endpoint for forms (Apps Script, Web3Forms, Formspree) |
| `NEXT_PUBLIC_FORM_ACCESS_KEY` | none | Web3Forms public access key (only when using Web3Forms) |
| `NEXT_PUBLIC_ENABLE_ACCOUNTS` | `false` | Shows Login and Sign Up (Phase 2, once auth exists) |

Every `NEXT_PUBLIC_*` value ends up in the public JavaScript. **Never put secrets in them.**

## Themes
- **The three themes:**
  - **Classic** is the original design.
  - **Dark** is the dark version of the same design.
  - **Aqua Splash** is built on Pantone's 2027 Color of the Year (14-4812, about `#85CED1`) and pairs Outfit with Nunito Sans.
- **Switching:** the palette button in the header switches theme. The choice is saved per browser (`localStorage["moneymati.theme"]`), and a script in `<head>` applies it before first paint.
- **How colours work:** components use `var(--mm-<token>, <original colour>)`. Classic defines no tokens, so it always matches the original. Dark and Aqua define the tokens in [`src/theme/themes.css`](../src/theme/themes.css).
- **To add a theme:**
  1. Add an entry in [`src/theme/themes.ts`](../src/theme/themes.ts).
  2. Add a `:root[data-theme="<id>"]` block in `themes.css`.
  3. Run `npm run check:contrast`.
- **New code** should use `var(--mm-…, #hex)` for colours. Alternatively, add the hex to [`src/theme/color-map.json`](../src/theme/color-map.json) and run `node scripts/theme-colors.mjs apply`. `node scripts/theme-colors.mjs inventory` lists every colour by usage.

## Known limitations (Phase 1)
- No real accounts, admin, analytics or live social feed yet. See the FR table.
- Lint has about 120 errors inherited from the original code. CI reports them but doesn't block on them.
- `react-pdf` 7 officially supports React ≤ 18, so `.npmrc` sets `legacy-peer-deps`. Upgrade to `react-pdf` 10 to remove this.
- SVG icon colours, `rgba()` overlays and colours drawn into images are not themed.
