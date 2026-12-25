"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import Link from "next/link";
import type { SongSummary } from "@/lib/types";
import { getLanguageLabel } from "@/lib/types";
import { getYouTubeThumbnail } from "@/lib/youtube";

const LANGUAGE_BADGE: Record<string, string> = {
  indonesia: "ID",
  english: "EN",
  romaji: "RJ",
  original: "原",
};

function getLanguageBadge(key: string): string {
  return LANGUAGE_BADGE[key] ?? key.slice(0, 2).toUpperCase();
}

function normalize(str: string): string {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export type SortOption =
  | "translated_desc"
  | "translated_asc"
  | "release_desc"
  | "release_asc"
  | "title_asc"
  | "title_desc"
  | "artist_asc";

interface SongListProps {
  songs: SongSummary[];
  showSearch?: boolean;
  showSort?: boolean;
  defaultPageSize?: number;
  defaultLayout?: "list" | "grid";
}

export default function SongList({
  songs,
  showSearch = true,
  showSort = true,
  defaultPageSize = 12,
  defaultLayout = "list",
}: SongListProps) {
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("translated_desc");
  const [layout, setLayout] = useState<"list" | "grid">(defaultLayout);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!showSearch) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === "/" &&
        !(e.target instanceof HTMLInputElement) &&
        !(e.target instanceof HTMLTextAreaElement) &&
        !(e.target instanceof HTMLSelectElement)
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showSearch]);

  const filtered = useMemo(() => {
    const raw = query.trim();
    if (!raw) return songs;

    const tokens = normalize(raw).split(/\s+/).filter(Boolean);
    return songs.filter((song) => {
      const m = song.metadata;
      const haystack = normalize(
        [
          m.title,
          m.title_original ?? "",
          m.title_romaji ?? "",
          m.artist,
          m.vocalist ?? "",
          m.producer ?? "",
          m.mv ?? "",
          m.album ?? "",
          ...m.tags,
        ].join(" ")
      );
      return tokens.every((token) => haystack.includes(token));
    });
  }, [songs, query]);

  const sorted = useMemo(() => {
    const list = [...filtered];
    list.sort((a, b) => {
      switch (sortBy) {
        case "translated_desc":
          return (b.metadata.translated_date ?? "").localeCompare(
            a.metadata.translated_date ?? ""
          );
        case "translated_asc":
          return (a.metadata.translated_date ?? "9999-99-99").localeCompare(
            b.metadata.translated_date ?? "9999-99-99"
          );
        case "release_desc":
          return (b.metadata.release_date ?? "").localeCompare(
            a.metadata.release_date ?? ""
          );
        case "release_asc":
          return (a.metadata.release_date ?? "9999-99-99").localeCompare(
            b.metadata.release_date ?? "9999-99-99"
          );
        case "title_asc":
          return a.metadata.title.localeCompare(b.metadata.title, undefined, {
            sensitivity: "base",
          });
        case "title_desc":
          return b.metadata.title.localeCompare(a.metadata.title, undefined, {
            sensitivity: "base",
          });
        case "artist_asc":
          return a.metadata.artist.localeCompare(b.metadata.artist, undefined, {
            sensitivity: "base",
          });
        default:
          return 0;
      }
    });
    return list;
  }, [filtered, sortBy]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = sorted.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endIdx = Math.min(safePage * pageSize, sorted.length);
  const paginated = sorted.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  return (
    <div>
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--rule)] py-4">
        {showSearch ? (
          <div className="relative min-w-[210px] flex-1 max-w-[390px]">
            <input
              ref={searchInputRef}
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setCurrentPage(1);
              }}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  if (query) {
                    setQuery("");
                    setCurrentPage(1);
                  } else {
                    searchInputRef.current?.blur();
                  }
                }
              }}
              placeholder="Search title, producer, vocalist, tag... ( / )"
              aria-label="Search catalog"
              className="w-full border-0 border-b border-[var(--rule)] bg-transparent py-1.5 pr-7 font-sans text-sm text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:border-[var(--ink)] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setCurrentPage(1);
                  searchInputRef.current?.focus();
                }}
                aria-label="Clear search"
                className="absolute right-0 top-1/2 -translate-y-1/2 px-1.5 py-0.5 font-mono text-xs text-[var(--ink-faint)] transition-colors hover:text-[var(--ink)]"
              >
                ×
              </button>
            )}
          </div>
        ) : (
          <span className="font-mono text-[11.5px] text-[var(--ink-faint)] tabular">
            {sorted.length} {sorted.length === 1 ? "song" : "songs"}
          </span>
        )}

        <div className="flex flex-wrap items-center gap-3">
          {showSort && (
            <select
              aria-label="Sort songs"
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value as SortOption);
                setCurrentPage(1);
              }}
              className="cursor-pointer border border-[var(--rule)] bg-transparent px-2.5 py-1.5 font-sans text-xs text-[var(--ink)] transition-colors hover:border-[var(--ink)] focus:border-[var(--ink)] focus:outline-none"
            >
              <option value="translated_desc" className="bg-[var(--paper)] text-[var(--ink)]">
                Newest translation
              </option>
              <option value="translated_asc" className="bg-[var(--paper)] text-[var(--ink)]">
                Oldest translation
              </option>
              <option value="release_desc" className="bg-[var(--paper)] text-[var(--ink)]">
                Newest release
              </option>
              <option value="release_asc" className="bg-[var(--paper)] text-[var(--ink)]">
                Oldest release
              </option>
              <option value="title_asc" className="bg-[var(--paper)] text-[var(--ink)]">
                Title A → Z
              </option>
              <option value="title_desc" className="bg-[var(--paper)] text-[var(--ink)]">
                Title Z → A
              </option>
              <option value="artist_asc" className="bg-[var(--paper)] text-[var(--ink)]">
                Artist A → Z
              </option>
            </select>
          )}

          <div
            className="inline-flex border border-[var(--rule)]"
            role="group"
            aria-label="Catalog view"
          >
            <button
              type="button"
              aria-pressed={layout === "list"}
              onClick={() => setLayout("list")}
              className={`cursor-pointer px-3 py-1.5 font-sans text-xs font-medium transition-colors ${
                layout === "list"
                  ? "bg-[var(--ink)] text-[var(--bg)]"
                  : "text-[var(--ink-muted)] hover:bg-[var(--paper-hover)] hover:text-[var(--ink)]"
              }`}
            >
              List
            </button>
            <button
              type="button"
              aria-pressed={layout === "grid"}
              onClick={() => setLayout("grid")}
              className={`cursor-pointer border-l border-[var(--rule)] px-3 py-1.5 font-sans text-xs font-medium transition-colors ${
                layout === "grid"
                  ? "bg-[var(--ink)] text-[var(--bg)]"
                  : "text-[var(--ink-muted)] hover:bg-[var(--paper-hover)] hover:text-[var(--ink)]"
              }`}
            >
              Gallery
            </button>
          </div>
        </div>
      </div>

      {/* Results */}
      {sorted.length === 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 py-12">
          <p className="font-serif text-base italic text-[var(--ink-muted)]">
            No songs match your search.
          </p>
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setCurrentPage(1);
                searchInputRef.current?.focus();
              }}
              className="cursor-pointer border border-[var(--rule)] px-3 py-1 font-sans text-xs text-[var(--ink)] transition-colors hover:border-[var(--ink)] hover:bg-[var(--paper-hover)]"
            >
              Clear search
            </button>
          )}
        </div>
      ) : layout === "list" ? (
        <ul className="m-0 list-none p-0">
          {paginated.map((song, idx) => {
            const thumb =
              song.metadata.cover ||
              (song.metadata.source_url
                ? getYouTubeThumbnail(song.metadata.source_url, "mqdefault")
                : null);
            const rowNum = String(startIdx + idx).padStart(2, "0");

            return (
              <li key={song.slug.join("/")}>
                <Link
                  href={`/${song.slug.join("/")}`}
                  className="group grid grid-cols-[96px_1fr] items-center gap-x-3.5 gap-y-2 border-b border-[var(--rule)] px-1 py-3.5 transition-colors hover:bg-[var(--paper-hover)] sm:grid-cols-[30px_132px_1fr_auto_auto] sm:gap-x-4 sm:px-2.5 sm:py-4"
                >
                  <span className="hidden font-mono text-xs text-[var(--ink-faint)] tabular sm:block">
                    {rowNum}
                  </span>

                  <div className="print-plate w-[96px] shrink-0 sm:w-[132px]">
                    <div className="aspect-video w-full overflow-hidden bg-[var(--paper-hover)]">
                      {thumb ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={thumb}
                          alt={song.metadata.title}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center font-jp text-lg text-[var(--ink-faint)]">
                          音
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                      <h2 className="font-serif text-[18.5px] font-medium leading-snug tracking-[-0.01em] text-[var(--ink)] transition-colors group-hover:text-[var(--accent)] sm:text-[20.5px]">
                        {song.metadata.title}
                      </h2>
                      {song.metadata.title_original && (
                        <span className="font-jp text-[13px] text-[var(--ink-muted)]">
                          {song.metadata.title_original}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 truncate font-sans text-[12.5px] text-[var(--ink-muted)]">
                      {song.metadata.artist}
                      {song.metadata.vocalist &&
                        song.metadata.vocalist !== song.metadata.artist && (
                          <span> · {song.metadata.vocalist}</span>
                        )}
                    </p>
                  </div>

                  <div className="col-start-2 flex items-center gap-1 sm:col-start-auto">
                    {song.availableLanguages.map((lang) => (
                      <span
                        key={lang}
                        title={getLanguageLabel(lang)}
                        className={`border px-1.5 py-0.5 font-mono text-[10.5px] font-medium ${
                          lang === "indonesia"
                            ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                            : "border-[var(--rule)] text-[var(--ink-muted)]"
                        }`}
                      >
                        {getLanguageBadge(lang)}
                      </span>
                    ))}
                  </div>

                  <span className="hidden whitespace-nowrap text-right font-mono text-[11.5px] text-[var(--ink-faint)] tabular sm:block">
                    {song.metadata.translated_date ?? "—"}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        /* Gallery mode: CD Sleeve + subtle disc-peek on hover */
        <ul className="m-0 grid list-none grid-cols-1 gap-x-6 gap-y-8 p-0 pt-7 sm:grid-cols-2 lg:grid-cols-3">
          {paginated.map((song) => {
            const thumb =
              song.metadata.cover ||
              (song.metadata.source_url
                ? getYouTubeThumbnail(song.metadata.source_url, "hqdefault")
                : null);

            return (
              <li key={song.slug.join("/")}>
                <Link
                  href={`/${song.slug.join("/")}`}
                  className="group flex h-full flex-col border-b border-[var(--rule)] pb-4"
                >
                  <div className="cd-sleeve mb-3.5 pr-4">
                    <span className="cd-disc" aria-hidden="true" />
                    <div className="print-plate relative z-10">
                      <div className="aspect-video w-full overflow-hidden bg-[var(--paper-hover)]">
                        {thumb ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={thumb}
                            alt={song.metadata.title}
                            loading="lazy"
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

                  <h2 className="font-serif text-[19px] font-medium leading-tight text-[var(--ink)] transition-colors group-hover:text-[var(--accent)]">
                    {song.metadata.title}
                  </h2>
                  {song.metadata.title_original && (
                    <p className="mt-0.5 truncate font-jp text-[13px] text-[var(--ink-muted)]">
                      {song.metadata.title_original}
                    </p>
                  )}
                  <p className="mt-1 truncate font-sans text-[12.5px] text-[var(--ink-muted)]">
                    {song.metadata.artist}
                    {song.metadata.vocalist &&
                      song.metadata.vocalist !== song.metadata.artist && (
                        <span> · {song.metadata.vocalist}</span>
                      )}
                  </p>

                  <div className="mt-auto flex items-center justify-between gap-2 pt-3">
                    <div className="flex items-center gap-1">
                      {song.availableLanguages.map((lang) => (
                        <span
                          key={lang}
                          title={getLanguageLabel(lang)}
                          className={`border px-1.5 py-0.5 font-mono text-[10px] font-medium ${
                            lang === "indonesia"
                              ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                              : "border-[var(--rule)] text-[var(--ink-muted)]"
                          }`}
                        >
                          {getLanguageBadge(lang)}
                        </span>
                      ))}
                    </div>
                    <span className="font-mono text-[11px] text-[var(--ink-faint)] tabular">
                      {song.metadata.translated_date ?? ""}
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      {/* Pagination */}
      {sorted.length > 0 && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 font-mono text-[11.5px] text-[var(--ink-faint)] tabular">
          <span>
            {startIdx}–{endIdx} of {sorted.length} {sorted.length === 1 ? "song" : "songs"}
          </span>

          {totalPages > 1 && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={safePage === 1}
                aria-label="Previous page"
                className="cursor-pointer border border-[var(--rule)] px-2.5 py-1 text-[var(--ink)] transition-colors hover:border-[var(--ink)] hover:bg-[var(--paper-hover)] disabled:cursor-not-allowed disabled:opacity-30"
              >
                ←
              </button>
              <span className="px-2 tabular">
                {safePage} / {totalPages}
              </span>
              <button
                type="button"
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                disabled={safePage === totalPages}
                aria-label="Next page"
                className="cursor-pointer border border-[var(--rule)] px-2.5 py-1 text-[var(--ink)] transition-colors hover:border-[var(--ink)] hover:bg-[var(--paper-hover)] disabled:cursor-not-allowed disabled:opacity-30"
              >
                →
              </button>
            </div>
          )}

          <label className="inline-flex items-center gap-2">
            <span>Per page</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="cursor-pointer border border-[var(--rule)] bg-transparent px-1.5 py-1 text-[var(--ink)] transition-colors hover:border-[var(--ink)] focus:outline-none"
            >
              <option value={6} className="bg-[var(--paper)] text-[var(--ink)]">
                6
              </option>
              <option value={12} className="bg-[var(--paper)] text-[var(--ink)]">
                12
              </option>
              <option value={24} className="bg-[var(--paper)] text-[var(--ink)]">
                24
              </option>
              <option value={48} className="bg-[var(--paper)] text-[var(--ink)]">
                48
              </option>
            </select>
          </label>
        </div>
      )}
    </div>
  );
}
