import { z } from "zod";

/**
 * The evidence ladder — how a claim earns standing.
 *
 * This is the core of the product. Everything else (capture, ASR, clustering,
 * filings) exists to feed this.
 *
 * The central design decision: **we never issue a "verified" badge.**
 *
 * A badge is a judgement, and a platform that judges truth in India is both
 * dangerous and legally exposed — every designation becomes a fight, and being
 * the arbiter makes us the target. Instead we publish the evidence and let it
 * speak: "37 voices across 4 districts, 11 days apart, 2 documents, no official
 * response in 74 days." The reader draws the conclusion. We are accountable for
 * the count being real, not for the verdict.
 *
 * Standing is therefore descriptive, not honorific. It says what kind of
 * evidence exists, never that we believe it.
 */

/** Competence-scoped attestation. Never a blanket blue tick. */
export const Attestation = z.object({
  /** What this person is professionally placed to speak to. */
  competence: z.enum(["medical", "legal", "journalistic", "financial", "technical"]),
  /** The specific fact attested — not the whole account. */
  fact: z.string().min(10),
  attestedAt: z.string(),
});
export type Attestation = z.infer<typeof Attestation>;

export interface EvidenceLadder {
  /** Independent sealed first-person testimonies. Takes never count here. */
  voices: number;
  /** How many distinct districts those voices came from. */
  distinctDistricts: number;
  /** How many distinct days they arrived on. Spread beats burst. */
  distinctDays: number;
  attestations: Attestation[];
  /** Documents, photographs, RTI replies, official records attached. */
  documents: number;
  /** Responses received from the counterparty or authority. */
  officialResponses: number;
  /** Days the oldest filing has gone unanswered past its statutory clock. */
  unansweredDays: number | null;
  /**
   * 0–1 discount from src/lib/integrity. 1.0 means the corroboration pattern
   * looks organic; low values mean it looks manufactured.
   */
  integrity: number;
  /**
   * False when speaker distinctness could not be checked — currently always
   * false, since src/lib/voiceprint is a null implementation. Surfaced in the
   * fact brief so a reader is never left assuming a check that never ran.
   */
  speakerVerified: boolean;
}

/**
 * Descriptive standing. Ordered, but not a score — each rung names the kind of
 * evidence present, so a reader knows what they are looking at.
 */
export const ClaimStanding = z.enum([
  "spoken", // one voice. A person said something happened. That is all.
  "corroborated", // multiple independent voices, organically distributed
  "attested", // someone competent vouched for a specific fact
  "documented", // paper exists
  "established", // documented + corroborated + an authority declined to rebut
  "contested", // credible accounts conflict — shown as conflict, never resolved by us
]);
export type ClaimStanding = z.infer<typeof ClaimStanding>;

/**
 * Effective corroboration after integrity discounting.
 *
 * Raw voice count is the number an attacker optimises. This is the number that
 * actually moves standing, and it is sublinear so that volume alone cannot
 * carry a claim up the ladder without spread, documents, or attestation.
 */
export function effectiveVoices(ladder: EvidenceLadder): number {
  const spread = Math.min(ladder.distinctDistricts, 5) / 5; // 0–1
  const temporal = Math.min(ladder.distinctDays, 7) / 7; // 0–1
  // A claim concentrated in one place on one day is not worthless — it may be
  // one real event — but it should not outweigh a dispersed pattern.
  const dispersion = 0.4 + 0.6 * ((spread + temporal) / 2);
  return ladder.voices * dispersion * ladder.integrity;
}

export function standing(ladder: EvidenceLadder, contested = false): ClaimStanding {
  if (contested) return "contested";

  const voices = effectiveVoices(ladder);
  const hasDocs = ladder.documents > 0;
  const hasAttestation = ladder.attestations.length > 0;

  // "Established" deliberately requires that an authority was asked and did not
  // rebut. Silence in the face of a documented, corroborated claim is itself
  // evidence — and it is the one thing no other Indian platform records.
  if (hasDocs && voices >= 5 && ladder.unansweredDays !== null && ladder.unansweredDays > 30) {
    return "established";
  }
  if (hasDocs) return "documented";
  if (hasAttestation) return "attested";
  if (voices >= 3) return "corroborated";
  return "spoken";
}

/**
 * The evidence line shown to readers, in place of a badge.
 *
 * Every entry is a countable fact we can defend. Nothing here is an opinion
 * about whether the claim is true.
 */
export function describeEvidence(ladder: EvidenceLadder): string[] {
  const out: string[] = [];

  out.push(`${ladder.voices} ${ladder.voices === 1 ? "voice" : "voices"}`);

  if (ladder.distinctDistricts > 1) {
    out.push(`${ladder.distinctDistricts} districts`);
  }
  if (ladder.distinctDays > 1) {
    out.push(`reported over ${ladder.distinctDays} days`);
  }
  for (const a of ladder.attestations) {
    out.push(`${a.competence} attestation`);
  }
  if (ladder.documents > 0) {
    out.push(`${ladder.documents} ${ladder.documents === 1 ? "document" : "documents"}`);
  }
  if (ladder.officialResponses > 0) {
    out.push(`${ladder.officialResponses} official ${ladder.officialResponses === 1 ? "response" : "responses"}`);
  } else if (ladder.unansweredDays !== null) {
    out.push(`no official response in ${ladder.unansweredDays} days`);
  }
  if (ladder.integrity < 0.7) {
    // Surfaced, not hidden. A reader deserves to know the pattern looks odd.
    out.push("corroboration pattern flagged for review");
  }

  return out;
}

/**
 * Does this claim qualify for a published fact brief — the thing a newsroom
 * can pick up?
 *
 * Deliberately strict. The wire's whole value is that everything on it holds
 * up; one fabricated brief costs more credibility than a hundred true ones
 * earn.
 */
export function qualifiesForBrief(ladder: EvidenceLadder, contested = false): boolean {
  if (contested) return false;
  if (ladder.integrity < 0.7) return false;
  const s = standing(ladder);
  return s === "documented" || s === "established";
}
