# MKT-HUB-01 — KPI mapping spec (AC12)

Status: DRAFT mapping spec. No fabricated baselines or sample numbers. All figures must come from the sources named below. Owner: OC coordinator. Last updated 2026-12-30.

## GA4 property (source of truth for Hub-side events)

| Item | Value |
|---|---|
| Account | CaseWhy |
| Property | CaseWhy Hub |
| Web data stream | https://casewhyhub.com ("CaseWhy Hub - Web") |
| Measurement ID | G-H75Q740NR1 |
| Implementation | Plain `gtag.js` (no GTM). Single `trackEvent()` wrapper in generated HTML. |
| Consent posture | US-only, CCPA notice-and-opt-out via GA4 Consent Mode; hero CTA not gated. |
| Google Ads / Audiences | Deliberately deferred (Peter 2026-12-30). No Ads spend attribution available until linked. |

## Hub-side event inventory (as wired in generated HTML)

Source of truth: `scripts/content/*.html` templates + `scripts/generate.mjs` output. Audit via `grep data-event-type`.

| GA4 event | Trigger (as wired) | Allowlisted fields actually populated | Status |
|---|---|---|---|
| `hub_page_view` | Auto-fires on every public route load via inline IIFE | `page_key`, `audience`, plus first-touch UTM (`source`/`medium`/`campaign`/`content` when present) | Wired on all generated pages |
| `hub_product_click` | Click on element with `data-event-type="hub_product_click"` | `cta_id`, `product`, `placement`, `destination_host`, plus first-touch UTM (`source`/`medium`/`campaign`/`content`) | Wired on home product cards + outbound product CTAs (immigration, appeals, disability, benefits) |
| `hub_audience_select` | Click on home audience cards | `cta_id`, `audience` (`individual`/`organization`), `placement` | Wired on home (individuals, organizations) |
| `hub_facility_click` | Click on appeals enterprise band CTA | `cta_id`, `placement`, `destination_host` | Wired on `/appeals` |
| `hub_professional_interest` | Completed approved inquiry form | `product`, `org_type` (broad), `channel` | **Not yet wired** — no inquiry form in current generated HTML; contract defines it but implementation pending. Do not report this KPI until wired + at least one completed submission. |
| `app_conversion` | App-reported activation/payment | `product`, `stage` enum, campaign code, event ID | **External source** — `appeals.casewhy.com` / app reporting. Hub does not emit. Reconcile aggregate activations/payments from approved app reporting, not Hub click inference. |

