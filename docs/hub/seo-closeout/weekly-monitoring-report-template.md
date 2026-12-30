# Weekly Cross-Host Monitoring Report — Template

**Purpose:** Guardrail monitoring for FD-0006 (incremental Hub promotion; never displace direct product acquisition). Track whether Hub SEO activity is cannibalizing product-host acquisition or drifting toward long-form competing content.

**Cadence:** Weekly (run every Monday for the prior 7 days; ISO week). **Owner:** Hub SEO (OC4) with product owners reviewing. **Status:** TEMPLATE ONLY — no fabricated data; fill from live sources each week.

**Data sources (do not fabricate; mark `unknown` if unavailable):**
- Google Search Console (GSC): per-host properties (`sc-domain:casewhyhub.com`, and product hosts where verified: `casewhy.com`/`app.casewhy.com`, `appeals.casewhy.com`, `disability.casewhy.com`, `benefits.casewhy.com`) — organic impressions/clicks/CTR/position by query+page.
- GA4 property "CaseWhy Hub" (Measurement ID `G-H75Q740NR1`) — Hub sessions, referrals, outbound product clicks.
- Product app analytics/reporting — direct product landing sessions, activations, payments (aggregate only; no case data).
- Hub analytics contract (`docs/hub/analytics-contract.md`) — event/allowlist definitions.

**Known baseline (do not overstate):** GSC for `sc-domain:casewhyhub.com` (2026-12-29): 3 clicks, 118 impressions, 2.5% CTR, avg position 18.1 over 3 months; 14 external links (all from casewhy.com), 205 internal links. Sitemap submitted; 35 pages discovered. No query/page breakdown available → per-intent volumes remain **unknown**.

---

## Week of: `YYYY-MM-DD` (ISO week `YYYY-Www`)
Prepared by: `________`  Reviewed by: `________`

### 1. Product organic impressions & clicks per host (GSC, 7-day)
| Host | Impressions | Clicks | CTR | Avg position | Δ vs prior week | Notes |
|---|---:|---:|---:|---:|---:|---|
| casewhyhub.com (Hub) | _ | _ | _ | _ | _ | |
| casewhy.com / app.casewhy.com (Immigration) | _ | _ | _ | _ | _ | |
| appeals.casewhy.com (Appeals) | _ | _ | _ | _ | _ | |
| disability.casewhy.com (Disability) | _ | _ | _ | _ | _ | |
| benefits.casewhy.com (Benefits) | _ | _ | _ | _ | _ | |

### 2. Non-brand product-query clicks (GSC, 7-day)
List top non-brand queries per product host (query, page, clicks, impressions, position). Mark `unknown` if no query data.

| Host | Query (non-brand) | Landing page | Clicks | Impressions | Position | Flag if Hub page also ranks |
|---|---|---|---:|---:|---:|---|
| | | | | | | |

### 3. Direct product landing sessions (product host / app analytics, 7-day)
| Product host | Direct sessions | New users | Bounce/engagement | Source of data | Notes |
|---|---:|---:|---|---|---|
| casewhy.com (Immigration) | _ | _ | _ | _ | |
| appeals.casewhy.com (Appeals) | _ | _ | _ | _ | |
| disability.casewhy.com (Disability) | _ | _ | _ | _ | |
| benefits.casewhy.com (Benefits) | _ | _ | _ | _ | |

### 4. Hub organic visits by intent (GSC + GA4, 7-day)
| Hub page / intent | Organic visits | Top queries (if known) | Referral to product? | Notes |
|---|---:|---|---|---|
| / (corporate brand) | _ | _ | n/a | |
| /products (portfolio discovery) | _ | _ | n/a | |
| /immigration | _ | _ | _ | |
| /appeals | _ | _ | _ | |
| /disability | _ | _ | _ | |
| /benefits | _ | _ | _ | |
| /organizations/* | _ | _ | _ | |

### 5. Hub → product referral click / session counts (GA4 events, 7-day)
Per analytics contract: `hub_product_click` (product, cta_id, placement, destination_host); UTM `casewhyhub / referral / hub-<week> / <placement>`.

| Source Hub page | Destination host | CTA id | Clicks | Sessions reaching product | Conversion to app activation? | Notes |
|---|---|---|---:|---:|---|---|
| | | | | | | |

### 6. Verified app activation / paid conversion (if available; else `unknown`)
Per analytics contract: `app_conversion` from app-reported activation/payment only. Nonprofit facilities excluded from paid revenue KPIs.

| Product | Activations (7-day) | Paid conversions (7-day) | Attributed to Hub? | Revenue (recognized) | Notes / unknowns |
|---|---:|---:|---|---|---|
| Immigration (Plus) | _ / unknown | _ / unknown | _ / unknown | _ / unknown | |
| Appeals (Stage 3 facility) | _ / unknown | _ / unknown | _ / unknown | _ / unknown | |
| Disability (paid tiers) | _ / unknown | _ / unknown | _ / unknown | _ / unknown | |
| Benefits (paid tiers) | _ / unknown | _ / unknown | _ / unknown | _ / unknown | |

### 7. Cannibalization / guardrail checks (weekly)
- [ ] No Hub product-overview page (/immigration, /appeals, /disability, /benefits) gained long-form competing content vs. prior week (word count / section diff).
- [ ] Hub did not outrank the intended product host for any product brand or high-intent query (GSC position comparison).
- [ ] Product host direct sessions did not drop > `_`% week-over-week without explained cause.
- [ ] No new Hub page targets a product-specific high-intent query (check new routes vs. keyword registry).
- [ ] All Hub → product links carry approved UTM and allowlisted fields only.
- [ ] Any `unknown` values above are listed in "Open data gaps" with owner + next action.

### 8. Open data gaps / owner-blocked items
| Gap | Owner | Next action | Due |
|---|---|---|---|
| Per-host GSC access/verification for product hosts | Hub SEO (OC4) | Verify GSC properties and export query/page data | |
| Per-intent search volumes | Hub SEO (OC4) | Pull GSC query data; until then mark `unknown` | |
| App activation/payment attribution to Hub | Product owners | Provide aggregate activation/payment export keyed by campaign code | |
| GA4 consent/config | Founder (AC11/AC15) | Confirm consent mode before enabling tracking | |

### 9. Actions taken / decisions needed
- `________`

---
*Template only. Do not populate with estimated or fabricated figures; leave `_` or `unknown` until live data exists. Volume unknown policy per FD-0006 closeout.*
