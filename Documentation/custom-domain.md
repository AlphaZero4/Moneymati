# Custom domain: moneymati.com → GitHub Pages (Phase 2)

**Do not do this in Phase 1.** The site is served at `https://alphazero4.github.io/Moneymati/` while moneymati.com stays on Hostinger. Cut over only after the Phase 2 backend is live and verified.

## Current DNS (checked 2026-12-13)

| Item | Value |
|---|---|
| Registrar | Go Montenegro Domains (renewal due **2027-04-05**) |
| DNS host | GoDaddy (`ns51.domaincontrol.com`, `ns52.domaincontrol.com`) |
| `A @` | `147.93.101.98` (Hostinger) |
| `CNAME www` | `moneymati.com` |
| Mail (`MX`) | Zoho: `mx.zoho.in`, `mx2.zoho.in`, `mx3.zoho.in`. **Do not touch.** |

## Cutover steps

1. **Before you start:** export the Hostinger database and save copies of any files that exist only there.
2. **Verify the domain on GitHub** (prevents takeover):
   - Go to GitHub, then *Settings*, then *Pages*, then *Add a domain*, and enter `moneymati.com`.
   - Add the `TXT` record GitHub shows at GoDaddy, then click *Verify*.
3. **At GoDaddy DNS**, change only the web records:
   - `A @` → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` (replacing `147.93.101.98`)
   - optional `AAAA @` → `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`
   - `CNAME www` → `alphazero4.github.io`
   - **Leave every `MX`, `TXT` (SPF, DKIM, verification) and Zoho record as it is.**
4. **Point the repo at the domain:**
   - In repo *Settings*, then *Pages*, set *Custom domain* to `moneymati.com`.
   - When the certificate is ready (minutes to a few hours), turn on *Enforce HTTPS*.
5. **Set the base path:**
   - In repo *Settings*, then *Secrets and variables*, then *Actions*, then *Variables*, set `NEXT_PUBLIC_BASE_PATH` to `/`.
   - Re-run the *Deploy* workflow.
6. **Check:**
   - `https://moneymati.com` and `https://www.moneymati.com` load, and all pages work.
   - Send a test email to `support@moneymati.com` and confirm it still arrives.
7. **After a stable period** (for example 2 to 4 weeks), cancel the Hostinger plan.

**Rollback:** set `A @` back to `147.93.101.98` and `CNAME www` back to `moneymati.com`.
