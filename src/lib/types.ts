export interface SongFrontmatter {
  // === Required fields ===
  title: string;
  artist: string;
  tags: string[];

  // === Optional fields ===
  title_original?: string;
  album?: string;
  vocalist?: string;
  producer?: string;
  release_date?: string;
  note?: string;
  translator_note?: string;
  source_url?: string;
  translated_date?: string;
  cover?: string;

  // === Additional credits ===
  title_romaji?: string;
  mv?: string;
  lyricist?: string;
  arranger?: string;
  illustrator?: string;
  original_language?: string; // default: "ja"
}

export interface SongLanguageContent {
  frontmatter: SongFrontmatter;
  content: string;
}

export type LanguageKey = string;

export const LANGUAGE_LABELS: Record<string, string> = {
  indonesia: "Indonesia",
  english: "English",
  romaji: "Romaji",
  original: "原文",
};

export function getLanguageLabel(key: string): string {
  return (
    LANGUAGE_LABELS[key] ?? key.charAt(0).toUpperCase() + key.slice(1)
  );
}

export interface Song {
  slug: string[];
  artistSlug: string;
  metadata: SongFrontmatter;
  languages: Record<string, SongLanguageContent>;
  availableLanguages: string[];
  searchableText: string;
}

/**
 * Lightweight projection for catalog/listing pages.
 * Keeps homepage & index RSC payloads small by omitting raw lyrics text.
 */
export interface SongSummary {
  slug: string[];
  artistSlug: string;
  metadata: SongFrontmatter;
  availableLanguages: string[];
  excerpt?: string;
}

export interface ArtistInfo {
  slug: string;
  name: string;
  songCount: number;
}
