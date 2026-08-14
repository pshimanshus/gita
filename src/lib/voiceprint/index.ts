/**
 * Speaker distinctness.
 *
 * The integrity module weights "are these actually different people?" harder
 * than any other signal, because geography and timing have benign explanations
 * (one village, one evening, one incident) while the same voice across forty
 * supposedly independent accounts does not.
 *
 * ┌─────────────────────────────────────────────────────────────────────────┐
 * │ NOT IMPLEMENTED YET. `NullVoicePrinter` returns null for every input.   │
 * │                                                                         │
 * │ This is deliberate, and the null is load-bearing. A naive hash of the   │
 * │ audio bytes would be worse than nothing: two recordings of the same     │
 * │ person hash differently, so every brigade would score as "all distinct  │
 * │ speakers" and the strongest defence would silently report clean. A      │
 * │ signal that is confidently wrong is more dangerous than one that is     │
 * │ honestly absent.                                                        │
 * │                                                                         │
 * │ `assessIntegrity` therefore treats null as UNKNOWN, redistributes the   │
 * │ weight across the signals it can measure, and flags that speaker        │
 * │ distinctness could not be checked. It never assumes distinctness.       │
 * │                                                                         │
 * │ Real implementation needs a speaker-embedding model (ECAPA-TDNN or      │
 * │ similar) producing a fixed-length vector, then LSH bucketing so two     │
 * │ recordings of one person collide without the vector being invertible    │
 * │ back to a voice or an identity. That last property is a hard            │
 * │ requirement, not an optimisation: see CLAUDE.md #11 — we must not build │
 * │ a capability we could be compelled to use against a speaker.            │
 * └─────────────────────────────────────────────────────────────────────────┘
 */

export interface VoicePrinter {
  readonly id: string;
  /**
   * Returns a bucket token that collides for the same speaker, or null when
   * distinctness cannot be determined. Never throws — a printing failure must
   * degrade to "unknown", never block a testimony from being recorded.
   */
  print(audio: Uint8Array, mimeType: string): Promise<string | null>;
}

export class NullVoicePrinter implements VoicePrinter {
  readonly id = "voiceprint:null";

  async print(): Promise<string | null> {
    return null;
  }
}

/** Swapped for a real embedding-backed printer once one exists. */
export const voicePrinter: VoicePrinter = new NullVoicePrinter();
