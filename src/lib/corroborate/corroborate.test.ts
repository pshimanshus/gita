import { test } from "node:test";
import assert from "node:assert/strict";
import { canCorroborate, corroborate } from "./index";
import { STUB_RECORD } from "@/lib/structure/stub";
import type { PipelineResult } from "@/lib/pipeline";
import { IncidentRecord } from "@/lib/types";

/**
 * Safety tests for the corroboration flow.
 *
 * The property under test: you cannot become an independent voice on a pattern
 * by asserting agreement. Only an account that independently describes the same
 * thing counts, and only if you lived it yourself.
 */

function record(over: Partial<IncidentRecord> = {}): IncidentRecord {
  return IncidentRecord.parse({ ...STUB_RECORD, ...over });
}

function pipelineResult(incident: IncidentRecord): PipelineResult {
  return {
    id: "test",
    seal: {
      audioHash: "a".repeat(64),
      byteLength: 1024,
      mimeType: "audio/webm",
      capturedAt: new Date().toISOString(),
      sealedAt: new Date().toISOString(),
      coarseLocation: { lat: 23.4, lon: 84.1 },
    },
    transcript: {
      text: "…",
      language: "hi-IN",
      provider: "mock:fixture",
      confidence: 1,
      durationSeconds: 88,
    },
    incident,
    clusterKey: "irrelevant",
    publishable: { publishable: true, reasons: [] },
    filings: [],
    degraded: { asr: true, structuring: true },
  };
}

const run = (incident: IncidentRecord, target: IncidentRecord | null) =>
  corroborate({
    result: pipelineResult(incident),
    target,
    audio: new Uint8Array(16),
    mimeType: "audio/webm",
    deviceKey: "dev-1",
  });

test("a matching first-person account corroborates", async () => {
  const outcome = await run(record(), record());
  assert.equal(outcome.kind, "corroborates");
  if (outcome.kind === "corroborates") assert.equal(outcome.match, "exact");
});

test("a differently-spelled counterparty in the same district partially matches", async () => {
  const target = record();
  const mine = record({
    counterparty: { type: "government_office", name: "Barwadih Gram Panchayat", designation: null },
  });

  const outcome = await run(mine, target);
  assert.equal(outcome.kind, "corroborates");
  if (outcome.kind === "corroborates") assert.equal(outcome.match, "partial");
});

test("an unrelated account becomes its own pattern rather than being rejected", async () => {
  const mine = record({
    category: "land_forest_rights",
    place: { state: "Maharashtra", district: "Gadchiroli", locality: null },
    counterparty: { type: "government_office", name: "Forest Department", designation: null },
  });

  const outcome = await run(mine, record());
  assert.equal(outcome.kind, "new_pattern");
});

test("a report on someone else's behalf cannot be an independent voice", async () => {
  // Otherwise one person files forty accounts for forty neighbours and calls
  // the result corroboration.
  const mine = record({ affected: { isSpeaker: false, count: 1 } });

  const gate = canCorroborate(mine);
  assert.equal(gate.ok, false);

  const outcome = await run(mine, record());
  assert.equal(outcome.kind, "not_testimony");
});

test("a vague account with no place or counterparty cannot corroborate", async () => {
  const mine = record({
    place: { state: null, district: null, locality: null },
    counterparty: { type: "unknown", name: null, designation: null },
    occurredOn: null,
    ongoing: false,
  });

  const outcome = await run(mine, record());
  assert.equal(outcome.kind, "not_testimony");
  if (outcome.kind === "not_testimony") {
    assert.ok(outcome.reasons.length >= 3, "should name every missing element");
  }
});

test("corroboration emits a signal carrying its own seal time and location", async () => {
  const outcome = await run(record(), record());
  assert.equal(outcome.kind, "corroborates");
  if (outcome.kind !== "corroborates") return;

  assert.ok(outcome.signal.at, "signal must carry an arrival time for burst detection");
  assert.deepEqual(outcome.signal.coarse, { lat: 23.4, lon: 84.1 });
  // Null until a real speaker-embedding model exists. Integrity must treat this
  // as unknown, not as distinct — see voiceprint/index.ts.
  assert.equal(outcome.signal.voicePrint, null);
});
