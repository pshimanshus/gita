"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/", label: "Sunte hain", en: "Listen" },
  { href: "/wire", label: "Tathya", en: "Facts" },
] as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();

  return (
    <div className="mx-auto flex min-h-dvh max-w-[520px] flex-col bg-paper">
      <header className="sticky top-0 z-40 border-b border-line bg-paper/85 backdrop-blur-md">
        <div className="flex items-center justify-between px-5 py-3.5">
          <Link href="/" className="flex items-baseline gap-2">
            <span className="deva text-[22px] font-bold leading-none">सुनवाई</span>
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
              Sunwai
            </span>
          </Link>
          <span className="text-[11px] text-muted">No likes · No followers</span>
        </div>
      </header>

      <main className="flex-1 pb-32">{children}</main>

      <nav className="fixed bottom-0 z-50 w-full max-w-[520px] border-t border-line bg-card/95 backdrop-blur-md">
        <div className="grid grid-cols-3 items-center px-4 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2">
          {TABS.map((t, i) => {
            const active = path === t.href;
            return (
              <Link
                key={t.href}
                href={t.href}
                className={`flex flex-col items-center gap-0.5 py-2 ${i === 1 ? "order-3" : "order-1"}`}
              >
                <span className={`deva text-[13px] ${active ? "font-bold text-ink" : "text-muted"}`}>
                  {t.label}
                </span>
                <span
                  className={`h-[3px] w-5 rounded-full ${active ? "bg-marigold" : "bg-transparent"}`}
                />
              </Link>
            );
          })}

          {/* Speaking is the product, so it is the middle of the bar. */}
          <Link
            href="/speak"
            className="order-2 mx-auto -mt-7 flex size-[60px] items-center justify-center rounded-full bg-rust shadow-lg shadow-rust/25 ring-4 ring-paper transition-transform active:scale-95"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
              <rect x="9" y="2" width="6" height="12" rx="3" fill="white" stroke="none" />
              <path d="M5 11a7 7 0 0 0 14 0M12 18v4" />
            </svg>
          </Link>
        </div>
      </nav>
    </div>
  );
}
