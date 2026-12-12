import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/server";
import { isAdminEmail } from "@/lib/auth/admin";
import { skimList, SELECTED_PER_CHANNEL_PER_DAY, getCommunityChannelDailyCap } from "@/lib/marketing/sources";

export const dynamic = "force-dynamic";

export default async function MarketingSkimPage() {
  const { data: session } = await auth.getSession();
  if (!isAdminEmail(session?.user?.email)) redirect("/");

  const entries = skimList();

  return (
    <div>
      <div className="mb-4 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-sm text-amber-700 dark:text-amber-400">
        Read <code>docs/cross-agent-marketing-collab.md</code> before starting. One repo per session; task IDs in every commit.
      </div>
      <h1 className="text-2xl font-bold tracking-tight">Community skim</h1>
      <p className="mb-2 mt-2 text-muted">
        Manual community channels (Reddit, Facebook groups, Quora) have no readable API, so a human skims and
        pastes a thread URL into the marketing queue. This list is ordered most-valuable-first; stop when the
        per-channel budget ({SELECTED_PER_CHANNEL_PER_DAY} selected posts per channel per day) is spent.
      </p>
      <p className="mb-6 text-xs text-muted">
        Each source carries its own link rule. Where <code>linksPermitted</code> is false, a draft containing a
        link is a guardrail violation, not a judgement call.
      </p>
      <p className="mb-6 text-sm">
        <a href="/admin/marketing" className="font-semibold text-brand-600 hover:underline dark:text-brand-400">
          Open marketing queue →
        </a>
      </p>

      <ol className="space-y-4">
        {entries.map((entry) => (
          <li key={entry.source.id} className="rounded-xl border border-border bg-surface p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-semibold text-foreground">
                {entry.rank}. {entry.source.label}
              </h2>
              <span className="text-xs text-muted">
                intake: {entry.source.intake} · links: {entry.source.linksPermitted ? "permitted" : "not permitted"} ·
                cap: {getCommunityChannelDailyCap(entry.source.id)} today
              </span>
            </div>
            <p className="mt-2 text-sm text-muted">{entry.source.note}</p>
            <div className="mt-3 flex flex-wrap gap-3 text-sm">
              {entry.url && (
                <a
                  href={entry.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-brand-600 hover:underline dark:text-brand-400"
                >
                  {entry.isPortal ? "Open platform portal" : "Open pre-filtered search"}
                </a>
              )}
              {entry.rawFeedUrl && (
                <a
                  href={entry.rawFeedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted hover:text-foreground hover:underline"
                >
                  Raw feed
                </a>
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}