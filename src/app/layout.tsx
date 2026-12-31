import type { Metadata } from "next";
import {
  Newsreader,
  Shippori_Mincho,
  IBM_Plex_Sans,
  IBM_Plex_Mono,
} from "next/font/google";
import { getAllSongSummaries } from "@/lib/lyrics";
import Navbar from "./components/Navbar";
import BackToTop from "./components/BackToTop";
import CommandPalette from "./components/CommandPalette";
import "./globals.css";

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

const shippori = Shippori_Mincho({
  variable: "--font-shippori",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const plexSans = IBM_Plex_Sans({
  variable: "--font-plex-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Record of Echoes — Lyrics Translation Archive",
  description:
    "Personal archive of Vocaloid and J-Pop lyric translations styled after Japanese CD lyric booklets.",
};

// Tiny inline script to prevent theme flash before hydration
const THEME_INIT_SCRIPT = `
try {
  var t = localStorage.getItem('roe-theme');
  if (t === 'night' || t === 'paper') {
    document.documentElement.setAttribute('data-theme', t);
  }
} catch (e) {}
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const songs = getAllSongSummaries();

  return (
    <html
      lang="en"
      data-theme="paper"
      suppressHydrationWarning
      className={`${newsreader.variable} ${shippori.variable} ${plexSans.variable} ${plexMono.variable} min-h-screen antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="flex min-h-screen flex-col bg-[var(--bg)] text-[var(--ink)] selection:bg-[var(--accent-soft)] selection:text-[var(--ink)]">
        <Navbar />

        <main className="relative flex-1">{children}</main>

        {/* Quiet Colophon Footer */}
        <footer className="mt-16 border-t border-[var(--rule)] py-7">
          <div className="mx-auto flex max-w-[1080px] flex-col gap-2 px-5 sm:flex-row sm:items-center sm:justify-between font-sans text-xs text-[var(--ink-faint)]">
            <span>
              <span className="font-serif font-medium text-[var(--ink)]">
                Record of Echoes
              </span>{" "}
              — curated &amp; translated by @TederbyKazuhiko
            </span>
            <span>
              Non-commercial archive · Original lyrics remain the property of their creators
            </span>
          </div>
        </footer>

        <CommandPalette songs={songs} />
        <BackToTop />
      </body>
    </html>
  );
}
