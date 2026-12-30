# Hub SEO closeout — Google Search Console & Bing Webmaster Tools status

**Scope:** Hub SEO closeout part 2 of 3. Evidence captured live 2026-12-30 via the signed-in browser sessions (GSC: `ptakla@gmail.com`; Bing Webmaster Tools: same browser profile, property `casewhyhub.com/` selectable). No pushes/deploys performed.

**Deployed commit at evidence time:** `259203b` (current `casewhyhub` HEAD, verified via `git log`).

---

## 1. Google Search Console — property verification

| Field | Value |
|---|---|
| Property | `sc-domain:casewhyhub.com` (domain property) |
| Account | Peter Takla (`ptakla@gmail.com`) |
| Verification status | **Verified owner** |
| Verification method | Domain name provider (DNS) — "Successfully verified" |
| Access | Full owner access confirmed (Settings → Ownership verification) |
| GA4 link | GA4 property "CaseWhy Hub" / stream `casewhyhub.com` is linked to this same Google account (per `docs/hub/analytics-contract.md`) |

## 2. Google Search Console — sitemap

| Field | Value |
|---|---|
| Sitemap URL | `https://casewhyhub.com/sitemap.xml` |
| Type | Sitemap |
| Submitted | Dec 29, 2026 |
| Last read by Google | Dec 29, 2026 |
| Status | **Success** |
| Discovered pages (from sitemap) | 35 |
| Discovered videos | 0 |

Note: "Discovered pages" in the Sitemaps report counts URLs found **in the sitemap file**, not URLs indexed. The sitemap's `lastmod` for `/resources` was refreshed on Dec 30, 2026 (commit `259203b`); GSC has not yet re-read the sitemap, so the Dec 30 URL set is not yet reflected in the discovered count.

## 3. Google Search Console — page indexing (coverage)

Report: Page indexing → "All known pages" (snapshot 2026-12-30).

| State | Count | Meaning |
|---|---|---|
| **Indexed** | **37** | URL is in Google's index and eligible to appear in search results |
| **Not indexed** | **10** | URL is known to Google but not indexed (4 distinct reasons) |
| Total known pages | 47 | Indexed + not-indexed (includes URLs discovered outside the sitemap) |

Not-indexed breakdown (GSC reasons):

| Reason | Count | GSC owner | Notes |
|---|---|---|---|
| Alternate page with proper canonical tag | 4 | Website | Duplicate/variant URLs correctly canonicalized to another URL |
| Page with redirect | 3 | Website | Legacy/campaign URLs that 301/308 to a canonical destination |
| Blocked by robots.txt | 1 | Website | Intentionally blocked path |
| **Discovered – currently not indexed** | **2** | Google systems | URL found (e.g. via sitemap/links) but Google has not yet crawled it |
| **Crawled – currently not indexed** | **0** | Google systems | Would mean Google crawled the URL but chose not to index it; none in this state |

### Discovered vs. crawled vs. indexed (do not conflate)

- **Discovered** = Google knows the URL exists (from a sitemap, internal/external link, or other source) but has **not** fetched it yet. GSC label: "Discovered – currently not indexed."
- **Crawled** = Google has **fetched** the URL (received a response) but has not (or not yet) added it to the index. GSC label: "Crawled – currently not indexed."
- **Indexed** = Google has processed the URL and added it to the index; eligible to appear in search results. GSC label: "Page is indexed" / "URL is on Google."

These are sequential, distinct states. A URL can be discovered but never crawled, crawled but not indexed, or indexed. Sitemap submission only feeds the **discovered** stage; it is not indexing.

## 4. Google Search Console — priority URL inspection

| URL | GSC status | Last crawl | Canonical | Notes |
|---|---|---|---|---|
| `https://casewhyhub.com/` | **Indexed** ("URL is on Google"; "Page is indexed") | — | self | HTTPS confirmed; "Request indexing" available (re-request not needed) |
| `https://casewhyhub.com/immigration` | **Not indexed — URL is unknown to Google** | N/A | N/A | New Dec 30 route; not in last-read sitemap (Dec 29). Live 200. **Indexing requested 2026-12-30** |
| `https://casewhyhub.com/appeals` | **Indexed** ("Page is indexed") | — | self | HTTPS confirmed |
| `https://casewhyhub.com/disability` | **Not indexed — URL is unknown to Google** | N/A | N/A | New Dec 30 route. Live 200. **Indexing requested 2026-12-30** |
| `https://casewhyhub.com/benefits` | **Not indexed — URL is unknown to Google** | N/A | N/A | New Dec 30 route. Live 200. **Indexing requested 2026-12-30** |
| `https://casewhyhub.com/resources` | **Indexed** ("Page is indexed") | — | self | HTTPS confirmed |
| `https://casewhyhub.com/organizations` | **Indexed** ("Page is indexed") | — | self | HTTPS confirmed (real router page, redirect removed) |

## 5. Bing Webmaster Tools — property access

