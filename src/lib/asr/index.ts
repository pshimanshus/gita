import type { LanguageCode, Transcript } from "@/lib/types";

/**
 * ASR provider interface.
 *
 * Routes never call a vendor SDK directly. Swapping Sarvam for self-hosted
 * IndicConformer at volume must be a one-line change here, not a refactor.
 *
 * See FEASIBILITY.md §1 for cost and coverage. Short version:
 *   sarvam   — ₹30/hr, 22 languages, code-mixing. Primary.
 *   bhashini — free non-commercial, government DPI. Fallback.
 *   mock     — no network, no keys. Default in dev.
 */
export interface AsrProvider {
  readonly id: string;
  transcribe(input: AsrInput): Promise<Transcript>;
}

export interface AsrInput {
  audio: Uint8Array;
  mimeType: string;
  /** Null asks the provider to detect. Real speech is often code-mixed. */
  language: LanguageCode | null;
  durationSeconds: number;
}

export class AsrError extends Error {
  constructor(
    readonly provider: string,
    message: string,
    readonly cause?: unknown,
  ) {
    super(`[asr:${provider}] ${message}`);
  }
}

/**
 * Try providers in order. ASR failure must never lose a testimony — the audio
 * is already sealed by the time we get here, so a total ASR outage degrades to
 * "transcription pending", not to data loss.
 */
export async function transcribeWithFallback(
  providers: AsrProvider[],
  input: AsrInput,
): Promise<Transcript> {
  const failures: string[] = [];
  for (const p of providers) {
    try {
      return await p.transcribe(input);
    } catch (err) {
      failures.push(`${p.id}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }
  throw new AsrError("all", `every provider failed — ${failures.join(" | ")}`);
}
