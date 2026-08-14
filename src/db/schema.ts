import {
  pgTable,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";

/**
 * Schema notes that are policy, not preference:
 *
 * - `testimony` has no user_id and no phone number. Anonymity is the default,
 *   not a setting (CLAUDE.md #5). Identity, when it exists at all, hangs off a
 *   rotating device key we cannot reverse to a person.
 * - The sealed original and the published copy are separate rows in separate
 *   tables with separate lifecycles. Taking down a post must never destroy the
 *   speaker's evidence.
 * - Nothing here stores exact coordinates. See seal/coarsenLocation.
 */

export const testimony = pgTable(
  "testimony",
  {
    id: text("id").primaryKey(),

    /** SHA-256 of the raw audio. The evidentiary spine; immutable. */
    audioHash: text("audio_hash").notNull(),
    audioUri: text("audio_uri").notNull(),
    byteLength: integer("byte_length").notNull(),
    mimeType: text("mime_type").notNull(),
    capturedAt: timestamp("captured_at", { withTimezone: true }).notNull(),
    sealedAt: timestamp("sealed_at", { withTimezone: true }).notNull(),

    coarseLat: text("coarse_lat"),
    coarseLon: text("coarse_lon"),

    /** Opaque, rotating, not reversible to a person. Null for fully anonymous. */
    deviceKey: text("device_key"),

    transcriptText: text("transcript_text"),
    transcriptLanguage: text("transcript_language"),
    transcriptProvider: text("transcript_provider"),

    /** Validated IncidentRecord. Null until structuring succeeds. */
    incident: jsonb("incident"),

    clusterKey: text("cluster_key"),

    status: text("status").notNull().default("sealed"),
  },
  (t) => [
    uniqueIndex("testimony_audio_hash_idx").on(t.audioHash),
    index("testimony_cluster_idx").on(t.clusterKey),
  ],
);

/**
 * The published copy. Separate row, separate lifecycle.
 *
 * `audioUri` here points at the pitch/formant-transformed version, never the
 * sealed original. Withdrawing or taking down a publication deletes rows here
 * and leaves `testimony` untouched.
 */
export const publication = pgTable(
  "publication",
  {
    id: text("id").primaryKey(),
    testimonyId: text("testimony_id")
      .notNull()
      .references(() => testimony.id),
    /** Voice-anonymised audio. NEVER the sealed original. */
    audioUri: text("audio_uri").notNull(),
    publishedAt: timestamp("published_at", { withTimezone: true }).notNull().defaultNow(),
    withdrawnAt: timestamp("withdrawn_at", { withTimezone: true }),
    /** Set when removed under a legal order; the sealed original survives. */
    takedownRef: text("takedown_ref"),
  },
  (t) => [index("publication_testimony_idx").on(t.testimonyId)],
);

/** Corroboration — "this happened to me too". The only social signal we count. */
export const corroboration = pgTable(
  "corroboration",
  {
    id: text("id").primaryKey(),
    testimonyId: text("testimony_id")
      .notNull()
      .references(() => testimony.id),
    /** Optional: a corroborator may attach their own sealed testimony. */
    byTestimonyId: text("by_testimony_id").references(() => testimony.id),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("corroboration_testimony_idx").on(t.testimonyId)],
);

export const filing = pgTable(
  "filing",
  {
    id: text("id").primaryKey(),
    testimonyId: text("testimony_id")
      .notNull()
      .references(() => testimony.id),
    kind: text("kind").notNull(),
    draft: jsonb("draft").notNull(),

    /** self_service | assisted | saathi */
    mode: text("mode").notNull(),
    /** Set only when a human confirms submission. There is no auto-submit. */
    submittedAt: timestamp("submitted_at", { withTimezone: true }),
    submittedBySaathiId: text("submitted_by_saathi_id").references(() => saathi.id),
    /** Government registration number, once the human has one. */
    registrationNumber: text("registration_number"),

    respondedAt: timestamp("responded_at", { withTimezone: true }),
    responseSummary: text("response_summary"),
  },
  (t) => [index("filing_testimony_idx").on(t.testimonyId)],
);

/**
 * Case thread events, including non-events.
 *
 * Silence is logged as a first-class entry ("Day 42, no reply from the BDO
 * office"). No existing system records the most common outcome in Indian
 * grievance redressal, and recording it is most of the leverage.
 */
export const caseEvent = pgTable(
  "case_event",
  {
    id: text("id").primaryKey(),
    testimonyId: text("testimony_id")
      .notNull()
      .references(() => testimony.id),
    kind: text("kind").notNull(), // filed | acknowledged | hearing | transferred | silence | resolved
    note: text("note"),
    occurredAt: timestamp("occurred_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("case_event_testimony_idx").on(t.testimonyId)],
);

/** The trained local defender. The load-bearing role; see CONCEPT.md §4. */
export const saathi = pgTable("saathi", {
  id: text("id").primaryKey(),
  displayName: text("display_name").notNull(),
  district: text("district").notNull(),
  state: text("state").notNull(),
  languages: jsonb("languages").notNull(),
  active: boolean("active").notNull().default(true),
  /** Standing is completed filings, never audience size. */
  filingsCompleted: integer("filings_completed").notNull().default(0),
  trainedAt: timestamp("trained_at", { withTimezone: true }),
});
