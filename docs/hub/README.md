# MKT-HUB-01 — Hub docs (G-H0 baseline)

Owner: OpenCode coordinator (this worktree) + Claude Code integration owner.
Branch: `mkt-hub-01` (integration) with agent branches off it.

## File ownership (disjoint — do not edit another agent's file)

| File / area | Owner | Branch |
|---|---|---|
| `docs/hub/route-inventory.csv` | OC1 product truth/routes | `mkt-hub-01-oc1-truth-routes` |
| `docs/hub/claims-register.csv` (product truth register) | OC1 | `mkt-hub-01-oc1-truth-routes` |
| `docs/hub/inventory/*` (live crawl raw evidence) | OC1 | `mkt-hub-01-oc1-truth-routes` |
| `docs/hub/copy-and-metadata.csv` + `copy/*` drafts | OC2 B2C copy/product pages | `mkt-hub-01-oc2-b2c` |
| `docs/hub/copy/*` B2B/partners/trust copy | OC3 B2B/partners/trust | `mkt-hub-01-oc3-b2b-trust` |
| `docs/hub/redirect-map.csv` + `seo/*` | OC4 technical SEO/redirect/a11y QA | coordinator lane (this branch) until OC4 agent allocated |
| `docs/hub/analytics-contract.md` + `acceptance-matrix.csv` + `qa/*` | OC5 analytics/test fixtures | coordinator lane (this branch) |
| `docs/hub/status/*` (daily status) | coordinator | this branch |
| `docs/hub/README.md`, release-runbook.md | Claude Code (integration) | not edited by OC |

## Rules
- No edits to shared layout, route manifest, nav/footer config, vercel.json, sitemap.xml, robots.txt, package.json or lockfile by any OC agent. Submit as PR/commit to integration owner.
- No live site modification, no production deploy/redirect/DNS change without Peter's written authorization.
- No invented links/offers/testimonials/prices/traffic claims. Record state: verified-live / proposed / unavailable / unknown.
- Read-only inspection of product repos (`/home/peter/casewhy*`, `/home/peter/appeals*`, `/home/peter/casewhy-benefits*`) — no writes, builds, or commits there.
