"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/**
 * Feed-first mobile shell.
 *
 * The app opens onto what other people are saying, not onto a landing page
 * explaining itself. Speaking is a persistent action in the bar, always one
 * thumb-reach away, never a page you have to navigate to.
 */

const TABS = [
  { href: "/", label: "FEED", deva: "आवाज़ें" },
  { href: "/wire", label: "WIRE", deva: "तथ्य" },
] as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();

  return (
    <div className="mx-auto flex min-h-dvh max-w-[540px] flex-col border-x border-ink-3">
      <Masthead />
      <main className="flex-1 pb-28">{children}</main>
      <TabBar path={path} />
    </div>
  );
}

function Masthead() {
  return (
    <header className="sticky top-0 z-40 border-b-2 border-paper/15 bg-ink/90 backdrop-blur-sm">
      <div className="flex items-baseline justify-between px-4 py-3">
        <Link href="/" className="flex items-baseline gap-2">
          <span className="deva text-2xl font-bold leading-none text-paper misprint-sm">
            सुनवाई
          </span>
          <span className="font-mono text-[10px] tracking-[0.3em] text-smudge">SUNWAI</span>
        </Link>
        <span className="font-mono text-[10px] tracking-widest text-riso-yellow">
          ना कोई लाइक · ना कोई फॉलोअर
        </span>
      </div>
      {/* Ink bar: four plates, slightly overprinted. */}
      <div className="flex h-1">
        <div className="flex-1 bg-riso-pink" />
        <div className="flex-[2] bg-riso-yellow" />
        <div className="flex-1 bg-riso-teal" />
        <div className="flex-[3] bg-riso-red" />
      </div>
    </header>
  );
}

function TabBar({ path }: { path: string }) {
  return (
    <nav className="fixed bottom-0 z-50 w-full max-w-[540px] border-t-2 border-paper/15 bg-ink/95 backdrop-blur">
      <div className="grid grid-cols-[1fr_auto_1fr] items-center px-4 py-2">
        {TABS.map((t, i) => {
          const active = path === t.href;
          return (
            <Link
              key={t.href}
              href={t.href}
              className={`flex flex-col items-center gap-0.5 py-2 ${i === 1 ? "order-3" : "order-1"}`}
            >
              <span
                className={`font-mono text-[11px] tracking-[0.2em] ${
                  active ? "text-riso-yellow" : "text-smudge"
                }`}
              >
                {t.label}
              </span>
              <span className={`deva text-[10px] ${active ? "text-paper" : "text-smudge/60"}`}>
                {t.deva}
              </span>
            </Link>
          );
        })}

        {/* Speaking is the centre of the product, so it is the centre of the bar. */}
        <Link
          href="/speak"
          className="order-2 -mt-8 flex size-[68px] items-center justify-center rounded-full border-[3px] border-ink bg-riso-red shadow-[0_0_0_3px_var(--color-paper)] active:scale-95"
        >
          <span className="deva text-base font-bold leading-none text-paper">बोलो</span>
        </Link>
      </div>
    </nav>
  );
}
