import Link from "next/link";
import {
  getAllSongSummaries,
  getAllArtists,
  getAllTags,
} from "@/lib/lyrics";
import { getYouTubeThumbnail } from "@/lib/youtube";
import SongList from "./components/SongList";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Record of Echoes — Lyric Translation Archive",
  description:
    "Indonesian Vocaloid and J-Pop lyric translation archive styled as a printed CD lyric booklet.",
};

export default function HomePage() {
  const songs = getAllSongSummaries();
  const artists = getAllArtists();
  const tags = getAllTags();

  // Spotlight the song with the most language variants (tie-break: newest)
  const spotlight =
    [...songs].sort(
      (a, b) =>
        b.availableLanguages.length - a.availableLanguages.length ||
        (b.metadata.translated_date ?? "").localeCompare(
          a.metadata.translated_date ?? ""
        )
    )[0] ?? null;

  const spotlightThumb = spotlight
    ? spotlight.metadata.cover ||
      (spotlight.metadata.source_url
        ? getYouTubeThumbnail(spotlight.metadata.source_url, "hqdefault")
        : null)
    : null;

  return (
    <div className="mx-auto max-w-[1080px] px-5 pb-12">
      {/* Masthead with Obi Strip */}
      <section className="grid grid-cols-1 items-end gap-6 border-b-[1.5px] border-[var(--rule-strong)] py-10 sm:grid-cols-[1fr_auto] sm:gap-9 sm:py-12">
        <div>
          <p className="mb-2.5 font-sans text-xs font-medium tracking-[0.04em] text-[var(--accent)]">
            Translation Archive · Vocaloid &amp; J-Pop
          </p>
          <h1 className="font-serif text-[2.2rem] font-medium leading-[1.03] tracking-[-0.025em] text-[var(--ink)] sm:text-[3.5rem]">
            Lyrics &amp; Echoes
          </h1>
          <p className="mt-3.5 max-w-[54ch] font-serif text-[17px] leading-relaxed text-[var(--ink-muted)] sm:text-[18px]">
            Lyric translations crafted for mood and reading flow, laid out like a
            printed CD lyric booklet—lightweight, clean, and free of distracting
            ornament.
          </p>
        </div>

        <aside className="obi-strip sm:min-h-[168px]" aria-hidden="true">
          <span className="obi-vertical">反響記録</span>
          <span className="text-center font-mono text-[10.5px] leading-snug opacity-80 tabular">
            {songs.length} songs
            <br />
            {artists.length} artists · {tags.length} tags
          </span>
        </aside>
      </section>

      {/* Spotlight Song */}
      {spotlight && (
        <Link
          href={`/${spotlight.slug.join("/")}`}
          className="group grid grid-cols-1 items-center gap-5 border-b border-[var(--rule)] py-7 sm:grid-cols-[280px_1fr] sm:gap-8"
        >
          <div className="print-plate">
            <div className="aspect-video w-full overflow-hidden bg-[var(--paper-hover)]">
              {spotlightThumb ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={spotlightThumb}
                  alt={spotlight.metadata.title}
                  loading="eager"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center font-jp text-2xl text-[var(--ink-faint)]">
                  音
                </div>
              )}
            </div>
          </div>

          <div className="min-w-0">
            <p className="mb-1.5 font-sans text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--accent)]">
              Booklet Spotlight · {spotlight.availableLanguages.length} Languages
            </p>
            <h2 className="font-serif text-[26px] font-medium leading-tight text-[var(--ink)] transition-colors group-hover:text-[var(--accent)]">
              {spotlight.metadata.title}
            </h2>
            {spotlight.metadata.title_original && (
              <p className="mt-1 font-jp text-sm text-[var(--ink-muted)]">
                {spotlight.metadata.title_original}
              </p>
            )}
            {spotlight.excerpt && (
              <p className="mt-3 border-l-2 border-[var(--rule)] pl-3.5 font-serif text-[15.5px] italic leading-relaxed text-[var(--ink-muted)]">
                “{spotlight.excerpt}”
              </p>
            )}
            <p className="mt-3 font-sans text-[12.5px] text-[var(--ink-faint)]">
              {spotlight.metadata.artist}
              {spotlight.metadata.vocalist &&
                ` · ${spotlight.metadata.vocalist}`}
              {spotlight.metadata.translated_date &&
                ` · ${spotlight.metadata.translated_date}`}
            </p>
          </div>
        </Link>
      )}

      {/* Catalog */}
      <SongList songs={songs} />
    </div>
  );
}
