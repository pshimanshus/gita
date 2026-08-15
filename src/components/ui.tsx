"use client";

import Link from "next/link";

/**
 * The flow primitives.
 *
 * These exist so every guided screen is built the same way: a light header with
 * circular controls, one big question, and a single circular action anchored at
 * the bottom. One decision per screen is the rule; if a screen needs two, it is
 * two screens.
 */

export function FlowHeader({
  title,
  subtitle,
  onBack,
  closeHref,
}: {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  closeHref?: string;
}) {
  return (
    <header className="flex items-center justify-between px-5 pt-3">
      {onBack ? (
        <button onClick={onBack} className="icon-btn" aria-label="Peeche">
          <Chevron dir="left" />
        </button>
      ) : (
        <span className="size-10" />
      )}

      <div className="text-center">
        <p className="text-[15px] font-bold leading-tight">{title}</p>
        {subtitle && <p className="text-[12.5px] leading-tight text-muted">{subtitle}</p>}
      </div>

      {closeHref ? (
        <Link href={closeHref} className="icon-btn" aria-label="Band karein">
          <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M3 3l10 10M13 3L3 13" />
          </svg>
        </Link>
      ) : (
        <span className="size-10" />
      )}
    </header>
  );
}

function Chevron({ dir }: { dir: "left" | "right" }) {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={dir === "right" ? { transform: "rotate(180deg)" } : undefined}
    >
      <path d="M10 2L4 8l6 6" />
    </svg>
  );
}

/**
 * The primary action: a black circle with an arrow, wrapped in a progress ring
 * that shows how far through the flow you are. Anchored bottom-centre so it is
 * always in the same place and always reachable by thumb.
 */
export function PrimaryCircle({
  onClick,
  href,
  progress = 0,
  disabled,
  label = "Aage",
  busy,
}: {
  onClick?: () => void;
  href?: string;
  /** 0–1, drawn as the ring around the button. */
  progress?: number;
  disabled?: boolean;
  label?: string;
  busy?: boolean;
}) {
  const R = 32;
  const C = 2 * Math.PI * R;

  const inner = (
    <span className="relative grid size-[76px] place-items-center">
      <svg className="absolute inset-0 -rotate-90" viewBox="0 0 76 76">
        <circle cx="38" cy="38" r={R} fill="none" stroke="var(--color-line)" strokeWidth="3" />
        <circle
          cx="38"
          cy="38"
          r={R}
          fill="none"
          stroke="var(--color-amber)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={C * (1 - Math.min(1, Math.max(0, progress)))}
          style={{ transition: "stroke-dashoffset 400ms cubic-bezier(0.22,0.9,0.3,1)" }}
        />
      </svg>
      <span
        className={`grid size-[58px] place-items-center rounded-full text-white transition-transform ${
          disabled ? "bg-muted/50" : "bg-ink active:scale-90"
        }`}
      >
        {busy ? (
          <span className="text-[13px]">…</span>
        ) : (
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 10h13M11 5l5 5-5 5" />
          </svg>
        )}
      </span>
    </span>
  );

  if (href && !disabled) {
    return (
      <Link href={href} aria-label={label} className="mx-auto block w-fit">
        {inner}
      </Link>
    );
  }
  return (
    <button onClick={onClick} disabled={disabled} aria-label={label} className="mx-auto block w-fit">
      {inner}
    </button>
  );
}

/** Full-width black pill, for confirmations that are not flow-advancing. */
export function PillButton({
  children,
  onClick,
  href,
  tone = "dark",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  href?: string;
  tone?: "dark" | "light";
}) {
  const cls = `flex h-14 w-full items-center justify-center rounded-full text-[16px] font-bold transition-transform active:scale-[0.98] ${
    tone === "dark" ? "bg-ink text-white" : "bg-sunk text-ink"
  }`;
  if (href) {
    return (
      <Link href={href} className={cls}>
        {children}
      </Link>
    );
  }
  return (
    <button onClick={onClick} className={cls}>
      {children}
    </button>
  );
}
