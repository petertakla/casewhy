import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/site/metadata";

export const metadata: Metadata = pageMetadata("/interview-prep", {
  title: "USCIS interview preparation checklist | CaseWhy",
  description:
    "General preparation checklists for common USCIS interview types. Informational only — not legal advice.",
});

const CHECKLISTS = [
  {
    type: "Naturalization (N-400) interview",
    source: "https://www.uscis.gov/citizenship/learn-about-citizenship/the-naturalization-interview-and-test",
    items: [
      "Your interview notice (Form I-797) and a photo ID",
      "Permanent Resident Card (green card)",
      "Passport(s) and travel documents",
      "Evidence of any trips abroad in the last 5 years",
      "Tax returns / IRS transcripts if requested",
      "Study materials for the civics and English tests",
    ],
  },
  {
    type: "Family-based adjustment (I-485) interview",
    source: "https://www.uscis.gov/green-card/green-card-processes-and-procedures/adjustment-of-status",
    items: [
      "Interview notice and photo ID",
      "Passport, visa, and I-94",
      "Marriage certificate and evidence of bona fide marriage (if applicable)",
      "Birth certificates for petitioner and beneficiary",
      "Medical exam (Form I-693) if not already submitted",
      "Financial support evidence (Form I-864) if applicable",
    ],
  },
  {
    type: "Employment-based adjustment (I-485) interview",
    source: "https://www.uscis.gov/green-card/green-card-processes-and-procedures/adjustment-of-status",
    items: [
      "Interview notice and photo ID",
      "Passport, visa, and I-94",
      "Employment verification letter and recent pay stubs",
      "Approved petition (I-140) notice",
      "Medical exam (Form I-693) if not already submitted",
    ],
  },
];

export default function InterviewPrepPage() {
  return (
    <main className="mx-auto min-h-screen max-w-3xl px-6 py-10">
      <h1 className="text-2xl font-bold tracking-tight">USCIS interview preparation checklist</h1>
      <p className="mb-2 mt-2 text-muted">
        General preparation checklists for common USCIS interview types.
      </p>
      <p className="mb-8 rounded-lg border border-border-strong bg-surface-2 p-3 text-sm text-foreground/90">
        Informational only. Not legal advice. Your interview notice controls
        what to bring; always follow USCIS&apos;s official instructions.
      </p>

      {CHECKLISTS.map((c) => (
        <section key={c.type} className="mb-8 rounded-xl border border-border bg-surface p-5">
          <h2 className="text-lg font-semibold">{c.type}</h2>
          <p className="mt-1 text-xs text-muted">
            Official guidance:{" "}
            <a href={c.source} target="_blank" rel="noopener noreferrer" className="text-brand-600 hover:underline dark:text-brand-400">
              uscis.gov
            </a>
          </p>
          <ul className="mt-3 list-disc space-y-1 pl-6 text-sm">
            {c.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      ))}

      <p className="mt-6 text-xs text-muted">
        Source: USCIS (uscis.gov). Checklists are general; not every case
        requires every item. Last reviewed 2026-12-30.
      </p>
      <p className="mt-4 text-sm text-muted">
        See also <Link href="/processing-times" className="text-brand-600 hover:underline dark:text-brand-400">processing times</Link>.
      </p>
    </main>
  );
}
