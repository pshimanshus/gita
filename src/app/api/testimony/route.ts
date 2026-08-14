import { NextResponse } from "next/server";
import { z } from "zod";
import { runPipeline } from "@/lib/pipeline";
import { LanguageCode } from "@/lib/types";
import type { ScenarioId } from "@/lib/demo/scenarios";

export const runtime = "nodejs";

/** 90 seconds of Opus is well under this; the cap is abuse control, not UX. */
const MAX_BYTES = 8 * 1024 * 1024;

const Meta = z.object({
  capturedAt: z.string(),
  durationSeconds: z.coerce.number().nonnegative(),
  language: LanguageCode.nullable().catch(null),
  lat: z.coerce.number().optional(),
  lon: z.coerce.number().optional(),
});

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

    // Deliberately not logging the transcript — sensitive personal data under
    // the DPDP Act, and the hash is enough to correlate a support request.
    console.info(`[testimony] sealed ${result.seal.audioHash.slice(0, 12)} cluster=${result.clusterKey}`);

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    console.error("[testimony] pipeline failed", err);
    return NextResponse.json({ error: "pipeline failed" }, { status: 500 });
  }
}
