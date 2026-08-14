import Anthropic from "@anthropic-ai/sdk";
import { nanoid } from "nanoid";
import { env, hasLlm } from "@/lib/env";
import { sealAudio } from "@/lib/seal";
import { MockAsr } from "@/lib/asr/mock";
import { SarvamAsr } from "@/lib/asr/sarvam";
import { transcribeWithFallback, type AsrProvider } from "@/lib/asr";
import { structureTranscript } from "@/lib/structure";
import { clusterKey } from "@/lib/cluster";
import { buildFiling, suggestFilings, type FilingDraft } from "@/lib/route";
import { checkPublishable, IncidentRecord, type LanguageCode, type Seal, type Transcript } from "@/lib/types";
import { stubRecord } from "@/lib/structure/stub";
import type { ScenarioId } from "@/lib/demo/scenarios";

/**
 * The whole path, in order: seal -> transcribe -> structure -> route.
 *
 * The ordering is not incidental. Sealing happens first and unconditionally,
 * so that a failure in any later stage costs us a transcript, never the
 * evidence (CLAUDE.md #1).
 */

export interface PipelineResult {
  id: string;
  seal: Seal;
  transcript: Transcript;
  incident: IncidentRecord;
  clusterKey: string;
  publishable: { publishable: boolean; reasons: string[] };
  filings: FilingDraft[];
  /** True when the run used mock ASR and/or the stub structurer. */
  degraded: { asr: boolean; structuring: boolean };
}

function asrChain(scenarioId: ScenarioId | null): { providers: AsrProvider[]; mocked: boolean } {
  if (env.SARVAM_API_KEY) {
    // Mock stays last so a vendor outage degrades instead of failing — the
    // audio is already sealed by this point either way.
    return { providers: [new SarvamAsr(env.SARVAM_API_KEY), new MockAsr(scenarioId)], mocked: false };
  }
  return { providers: [new MockAsr(scenarioId)], mocked: true };
}

export async function runPipeline(input: {
  audio: Uint8Array;
  mimeType: string;
  capturedAt: string;
  durationSeconds: number;
  language: LanguageCode | null;
  location?: { lat: number; lon: number } | null;
  /** Prototype only: replay a fixture instead of guessing. Ignored with real keys. */
  scenarioId?: ScenarioId | null;
}): Promise<PipelineResult> {
  // 1. Seal. Before anything else, always.
  const seal = sealAudio(input.audio, {
    mimeType: input.mimeType,
    capturedAt: input.capturedAt,
    location: input.location ?? null,
  });

  // 2. Transcribe.
  const { providers, mocked } = asrChain(input.scenarioId ?? null);
  const transcript = await transcribeWithFallback(providers, {
    audio: input.audio,
    mimeType: input.mimeType,
    language: input.language,
    durationSeconds: input.durationSeconds,
  });

  // 3. Structure.
  let incident: IncidentRecord;
  let structuringStubbed = false;
  if (hasLlm) {
    const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
    incident = await structureTranscript(transcript, client);
  } else {
    incident = stubRecord(input.scenarioId);
    structuringStubbed = true;
  }

  // 4. Route.
  const filings = suggestFilings(incident).map((kind) => buildFiling(incident, kind));

  return {
    id: nanoid(12),
    seal,
    transcript,
    incident,
    clusterKey: clusterKey(incident),
    publishable: checkPublishable(incident),
    filings,
    degraded: { asr: mocked, structuring: structuringStubbed },
  };
}
