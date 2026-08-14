import Link from "next/link";
import { Recorder } from "@/components/Recorder";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col items-center px-6 py-16">
      <header className="mb-14 text-center">
        <h1 className="text-4xl font-bold tracking-tight">सुनवाई</h1>
        <p className="mt-1 text-sm uppercase tracking-[0.2em] text-neutral-500">Sunwai</p>
        <p className="mt-6 max-w-md text-balance text-neutral-600 dark:text-neutral-400">
          Speak what happened. It becomes a sealed record, and the filing the office actually
          accepts.
        </p>
      </header>

      <Recorder />

      <nav className="mt-16 flex gap-6 text-sm text-neutral-500">
        <Link href="/feed" className="underline underline-offset-4 hover:text-neutral-900 dark:hover:text-neutral-100">
          See what your district is reporting
        </Link>
      </nav>

      <footer className="mt-20 max-w-md text-center text-xs leading-relaxed text-neutral-400">
        Your recording is hashed and timestamped before anything else happens to it. Publishing is
        optional and off by default. We prepare filings; you or a saathi submits them — no
        government portal accepts automated filing.
      </footer>
    </main>
  );
}
