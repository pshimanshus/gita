"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/", label: "Aawazein" },
  { href: "/wire", label: "Tathya" },
] as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  // Guided flows own the whole screen. Chrome competing with the question is
  // exactly what makes an app feel like a form.
  const bare = path.startsWith("/speak");

  if (bare) {
    return <div className="mx-auto min-h-dvh max-w-[520px] bg-bg">{children}</div>;
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-[520px] flex-col bg-bg">
      <main className="flex-1 pb-32">{children}</main>

      {/* Floating pill, not a full-width bar — keeps the ground visible. */}
      <nav className="fixed bottom-0 left-1/2 z-50 w-full max-w-[520px] -translate-x-1/2 px-5 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <div className="card flex items-center gap-2 p-2">
          {TABS.map((t, i) => {
            const active = path === t.href;
            return (
              <Link
                key={t.href}
                href={t.href}
                className={`flex-1 rounded-full py-3 text-center text-[14px] font-bold transition-colors ${
                  active ? "bg-sunk text-ink" : "text-muted"
                } ${i === 1 ? "order-3" : "order-1"}`}
              >
                {t.label}
              </Link>
            );
          })}

          <Link
            href="/speak"
            aria-label="Boliye"
            className="order-2 grid size-12 shrink-0 place-items-center rounded-full bg-ink text-white transition-transform active:scale-90"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round">
              <rect x="9" y="2" width="6" height="12" rx="3" fill="white" stroke="none" />
              <path d="M5 11a7 7 0 0 0 14 0M12 18v4" />
            </svg>
          </Link>
        </div>
      </nav>
    </div>
  );
}
