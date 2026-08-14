import { createHash } from "node:crypto";
import { Seal } from "@/lib/types";

/**
 * Sealing — CLAUDE.md non-negotiable #1.
 *
 * The first thing that happens to a recording, before transcription, before
 * structuring, before the speaker even decides whether to publish. The raw
 * bytes are hashed and the hash is what everything downstream references.
 *
 * The sealed original is never mutated. Re-transcribing, re-structuring, or
 * withdrawing a post all leave it untouched.
 */

/**
 * Round coordinates to ~1.1km.
 *
 * Exact GPS on a village testimony identifies the household. The district is
 * what a filing needs; the coordinates only exist to cluster nearby reports.
 */
export function coarsenLocation(
  loc: { lat: number; lon: number } | null,
): { lat: number; lon: number } | null {
  if (!loc) return null;
  return {
    lat: Math.round(loc.lat * 100) / 100,
    lon: Math.round(loc.lon * 100) / 100,
  };
}

export function sealAudio(
  bytes: Uint8Array,
  meta: {
    mimeType: string;
    capturedAt: string;
    location?: { lat: number; lon: number } | null;
  },
): Seal {
  if (bytes.byteLength === 0) {
    throw new Error("Refusing to seal empty audio");
  }

  const audioHash = createHash("sha256").update(bytes).digest("hex");

  return Seal.parse({
    audioHash,
    byteLength: bytes.byteLength,
    mimeType: meta.mimeType,
    capturedAt: meta.capturedAt,
    sealedAt: new Date().toISOString(),
    coarseLocation: coarsenLocation(meta.location ?? null),
  });
}

/**
 * Integrity check. If this ever returns false for stored audio, the evidentiary
 * claim for that testimony is void and it must be surfaced as such — silently
 * serving altered audio would be worse than losing it.
 */
export function verifySeal(bytes: Uint8Array, seal: Seal): boolean {
  if (bytes.byteLength !== seal.byteLength) return false;
  return createHash("sha256").update(bytes).digest("hex") === seal.audioHash;
}
