import { notFound } from "next/navigation";
import Link from "next/link";
import {
  getAllTagsWithSlugs,
  getSongSummariesByTagSlug,
} from "@/lib/lyrics";
import SongList from "@/app/components/SongList";
import type { Metadata } from "next";

export const dynamicParams = false;

export async function generateStaticParams() {
  const tags = getAllTagsWithSlugs();
  return tags.map(({ slug }) => ({ tag: slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ tag: string }>;
}): Promise<Metadata> {
  const { tag: slug } = await params;
  const result = getSongSummariesByTagSlug(decodeURIComponent(slug));
  const displayTag = result?.tag ?? slug;
  return {
    title: `#${displayTag} — Record of Echoes`,
    description: `Translations tagged "${displayTag}".`,
  };
}

export default async function TagPage({
  params,
}: {
  params: Promise<{ tag: string }>;
}) {
  const { tag: slug } = await params;
  const result = getSongSummariesByTagSlug(decodeURIComponent(slug));

  if (!result || result.songs.length === 0) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-[1080px] px-5 pb-12">
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-2 pt-7 font-sans text-xs text-[var(--ink-faint)]"
      >
        <Link href="/" className="hover:text-[var(--ink)]">
          Catalog
        </Link>
        <span>/</span>
        <Link href="/tags" className="hover:text-[var(--ink)]">
          Tags
        </Link>
        <span>/</span>
        <span className="text-[var(--ink)]">#{result.tag}</span>
      </nav>

      <section className="grid grid-cols-1 items-end gap-5 border-b-[1.5px] border-[var(--rule-strong)] py-7 sm:grid-cols-[1fr_auto]">
        <div>
          <p className="mb-1.5 font-mono text-xs text-[var(--accent)]">TAG</p>
          <h1 className="font-serif text-[2rem] font-medium leading-tight text-[var(--ink)] sm:text-[2.6rem]">
            #{result.tag}
          </h1>
        </div>

        <span className="font-mono text-xs text-[var(--ink-faint)] tabular">
          {result.songs.length} {result.songs.length === 1 ? "song" : "songs"} found
        </span>
      </section>

      <SongList songs={result.songs} showSearch={false} />
    </div>
  );
}
