# MKT-HUB-01 — Analytics & attribution contract (draft, coordinator lane)

Source: spec §Analytics & commercial reporting, §Attribution contract, §Metric definitions.
Status: DRAFT — founder must confirm consent/configuration before any tracking enabled (AC11/AC15).
No new vendor or tracking enabled until founder confirms. Synthetic preview tests only; never send sensitive case details.

## Events (allowlisted fields)

| Event | Trigger | Allowlisted fields |
|---|---|---|
| `hub_page_view` | Public route view | page_key, audience (public route classification), source/medium/campaign (allowlist); only under approved consent configuration |
| `hub_product_click` | Actual click on product CTA | product, cta_id, placement, destination_host; fire once on actual click |
| `hub_audience_select` | Audience selection | audience=individual / organization / community; placement |
| `hub_professional_interest` | Completed approved inquiry only | product, org_type (broad), channel; distinguish click from submission |
| `hub_facility_click` | Facility entry/demo click | cta_id, placement, destination_host; facility entry/demo click, NOT sale |
| `app_conversion` (existing app source) | App-reported activation/payment | product, stage enum, campaign code, event ID; reconcile aggregate activations/payments from approved app reporting, not Hub click inference |

## Attribution contract

- Standardized UTM: `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`. Example: `casewhyhub / referral / hub-2027q1 / home-appeals`.
- Preserve pre-existing approved campaign attribution when forwarding.
- Use only allowlisted non-identifying values; strip unexpected URLs, query values, referrers, fragments and form inputs.
- Consent denial leaves links functional and tracking disabled where required.
- No case identifiers, SSNs, Medicare IDs, client emails, diagnoses, notice dates, document text or session replay on sensitive workflows.

## KPI mapping (definitions)

- Hub CTR by product: Unique eligible outbound product clicks ÷ eligible Hub sessions; also report counts and consent coverage.
- B2C conversion: Verified app activation/paid conversion ÷ attributable app entrants; by product and cohort.
- Appeals B2B: Facility CTA → verified trial/activation → paying buildings; $49 monthly/building; nonprofit excluded; MRR from actual billing.
- Professional validation: Unique qualified interest / organization type; separate from paid pipeline; no revenue assumptions.
- CAC / attributed revenue: Approved campaign spend ÷ acquired paid customers; net/recognized revenue as applicable; deduplicate, mark unattributed/unknown.

## Known blockers / dependencies (G-H0)
- **RESOLVED, 2026-12-30.** `app.casewhy.com` previously 500'd on ANY request carrying `utm_source`; fixed in `/home/peter/casewhy`'s `nextjs-app` branch (commit 6929bbe, "swallow first-touch DB errors in middleware"). Confirmed by testing the LIVE site directly, not by trusting the commit log — curl'd a spread of shapes against `app.casewhy.com` itself: multiple params, empty `utm_source=`, a URL-encoded space, several routes (`/`, `/plus`, `/dashboard`, `/get-help`). All 200, zero 500s. AC11's app-side dependency is closed; the Hub-side event-firing/consent/allowlist work in AC11 is unaffected and still open.
- Analytics vendor DECIDED by Peter (2026-12-30): **GA4**, via `gtag.js`, linked to the same Google account as the already-verified `sc-domain:casewhyhub.com` Search Console property. Chosen over Plausible/Fathom (paid, no GSC/Ads tie-in, no real privacy gain since the event contract above already sends only non-identifying allowlisted fields) and over PostHog/Vercel Analytics (product-analytics / plain-pageview tools, weaker fit for the Hub→app funnel AC11/AC12 actually need).
- Consent posture: US-only audience, no PHI on the Hub itself (allowlisted non-identifying fields only, per the event table above) — CCPA notice-and-opt-out via GA4 Consent Mode, not a GDPR-style blocking cookie wall. A one-line disclosure + "Do not sell/share my info" link is sufficient; do not gate the hero CTA behind a consent popup.
- G-H1 build: wire the event table above to `gtag('event', ...)` calls behind a single `trackEvent()` wrapper (so a future vendor swap, if any, touches one module).
- GA4 account/property created 2026-12-30 (Claude Code, per Peter's authorization): account "CaseWhy", property "CaseWhy Hub" (industry: Health; US/New York timezone/USD; objectives: Generate leads, Understand web/app traffic — both match the KPI mapping above). Web data stream `https://casewhyhub.com` ("CaseWhy Hub - Web").
  - **Measurement ID: `G-H75Q740NR1`** — use this for `gtag.js` wiring.
  - Enhanced measurement left at GA4's default (page views, scrolls, outbound clicks, +4 more) — fine for a public marketing site with no case data; this is separate from, and does not replace, the manual allowlisted-fields event contract above.
  - No GTM container was used; only the plain `gtag.js` snippet applies. (Opening "View tag instructions" also surfaces a GTM container ID, GTM-NCW7JP5H, auto-created by the setup flow — ignore it, it is not needed for the `gtag.js` wiring this spec calls for.)
- **Google Ads link + Audiences: deliberately DEFERRED, not forgotten.** Peter, 2026-12-30, asked directly ("do you have an existing Google Ads account you want connected now?"): "leave Ads and audiences for later when required as per project plan." Checked live in Admin → Product links: zero Ads accounts linked. Do not link one, and do not configure remarketing audiences, until the project plan actually calls for it — this is a real decision each time (which account, what the audience definitions are), not a default-on checkbox to complete just because the GA4 onboarding checklist nags about it.
