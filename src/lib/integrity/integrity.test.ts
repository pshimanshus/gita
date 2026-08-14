import { test } from "node:test";
import assert from "node:assert/strict";
import { assessIntegrity, type CorroborationSignal } from "./index";
import { effectiveVoices, qualifiesForBrief, standing, type EvidenceLadder } from "@/lib/claim";
import { rankClusters, summarise } from "@/lib/cluster";
import { DEMO_CLUSTERS } from "@/lib/demo-data";

/**
 * These are safety tests, not feature tests.
 *
 * The property under test is: manufactured corroboration must not be able to
 * buy standing, ranking, or a fact brief. If one of these fails, the platform
 * has become a machine for laundering consensus into truth, which is the
 * specific failure mode this whole design exists to prevent.
 */

function organic(n: number): CorroborationSignal[] {
  return Array.from({ length: n }, (_, i) => ({
    at: new Date(Date.now() - i * 7 * 3_600_000).toISOString(),
    coarse: { lat: 23.4 + (i % 4) * 0.31, lon: 84.1 + (i % 4) * 0.27 },
    deviceKey: `dev-${i}`,
    voicePrint: `vp-${i}`,
  }));
}

function brigade(n: number): CorroborationSignal[] {
  return Array.from({ length: n }, (_, i) => ({
    at: new Date(Date.now() - i * 40_000).toISOString(),
    coarse: { lat: 28.61, lon: 77.21 },
    deviceKey: `burner-${i % 3}`,
    voicePrint: `vp-shared-${i % 4}`,
  }));
}

const ladder = (over: Partial<EvidenceLadder> = {}): EvidenceLadder => ({
  voices: 10,
  distinctDistricts: 4,
  distinctDays: 7,
  attestations: [],
  documents: 0,
  officialResponses: 0,
  unansweredDays: null,
  integrity: 1,
  speakerVerified: true,
  ...over,
});

test("organic corroboration keeps full integrity", () => {
  const r = assessIntegrity(organic(30));
  assert.ok(r.score > 0.9, `expected >0.9, got ${r.score}`);
  assert.deepEqual(r.flags, []);
});

test("brigaded corroboration is heavily discounted and flagged", () => {
  const r = assessIntegrity(brigade(44));
  assert.ok(r.score < 0.5, `expected <0.5, got ${r.score}`);
  assert.ok(r.flags.includes("repeated speakers across accounts"));
  assert.ok(r.flags.includes("concentrated on few devices"));
});

test("few devices for many voices is caught even when evenly used", () => {
  // Regression: normalised entropy scored "44 reports evenly across 3 phones"
  // as perfectly dispersed, because it normalises by bucket count.
  const r = assessIntegrity(brigade(44));
  assert.ok(r.detail.deviceDispersion < 0.2, `got ${r.detail.deviceDispersion}`);
});

test("missing voice prints are treated as unknown, never as distinct", () => {
  // The live state today: src/lib/voiceprint is a null implementation, so no
  // signal carries a print. The danger is scoring that as "all distinct
  // speakers" and handing a brigade a clean bill of health.
  const noPrints = brigade(40).map((s) => ({ ...s, voicePrint: null }));
  const r = assessIntegrity(noPrints);

  assert.equal(r.detail.speakerAssessable, false);
  assert.ok(r.flags.includes("speaker distinctness not verified"));
  // Must not claim repeated speakers either — we did not measure it.
  assert.ok(!r.flags.includes("repeated speakers across accounts"));
  // Still fails on concentration alone.
  assert.ok(r.score < 0.5, `expected <0.5 from concentration alone, got ${r.score}`);
});

test("an organic pattern without voice prints still scores well but is flagged", () => {
  const noPrints = organic(30).map((s) => ({ ...s, voicePrint: null }));
  const r = assessIntegrity(noPrints);

  assert.ok(r.score > 0.9, `got ${r.score}`);
  assert.equal(r.detail.speakerAssessable, false);
  assert.ok(r.flags.includes("speaker distinctness not verified"));
});

test("small samples are not penalised", () => {
  // Most true reports start with one or two voices. Suspicion must not be the
  // default posture toward a person who is simply early.
  assert.equal(assessIntegrity(brigade(2)).score, 1);
});

test("integrity discount flows through to effective voices", () => {
  const clean = effectiveVoices(ladder({ voices: 20, integrity: 1 }));
  const dirty = effectiveVoices(ladder({ voices: 20, integrity: 0.25 }));
  assert.ok(dirty < clean / 3, `${dirty} should be far below ${clean}`);
});

test("volume alone cannot reach a fact brief", () => {
  // 500 voices, no documents. Standing must stop at corroborated.
  const l = ladder({ voices: 500, documents: 0, unansweredDays: 200 });
  assert.equal(standing(l), "corroborated");
  assert.equal(qualifiesForBrief(l), false);
});

test("established requires documents, corroboration, and official silence", () => {
  const l = ladder({ voices: 10, documents: 2, unansweredDays: 74 });
  assert.equal(standing(l), "established");
  assert.equal(qualifiesForBrief(l), true);

  // Remove the silence: an authority that answered means we no longer get to
  // treat non-rebuttal as evidence.
  assert.equal(standing(ladder({ voices: 10, documents: 2, unansweredDays: null })), "documented");
});

test("contested claims never qualify for a brief", () => {
  const l = ladder({ voices: 50, documents: 5, unansweredDays: 90 });
  assert.equal(standing(l, true), "contested");
  assert.equal(qualifiesForBrief(l, true), false);
});

test("low integrity blocks a brief even when other evidence is strong", () => {
  const l = ladder({ voices: 50, documents: 5, unansweredDays: 90, integrity: 0.4 });
  assert.equal(qualifiesForBrief(l), false);
});

test("a brigade outranks nothing: 44 fake voices lose to 9 real ones", () => {
  const clusters = DEMO_CLUSTERS.map(({ key, records, filings, options }) =>
    summarise(key, records, filings, options),
  );
  const ranked = rankClusters(clusters, null);
  const fake = ranked.findIndex((c) => c.key.includes("manufactured"));
  const realSmall = ranked.findIndex((c) => c.key.includes("nashik"));

  assert.ok(fake > realSmall, "brigaded cluster must rank below the smaller organic one");
  assert.equal(ranked[fake].briefable, false);
});
