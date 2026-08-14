import { IncidentRecord } from "@/lib/types";

/**
 * Hand-written structuring of the MockAsr fixture.
 *
 * Used when ANTHROPIC_API_KEY is absent, so the routing and clustering stages
 * are exercisable with no keys at all. It is also the expected-output fixture
 * for testing the real structurer: if Claude's extraction of DEFAULT_FIXTURE
 * drifts from this, that is a regression worth looking at.
 *
 * Note what is deliberately absent: the speaker said "22 May" without a year,
 * so `occurredOn` is null and there is an open question, in Hinglish, ready to
 * be read back to them. A guessed year on a wage claim gets it rejected.
 */
export const STUB_RECORD: IncidentRecord = IncidentRecord.parse({
  category: "wage_denial",
  summary:
    "I worked on a pond-digging project under MGNREGA in Barwadih block, Latehar district. The work was completed and wages have not been paid for eleven weeks. I raised it with the Panchayat Sachiv three times and was told funds have not arrived. Fourteen other workers on the same project are unpaid.",
  occurredOn: null,
  ongoing: true,
  place: { state: "Jharkhand", district: "Latehar", locality: "Barwadih" },
  counterparty: {
    type: "government_office",
    name: "Gram Panchayat, Barwadih",
    designation: "Panchayat Sachiv",
  },
  affected: { isSpeaker: true, count: 15 },
  referenceIds: [{ kind: "job_card", value: "JH-14-002-0451-8821" }],
  statuteKeys: ["nrega.wages", "nrega.s3"],
  amountClaimedPaise: 1_400_000,
  openQuestions: [
    {
      field: "occurredOn",
      question: "Aapne 22 May bataya — kaunsa saal tha? 2026 ya usse pehle?",
    },
    {
      field: "referenceIds",
      question: "Muster roll number bhi hai aapke paas? Usse claim aur pakka ho jaayega.",
    },
  ],
});
