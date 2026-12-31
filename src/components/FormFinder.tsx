"use client";

import { useState } from "react";

type Goal = "citizenship" | "family" | "work" | "travel" | "status" | "asylum";

const FORMS: Record<Goal, { form: string; name: string; url: string; note: string }[]> = {
  citizenship: [
    { form: "N-400", name: "Application for Naturalization", url: "https://www.uscis.gov/n-400", note: "For lawful permanent residents seeking U.S. citizenship." },
    { form: "N-600", name: "Application for Certificate of Citizenship", url: "https://www.uscis.gov/n-600", note: "Proof of citizenship already acquired by operation of law." },
  ],
  family: [
    { form: "I-130", name: "Petition for Alien Relative", url: "https://www.uscis.gov/i-130", note: "Starts the family-based immigration process." },
    { form: "I-485", name: "Application to Register Permanent Residence or Adjust Status", url: "https://www.uscis.gov/i-485", note: "Adjustment of status to permanent resident (when eligible)." },
    { form: "I-751", name: "Petition to Remove Conditions on Residence", url: "https://www.uscis.gov/i-751", note: "For conditional permanent residents." },
  ],
  work: [
    { form: "I-129", name: "Petition for a Nonimmigrant Worker", url: "https://www.uscis.gov/i-129", note: "Temporary worker petitions (H-1B, L-1, O-1, etc.)." },
    { form: "I-140", name: "Immigrant Petition for Alien Workers", url: "https://www.uscis.gov/i-140", note: "Employment-based immigrant petition." },
    { form: "I-765", name: "Application for Employment Authorization", url: "https://www.uscis.gov/i-765", note: "Work authorization (EAD)." },
  ],
  travel: [
    { form: "I-131", name: "Application for Travel Document", url: "https://www.uscis.gov/i-131", note: "Advance parole, re-entry permit, refugee travel document." },
    { form: "I-90", name: "Application to Replace Permanent Resident Card", url: "https://www.uscis.gov/i-90", note: "Replace or renew a green card." },
  ],
  status: [
    { form: "I-539", name: "Application to Extend/Change Nonimmigrant Status", url: "https://www.uscis.gov/i-539", note: "Extend or change nonimmigrant status." },
    { form: "I-485", name: "Application to Register Permanent Residence or Adjust Status", url: "https://www.uscis.gov/i-485", note: "Adjustment of status to permanent resident (when eligible)." },
  ],
  asylum: [
    { form: "I-589", name: "Application for Asylum and for Withholding of Removal", url: "https://www.uscis.gov/i-589", note: "Asylum application." },
    { form: "I-821D", name: "Consideration of Deferred Action for Childhood Arrivals", url: "https://www.uscis.gov/i-821d", note: "DACA consideration." },
  ],
};

const GOALS: { value: Goal; label: string }[] = [
  { value: "citizenship", label: "U.S. citizenship / naturalization" },
  { value: "family", label: "Family-based green card" },
  { value: "work", label: "Work / employment" },
  { value: "travel", label: "Travel document / green card replacement" },
  { value: "status", label: "Extend or change status" },
  { value: "asylum", label: "Asylum / humanitarian" },
];

export default function FormFinder() {
  const [goal, setGoal] = useState<Goal | null>(null);
  return (
    <>
      <label className="mb-4 block text-sm font-semibold">
        What is your broad goal?
        <select
          className="mt-1 w-full rounded-md border border-border-strong bg-background px-3 py-2 text-sm"
          value={goal ?? ""}
          onChange={(e) => setGoal((e.target.value || null) as Goal | null)}
        >
          <option value="">Select a goal…</option>
          {GOALS.map((g) => (
            <option key={g.value} value={g.value}>
              {g.label}
            </option>
          ))}
        </select>
      </label>

      {goal && (
        <section className="space-y-3">
          {FORMS[goal].map((f) => (
            <div key={f.form} className="rounded-xl border border-border bg-surface p-4">
              <p className="font-semibold">
                {f.form} — {f.name}
              </p>
              <p className="mt-1 text-sm text-muted">{f.note}</p>
              <a
                href={f.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-block text-sm text-brand-600 hover:underline dark:text-brand-400"
              >
                Official instructions (uscis.gov)
              </a>
            </div>
          ))}
        </section>
      )}
    </>
  );
}
