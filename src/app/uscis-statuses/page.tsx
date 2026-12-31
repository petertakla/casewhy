import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/site/metadata";

export const metadata: Metadata = pageMetadata("/uscis-statuses", {
  title: "USCIS status & notice explanations | CaseWhy",
  description:
    "Plain-language explanations of common USCIS case statuses and notices, with official next-step links. Generic explanations, not verified case status.",
});

const ITEMS = [
  { status: "Case Was Received", source: "https://www.uscis.gov/tools/case-status-online", explain: "USCIS has received your application/petition and it is in the queue. This is the first status most cases show." },
  { status: "Request for Evidence (RFE)", source: "https://www.uscis.gov/policy-manual", explain: "USCIS needs additional evidence before it can decide. Respond by the deadline in the notice; failure can lead to denial." },
  { status: "Interview Scheduled", source: "https://www.uscis.gov", explain: "An interview has been scheduled. Bring the notice and the requested documents." },
  { status: "Case Approved", source: "https://www.uscis.gov", explain: "USCIS has approved the benefit. Further steps (card production, oath ceremony) may follow." },
  { status: "Card Was Mailed / Produced", source: "https://www.uscis.gov", explain: "Your card/document has been produced or mailed. Track delivery per the notice." },
  { status: "Notice of Intent to Deny (NOID)", source: "https://www.uscis.gov/policy-manual", explain: "USCIS intends to deny; you have a chance to respond. Consider consulting an attorney." },
];

export default function UscisStatusesPage() {
  return (
    <main className="mx-auto min-h-screen max-w-3xl px-6 py-10">
      <h1 className="text-2xl font-bold tracking-tight">USCIS status &amp; notice explanations</h1>
      <p className="mb-2 mt-2 text-muted">
        Plain-language explanations of common USCIS case statuses and notices,
        with official next-step links.
      </p>
      <p className="mb-8 rounded-lg border border-border-strong bg-surface-2 p-3 text-sm text-foreground/90">
        These are generic explanations of what a status or notice generally
        means. They are not a verified read of your own case. For your actual
        case status, use USCIS Case Status Online or your CaseWhy tracked case.
      </p>

      <div className="space-y-4">
        {ITEMS.map((i) => (
          <section key={i.status} className="rounded-xl border border-border bg-surface p-5">
            <h2 className="text-lg font-semibold">{i.status}</h2>
            <p className="mt-2 text-sm text-muted">{i.explain}</p>
            <a
              href={i.source}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-block text-sm text-brand-600 hover:underline dark:text-brand-400"
            >
              Official USCIS guidance
            </a>
          </section>
        ))}
      </div>

      <p className="mt-6 text-xs text-muted">
        Source: USCIS (uscis.gov). Explanations are general and informational,
        not legal advice. Last reviewed 2026-12-30.
      </p>
      <p className="mt-4 text-sm text-muted">
        Check your own case: <Link href="/dashboard" className="text-brand-600 hover:underline dark:text-brand-400">Dashboard</Link> (sign in) or{" "}
        <a href="https://egov.uscis.gov/casestatus/landing.do" target="_blank" rel="noopener noreferrer" className="text-brand-600 hover:underline dark:text-brand-400">USCIS Case Status Online</a>.
      </p>
    </main>
  );
}
