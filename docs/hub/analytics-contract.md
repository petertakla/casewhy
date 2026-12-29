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
- `app.casewhy.com` returns HTTP 500 on ANY request carrying `utm_source` (Claude Code handoff, 29 Dec 2026, in progress in `/home/peter/casewhy` repo by another OpenCode session). This directly breaks AC11 (Hub→app attribution with campaign params) for Immigration. Record as owner-blocked dependency; do not attempt to fix from this worktree. (Coordinator could not reproduce on 29 Dec 2026; re-test in G-H2/G-H3.)
- Analytics consent vendor DEFERRED by Peter (2026-12-29): no live vendor yet. Build event-firing code per the spec contract (hub_page_view, hub_product_click, etc.) but point it at a stub/console-log, not a real vendor SDK, until Peter picks one later. No tracking enabled in production until vendor + consent are approved.
