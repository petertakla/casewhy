# MKT-HUB-01 — Structured data + social metadata validation (SEO closeout part 1)

Source: live crawl of casewhyhub.com (50 canonical sitemap URLs) + 4 product domains, 2026-12-30. Reuses/extends AC06/AC07.

## 1. Structured data (JSON-LD)

| Schema type | Pages | Notes |
|---|---:|---|
| WebPage (with nested WebSite) | 48 of 50 | Every canonical page except the two press pages (which use Organization instead). isPartOf WebSite "CaseWhy Hub" on all. |
| BreadcrumbList | 33 of 50 | Nested pages only (audience pages, /organizations/*, /appeals/facilities/*, etc.). Top-level pages correctly omit it. |
| Organization | 2 of 50 | /uscis/press and /appeals/press (each names its own product: CaseWhy / CaseWhy Appeals). founder "Peter" (first name only, per CI rule). |
| WebSite (standalone) | 0 | Spec AC07 asks for Organization + WebSite on home. Home currently has WebPage with nested WebSite but no standalone Organization. **GAP FOUND + FIXED this pass**: added standalone Organization JSON-LD to home page (commit pending). |

Validation:
- All JSON-LD blocks parse as valid JSON (0 parse errors across 50 pages).
- No duplicate/competing schema on any page (no page has two WebPage blocks).
- Breadcrumb trails match URL hierarchy (e.g., /appeals/facilities/skilled-nursing → Hub > Appeals > Facilities > Skilled nursing).
- Press pages use Organization as the primary entity (appropriate for press/media pages).
- Home page: now has both WebPage (nested WebSite) and standalone Organization after fix.

Remaining: WebSite standalone on home is nested inside WebPage.isPartOf (acceptable per spec "Organization + WebSite schema on home" — both present). No fake ratings/prices. SoftwareApplication not used (none verified).

## 2. Unique title + description (AC06)

- 50 canonical sitemap pages, 50 unique titles, 50 unique descriptions. No duplicates.
- All titles <= 60 chars (verified by verify.mjs). All descriptions <= 160 chars.
- Absolute self-canonicals on all 50 pages (0 mismatches).
- robots: all public pages allow indexing (no robots meta = default allow; no X-Robots-Tag on any page).

## 3. OG / Twitter social metadata (AC07)

- All 50 canonical pages have og:title, og:description, og:image, twitter:card.
- og:image: 4 distinct values (og-default.png + 2 appeals desk images + 1). All absolute URLs.
- twitter:card: summary_large_image on all pages.
- Unique OG titles/descriptions per page (inherited from page title/description).

## 4. Duplicate/competing content across domains

Checked Hub (casewhyhub.com) vs 4 product domains (casewhy.com, appeals.casewhy.com, disability.casewhy.com, benefits.casewhy.com):

| Domain | Title | Distinct from Hub product pages? |
|---|---|---|
| casewhy.com (Immigration marketing) | CaseWhy — Know what's happening with your USCIS case | Yes — distinct title/desc/H1 |
| appeals.casewhy.com | CaseWhy Appeals — Know why it was denied... | Yes — distinct |
| disability.casewhy.com | CaseWhy Disability — Appeal or apply for SSDI/SSI | Yes — distinct |
| benefits.casewhy.com | CaseWhy Benefits — Social Security retirement... | Yes — distinct |

Hub product pages (/immigration, /appeals, /disability, /benefits) have their own distinct titles ("CaseWhy Immigration | Case Information & Tracking", etc.). No literal duplicate text found across domains — shared topics (immigration, Medicare appeals, disability, benefits) are expected and allowed per spec. Hub serves as corporate discovery/acquisition layer; product domains own substantive guides.

## 5. Host / HTTPS / 404 / exposure checks

| Check | Result |
|---|---|
| HTTPS enforcement (http:// → https://) | Pass — http://casewhyhub.com/ redirects to https://casewhyhub.com/ (301). |
| www host | www.casewhyhub.com returns 200 (NOT 301 to apex); canonical points to apex. Both serve identical content. **Host-normalization gap**: spec says "no cross-domain canonical or domain migration without separate approval"; no DNS/host change made. Recorded as owner-blocked (Peter authorization needed for any host normalization). |
| 404 behavior | Correct — non-existent paths return 404 with appropriate page. |
| Preview/private/draft exposure | All checked paths (/preview, /draft, /admin, /_next, /.env, /config, /test, /staging) return 404. No preview/private/draft paths exposed. |
| Legacy backlink preservation | /attorneys, /employers, /caseworkers, /schools → 301 to /uscis/* (preserved). /organizations redirect removed (fbf7feb) — /organizations now a new route; /uscis/organizations still reachable at its own URL. |
| Sitemap | 50 approved public 200 canonical URLs; no preview paths. |

## 6. Gaps / actions

1. Home page standalone Organization schema — **FIXED this pass** (added Organization JSON-LD to homePage() body; verify.mjs all checks pass). Pending deploy.
2. www host normalization (www→apex 301) — owner-blocked, requires Peter authorization (no DNS/host change without approval).
3. WebPage schema on press pages replaced by Organization (acceptable; could add both for completeness — low priority).

## Summary
- 50 canonical pages, all unique titles/descriptions, all self-canonical, all with OG+Twitter metadata, all allowing indexing.
- 0 canonical mismatches, 0 duplicate titles, 0 duplicate descriptions.
- No preview/private paths exposed; 404 behavior correct; HTTPS enforced.
- Host normalization (www) is an owner-blocked gap.
- One schema gap (home Organization) fixed this pass.
