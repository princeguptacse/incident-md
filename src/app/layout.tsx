import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "incident.md — Your AI SRE That Never Forgets",
  description:
    "AI-powered incident response agent built on Hindsight long-term memory. Your incidents teach. Your AI remembers.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#0A0A0A] text-zinc-100 antialiased selection:bg-[#C8FF00]/25 selection:text-[#C8FF00]">
        {children}
      </body>
    </html>
  );
}
