import { z } from "zod";
import { STATUTES, statute } from "@/lib/law";
import type { IncidentRecord } from "@/lib/types";

/**
 * IncidentRecord -> the actual paper.
 *
 * This is the routing layer: the structured account becomes the specific filing
 * the specific counterparty accepts, pre-filled, in the language that office
 * demands — while the speaker's original stays in their own language forever.
 *
 * ── READ THIS BEFORE ADDING A SUBMIT BUTTON ──────────────────────────────────
 * There is NO third-party API for RTI Online, CPGRAMS, or e-FIR. See
 * FEASIBILITY.md §3. Every route below ends with a human submitting something.
 * The `automated` field is typed as `false` and is not a placeholder for a
 * capability we are waiting on — it is a statement about Indian e-governance.
 * (CLAUDE.md non-negotiable #6.)
 * ─────────────────────────────────────────────────────────────────────────────
 */

export const FilingKind = z.enum([
  "rti_request",
  "cpgrams_grievance",
  "nrega_complaint",
  "labour_commissioner",
  "fra_claim_appeal",
  "nhrc_complaint",
]);
export type FilingKind = z.infer<typeof FilingKind>;

/** How a completed draft actually reaches the government. Never "automatically". */
export const SubmissionPath = z.object({
  mode: z.enum([
    "self_service", // free: we hand them the paper and the steps
    "assisted", // paid: our operator files it for them
    "saathi", // paid: a trained local agent files and follows up in person
  ]),
  automated: z.literal(false),
  portal: z.string().nullable(),
  feePaise: z.number().int().nonnegative(),
  steps: z.array(z.string()),
});
export type SubmissionPath = z.infer<typeof SubmissionPath>;

export interface FilingDraft {
  kind: FilingKind;
  /** Language the receiving office requires — usually not the speaker's. */
  draftLanguage: "en-IN" | "hi-IN";
  recipient: string;
  subject: string;
  body: string;
  citations: { section: string; act: string; plain: string }[];
  submission: SubmissionPath;
  /** Statutory clock, where one exists, from the day of submission. */
  responseDueDays: number | null;
  /**
   * False whenever any cited statute is still pending legal review.
   * Gates the "ready to submit" affordance in the UI. See law/assertFilingReady.
   */
  legallyReviewed: boolean;
}

/** Which filings are worth offering for this record, best first. */
export function suggestFilings(record: IncidentRecord): FilingKind[] {
  switch (record.category) {
    case "wage_denial":
      return ["nrega_complaint", "rti_request", "labour_commissioner"];
    case "entitlement_denial":
      return ["cpgrams_grievance", "rti_request"];
    case "land_forest_rights":
      return ["fra_claim_appeal", "rti_request"];
    case "public_service_failure":
      return ["cpgrams_grievance", "rti_request"];
    case "hate_crime_experienced":
    case "custodial_violence":
      return ["nhrc_complaint"];
    default:
      return ["rti_request", "cpgrams_grievance"];
  }
}

const SUBMISSION: Record<FilingKind, Omit<SubmissionPath, "mode">> = {
  rti_request: {
    automated: false,
    portal: "https://rtionline.gov.in",
    feePaise: 1000, // ₹10 statutory fee; waived for BPL applicants.
    steps: [
      "Open rtionline.gov.in and register with a mobile number",
      "Paste the request text below into the application field",
      "Pay ₹10 by UPI, or attach a BPL certificate for exemption",
      "Save the registration number — it is how the reply is tracked",
    ],
  },
  cpgrams_grievance: {
    automated: false,
    portal: "https://pgportal.gov.in",
    feePaise: 0,
    steps: [
      "Open pgportal.gov.in and lodge a public grievance",
      "Select the ministry or state department named below",
      "Paste the grievance text and note the registration number",
    ],
  },
  nrega_complaint: {
    automated: false,
    portal: null,
    feePaise: 0,
    steps: [
      "Submit to the Programme Officer at the Block office, in writing",
      "Insist on a dated receiving stamp on your copy — this is the proof that starts the clock",
      "If refused, send the same letter by registered post and keep the receipt",
    ],
  },
  labour_commissioner: {
    automated: false,
    portal: null,
    feePaise: 0,
    steps: [
      "Submit to the office of the Labour Commissioner with jurisdiction over the workplace",
      "Keep a stamped copy",
    ],
  },
  fra_claim_appeal: {
    automated: false,
    portal: null,
    feePaise: 0,
    steps: [
      "File before the Sub-Divisional Level Committee",
      "Attach the Gram Sabha resolution if one exists",
    ],
  },
  nhrc_complaint: {
    automated: false,
    portal: "https://hrcnet.nic.in",
    feePaise: 0,
    steps: [
      "File at hrcnet.nic.in, or by post to the National Human Rights Commission",
      "A complaint may be filed by the victim or by any person on their behalf",
    ],
  },
};