Allowlisted fields (enforced by `TRACK_ALLOWLIST` in generated HTML): `page_key, audience, source, medium, campaign, content, product, cta_id, placement, destination_host, org_type, channel`. Any field outside this list is stripped client-side. UTM params (`source/medium/campaign/content`) are now populated via first-touch attribution: on page load, inbound `utm_source/utm_medium/utm_campaign/utm_content` are captured into sessionStorage (`cw_utm`) and merged into every `trackEvent()` call automatically without overwriting explicitly-set values (AC12 gap #3, closed 2026-12-30). If no UTM params are present on the landing page, the fields are simply absent, not fabricated.

## KPI 1 — Hub CTR by product

- Definition (analytics-contract): Unique eligible outbound product clicks ÷ eligible Hub sessions; also report counts and consent coverage.
- Numerator: `hub_product_click` count, deduplicated by GA4 `user_pseudo_id` + `product` (or by session + product), for clicks whose `destination_host` is a product host (casewhyhub.com product pages or appeals.casewhy.com for Appeals).
- Denominator: Eligible Hub sessions = sessions with at least one `hub_page_view` on a page eligible to surface that product CTA (home + product template + audience routers). Exclude sessions with consent denied where tracking is disabled (they still click; not counted).
- Dimensions: `product` (immigration / appeals / disability / benefits), `page_key` (placement surface), `placement`, date, device category, traffic source/medium/campaign (from UTM).
- GA4 surfaces: Explore funnel or standard report on event `hub_product_click` by `product` and `page_key`; session count from `hub_page_view`.
- Consent coverage: report share of sessions with tracking enabled vs. denied (GA4 Consent Mode). Required alongside CTR.
- Status: Computable once deployed and receiving traffic. No baseline recorded here (none exists yet).

## KPI 2 — B2C conversion

- Definition: Verified app activation/paid conversion ÷ attributable app entrants; by product and cohort.
- Numerator: `app_conversion` events with `stage` in {activation, paid} from app reporting, by `product`.
- Denominator: Attributable app entrants = Hub-originated clicks with `destination_host` pointing at the app (`appeals.casewhy.com` or app.casewhy.com) plus any direct app entrants tagged with Hub UTM, reconciled via campaign code/event ID. Hub click counts alone are not conversions (AC11).
- Dimensions: `product`, cohort (first-touch date), campaign code, UTM source/medium/campaign, device.
- Source of truth: App reporting (external). Hub provides the click/attribution leg only.
- Status: Blocked on app reporting access + deployed Hub. No baseline.

## KPI 3 — Appeals B2B (facility → trial → paying)

- Definition: Facility CTA → verified trial/activation → paying buildings; $49 monthly/building; nonprofit excluded; MRR from actual billing.
- Stage 1 (Hub): `hub_facility_click` on `/appeals` (cta_id `appeals-enterprise-band`) and any future facility CTAs. Count unique clicks by session/user.
- Stage 2 (trial/activation): `app_conversion` with `product=appeals` and `stage` in {trial, activation} from app reporting, matched by campaign code/event ID to the Hub click where possible.
- Stage 3 (paying): App billing export — paying buildings at $49/building/month. Nonprofit excluded per claims register (no revenue assumptions for nonprofit).
- MRR: Sum of actual billed $49/building/month from billing export. Not estimated from clicks.
- Dimensions: facility type/org_type (broad), campaign code, cohort month, building count.
- Status: Requires app reporting + billing export access. No baseline.

## KPI 4 — Professional validation

- Definition: Unique qualified interest / organization type; separate from paid pipeline; no revenue assumptions.
- Intended source: `hub_professional_interest` (product, org_type broad, channel) — **not yet wired**. Until wired, this KPI cannot be computed from GA4; do not fabricate.
- Interim proxy (clearly labeled, not the KPI): `hub_audience_select` with `audience=organization` on home, plus page views of `/organizations*` and `/appeals/enterprise`. These measure interest, not qualified inquiry.
- Dimensions (when available): `product`, `org_type` (broad), `channel`, date.
- Status: Blocked on inquiry form + event wiring. No baseline.

## KPI 5 — CAC / attributed revenue

- Definition: Approved campaign spend ÷ acquired paid customers; net/recognized revenue as applicable; deduplicate, mark unattributed/unknown.
- Spend: Approved campaign spend ledger (external; Google Ads deliberately deferred, so only non-Ads spend exists today — e.g., outreach/letter campaigns). Must be provided per campaign code.
- Acquired paid customers: From KPI 3 stage 3 (paying buildings) + KPI 2 paid conversions, deduplicated by customer/building.
- Attributed revenue: From billing export (net/recognized), not from click value.
- Unattributed/unknown: Report counts of paid conversions with no matching Hub UTM/campaign code. Do not allocate them to campaigns by assumption.
- Dimensions: campaign code, UTM source/medium/campaign, cohort month, product.
- Status: Blocked on spend ledger + billing export + Ads decision. No baseline.

## Consent and coverage reporting (required alongside all KPIs)

- Report share of sessions with consent granted/denied (GA4 Consent Mode).
- KPIs that depend on Hub events (CTR, professional validation proxy) must disclose consent coverage; do not extrapolate denied sessions as if tracked.
- Links remain functional under consent denial (AC11).

## Gaps / owner actions before KPIs are reportable

1. ~~Deploy `mkt-hub-01` to production~~ — **done 2026-12-30**: deployed and live at casewhyhub.com (AC13/AC15 both pass); events are firing on the live site.
2. Wire `hub_professional_interest` to an approved inquiry form and populate `org_type`/`channel`.
3. ~~Populate UTM params into `trackEvent` payloads~~ **DONE 2026-12-30** — first-touch UTM persistence in sessionStorage (`cw_utm`), merged into every trackEvent call without overwriting explicit values. Verified via real browser test on http://127.0.0.1:8765/index.html?utm_source=test&... : dataLayer payload for hub_product_click contained source/medium/campaign/content = test/test/test/testcontent alongside cta_id/product/placement/destination_host. GA4 collect request captured (page_view with UTM in dl); custom-event collect request not emitted in headless (GA4 defers automated-event sends) — dataLayer payload is the authoritative pre-send evidence. Commit 779bfc7 (GA4 wiring) + this commit (UTM merge).
4. Obtain app reporting access + billing export for KPIs 2, 3, 5.
5. Decide Google Ads linkage (deferred) before CAC includes paid search.
6. Confirm cohort definitions and dedup rules with founder before publishing any dashboard.

## What this spec deliberately does not contain

- No numeric baselines, targets, or sample figures. None exist in source documents; inventing them would violate AC12 ("no fabricated baselines").
- No revenue projections; Appeals B2B uses $49/building/month only as the contractual unit price, and MRR must come from actual billing.
