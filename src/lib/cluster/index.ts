import type { IncidentRecord } from "@/lib/types";

/**
 * Pattern clustering — CLAUDE.md non-negotiable #3.
 *
 * The core social mechanic, and the thing that makes this not-Twitter.
 *
 * On an engagement platform, 400 people complaining about the same contractor
 * are 400 posts competing for the same attention, and 399 of them lose. Here
 * they merge into one cluster with 400 voices attached to it. The cluster is
 * what surfaces in the feed.
 *
 * This matters beyond feed mechanics: a cluster is structurally the beginning
 * of a class action. Individually these people are complainants. Together they
 * are a class, and that is a different legal object.
 */

/**
 * The identity of a pattern: same kind of wrong, same place, same counterparty.
 *
 * Deliberately coarse. Over-merging two similar grievances is recoverable — a
 * moderator splits them. Under-merging is not: the 400 people never find each
 * other and the pattern stays invisible, which is the status quo we exist to
 * fix.
 */
export function clusterKey(record: IncidentRecord): string {
  const place = normalise(record.place.district ?? record.place.locality ?? "unknown");
  const who = normalise(record.counterparty.name ?? record.counterparty.type);
  return `${record.category}::${place}::${who}`;
}

function normalise(s: string): string {
  return s
    .toLowerCase()
    .replace(/\b(office|department|dept|shri|smt|the|of|govt|government)\b/g, "")
    .replace(/[^a-z0-9ऀ-ॿঀ-৿]+/g, "")
    .trim();
}

export interface ClusterSummary {
  key: string;
  category: IncidentRecord["category"];
  district: string | null;
  counterparty: string | null;
  voiceCount: number;
  /** Sum of individual claims, paise. What the pattern is worth in total. */
  totalClaimedPaise: number;
  peopleAffected: number;
  earliestIncident: string | null;
  latestIncident: string | null;
  filingsSubmitted: number;
  /** Days since the oldest filing in this cluster with no response. */
  longestSilenceDays: number | null;
}

export function summarise(
  key: string,
  records: IncidentRecord[],
  filings: { submittedAt: string; respondedAt: string | null }[] = [],
): ClusterSummary {
  const dates = records.map((r) => r.occurredOn).filter((d): d is string => !!d).sort();
  const now = Date.now();

  const silences = filings
    .filter((f) => !f.respondedAt)
    .map((f) => Math.floor((now - Date.parse(f.submittedAt)) / 86_400_000));

  return {
    key,
    category: records[0].category,
    district: records[0].place.district,
    counterparty: records.find((r) => r.counterparty.name)?.counterparty.name ?? null,
    voiceCount: records.length,
    totalClaimedPaise: records.reduce((sum, r) => sum + (r.amountClaimedPaise ?? 0), 0),
    peopleAffected: records.reduce((sum, r) => sum + (r.affected.count ?? 1), 0),
    earliestIncident: dates.at(0) ?? null,
    latestIncident: dates.at(-1) ?? null,
    filingsSubmitted: filings.length,
    longestSilenceDays: silences.length ? Math.max(...silences) : null,
  };
}

/**
 * Feed ranking — CLAUDE.md non-negotiable #2.
 *
 * There is no engagement term in this function and there must never be one.
 * No likes, no views, no follower counts. A cluster rises because more people
 * lived it, more money is owed, and an authority has been silent longer.
 *
 * `viewerDistrict` is what makes the feed local first: the person best placed
 * to corroborate a wage theft in Latehar lives in Latehar.
 */
export function rankClusters(
  clusters: ClusterSummary[],
  viewerDistrict: string | null,
): ClusterSummary[] {
  return [...clusters].sort((a, b) => score(b) - score(a));

  function score(c: ClusterSummary): number {
    // Sublinear in voices: 400 voices should outrank 40, but not by 10x, or
    // one large cluster permanently owns the feed.
    const corroboration = Math.log2(c.voiceCount + 1) * 10;

    // Unanswered filings are the strongest signal we have. Silence from an
    // authority is the outcome nothing else in Indian grievance redressal
    // records, and surfacing it is most of this product's leverage.
    const silence = c.longestSilenceDays ? Math.log2(c.longestSilenceDays + 1) * 8 : 0;

    // Money owed, dampened so a single large claim can't outweigh many people.
    const stake = Math.log10(c.totalClaimedPaise / 100 + 1) * 3;

    const local = viewerDistrict && c.district === viewerDistrict ? 25 : 0;

    return corroboration + silence + stake + local;
  }
}
