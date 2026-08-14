import { IncidentRecord, type IncidentCategory } from "@/lib/types";
import { STUB_RECORD } from "@/lib/structure/stub";

/**
 * Demo clusters for the feed.
 *
 * Fabricated, but shaped like the real thing: one large wage cluster where many
 * people report the same block office, a mid-size entitlement cluster, and a
 * single-voice report that has not found its pattern yet. The ranking function
 * running over this is real — only the rows are fake.
 */

type Seed = Omit<Partial<IncidentRecord>, "place" | "counterparty"> & {
  category: IncidentCategory;
  districtName: string;
  counterpartyName: string;
};

function record(seed: Seed): IncidentRecord {
  const { districtName, counterpartyName, ...rest } = seed;
  return IncidentRecord.parse({
    ...STUB_RECORD,
    ...rest,
    place: { state: null, district: districtName, locality: null },
    counterparty: { type: "government_office", name: counterpartyName, designation: null },
  });
}

function many(n: number, seed: Seed): IncidentRecord[] {
  return Array.from({ length: n }, () => record(seed));
}

function filings(count: number, oldestDaysAgo: number) {
  return Array.from({ length: count }, (_, i) => ({
    submittedAt: new Date(Date.now() - (oldestDaysAgo - i * 3) * 86_400_000).toISOString(),
    respondedAt: null,
  }));
}

export const DEMO_CLUSTERS = [
  {
    key: "wage_denial::latehar::grampanchayatbarwadih",
    records: many(37, {
      category: "wage_denial",
      districtName: "Latehar",
      counterpartyName: "Gram Panchayat, Barwadih",
      amountClaimedPaise: 1_400_000,
      affected: { isSpeaker: true, count: 3 },
    }),
    filings: filings(12, 74),
  },
  {
    key: "entitlement_denial::barpeta::circleoffice",
    records: many(14, {
      category: "entitlement_denial",
      districtName: "Barpeta",
      counterpartyName: "Circle Office, Barpeta",
      amountClaimedPaise: 0,
      affected: { isSpeaker: true, count: 4 },
    }),
    filings: filings(6, 41),
  },
  {
    key: "public_service_failure::nashik::phc",
    records: many(9, {
      category: "public_service_failure",
      districtName: "Nashik",
      counterpartyName: "Primary Health Centre, Sinnar",
      amountClaimedPaise: 0,
      affected: { isSpeaker: true, count: 1 },
    }),
    filings: filings(3, 18),
  },
  {
    key: "land_forest_rights::gadchiroli::sdlc",
    records: many(1, {
      category: "land_forest_rights",
      districtName: "Gadchiroli",
      counterpartyName: "Sub-Divisional Level Committee",
      amountClaimedPaise: 0,
      affected: { isSpeaker: true, count: 6 },
    }),
    filings: [],
  },
];
