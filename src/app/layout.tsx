import type { Metadata } from "next";
import { Manrope, Mukta } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/AppShell";

// Geometric grotesque — the closest thing on Google Fonts to the system face
// these screens are designed against, with a little more character.
const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"] });
// Indian Type Foundry humanist face. Most of what a speaker reads is in their
// own script, so it gets a real face rather than a system fallback.
const mukta = Mukta({
  variable: "--font-mukta",
  subsets: ["devanagari", "latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Sunwai",
  description: "Speak. Get heard. Be counted.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${manrope.variable} ${mukta.variable} h-full`}>
      <body className="min-h-full">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
