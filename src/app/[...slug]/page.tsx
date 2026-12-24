import { notFound } from "next/navigation";
import Link from "next/link";
import {
  getAllSongs,
  getAllArtists,
  getSongBySlug,
  getSongSummariesByArtist,
  isArtistSlug,
} from "@/lib/lyrics";
import SongDetail from "./SongDetail";
import SongList from "@/app/components/SongList";
import type { Metadata } from "next";

export const dynamicParams = false;

export async function generateStaticParams() {
  const songs = getAllSongs();
  const artists = getAllArtists();

  const params: { slug: string[] }[] = [];
  for (const artist of artists) {
    params.push({ slug: [artist.slug] });
  }
  for (const song of songs) {
    params.push({ slug: song.slug });
  }

  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;

  if (slug.length === 1) {
    const artistName = slug[0].replace(/_/g, " ");
    return {
      title: `${artistName} — Record of Echoes`,
      description: `Translated songs by ${artistName}.`,
    };
  }

  const song = getSongBySlug(slug);
  if (!song) {
    return { title: "Not Found — Record of Echoes" };
  }

  return {
    title: `${song.metadata.title} — ${song.metadata.artist} | Record of Echoes`,
    description: `Lyric translation of ${song.metadata.title}${song.metadata.title_original ? ` (${song.metadata.title_original})` : ""} by ${song.metadata.artist}.`,
  };
}

export default async function CatchAllPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;

  // 1 segment → Artist page
  if (slug.length === 1) {
    const artistSlug = slug[0];
    if (!isArtistSlug(artistSlug)) {
      notFound();
    }

    const songs = getSongSummariesByArtist(artistSlug);
    const artistName =
      songs[0]?.metadata.artist ?? artistSlug.replace(/_/g, " ");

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
          <Link href="/artists" className="hover:text-[var(--ink)]">
            Artists
          </Link>
          <span>/</span>
          <span className="text-[var(--ink)]">{artistName}</span>
        </nav>

        <section className="grid grid-cols-1 items-end gap-5 border-b-[1.5px] border-[var(--rule-strong)] py-7 sm:grid-cols-[1fr_auto]">
          <div>
            <p className="mb-1.5 font-mono text-xs text-[var(--accent)]">
              ARTIST
            </p>
            <h1 className="font-serif text-[2rem] font-medium leading-tight text-[var(--ink)] sm:text-[2.8rem]">
              {artistName}
            </h1>
          </div>
          <span className="font-mono text-xs text-[var(--ink-faint)] tabular">
            {songs.length} {songs.length === 1 ? "song" : "songs"} translated
          </span>
        </section>

        <SongList songs={songs} showSearch={false} />
      </div>
    );
  }

  // 2 or 3 segments → Song page
  const song = getSongBySlug(slug);
  if (!song) {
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
        <Link
          href={`/${song.artistSlug}`}
          className="hover:text-[var(--ink)]"
        >
          {song.metadata.artist}
        </Link>
        <span>/</span>
        <span className="truncate text-[var(--ink)]">{song.metadata.title}</span>
      </nav>

      <SongDetail song={song} />
    </div>
  );
}
