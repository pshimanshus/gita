import type { Metadata } from "next";
import { Archivo, Archivo_Black, Space_Mono, Anek_Devanagari } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/AppShell";

const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"] });
const archivoBlack = Archivo_Black({
  variable: "--font-archivo-black",
  subsets: ["latin"],
  weight: "400",
});
// Typewriter, because the evidence layer should read like something typed and
// filed rather than something rendered.
const spaceMono = Space_Mono({
  variable: "--font-space-mono",
  subsets: ["latin"],
  weight: ["400", "700"],
});
// Most of what a speaker reads is in their own script. Not an afterthought.
const anek = Anek_Devanagari({ variable: "--font-anek", subsets: ["devanagari", "latin"] });

export const metadata: Metadata = {
  title: "सुनवाई · SUNWAI",
  description: "Speak. Get corroborated. Become fact.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} ${archivoBlack.variable} ${spaceMono.variable} ${anek.variable} h-full`}
    >
      <body className="min-h-full">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
