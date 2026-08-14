/**
 * Corroboration integrity — the defence that makes the rest of the system safe.
 *
 * Once "corroborated by many" produces "fact", corroboration becomes the thing
 * worth attacking. A platform where 500 accounts can agree something happened
 * is a machine for manufacturing consensus, and in India the first serious use
 * of such a machine would be against a minority.
 *
 * Three properties make manufactured corroboration expensive here:
 *
 *  1. Corroborating costs 90 seconds of your own voice, sealed, first-person.
 *     Not a tap. You cannot brigade with a script; you have to speak, and each
 *     speaker leaves an acoustic fingerprint we can compare without storing an
 *     identity.
 *  2. Real events disperse. Fabricated ones concentrate — same hour, same
 *     device pool, same place. Dispersion is measured, not assumed.
 *  3. The discount is applied to standing, not to visibility. We do not
 *     silently suppress; we mark the pattern and show it to the reader.
 */

export interface CorroborationSignal {
  /** ISO timestamp the corroboration arrived. */
  at: string;
  /** Coarse location (~1km), already rounded by seal/coarsenLocation. */
  coarse: { lat: number; lon: number } | null;
  /** Opaque rotating device key. Not reversible to a person. */
  deviceKey: string | null;
  /**
   * Locality-sensitive hash of speaker acoustics. Comparable for similarity,
   * not invertible to a voice or an identity — we can tell that two recordings
   * are probably the same speaker without ever knowing who that speaker is.
   */
  voicePrint: string | null;
}

export interface IntegrityReport {
  /** 0–1. Multiplies raw voice count in the evidence ladder. */
  score: number;
  flags: string[];
  detail: {
    temporalDispersion: number;
    geographicDispersion: number;
    deviceDispersion: number;
    distinctSpeakers: number;
    /** False when too few signals carried a voice print to judge distinctness. */
    speakerAssessable: boolean;
  };
}

/**
 * Shannon entropy over a bucket distribution, normalised to 0–1.
 *
 * 1.0 = perfectly spread across buckets, 0.0 = everything in one bucket.
 * Used for both time and space because the question is the same in both:
 * did this come from many independent sources, or one source wearing hats?
 */
function normalisedEntropy(counts: number[]): number {
  const total = counts.reduce((a, b) => a + b, 0);
  if (total === 0 || counts.length <= 1) return 0;
  const h = -counts
    .filter((c) => c > 0)
    .map((c) => c / total)
    .reduce((sum, p) => sum + p * Math.log2(p), 0);
  return h / Math.log2(counts.length);
}

function bucketBy<T>(items: T[], key: (t: T) => string | null): number[] {
  const counts = new Map<string, number>();
  for (const item of items) {
    const k = key(item);
    // Unattributable items each count as their own bucket rather than merging
    // into one — merging would make missing data look like concentration.
    const bucket = k ?? `__anon_${counts.size}`;
    counts.set(bucket, (counts.get(bucket) ?? 0) + 1);
  }
  return [...counts.values()];
}

export function assessIntegrity(signals: CorroborationSignal[]): IntegrityReport {
  const flags: string[] = [];

  if (signals.length < 3) {
    // Too few to say anything. Do not penalise — most true reports start small.
    return {
      score: 1,
      flags: [],
      detail: {
        temporalDispersion: 1,
        geographicDispersion: 1,
        deviceDispersion: 1,
        distinctSpeakers: signals.length,
        speakerAssessable: false,
      },
    };
  }

  // Time, bucketed by hour. A real pattern trickles in; a brigade arrives at once.
  const temporalDispersion = normalisedEntropy(
    bucketBy(signals, (s) => new Date(s.at).toISOString().slice(0, 13)),
  );

  // Space, bucketed by the already-coarsened grid cell.
  const geographicDispersion = normalisedEntropy(
    bucketBy(signals, (s) => (s.coarse ? `${s.coarse.lat},${s.coarse.lon}` : null)),
  );

  // Devices use a coverage ratio, not entropy. Entropy is normalised by bucket
  // count, so "44 corroborations evenly spread across 3 burner phones" scores
  // a perfect 1.0 — which is exactly backwards. What matters for devices is how
  // many distinct ones exist relative to the number of claimed people.
  //
  // Time and place keep pure entropy, because real events legitimately
  // concentrate in both: one village, one evening. Devices do not have that
  // excuse at scale.
  //
  // Caveat kept deliberately gentle (weight 0.2): a shared handset is genuinely
  // common in rural India, where one phone may serve a whole household or
  // hamlet. Those corroborations still carry distinct voice prints, which is
  // why speaker distinctness — not device count — is the signal weighted hardest.
  const devices = signals.map((s) => s.deviceKey).filter((d): d is string => !!d);
  const deviceDispersion = devices.length > 0 ? new Set(devices).size / devices.length : 1;

  // Distinct speakers by voice print. One person recording forty times from
  // forty accounts is the cheapest attack, and the only one voice makes easy
  // to catch.
  const prints = signals.map((s) => s.voicePrint).filter((p): p is string => !!p);
  const distinctSpeakers = new Set(prints).size;

  // Coverage matters as much as the ratio itself. If most signals carry no
  // print, we have not measured distinctness — we have merely failed to.
  // Treating that as "all distinct" would hand a perfect score to any brigade
  // recorded before the printer exists (see src/lib/voiceprint — it is a null
  // implementation today, so this branch is currently the live one).
  const printCoverage = signals.length > 0 ? prints.length / signals.length : 0;
  const speakerAssessable = printCoverage >= 0.5;
  const speakerRatio = prints.length > 0 ? distinctSpeakers / prints.length : 0;

  if (temporalDispersion < 0.35) flags.push("arrived in a burst");
  if (geographicDispersion < 0.35) flags.push("concentrated in one location");
  if (deviceDispersion < 0.35) flags.push("concentrated on few devices");
  if (speakerAssessable && speakerRatio < 0.6) {
    flags.push("repeated speakers across accounts");
  }
  if (!speakerAssessable) {
    // Surfaced to the reader, not swallowed. A claim assessed without speaker
    // distinctness is a weaker claim, and saying so is the honest posture.
    flags.push("speaker distinctness not verified");
  }

  // Speaker distinctness is weighted hardest: geography and timing have benign
  // explanations (one village, one incident, one evening), but the same voice
  // on supposedly independent accounts does not.
  //
  // When it cannot be measured, its weight is redistributed across the signals
  // we did measure rather than being scored as a pass. A brigade still fails on
  // concentration; an organic pattern still scores well; neither gets credit
  // for a check that never ran.
  const weights = { temporal: 0.2, geographic: 0.2, device: 0.2, speaker: 0.4 };
  const measured =
    weights.temporal * temporalDispersion +
    weights.geographic * geographicDispersion +
    weights.device * deviceDispersion +
    (speakerAssessable ? weights.speaker * speakerRatio : 0);
  const totalWeight = speakerAssessable
    ? 1
    : weights.temporal + weights.geographic + weights.device;

  return {
    score: Math.max(0, Math.min(1, measured / totalWeight)),
    flags,
    detail: {
      temporalDispersion,
      geographicDispersion,
      deviceDispersion,
      distinctSpeakers,
      speakerAssessable,
    },
  };
}
