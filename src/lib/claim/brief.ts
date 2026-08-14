import type { ClusterSummary } from "@/lib/cluster";

/**
 * The fact brief — what a newsroom picks up.
 *
 * This is the output the whole system exists to produce. A newsroom cannot run
 * a story off a viral post; it needs a place, a counterparty, a number, and
 * people who can be reached. A qualifying cluster already is that.
 *
 * The one section that matters most is `notEstablished`. Publishing what we
 * have NOT shown is what keeps this a evidence wire rather than an accusation
 * engine — and it is the difference between a brief an editor can use and one
 * their lawyer kills.
 */
export interface FactBrief {
  headline: string;
  dateline: string;
  /** Countable facts only. Every one traceable to sealed testimony or a document. */
  established: string[];
  /** What the evidence does NOT show. Published with equal prominence. */
  notEstablished: string[];
  /** What a reporter should ask, and of whom. */
  openQuestions: string[];
  standing: string;
  contactable: number;
}

export function buildBrief(c: ClusterSummary): FactBrief {
  const where = [c.district].filter(Boolean).join(", ") || "location withheld";
  const rupees = Math.round(c.totalClaimedPaise / 100);
  const subject = c.counterparty ?? "an unnamed counterparty";

  const established: string[] = [
    `${c.voiceCount} people have separately recorded first-person accounts naming ${subject}.`,
  ];

  if (c.ladder.distinctDistricts > 1) {
    established.push(`Accounts come from ${c.ladder.distinctDistricts} districts.`);
  }
  if (c.ladder.distinctDays > 1) {
    established.push(
      `They were recorded over ${c.ladder.distinctDays} days, not in a single burst.`,
    );
  }
  if (rupees > 0) {
    // Deliberately tied to the number of accounts, not to peopleAffected.
    // peopleAffected sums each speaker's own estimate of how many were hit,
    // and those estimates overlap — 37 people each saying "three of us" does
    // not mean 111 distinct people. Dividing the money by that inflated figure
    // would contradict the per-claimant amounts and hand any hostile reader a
    // free discredit. The firm number is the one we can stand behind.
    established.push(
      `₹${rupees.toLocaleString("en-IN")} is claimed outstanding across those ${c.voiceCount} accounts.`,
    );
  }
  if (c.peopleAffected > c.voiceCount) {
    established.push(
      `Speakers describe up to ${c.peopleAffected} people affected in total, including household members who did not record. This is a reported upper bound, not a verified count.`,
    );
  }
  if (c.ladder.documents > 0) {
    established.push(`${c.ladder.documents} supporting documents are on file.`);
  }
  for (const a of c.ladder.attestations) {
    established.push(`A ${a.competence} professional attests: ${a.fact}`);
  }
  if (c.filingsSubmitted > 0) {
    established.push(`${c.filingsSubmitted} formal complaints have been submitted.`);
  }
  if (c.longestSilenceDays !== null) {
    established.push(
      `The oldest complaint has gone ${c.longestSilenceDays} days without a response.`,
    );
  }

  // Stated as flatly as the findings. A brief that only lists what it proves
  // invites the reader to over-read it.
  const notEstablished: string[] = [
    `That ${subject} acted unlawfully. No court or tribunal has found this.`,
    "Any motive or intent. The accounts describe what happened, not why.",
    "That this is the full scale of the problem. These are the people who spoke to us.",
  ];
  if (c.ladder.documents === 0) {
    notEstablished.push("Any documentary confirmation. This rests on testimony alone.");
  }
  if (!c.ladder.speakerVerified) {
    notEstablished.push(
      "That every account is from a distinct speaker. Voice distinctness is not yet verified.",
    );
  }

  const openQuestions = [
    `To ${subject}: what is the current status, and what explains the delay?`,
    "To the supervising department: was the statutory timeline met, and if not, why?",
  ];
  if (c.longestSilenceDays !== null) {
    openQuestions.push(
      `Why has no reply issued in ${c.longestSilenceDays} days, past the statutory clock?`,
    );
  }

  return {
    headline: `${c.voiceCount} people in ${where} report ${c.category.replace(/_/g, " ")} naming ${subject}`,
    dateline: `${where} · ${new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}`,
    established,
    notEstablished,
    openQuestions,
    standing: c.standing,
    contactable: c.voiceCount,
  };
}