const RECIPIENT: Record<FilingKind, (r: IncidentRecord) => string> = {
  rti_request: (r) =>
    `The Public Information Officer, ${r.counterparty.name ?? "[office to be named]"}, ${r.place.district ?? "[district]"}, ${r.place.state ?? "[state]"}`,
  cpgrams_grievance: (r) => `Grievance Officer, ${r.counterparty.name ?? "[department]"}`,
  nrega_complaint: (r) =>
    `The Programme Officer, MGNREGA, Block Office, ${r.place.locality ?? "[block]"}, District ${r.place.district ?? "[district]"}`,
  labour_commissioner: (r) => `The Labour Commissioner, ${r.place.district ?? "[district]"}`,
  fra_claim_appeal: (r) =>
    `The Sub-Divisional Level Committee (Forest Rights), ${r.place.district ?? "[district]"}`,
  nhrc_complaint: () => "The National Human Rights Commission, New Delhi",
};

export function buildFiling(
  record: IncidentRecord,
  kind: FilingKind,
  mode: SubmissionPath["mode"] = "self_service",
): FilingDraft {
  const cited = record.statuteKeys.map(statute).filter((s): s is NonNullable<typeof s> => !!s);

  return {
    kind,
    draftLanguage: kind === "nrega_complaint" ? "hi-IN" : "en-IN",
    recipient: RECIPIENT[kind](record),
    subject: subjectFor(record, kind),
    body: bodyFor(record, kind),
    citations: cited.map((s) => ({ section: s.section, act: `${s.act}, ${s.year}`, plain: s.plain })),
    submission: SubmissionPath.parse({ mode, ...SUBMISSION[kind] }),
    responseDueDays: cited.find((s) => s.deadlineDays)?.deadlineDays ?? null,
    legallyReviewed: cited.length > 0 && cited.every((s) => s.reviewStatus === "verified"),
  };
}

function subjectFor(record: IncidentRecord, kind: FilingKind): string {
  const where = [record.place.locality, record.place.district].filter(Boolean).join(", ");
  switch (kind) {
    case "rti_request":
      return `Request for information under the Right to Information Act, 2005 — ${where || "records"}`;
    case "nrega_complaint":
      return `Non-payment of wages under MGNREGA — ${where}`;
    default:
      return `Grievance — ${where || "see details"}`;
  }
}

function bodyFor(record: IncidentRecord, kind: FilingKind): string {
  const when = record.occurredOn
    ? `on ${record.occurredOn}`
    : record.ongoing
      ? "on an ongoing basis"
      : "[date to be supplied]";

  const refs = record.referenceIds.map((r) => `${r.kind}: ${r.value}`).join("; ");
  const amount =
    record.amountClaimedPaise !== null
      ? `The amount outstanding is approximately ₹${(record.amountClaimedPaise / 100).toLocaleString("en-IN")}.`
      : "";
  const others =
    record.affected.count && record.affected.count > 1
      ? `${record.affected.count} people are affected by the same facts.`
      : "";

  const facts = [record.summary, `This occurred ${when}.`, refs && `Reference — ${refs}.`, amount, others]
    .filter(Boolean)
    .join(" ");

  if (kind === "rti_request") {
    // An RTI is questions, not a narrative. This is the single most common
    // reason applications get rejected: people write a complaint instead.
    return [
      "Under Section 6 of the Right to Information Act, 2005, I request the following information:",
      "",
      "1. The current status of the matter described below, with dates of every action taken.",
      "2. Copies of all file notings, orders, and correspondence relating to it.",
      "3. The name and designation of the officer responsible for the delay or decision.",
      "4. The sanctioned timeline within which this matter ought to have been disposed of.",
      "",
      `Context: ${facts}`,
    ].join("\n");
  }

  return [facts, "", "I request that this matter be investigated and redressed, and that I be informed of the action taken."].join(
    "\n",
  );
}

/** Cost of the paid tiers, in paise. Free tier is always a real option. */
export const PRICING = {
  self_service: 0,
  assisted: 19900, // ₹199 — an operator files it and sends you the receipt
  saathi: 49900, // ₹499 — a local agent files, follows up, and escalates
} as const satisfies Record<SubmissionPath["mode"], number>;

export { STATUTES };
