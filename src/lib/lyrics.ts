import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { tagToSlug } from "./tags";
import type {
  Song,
  SongSummary,
  SongFrontmatter,
  SongLanguageContent,
  ArtistInfo,
} from "./types";

const LYRICS_DIR = path.join(process.cwd(), "lyrics");
const METADATA_PRIORITY = ["original", "romaji", "indonesia", "english"];
const IGNORED_FILES = new Set(["README.md", "readme.md"]);

function findSongFolders(dir: string, segments: string[] = []): string[][] {
  const results: string[][] = [];
  if (!fs.existsSync(dir)) return results;

  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const hasMd = entries.some(
    (e) =>
      e.isFile() && e.name.endsWith(".md") && !IGNORED_FILES.has(e.name)
  );
  if (hasMd) {
    results.push([...segments]);
  }

  for (const entry of entries) {
    if (entry.isDirectory() && !entry.name.startsWith(".")) {
      results.push(
        ...findSongFolders(path.join(dir, entry.name), [
          ...segments,
          entry.name,
        ])
      );
    }
  }

  return results;
}

function discoverLanguages(songFolderPath: string): string[] {
  if (!fs.existsSync(songFolderPath)) return [];
  const entries = fs.readdirSync(songFolderPath, { withFileTypes: true });
  return entries
    .filter(
      (e) =>
        e.isFile() && e.name.endsWith(".md") && !IGNORED_FILES.has(e.name)
    )
    .map((e) => e.name.replace(/\.md$/, ""));
}

function sortLanguageKeys(keys: string[]): string[] {
  const knownOrder = ["original", "romaji", "indonesia", "english"];
  const known = knownOrder.filter((k) => keys.includes(k));
  const unknown = keys.filter((k) => !knownOrder.includes(k)).sort();
  return [...known, ...unknown];
}

function parseMarkdownFile(filePath: string): SongLanguageContent | null {
  if (!fs.existsSync(filePath)) return null;
  const raw = fs.readFileSync(filePath, "utf-8");
  const { data, content } = matter(raw);

  return {
    frontmatter: {
      title: data.title ?? "",
      artist: data.artist ?? "",
      tags: Array.isArray(data.tags) ? data.tags : [],
      title_original: data.title_original,
      album: data.album,
      vocalist: data.vocalist,
      producer: data.producer,
      release_date: data.release_date,
      note: data.note ?? data.translator_note ?? data.translate_note,
      translator_note: data.translator_note ?? data.note,
      source_url: data.source_url,
      translated_date: data.translated_date,
      cover: data.cover,
      title_romaji: data.title_romaji,
      mv: data.mv ?? data.mv_creator ?? data.movie ?? data.lyricist ?? data.lyricst,
      lyricist: data.lyricist ?? data.lyricst,
      arranger: data.arranger,
      illustrator: data.illustrator,
      original_language: data.original_language,
    },
    content: content.trim(),
  };
}

function resolvePrimaryMetadata(
  languages: Record<string, SongLanguageContent>,
  slugSegments: string[]
): SongFrontmatter {
  const orderedKeys = [
    ...METADATA_PRIORITY.filter((k) => k in languages),
    ...Object.keys(languages).filter((k) => !METADATA_PRIORITY.includes(k)),
  ];

  for (const key of orderedKeys) {
    const fm = languages[key]?.frontmatter;
    if (fm && (fm.title || fm.artist || fm.tags.length > 0)) {
      return fm;
    }
  }

  const firstKey = orderedKeys[0];
  const baseFm = firstKey
    ? languages[firstKey].frontmatter
    : { title: "", artist: "", tags: [] };

  return {
    ...baseFm,
    title:
      baseFm.title ||
      slugSegments[slugSegments.length - 1]?.replace(/_/g, " ") ||
      "Untitled",
    artist:
      baseFm.artist || slugSegments[0]?.replace(/_/g, " ") || "Unknown Artist",
  };
}

function loadSongLanguages(
  songFolderPath: string
): Record<string, SongLanguageContent> {
  const languages: Record<string, SongLanguageContent> = {};
  const langKeys = discoverLanguages(songFolderPath);

  for (const lang of langKeys) {
    const filePath = path.join(songFolderPath, `${lang}.md`);
    const parsed = parseMarkdownFile(filePath);
    if (parsed) {
      languages[lang] = parsed;
    }
  }

  return languages;
}

function buildSearchableText(
  metadata: SongFrontmatter,
  languages: Record<string, SongLanguageContent>
): string {
  const parts: string[] = [
    metadata.title,
    metadata.title_original ?? "",
    metadata.title_romaji ?? "",
    metadata.artist,
    metadata.vocalist ?? "",
    metadata.producer ?? "",
    metadata.mv ?? "",
    metadata.lyricist ?? "",
    metadata.arranger ?? "",
    metadata.illustrator ?? "",
    metadata.album ?? "",
    ...metadata.tags,
  ];

  for (const lang of Object.values(languages)) {
    parts.push(lang.content);
  }

  return parts.join(" ").toLowerCase();
}

