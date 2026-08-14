import { IncidentRecord } from "@/lib/types";

/**
 * Prototype scenarios.
 *
 * The point of these is that every interaction branch is reachable without a
 * microphone, an API key, or luck. Real ASR is non-deterministic — you cannot
 * walk someone through a flow when the transcript changes every run — so the
 * prototype speaks from fixtures and the pipeline is otherwise real: genuinely
 * sealed, genuinely matched, genuinely scored.
 *
 * Transcripts are code-mixed on purpose. Monolingual sample data would hide the
 * single hardest thing about Indian ASR and make the product look easier than
 * it is.
 */

export type ScenarioId =
  | "wage_delay"
  | "wage_delay_variant"
  | "health_centre"
  | "opinion"
  | "on_behalf";

export interface Scenario {
  id: ScenarioId;
  label: string;
  /** What this scenario is for, shown in the picker. */
  teaches: string;
  transcript: string;
  record: IncidentRecord;
}

const base = {
  ongoing: true,
  referenceIds: [],
  amountClaimedPaise: null,
  openQuestions: [],
};

export const SCENARIOS: Record<ScenarioId, Scenario> = {
  wage_delay: {
    id: "wage_delay",
    label: "Wage delay — Latehar",
    teaches: "Matches an existing pattern exactly. Counts as an independent voice.",
    transcript:
      "Mera naam nahi bataana chahta hoon. Main Latehar district ke Barwadih block mein rehta hoon. " +
      "Humne MGNREGA ke tehat kaam kiya tha, talab khudai ka kaam, 22 May ko humara kaam khatam hua. " +
      "Aaj tak paisa nahi aaya, gyarah hafte ho gaye. Mera job card number JH-14-002-0451-8821 hai. " +
      "Panchayat sachiv ko teen baar bola, wo bolte hain fund nahi aaya hai. " +
      "Humare saath chaudah aadmi the sab ka same haal hai. Lagbhag chaudah hazaar rupya baaki hai humara.",
    record: IncidentRecord.parse({
      ...base,
      category: "wage_denial",
      summary:
        "I worked on a pond-digging project under MGNREGA in Barwadih block, Latehar district. The work was completed and wages have not been paid for eleven weeks. I raised it with the Panchayat Sachiv three times and was told funds have not arrived. Fourteen other workers on the same project are unpaid.",
      occurredOn: null,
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
    }),
  },

  wage_delay_variant: {
    id: "wage_delay_variant",
    label: "Wage delay — same block, office named differently",
    teaches:
      "Same story, different spelling of the office. Partial match — counted, but flagged for review.",
    transcript:
      "Hum Barwadih ke hain, Latehar zila. Job card hai humara lekin paisa nahi mil raha. " +
      "Do mahine se zyada ho gaya. Barwadih Gram Panchayat wale bolte hain upar se aayega tab milega. " +
      "Hamare gaon mein aur bhi log hain jinko nahi mila.",
    record: IncidentRecord.parse({
      ...base,
      category: "wage_denial",
      summary:
        "I hold a job card in Barwadih, Latehar district. Wages have not been paid for over two months. The Barwadih Gram Panchayat says payment will come when funds are released from above. Others in my village are also unpaid.",
      occurredOn: null,
      place: { state: "Jharkhand", district: "Latehar", locality: "Barwadih" },
      counterparty: {
        type: "government_office",
        name: "Barwadih Gram Panchayat",
        designation: null,
      },
      affected: { isSpeaker: true, count: 4 },
      statuteKeys: ["nrega.wages"],
    }),
  },

  health_centre: {
    id: "health_centre",
    label: "Health centre — Nashik",
    teaches: "A genuine testimony that doesn't match. Becomes its own pattern, not a rejection.",
    transcript:
      "Mi Sinnar taluka madhe rahto, Nashik jilha. Aamchya primary health centre madhe doctor " +
      "nasto. Tin वेळा gelo, tinhi vela sangitla ki doctor Nashik la gela ahe. Mazhya aai la " +
      "raatri traas hot hota, aamhala khasgi dawakhanyat jaava lagla.",
    record: IncidentRecord.parse({
      ...base,
      category: "public_service_failure",
      summary:
        "I live in Sinnar taluka, Nashik district. The doctor is absent from our Primary Health Centre. I went three times and was told each time that the doctor had gone to Nashik. My mother was unwell at night and we had to go to a private clinic instead.",
      occurredOn: null,
      place: { state: "Maharashtra", district: "Nashik", locality: "Sinnar" },
      counterparty: {
        type: "government_office",
        name: "Primary Health Centre, Sinnar",
        designation: null,
      },
      affected: { isSpeaker: true, count: 2 },
      statuteKeys: [],
    }),
  },

  opinion: {
    id: "opinion",
    label: "An opinion, not a testimony",
    teaches:
      "Postable as a take. Can never corroborate or become fact — the core safety property.",
    transcript:
      "Mujhe lagta hai ki is sarkar ne gaon ke liye kuch nahi kiya. Sab log yahi bolte hain. " +
      "Poora system hi kharab ho chuka hai, kuch nahi badlega. Neta sab ek jaise hote hain.",
    record: IncidentRecord.parse({
      ...base,
      category: "other",
      summary:
        "The speaker expresses the view that the government has done nothing for villages and that the system will not change. No specific incident, date, place, or counterparty is described.",
      occurredOn: null,
      ongoing: false,
      place: { state: null, district: null, locality: null },
      counterparty: { type: "unknown", name: null, designation: null },
      affected: { isSpeaker: true, count: null },
      statuteKeys: [],
      openQuestions: [
        {
          field: "incident",
          question:
            "Aapke saath khud kya hua? Kis tareekh ko, kis jagah, kis daftar mein? Tabhi hum aage badha sakte hain.",
        },
      ],
    }),
  },

  on_behalf: {
    id: "on_behalf",
    label: "Reported for a neighbour",
    teaches:
      "Publishable and filable, but never an independent voice — or one person speaks for forty.",
    transcript:
      "Main apne padosi ke liye bol raha hoon, unko phone chalana nahi aata. Unka naam Ramdev " +
      "hai, Barwadih mein rehte hain. Unka bhi MGNREGA ka paisa nahi aaya hai do mahine se. " +
      "Unhone mujhse kaha ki main aapko bata doon.",
    record: IncidentRecord.parse({
      ...base,
      category: "wage_denial",
      summary:
        "Speaking on behalf of a neighbour who cannot use a phone. He lives in Barwadih and has not received MGNREGA wages for two months. He asked me to report this.",
      occurredOn: null,
      place: { state: "Jharkhand", district: "Latehar", locality: "Barwadih" },
      counterparty: {
        type: "government_office",
        name: "Gram Panchayat, Barwadih",
        designation: null,
      },
      affected: { isSpeaker: false, count: 1 },
      statuteKeys: ["nrega.wages"],
    }),
  },
};

export const SCENARIO_LIST = Object.values(SCENARIOS);

export function scenario(id: string | null | undefined): Scenario {
  return (id && SCENARIOS[id as ScenarioId]) || SCENARIOS.wage_delay;
}
