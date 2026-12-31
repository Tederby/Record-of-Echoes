"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import type { SongSummary } from "@/lib/types";
import { playSfx } from "@/lib/sfx";

interface CommandPaletteProps {
  songs: SongSummary[];
}

const LANGUAGE_BADGE: Record<string, string> = {
  indonesia: "ID",
  english: "EN",
  romaji: "RJ",
  original: "原",
};

export default function CommandPalette({ songs }: CommandPaletteProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return songs;
    return songs.filter((song) => {
      const m = song.metadata;
      const haystack = [
        m.title,
        m.title_original ?? "",
        m.title_romaji ?? "",
        m.artist,
        m.vocalist ?? "",
        ...m.tags,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [songs, query]);

  const safeIndex = Math.min(selectedIndex, Math.max(0, matches.length - 1));

  useEffect(() => {
    const openPalette = () => {
      setOpen(true);
      setQuery("");
      setSelectedIndex(0);
      playSfx("click");
      setTimeout(() => inputRef.current?.focus(), 15);
    };

    const onCustomOpen = () => openPalette();
    const onKeyDown = (e: KeyboardEvent) => {
      const isEditable =
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (open) {
          setOpen(false);
        } else {
          openPalette();
        }
        return;
      }

      if (e.key === "/" && !isEditable && !open) {
        e.preventDefault();
        openPalette();
        return;
      }

      if (!open) return;

      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
        return;
      }

      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) =>
          matches.length > 0 ? (prev + 1) % matches.length : 0
        );
        return;
      }

      if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) =>
          matches.length > 0
            ? (prev - 1 + matches.length) % matches.length
            : 0
        );
        return;
      }

      if (e.key === "Enter" && matches[safeIndex]) {
        e.preventDefault();
        const target = matches[safeIndex];
        setOpen(false);
        playSfx("snap");
        router.push(`/${target.slug.join("/")}`);
      }
    };

    window.addEventListener("roe:open-palette", onCustomOpen);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("roe:open-palette", onCustomOpen);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, matches, safeIndex, router]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Catalog Index Palette"
      onClick={(e) => {
        if (e.target === e.currentTarget) setOpen(false);
      }}
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/65 px-4 pt-[12vh] backdrop-blur-xs"
    >
      <div className="w-full max-w-[600px] overflow-hidden border-[1.5px] border-[var(--rule-strong)] bg-[var(--bg)] shadow-2xl">
        <div className="flex items-center gap-3 border-b border-[var(--rule-strong)] bg-[var(--paper)] px-4 py-3">
          <span className="font-mono text-[11px] font-semibold tracking-[0.12em] text-[var(--accent)]">
            INDEX /
          </span>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Search title, kanji, producer, vocalist, or tag..."
            className="flex-1 border-0 bg-transparent font-mono text-[13px] text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="cursor-pointer border border-[var(--rule)] px-2 py-0.5 font-mono text-[10px] text-[var(--ink-muted)] hover:border-[var(--ink)] hover:text-[var(--ink)]"
          >
            Esc
          </button>
        </div>

        <ul className="m-0 max-h-[360px] list-none overflow-y-auto p-0">
          {matches.length === 0 ? (
            <li className="px-4 py-6 font-mono text-xs text-[var(--ink-faint)]">
              No matching discs found.
            </li>
          ) : (
            matches.map((song, idx) => {
              const isSelected = idx === safeIndex;
              return (
                <li
                  key={song.slug.join("/")}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={() => {
                    setOpen(false);
                    playSfx("snap");
                    router.push(`/${song.slug.join("/")}`);
                  }}
                  className={`flex cursor-pointer items-center justify-between gap-3 border-b border-[var(--rule)] px-4 py-2.5 transition-colors ${
                    isSelected ? "bg-[var(--accent-soft)]" : "hover:bg-[var(--paper-hover)]"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <span className="font-serif text-[16.5px] font-medium text-[var(--ink)]">
                        {song.metadata.title}
                      </span>
                      {song.metadata.title_original && (
                        <span className="font-jp text-[12px] text-[var(--ink-muted)]">
                          {song.metadata.title_original}
                        </span>
                      )}
                    </div>
                    <p className="truncate font-mono text-[10.5px] text-[var(--ink-muted)]">
                      {song.metadata.artist}
                      {song.metadata.vocalist &&
                        song.metadata.vocalist !== song.metadata.artist &&
                        ` · ${song.metadata.vocalist}`}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    {song.availableLanguages.map((lang) => (
                      <span
                        key={lang}
                        className={`border px-1.5 py-0.5 font-mono text-[10px] ${
                          lang === "indonesia"
                            ? "border-[var(--accent)] text-[var(--accent)]"
                            : "border-[var(--rule)] text-[var(--ink-muted)]"
                        }`}
                      >
                        {LANGUAGE_BADGE[lang] ?? lang.slice(0, 2).toUpperCase()}
                      </span>
                    ))}
                  </div>
                </li>
              );
            })
          )}
        </ul>

        <div className="flex items-center justify-between bg-[var(--paper)] px-4 py-2 font-mono text-[10px] text-[var(--ink-faint)] tabular">
          <span>↑↓ Navigate · Enter Open Booklet</span>
          <span>
            {matches.length} {matches.length === 1 ? "disc" : "discs"}
          </span>
        </div>
      </div>
    </div>
  );
}
