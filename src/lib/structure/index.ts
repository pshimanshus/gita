import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { IncidentCategory, IncidentRecord, type Transcript } from "@/lib/types";
import { STATUTES, statutesForCategory } from "@/lib/law";

/**
 * Transcript -> IncidentRecord.
 *
 * Two rules make this trustworthy rather than a hallucination surface:
 *
 *   1. Output is forced through a tool schema and then re-validated with Zod.
 *      Prose is never parsed.
 *   2. Statute selection is a menu, not a memory test. The model is shown the
 *      candidate statutes for the category and may only return their keys;
 *      anything else is dropped before the record is returned.
 *      (CLAUDE.md non-negotiable #7.)
 *
 * Missing information becomes an entry in `openQuestions`, phrased in the
 * speaker's language so it can be read back as audio. The model never fills a
 * gap with a plausible value — a guessed date on a legal filing is worse than
 * no filing.
 */

const MODEL = "claude-sonnet-5";

function incidentJsonSchema(): Record<string, unknown> {
  // Zod 4 ships JSON Schema conversion; the tool contract stays in one place.
  return z.toJSONSchema(IncidentRecord, { io: "output" }) as Record<string, unknown>;
}

function systemPrompt(): string {
  const categories = IncidentCategory.options.join(", ");
  return [
    "You convert spoken grievance testimony from India into a structured incident record.",
    "",
    "The speaker is often not literate in the language of administration. They may code-mix",
    "(Hindi/English, Tamil/English). They will ramble, backtrack, and give dates loosely.",
    "Your job is to extract what they actually said — nothing more.",
    "",
    "HARD RULES:",
    "1. Never infer a value the speaker did not state. If the month is missing, the date is null",
    "   and you add an openQuestion. A guessed date on a legal filing gets the case rejected.",
    "2. `summary` is a neutral first-person restatement in English. No adjectives about the",
    "   counterparty's motives. State what happened, not how bad it was.",
    "3. `statuteKeys` may ONLY contain keys from the candidate list given to you. If none fit,",
    "   return an empty array. Never write a section number yourself.",
    "4. openQuestions must be written in the SAME LANGUAGE AND SCRIPT the speaker used, because",
    "   they are read aloud back to the speaker.",
    "5. Amounts go in paise. ₹14,000 is 1400000.",
    "",
    `Categories: ${categories}`,
  ].join("\n");
}

function candidateStatuteBlock(): string {
  return Object.values(STATUTES)
    .map((s) => `- ${s.key} — ${s.act} ${s.year}, s.${s.section}: ${s.plain}`)
    .join("\n");
}

export async function structureTranscript(
  transcript: Transcript,
  client: Anthropic,
): Promise<IncidentRecord> {
  const res = await client.messages.create({
    model: MODEL,
    max_tokens: 2000,
    system: systemPrompt(),
    tools: [
      {
        name: "record_incident",
        description: "Record the structured form of the speaker's account.",
        input_schema: incidentJsonSchema() as Anthropic.Tool["input_schema"],
      },
    ],
    tool_choice: { type: "tool", name: "record_incident" },
    messages: [
      {
        role: "user",
        content: [
          `Candidate statutes (you may only cite these keys):\n${candidateStatuteBlock()}`,
          "",
          `Speaker's language: ${transcript.language}`,
          `Transcript:\n"""\n${transcript.text}\n"""`,
        ].join("\n"),
      },
    ],
  });

  const block = res.content.find((c) => c.type === "tool_use");
  if (!block || block.type !== "tool_use") {
    throw new Error("structuring: model did not call record_incident");
  }

  const record = IncidentRecord.parse(block.input);
  return sanitizeStatutes(record);
}

/**
 * Last line of defence on citations.
 *
 * Even with the menu in the prompt, a model can emit a key that looks right and
 * isn't. Drop anything not in the table, and anything not applicable to the
 * category it chose.
 */
export function sanitizeStatutes(record: IncidentRecord): IncidentRecord {
  const allowed = new Set(statutesForCategory(record.category).map((s) => s.key));
  return {
    ...record,
    statuteKeys: record.statuteKeys.filter((k) => allowed.has(k)),
  };
}
