import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/site/metadata";

export const metadata: Metadata = pageMetadata("/application-timeline", {
  title: "Application & appointment preparation timeline | CaseWhy",
  description:
    "General, conditional milestones for preparing a USCIS application or appointment. No promised agency processing times.",
});

const MILESTONES = [
  { step: "1. Confirm eligibility", detail: "Review the official form instructions and eligibility requirements before starting." },
  { step: "2. Gather documents", detail: "Collect identity, status, relationship, and supporting evidence per the form's checklist." },
  { step: "3. Complete the form", detail: "Fill out the current version of the form from uscis.gov/forms; do not use outdated versions." },
  { step: "4. Pay the fee", detail: "Pay the correct fee using an accepted method; keep proof of payment." },
  { step: "5. File", detail: "Submit by the correct method (online or by mail to the right lockbox/service center)." },
  { step: "6. Biometrics (if applicable)", detail: "Attend the ASC appointment when scheduled; bring the notice and ID." },
  { step: "7. Interview (if applicable)", detail: "Prepare using the official interview guidance; bring requested evidence." },
  { step: "8. Decision", detail: "USCIS issues a decision; processing times vary and are not guaranteed." },
];

export default function ApplicationTimelinePage() {
  return (
    <main className="mx-auto min-h-screen max-w-3xl px-6 py-10">
      <h1 className="text-2xl font-bold tracking-tight">Application &amp; appointment preparation timeline</h1>
      <p className="mb-2 mt-2 text-muted">
        General, conditional milestones for preparing a USCIS application or
        appointment. Sequences vary by form and case; not every step applies to
        every filing.
      </p>
      <p className="mb-8 rounded-lg border border-border-strong bg-surface-2 p-3 text-sm text-foreground/90">
        Informational only. Not legal advice. No promised agency timing — USCIS
        processing times vary and are published separately.
      </p>

      <ol className="space-y-3">
        {MILESTONES.map((m) => (
          <li key={m.step} className="rounded-xl border border-border bg-surface p-4">
            <p className="font-semibold">{m.step}</p>
            <p className="mt-1 text-sm text-muted">{m.detail}</p>
          </li>
        ))}
      </ol>

      <p className="mt-6 text-xs text-muted">
        Source: USCIS (uscis.gov). Milestones are general; follow the official
        form instructions for your filing. Last reviewed 2026-12-30.
      </p>
      <p className="mt-4 text-sm text-muted">
        See also <Link href="/processing-times" className="text-brand-600 hover:underline dark:text-brand-400">processing times</Link>,{" "}
        <Link href="/document-checklist" className="text-brand-600 hover:underline dark:text-brand-400">document checklist</Link>,{" "}
        <Link href="/interview-prep" className="text-brand-600 hover:underline dark:text-brand-400">interview prep</Link>.
      </p>
    </main>
  );
}
