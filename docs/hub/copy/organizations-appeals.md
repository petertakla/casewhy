# Organizations — Appeals — `/organizations/appeals`

## Metadata
- **H1:** Medicare appeals for your facility
- **Title:** CaseWhy Appeals for Facilities | Medicare Appeal Preparation
- **Description:** Help your facility prepare Medicare appeals consistently. Start with the deadline check and explore Facility Profile for repeat requests.

## Hero
Help your facility prepare Medicare appeals consistently. Start with the deadline check and explore Facility Profile for repeat requests.

## Primary CTA
- **Label:** Start facility workflow
- **Destination:** verified existing facility path https://appeals.casewhy.com/for-advocates?segment=facility
- **Secondary:** Group View demo → https://appeals.casewhy.com/enterprise-demo (identify as demo).

## Approved commercial offer (LIVE as of 2026-12-29)
- Stage 1: unlimited deadline checks, free.
- Stage 2: first 3 appeal requests free; no paid Stage 2 tier.
- Stage 3: Facility Profile — 30-day trial (1 building), 60 days (2), 90 days (3+); then $49/month/building for unlimited appeal letters. PAID ENROLLMENT IS LIVE (DESK_BILLING_ENABLED=true; Stripe price lookup_key `casewhy_facility_stage3_monthly` set; redeployed READY). State as a real live feature; use app-owned pricing links, not hardcoded prices.
- Stage 4: Group View included with Stage 3; no volume discount.
- Nonprofits: free permanent; separate community/referral pathway; excluded from paid revenue KPIs.

## Guardrails
- Existing commercial offer only (now live, including Stage 3 paid enrollment). No new professional product functionality.
- No volume discount. Resolve pricing/terms discrepancies with founder before publishing.
- Do not make a demo or sales call necessary for paid facility self-service.
- Retain existing /appeals/enterprise and /appeals/facilities/* paths; new /organizations/appeals is an overview that links to existing pages, not duplicate sales copy.

## Cross-product links
- You may also wish to explore CaseWhy Benefits for nonmedical benefit discovery.
