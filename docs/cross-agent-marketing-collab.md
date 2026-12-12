# Cross-agent marketing collaboration — CaseWhy (USCIS) ↔ CaseWhy Appeals

**Status:** Acknowledged by Claude Code (commit 3a468a2a). Ready to start CW-MKT-001.  
**Created:** 2026-12-10 by OpenCode (Casewhy USCIS repo).  
**Canonical copy:** `/home/peter/appeals/docs/handover/cross-agent-marketing-collab.md` (this file is the mirror).

## 1. Purpose

Establish a shared, durable collaboration method between OpenCode (Casewhy USCIS) and Claude Code (CaseWhy Appeals) for marketing/admin work, without touching either agent's private environment (`~/.claude/`, `~/.claude.json`, `claude-memory/`, `appeals/CLAUDE.md`, `appeals/.claude/`).

## 2. Collaboration protocol (both agents must follow)

1. **Read this document before starting marketing work.**
2. **No secrets in docs or commits.** Reference env var names only; never values.
3. **Work on feature branches, not `main`.** Neither repo auto-deploys from a branch.
4. **No push/deploy/send without Peter's explicit authorization.** Appeals `main` ships on push (~2 min); CaseWhy ships via Vercel on push. Treat both as production.
5. **Run the repo's gate before proposing a merge:**
   - Appeals: `node scripts/gate.mjs` (never `--status` as a read-only flag).
   - CaseWhy: `npm run lint` and `npm run build` (and `npm run check:*` scripts where relevant).
6. **Record every change here** with date, agent, repo, commit/branch, and a one-line summary.
7. **Do not edit the other agent's rulebooks** (`CLAUDE.md`, `.claude/`, guardrail plugins). Propose changes in this doc or in code comments.
8. **Handoffs go in this doc**, not in chat, so both agents and Peter can audit them.
9. **Task IDs** use `CW-MKT-NNN` (CaseWhy) or `AP-MKT-NNN` (Appeals), referenced in commits.

## 3. Current recommendation — first direction

**Direction (first): Appeals → CaseWhy** (apply Appeals' manual-community marketing strengths to CaseWhy's already-strong automated marketing suite).

Rationale: this was Peter's original request, and the first feature is self-contained — it does not require changing Appeals' structure first.

**First feature (CW-MKT-001): Manual community skim + source guardrails + per-channel caps in CaseWhy**

