<div align="center">
  <img src="docs/assets/banner.png" alt="Record of Echoes Banner" width="100%">

  <br />
  <br />

### *The Archive of Translated Japanese Soundscapes*

<p align="center">
  <b>A personal Vocaloid and J-Pop lyric translation archive styled after Japanese CD lyric booklets (<i>kashi card</i>) — lightweight, calm to read, and free of decorative clutter.</b>
</p>

[![Next.js](https://img.shields.io/badge/Engine-Next.js_16_(Turbopack)-191714?style=for-the-badge&logo=nextdotjs&logoColor=F3EFE6&labelColor=B03122)](https://nextjs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Style-Tailwind_v4-191714?style=for-the-badge&logo=tailwindcss&logoColor=F3EFE6&labelColor=B03122)](https://tailwindcss.com/)
[![TypeScript](https://img.shields.io/badge/Lang-TypeScript_5-191714?style=for-the-badge&logo=typescript&logoColor=F3EFE6&labelColor=B03122)](https://www.typescriptlang.org/)
[![Deployment](https://img.shields.io/badge/Deploy-Vercel_SSG-191714?style=for-the-badge&logo=vercel&logoColor=F3EFE6&labelColor=B03122)](https://vercel.com/)

</div>

---

## Overview

**Record of Echoes** is a personal lyrics archive that prioritizes **emotional resonance and reading rhythm** over literal word-for-word syntax. All transcripts live as human-readable Markdown files directly inside the repository and compile at build time into fast static pages (SSG) with zero database dependencies.

The interface draws from **Japanese CD lyric booklets (*kashi card* / *bunkobon*)**: a warm *Paper* palette paired with a *Night* reading mode, contextual *obi strips* (`帯`), a hanko seal mark (`訳`), vertical *hashira* (`柱`) running titles on song pages, and clean *tipped-in print plate* thumbnails without heavy dark scrims.

---

## Screenshots

<div align="center">

### Catalog & CD Sleeve Gallery
> *Scannable typographic ledger, automatic spotlight entry, and a Gallery view with a pure-CSS CD disc-peek on hover.*

![Record of Echoes Home Preview](docs/assets/mockup-home.png)

<br />

### Lyric Sheet & Side-by-Side View
> *Stanza-aligned bilingual reading with furigana ruby annotations, sticky YouTube Lite Facade, stanza bookmarking, and translator notes.*

![Record of Echoes Lyrics Preview](docs/assets/mockup-lyrics.png)

<br />

### Furigana Annotations (`<ruby>`)
> *`{漢字|ふりがな}` syntax renders into native HTML `<ruby>` tags with an instant `[F]` toggle.*

![Furigana Preview](docs/assets/furigana.png)

</div>

---

## Key Features

- **Paper & Night Modes**: Warm archival *Paper* (`#F3EFE6`) and low-glare *Night* (`#12110F`) themes via CSS variables with an anti-FOUC init script (`[T]`).
- **Stanza-Aligned Side-by-Side View (`[S]`)**: Splits lyrics by blank lines and aligns translations row-by-row with the original text or romaji (gracefully falling back to two columns when stanza counts differ).
- **List & CD Sleeve Gallery**: *List* mode for fast scanning; *Gallery* mode frames MV artwork as *tipped-in print plates* with a GPU-only CSS CD *disc-peek* on hover.
- **YouTube Lite Facade**: Song pages render a crisp thumbnail first and only load the `youtube-nocookie.com` iframe when clicked.
- **Furigana Toggle (`[F]`) & Reading Scale (`A− / A+`)**: Toggle `<ruby>` readings with a single CSS class and persist font size preferences in `localStorage`.
- **Shiori Stanza Bookmark**: Click any stanza to pin a subtle vermilion rail marker while following along.
- **Lightweight Catalog Payloads**: Listing pages (`/`, `/artists`, `/[artist]`, `/tags/[tag]`) pass only `SongSummary` metadata without raw lyric bodies.
- **No Heavy GPU Filters**: Removes live SVG `feTurbulence` noise overlays, stacked `backdrop-blur` layers, and `framer-motion` route wrappers.

### Keyboard Shortcuts

| Key | Action |
| :--- | :--- |
| `/` | Focus catalog search |
| `T` | Toggle Paper / Night theme |
| `1–9` | Switch primary language |
| `S` | Toggle side-by-side view |
| `F` | Toggle furigana annotations |

---

## Content Structure

All transcripts live inside [`lyrics/`](lyrics/):

```text
lyrics/
  └── Artist_Name/
        ├── Album_Title/           [Optional: album grouping]
        │     └── Song_Slug/
        │           ├── original.md       ← Highest metadata priority
        │           ├── romaji.md
        │           ├── indonesia.md
        │           └── english.md
        └── Single_Song_Slug/
              ├── original.md
              └── [language].md     ← Auto-discovered dialects
```

### Metadata Priority Chain

1. `original.md`
2. `romaji.md`
3. `indonesia.md`
4. `english.md`
5. Any other `.md` files (alphabetical fallback)

---

## Frontmatter & Furigana Syntax

<details>
<summary><b>Inspect YAML frontmatter specification & furigana markup</b></summary>

<br />

```markdown
---
# === Required Fields ===
title: "Song Display Title"
artist: "Producer / Circle Name"
tags: ["vocaloid", "hatsune-miku"]

# === Optional Fields ===
title_original: "曲のタイトル"
title_romaji: "Kyoku no Taitoru"
album: "Album Title"
vocalist: "Hatsune Miku"
producer: "Primary Composer"
mv: "MV Director / Studio"
arranger: "Sound Arranger"
illustrator: "Key Illustrator"
original_language: "ja"
release_date: "2026-07-30"
translated_date: "2026-08-06"
source_url: "https://www.youtube.com/watch?v=..."
cover: "https://..." # Optional: override MV thumbnail
note: "Translator note or cultural reference."
---

First stanza written with normal line breaks.

Second stanza separated by a blank line for aligned Side-by-side reading.

Furigana reading syntax:
{事切|ことき}れて、またね。
{宛|あて}もなくただ{辿|たど}る{家路|いえじ}を、
{他人事|ひとごと}のように{日々|ひび}を{眺|なが}めた。
```

</details>

---

## Local Development

### Prerequisites
- Node.js 18+ / 20+
- npm 9+

### Setup & Run

```bash
# Clone the repository
git clone https://github.com/Tederby/Record-of-Echoes.git

# Enter workspace
cd Record-of-Echoes

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [`http://localhost:3000`](http://localhost:3000) in your browser.

### Lint & Build

```bash
npm run lint
npm run build
```

---

## Routes

| Route | Purpose |
| :--- | :--- |
| `/` | Main catalog, spotlight entry, search, and List/Gallery toggle |
| `/artists` | Index of producers and vocalists |
| `/tags` | Taxonomy index |
| `/about` | Curator's note, translation approach, and copyright notice |
| `/[artist]` | Songs by artist |
| `/[artist]/[song]` | Song lyric sheet (single) |
| `/[artist]/[album]/[song]` | Song lyric sheet (album-indexed) |
| `/tags/[tag]` | Songs filtered by tag |

---

## Intellectual Property & Notice

All original musical compositions, lyrics, illustrations, and music videos remain the exclusive intellectual property of their respective creators, producers, and publishers. Translations within **Record of Echoes** are non-commercial cultural interpretations.
