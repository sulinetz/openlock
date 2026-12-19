import type { Metadata } from "next";
import { IBM_Plex_Sans, Jost } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/lib/app-context";
import { AppShell } from "@/components/AppShell";

const plex = IBM_Plex_Sans({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
});

const jost = Jost({
  subsets: ["latin", "cyrillic"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://openlock-five.vercel.app"
  ),
  title: "OpenLock — 100% Бесплатный AI-тренер и аналитика Deadlock",
  description:
    "Открытый и полностью бесплатный аналог relock.gg для Deadlock: безлимитный разбор матчей, светофор ошибок, тренер, drills, билды, тир-лист и 2D-карта смертей.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" className={`${plex.variable} ${jost.variable}`}>
      <body className="antialiased">
        <AppProvider>
          <AppShell>{children}</AppShell>
        </AppProvider>
      </body>
    </html>
  );
}
