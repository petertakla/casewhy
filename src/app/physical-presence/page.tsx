import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/site/metadata";

export const metadata: Metadata = pageMetadata("/physical-presence", {
  title: "Citizenship physical presence (travel days) | CaseWhy",
  description:
    "Track travel days and physical presence for naturalization. Calculation logic pending source verification.",
});

export default function PhysicalPresencePage() {
  return (
    <main className="mx-auto min-h-screen max-w-3xl px-6 py-10">
      <h1 className="text-2xl font-bold tracking-tight">Citizenship physical presence (travel days)</h1>
      <p className="mb-2 mt-2 text-muted">
        Totals of days outside the U.S. and physical-presence calculations for
        naturalization. Uses the documented date convention; continuous-residence
        rules and exceptions apply.
      </p>
      <p className="mb-8 rounded-lg border border-border-strong bg-surface-2 p-3 text-sm text-foreground/90">
        Informational only. Not legal advice. Calculation logic is pending
        verification against official sources; no totals are computed on this
        page yet.
      </p>

      <section className="rounded-xl border border-border bg-surface p-5">
        <h2 className="text-lg font-semibold">Inputs (coming soon)</h2>
        <p className="mt-2 text-sm text-muted">
          Travel dates and LPR date will be entered here once the underlying
          rules are verified.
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
          <a href="https://www.uscis.gov/policy-manual/volume-12-part-d-chapter-3" target="_blank" rel="noopener noreferrer" className="text-brand-600 hover:underline dark:text-brand-400">
            USCIS Policy Manual, Vol. 12, Part D, Ch. 3 (Continuous Residence)
          </a>
        </li>
        <li>
          <a href="https://www.uscis.gov/policy-manual/volume-12-part-d-chapter-4" target="_blank" rel="noopener noreferrer" className="text-brand-600 hover:underline dark:text-brand-400">
            USCIS Policy Manual, Vol. 12, Part D, Ch. 4 (Physical Presence)
          </a>
        </li>
        <li>
          <a href="https://www.uscis.gov/n-400" target="_blank" rel="noopener noreferrer" className="text-brand-600 hover:underline dark:text-brand-400">
            Form N-400 (USCIS)
          </a>
        </li>
      </ul>
      <p className="mt-6 text-xs text-muted">
        Source register in progress (MKT-SEO-03). As-of date and retrieval date
        to be recorded before any computed output ships. Last reviewed
        2026-12-30.
      </p>
      <p className="mt-4 text-sm text-muted">
        See also <Link href="/naturalization-eligibility" className="text-brand-600 hover:underline dark:text-brand-400">naturalization eligibility date</Link>.
      </p>
    </main>
  );
}
