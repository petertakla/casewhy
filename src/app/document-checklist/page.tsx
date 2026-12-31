import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/site/metadata";

export const metadata: Metadata = pageMetadata("/document-checklist", {
  title: "Immigration document checklist (general) | CaseWhy",
  description:
    "General, form-specific document checklists for common USCIS filings. Informational only — not legal advice and not a substitute for the official form instructions.",
});

const CHECKLISTS: { form: string; title: string; source: string; items: string[] }[] = [
  {
    form: "N-400",
    title: "Application for Naturalization",
    source: "https://www.uscis.gov/n-400",
    items: [
      "Completed and signed Form N-400",
      "Copy of your Permanent Resident Card (front and back)",
      "Two passport-style photos (if required by your filing location)",
      "Evidence of any legal name change (if applicable)",
      "Payment of the filing fee (or fee waiver request, Form I-912)",
    ],
  },
  {
    form: "I-485",
    title: "Application to Register Permanent Residence or Adjust Status",
    source: "https://www.uscis.gov/i-485",
    items: [
      "Completed and signed Form I-485",
      "Copy of your birth certificate (with certified translation if not in English)",
      "Copy of your passport and visa/I-94",
      "Two passport-style photos",
      "Form I-693 (medical exam) in sealed envelope, if required",
      "Payment of the filing fee (or fee waiver request, Form I-912)",
    ],
  },
  {
    form: "I-765",
    title: "Application for Employment Authorization",
    source: "https://www.uscis.gov/i-765",
    items: [
      "Completed and signed Form I-765",
      "Copy of your I-94 (front and back) or passport/visa",
      "Two passport-style photos",
      "Copy of any prior EAD (if renewing)",
      "Payment of the filing fee (or fee waiver request, Form I-912)",
    ],
  },
  {
    form: "I-130",
    title: "Petition for Alien Relative",
    source: "https://www.uscis.gov/i-130",
    items: [
      "Completed and signed Form I-130",
      "Proof of petitioner's U.S. citizenship or LPR status",
      "Proof of qualifying relationship (marriage certificate, birth certificate, etc.)",
      "Passport-style photos of petitioner and beneficiary (if required)",
      "Payment of the filing fee",
    ],
  },
  {
    form: "I-131",
    title: "Application for Travel Document",
    source: "https://www.uscis.gov/i-131",
    items: [
      "Completed and signed Form I-131",
      "Copy of your Permanent Resident Card or other status document",
      "Two passport-style photos",
      "Supporting evidence for the travel purpose",
      "Payment of the filing fee",
    ],
  },
];

export default function DocumentChecklistPage() {
  return (
    <main className="mx-auto min-h-screen max-w-3xl px-6 py-10">
      <h1 className="text-2xl font-bold tracking-tight">Immigration document checklist (general)</h1>
      <p className="mb-2 mt-2 text-muted">
        General, form-specific checklists for common USCIS filings. These are
        starting points only — always follow the official form instructions for
        your specific case.
      </p>
      <p className="mb-8 rounded-lg border border-border-strong bg-surface-2 p-3 text-sm text-foreground/90">
        Informational only. Not legal advice. No sensitive data is collected or
        required. Use your browser&apos;s print function to export a checklist.
      </p>

      {CHECKLISTS.map((c) => (
        <section key={c.form} className="mb-8 rounded-xl border border-border bg-surface p-5">
          <h2 className="text-lg font-semibold">
            {c.form} — {c.title}
          </h2>
          <p className="mt-1 text-xs text-muted">
            Official instructions:{" "}
            <a href={c.source} target="_blank" rel="noopener noreferrer" className="text-brand-600 hover:underline dark:text-brand-400">
              uscis.gov/{c.form.toLowerCase()}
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
        Source: USCIS form instructions (uscis.gov). Checklists are general;
        your case may require additional or different evidence. Last reviewed
        2026-12-30.
      </p>
      <p className="mt-4 text-sm text-muted">
        See also <Link href="/processing-times" className="text-brand-600 hover:underline dark:text-brand-400">processing times</Link> and{" "}
        <Link href="/field-offices" className="text-brand-600 hover:underline dark:text-brand-400">field office locator</Link>.
      </p>
    </main>
  );
}
