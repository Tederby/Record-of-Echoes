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

  // Feature the most recently translated song (tie-break: most language variants)
  const latestSong =
    [...songs].sort(
      (a, b) =>
        (b.metadata.translated_date ?? "").localeCompare(
          a.metadata.translated_date ?? ""
        ) ||
        b.availableLanguages.length - a.availableLanguages.length
    )[0] ?? null;

  const latestThumb = latestSong
    ? latestSong.metadata.cover ||
      (latestSong.metadata.source_url
        ? getYouTubeThumbnail(latestSong.metadata.source_url, "hqdefault")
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

      {/* Latest Translation */}
      {latestSong && (
        <Link
          href={`/${latestSong.slug.join("/")}`}
          className="group -mx-3 grid grid-cols-1 items-center gap-5 border-b border-[var(--rule)] px-3 py-7 transition-colors hover:bg-[var(--paper)] sm:grid-cols-[296px_1fr] sm:gap-9 sm:py-8"
        >
          <div className="cd-sleeve pr-4">
            <span className="cd-disc" aria-hidden="true" />
            <div className="print-plate relative z-10">
              <div className="aspect-video w-full overflow-hidden bg-[var(--paper-hover)]">
                {latestThumb ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={latestThumb}
                    alt={latestSong.metadata.title}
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
          </div>

          <div className="min-w-0">
            <div className="mb-2 flex flex-wrap items-center gap-2 font-sans text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--accent)]">
              <span className="border border-[var(--accent)] bg-[var(--accent-soft)] px-1.5 py-0.5 leading-none">
                Latest
              </span>
              <span>
                {latestSong.availableLanguages.length}{" "}
                {latestSong.availableLanguages.length === 1
                  ? "Language"
                  : "Languages"}
              </span>
              {latestSong.metadata.translated_date && (
                <span className="font-mono font-normal tracking-normal text-[var(--ink-faint)] tabular">
                  · {latestSong.metadata.translated_date}
                </span>
              )}
            </div>

            <h2 className="font-serif text-[26px] font-medium leading-tight tracking-[-0.015em] text-[var(--ink)] transition-colors group-hover:text-[var(--accent)] sm:text-[30px]">
              {latestSong.metadata.title}
            </h2>
            {latestSong.metadata.title_original && (
              <p className="mt-1 font-jp text-sm text-[var(--ink-muted)]">
                {latestSong.metadata.title_original}
              </p>
            )}
            {latestSong.excerpt && (
              <p className="mt-3 border-l-2 border-[var(--rule)] pl-3.5 font-serif text-[15.5px] italic leading-relaxed text-[var(--ink-muted)] transition-colors group-hover:border-[var(--accent)]">
                “{latestSong.excerpt}”
              </p>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 font-sans text-[12.5px]">
              <p className="text-[var(--ink-faint)]">
                {latestSong.metadata.artist}
                {latestSong.metadata.vocalist &&
                  latestSong.metadata.vocalist !== latestSong.metadata.artist &&
                  ` · ${latestSong.metadata.vocalist}`}
              </p>
              <span className="inline-flex items-center gap-1 font-mono text-[11.5px] text-[var(--ink-muted)] transition-colors group-hover:text-[var(--accent)]">
                Open booklet
                <span
                  aria-hidden="true"
                  className="inline-block transition-transform duration-200 group-hover:translate-x-0.5"
                >
                  →
                </span>
              </span>
            </div>
          </div>
        </Link>
      )}

      {/* Catalog */}
      <SongList songs={songs} />
    </div>
  );
}
