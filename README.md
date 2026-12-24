<div align="center">
  <img src="docs/assets/banner.png" alt="Record of Echoes Banner" width="100%">

  <br />
  <br />

### *Catatan Lirik & Gema*

<p align="center">
  <b>Arsip terjemahan lirik Vocaloid dan J-Pop berbahasa Indonesia bergaya booklet CD Jepang (<i>kashi card</i>) — ringan, tenang dibaca, dan tanpa ornamen berlebihan.</b>
</p>

[![Next.js](https://img.shields.io/badge/Engine-Next.js_16_(Turbopack)-191714?style=for-the-badge&logo=nextdotjs&logoColor=F3EFE6&labelColor=B03122)](https://nextjs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Style-Tailwind_v4-191714?style=for-the-badge&logo=tailwindcss&logoColor=F3EFE6&labelColor=B03122)](https://tailwindcss.com/)
[![TypeScript](https://img.shields.io/badge/Lang-TypeScript_5-191714?style=for-the-badge&logo=typescript&logoColor=F3EFE6&labelColor=B03122)](https://www.typescriptlang.org/)
[![Deployment](https://img.shields.io/badge/Deploy-Vercel_SSG-191714?style=for-the-badge&logo=vercel&logoColor=F3EFE6&labelColor=B03122)](https://vercel.com/)

</div>

---

## Ringkasan

**Record of Echoes** adalah arsip terjemahan lirik pribadi yang mengutamakan **rasa, atmosfer, dan irama baca** daripada terjemahan literal kata per kata. Seluruh lirik disimpan sebagai berkas Markdown biasa langsung di dalam repositori dan dikompilasi menjadi halaman statis (SSG) yang cepat tanpa basis data eksternal.

Desain antarmukanya terinspirasi dari **booklet lirik CD Jepang (*kashi card* / *bunkobon*)**: palet kertas hangat (*Paper*) dengan dukungan **Mode Malam (*Night*)**, *obi strip* (`帯`) kontekstual, segel hanko (`訳`), *hashira* (`柱`) vertikal di margin halaman lirik, dan bingkai thumbnail bergaya *tipped-in print plate* tanpa scrim gelap yang menutupi artwork MV.

---

## Pratinjau Antarmuka

<div align="center">

### Katalog & Galeri CD Sleeve
> *Daftar tipografis ringkas, sorotan lagu otomatis, dan mode Galeri dengan efek piringan CD mengintip (pure CSS).*

![Record of Echoes Home Preview](docs/assets/mockup-home.png)

<br />

### Lembar Lirik & Mode Sejajar
> *Perbandingan lirik selaras per bait lengkap dengan furigana, YouTube Lite Facade sticky, penanda bait, dan catatan penerjemah.*

![Record of Echoes Lyrics Preview](docs/assets/mockup-lyrics.png)

<br />

### Anotasi Furigana (`<ruby>`)
> *Sintaks `{漢字|ふりがな}` dirender ke elemen `<ruby>` standar browser dengan toggle cepat (`[F]`).*

![Furigana Preview](docs/assets/furigana.png)

</div>

---

## Fitur Utama

- **Mode Baca Kertas & Malam**: Palet hangat *Paper* (`#F3EFE6`) dan *Night* (`#12110F`) lewat CSS variables tanpa kedip (*anti-FOUC*), bisa diganti dengan tombol header atau `[T]`.
- **Mode Sejajar per Bait (`[S]`)**: Memecah teks berdasarkan bait dan menyelaraskan bahasa Indonesia dengan teks asli / romaji secara horizontal agar tidak meleset saat di-scroll (otomatis fallback ke 2 kolom jika jumlah bait berbeda).
- **Daftar & Galeri CD Sleeve**: Mode *Daftar* untuk pemindaian cepat; mode *Galeri* menampilkan artwork MV dalam bingkai *tipped-in print plate* dengan efek piringan CD (*disc-peek*) murni CSS.
- **YouTube Lite Facade**: Halaman lirik hanya menampilkan thumbnail bersih dulu—iframe YouTube (`youtube-nocookie.com`) baru dimuat saat tombol putar diklik.
- **Furigana Toggle (`[F]`) & Ukuran Huruf (`A− / A+`)**: Sembunyikan/tampilkan furigana dengan 1 baris CSS dan sesuaikan ukuran font baca (tersimpan di `localStorage`).
- **Shiori (Penanda Bait)**: Klik bait mana pun untuk meninggalkan garis merah penanda di sisi kiri saat mengikuti lagu.
- **Payload Katalog Ringan**: Halaman katalog, artis, dan tag hanya menerima proyeksi metadata `SongSummary` tanpa teks lirik mentah.
- **Tanpa Filter GPU Berat**: Tidak ada SVG `feTurbulence`, `backdrop-blur` berlapis, atau wrapper `framer-motion` yang memperlambat navigasi.

### Pintasan Keyboard

| Tombol | Fungsi |
| :--- | :--- |
| `/` | Fokus ke kolom pencarian katalog |
| `T` | Ganti tema Kertas / Malam |
| `1–9` | Ganti bahasa lirik |
| `S` | Aktifkan / nonaktifkan Mode Sejajar |
| `F` | Tampilkan / sembunyikan furigana |

---

## Struktur Konten

Seluruh berkas lirik berada di dalam folder [`lyrics/`](lyrics/):

```text
lyrics/
  └── Artist_Name/
        ├── Album_Title/           [Opsional: pengelompokan album]
        │     └── Song_Slug/
        │           ├── original.md       ← Prioritas metadata tertinggi
        │           ├── romaji.md
        │           ├── indonesia.md
        │           └── english.md
        └── Single_Song_Slug/
              ├── original.md
              └── [language].md     ← Bahasa terdeteksi otomatis
```

### Urutan Prioritas Metadata

1. `original.md`
2. `romaji.md`
3. `indonesia.md`
4. `english.md`
5. Berkas `.md` lain secara alfabetis

---

## Format Frontmatter & Furigana

<details>
<summary><b>Lihat spesifikasi YAML frontmatter & sintaks furigana</b></summary>

<br />

```markdown
---
# === Field Wajib ===
title: "Song Display Title"
artist: "Producer / Circle Name"
tags: ["vocaloid", "hatsune-miku"]

# === Field Opsional ===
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
cover: "https://..." # Opsional: override thumbnail MV
note: "Catatan penerjemah atau referensi budaya."
---

Bait pertama ditulis dengan jeda baris normal.

Bait kedua dipisahkan satu baris kosong agar selaras di Mode Sejajar.

Sintaks furigana:
{事切|ことき}れて、またね。
{宛|あて}もなくただ{辿|たど}る{家路|いえじ}を、
{他人事|ひとごと}のように{日々|ひび}を{眺|なが}めた。
```

</details>

---

## Pengembangan Lokal

### Prasyarat
- Node.js 18+ / 20+
- npm 9+

### Instalasi & Menjalankan

```bash
# Clone repositori
git clone https://github.com/Tederby/Record-of-Echoes.git

# Masuk ke folder proyek
cd Record-of-Echoes

# Pasang dependensi
npm install

# Jalankan server pengembangan
npm run dev
```

Buka [`http://localhost:3000`](http://localhost:3000) di browser.

### Verifikasi & Build

```bash
npm run lint
npm run build
```

---

## Rute Halaman

| Rute | Fungsi |
| :--- | :--- |
| `/` | Katalog utama, sorotan lagu, pencarian, dan toggle Daftar/Galeri |
| `/artists` | Indeks produser dan penyanyi |
| `/tags` | Indeks tag dan klasifikasi |
| `/about` | Catatan kurator, pendekatan terjemahan, dan hak cipta |
| `/[artist]` | Daftar lagu per artis |
| `/[artist]/[song]` | Halaman lirik (single) |
| `/[artist]/[album]/[song]` | Halaman lirik (album) |
| `/tags/[tag]` | Daftar lagu per tag |

---

## Lisensi & Hak Cipta

Seluruh komposisi musik, lirik asli, ilustrasi, dan video tetap menjadi hak milik pencipta, produser, dan penerbit masing-masing. Terjemahan di dalam **Record of Echoes** bersifat non-komersial dan dibuat sebagai arsip apresiasi budaya.
