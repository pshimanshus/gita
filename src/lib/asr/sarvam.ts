import { Transcript, type LanguageCode } from "@/lib/types";
import { AsrError, type AsrInput, type AsrProvider } from "./index";

/**
 * Sarvam AI — Saaras v3.
 *
 * Primary provider. Chosen over Bhashini for one reason: code-mixing. Real
 * testimony is "humko pandrah tareekh ko payment milna tha but abhi tak nahi
 * aaya" — monolingual models mangle that, and mangled input poisons every
 * downstream stage.
 *
 * Pricing at time of writing: ₹30/hour (~₹0.50/min), ₹1,000 free credits.
 * A 90-second testimony costs about ₹0.75.
 *
 * NOTE: verify the request/response contract against docs.sarvam.ai before
 * relying on this in production — it is written to the documented shape but
 * has not been run against the live API in this repo.
 */
export class SarvamAsr implements AsrProvider {
  readonly id = "sarvam:saaras-v3";

  constructor(
    private readonly apiKey: string,
    private readonly endpoint = "https://api.sarvam.ai/speech-to-text",
  ) {}

  async transcribe(input: AsrInput): Promise<Transcript> {
    const form = new FormData();
    form.append("file", new Blob([input.audio as BlobPart], { type: input.mimeType }), "audio.webm");
    form.append("model", "saaras:v3");
    // Sarvam accepts "unknown" to auto-detect. Prefer detection over asserting
    // a language we only guessed from the user's phone locale.
    form.append("language_code", input.language ?? "unknown");

    let res: Response;
    try {
      res = await fetch(this.endpoint, {
        method: "POST",
        headers: { "api-subscription-key": this.apiKey },
        body: form,
      });
    } catch (err) {
      throw new AsrError(this.id, "network error", err);
    }

    if (!res.ok) {
      throw new AsrError(this.id, `HTTP ${res.status}: ${await res.text().catch(() => "")}`);
    }

    const body = (await res.json()) as {
      transcript?: string;
      language_code?: string;
    };

    if (!body.transcript) {
      throw new AsrError(this.id, "response contained no transcript");
    }

    return Transcript.parse({
      text: body.transcript,
      language: (body.language_code as LanguageCode) ?? input.language ?? "hi-IN",
      provider: this.id,
      confidence: null, // Saaras does not return an overall confidence score.
      durationSeconds: input.durationSeconds,
    });
  }
}
