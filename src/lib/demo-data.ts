import { IncidentRecord, type IncidentCategory } from "@/lib/types";
import { STUB_RECORD } from "@/lib/structure/stub";
import type { CorroborationSignal } from "@/lib/integrity";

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

/** Corroborations arriving the way real ones do: spread over days and places. */
function organicSignals(n: number, districts: number): CorroborationSignal[] {
  return Array.from({ length: n }, (_, i) => ({
    at: new Date(Date.now() - (i * 7 + (i % 5)) * 3_600_000).toISOString(),
    coarse: { lat: 23.4 + (i % districts) * 0.31, lon: 84.1 + (i % districts) * 0.27 },
    deviceKey: `dev-${i}`,
    voicePrint: `vp-${i}`,
  }));
}

/**
 * A brigade: one evening, one place, a handful of devices, four speakers
 * wearing forty hats. Included in the demo precisely so the integrity discount
 * is visible working rather than merely asserted.
 */
function brigadedSignals(n: number): CorroborationSignal[] {
  return Array.from({ length: n }, (_, i) => ({
    at: new Date(Date.now() - 3_600_000 - i * 40_000).toISOString(),
    coarse: { lat: 28.61, lon: 77.21 },
    deviceKey: `burner-${i % 3}`,
    voicePrint: `vp-shared-${i % 4}`,
  }));
}

export function findDemoCluster(key: string) {
  return DEMO_CLUSTERS.find((c) => c.key === key);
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
    options: {
      signals: organicSignals(37, 4),
      documents: 3,
      attestations: [
        {
          competence: "legal" as const,
          fact: "Muster rolls for the period were inspected and match the claimants' job card numbers.",
          attestedAt: new Date(Date.now() - 12 * 86_400_000).toISOString(),
        },
      ],
    },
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
    options: { signals: organicSignals(14, 2), documents: 1 },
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
    options: { signals: organicSignals(9, 2) },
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
    options: { signals: organicSignals(1, 1) },
  },
  {
    // The attack case. 44 raw voices — more than any real cluster here — but
    // all from one grid cell within an hour, on 3 devices, in 4 voices. It
    // should rank below a 9-voice organic cluster and must never be briefable.
    key: "other::newdelhi::manufactured",
    records: many(44, {
      category: "other",
      districtName: "New Delhi",
      counterpartyName: "Coordinated campaign (demo)",
      amountClaimedPaise: 0,
      affected: { isSpeaker: true, count: 1 },
    }),
    filings: [],
    options: { signals: brigadedSignals(44) },
  },
];
