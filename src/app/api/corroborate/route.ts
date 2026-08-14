import { NextResponse } from "next/server";
import { z } from "zod";
import { runPipeline } from "@/lib/pipeline";
import { corroborate } from "@/lib/corroborate";
import { findDemoCluster } from "@/lib/demo-data";
import { LanguageCode } from "@/lib/types";
import type { ScenarioId } from "@/lib/demo/scenarios";

export const runtime = "nodejs";

const MAX_BYTES = 8 * 1024 * 1024;

const Meta = z.object({
  clusterKey: z.string().min(1),
  capturedAt: z.string(),
  durationSeconds: z.coerce.number().nonnegative(),
  language: LanguageCode.nullable().catch(null),
  lat: z.coerce.number().optional(),
  lon: z.coerce.number().optional(),
});

/**
 * Corroborate an existing cluster with your own sealed testimony.
 *
 * Note there is no "agree" parameter and no way to signal assent. The only
 * input is audio. Whether it corroborates is derived from whether the account
 * independently describes the same thing.
 */
export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  if (!form) {
    return NextResponse.json({ error: "expected multipart/form-data" }, { status: 400 });
  }

  const file = form.get("audio");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "missing audio file" }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "audio too large" }, { status: 413 });
  }

  const meta = Meta.safeParse({
    clusterKey: form.get("clusterKey") ?? "",
    capturedAt: form.get("capturedAt") ?? new Date().toISOString(),
    durationSeconds: form.get("durationSeconds") ?? 0,
    language: form.get("language") || null,
    lat: form.get("lat") || undefined,
    lon: form.get("lon") || undefined,
  });
  if (!meta.success) {
    return NextResponse.json({ error: "bad metadata", detail: meta.error.issues }, { status: 400 });
  }

  const audio = new Uint8Array(await file.arrayBuffer());

  try {
    // A corroboration is a full testimony. Same seal, same ASR, same
    // structuring — it is not a lighter-weight object.
    const result = await runPipeline({
      audio,
      mimeType: file.type || "audio/webm",
      capturedAt: meta.data.capturedAt,
      durationSeconds: meta.data.durationSeconds,
      language: meta.data.language,
      // Prototype affordance: replay a named fixture so every branch is reachable
      // without a microphone. Ignored once a real ASR key is configured.
      scenarioId: (form.get("scenario") as ScenarioId | null) || null,
      location:
        meta.data.lat !== undefined && meta.data.lon !== undefined
          ? { lat: meta.data.lat, lon: meta.data.lon }
          : null,
    });

    const target = findDemoCluster(meta.data.clusterKey)?.records[0] ?? null;

    const outcome = await corroborate({
      result,
      target,
      audio,
      mimeType: file.type || "audio/webm",
      // Anonymous by default: no device key unless the client volunteered one.
      deviceKey: (form.get("deviceKey") as string | null) || null,
    });

    console.info(
      `[corroborate] sealed ${result.seal.audioHash.slice(0, 12)} outcome=${outcome.kind}`,
    );

    return NextResponse.json({ outcome, result }, { status: 201 });
  } catch (err) {
    console.error("[corroborate] failed", err);
    return NextResponse.json({ error: "pipeline failed" }, { status: 500 });
  }
}
