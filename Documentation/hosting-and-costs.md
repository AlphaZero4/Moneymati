# Hosting and backend options (low traffic, low budget)

The site gets very few visits a year, so pay nothing until there's a real need.

## Today (Phase 1): $0

- **GitHub Pages** hosts the whole site. It needs a public repo on a free account.
  - Limits: 1 GB site, 100 GB/month soft bandwidth. The largest file, `FLIP-BOOK.pdf`, is 21 MB, which is fine.
- **Forms** go through `src/lib/api.ts`:
  - with `NEXT_PUBLIC_FORM_ENDPOINT` set, to that endpoint;
  - otherwise, by email to `NEXT_PUBLIC_CONTACT_EMAIL`.
- The only fixed cost is the **moneymati.com renewal** (expires 2027-04-05).

## Phase 2: pick one

### A. Zero-service (recommended while traffic is low)

| Need | Tool | Cost |
|---|---|---|
| Leads, newsletter sign-ups | Google Apps Script web app writing to a Google Sheet (below) | $0 |
| Appointments | Google Calendar appointment schedule, or Cal.com free | $0 |
| Blog, webinars, e-books | JSON/Markdown in the repo, edited with Pages CMS | $0 |
| Analytics | GoatCounter or Cloudflare Web Analytics | $0 |
| Newsletter sending | MailerLite free (1k subscribers) | $0 |

There's no database or server to maintain, nothing sleeps, and the data stays in the owner's Google account.

**Apps Script form endpoint (about 5 minutes):**
1. Create a Google Sheet, then open Extensions, then Apps Script.
2. Paste the code below.
3. Deploy, then New deployment, then Web app. Execute as: *Me*. Access: *Anyone*.
4. Put the `/exec` URL in the repo variable `NEXT_PUBLIC_FORM_ENDPOINT` and redeploy.

```js
function doPost(e) {
  const data = JSON.parse(e.postData.contents);
  const sheet = SpreadsheetApp.getActive().getSheetByName(data.kind) ||
                SpreadsheetApp.getActive().insertSheet(data.kind);
  const keys = Object.keys(data);
  if (sheet.getLastRow() === 0) sheet.appendRow(keys);
  const header = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  sheet.appendRow(header.map((k) => data[k] ?? ""));
  MailApp.sendEmail(Session.getEffectiveUser().getEmail(), "New " + data.kind, JSON.stringify(data, null, 2));
  return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
}
```

### B. Supabase Free (when user accounts or a custom admin panel are needed)

- **What you get:** 500 MB Postgres, Auth (50k monthly active users), 1 GB storage, 5 GB egress, row-level security.
- **Catches:**
  - The project **pauses after 7 days without traffic**. Add a weekly keep-alive Action.
  - There are **no backups on the free tier**. Add a weekly `pg_dump` Action to a private place.
- **Reuse:** the original Prisma schema in [phase2/server-reference/db](phase2/server-reference/db/).
- **Code change:** only `src/lib/api.ts` (and `src/app/lib/auth-client.ts` for sign-in).

## When to start paying

| Signal | Move to |
|---|---|
| Supabase pausing or the 500 MB limit becomes a problem | Supabase Pro, $25/month |
| You need a server-side runtime (SSR, webhooks) | Netlify Free (commercial use allowed, about 15 GB/month) or Cloudflare Pages Functions |

## Avoid for this site

- **Vercel Hobby:** its terms allow non-commercial use only, and a business site counts as commercial.
- **AWS Free Tier:** since July 2025 it's credit-based and lasts at most 6 months.
- **Keeping Hostinger plus a DB:** it's a recurring cost for features the free tools above already cover.
