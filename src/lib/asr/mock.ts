import { Transcript } from "@/lib/types";
import type { AsrInput, AsrProvider } from "./index";

/**
 * Offline provider. No network, no API key.
 *
 * This is the default in dev so the whole pipeline is runnable by anyone who
 * clones the repo. It returns a realistic code-mixed MGNREGA wage-delay
 * account — the launch wedge (CONCEPT.md §8) — so the structuring and routing
 * stages get exercised against representative input rather than lorem ipsum.
 */
export class MockAsr implements AsrProvider {
  readonly id = "mock:fixture";

  constructor(private readonly fixture = DEFAULT_FIXTURE) {}

  async transcribe(input: AsrInput): Promise<Transcript> {
    return Transcript.parse({
      text: this.fixture,
      language: input.language ?? "hi-IN",
      provider: this.id,
      confidence: 1,
      durationSeconds: input.durationSeconds,
    });
  }
}

export const DEFAULT_FIXTURE =
  "Mera naam nahi bataana chahta hoon. Main Latehar district ke Barwadih block mein rehta hoon. " +
  "Humne MGNREGA ke tehat kaam kiya tha, talab khudai ka kaam, 22 May ko humara kaam khatam hua. " +
  "Aaj tak paisa nahi aaya, gyarah hafte ho gaye. Mera job card number JH-14-002-0451-8821 hai. " +
  "Panchayat sachiv ko teen baar bola, wo bolte hain fund nahi aaya hai. " +
  "Humare saath chaudah aadmi the sab ka same haal hai. Lagbhag chaudah hazaar rupya baaki hai humara.";
