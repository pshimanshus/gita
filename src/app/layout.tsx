import type { Metadata } from "next";
import { Fraunces, Karla, Mukta } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/AppShell";

// Warm editorial serif for headlines and briefs — the brief is the one thing
// here meant to read like journalism.
const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"] });
// Humanist grotesque with a little character; carries the interface.
const karla = Karla({ variable: "--font-karla", subsets: ["latin"] });
// Indian Type Foundry humanist face. Most of what a speaker reads is in their
// own script, so it gets a real face rather than a system fallback.
const mukta = Mukta({
  variable: "--font-mukta",
  subsets: ["devanagari", "latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Sunwai · सुनवाई",
  description: "Speak. Get heard. Be counted.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${karla.variable} ${mukta.variable} h-full`}
    >
      <body className="min-h-full">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