function extractFirstStanzaExcerpt(content?: string): string | undefined {
  if (!content) return undefined;
  const firstBlock = content
    .split(/\n\s*\n/)[0]
    ?.replace(/\s+/g, " ")
    .replace(/[*_`]/g, "")
    .trim();
  if (!firstBlock) return undefined;
  return firstBlock.length > 140 ? `${firstBlock.slice(0, 140).trim()}…` : firstBlock;
}

export function toSongSummary(song: Song): SongSummary {
  const preferred =
    song.languages["indonesia"]?.content ??
    song.languages["english"]?.content ??
    song.languages["original"]?.content;

  return {
    slug: song.slug,
    artistSlug: song.artistSlug,
    metadata: song.metadata,
    availableLanguages: song.availableLanguages,
    excerpt: extractFirstStanzaExcerpt(preferred),
  };
}

export function getAllSongs(): Song[] {
  const songPaths = findSongFolders(LYRICS_DIR);

  const songs: Song[] = songPaths
    .map((segments) => {
      const songFolderPath = path.join(LYRICS_DIR, ...segments);
      const languages = loadSongLanguages(songFolderPath);
      const langKeys = Object.keys(languages);
      if (langKeys.length === 0) return null;

      const metadata = resolvePrimaryMetadata(languages, segments);
      const availableLanguages = sortLanguageKeys(langKeys);
      const searchableText = buildSearchableText(metadata, languages);

      return {
        slug: segments,
        artistSlug: segments[0],
        metadata,
        languages,
        availableLanguages,
        searchableText,
      };
    })
    .filter((s): s is Song => s !== null);

  songs.sort((a, b) => {
    const dateA = a.metadata.translated_date ?? "";
    const dateB = b.metadata.translated_date ?? "";
    return dateB.localeCompare(dateA);
  });

  return songs;
}

export function getAllSongSummaries(): SongSummary[] {
  return getAllSongs().map(toSongSummary);
}

export function getSongBySlug(slugSegments: string[]): Song | null {
  const songFolderPath = path.join(LYRICS_DIR, ...slugSegments);
  if (!fs.existsSync(songFolderPath)) return null;

  const languages = loadSongLanguages(songFolderPath);
  const langKeys = Object.keys(languages);
  if (langKeys.length === 0) return null;

  const metadata = resolvePrimaryMetadata(languages, slugSegments);
  const availableLanguages = sortLanguageKeys(langKeys);
  const searchableText = buildSearchableText(metadata, languages);

  return {
    slug: slugSegments,
    artistSlug: slugSegments[0],
    metadata,
    languages,
    availableLanguages,
    searchableText,
  };
}

export function isArtistSlug(slug: string): boolean {
  const artistPath = path.join(LYRICS_DIR, slug);
  return fs.existsSync(artistPath) && fs.statSync(artistPath).isDirectory();
}

export function getAllArtists(): ArtistInfo[] {
  if (!fs.existsSync(LYRICS_DIR)) return [];
  const songs = getAllSongs();
  const artistMap = new Map<string, { name: string; count: number }>();

  for (const song of songs) {
    const slug = song.artistSlug;
    const existing = artistMap.get(slug);
    if (existing) {
      existing.count++;
    } else {
      artistMap.set(slug, {
        name: song.metadata.artist || slug.replace(/_/g, " "),
        count: 1,
      });
    }
  }

  return Array.from(artistMap.entries()).map(([slug, info]) => ({
    slug,
    name: info.name,
    songCount: info.count,
  }));
}

export function getSongsByArtist(artistSlug: string): Song[] {
  return getAllSongs().filter((song) => song.artistSlug === artistSlug);
}

export function getSongSummariesByArtist(artistSlug: string): SongSummary[] {
  return getSongsByArtist(artistSlug).map(toSongSummary);
}

export { tagToSlug } from "./tags";

export function getAllTagsWithSlugs(): { tag: string; slug: string }[] {
  const songs = getAllSongs();
  const tagSet = new Set<string>();

  for (const song of songs) {
    for (const tag of song.metadata.tags) {
      tagSet.add(tag);
    }
  }

  return Array.from(tagSet)
    .sort()
    .map((tag) => ({ tag, slug: tagToSlug(tag) }));
}

export function getAllTags(): string[] {
  return getAllTagsWithSlugs().map((t) => t.tag);
}

export function getSongsByTag(tag: string): Song[] {
  return getAllSongs().filter((song) => song.metadata.tags.includes(tag));
}

export function getSongsByTagSlug(
  slug: string
): { tag: string; songs: Song[] } | null {
  const allTags = getAllTagsWithSlugs();
  const match = allTags.find((t) => t.slug === slug);
  if (!match) return null;

  return {
    tag: match.tag,
    songs: getSongsByTag(match.tag),
  };
}

export function getSongSummariesByTagSlug(
  slug: string
): { tag: string; songs: SongSummary[] } | null {
  const result = getSongsByTagSlug(slug);
  if (!result) return null;
  return { tag: result.tag, songs: result.songs.map(toSongSummary) };
}
