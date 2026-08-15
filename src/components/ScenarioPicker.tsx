"use client";

import { useState } from "react";
import { SCENARIO_LIST, type ScenarioId } from "@/lib/demo/scenarios";

/**
 * Prototype affordance: walk a scenario without a microphone.
 *
 * Only the transcript is replayed. The bytes are genuinely hashed and sealed,
 * the record genuinely clustered and matched, the ladder genuinely scored —
 * real ASR just returns something different every run, and you cannot walk
 * someone through a flow that changes underneath them.
 */

export function syntheticAudio(scenarioId: ScenarioId): Blob {
  const seed = [...scenarioId].reduce((a, c) => a + c.charCodeAt(0), 0);
  const bytes = new Uint8Array(2048).map((_, i) => (i * 31 + seed) % 256);
  return new Blob([bytes], { type: "audio/webm" });
}

export function ScenarioPicker({
  onPlay,
  busy,
}: {
  onPlay: (id: ScenarioId) => void;
  busy: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-xl border border-dashed border-line bg-sunk/60 p-3">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between text-[12.5px] font-medium text-muted"
      >
        <span>Mic nahi hai? Ek sample chalaake dekhein</span>
        <span>{open ? "−" : "+"}</span>
      </button>

      {open && (
        <ul className="mt-3 space-y-1.5">
          {SCENARIO_LIST.map((s) => (
            <li key={s.id}>
              <button
                disabled={busy}
                onClick={() => onPlay(s.id)}
                className="w-full rounded-lg bg-card px-3 py-2.5 text-left transition-colors hover:bg-line/40 disabled:opacity-40"
              >
                <span className="block text-[13.5px] font-medium">{s.label}</span>
                <span className="mt-0.5 block text-[12px] leading-snug text-muted">{s.teaches}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
