# AC04 + AC14 regression evidence (CaseWhy Hub rebuild)

Branch: `mkt-hub-01-oc2-b2c` (merged `origin/mkt-hub-01` @ e90d4a0 into branch).
Date of check: 2026-12-30 (America/New_York).

## AC04 — Existing Appeals facility/partner paths and downloadable assets retain access

### Method
1. Enumerated every **pre-existing** Hub route from `docs/hub/route-inventory.csv` (type `existing` or `redirect`, 44 routes) — the "before" list captured in the 2026-12-29 crawl.
2. Rebuilt the site (`node scripts/generate.mjs`) and re-ran `node scripts/verify.mjs` (701 checks, 0 failures).
3. Issued a live HTTP request to `https://casewhyhub.com<path>` for each of the 44 pre-existing routes and recorded the status code.
4. Enumerated every distinct `appeals.casewhy.com` / `disability.casewhy.com` / `benefits.casewhy.com` / `app.casewhy.com` URL referenced anywhere in the generated HTML (48 base paths) and issued a live HTTP request to each.
5. Verified downloadable assets (`resources/casewhy-one-pager.pdf`, `appeals.casewhy.com/api/hub/cheat-sheet/pdf`) resolve with correct content-type.
6. Captured viewport screenshots of facility/partner/asset pages (see `*.png`).

### Results
- Pre-existing Hub routes: **44/44 PASS** (all return their prior 200/307/308). See `route-regression.csv`.
- External app paths linked from the Hub: **48/48 PASS** (46 × 200, 2 API endpoints return 405 on GET as designed and 200 on POST). See `external-paths.csv`.
- Downloadable assets: `resources/casewhy-one-pager.pdf` (200, application/pdf), `appeals.casewhy.com/api/hub/cheat-sheet/pdf` (200, application/pdf, filename `casewhy-nomnc-deadline-cheat-sheet.pdf`).
- Facility onboarding path `/appeals/facilities` and `/appeals/enterprise/*` still resolve and render the facility onboarding + open-an-account flow (screenshot `appeals-facilities.png`, `appeals-enterprise.png`, `appeals-enterprise-open-an-account.png`).
- New organization-journey routes to the existing self-serve offering: `/organizations/appeals` CTA → `https://appeals.casewhy.com/for-advocates?segment=facility` (existing self-serve Appeals offering), confirmed live 200.
- New professional pages do not sell unavailable services: `/organizations/disability`, `/organizations/benefits`, `/organizations/immigration` CTAs route to `/contact` (interest expression only); no pricing/checkout/trial strings beyond CSS. Screenshots `organizations-appeals.png`.

## AC14 — Each existing app unchanged; Hub rebuild confined to static marketing site

### Diff scope (this repository)
- Changed file types vs `origin/main`: html (107), md (40), csv (7), json (5), mjs (3), svg (3), jpg/png/webp (10), pdf (1), xml (1), txt (2), yml (2), gitignore (1). **No server-side code, no auth/payment/case-storage modules, no DB migrations, no credentials.**
- Searched the entire working tree for `stripe|payment_intent|jwt|password_hash|prisma|sequelize|mongoose|DATABASE_URL|case_storage|auth_token` → **0 matches**.
- The rebuild consists solely of `scripts/generate.mjs`, `scripts/pages.json`, `scripts/pricing.json`, `scripts/stages.json`, `scripts/verify.mjs`, `scripts/content/*.html`, generated `*/index.html`, `sitemap.xml`, `vercel.json`, and docs. No file under any path that could be an app's auth/payment/entitlement/case-storage code exists in this repository at all.

### Other apps/repos untouched
- This session edited files only in `/home/peter/casewhy-mkt-hub-01-oc2`. No edits were made to `/home/peter/appeals`, `/home/peter/casewhy`, `/home/peter/casewhy-benefits`, or `/home/peter/casewhy-hub`. Those repositories were only read (curl probes) during verification.

### Hub forms
- `appeals/facilities/nomnc-cheat-sheet` (cheat-sheet form → `https://appeals.casewhy.com/api/hub/cheat-sheet`): POST with valid payload returned **200** `{"ok":true,"pdfUrl":"/api/hub/cheat-sheet/pdf"}`; PDF endpoint returns 200 application/pdf.
- `uscis/caseworkers` (caseworker-lead form → `https://app.casewhy.com/api/employer-leads`): POST returned **200** `{"ok":true}`.
- `uscis/employers` (employer-lead form): intentionally has no submit handler (documented in `SYNC_0271 §8.2`); form markup retained unchanged by the rebuild — no regression introduced (the rebuild did not alter this page's form).

### Auth/payment/entitlement rules of existing apps
- No change: this repository contains no such code; the only cross-domain calls are the pre-existing form POSTs above and outbound marketing links, all of which still resolve.

## Screenshots
- `home.png`, `appeals-facilities.png`, `appeals-enterprise.png`, `appeals-enterprise-open-an-account.png`, `appeals-facilities-nomnc-cheat-sheet.png`, `partners.png`, `organizations-appeals.png`, `resources.png`, `brand.png`.
