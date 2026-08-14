import { clusterKey, matchStrength } from "@/lib/cluster";
import type { CorroborationSignal } from "@/lib/integrity";
import { voicePrinter } from "@/lib/voiceprint";
import type { PipelineResult } from "@/lib/pipeline";
import type { IncidentRecord } from "@/lib/types";

/**
 * The corroboration flow.
 *
 * The design decision this module exists to enforce:
 *
 *   **A corroboration is not agreement. It is a testimony that independently
 *   lands in the same cluster.**
 *
 * You never tap "this happened to me too". You record your own ninety seconds,
 * it runs the full pipeline — sealed, transcribed, structured — and the system
 * observes that your account produces the same cluster key as an existing one.
 * Agreement is inferred from independent accounts matching, never asserted by
 * the corroborator.
 *
 * Why this matters more than it sounds:
 *
 *  - A tap costs a click and can be scripted. A testimony costs your voice,
 *    a specific place, a specific counterparty, and a date. Brigading has to
 *    manufacture all of it, per account, in audio.
 *  - It removes the "corroborate anything" attack. You cannot attach your voice
 *    to a cluster you know nothing about, because your own account has to
 *    independently describe that same thing to match.
 *  - It means a corroboration is itself evidence. Every corroboration is a
 *    fully sealed testimony that stands on its own if the cluster is later
 *    split, merged, or contested.
 */

export type CorroborationOutcome =
  | {
      kind: "corroborates";
      clusterKey: string;
      /** "exact" — same cluster key. "partial" — same category and place or party. */
      match: "exact" | "partial";
      signal: CorroborationSignal;
    }
  | {
      // Valid testimony, different story. Not a rejection — it becomes its own
      // pattern and may attract corroboration of its own.
      kind: "new_pattern";
      clusterKey: string;
      signal: CorroborationSignal;
    }
  | {
      // A take, not a testimony. Postable elsewhere, never corroborating.
      kind: "not_testimony";
      reasons: string[];
    };

/**
 * Can this account corroborate anything at all?
 *
 * Stricter than the general publish gate in one specific way: corroboration
 * requires that the speaker *lived it*. A report filed on someone else's behalf
 * is valuable and publishable, but it cannot be the Nth independent voice —
 * otherwise one person could file forty accounts on behalf of forty neighbours
 * and call it corroboration.
 */
export function canCorroborate(record: IncidentRecord): {
  ok: boolean;
  reasons: string[];
} {
  const reasons: string[] = [];

  if (!record.affected.isSpeaker) {
    reasons.push(
      "Corroboration has to be first-person. Reports on someone else's behalf are welcome, but only the person it happened to can be a corroborating voice.",
    );
  }
  if (!record.place.district && !record.place.locality) {
    reasons.push("Needs a place — at minimum a district.");
  }
  if (record.counterparty.type === "unknown" && !record.counterparty.name) {
    reasons.push("Needs a specific office, employer, or person.");
  }
  if (!record.occurredOn && !record.ongoing) {
    reasons.push("Needs a date, or a statement that this is ongoing.");
  }

  return { ok: reasons.length === 0, reasons };
}

/**
 * Run a completed pipeline result against a target cluster.
 *
 * `target` is one existing record from the cluster being corroborated — the
 * comparison is record-to-record, because cluster keys alone cannot express
 * partial matches like a differently-spelled office name.
 */
export async function corroborate(input: {
  result: PipelineResult;
  target: IncidentRecord | null;
  audio: Uint8Array;
  mimeType: string;
  deviceKey: string | null;
}): Promise<CorroborationOutcome> {
  const { result, target } = input;

  const gate = canCorroborate(result.incident);
  if (!gate.ok) {
    return { kind: "not_testimony", reasons: gate.reasons };
  }

  const signal: CorroborationSignal = {
    at: result.seal.sealedAt,
    coarse: result.seal.coarseLocation,
    deviceKey: input.deviceKey,
    // Null today — see src/lib/voiceprint. Integrity treats null as unknown
    // and redistributes weight rather than assuming distinctness.
    voicePrint: await voicePrinter.print(input.audio, input.mimeType),
  };

  const ownKey = clusterKey(result.incident);
  if (!target) {
    return { kind: "new_pattern", clusterKey: ownKey, signal };
  }

  const match = matchStrength(result.incident, target);
  if (match === "none") {
    return { kind: "new_pattern", clusterKey: ownKey, signal };
  }

  return { kind: "corroborates", clusterKey: clusterKey(target), match, signal };
}
