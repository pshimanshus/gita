import type { IncidentRecord } from "@/lib/types";
import { scenario, type ScenarioId } from "@/lib/demo/scenarios";

/**
 * Hand-written structuring of the scenario fixtures.
 *
 * Used when ANTHROPIC_API_KEY is absent, so clustering, corroboration matching,
 * the evidence ladder, and routing are all exercisable with no keys at all.
 *
 * These are also the expected-output fixtures for the real structurer: if
 * Claude's extraction of a scenario transcript drifts from the record here,
 * that is a regression worth looking at. Note what is deliberately absent in
 * `wage_delay` — the speaker said "22 May" with no year, so `occurredOn` stays
 * null and an open question is raised instead. A guessed year on a wage claim
 * gets the claim rejected.
 */
export function stubRecord(scenarioId?: ScenarioId | null): IncidentRecord {
  return scenario(scenarioId).record;
}

export const STUB_RECORD: IncidentRecord = stubRecord("wage_delay");
