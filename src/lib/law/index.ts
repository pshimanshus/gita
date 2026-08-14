import type { IncidentCategory } from "@/lib/types";

/**
 * The curated statute table.
 *
 * CLAUDE.md non-negotiable #7: this file is the ONLY source of statute citations
 * in the product. An LLM may select entries from here by key. An LLM may never
 * emit a section number from memory — model recall of Indian statute is exactly
 * accurate enough to be dangerous.
 *
 * ┌──────────────────────────────────────────────────────────────────────┐
 * │ EVERY ENTRY IS `unverified` UNTIL A LAWYER SIGNS OFF.                │
 * │ Entries below were drafted from general knowledge and MUST be        │
 * │ checked against bare acts before anything here reaches a real filing.│
 * │ `reviewStatus` is enforced at runtime — see assertFilingReady().     │
 * └──────────────────────────────────────────────────────────────────────┘
 */

export type ReviewStatus = "unverified" | "verified";

export interface Statute {
  key: string;
  act: string;
  year: number;
  section: string;
  /** Plain-language gloss, written to be read aloud to a non-lawyer. */
  plain: string;
  /** Which incident categories this is a candidate for. */
  categories: IncidentCategory[];
  /** Statutory clock in days, where the act sets one. */
  deadlineDays?: number;
  reviewStatus: ReviewStatus;
}

export const STATUTES: Record<string, Statute> = {
  "rti.s6": {
    key: "rti.s6",
    act: "Right to Information Act",
    year: 2005,
    section: "6(1)",
    plain:
      "You may request information from any public authority in writing, in English, Hindi, or the official language of the area.",
    categories: ["public_service_failure", "entitlement_denial", "wage_denial", "other"],
    reviewStatus: "unverified",
  },
  "rti.s7": {
    key: "rti.s7",
    act: "Right to Information Act",
    year: 2005,
    section: "7(1)",
    plain:
      "The public authority must reply within 30 days. Where the request concerns the life or liberty of a person, it must reply within 48 hours.",
    categories: ["public_service_failure", "entitlement_denial", "other"],
    deadlineDays: 30,
    reviewStatus: "unverified",
  },
  "rti.s19.1": {
    key: "rti.s19.1",
    act: "Right to Information Act",
    year: 2005,
    section: "19(1)",
    plain:
      "If you get no reply, or an unsatisfactory one, you may file a first appeal within 30 days.",
    categories: ["public_service_failure", "entitlement_denial", "other"],
    deadlineDays: 30,
    reviewStatus: "unverified",
  },
  "nrega.s3": {
    key: "nrega.s3",
    act: "Mahatma Gandhi National Rural Employment Guarantee Act",
    year: 2005,
    section: "3(1)",
    plain:
      "Every rural household whose adult members volunteer for unskilled manual work is guaranteed at least 100 days of employment in a financial year.",
    categories: ["wage_denial", "entitlement_denial"],
    reviewStatus: "unverified",
  },
  "nrega.wages": {
    key: "nrega.wages",
    act: "Mahatma Gandhi National Rural Employment Guarantee Act",
    year: 2005,
    section: "Schedule II — payment of wages",
    plain:
      "Wages are payable within a fortnight of the work being done, with compensation for delay beyond that period.",
    categories: ["wage_denial"],
    deadlineDays: 15,
    reviewStatus: "unverified",
  },
  "fra.s3": {
    key: "fra.s3",
    act: "Scheduled Tribes and Other Traditional Forest Dwellers (Recognition of Forest Rights) Act",
    year: 2006,
    section: "3(1)",
    plain:
      "Forest-dwelling Scheduled Tribes and other traditional forest dwellers hold rights to hold and live in forest land, to use minor forest produce, and to community resources.",
    categories: ["land_forest_rights"],
    reviewStatus: "unverified",
  },
  "fra.s6": {
    key: "fra.s6",
    act: "Scheduled Tribes and Other Traditional Forest Dwellers (Recognition of Forest Rights) Act",
    year: 2006,
    section: "6",
    plain:
      "The Gram Sabha is the authority that begins the determination of forest rights claims. Rejection without a Gram Sabha hearing is challengeable.",
    categories: ["land_forest_rights"],
    reviewStatus: "unverified",
  },
  "poa.s3.1.r": {
    key: "poa.s3.1.r",
    act: "Scheduled Castes and Scheduled Tribes (Prevention of Atrocities) Act",
    year: 1989,
    section: "3(1)(r)",
    plain:
      "Intentionally insulting or intimidating a member of a Scheduled Caste or Scheduled Tribe with intent to humiliate, in a place within public view, is an offence.",
    categories: ["hate_crime_experienced"],
    reviewStatus: "unverified",
  },
};

export function statute(key: string): Statute | undefined {
  return STATUTES[key];
}

/** Candidate statutes for a category — the menu the model chooses from. */
export function statutesForCategory(category: IncidentCategory): Statute[] {
  return Object.values(STATUTES).filter((s) => s.categories.includes(category));
}

/**
 * Hard gate before any draft is presented as filing-ready.
 *
 * Unverified statutes may appear in the app clearly marked as drafts for the
 * speaker's own reading. They may not be printed onto something a person is
 * told to submit.
 */
export function assertFilingReady(keys: string[]): void {
  const unknown = keys.filter((k) => !STATUTES[k]);
  if (unknown.length) {
    throw new Error(`Unknown statute keys (never accept free-text citations): ${unknown.join(", ")}`);
  }
  const unverified = keys.filter((k) => STATUTES[k].reviewStatus !== "verified");
  if (unverified.length) {
    throw new Error(
      `Statutes pending legal review, cannot mark filing-ready: ${unverified.join(", ")}`,
    );
  }
}
