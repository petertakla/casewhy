import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/site/metadata";
import FormFinder from "@/components/FormFinder";

export const metadata: Metadata = pageMetadata("/form-finder", {
  title: "Immigration form finder (general) | CaseWhy",
  description:
    "A general questionnaire that maps broad immigration goals to possible USCIS forms, with links to official instructions. Not legal advice.",
});

export default function FormFinderPage() {
  return (
    <main className="mx-auto min-h-screen max-w-3xl px-6 py-10">
      <h1 className="text-2xl font-bold tracking-tight">Immigration form finder (general)</h1>
      <p className="mb-2 mt-2 text-muted">
        A general questionnaire that maps a broad goal to possible USCIS forms.
        Results are starting points only — always verify eligibility in the
        official form instructions.
      </p>
      <p className="mb-8 rounded-lg border border-border-strong bg-surface-2 p-3 text-sm text-foreground/90">
        Informational only. Not legal advice. No eligibility determination is
        made; you must confirm eligibility with USCIS or a qualified attorney.
      </p>

      <FormFinder />

      <p className="mt-8 text-xs text-muted">
        Source: USCIS forms and instructions (uscis.gov). Mapping is general and
        not an eligibility determination. Last reviewed 2026-12-30.
      </p>
    </main>
  );
}
