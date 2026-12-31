"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import ReactMarkdown from "react-markdown";
import remarkBreaks from "remark-breaks";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import TagChip from "@/app/components/TagChip";
import VideoEmbed from "@/app/components/VideoEmbed";
import type { Song } from "@/lib/types";
import { getLanguageLabel } from "@/lib/types";
import { playSfx } from "@/lib/sfx";

interface SongDetailProps {
  song: Song;
}

function preprocessFurigana(content: string): string {
  return content.replace(
    /\{([^|{}]+)\|([^|{}]+)\}/g,
    (_match, base: string, reading: string) =>
      `<ruby>${base}<rp>(</rp><rt>${reading}</rt><rp>)</rp></ruby>`
  );
}

function splitStanzas(content: string): string[] {
  return content
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean);
}

export default function SongDetail({ song }: SongDetailProps) {
  const { metadata, availableLanguages } = song;

  const [activeLanguage, setActiveLanguage] = useState<string>(
    availableLanguages.includes("indonesia")
      ? "indonesia"
      : availableLanguages[0]
  );
  const [sideBySide, setSideBySide] = useState(false);
  const [secondLanguage, setSecondLanguage] = useState<string>(() => {
    const others = availableLanguages.filter((l) => l !== activeLanguage);
    if (others.includes("original")) return "original";
    return others[0] ?? activeLanguage;
  });
  const [showFurigana, setShowFurigana] = useState(true);
  const [verticalJp, setVerticalJp] = useState(false);
  const [discSpinning, setDiscSpinning] = useState(true);
  const [fontScale, setFontScale] = useState<number>(1);
  const [markedStanza, setMarkedStanza] = useState<number | null>(null);
  const [hoveredStanza, setHoveredStanza] = useState<number | null>(null);
  const [copiedFull, setCopiedFull] = useState(false);

  useEffect(() => {
    try {
      const saved = parseFloat(localStorage.getItem("roe-font-scale") ?? "1");
      if (!Number.isNaN(saved) && saved >= 0.85 && saved <= 1.3) {
        queueMicrotask(() => setFontScale(saved));
      }
    } catch {
      // ignore
    }
  }, []);

  const updateFontScale = useCallback((delta: number) => {
    setFontScale((prev) => {
      const next = Math.min(
        1.3,
        Math.max(0.85, Math.round((prev + delta) * 20) / 20)
      );
      try {
        localStorage.setItem("roe-font-scale", String(next));
      } catch {
        // ignore
      }
      return next;
    });
    playSfx("click");
  }, []);

  const handleLanguageChange = useCallback(
    (newLang: string) => {
      setActiveLanguage(newLang);
      setMarkedStanza(null);
      if (secondLanguage === newLang) {
        const others = availableLanguages.filter((l) => l !== newLang);
        if (others.length > 0) {
          setSecondLanguage(
            others.includes("original") ? "original" : others[0]
          );
        }
      }
      playSfx("click");
    },
    [secondLanguage, availableLanguages]
  );

  const hasOriginalVisible =
    activeLanguage === "original" ||
    (sideBySide && secondLanguage === "original");

  // Keyboard shortcuts: 1-9 language, S side-by-side, F furigana, V vertical JP
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey
      ) {
        return;
      }

      const num = parseInt(e.key, 10);
      if (num >= 1 && num <= availableLanguages.length) {
        e.preventDefault();
        handleLanguageChange(availableLanguages[num - 1]);
        return;
      }

      if (e.key === "s" || e.key === "S") {
        if (availableLanguages.length >= 2) {
          e.preventDefault();
          setSideBySide((prev) => !prev);
          playSfx("snap");
        }
        return;
      }

      if (e.key === "f" || e.key === "F") {
        e.preventDefault();
        setShowFurigana((prev) => !prev);
        playSfx("click");
        return;
      }

      if ((e.key === "v" || e.key === "V") && hasOriginalVisible) {
        e.preventDefault();
        setVerticalJp((prev) => !prev);
        playSfx("snap");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [availableLanguages, handleLanguageChange, hasOriginalVisible]);

  const primaryContent = song.languages[activeLanguage]?.content ?? "";
  const secondaryContent = song.languages[secondLanguage]?.content ?? "";

  const primaryStanzas = useMemo(
    () => splitStanzas(primaryContent),
    [primaryContent]
  );
  const secondaryStanzas = useMemo(
    () => splitStanzas(secondaryContent),
    [secondaryContent]
  );

  const canAlignStanzas =
    sideBySide &&
    !verticalJp &&
    primaryStanzas.length > 0 &&
    primaryStanzas.length === secondaryStanzas.length;

  const hasRubyMarkup =
    primaryContent.includes("{") ||
    (sideBySide && secondaryContent.includes("{"));

  const targetNote = song.languages[activeLanguage]?.frontmatter?.note?.trim();
  const originalNote = song.languages["original"]?.frontmatter?.note?.trim();
  const activeNote = targetNote || originalNote || null;
  const noteLanguage = targetNote ? activeLanguage : "original";

  const credits: { label: string; value: string | undefined }[] = [
    { label: "Producer", value: metadata.producer || metadata.artist },
    { label: "Vocalist", value: metadata.vocalist },
    { label: "Lyrics", value: metadata.lyricist },
    { label: "Arrangement", value: metadata.arranger },
    { label: "MV", value: metadata.mv },
    { label: "Illustration", value: metadata.illustrator },
    { label: "Album", value: metadata.album },
    { label: "Released", value: metadata.release_date },
    { label: "Translated", value: metadata.translated_date },
  ];

  const handleCopyFull = async () => {
    try {
      await navigator.clipboard.writeText(primaryContent);
      setCopiedFull(true);
      playSfx("snap");
      setTimeout(() => setCopiedFull(false), 1600);
    } catch {
      // ignore
    }
  };

  const lyricStyle = {
    "--lyric-size": `${1.14 * fontScale}rem`,
  } as React.CSSProperties;

  return (
    <article
      className={`mt-6 ${!showFurigana ? "no-furigana" : ""}`}
      style={lyricStyle}
    >
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[276px_1fr_32px] lg:gap-11">
        {/* Sticky Left Sleeve / Liner Notes */}
        <aside className="border-t-2 border-[var(--rule-strong)] pt-4 lg:sticky lg:top-[72px]">
          <div className="flex items-start justify-between gap-3">
            <h1 className="font-serif text-[28px] font-medium leading-[1.12] tracking-[-0.02em] text-[var(--ink)]">
              {metadata.title}
            </h1>
            <button
              type="button"
              onClick={() => {
                setDiscSpinning((prev) => !prev);
                playSfx("click");
              }}
              aria-label={discSpinning ? "Pause spinning disc" : "Resume spinning disc"}
              title="Click to pause/spin disc"
              className={`mini-spin-cd mt-1 cursor-pointer ${!discSpinning ? "is-paused" : ""}`}
            />
          </div>
          {metadata.title_original && (
            <p className="mt-1.5 font-jp text-[15.5px] text-[var(--accent)]">
              {metadata.title_original}
            </p>
          )}
          {metadata.title_romaji && (
            <p className="mt-0.5 font-mono text-[11px] text-[var(--ink-faint)]">
              {metadata.title_romaji}
            </p>
          )}

          {metadata.source_url && (
            <div className="mt-5">
              <VideoEmbed
                url={metadata.source_url}
                title={metadata.title}
                cover={metadata.cover}
                caption={`${metadata.artist}${metadata.vocalist ? ` · ${metadata.vocalist}` : ""}`}
              />
            </div>
          )}

          <dl className="mt-5 border-t border-[var(--rule)]">
            {credits
              .filter((item) => item.value)
              .map((item) => (
                <div
                  key={item.label}
                  className="grid grid-cols-[84px_1fr] gap-2.5 border-b border-[var(--rule)] py-2 font-sans text-[12.5px]"
                >
                  <dt className="text-[var(--ink-faint)]">{item.label}</dt>
                  <dd className="m-0 font-medium text-[var(--ink)] break-words">
                    {item.value}
                  </dd>
                </div>
              ))}
          </dl>

          {metadata.tags.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {metadata.tags.map((tag) => (
                <TagChip key={tag} tag={tag} />
              ))}
            </div>
          )}
        </aside>

        {/* Center Lyric Booklet */}
        <section className="min-w-0 border-t-2 border-[var(--rule-strong)] pt-4">
          {/* Controls Bar */}
          <div className="mb-7 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--rule)] pb-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Select primary language"
                value={activeLanguage}
                onChange={(e) => handleLanguageChange(e.target.value)}
                className="cursor-pointer border border-[var(--rule)] bg-transparent px-2.5 py-1.5 font-sans text-xs font-medium text-[var(--ink)] focus:border-[var(--ink)] focus:outline-none"
              >
                {availableLanguages.map((lang, i) => (
                  <option
                    key={lang}
                    value={lang}
                    className="bg-[var(--paper)] text-[var(--ink)]"
                  >
                    {getLanguageLabel(lang)}
                    {i < 9 ? ` [${i + 1}]` : ""}
                  </option>
                ))}
              </select>

              {availableLanguages.length >= 2 && (
                <button
                  type="button"
                  aria-pressed={sideBySide}
                  onClick={() => {
                    setSideBySide((prev) => !prev);
                    playSfx("snap");
                  }}
                  className={`cursor-pointer border px-2.5 py-1.5 font-sans text-xs font-medium transition-colors ${
                    sideBySide
                      ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--bg)]"
                      : "border-[var(--rule)] text-[var(--ink-muted)] hover:border-[var(--ink)] hover:text-[var(--ink)]"
                  }`}
                  title="Side-by-side booklet spread (shortcut: S)"
                >
                  Booklet Spread [S]
                </button>
              )}

              {sideBySide && availableLanguages.length >= 2 && (
                <select
                  aria-label="Select comparison language"
                  value={secondLanguage}
                  onChange={(e) => {
                    setSecondLanguage(e.target.value);
                    playSfx("click");
                  }}
                  className="cursor-pointer border border-[var(--rule)] bg-transparent px-2 py-1.5 font-sans text-xs text-[var(--ink)] focus:border-[var(--ink)] focus:outline-none"
                >
                  {availableLanguages
                    .filter((l) => l !== activeLanguage)
                    .map((lang) => (
                      <option
                        key={lang}
                        value={lang}
                        className="bg-[var(--paper)] text-[var(--ink)]"
                      >
                        vs. {getLanguageLabel(lang)}
                      </option>
                    ))}
                </select>
              )}

              {hasOriginalVisible && (
                <button
                  type="button"
                  aria-pressed={verticalJp}
                  onClick={() => {
                    setVerticalJp((prev) => !prev);
                    playSfx("snap");
                  }}
                  className={`cursor-pointer border px-2.5 py-1.5 font-mono text-xs transition-colors ${
                    verticalJp
                      ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                      : "border-[var(--accent)] text-[var(--accent)] hover:bg-[var(--accent-soft)]"
                  }`}
                  title="Toggle traditional vertical Japanese typesetting (shortcut: V)"
                >
                  {verticalJp ? "横 Yokogaki [V]" : "縦 Tategaki [V]"}
                </button>
              )}

              {hasRubyMarkup && (
                <button
                  type="button"
                  aria-pressed={showFurigana}
                  onClick={() => {
                    setShowFurigana((prev) => !prev);
                    playSfx("click");
                  }}
                  className={`cursor-pointer border px-2.5 py-1.5 font-sans text-xs transition-colors ${
                    showFurigana
                      ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                      : "border-[var(--rule)] text-[var(--ink-muted)]"
                  }`}
                  title="Toggle furigana (shortcut: F)"
                >
                  ふりがな [F]
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <div className="inline-flex border border-[var(--rule)] font-sans text-xs">
                <button
                  type="button"
                  onClick={() => updateFontScale(-0.05)}
                  className="cursor-pointer px-2 py-1 text-[var(--ink-muted)] hover:bg-[var(--paper-hover)] hover:text-[var(--ink)]"
                  aria-label="Decrease font size"
                >
                  A−
                </button>
                <button
                  type="button"
                  onClick={() => updateFontScale(0.05)}
                  className="cursor-pointer border-l border-[var(--rule)] px-2 py-1 text-[var(--ink-muted)] hover:bg-[var(--paper-hover)] hover:text-[var(--ink)]"
                  aria-label="Increase font size"
                >
                  A+
                </button>
              </div>

              <button
                type="button"
                onClick={handleCopyFull}
                className="cursor-pointer border border-[var(--rule)] px-2.5 py-1 font-sans text-xs text-[var(--ink)] transition-colors hover:border-[var(--ink)]"
              >
                {copiedFull ? "Copied" : "Copy"}
              </button>
            </div>
          </div>

          {/* Column Labels */}
          <div
            className={`mb-4 grid gap-7 pl-[42px] font-mono text-[10.5px] uppercase tracking-[0.08em] text-[var(--accent)] ${
              sideBySide ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1"
            }`}
          >
            <span>{getLanguageLabel(activeLanguage)}</span>
            {sideBySide && (
              <span className="hidden md:block md:pl-6">
                {getLanguageLabel(secondLanguage)}
              </span>
            )}
          </div>

          {/* Lyrics Content */}
          {canAlignStanzas ? (
            <div className="booklet-spread">
              {primaryStanzas.map((stanza, idx) => {
                const isMarked = markedStanza === idx;
                const isHovered = hoveredStanza === idx;
                return (
                  <div
                    key={idx}
                    onMouseEnter={() => setHoveredStanza(idx)}
                    onMouseLeave={() => setHoveredStanza(null)}
                    onClick={() => {
                      setMarkedStanza((prev) => (prev === idx ? null : idx));
                      playSfx("click");
                    }}
                    className={`group mb-5 grid cursor-pointer grid-cols-[28px_1fr] gap-3 border-l-2 py-2 pl-2.5 pr-2 transition-colors ${
                      isMarked
                        ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                        : isHovered
                          ? "border-[var(--accent)] bg-[var(--accent-soft)]/70"
                          : "border-transparent hover:border-[var(--rule-strong)]"
                    }`}
                    title="Click to bookmark stanza"
                  >
                    <span className="pt-1 font-mono text-[11px] text-[var(--ink-faint)] tabular">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-9">
                      <div
                        className={`lyric-body ${
                          activeLanguage === "original" ? "is-original" : ""
                        }`}
                      >
                        <ReactMarkdown
                          remarkPlugins={[remarkBreaks, remarkGfm]}
                          rehypePlugins={[rehypeRaw]}
                        >
                          {preprocessFurigana(stanza)}
                        </ReactMarkdown>
                      </div>
                      <div
                        className={`lyric-body border-t border-dashed border-[var(--rule)] pt-3 text-[var(--ink-muted)] md:border-t-0 md:border-l md:border-solid md:pl-7 md:pt-0 ${
                          secondLanguage === "original" ? "is-original" : ""
                        }`}
                      >
                        <ReactMarkdown
                          remarkPlugins={[remarkBreaks, remarkGfm]}
                          rehypePlugins={[rehypeRaw]}
                        >
                          {preprocessFurigana(secondaryStanzas[idx])}
                        </ReactMarkdown>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : sideBySide ? (
            /* 2-column spread (also used when vertical Japanese mode is active) */
            <div className="booklet-spread grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-10">
              <div
                className={`lyric-body space-y-6 ${
                  activeLanguage === "original" ? "is-original" : ""
                } ${activeLanguage === "original" && verticalJp ? "tategaki-wrap" : ""}`}
              >
                <ReactMarkdown
                  remarkPlugins={[remarkBreaks, remarkGfm]}
                  rehypePlugins={[rehypeRaw]}
                >
                  {preprocessFurigana(primaryContent)}
                </ReactMarkdown>
              </div>
              <div
                className={`lyric-body space-y-6 border-t border-[var(--rule)] pt-6 text-[var(--ink-muted)] md:border-t-0 md:border-l md:pl-7 md:pt-0 ${
                  secondLanguage === "original" ? "is-original" : ""
                } ${secondLanguage === "original" && verticalJp ? "tategaki-wrap" : ""}`}
              >
                <ReactMarkdown
                  remarkPlugins={[remarkBreaks, remarkGfm]}
                  rehypePlugins={[rehypeRaw]}
                >
                  {preprocessFurigana(secondaryContent)}
                </ReactMarkdown>
              </div>
            </div>
          ) : activeLanguage === "original" && verticalJp ? (
            /* Single-language Traditional Vertical Japanese Mode */
            <div className="border border-[var(--rule)] bg-[var(--paper)] p-5">
              <div className="tategaki-wrap lyric-body is-original space-x-6 space-x-reverse">
                <ReactMarkdown
                  remarkPlugins={[remarkBreaks, remarkGfm]}
                  rehypePlugins={[rehypeRaw]}
                >
                  {preprocessFurigana(primaryContent)}
                </ReactMarkdown>
              </div>
            </div>
          ) : (
            /* Single-language view with stanza margin numbers & shiori mark */
            <div>
              {primaryStanzas.map((stanza, idx) => {
                const isMarked = markedStanza === idx;
                return (
                  <div
                    key={idx}
                    onClick={() => {
                      setMarkedStanza((prev) => (prev === idx ? null : idx));
                      playSfx("click");
                    }}
                    className={`mb-7 grid cursor-pointer grid-cols-[28px_1fr] gap-3 border-l-2 py-1 pl-2.5 transition-colors ${
                      isMarked
                        ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                        : "border-transparent hover:border-[var(--rule-strong)]"
                    }`}
                    title="Click to bookmark stanza"
                  >
                    <span className="pt-1 font-mono text-[11px] text-[var(--ink-faint)] tabular">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <div
                      className={`lyric-body ${
                        activeLanguage === "original" ? "is-original" : ""
                      }`}
                    >
                      <ReactMarkdown
                        remarkPlugins={[remarkBreaks, remarkGfm]}
                        rehypePlugins={[rehypeRaw]}
                      >
                        {preprocessFurigana(stanza)}
                      </ReactMarkdown>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Marginalia / Translator Note */}
          {activeNote && (
            <aside className="mt-10 border border-[var(--accent)] bg-[var(--accent-soft)] px-5 py-4 text-[15px] leading-relaxed text-[var(--ink)]">
              <p className="mb-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[var(--accent)]">
                Translator Margin Note · {getLanguageLabel(noteLanguage)}
              </p>
              <div className="prose prose-sm max-w-none font-serif text-[var(--ink-muted)]">
                <ReactMarkdown
                  remarkPlugins={[remarkBreaks, remarkGfm]}
                  rehypePlugins={[rehypeRaw]}
                >
                  {activeNote}
                </ReactMarkdown>
              </div>
            </aside>
          )}

          {/* Colophon */}
          <div className="mt-10 border-t border-[var(--rule)] pt-4 font-sans text-[12px] text-[var(--ink-faint)]">
            Shortcuts: <kbd className="font-mono">1–{availableLanguages.length}</kbd> switch language ·{" "}
            <kbd className="font-mono">S</kbd> booklet spread ·{" "}
            <kbd className="font-mono">V</kbd> vertical JP ·{" "}
            <kbd className="font-mono">F</kbd> furigana ·{" "}
            <kbd className="font-mono">/</kbd> index palette ·{" "}
            <kbd className="font-mono">T</kbd> theme.
          </div>
        </section>

        {/* Outer vertical Hashira running title */}
        <div
          className="hashira sticky top-[92px] hidden lg:block"
          aria-hidden="true"
        >
          {metadata.title_original || metadata.title}
        </div>
      </div>
    </article>
  );
}
