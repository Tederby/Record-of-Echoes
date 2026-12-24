import Link from "next/link";
import { getAllArtists } from "@/lib/lyrics";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Artists — Record of Echoes",
  description: "Index of composers, producers, and vocalists in Record of Echoes.",
};

export default function ArtistsPage() {
  const artists = getAllArtists().sort((a, b) =>
    a.name.localeCompare(b.name, undefined, { sensitivity: "base" })
  );

  return (
    <div className="mx-auto max-w-[1080px] px-5 pb-12">
      <section className="grid grid-cols-1 items-end gap-6 border-b-[1.5px] border-[var(--rule-strong)] py-10 sm:grid-cols-[1fr_auto] sm:gap-9 sm:py-12">
        <div>
          <p className="mb-2 font-sans text-xs font-medium tracking-[0.04em] text-[var(--accent)]">
            Artist Index
          </p>
          <h1 className="font-serif text-[2rem] font-medium leading-[1.08] tracking-[-0.02em] text-[var(--ink)] sm:text-[3rem]">
            Producers &amp; Vocalists
          </h1>
          <p className="mt-3 max-w-[52ch] font-serif text-[17px] text-[var(--ink-muted)]">
            Composers, circles, and songwriters whose translations are archived here.
          </p>
        </div>

        <aside className="obi-strip sm:min-h-[132px]" aria-hidden="true">
          <span className="obi-vertical">作家一覧</span>
          <span className="font-mono text-[10.5px] opacity-80 tabular">
            {artists.length} artists
          </span>
        </aside>
      </section>

      <ul className="m-0 grid list-none grid-cols-1 gap-x-8 p-0 pt-2 sm:grid-cols-2 lg:grid-cols-3">
        {artists.map((artist, idx) => (
          <li key={artist.slug}>
            <Link
              href={`/${artist.slug}`}
              className="group flex items-baseline justify-between gap-4 border-b border-[var(--rule)] py-4 transition-colors hover:border-[var(--accent)]"
            >
              <div className="min-w-0">
                <span className="mr-2.5 font-mono text-[11px] text-[var(--ink-faint)] tabular">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span className="font-serif text-[20px] font-medium text-[var(--ink)] transition-colors group-hover:text-[var(--accent)]">
                  {artist.name}
                </span>
              </div>
              <span className="shrink-0 font-mono text-[11.5px] text-[var(--ink-faint)] tabular">
                {artist.songCount} {artist.songCount === 1 ? "song" : "songs"}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
