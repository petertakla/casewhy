# Disability page (/disability) — before/after diff summary

- Branch: `mkt-hub-01-oc1-truth-routes`
- Source content: `scripts/content/disability.html` (rendered to `/disability/index.html` via `node scripts/generate.mjs`)
- Benchmark: `scripts/content/appeals.html` / `/appeals` (structural and content-depth benchmark; not copied verbatim)
- Verification: `node scripts/verify.mjs` — all checks passed (2026-12-30)

## Before (pre-change)

- Generated page word count: ~341 words.
- Sections: eyebrow/H1/sub, "What you can do" (3 bullets), one explore CTA, "Is this for me?" panels, "Get started" (3 steps), independent-service disclaimer, "You may also wish to explore" (2 cards: Benefits, Appeals), "For organizations" (interest-only line).
- Pricing/trials: only a generic "Paid tiers are one-time payments ... (see app pricing)" bullet; no tier detail, no free/paid breakdown, no direct pricing link beyond a "See pricing" alt link.
- Professional pathway: one sentence, interest-only (retained).
- Cross-links: Benefits and Appeals only (missing Immigration).

## After (post-change)

- Generated page word count: ~1,442 words (target ~1,388-word benchmark depth).
- New/expanded sections:
  - Audience/problem framing: "Is this for me?" panels expanded (applicants, family helpers, rule/deadline clarity, organization) plus "What problem this solves".
  - Verified feature highlights and benefits split into "Application preparation" and "Appeal preparation" checklists (drawn from live disability.casewhy.com/pricing).
  - "How it works" (5 steps) plus "preparation is not filing" note.
  - "Free and paid options" with application and appeal tier breakdowns ($29/$39/$49, one-time, 12-month, no auto-renewal) and a real link to https://disability.casewhy.com/pricing.
  - B2C pathway section with direct CTAs to apply and appeal.
  - Professional/community pathway section (interest-only; explicit no dashboard/case sharing/paid B2B/pilot/filing-representation claims) plus /organizations/disability link and interest-only disclaimer.
  - Concise original FAQs (8 questions) based on actual capability (filing, legal advice, free letter preview, 60-day deadline, missed deadline, Premium vs Starter, SSDI+SSI together, no approval guarantee).
  - Cross-links to all three other products: Immigration, Benefits, Appeals.
  - Multiple direct CTAs to disability.casewhy.com (explore, apply, appeal, pricing, final).
  - Independent-service/limitations disclaimer retained and strengthened (not legal advice, not a law firm, not affiliated with SSA, no approval guarantee).
- No invented prices/trials/outcomes/professional offers; prices verified against https://disability.casewhy.com/pricing on 2026-12-30.
- No duplication of the app's detailed guides/calculators/registration/checkout/case data; links out to the app for those.

## Claim-source register

- `docs/hub/seo-closeout/disability-page-claims-register.csv` (18 rows; same columns as `docs/hub/claims-register.csv`).

## Notes

- Latest `mkt-hub-01` merged into this branch before changes (commit 6d3c319).
- Preview-only: not pushed or deployed; casewhyhub production untouched.
- No browser automation tied to a founder-authenticated account was used; pricing verified via unauthenticated HTTP fetch.