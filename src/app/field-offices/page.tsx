import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/site/metadata";
import {
  OFFICE_LOCATOR_URL,
  ASC_LOCATOR_URL,
  PROCESSING_TIMES_SOURCE_URL,
} from "@/lib/kb/processing-times";

export const metadata: Metadata = pageMetadata("/field-offices", {
  title: "USCIS Field Office & ASC Locator | CaseWhy",
  description:
    "Official USCIS field office and Application Support Center (ASC) locators. CaseWhy does not invent jurisdiction or routing; use USCIS's own tools.",
});

export default function FieldOfficesPage() {
  return (
    <main className="mx-auto min-h-screen max-w-3xl px-6 py-10">
      <h1 className="text-2xl font-bold tracking-tight">USCIS field offices &amp; Application Support Centers</h1>
      <p className="mb-4 mt-2 text-muted">
        CaseWhy does not guess which office handles a case or which ASC you
        should visit. USCIS publishes its own locators; use them directly.
      </p>
      <ul className="list-disc space-y-2 pl-6 text-sm">
        <li>
          <a href={OFFICE_LOCATOR_URL} target="_blank" rel="noopener noreferrer" className="text-brand-600 hover:underline dark:text-brand-400">
            USCIS field office locator
          </a>
        </li>
        <li>
          <a href={ASC_LOCATOR_URL} target="_blank" rel="noopener noreferrer" className="text-brand-600 hover:underline dark:text-brand-400">
            Application Support Center (ASC) locator
          </a>
        </li>
        <li>
          <a href={PROCESSING_TIMES_SOURCE_URL} target="_blank" rel="noopener noreferrer" className="text-brand-600 hover:underline dark:text-brand-400">
            USCIS processing times tool
          </a>
        </li>
      </ul>
      <p className="mt-6 text-xs text-muted">
        Source: USCIS (uscis.gov). Locators and routing are USCIS&apos;s own;
        CaseWhy only links to them. Last reviewed 2026-12-30.
      </p>
      <p className="mt-4 text-sm text-muted">
        See also <Link href="/processing-times" className="text-brand-600 hover:underline dark:text-brand-400">USCIS processing times by form</Link>.
      </p>
    </main>
  );
}
