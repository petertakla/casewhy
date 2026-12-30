# Hub Product-Overview Page Cannibalization Audit

**Scope:** FD-0006 / Hub SEO closeout (part 3 of 3). Audit whether the four Hub product-overview pages (`/immigration`, `/appeals`, `/disability`, `/benefits`) are short orientation/routing pages as intended, or contain long-form competing content that should move to the product domain. **Findings only — no copy rewritten.** Any rewrite requires founder/PM flag first (AC03/AC05/AC15).

**Method:** Inspected generated HTML in `scripts/content/*.html` and root `*/index.html` (generated output), counted body words and headings, compared to `docs/hub/copy/*.md` spec and product hosts. GSC per-query/page data is **not available** (Claude Code confirmed no GSC access; aggregate only: 3 clicks / 118 impressions / 2.5% CTR / avg pos 18.1 over 3 months for `casewhyhub.com`). Conflict risk is therefore based on content/URL overlap only, not measured rankings.

## Summary

| Hub page | Generated body words | Headings (key) | Verdict |
|---|---:|---|---|
| `/immigration` | ~376 | What you can do; Is this for me?; Get started; For organizations | ✅ Short, routing-only |
| `/disability` | ~316 | What you can do; Is this for me?; Get started; For organizations | ✅ Short, routing-only |
| `/benefits` | ~305 | What you can do; Is this for me?; Get started; For organizations | ✅ Short, routing-only |
| `/appeals` | ~1,388 | Is this for me?; What a family sees; What a professional gets; The five stages; Forty buildings, one board; Pricing; One building — Find your page; Why this exists | ⚠️ Long-form / competing content — FLAG |

Three of four pages (immigration, disability, benefits) conform to the intended short orientation/routing role. `/appeals` does not: it carries feature lists, a five-stage breakdown, a multi-facility/enterprise band, a pricing summary, an audience directory, and a "why this exists" block — content that competes with `appeals.casewhy.com` and should be trimmed or relocated.

## Per-page findings

### `/immigration` — ✅ Conforms
- **Files:** `scripts/content/immigration.html`, `immigration/index.html`.
- **Word count:** ~302 (content) / ~376 (generated).
- **Structure:** Hero + 3 verified tasks + primary outbound app link (casewhy.com, app.casewhy.com/plus) + "Is this for me?" panel + 3-step get-started + cross-product links + organization route + official-source note. No how-to, no eligibility guidance, no pricing beyond linking to app.
- **Conflict risk:** Low. Hub routes to product host; does not duplicate USCIS status-check logic. Product host (`casewhy.com`) owns branded/feature/high-intent content.
- **Action:** None required. Keep as-is; do not expand.

### `/disability` — ✅ Conforms
- **Files:** `scripts/content/disability.html`, `disability/index.html`.
- **Word count:** ~242 (content) / ~316 (generated).
- **Structure:** Hero + 3 verified tasks + app link (disability.casewhy.com, pricing route) + "Is this for me?" panel (explicitly excludes filing/representation, eligibility determinations, retirement/spousal/survivor, Medicare disputes) + get-started + cross-product links + official-source note. No application how-to, no eligibility determination.
- **Conflict risk:** Low. Routes to product host; defers SSDI/SSI application prep to `disability.casewhy.com`.
- **Action:** None required. Keep as-is; do not expand.

### `/benefits` — ✅ Conforms
- **Files:** `scripts/content/benefits.html`, `benefits/index.html`.
- **Word count:** ~231 (content) / ~305 (generated).
- **Structure:** Hero + 3 verified tasks + app link (benefits.casewhy.com, pricing) + "Is this for me?" panel (excludes eligibility/amount/approval/filing promises, SSDI, Medicare disputes) + get-started + cross-product links + official-source note. No eligibility/amount guidance.
- **Conflict risk:** Low. Routes to product host; defers screening/planning to `benefits.casewhy.com`.
- **Action:** None required. Keep as-is; do not expand.

