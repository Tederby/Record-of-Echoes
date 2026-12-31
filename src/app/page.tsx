import {
  getAllSongSummaries,
  getAllArtists,
  getAllTags,
} from "@/lib/lyrics";
import HeroListeningDeck from "./components/HeroListeningDeck";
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

  return (
    <div className="mx-auto max-w-[1080px] px-5 pb-12">
      {/* Interactive 3D Jewel Case Listening Deck */}
      <HeroListeningDeck
        songs={songs}
        initialSongSlug={latestSong?.slug.join("/") ?? ""}
        artistCount={artists.length}
        tagCount={tags.length}
      />

      {/* Catalog */}
      <SongList songs={songs} />
    </div>
  );
}
