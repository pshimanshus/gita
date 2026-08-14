import { z } from "zod";

/**
 * Core domain schemas.
 *
 * Everything crossing a boundary — LLM output, API input, vendor response —
 * is validated against one of these. Nothing is trusted on shape alone.
 */

/** BCP-47. Never default to Hindi; the speaker's language is data, not a fallback. */
export const LanguageCode = z.enum([
  "hi-IN",
  "bn-IN",
  "mr-IN",
  "te-IN",
  "ta-IN",
  "gu-IN",
  "kn-IN",
  "ml-IN",
  "pa-IN",
  "or-IN",
  "as-IN",
  "ur-IN",
  "en-IN",
]);
export type LanguageCode = z.infer<typeof LanguageCode>;

/**
 * The two object types on the platform, and the line between them.
 *
 * People must be able to speak about anything — a social issue, a policy, a
 * politician. Refusing opinion would make this a complaint box rather than a
 * public square. But opinion and testimony obey different physics:
 *
 *   testimony — "this happened to me". Sealed. Corroborable. Can reach fact
 *               standing and appear in a published brief.
 *   take      — "I think X about Y". Never sealed as evidence, never rides the
 *               corroboration engine, never becomes a fact.
 *
 * This split is the load-bearing safety property of the whole system. If takes
 * could be corroborated, then 500 people agreeing about a community would
 * manufacture a "fact", and we would have built a machine for laundering
 * consensus into truth. Corroboration only means something when what is being
 * corroborated is a first-person account of a specific event.
 */
export const PostKind = z.enum(["testimony", "take"]);
export type PostKind = z.infer<typeof PostKind>;

export const IncidentCategory = z.enum([
  "wage_denial",
  "entitlement_denial",
  "land_forest_rights",
  "public_service_failure",
  "hate_crime_experienced",
  "custodial_violence",
  "workplace_safety",
  "other",
]);
export type IncidentCategory = z.infer<typeof IncidentCategory>;

export const CounterpartyType = z.enum([
  "government_office",
  "official",
  "contractor",
  "employer",
  "private_individual",
  "unknown",
]);

/**
 * The structured form of a spoken account.
 *
 * Produced by src/lib/structure. Every field the speaker did not supply stays
 * null and generates an entry in `openQuestions` — the model asks, it does not
 * invent. See CLAUDE.md non-negotiable #7.
 */
export const IncidentRecord = z.object({
  category: IncidentCategory,

  /** Neutral first-person restatement. Not a summary of the speaker's mood. */
  summary: z.string().min(20).max(1200),

  /** ISO date (YYYY-MM-DD). Null when the speaker did not give one. */
  occurredOn: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "must be YYYY-MM-DD")
    .nullable(),

  /** True when the account describes an ongoing condition, not a single event. */
  ongoing: z.boolean(),

  place: z.object({
    state: z.string().nullable(),
    district: z.string().nullable(),
    /** Village, ward, block, or named location as the speaker said it. */
    locality: z.string().nullable(),
  }),

  counterparty: z.object({
    type: CounterpartyType,
    /** Office or person named by the speaker. Never inferred from category. */
    name: z.string().nullable(),
    designation: z.string().nullable(),
  }),

  affected: z.object({
    /** False means the speaker is reporting on someone else's behalf. */
    isSpeaker: z.boolean(),
    /** Headcount if the speaker gave one. */
    count: z.number().int().positive().nullable(),
  }),

  /** Job card no., ration card no., claim no. — whatever anchors the entitlement. */
  referenceIds: z.array(z.object({ kind: z.string(), value: z.string() })),

  /** Keys into src/lib/law. NEVER free-text section numbers. */
  statuteKeys: z.array(z.string()),

  /** Amounts in paise. Integers only. */
  amountClaimedPaise: z.number().int().nonnegative().nullable(),

  /** What the model could not determine, phrased as a question to ask aloud. */
  openQuestions: z.array(
    z.object({
      field: z.string(),
      /** In the speaker's language — this gets read back to them as audio. */
      question: z.string(),
    }),
  ),
});
export type IncidentRecord = z.infer<typeof IncidentRecord>;

/**
 * Publishability gate — CLAUDE.md non-negotiable #4.
 *
 * A testimony reaches the public feed only if it is first-person and specific:
 * a place, a counterparty, and either a date or an explicit ongoing condition.
 * Generalised claims about a group cannot satisfy this and so cannot publish.
 * This is the primary structural defence against hate speech.
 */
export function checkPublishable(record: IncidentRecord): {
  publishable: boolean;
  reasons: string[];
} {
  const reasons: string[] = [];

  if (!record.affected.isSpeaker) {
    reasons.push(
      "Third-party reports can be filed but not published. The person affected must speak.",
    );
  }
  if (!record.occurredOn && !record.ongoing) {
    reasons.push("Needs a date, or an explicit statement that this is ongoing.");
  }
  if (!record.place.district && !record.place.locality) {
    reasons.push("Needs a place — at minimum a district.");
  }
  if (record.counterparty.type === "unknown" && !record.counterparty.name) {
    reasons.push("Needs a specific office, employer, or person being complained about.");
  }

  return { publishable: reasons.length === 0, reasons };
}

/** Result of sealing raw audio. The evidentiary spine. */
export const Seal = z.object({
  /** SHA-256 over the raw bytes, hex. */
  audioHash: z.string().length(64),
  byteLength: z.number().int().positive(),
  mimeType: z.string(),
  /** Client capture time, ISO 8601 UTC. Attacker-controlled; kept for comparison. */
  capturedAt: z.string(),
  /** Server receive time, ISO 8601 UTC. This is the one we trust. */
  sealedAt: z.string(),
  /** Coarsened to ~1km before storage. Precise coordinates deanonymise villages. */
  coarseLocation: z
    .object({ lat: z.number(), lon: z.number() })
    .nullable(),
});
export type Seal = z.infer<typeof Seal>;

export const Transcript = z.object({
  text: z.string(),
  language: LanguageCode,
  /** Vendor id, e.g. "sarvam:saaras-v3". Recorded so we can re-run on upgrade. */
  provider: z.string(),
  confidence: z.number().min(0).max(1).nullable(),
  durationSeconds: z.number().nonnegative(),
});
export type Transcript = z.infer<typeof Transcript>;