### `/appeals` — ⚠️ FLAGGED: long-form / competing content
- **Files:** `scripts/content/appeals.html`, `appeals/index.html`.
- **Word count:** ~790 (content) / ~1,388 (generated) — roughly 3–4× the other three product-overview pages.
- **What it contains beyond routing:**
  - Product feature marketing: "What a family sees" (explain/write/track) and "What a professional gets" (13 bullet capability list incl. citation chips, CMS forms, Appeal Tracker, ICS feed, CSV import, org seats, no client names stored, export anytime).
  - "The five stages" section rendered from `scripts/stages.json` (Medicare appeal level breakdown).
  - "Forty buildings, one board" multi-facility/enterprise band (regions, groups, roles, published pricing, 30-day trial).
  - "Pricing" section summarizing four audience tiers + link to `appeals.casewhy.com/pricing`.
  - "One building — Find your page" audience directory (`{{AUDIENCE_CARDS}}`) linking to `/appeals/families`, advocates, attorneys, care managers, facilities, ombudsman, enterprise, etc.
  - "Why this exists" founder/origin block.
- **Conflict with product host:** `appeals.casewhy.com` is the intended owner of branded/feature-specific/high-intent Medicare appeal content (deadline checker, appeal letters/forms, stages, pricing). The Hub `/appeals` page reproduces much of that surface (feature list, stages, pricing summary, audience map), creating duplicate/competing long-form SEO content on a second host. Risk is **high** for queries such as "Medicare appeal deadline", "Medicare appeal stages", "Medicare appeal pricing", and "CaseWhy Appeals".
- **Additional mismatch:** Page metadata/title is B2B-partner oriented ("Partner with CaseWhy Appeals — Medicare Appeals Engine"; description about free/professional seats for advocates, counselors, attorneys, facilities, ombudsman), while `docs/hub/copy/appeals.md` specifies a consumer orientation H1 ("Understand Medicare denials and prepare your next steps") and a short routing page. The live page is serving a different audience/role than the approved short copy spec.
- **Also note:** `/appeals` is an existing live route (not a new 404) and is in the sitemap, so it is indexable and can rank against the product host today. Hub analytics baseline shows the Hub overall at 3 clicks / 118 impressions / avg pos 18.1 (3 months) — no per-page breakdown available.
- **Recommended actions (require approval before any edit):**
  1. Decide the intended role of `/appeals`: (a) short consumer orientation/routing page per `copy/appeals.md`, or (b) B2B facility/advocate landing retained on Hub. These two roles are currently conflated.
  2. If (a): trim `/appeals` to the short routing template used by the other three pages; move feature list, five stages, enterprise band, pricing summary, and audience directory to `appeals.casewhy.com` or `/organizations/appeals`.
  3. If (b): move the B2B facility/advocate content to `/organizations/appeals` (which already exists as the B2B route) and keep `/appeals` as a short product overview that routes both consumers and professionals, to avoid two competing long-form pages on the Hub.
  4. Either way, remove or relocate the pricing summary from Hub (product pricing page is canonical) and the five-stages breakdown (product host owns).
  5. Reconcile metadata/title with the chosen role; current title targets B2B partners, not the consumer orientation spec.
  6. Update `docs/hub/keyword-ownership-registry.csv` conflict_risk for Appeals rows once a decision is made (currently marked `high`).
- **Do not rewrite copy now.** This audit flags only. Changes require founder/PM approval and an AC03/AC05 update.

## Cross-cutting observations
- `/immigration`, `/disability`, `/benefits` are generated from `scripts/content/*.html` and follow the short template (hero, 3 tasks, CTA, "Is this for me?", get-started, cross-product links, org route, official-source note). They do not embed long-form guides, pricing, or eligibility logic. ✅
- Only `/appeals` (`scripts/content/appeals.html`) deviates; it is also the only one of the four that is an existing live, sitemap-indexed route rather than a proposed (404) route. That raises the cannibalization stakes.
- All four pages include cross-product links and "For organizations" routing, consistent with Hub's portfolio-discovery role. ✅
- No page currently includes fabricated reviews or volume claims. ✅
- Volume/search-position data unavailable; conflict_risk ratings above are based on content/URL overlap only, not measured rankings.

## References
- `docs/hub/copy/{immigration,appeals,disability,benefits}.md`
- `scripts/content/{immigration,appeals,disability,benefits}.html`
- `scripts/pages.json` (route definitions)
- `docs/hub/route-inventory.csv`, `docs/hub/redirect-map.csv`
- `docs/hub/analytics-contract.md`, `docs/hub/acceptance-matrix.csv` (AC03, AC05, AC06, AC08, AC12)
- `docs/hub/seo-closeout/keyword-ownership-registry.csv`
