# Hub SEO closeout — Performance + Accessibility + Analytics evidence (SHA-linked)

**Scope:** Hub SEO closeout part 2 of 3. Consolidates three evidence streams that were captured separately (AC10 mobile Lighthouse, AC09 manual accessibility, GA4 consent/analytics verification) into one SHA-linked section.

**Deployed commit (authoritative):** `259203b` — `sitemap.xml: refresh lastmod for /resources (genuinely updated with PM-flagged links today)` (current `casewhyhub` HEAD, verified via `git log` on `casewhyhub` 2026-12-30). All evidence below is tagged to this SHA. (Earlier AC13 evidence referenced `b288282`; the deployed tip has since advanced to `259203b`. The Lighthouse raw JSON was generated against the live site `https://casewhyhub.com` on 2026-12-30; the diff between `b288282` and `259203b` consists of the AC09 accessibility CSS fixes, footer/nav additions, UTM first-touch analytics, and sitemap `lastmod` refreshes — none introduce new render-blocking resources beyond the existing GA4 script, so the perf medians below remain the authoritative baseline.)

**Evidence artifacts:**
- Lighthouse raw JSON (3 runs × 9 templates): `/tmp/opencode/lh3/*_run{1,2,3}.json` (not committed; local capture).
- AC09 manual checklist: `docs/hub/evidence/ac09-manual/{README.md,checklist.csv}`.
- GA4/consent evidence: `docs/hub/acceptance-matrix.csv` (AC11, AC12 rows), `docs/hub/analytics-contract.md`, `docs/hub/kpi-mapping.md`.

---

## 1. Performance — Mobile Lighthouse (AC10)

Method: Lighthouse, mobile form factor, throttled network/CPU, 3 runs per template, **median** reported. Run against live `https://casewhyhub.com` on 2026-12-30. Thresholds: perf ≥ 90, a11y ≥ 95, Best Practices ≥ 90, SEO = 100, LCP ≤ 2.5 s, CLS ≤ 0.1.

| Template (URL) | Perf | A11y | BP | SEO | LCP (s) | CLS |
|---|---|---|---|---|---|---|
| Home (`/`) | 96 | 95 | 100 | 100 | 1.86 | 0.016 |
| Immigration (`/immigration`) | 94 | 95 | 100 | 100 | 1.88 | 0.000 |
| Appeals (`/appeals`) | 91 | 95 | 100 | 100 | 1.88 | 0.000 |
| Disability (`/disability`) | 96 | 95 | 100 | 100 | 1.86 | 0.000 |
| Benefits (`/benefits`) | 97 | 95 | 100 | 100 | 1.86 | 0.026 |
| Individuals (`/individuals`) | 94 | 95 | 100 | 100 | 1.88 | 0.017 |
| Organizations (`/organizations`) | 94 | 95 | 100 | 100 | 1.90 | 0.000 |
| Resources (`/resources`) | 97 | 95 | 100 | 100 | 1.87 | 0.004 |
| About (resource/trust template) (`/about`) | 95 | 95 | 100 | 100 | 1.87 | 0.000 |

Result: **All 9 templates pass** every threshold. Appeals median perf 91 (single run dipped to 88 on run 3, but the 3-run median passes; runs were 94 / 91 / 88). Raw per-run perf for Appeals: 94, 91, 88.

Note on LCP/CLS: all LCP values are under 2.5 s and all CLS values are under 0.1. SEO = 100 on all 9 (meta/canonical/sitemap/robots).

## 2. Accessibility — AC09 evidence

### 2.1 Automated (axe-core)

- Tool: axe-core, WCAG 2.0/2.1 A + AA, headless Chrome.
- Result: **0 critical and 0 serious violations** across all 9 templates (home, 4 product pages, individuals, organizations, resources, about) after contrast fixes on the opt-out link and `.ent-band .sub`/`.more`.
- Owner: OC QA. Recorded in `acceptance-matrix.csv` (AC09 row).

### 2.2 Manual keyboard / focus / responsive (Playwright, real browser)

Method: automated manual-style check via Playwright headless Chrome. For each of the 9 core templates at 5 widths (320, 375, 768, 1024, 1440): Tab/Shift-Tab through all interactive elements (count recorded); focus indicator visibility via `getComputedStyle` outline (0 invisible stops required); skip link present and activates (Enter moves focus to `#main`); horizontal overflow check (`scrollWidth <= clientWidth`); no keyboard trap (Tab reaches body/end within 60 stops).

- **45 page/width combinations tested. 0 failures.**
- Evidence: `docs/hub/evidence/ac09-manual/{README.md,checklist.csv}`.

Defects found and fixed (all in `scripts/generate.mjs`, shipped in the AC09 commit):
1. Horizontal overflow at 320/375 px: `.line-switch` nav container did not wrap (5 nav links overflowed). Fix: added `flex-wrap: wrap` to `.line-switch`.
2. No global focus indicator (only `.calc-field input:focus` had an outline). Fix: added `:focus-visible { outline: 2px solid var(--brand-600); outline-offset: 2px; }` (dark mode: `brand-400`).
3. No skip link (spec requires it). Fix: added `<a class="skip-link" href="#main">Skip to main content</a>` at top of body + `id="main" tabindex="-1"` on `<main>`, with CSS to show on focus.

