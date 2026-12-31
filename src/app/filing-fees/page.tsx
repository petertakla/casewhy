import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/site/metadata";

export const metadata: Metadata = pageMetadata("/filing-fees", {
  title: "USCIS filing fee calculator | CaseWhy",
  description:
    "USCIS filing fees and the official fee calculator. Versioned official fee schedule; calculation logic pending source verification.",
});

export default function FilingFeesPage() {
  return (
    <main className="mx-auto min-h-screen max-w-3xl px-6 py-10">
      <h1 className="text-2xl font-bold tracking-tight">USCIS filing fee calculator</h1>
      <p className="mb-2 mt-2 text-muted">
        Filing fees vary by form, filing method (online vs. paper), and other
        factors. Always confirm the current fee before filing.
      </p>
      <p className="mb-8 rounded-lg border border-border-strong bg-surface-2 p-3 text-sm text-foreground/90">
        Informational only. Not legal advice. Calculation logic is pending
        verification against the official USCIS fee schedule; no fees are
        computed on this page yet.
      </p>

      <section className="rounded-xl border border-border bg-surface p-5">
        <h2 className="text-lg font-semibold">Official USCIS tools</h2>
        <ul className="mt-3 list-disc space-y-1 pl-6 text-sm">
          <li>
            <a href="https://www.uscis.gov/feecalculator" target="_blank" rel="noopener noreferrer" className="text-brand-600 hover:underline dark:text-brand-400">
              USCIS Fee Calculator
            </a>
          </li>
          <li>
            <a href="https://www.uscis.gov/g-1055" target="_blank" rel="noopener noreferrer" className="text-brand-600 hover:underline dark:text-brand-400">
              Form G-1055, Fee Schedule
            </a>
          </li>
          <li>
            <a href="https://www.uscis.gov/forms/filing-fees" target="_blank" rel="noopener noreferrer" className="text-brand-600 hover:underline dark:text-brand-400">
              USCIS filing fees (uscis.gov)
            </a>
          </li>
        </ul>
      </section>

      <section className="mt-6 rounded-xl border border-border bg-surface p-5">
        <h2 className="text-lg font-semibold">Inputs (coming soon)</h2>
        <p className="mt-2 text-sm text-muted">
          Form selection, filing method, and fee-waiver eligibility will be
          entered here once the fee schedule is verified and versioned.
        </p>
        <button
          type="button"
          disabled
          className="mt-4 rounded-lg bg-surface-2 px-3 py-1.5 text-sm font-semibold text-muted"
        >
          Calculate (pending source verification)
        </button>
      </section>

      <p className="mt-6 text-xs text-muted">
        Source: USCIS (uscis.gov). Fee schedule is versioned by USCIS; check
        the official page for the current as-of date before filing. Last
        reviewed 2026-12-30.
      </p>
      <p className="mt-4 text-sm text-muted">
        See also <Link href="/processing-times" className="text-brand-600 hover:underline dark:text-brand-400">processing times</Link> and{" "}
        <Link href="/document-checklist" className="text-brand-600 hover:underline dark:text-brand-400">document checklist</Link>.
      </p>
    </main>
  );
}
