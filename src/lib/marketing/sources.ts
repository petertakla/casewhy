// CW-MKT-001 — manual community skim sources for CaseWhy (USCIS tracker).
//
// Mirrors the Appeals "daily routine" source model (intake mode, per-source
// link permission, per-source notes) so the same guardrail discipline applies
// to CaseWhy's community channels. Reddit's API application was denied and
// the RSS fallback is blocked from our servers (see poll-marketing-sources
// route header), so Reddit is manual_paste here too — a human opens a
// browser, skims, and pastes a thread URL into the queue.

export type IntakeMode = "api" | "manual_paste" | "metered_api";

export type CommunitySourceId =
  | "reddit_uscis"
  | "reddit_immigration"
  | "immigration_com"
  | "facebook_groups"
  | "quora";

export interface CommunitySource {
  id: CommunitySourceId;
  label: string;
  intake: IntakeMode;
  /** Does this community permit an outbound link in a reply? Feeds the
   *  guardrail check directly — where this is false, a draft containing a
   *  link is a violation rather than a judgement call. */
  linksPermitted: boolean;
  /** What to know before drafting here. Shown to the reviewer on every item
   *  from this source. */
  note: string;
  /** Default off for anything that costs money or needs an approval step. */
  enabledByDefault: boolean;
}

export const COMMUNITY_SOURCES: CommunitySource[] = [
  {
    id: "reddit_uscis",
    label: "r/USCIS",
    intake: "manual_paste",
    // Not verified against r/USCIS's own rules page yet — treat as
    // link-free until Peter confirms. CaseWhy's links_enabled is false
    // globally until production anyway.
    linksPermitted: false,
    note: "MANUAL. Reddit denied CaseWhy's API application and blocks feed reads from our servers; the RSS fallback is blocked too. Highest concentration of receipt-number / status questions. Answer helpfully; no links until Peter confirms the subreddit's self-promo rule.",
    enabledByDefault: true,
  },
  {
    id: "reddit_immigration",
    label: "r/immigration",
    intake: "manual_paste",
    linksPermitted: false,
    note: "MANUAL, same Reddit API denial. Broader immigration questions; CaseWhy's data (processing times, policy, app usage) only helps where a concrete procedural question is asked.",
    enabledByDefault: true,
  },
  {
    id: "immigration_com",
    label: "Immigration.com forums",
    intake: "api",
    linksPermitted: false,
    note: "Polled automatically via RSS (poll-marketing-sources). Mostly firm announcements; expect few drafts. Verify any link permission with the site's own rules before posting.",
    enabledByDefault: true,
  },
  {
    id: "facebook_groups",
    label: "Facebook groups",
    intake: "manual_paste",
    linksPermitted: false,
    note: "MANUAL — no group-read API for groups we don't administer. Post in Peter's own voice; no links until a group admin has said yes.",
    enabledByDefault: true,
  },
  {
    id: "quora",
    label: "Quora",
    intake: "manual_paste",
    linksPermitted: false,
    note: "MANUAL — no public API. Draft thorough, cited answers to existing questions; CaseWhy can be one resource among several once a relevant page is live.",
    enabledByDefault: true,
  },
];

const REDDIT_SUBREDDITS: Partial<Record<CommunitySourceId, string>> = {
  reddit_uscis: "USCIS",
  reddit_immigration: "immigration",
};

const PORTAL_URLS: Partial<Record<CommunitySourceId, string>> = {
  facebook_groups: "https://www.facebook.com/groups/feed/",
  quora: "https://www.quora.com/",
};

/** Terms worth pre-filtering a community search on (form numbers / acronyms). */
export function searchTerms(limit = 12): string[] {
  const terms = [
    "USCIS",
    "receipt number",
    "processing time",
    "RFE",
    "I-751",
    "I-130",
    "I-485",
    "N-400",
    "case status",
    "Visa Bulletin",
  ];
  return [...new Set(terms)].slice(0, limit);
}

export function skimUrl(source: CommunitySource): string | null {
  const subreddit = REDDIT_SUBREDDITS[source.id];
  if (!subreddit) return null;
  const params = new URLSearchParams({
    q: searchTerms().join(" OR "),
    restrict_sr: "1",
    sort: "new",
    t: "day",
  });
  return `https://www.reddit.com/r/${subreddit}/search?${params.toString()}`;
}

export function rawFeedUrl(source: CommunitySource): string | null {
  const subreddit = REDDIT_SUBREDDITS[source.id];
  return subreddit ? `https://www.reddit.com/r/${subreddit}/new/` : null;
}

export interface SkimEntry {
  source: CommunitySource;
  url: string | null;
  rank: number;
  isPortal: boolean;
  rawFeedUrl: string | null;
}

export function skimList(): SkimEntry[] {
  const priority: CommunitySourceId[] = [
    "reddit_uscis",
    "reddit_immigration",
    "immigration_com",
    "facebook_groups",
    "quora",
  ];
  return priority
    .map((id) => COMMUNITY_SOURCES.find((s) => s.id === id))
    .filter((s): s is CommunitySource => Boolean(s))
    .map((source, i) => {
      const searchUrl = skimUrl(source);
      return {
        source,
        url: searchUrl ?? PORTAL_URLS[source.id] ?? null,
        rank: i + 1,
        isPortal: !searchUrl,
        rawFeedUrl: rawFeedUrl(source),
      };
    });
}

/** Per-channel daily cap for community drafts (manual skim budget). */
export const SELECTED_PER_CHANNEL_PER_DAY = 2;

/** Per-channel daily caps for automated community drafts (poll-marketing-sources). */
export const COMMUNITY_CHANNEL_DAILY_CAPS: Record<string, number> = {
  "immigration_com": 5,
  "reddit": 0, // manual-only, not polled
};

export function getCommunityChannelDailyCap(channel: string): number {
  return COMMUNITY_CHANNEL_DAILY_CAPS[channel] ?? 2;
}