"use client";

import { useState } from "react";
import { extractYouTubeId } from "@/lib/youtube";

interface VideoEmbedProps {
  url: string;
  title?: string;
  caption?: string;
  cover?: string;
}

export default function VideoEmbed({
  url,
  title = "Music Video",
  caption,
  cover,
}: VideoEmbedProps) {
  const [activated, setActivated] = useState(false);
  const youtubeId = extractYouTubeId(url);

  if (youtubeId) {
    const thumbSrc =
      cover || `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`;

    return (
      <figure className="m-0">
        <div className="print-plate">
          <div className="relative aspect-video w-full overflow-hidden bg-[var(--paper-hover)]">
            {activated ? (
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1`}
                title={title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="absolute inset-0 h-full w-full border-0"
              />
            ) : (
              <button
                type="button"
                onClick={() => setActivated(true)}
                className="group relative block h-full w-full cursor-pointer text-left"
                aria-label={`Play video ${title}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={thumbSrc}
                  alt={title}
                  loading="eager"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
                <span className="absolute inset-0 flex items-center justify-center bg-black/15 transition-colors group-hover:bg-black/30">
                  <span className="inline-flex h-11 w-11 items-center justify-center border border-[#faf7f0]/90 bg-[#191714]/85 pl-0.5 text-sm text-[#faf7f0] transition-transform duration-150 group-hover:scale-105">
                    ▶
                  </span>
                </span>
              </button>
            )}
          </div>
        </div>
        {caption && (
          <figcaption className="mt-2 flex items-center justify-between gap-2 font-mono text-[10.5px] text-[var(--ink-faint)]">
            <span>{activated ? "YouTube Player" : "Click to play MV"}</span>
            <span className="truncate">{caption}</span>
          </figcaption>
        )}
      </figure>
    );
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 border border-[var(--rule)] bg-[var(--paper)] px-3.5 py-2 font-sans text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
    >
      <span>▶</span>
      <span>Open original recording</span>
      <span>↗</span>
    </a>
  );
}