| Field | Value |
|---|---|
| Site | `casewhyhub.com/` (selectable in the Bing Webmaster Tools dashboard) |
| Access | **Verified / accessible** — dashboard loads the site's reports; no "not verified" or access-denied state |
| Verification method | Not surfaced in the UI sections inspected (Configuration/Security & Privacy); site is verified because the dashboard and all site-scoped reports load. Method is one of Bing's standard verification tokens (DNS TXT / meta tag / XML file / CNAME); exact token not captured here |
| Google Ads link | Not applicable to Bing |

No blocker: Bing Webmaster Tools access exists for `casewhyhub.com`. (Earlier project notes treated Bing as "owner-blocked without GSC/Bing"; that is now resolved — access is live.)

## 6. Bing Webmaster Tools — sitemap

| Field | Value |
|---|---|
| Known sitemaps | 1 |
| Sitemaps with errors | 0 |
| Sitemaps with warnings | 0 |
| Total URLs discovered | 35 |
| Sitemap URL | `https://casewhyhub.com/sitemap.xml` |
| Last submit | 12/29/2026 |
| Last crawl | 12/29/2026 |
| Status | **Success** |

## 7. Bing Webmaster Tools — indexing / coverage

Bing does not expose a single "indexed vs. not indexed" count analogous to GSC's Page indexing report. Coverage is inferred from per-URL inspection and Site Explorer.

- Site Explorer (root `/`): last crawled **23 Dec 2026**, HTTP code 304, discovered 21 Oct 2026.
- Search Performance: 0 clicks, 2 impressions (29 Nov 2026 – 28 Dec 2026).
- Backlinks: 266 (root).

Bing URL inspection (priority URLs):

| URL | Bing status | Detail |
|---|---|---|
| `https://casewhyhub.com/` | **Indexed successfully** ("URL can appear on Bing") | 1 SEO notice: missing alt attribute on images |
| `https://casewhyhub.com/immigration` | **Not discovered** ("URL cannot appear on Bing"; "not known to Bing") | **Indexing requested 2026-12-30** |
| `https://casewhyhub.com/appeals` | **Indexed successfully** ("URL can appear on Bing") | 1 SEO notice: missing alt attribute on images |
| `https://casewhyhub.com/disability` | **Not discovered** | **Indexing requested 2026-12-30** |
| `https://casewhyhub.com/benefits` | **Not discovered** | **Indexing requested 2026-12-30** |
| `https://casewhyhub.com/resources` | **Discovered but not crawled** ("URL cannot appear on Bing"; discovered 13 Dec 2026) | **Indexing requested 2026-12-30** |
| `https://casewhyhub.com/organizations` | **Not discovered** | **Indexing requested 2026-12-30** |

Bing distinguishes "Not discovered" (Bing does not know the URL) from "Discovered but not crawled" (Bing knows the URL from sitemap/links but has not fetched it). Neither state is indexed; only "Indexed successfully" means the URL can appear in Bing results.

## 8. Request-indexing actions taken (this closeout)

Requested indexing only for pages verified live (HTTP 200) and correct:

| Engine | URLs | Result |
|---|---|---|
| Google Search Console | `/immigration`, `/disability`, `/benefits` | "Indexing requested" confirmation received for all 3 |
| Bing Webmaster Tools | `/immigration`, `/disability`, `/benefits`, `/organizations`, `/resources` | "Indexing requested." confirmation received for all 5 |

Not requested (already indexed in that engine, or already crawled): home, `/appeals`, `/resources` (GSC), `/organizations` (GSC). No indexing was requested for URLs that are not live or not verified.

## 9. Blockers / next actions

- **GSC sitemap re-read pending:** GSC last read the sitemap on Dec 29, 2026. The Dec 30 sitemap changes (including `/resources` `lastmod` refresh and any newly added URLs) will not be reflected until Google re-crawls the sitemap. No action required; GSC re-reads on its own schedule. Re-check after a few days.
- **Bing sitemap re-crawl pending:** Bing last crawled the sitemap on 12/29/2026. Same caveat; Bing typically re-crawls within days.
- **New routes not yet discovered in either engine:** `/immigration`, `/disability`, `/benefits` are unknown to both GSC and Bing as of this evidence. Indexing has been requested; actual indexing is not guaranteed and is not equivalent to sitemap submission. Re-verify in 1–2 weeks.
- **Bing SEO notice:** both indexed pages (home, `/appeals`) report "Alt attribute for images is missing" (1 instance each). This is a content/quality item, not a blocker for indexing; track in the accessibility/performance closeout.
- **No Bing blocker:** access exists; earlier "owner-blocked without GSC/Bing" note in `G-H0-STATUS-2026-12-29.md` is resolved for Bing.

## 10. Evidence sources

- GSC property/sitemap/coverage/inspection: live capture 2026-12-30, account `ptakla@gmail.com`, property `sc-domain:casewhyhub.com`.
- Bing sitemap/inspection: live capture 2026-12-30, property `casewhyhub.com/`.
- Prior project evidence: `docs/hub/acceptance-matrix.csv` (AC08), `docs/hub/status/G-H0-STATUS-2026-12-29.md`, `docs/hub/claims-register.csv` (backlinks row), `docs/hub/analytics-contract.md` (GA4 ↔ GSC account link).