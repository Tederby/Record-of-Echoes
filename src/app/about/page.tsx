import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tentang — Record of Echoes",
  description:
    "Catatan kurator, prinsip penerjemahan, dan pemberitahuan hak cipta Record of Echoes.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-[780px] px-5 pb-12">
      <section className="border-b-[1.5px] border-[var(--rule-strong)] py-10 sm:py-12">
        <p className="mb-2 font-sans text-xs font-medium tracking-[0.04em] text-[var(--accent)]">
          Catatan Kurator
        </p>
        <h1 className="font-serif text-[2.1rem] font-medium leading-[1.08] tracking-[-0.02em] text-[var(--ink)] sm:text-[3rem]">
          Tentang Record of Echoes
        </h1>
        <p className="mt-3 font-serif text-[17.5px] italic text-[var(--ink-muted)]">
          Arsip terjemahan lirik non-komersial dengan fokus pada rasa, nuansa, dan kenyamanan baca.
        </p>
      </section>

      <div className="space-y-10 pt-10 font-serif text-[17.5px] leading-[1.8] text-[var(--ink)]">
        <section>
          <h2 className="mb-3 font-sans text-xs font-semibold uppercase tracking-[0.08em] text-[var(--accent)]">
            01 · Pendekatan Terjemahan
          </h2>
          <p className="mb-4">
            Terjemahan di dalam arsip ini memprioritaskan <strong>rasa dan atmosfer</strong> dibandingkan padanan kata literal. Lirik lagu Jepang—terutama Vocaloid dan J-Pop—sering bermain dengan ambiguitas subjek, partikel halus, dan kiasan yang justru hambar bila dialihbahasakan mentah-mentah.
          </p>
          <p className="text-[var(--ink-muted)]">
            Karena itu setiap halaman lagu tetap menyediakan mode baca <em>Sejajar</em> agar pembaca bisa menyandingkan hasil terjemahan langsung dengan teks asli atau romaji per bait.
          </p>
        </section>

        <section className="border-t border-[var(--rule)] pt-8">
          <h2 className="mb-3 font-sans text-xs font-semibold uppercase tracking-[0.08em] text-[var(--accent)]">
            02 · Hak Cipta
          </h2>
          <p className="mb-4">
            Seluruh musik, lirik asli, ilustrasi, dan video tetap menjadi hak cipta eksklusif pencipta, produser, dan penerbit masing-masing.
          </p>
          <p className="text-[var(--ink-muted)]">
            Record of Echoes bersifat non-komersial dan dibuat sebagai arsip apresiasi budaya. Apabila pemegang hak meminta penurunan atau penyuntingan suatu entri, entri tersebut akan segera diperbarui atau dihapus.
          </p>
        </section>

        <section className="border-t border-[var(--rule)] pt-8">
          <h2 className="mb-3 font-sans text-xs font-semibold uppercase tracking-[0.08em] text-[var(--accent)]">
            03 · Teknis &amp; Arsip
          </h2>
          <p className="text-[var(--ink-muted)]">
            Seluruh lirik disimpan sebagai berkas Markdown biasa langsung di dalam repositori dan dikompilasi secara statis (SSG) menggunakan Next.js tanpa basis data eksternal.
          </p>
        </section>
      </div>
    </div>
  );
}
