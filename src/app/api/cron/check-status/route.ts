// Status-change polling job. Triggered by an external scheduler (cron-job.org,
// not Vercel's own cron — see CLOUD_CLAUDE.md for why), never by a browser.
// Auth: `Authorization: Bearer <CRON_SECRET>` — note the literal "Bearer "
// prefix is required; a bare token gets treated as "no header at all" by
// most HTTP clients if misconfigured, a mistake that's bitten this pattern
// before (see the NVDA project's cron-job.org notes).
//
// Round 56 — real numbers checked before changing anything (Sep 10):
// `tracked_cases` has 2 active rows in production today; a single
// getCaseStatus() call runs ~100-600ms (the high end is a fresh OAuth
// token fetch, cached per-invocation after that); this route had no
// `maxDuration` set anywhere, and the sequential loop had no time-budget
// check at all — a hard kill mid-run would just drop the response with no
// partial-completion signal. Not a real risk at today's 2 rows, but a real
// gap as tracked_cases grows. Fix: explicit maxDuration, a time-budget
// check that stops cleanly (not killed) and reports how much is left, and
// ordering by staleness (oldest-checked-first, nulls first for never-
// checked rows) so a stopped-early run can never permanently starve the
// same rows — every full daily run re-scans the whole active set (no
// resume-offset state), so whatever didn't fit this run naturally lands
// at the front of the next one.

import { asc, eq, sql } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { trackedCases } from "@/lib/db/schema";
import { decryptField } from "@/lib/db/crypto";
import { UscisApiError } from "@/lib/uscis/client";
import { checkTrackedCaseNow } from "@/lib/uscis/check-status";
import { isAuthorizedCronRequest } from "@/lib/auth/cron-auth";

export const maxDuration = 60;
// Leaves real margin under maxDuration for the in-flight row and the
// response itself to finish before Vercel would hard-kill the function.
const TIME_BUDGET_MS = 45_000;

export async function POST(request: Request) {
  // Round 112 Part B — switched from a raw CRON_SECRET-only check to the
  // shared isAuthorizedCronRequest() helper (same as every other cron
  // route) so the GitHub Actions cron migration can authenticate with
  // ADMIN_DIAG_SECRET without needing the real CRON_SECRET value, which
  // this session has never been able to read back out of Vercel. Purely
  // additive: CRON_SECRET still works exactly as before.
  if (!isAuthorizedCronRequest(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Opt-in only -- cron-job.org hits this same route+secret daily for the
  // real automated run, and a per-case receipt-number/status breakdown on
  // every one of those (not just the one-off manual demo call) is a wider
  // standing exposure than this endpoint needs by default.
  const verbose = new URL(request.url).searchParams.get("verbose") === "1";

  const startedAt = Date.now();
  const db = getDb();
  // Round 46 — "pending_review" cases (Plus accounts past the 10-case
  // auto-approved band, awaiting a one-click admin approval) never touch
  // the shared USCIS quota until approved.
  const rows = await db
    .select()
    .from(trackedCases)
    .where(eq(trackedCases.status, "active"))
    .orderBy(sql`${trackedCases.lastCheckedAt} ASC NULLS FIRST`, asc(trackedCases.createdAt));

  let checked = 0;
  let notified = 0;
  // Round 134 follow-up -- a reviewer asking "prove that 404 is for
  // EAC1111111111" couldn't be answered from this response alone before:
  // `id` is only the internal DB row, never shown anywhere else on
  // screen during the demo. `receiptNumber` closes that gap directly in
  // the JSON the reviewer is already looking at.
  const errors: Array<{ id: string; receiptNumber: string; message: string }> = [];
  // Only populated when `verbose=1` -- the same per-case detail the
  // dashboard already shows (Step 5), surfaced here too so Step 6's
  // response is self-contained during the live demo.
  const checkedDetails: Array<{ id: string; receiptNumber: string; formType: string; statusText: string }> = [];
  let stoppedEarly = false;
  let isFirstRow = true;

  function recordSuccess(row: (typeof rows)[number], status: { receiptNumber: string; formType: string; statusText: string }) {
    checked++;
    if (verbose) {
      checkedDetails.push({
        id: row.id,
        receiptNumber: status.receiptNumber,
        formType: status.formType,
        statusText: status.statusText,
      });
    }
  }

  for (const row of rows) {
    if (Date.now() - startedAt >= TIME_BUDGET_MS) {
      stoppedEarly = true;
      break;
    }
    // Our own TPS cap (rate-limit.ts) counts calls in a rolling 1s bucket
    // and lets up to 4 through -- but USCIS's real Apigee spike-arrest
    // enforcement smooths a "5ps" policy to ~1 call every 200ms, not a
    // flat per-second count. Confirmed live: two calls 156ms apart both
    // under our 4/s cap still drew a 429 "Spike arrest violation." A flat
    // floor here matches Apigee's own smoothing instead of just our cap.
    if (!isFirstRow) {
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
    isFirstRow = false;
    try {
      const { status, notified: wasNotified } = await checkTrackedCaseNow(row);
      recordSuccess(row, status);
      if (wasNotified) notified++;
    } catch (err) {
      // A 429 is the transient spike-arrest case above, not a real
      // failure -- one retry after clearing Apigee's smoothing window is
      // enough to recover without surfacing an error for the rest of this
      // run (let alone during the live USCIS demo call).
      if (err instanceof UscisApiError && err.status === 429) {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        try {
          const { status, notified: wasNotified } = await checkTrackedCaseNow(row);
          recordSuccess(row, status);
          if (wasNotified) notified++;
          continue;
        } catch (retryErr) {
          const message =
            retryErr instanceof UscisApiError
              ? `USCIS ${retryErr.status}: ${retryErr.detail}`
              : retryErr instanceof Error
                ? retryErr.message
                : String(retryErr);
          errors.push({ id: row.id, receiptNumber: decryptField(row.receiptNumber), message });
          continue;
        }
      }
      const message =
        err instanceof UscisApiError
          ? `USCIS ${err.status}: ${err.detail}`
          : err instanceof Error
            ? err.message
            : String(err);
      errors.push({ id: row.id, receiptNumber: decryptField(row.receiptNumber), message });
    }
  }

  return Response.json({
    checked,
    notified,
    errors,
    stoppedEarly,
    remaining: rows.length - checked - errors.length,
    ...(verbose ? { checkedDetails } : {}),
  });
}