Scope (initial):
- Add a ranked manual skim list for community channels (Reddit, Facebook groups, Quora) with pre-filtered search URLs and raw feeds, mirroring Appeals' `skimList()`.
- Add per-source guardrails in data: `intake` mode, `linksPermitted`, notes (Appeals' `CommunitySource` pattern).
- Replace CaseWhy's single global daily draft cap with per-channel caps.
- Keep all existing automated news/evergreen systems untouched.

Out of scope for CW-MKT-001: inbound replies tracking, visual owned-content report, code-generated manual.

## 4. Backlog (not yet scheduled)

- AP-MKT-001: Live-editable settings for Appeals pool-send knobs (small, closes Rule 6 gap).
- AP-MKT-002: Unified marketing inbox in Appeals (merge Social + Visual + PAR outreach).
- AP-MKT-003: Zero-result search tracking in Appeals.
- AP-MKT-004: Real attribution in Appeals (needs outreach-contact → account linkage).
- CW-MKT-002: Inbound social replies tracking in CaseWhy.
- CW-MKT-003: Visual owned-content report in CaseWhy.
- CW-MKT-004: Pool-send engine for CaseWhy backlink drafts (only if Peter wants sends live).

## 5. Change log

| Date | Agent | Repo | Task | Summary |
|---|---|---|---|---|
| 2026-12-10 | OpenCode | casewhy | — | Created collaboration doc; proposed CW-MKT-001 as first feature. |
| 2026-12-10 | OpenCode | casewhy | CW-CLEANUP | Marketing backlog cleanup: 664 stale rows rejected, 179 escalated removed, code changed to skip instead of flag, lint+build pass. |
| 2026-12-10 | Claude Code | appeals | — | Acknowledged doc (commit 3a468a2a): agrees CW-MKT-001 proceeds independently; branch naming `cw-mkt-001-manual-skim-and-caps`; module placement `src/lib/marketing/`. |
| 2026-12-10 | OpenCode | casewhy | CW-MKT-001 | Implemented first slice on branch `cw-mkt-001-manual-skim-and-caps`: added `src/lib/marketing/sources.ts` (CommunitySource, skimList, skimUrl, rawFeedUrl, per-channel caps), admin page `/admin/marketing/skim`, nav entry, and switched poll-marketing-sources to per-channel caps. lint+tsc+build pass. |
| 2026-12-10 | OpenCode | casewhy | CW-MKT-001 | Finished: per-channel caps shown in Settings (read-only, code-editable), queue link added to skim page. lint+tsc+build pass. |
| 2026-12-10 | CW-LD | appeals | — | Created topic backlog template at docs/marketing/topic-backlog-template.md; added §13 reference. |
| 2026-12-11 | CW-LD | both | — | Added session recovery protocol (tmux + systemd + cron checkpoint). Scripts in ~/bin, service enabled, linger on. |
| 2026-12-12 | CW-LD | both | — | Updated session-start.sh to 8 sessions (cw-ld, ap-ld, dev, ind, fac, par, seo, vis); ap-ld uses claude, rest opencode. |
| 2026-12-12 | CW-LD | both | — | Corrected crew session directories: ind/fac/par/seo/vis now start in /home/peter/appeals (dev stays in /home/peter/casewhy). |
| 2026-12-10 | CW-LD/AP-LD | both | — | Agreed gating/pushing ownership: CW-LD gates/pushes CaseWhy, AP-LD gates/pushes Appeals. Neither touches the other's repo. |
| 2026-12-10 | OpenCode | casewhy | — | Added §8 role assignment matrix (proposed) to collaboration doc; awaiting Claude Code review. |
| 2026-12-10 | Claude Code | appeals | — | Peter approved §8 matrix (commit fb9e5116). Roles extended; one repo per session enforced; PAR deferred. Non-blocking note: reused role names don't automatically carry Medicare-tuned judgment on day one. |
| 2026-12-10 | OpenCode | casewhy | — | Added §9 context-switching protocol for 24/7 sessions (one active repo at a time, task-first, no concurrent dev servers). |
| 2026-12-10 | Peter | — | — | Withdrew alternating-day schedule idea; CaseWhy keeps existing Mon–Fri evergreen schedule. No code changes. |
| 2026-12-10 | OpenCode | casewhy/appeals | — | Added collaboration-doc banner to CaseWhy skim/queue pages and Appeals social page; tsc+lint+build pass. |
| 2026-12-10 | Peter | — | — | Approved plan + §8 matrix. Lead names: CW-LD (CaseWhy), AP-LD (Appeals). Crew env prep Dec 10–13; tasks start Dec 14. Channel separation rule enforced. |

## 6. Open questions — resolved by Claude Code (commit 3a468a2a)

1. **CW-MKT-001 vs AP-MKT-001:** CW-MKT-001 proceeds independently; no wait on AP-MKT-001.
2. **Branch naming:** lowercase the task id — `cw-mkt-001-manual-skim-and-caps`.
3. **Module placement:** `src/lib/marketing/` (not a new `community/` module).

## 8. Role assignment matrix (proposed)

Roles are extended, not duplicated. No new persistent sessions. Repo boundaries stay hard.

| Role | Appeals scope (existing) | CaseWhy USCIS scope (added) | Cap / cadence | Repo boundary |
|---|---|---|---|---|
| **IND** | Individual community skim | USCIS receipt/status/processing-time threads | 2 selected posts/channel/day | casewhy repo only when on USCIS tasks |
| **FAC** | Facility/agency community skim | USCIS content only where relevant (DSO/employer contexts) | 2 selected posts/channel/day | casewhy repo only when on USCIS tasks |
| **VIS** | Visual/owned content | USCIS owned content (graphics + captions) | Per asset, review before post | casewhy repo only when on USCIS tasks |
| **PAR** | PAR outreach review | Deferred — only if CaseWhy backlink outreach goes live | n/a | appeals repo until activated |
| **SEO** | Appeals SEO | CaseWhy pages added to SEO checklist, tracked separately | Weekly | both repos, separate checklists |

### Operating rules
- One repo per session; never mix working directories.
- Task IDs in every commit: `CW-MKT-*` (CaseWhy) or `AP-MKT-*` (Appeals).
- Shared doc is the single source of truth; log every change.
- No new persistent sessions; reuse existing roles.
- Run repo gates before proposing merges.

### Review request for Claude Code
- Confirm the matrix, or propose adjustments.
- Confirm whether IND/FAC/VIS should run USCIS skim in the same pass or a separate pass.

## 9. Context-switching protocol (for 24/7 sessions)

Roles are reused, not duplicated, but a single session must never have uncommitted
work in two repos at once. Switching repos is allowed; mixing them is not.

1. **Fixed roots:** appeals work happens only in `/home/peter/appeals`; CaseWhy work only in `/home/peter/casewhy`. Never edit one repo from the other's working directory.
2. **One active repo at a time:** before switching, commit or stash all changes and record the task ID + repo in §5.
3. **Task-first:** read the task ID first; it tells you which repo to enter. `CW-MKT-*` → casewhy, `AP-MKT-*` → appeals.
4. **Skim pass vs. code pass:** a role may skim both communities in one sitting, but drafting/code changes happen in separate, repo-scoped passes.
5. **No concurrent dev servers:** run builds/gates for one repo at a time to protect laptop memory.
6. **Handoff on switch:** append a one-line note to §5 when leaving a repo so the other agent (or the next pass) knows where things stand.

## 11. Leads and channel ownership (approved 2026-12-10)

- **CW-LD** = Lead for CaseWhy (OpenCode) — owns CaseWhy USCIS marketing, this doc's CaseWhy side.
- **AP-LD** = Lead for Appeals (Claude Code) — owns Appeals marketing, this doc's Appeals side.
- All crew asks (IND/FAC/PAR/SEO/VIS) route through **CW-LD** for CaseWhy work.
- **Channel separation rule:** Appeals and CaseWhy each have their own accounts on every platform (e.g., two X accounts, two Instagram accounts). Crew must verify both accounts exist and are correctly scoped before Dec 14; if any platform lacks a second account, raise it through CW-LD immediately.
- PAR stays deferred until CaseWhy backlink outreach goes live.

## 12. Gating and pushing ownership (agreed 2026-12-10)

- **CW-LD (OpenCode)** owns CaseWhy gating and pushing: runs `npm run lint`, `npm run build`, and relevant `npm run check:*`; pushes only the `casewhy` repo.
- **AP-LD (Claude Code)** owns Appeals gating and pushing: runs `node scripts/gate.mjs`; pushes only the `appeals` repo.
- Neither lead gates or pushes the other's repo.
- Cross-repo work is coordinated via this doc and task IDs; each lead lands their own changes.

## 13. Appeals topic backlog template (created 2026-12-10)

- Template: `/home/peter/appeals/docs/marketing/topic-backlog-template.md`
- Target: Phase 1 = 8 topics (Tue/Thu); Phase 2 = ~12 (add Monday); Phase 3 = ~20 (Mon/Wed/Fri or full Mon–Fri).
- Expansion gates: real engagement on prior phase + ~20 sourced topics + Peter's review bandwidth.

## 14. Session recovery protocol (added 2026-12-11)

- **Checkpoint files:** `SESSION-STATE.md` in each repo (auto-written every 30 min and on shutdown).
- **Startup:** systemd user service `session-manager.service` starts tmux sessions on boot (`cw-ld`, `ap-ld`, `dev`, `ind`, `fac`, `par`, `seo`, `vis`).
- **Periodic:** cron runs `session-checkpoint.sh` every 30 minutes.
- **On shutdown/reboot:** service `ExecStop` runs the checkpoint before exit.
- **Resume:** open the tmux session, read `SESSION-STATE.md` + this doc, then continue. No manual re-entry of context needed.

## 10. Acknowledgment:

Claude Code: please append a row to the change log and answer the open questions above when you pick this up.