"use client";

import { useState } from "react";
import { SCENARIO_LIST, type ScenarioId } from "@/lib/demo/scenarios";

/**
 * Prototype affordance: walk a scenario without a microphone.
 *
 * Every other stage stays real — the bytes below are genuinely hashed and
 * sealed, the record genuinely clustered and matched, the ladder genuinely
 * scored. Only the transcript is replayed, because real ASR returns something
 * different every run and you cannot walk a reviewer through a flow that
 * changes underneath them.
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
  title = "no mic? play a scenario",
}: {
  onPlay: (id: ScenarioId) => void;
  busy: boolean;
  title?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="w-full">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-2 border-y border-dashed border-smudge/40 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-smudge"
      >
        <span className="text-riso-yellow">{open ? "▾" : "▸"}</span> {title}
      </button>

      {open && (
        <ul className="mt-3 space-y-2">
          {SCENARIO_LIST.map((s, i) => (
            <li key={s.id}>
              <button
                disabled={busy}
                onClick={() => onPlay(s.id)}
                className="w-full border-l-4 border-riso-teal bg-ink-2 px-3 py-2.5 text-left transition-colors hover:bg-ink-3 disabled:opacity-40"
                style={{ borderLeftColor: `var(--color-riso-${["teal", "pink", "blue", "yellow", "red"][i % 5]})` }}
              >
                <span className="block font-mono text-[11px] font-bold uppercase tracking-wide text-paper">
                  {s.label}
                </span>
                <span className="mt-0.5 block font-mono text-[10px] leading-relaxed text-smudge">
                  {s.teaches}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
