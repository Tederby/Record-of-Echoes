import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About — Record of Echoes",
  description:
    "Curator's note, translation philosophy, and copyright notice for Record of Echoes.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-[780px] px-5 pb-12">
      <section className="border-b-[1.5px] border-[var(--rule-strong)] py-10 sm:py-12">
        <p className="mb-2 font-sans text-xs font-medium tracking-[0.04em] text-[var(--accent)]">
          Curator&apos;s Note
        </p>
        <h1 className="font-serif text-[2.1rem] font-medium leading-[1.08] tracking-[-0.02em] text-[var(--ink)] sm:text-[3rem]">
          About Record of Echoes
        </h1>
        <p className="mt-3 font-serif text-[17.5px] italic text-[var(--ink-muted)]">
          A non-commercial lyric translation archive built for emotional nuance and calm reading.
        </p>
      </section>

      <div className="space-y-10 pt-10 font-serif text-[17.5px] leading-[1.8] text-[var(--ink)]">
        <section>
          <h2 className="mb-3 font-sans text-xs font-semibold uppercase tracking-[0.08em] text-[var(--accent)]">
            01 · Translation Approach
          </h2>
          <p className="mb-4">
            Translations in this archive prioritize <strong>emotional atmosphere and natural cadence</strong> over literal word-for-word syntax. Japanese lyrics—especially in Vocaloid and J-Pop—lean heavily on implied subjects, delicate particles, and layered imagery that flatten out when translated mechanically.
          </p>
          <p className="text-[var(--ink-muted)]">
            Every song page supports a <em>Side-by-side</em> view so readers can inspect translations directly alongside the original Japanese or romaji stanza by stanza.
          </p>
        </section>

        <section className="border-t border-[var(--rule)] pt-8">
          <h2 className="mb-3 font-sans text-xs font-semibold uppercase tracking-[0.08em] text-[var(--accent)]">
            02 · Copyright Notice
          </h2>
          <p className="mb-4">
            All original music, lyrics, illustrations, and music videos remain the exclusive property of their respective composers, producers, and publishers.
          </p>
          <p className="text-[var(--ink-muted)]">
            Record of Echoes is strictly non-commercial and maintained for cultural appreciation. If any rights holder requests an edit or removal, the entry will be updated promptly.
          </p>
        </section>

        <section className="border-t border-[var(--rule)] pt-8">
          <h2 className="mb-3 font-sans text-xs font-semibold uppercase tracking-[0.08em] text-[var(--accent)]">
            03 · Architecture
          </h2>
          <p className="text-[var(--ink-muted)]">
            All transcripts live directly inside the repository as plain Markdown files and are compiled statically (SSG) with Next.js without an external database.
          </p>
        </section>
      </div>
    </div>
  );
}