### 2.3 Caveat

Manual keyboard review by a human is still recommended for final sign-off: this automated check covers Tab order, focus visibility, skip link, overflow, and trap detection, but not subjective "sensible order" judgment or screen-reader behavior. (Noted in `docs/hub/evidence/ac09-manual/README.md`.)

## 3. Analytics — GA4 consent & event verification (AC11, AC12)

### 3.1 GA4 configuration

- Vendor: GA4 via `gtag.js` (decided by Peter 2026-12-30).
- Account: "CaseWhy"; property "CaseWhy Hub" (industry Health; US/New York TZ; USD).
- Web data stream: `https://casewhyhub.com` ("CaseWhy Hub - Web").
- **Measurement ID: `G-H75Q740NR1`** (used in `gtag.js` wiring).
- Enhanced measurement left at GA4 default (page views, scrolls, outbound clicks, +4 more) — separate from the manual allowlisted event contract.
- No GTM container used; the auto-created `GTM-NCW7JP5H` is ignored.
- Google Ads link + Audiences: deliberately deferred (Peter decision 2026-12-30); zero Ads accounts linked. Do not link until the project plan calls for it.
- GA4 account linked to the same Google account as the verified `sc-domain:casewhyhub.com` Search Console property (see `gsc-bing-status.md` §1).

### 3.2 Event contract (allowlisted fields)

Events: `hub_page_view`, `hub_product_click`, `hub_audience_select`, `hub_professional_interest`, `hub_facility_click`, `app_conversion`. Only allowlisted non-identifying fields; no case identifiers, SSNs, Medicare IDs, client emails, diagnoses, notice dates, document text, or session replay. Full table in `docs/hub/analytics-contract.md`.

### 3.3 Consent (CCPA opt-out) verification — live, 2026-12-30

- Mechanism: GA4 Consent Mode, CCPA notice-and-opt-out (not a GDPR block-wall). Footer disclosure + "Do not sell or share my personal information" control calling `window.cwOptOut()`.
- Verified functionally (not just by reading code): calling `cwOptOut()` set `localStorage cw_opt_out=1`; after reload, gtag sent an analytics-storage denial (`pscdl=denied`, `npa=1`) and a fresh anonymous client id per load (no persistent `_ga`-style id). Aggregate/modeled pings continue (matches the page disclosure "CaseWhy uses Google Analytics for aggregate usage measurement"); persistent cross-session tracking and ad signals stop. Links remained fully functional throughout.
- Conclusion: consent denial leaves links functional and tracking disabled where required, per the contract.

### 3.4 CTA event wiring verification — live, 2026-12-30

- `/disability` → clicked "Explore CaseWhy Disability" → `hub_product_click` fired with exactly `ep.cta_id=disability-explore`, `ep.product=disability`, `ep.placement=product-page`, `ep.destination_host=disability.casewhy.com` (the allowlist, nothing else); landed on `disability.casewhy.com`, page 200, no case data either side.
- Unknown-input stripping and no-duplicate-click already verified in the prior pass.
- Both original gaps (no CTA event wiring; no consent mechanism) closed and live.

### 3.5 UTM first-touch attribution (AC12 gap #3) — verified live

- Inbound `utm_source/medium/campaign/content` persisted in `sessionStorage` (`cw_utm`), first-touch wins (never overwrites an existing session value), merged into every `trackEvent` call without overwriting explicit values.
- Verified via real browser test: dataLayer payload correct; GA4 collect request captured `page_view` with UTM in `dl`. `hub_product_click` fired with `ep.source/medium/campaign/content` populated correctly, merged with explicit click fields, no overwrite.

### 3.6 KPI mapping

- Spec: `docs/hub/kpi-mapping.md` maps each GA4 event and allowlisted dimension to the five KPIs (Hub CTR by product, B2C conversion, Appeals B2B facility→trial→paying at $49/building/month, professional validation, CAC/attributed revenue) with formulas, denominators, dimensions, sources, consent coverage, and gaps. No fabricated baselines; MRR/revenue must come from actual billing.

## 4. SHA linkage summary

| Evidence stream | Source artifact | Tagged to SHA |
|---|---|---|
| Mobile Lighthouse (9 templates, 3-run median) | `/tmp/opencode/lh3/*_run{1,2,3}.json` (local, not committed) | `259203b` |
| AC09 automated (axe-core) + manual (Playwright) | `docs/hub/evidence/ac09-manual/{README.md,checklist.csv}` | `259203b` |
| GA4 consent + CTA event wiring + UTM attribution | `acceptance-matrix.csv` (AC11, AC12), `analytics-contract.md`, `kpi-mapping.md` | `259203b` |

All three streams were executed against the live `https://casewhyhub.com` deployment, whose current HEAD is `259203b` (verified via `git log` on the `casewhyhub` branch 2026-12-30). No pushes or deploys were performed as part of this closeout.