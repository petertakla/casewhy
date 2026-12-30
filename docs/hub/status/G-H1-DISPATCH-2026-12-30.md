# MKT-HUB-01 — G-H1 dispatch (Dec 30, 2026)

G-H0 fully closed (all 9 blockers resolved). G-H1 prep (15 new pages + new nav) already shipped on mkt-hub-01 (f9aca2b..9fcd055) per docs/hub/status/G-H1-PREP-2026-12-30.md. Remaining G-H1 work now executed by OpenCode coordinator (subagent reliability issues from G-H0 noted; direct execution chosen for these scoped tasks, with OC claim verification and legal/content review prep still to dispatch).

## Completed this pass (committed on mkt-hub-01)

1. Home refresh ('/') — replaced homePage()'s hardcoded "Partner with CaseWhy" 2-line content with the new 4-product hero/cards/audience-blocks/trust-strip per docs/hub/copy/home.md. New header/footer nav untouched. Added /uscis reachability link (verify "root links to /uscis" + "every page reachable" preserved). Title/description trimmed to <=60 / <=160 chars. verify.mjs: all checks pass.

2. GA4 event contract wired — Measurement ID G-H75Q740NR1. Added GA4_SCRIPT constant injected into every page via pageHtml(): gtag config (anonymize_ip), one trackEvent() wrapper with allowlisted fields only (no case data/identifiers), hub_page_view on load, delegated click handler for [data-cta-id] elements (hub_product_click / hub_audience_select / hub_facility_click). data-cta-id attributes added to home product cards, audience blocks, and the appeals enterprise band CTA. CCPA posture: no blocking consent wall; links stay functional when tracking disabled. Consent vendor deferred: GA4 (Measurement ID G-H75Q740NR1) is the chosen measurement endpoint (ID provided by Peter); no separate consent-vendor SDK (CMP) is loaded yet — that stays deferred until Peter picks one. trackEvent() fires real gtag("event", ...) calls with allowlisted fields only.

3. /appeals editorial merge — scripts/content/appeals.html preserved in full (five-stage display, multi-facility pricing band, CMS forms, pricing, audience cards, "Why this exists"). Folded in new elements from docs/hub/copy/appeals.md: "Is this for me?" panel (May be a fit / Not for), cross-product links (Benefits, Disability), official-source/scope note. No wholesale replacement.

4. Acceptance matrix G-H1 rows updated: AC01 pass, AC02 pass, AC06 pass, AC07 pass, AC09 in-progress, AC10 pending (G-H2/G-H3).

## NOT in scope (per Peter's instruction)
- /privacy and /terms stay deliberately thin (no legal drafting by implication).
- Press kit (downloadable brand assets) stays placeholder pending Peter providing real assets.
- Media contact remains placeholder (Peter provided founder bio + business contact; media contact still pending).

## Open item for Peter / Claude Code
- Founder-name conflict: the standing rule in .github/workflows/ci.yml (founder-name-check) requires "Peter" only, but Peter's provided bio says "Peter Takla" and the approved copy brief used "Peter Takla". The prep pass defaulted to "Peter" only (first name) and flagged the conflict. Peter's bio is recorded verbatim in docs/hub/copy/about.md; the built about.html currently says "Peter" only. Needs Peter's explicit call: scoped exception for /about, or corrected copy brief. Not resolved by this pass.

## Still to dispatch (G-H1 remaining)
- OC claim verification: verify all publishable claims against shipped pages (OC1 lane).
- Legal/content review prep: /privacy + /terms final review (Peter/legal).
- AC09/AC10: keyboard/focus/contrast/mobile + Lighthouse runs (G-H2).
- AC11: synthetic campaign attribution test (blocked by app.casewhy.com UTM 500 — re-test).
- AC13: build/lint/typecheck/test logs on frozen SHA.

## Next
Ready for review. Do NOT merge to casewhyhub production branch without Peter's authorization (spec holds live deploy until Jan 12 G-H3 founder release authorization). Integration branch push to origin for backup/visibility is fine per Peter's standing instruction.
