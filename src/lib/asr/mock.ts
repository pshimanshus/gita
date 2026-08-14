import { Transcript } from "@/lib/types";
import { scenario, type ScenarioId } from "@/lib/demo/scenarios";
import type { AsrInput, AsrProvider } from "./index";

/**
 * Offline provider. No network, no API key, no microphone required.
 *
 * This is the default in dev so the whole pipeline is runnable by anyone who
 * clones the repo, and it is what makes the prototype walkable: it replays a
 * chosen scenario fixture instead of guessing, so every UI branch can be
 * reached deliberately. See src/lib/demo/scenarios.ts.
 */
export class MockAsr implements AsrProvider {
  readonly id = "mock:fixture";

  constructor(private readonly scenarioId: ScenarioId | null = null) {}

  async transcribe(input: AsrInput): Promise<Transcript> {
    return Transcript.parse({
      text: scenario(this.scenarioId).transcript,
      language: input.language ?? "hi-IN",
      provider: this.id,
      confidence: 1,
      durationSeconds: input.durationSeconds,
    });
  }
}

export const DEFAULT_FIXTURE = scenario("wage_delay").transcript;
