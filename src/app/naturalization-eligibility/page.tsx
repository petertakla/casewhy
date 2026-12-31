import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/site/metadata";

export const metadata: Metadata = pageMetadata("/naturalization-eligibility", {
  title: "Naturalization eligibility date (estimate) | CaseWhy",
  description:
    "Estimate the earliest potential naturalization filing date. Informational only — not a determination. Calculation logic pending source verification.",
});

export default function NaturalizationEligibilityPage() {
  return (
    <main className="mx-auto min-h-screen max-w-3xl px-6 py-10">
      <h1 className="text-2xl font-bold tracking-tight">Naturalization eligibility date (estimate)</h1>
      <p className="mb-2 mt-2 text-muted">
        Estimate the earliest potential filing date for Form N-400. Eligibility
        depends on lawful permanent resident (LPR) status, continuous residence,
        physical presence, and other statutory requirements.
      </p>
      <p className="mb-8 rounded-lg border border-border-strong bg-surface-2 p-3 text-sm text-foreground/90">
        Informational only. Not legal advice and not a determination of
        eligibility. Calculation logic is pending verification against official
        sources; no dates are computed on this page yet.
      </p>

      <section className="rounded-xl border border-border bg-surface p-5">
        <h2 className="text-lg font-semibold">Inputs (coming soon)</h2>
        <p className="mt-2 text-sm text-muted">
          LPR date, marital status, absences from the U.S., and other factors
          will be entered here once the underlying rules are verified.
        </p>
        <button
          type="button"
          disabled
          className="mt-4 rounded-lg bg-surface-2 px-3 py-1.5 text-sm font-semibold text-muted"
        >
          Calculate (pending source verification)
        </button>
      </section>

      <h2 className="mt-8 text-lg font-semibold">Official sources</h2>
      <ul className="mt-2 list-disc space-y-1 pl-6 text-sm">
        <li>
          <a href="https://www.uscis.gov/n-400" target="_blank" rel="noopener noreferrer" className="text-brand-600 hover:underline dark:text-brand-400">
            Form N-400 (USCIS)
          </a>
        </li>
        <li>
          <a href="https://www.uscis.gov/policy-manual/volume-12-part-d" target="_blank" rel="noopener noreferrer" className="text-brand-600 hover:underline dark:text-brand-400">
            USCIS Policy Manual, Vol. 12, Part D (Naturalization)
          </a>
        </li>
        <li>
          <a href="https://uscode.house.gov/view.xhtml?path=/prelim@title8/chapter12/subchapter3/part2&edition=prelim" target="_blank" rel="noopener noreferrer" className="text-brand-600 hover:underline dark:text-brand-400">
            INA § 316 / § 319 (8 U.S.C. 1427 / 1430)
          </a>
        </li>
      </ul>
      <p className="mt-6 text-xs text-muted">
        Source register in progress (MKT-SEO-03). As-of date and retrieval date
        to be recorded before any computed output ships. Last reviewed
        2026-12-30.
      </p>
      <p className="mt-4 text-sm text-muted">
        See also <Link href="/processing-times" className="text-brand-600 hover:underline dark:text-brand-400">processing times</Link> and{" "}
        <Link href="/document-checklist" className="text-brand-600 hover:underline dark:text-brand-400">document checklist</Link>.
      </p>
    </main>
  );
}
