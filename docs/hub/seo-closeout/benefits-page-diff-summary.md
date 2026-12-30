# Benefits page diff summary (FD-0008)

**Date:** 2026-12-30
**Branch:** mkt-hub-01-oc2-b2c (merged latest mkt-hub-01 first)
**Source content file:** `scripts/content/benefits.html`
**Generated output:** `benefits/index.html`
**Benchmark:** `scripts/content/appeals.html` (structural/content-depth benchmark, not verbatim template)

## Before (pre-change, from HEAD)

- `scripts/content/benefits.html`: 295 words, thin product stub.
- Sections: eyebrow/H1/sub; "What you can do" (3 bullets); primary CTA + pricing link; "Is this for me?" panels; "Get started" 3-step list; disclaimer; "You may also wish to explore" (Disability, Appeals only); "For organizations" one line.
- No audience/customer-problem framing, no verified feature highlights, no how-it-works beyond 3 steps, no free/paid tier detail, no FAQs, no B2C pathway, no professional/community pathway beyond one line, no cross-link to Immigration, no end CTA, limited disclaimer.
- Word count (rendered): ~4214 HTML words (thin).

## After (this change)

- `scripts/content/benefits.html`: 1195 content words (~1294 rendered), comparable to `/appeals` (1413 rendered).
- New/expanded sections:
  1. Hero + independent-service disclaimer (top).
  2. "Is this for me?" panels expanded (4 fit bullets, 5 not-for bullets incl. Immigration).
  3. "What problem it solves" + checklist (Discover/Plan/Understand notices/Prepare).
  4. "Who this is for" audience framing distinguishing Benefits (non-disability) from Disability, Appeals, Immigration.
  5. Primary CTA + pricing link at first decision point.
  6. "How it works" 5-step list.
  7. "Free and paid options" with verified tiers Essential $19 / Complete $29 / Premium $39 (one-time, 12-month, no auto-renewal, upgrade deltas, no refunds) and a real link to benefits.casewhy.com/pricing.
  8. "B2C pathway" with steps + end-ish CTA.
  9. "Professional and community pathway" (interest-only; no dashboard/pilot/filing/representation claims).
  10. "Frequently asked questions" (7 concise FAQs based on actual capability).
  11. "You may also wish to explore" cross-links to all other 3 products (Immigration, Disability, Appeals), with Disability explicitly distinguished as separate non-disability vs disability.
  12. "For organizations" interest line.
  13. Final independent-service/limitations disclaimer.
  14. Final CTA.
- Verified feature highlights drawn from casewhy-benefits pricing page (CAPABILITY_LABELS, SUB_FEATURES, TIER_DESCRIPTIONS), not invented.
- No invented prices/trials/outcomes/professional dashboards/pilots/filing/representation/free-plan claims beyond what is real.
- No duplication of app's detailed guides/calculators/registration/checkout/case-data functionality (links out to app).
- Preview-only: committed to branch, not pushed/deployed, no production touch.

## Verification

- `node scripts/generate.mjs` exited 0; `node scripts/verify.mjs` reported "All checks passed."
- Live pricing verified at https://benefits.casewhy.com/pricing (HTTP 200) on 2026-12-30: Essential $19, Complete $29, Premium $39, one-time 12-month, no auto-renewal, upgrade deltas $10/$20/$10, all purchases final, no refunds.
- Claim-source register: `docs/hub/seo-closeout/benefits-page-claims-register.csv` (49 rows).

## Notes

- No browser automation tied to founder-authenticated accounts was used; pricing verified via curl (public page) and local source read.
- Benefits has no approved professional B2B offer (unlike Appeals); professional pathway is interest-only only.