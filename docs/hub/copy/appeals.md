# Appeals — `/appeals`

## Metadata
- **H1:** Understand Medicare denials and prepare your next steps
- **Title:** CaseWhy Appeals | Medicare Appeal Preparation
- **Description:** Explore Medicare denial guidance, deadline tools and appeal preparation for individuals and facilities.

## Hero
When Medicare coverage or care is denied or ending, understand the notice, identify the deadline and prepare the next steps. CaseWhy Appeals offers tools for individuals, families and facilities.

## Primary outbound app link
- Explore CaseWhy Appeals → https://appeals.casewhy.com
- Facility entry (verified) → https://appeals.casewhy.com/for-advocates?segment=facility
- Group View demo (demo only) → https://appeals.casewhy.com/enterprise-demo

## Three verified benefits/tasks
1. Check Medicare appeal deadlines using the free deadline checker (informational tool; not a guarantee).
2. Prepare appeal next steps and supporting information for individuals and families.
3. Facility teams can explore Facility Profile for repeat appeal requests and, where relevant, Group View for multi-site visibility (demo available).

## "Is this for me?" panel
**May be a fit if:**
- You received a Medicare denial or a notice that coverage or care is ending.
- A family member or resident needs help understanding the notice and deadline.
- Your facility handles repeat Medicare appeals and wants consistent preparation.

**Not for:**
- Legal advice or filing appeals on your behalf.
- Guaranteed deadlines or outcomes.
- A paid Stage 2 tier (none exists).

## 3-step next-action sequence
1. Check the notice and contact the appeal authority listed on it immediately if time is short.
2. Use the free deadline checker and review the guidance for your notice type.
3. Prepare your next steps; facility teams explore the verified facility path.

## Official-source / scope note
Medicare.gov and the authority listed on your notice are the official sources. CaseWhy tools provide information and preparation support; they do not file appeals or guarantee outcomes. "Prepare" is not "file," and an informational deadline tool is not a guarantee.

## Cross-product links
- You may also wish to explore CaseWhy Benefits for non-medical benefit discovery.
- You may also wish to explore CaseWhy Disability for disability application preparation.

## Organization route
- Facility solutions and the existing commercial offer: `/organizations/appeals`
- Facility app entry: https://appeals.casewhy.com/for-advocates?segment=facility
- Group View demo (identify as demo): https://appeals.casewhy.com/enterprise-demo
- Existing `/appeals/enterprise` retained and linked, not duplicated.

## Final CTA
- Explore CaseWhy Appeals at appeals.casewhy.com
- Facility entry (verified): https://appeals.casewhy.com/for-advocates?segment=facility
- Group View demo (demo only): https://appeals.casewhy.com/enterprise-demo

## Notes / unknowns
- Appeals commercial offer (protect): Stage 1 unlimited deadline checks free; Stage 2 first 3 appeal requests free, no paid Stage 2 tier; Stage 3 Facility Profile trial of 30 days for one building, 60 for two, 90 for three or more, then a monthly per-building fee; Stage 4 Group View included with Stage 3; no volume discount. Nonprofits are free.
- Paid enrolment IS LIVE as of 2026-12-29 (DESK_BILLING_ENABLED=true; Stripe price lookup_key `casewhy_facility_stage3_monthly` set on price_1UbpIuDS5MXKQW6UiPLLjr7H; redeployed READY). Hub copy may state Stage 3 trial lengths (30/60/90 days) and $49/building/month as a real live feature; use app-owned pricing links, not hardcoded prices.
- Free period is 30 days uniformly for all surfaces (TRIAL_IS_BUILT=true); "first 3 cases free" is dead fallback code, not live behavior. The "3 free cases" language in billing.ts comments is stale documentation.
- Facility trial starts at first letter generated, not at sign-up. Nonprofit arrangements remain free and excluded from paid revenue KPIs.
- Stage 5 case management is a real live capability (engagement-stages.ts: ALL FIVE STAGES ARE LIVE as of 14 Nov 2026); check each stage's own billing gate before claiming subscribability.
- Advocate pricing ladder ($19/$15/$12 per-case or $99/mo 8-included / $249/mo 25-included) and facility pricing (SNF $25/case or $100/mo; home health $25/case or $75/mo; hospice $25/case or $75/mo) to be verified against current app pricing before publication.
- Unknown: exact deep link for the urgent deadline checker — to be re-verified before publication.