/**
 * A speaker's mark.
 *
 * Anonymity is the default here, but anonymous must not mean faceless — a wall
 * of identical grey circles makes 37 people look like a number instead of 37
 * people. So each speaker gets a stable abstract mark derived from their id:
 * recognisable across a thread, tied to nothing real, and never a photograph
 * or a face.
 */

const PALETTE = [
  ["#E08B2B", "#C2410C"],
  ["#2F6B4F", "#1E4D39"],
  ["#3A6EA5", "#2A4E77"],
  ["#B5442E", "#8A3322"],
  ["#7A5C9E", "#544070"],
  ["#C77D3E", "#96562A"],
];

function hash(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function Avatar({ seed, size = 36 }: { seed: string; size?: number }) {
  const h = hash(seed);
  const [from, to] = PALETTE[h % PALETTE.length];
  const rot = h % 360;
  // Two arcs at a stable angle — reads as a sound mark, not a portrait.
  const gap = 22 + (h % 3) * 8;

  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-full"
      style={{ width: size, height: size, background: `linear-gradient(${rot}deg, ${from}, ${to})` }}
      aria-hidden
    >
      <svg width={size * 0.5} height={size * 0.5} viewBox="0 0 24 24" fill="none">
        <path
          d={`M9 ${12 - gap / 4} A ${gap / 6} ${gap / 4} 0 0 1 9 ${12 + gap / 4}`}
          stroke="rgba(255,255,255,0.9)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d={`M14 ${12 - gap / 2.2} A ${gap / 3.5} ${gap / 2.2} 0 0 1 14 ${12 + gap / 2.2}`}
          stroke="rgba(255,255,255,0.6)"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

/** Overlapping marks — "and 34 others", made of people rather than a number. */
export function AvatarStack({ seeds, extra }: { seeds: string[]; extra: number }) {
  return (
    <span className="flex items-center">
      {seeds.slice(0, 3).map((s, i) => (
        <span key={s} className="rounded-full ring-2 ring-card" style={{ marginLeft: i ? -10 : 0 }}>
          <Avatar seed={s} size={26} />
        </span>
      ))}
      {extra > 0 && (
        <span className="-ml-2 rounded-full bg-sunk px-2 py-1 text-[11px] font-semibold text-ink-2 ring-2 ring-card">
          +{extra}
        </span>
      )}
    </span>
  );
}
