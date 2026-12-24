import Link from "next/link";
import { getAllTagsWithSlugs, getSongsByTag } from "@/lib/lyrics";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tag — Record of Echoes",
  description: "Telusuri terjemahan berdasarkan produser, vokalis, atau tema.",
};

export default function TagsIndexPage() {
  const tags = getAllTagsWithSlugs();

  return (
    <div className="mx-auto max-w-[1080px] px-5 pb-12">
      <section className="grid grid-cols-1 items-end gap-6 border-b-[1.5px] border-[var(--rule-strong)] py-10 sm:grid-cols-[1fr_auto] sm:gap-9 sm:py-12">
        <div>
          <p className="mb-2 font-sans text-xs font-medium tracking-[0.04em] text-[var(--accent)]">
            Klasifikasi Arsip
          </p>
          <h1 className="font-serif text-[2rem] font-medium leading-[1.08] tracking-[-0.02em] text-[var(--ink)] sm:text-[3rem]">
            Indeks Tag
          </h1>
          <p className="mt-3 max-w-[52ch] font-serif text-[17px] text-[var(--ink-muted)]">
            Pengelompokan lagu menurut vokalis, genre, seri, maupun produser.
          </p>
        </div>

        <aside className="obi-strip sm:min-h-[132px]" aria-hidden="true">
          <span className="obi-vertical">分類索引</span>
          <span className="font-mono text-[10.5px] opacity-80 tabular">
            {tags.length} tag
          </span>
        </aside>
      </section>

      <div className="flex flex-wrap gap-2.5 pt-8">
        {tags.map(({ tag, slug }) => {
          const count = getSongsByTag(tag).length;
          return (
            <Link
              key={tag}
              href={`/tags/${encodeURIComponent(slug)}`}
              className="group inline-flex items-center gap-2 border border-[var(--rule)] bg-[var(--paper)] px-3 py-1.5 font-mono text-[12px] text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <span>#{tag}</span>
              <span className="text-[11px] text-[var(--ink-faint)] group-hover:text-[var(--accent)] tabular">
                {count}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
