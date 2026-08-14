"use client";

import { useState } from "react";
import { SCENARIO_LIST, type ScenarioId } from "@/lib/demo/scenarios";

/**
 * Prototype affordance: walk a scenario without a microphone.
 *
 * Every other stage stays real — the bytes below are genuinely hashed and
 * sealed, the record is genuinely clustered and matched, the ladder is
 * genuinely scored. Only the transcript is replayed, because real ASR returns
 * something different every run and you cannot walk a reviewer through a flow
 * that changes underneath them.
 */

/** A few hundred bytes standing in for audio. Sealed for real. */
export function syntheticAudio(scenarioId: ScenarioId): Blob {
  const seed = [...scenarioId].reduce((a, c) => a + c.charCodeAt(0), 0);
  const bytes = new Uint8Array(2048).map((_, i) => (i * 31 + seed) % 256);
  return new Blob([bytes], { type: "audio/webm" });
}

export function ScenarioPicker({
  onPlay,
  busy,
  title = "No mic? Walk a scenario",
}: {
  onPlay: (id: ScenarioId) => void;
  busy: boolean;
  title?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="w-full max-w-md">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full text-left text-sm text-neutral-500 underline underline-offset-4 hover:text-neutral-900 dark:hover:text-neutral-100"
      >
        {title} {open ? "▾" : "▸"}
      </button>

      {open && (
        <ul className="mt-3 space-y-2">
          {SCENARIO_LIST.map((s) => (
            <li key={s.id}>
              <button
                disabled={busy}
                onClick={() => onPlay(s.id)}
                className="w-full rounded-lg border border-neutral-200 p-3 text-left transition-colors hover:border-neutral-400 disabled:opacity-50 dark:border-neutral-800 dark:hover:border-neutral-600"
              >
                <span className="block text-sm font-medium">{s.label}</span>
                <span className="mt-0.5 block text-xs text-neutral-500">{s.teaches}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
