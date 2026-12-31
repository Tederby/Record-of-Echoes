"use client";

import { useState, useRef, useMemo } from "react";
import Link from "next/link";
import type { SongSummary } from "@/lib/types";
import { getYouTubeThumbnail } from "@/lib/youtube";
import { playSfx } from "@/lib/sfx";

interface HeroListeningDeckProps {
  songs: SongSummary[];
  initialSongSlug: string;
  artistCount: number;
  tagCount: number;
}

export default function HeroListeningDeck({
  songs,
  initialSongSlug,
  artistCount,
  tagCount,
}: HeroListeningDeckProps) {
  const initialIndex = useMemo(() => {
    const idx = songs.findIndex((s) => s.slug.join("/") === initialSongSlug);
    return idx >= 0 ? idx : 0;
  }, [songs, initialSongSlug]);

  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [isSpinning, setIsSpinning] = useState(true);
  const jewelRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);

  const activeSong = songs[activeIndex] ?? songs[0];

  const thumb = activeSong
    ? activeSong.metadata.cover ||
      (activeSong.metadata.source_url
        ? getYouTubeThumbnail(activeSong.metadata.source_url, "hqdefault")
        : null)
    : null;

  const catalogCode = `ROE-${String(activeIndex + 1).padStart(2, "0")}`;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = jewelRef.current;
    const sheen = sheenRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - py) * 14;
    const ry = (px - 0.5) * 16;
    el.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    if (sheen) {
      sheen.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
      sheen.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
    }
  };

  const handlePointerLeave = () => {
    if (jewelRef.current) {
      jewelRef.current.style.transform = "rotateX(0deg) rotateY(0deg)";
    }
  };

  const handleRandomSpin = () => {
    if (songs.length <= 1) return;
    let next = Math.floor(Math.random() * songs.length);
    if (next === activeIndex) {
      next = (next + 1) % songs.length;
    }
    setActiveIndex(next);
    setIsSpinning(true);
    playSfx("spin");
  };

  if (!activeSong) return null;

  const slugHref = `/${activeSong.slug.join("/")}`;

  return (
    <section
      aria-label="Spotlight Listening Deck"
      className="relative border-b-[1.5px] border-[var(--rule-strong)] py-9 sm:py-11"
    >
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10">
        {/* Left: Editorial Masthead & Spotlight Controls */}
        <div className="min-w-0">
          <div className="mb-3 flex items-center gap-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)] animate-pulse" />
            <span>
              Now Spinning · Translation Archive · Vocaloid &amp; J-Pop
            </span>
          </div>

          <h1 className="font-serif text-[2.35rem] font-medium leading-[1.02] tracking-[-0.025em] text-[var(--ink)] sm:text-[3.55rem]">
            {activeSong.metadata.title}
          </h1>

          <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[var(--ink-muted)]">
            {activeSong.metadata.title_original && (
              <span className="font-jp text-[15px]">
                {activeSong.metadata.title_original}
              </span>
            )}
            {activeSong.metadata.title_original && (
              <span aria-hidden="true">·</span>
            )}
            <span className="font-sans text-[13.5px]">
              {activeSong.metadata.artist}
              {activeSong.metadata.vocalist &&
                activeSong.metadata.vocalist !== activeSong.metadata.artist &&
                ` · ${activeSong.metadata.vocalist}`}
            </span>
          </div>

          {activeSong.excerpt && (
            <div className="mt-5 border-l-2 border-[var(--accent)] bg-gradient-to-r from-[var(--accent-soft)] to-transparent py-2.5 pl-4 pr-2">
              <p className="font-serif text-[17px] italic leading-relaxed text-[var(--ink)]">
                “{activeSong.excerpt}”
              </p>
              <p className="mt-1 font-mono text-[10.5px] uppercase tracking-[0.06em] text-[var(--ink-muted)] tabular">
                {catalogCode} · {activeSong.availableLanguages.length}{" "}
                {activeSong.availableLanguages.length === 1
                  ? "Language"
                  : "Languages"}
                {activeSong.metadata.translated_date
                  ? ` · ${activeSong.metadata.translated_date}`
                  : ""}
              </p>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href={slugHref}
              onClick={() => playSfx("snap")}
              className="inline-flex items-center gap-2 border border-[var(--ink)] bg-[var(--ink)] px-4 py-2.5 font-mono text-[11.5px] font-medium uppercase tracking-[0.08em] text-[var(--bg)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-white"
            >
              <span>Open Booklet</span>
              <span aria-hidden="true">→</span>
            </Link>

            <button
              type="button"
              onClick={handleRandomSpin}
              className="inline-flex cursor-pointer items-center gap-2 border border-[var(--rule-strong)] bg-transparent px-4 py-2.5 font-mono text-[11.5px] uppercase tracking-[0.06em] text-[var(--ink)] transition-colors hover:bg-[var(--paper-hover)]"
            >
              <span aria-hidden="true">↻</span>
              <span>Spin Random Disc</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsSpinning((prev) => !prev);
                playSfx("click");
              }}
              aria-pressed={isSpinning}
              className="cursor-pointer border border-[var(--rule)] px-3 py-2.5 font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--ink-muted)] transition-colors hover:border-[var(--ink)] hover:text-[var(--ink)]"
              title="Pause or resume disc spin"
            >
              {isSpinning ? "Pause Disc" : "Spin Disc"}
            </button>
          </div>

          <div className="mt-7 flex flex-wrap gap-7 border-t border-[var(--rule)] pt-4 font-mono">
            <div>
              <strong className="block font-serif text-[23px] font-medium leading-none text-[var(--ink)] tabular">
                {songs.length}
              </strong>
              <span className="mt-1 block text-[10px] uppercase tracking-[0.1em] text-[var(--ink-faint)]">
                Catalog Discs
              </span>
            </div>
            <div>
              <strong className="block font-serif text-[23px] font-medium leading-none text-[var(--ink)] tabular">
                {artistCount}
              </strong>
              <span className="mt-1 block text-[10px] uppercase tracking-[0.1em] text-[var(--ink-faint)]">
                Artists
              </span>
            </div>
            <div>
              <strong className="block font-serif text-[23px] font-medium leading-none text-[var(--ink)] tabular">
                {tagCount}
              </strong>
              <span className="mt-1 block text-[10px] uppercase tracking-[0.1em] text-[var(--ink-faint)]">
                Archive Tags
              </span>
            </div>
          </div>
        </div>

        {/* Right: 3D Jewel Case + Sliding Holographic Disc + Vertical Obi Strip */}
        <div className="relative flex min-h-[285px] items-center justify-center py-3 pr-10 sm:pr-14 [perspective:1000px]">
          <Link
            href={slugHref}
            onClick={() => playSfx("snap")}
            className="block focus-visible:outline-none"
            aria-label={`Open booklet for ${activeSong.metadata.title}`}
          >
            <div
              ref={jewelRef}
              onPointerMove={handlePointerMove}
              onPointerLeave={handlePointerLeave}
              className={`hero-jewel-wrap ${isSpinning ? "is-spinning" : ""}`}
            >
              <div
                className="hero-cd-disc"
                data-code={catalogCode}
                aria-hidden="true"
              />
              <div className="hero-jewel-case">
                <div className="jewel-spine" aria-hidden="true">
                  <span className="spine-text">{catalogCode}</span>
                  <span className="spine-text">ECHOES</span>
                </div>
                <div className="relative h-full w-full overflow-hidden bg-[#1a1815]">
                  {thumb ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={thumb}
                      alt={activeSong.metadata.title}
                      loading="eager"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center font-jp text-3xl text-[#e9e2d4]/60">
                      音
                    </div>
                  )}
                  <div
                    ref={sheenRef}
                    className="jewel-sheen"
                    aria-hidden="true"
                  />
                  <div className="absolute bottom-2.5 left-2.5 z-10 max-w-[calc(100%-20px)] truncate border-l-2 border-[var(--accent)] bg-[#12110f]/85 px-2 py-1 font-mono text-[10px] tracking-[0.06em] text-[#f3efe6]">
                    {catalogCode} · {activeSong.metadata.artist}
                  </div>
                </div>
              </div>
            </div>
          </Link>

          <aside
            className="obi-strip absolute right-0 top-1 hidden sm:flex sm:min-h-[180px]"
            aria-hidden="true"
          >
            <span className="obi-vertical">反響記録</span>
            <span className="text-center font-mono text-[9.5px] leading-snug opacity-80 tabular">
              {catalogCode.replace("ROE-", "NO.")}
            </span>
          </aside>
        </div>
      </div>
    </section>
  );
}
