# Functional requirements

These are the features of the original Moneymati app (Next.js + Postgres on Hostinger), what each one does on the static GitHub Pages site (**Phase 1**), and the cheapest way to make it fully work again.

"Seed" means content kept in the repo under `src/data/` or `src/app/lib/books.ts`. "Form" means `apiFetch` in `src/lib/api.ts`: it POSTs JSON to `NEXT_PUBLIC_FORM_ENDPOINT`, or, if that is not set, opens a pre-filled email to `NEXT_PUBLIC_CONTACT_EMAIL`.

| ID | Feature | Original implementation | Phase 1 (now) | $0 / minimal-cost suggestion |
|---|---|---|---|---|
| FR-01 | Marketing pages: Home, About, Services, FAQ, Teams, Contact, Community, policy pages | Static React pages | Same, static | Free on Pages. Community "discussions" are hard-coded; for a real forum use **GitHub Discussions + Giscus** (free). |
| FR-02 | Calculators: SIP, CAGR, goal, retirement, Sukanya, hub | Client-side maths | Same | Already free; nothing to do. |
| FR-03 | Blog list and articles | `/api/blog` (Postgres) merged with `src/data/blogs.ts`; 5 hand-written article pages | Seed articles plus the 5 article pages | Keep posts as Markdown/JSON in the repo and edit them in a browser with **Pages CMS** or **Sveltia CMS** (free, commits to GitHub). |
| FR-04 | E-book library and flip-book PDF viewer | `react-pdf`; PDFs in `public/`; categories from `/api/admin/ebooks` | Same, with seed categories | PDFs served free from Pages. If you want email capture, put the lead form in front of the download. Keep each PDF under 25 MB. |
| FR-05 | Webinars (list and featured) | `/api/webinars` merged with static cards | Static cards | Seed JSON plus a **Google Form** or Meet/Zoom link for registration (free). |
| FR-06 | Book an appointment (hero, CTA, About CTA) | `/api/appointments` writes to Postgres; managed in admin | Form | **Google Calendar appointment schedule** or the **Cal.com** free plan (both handle the calendar, reminders and Meet links). Or an **Apps Script** web app that appends to a Google Sheet. |
| FR-07 | Lead capture: personalise form, newsletter, subscribe | `/api/personalize` and `/api/subscribers` write to Postgres | Form | An **Apps Script** web app writing to a Google Sheet (free; the sheet is the leads DB), or **Web3Forms** (free, 250 a month). Newsletter: **MailerLite** free (up to 1k subscribers) or **Buttondown** free. |
| FR-08 | Testimonials (show, submit, admin delete) | `/api/reviews` (raw SQL table) merged with static testimonials | Static testimonials | Keep in the repo; take new ones through the lead form and add them by hand or through Pages CMS. |
| FR-09 | Social feed (LinkedIn, Instagram, X, Facebook) | `/api/social/latest` via **Apify** (paid token) plus an image proxy | Seed posts in `src/data/socialPosts.ts` | Weekly **GitHub Actions** cron using Apify's free monthly credit that commits the JSON. Or simply curate the posts by hand. |
| FR-10 | Accounts: sign up / sign in (email, Google, LinkedIn), profile, logout | better-auth on Postgres; roles USER and ADMIN | Hidden (`NEXT_PUBLIC_ENABLE_ACCOUNTS=false`); the pages say "coming soon" | Not needed yet. When needed: **Supabase Auth** free (50k monthly active users) with a `profiles.role` column. Sign-up is controlled by a flag. |
| FR-11 | Admin: dashboard, leads, appointments, blog / webinar / e-book managers, review moderation | `(admin)` pages on API routes, gated by role and `ADMIN_EMAILS` | Admin pages show "coming soon" (noindex) | At $0, the **Google Sheet** replaces leads and appointments, and **Pages CMS** replaces the blog, webinar and e-book managers. Build a custom panel on **Supabase** free only if really needed. |
| FR-12 | Analytics | Mock time series (no real tracking) | None | **Cloudflare Web Analytics** or **GoatCounter** (both free, no cookie banner). |
| FR-13 | Hosting and domain | Hostinger plus a Postgres DB | **GitHub Pages** at `alphazero4.github.io/Moneymati/` | $0 hosting. You only pay the domain renewal. Cancel Hostinger after the Phase 2 cutover (see [custom-domain.md](custom-domain.md)). |
| FR-14 | Theming | Single light look | 3 themes: Classic (default), Dark, Aqua (Pantone 2027 "Aqua Splash"); choice saved per browser | Free. |

The original server code (API routes, Prisma schema, auth) is kept, unbuilt, in [phase2/server-reference](phase2/server-reference/).
