# CLAUDE.md

## Project

Svelte 5 + Vite + TypeScript, di root repo ini (bukan SvelteKit).

```bash
npm run dev      # dev server
npm run build    # build ke dist/
npm run check    # type-check (svelte-check + tsc)
```

## Struktur

- Web belajar Rust dua bahasa (`id`, `en`). Rute (History API, tanpa library): `/{lang}` landing satu layar, `/{lang}/beginner|advanced|ai-agent` materi, `/{lang}/exercises` bank soal. Router: `src/lib/router.svelte.ts`.
- SEO/GEO: `npm run build` = build client + build SSR (`src/entry-server.ts`) + `scripts/prerender.mjs`, yang menulis HTML statis per rute (`dist/id/beginner.html` dan `dist/id/beginner/index.html`), `404.html`, salinan Markdown (`dist/id/beginner.md`), `llms.txt`, `llms-full.txt`, `sitemap.xml`, `robots.txt`. `SITE_URL` dan `GTM_ID` dibaca dari `.env` (lihat `.env.example`); Google tag hanya dipasang di build produksi (GTM-… = Tag Manager, G-… = GA4/gtag.js). Server harus melayani `/x` dari `x.html` (atau `x/index.html`) dan `404.html` untuk path lain.
- Deploy: Vercel project `learn-rust` (scope "Laskar's projects"), terhubung ke repo GitHub `laskar-ksatria/rust-web-svelte` (push ke `master` = deploy production). Konfigurasi di `vercel.json` (build `npm run build`, output `dist`, `cleanUrls`, tanpa trailing slash, header keamanan). `SITE_URL` (production + preview) dan `GTM_ID` (production saja) disimpan sebagai environment variable di Vercel; `.env` tidak di-upload (`.vercelignore`). Deploy manual: `vercel deploy --prod`.
- Meta tag, hreflang, Open Graph, dan JSON-LD per halaman: `src/lib/seo.ts` + `Seo.svelte`; teksnya di `dict.*.seo` (`i18n.ts`). Gambar OG ada di `public/og/{lang}-{page}.jpg` (dibuat sekali, ubah manual bila judul berubah).
- Kode yang menyentuh `window`/`localStorage` saat modul dimuat harus dijaga `typeof window`, karena halaman juga dirender di Node saat build.
- Halaman prerender di-*hydrate* (`src/main.ts`), bukan dirender ulang: render pertama di browser harus sama dengan HTML build. State dari `localStorage` (progress, panel samping) dibaca lewat `load()` setelah hydrate, bukan saat modul dimuat. Lebar/status panel dipasang lebih awal lewat `--rail-col0`/`--rail-w0` oleh script di `index.html`.
- PWA: `scripts/sw.js` adalah service worker; `scripts/pwa.mjs` (dipanggil `prerender.mjs`) mengisi daftar file build dan menulis `dist/sw.js`. Halaman selalu diambil dari jaringan; tanpa koneksi, shell (HTML tanpa isi prerender) dipakai dan aplikasi merender dari file tersimpan. Browser menyimpan halaman yang pernah dibuka, aplikasi terpasang menyimpan semua halaman sebahasa (`src/lib/pwa.svelte.ts`). Service worker hanya aktif di build produksi. Halaman yang gagal dimuat saat offline diganti `src/routes/Offline.svelte`; tombol pasang (`InstallApp.svelte`) ada di footer landing dan hanya muncul bila bisa dipasang.
- Layar loading: markup ada di `index.html`, tampil selama `<html>` punya `data-loading` (`src/lib/loading.ts`): saat aplikasi terpasang dibuka, saat mulai tanpa koneksi, dan saat pindah halaman lebih dari 250 ms. Kunjungan biasa tidak menampilkannya karena HTML prerender sudah terbaca.
- Popup "Web ini dibuat oleh …" (`CreditDialog.svelte`) muncul di landing sekitar 4 detik setelah dibuka, sekali per muat halaman, sampai "Jangan tampilkan lagi" dicentang (`belajar-rust:credit`). Sengaja tidak di halaman materi. Nama dan media sosial: `src/lib/site.ts`.
- Footer "Dibuat oleh …" dengan tautan LinkedIn dan Threads (`SiteFooter.svelte`) ada di landing (`compact`: satu baris, di ponsel hanya logonya, karena landing harus muat satu layar) dan di akhir halaman materi serta bank soal.
- Screenshot untuk dialog pemasangan: `public/screenshots/` (ukuran harus sama dengan di `site.webmanifest`); perbarui manual bila tampilan berubah.
- Halaman materi dan bank soal dimuat on-demand (`src/lib/views.ts`) agar landing tidak ikut memuat highlight.js dkk.; `scripts/prerender.mjs` memasang `modulepreload` untuk chunk-nya.
- Performa mobile: animasi masuk dan efek berat di landing hanya untuk `lg` ke atas (`max-lg:animate-none`, glow blur `max-lg:hidden`). Script Google tag dimuat saat interaksi pertama atau 4 detik setelah `load` (`vite.config.ts`).
- Konten materi: `src/content/{id,en}/*.json` (HTML per bab/soal, dirender dengan `{@html}`), daftar id bab/soal di `src/content/manifest.json`. Kalau menambah/mengubah bab, ubah kedua bahasa dan manifest.
- Materi AI Agent mendukung empat provider LLM (Gemini, Ollama Cloud, OpenAI, Ollama lokal) lewat satu klien `src/llm.rs` di materi; provider dipilih dari `.env`. Embedding bab RAG lewat `src/embedder.rs` di materi: API provider, atau `EMBED_PROVIDER=minilm` (`Xenova/all-MiniLM-L6-v2` lokal lewat crate `fastembed`). Pilihan per provider ditulis sebagai `div.providers > section[data-provider][data-name]`; `src/lib/lesson.ts` mengubahnya menjadi tab (pilihan disimpan di `belajar-rust:provider`), tanpa JavaScript semua bagian tampil berurutan.
- Style HTML konten ada di `src/app.css` (kelas `.lesson`, `.analogi`, `.note-*`, `.code`, `.out`, dst.), karena HTML dari JSON tidak bisa diberi utility class.
- String UI dua bahasa: `src/lib/i18n.ts`. Progres disimpan di localStorage `belajar-rust:{beginner|advanced|ai-agent|exercises}` (`src/lib/progress.svelte.ts`).
- Panel samping desktop (`RailLayout.svelte`): lebar bisa di-drag 240–460 px (maks 42% layar), bisa ditutup; disimpan di `belajar-rust:rail-width` dan `belajar-rust:rail-open`.
- Tema default gelap (mode-watcher `defaultMode="dark"` + script awal di `index.html`).
- Animasi menghormati `prefers-reduced-motion`; transisi halaman memakai View Transitions API, lompat ke bab memakai smooth scroll (`src/lib/scroll.ts`).

## UI: selalu Tailwind + shadcn

- **Styling selalu pakai Tailwind CSS** (utility class langsung di markup). Jangan menulis blok `<style>` di komponen atau file CSS baru. CSS global hanya di `src/app.css` (import Tailwind, theme/CSS variables).
- **Komponen selalu pakai shadcn-svelte** (port shadcn/ui untuk Svelte). Sebelum membuat komponen UI (button, input, dialog, card, table, dropdown, dll.), cek dulu apakah tersedia di shadcn-svelte, lalu tambahkan lewat CLI:
  ```bash
  npx shadcn-svelte@latest add <nama-komponen>
  ```
  Jangan menulis ulang komponen yang sudah ada di shadcn-svelte, dan jangan menambah library UI lain.
- Komponen custom dibangun dengan menyusun komponen shadcn-svelte + Tailwind.
- Untuk class kondisional/gabungan, gunakan helper `cn()` dari shadcn-svelte.
- Jika Tailwind atau shadcn-svelte belum terpasang, pasang dulu (Tailwind v4 via `@tailwindcss/vite`, lalu `npx shadcn-svelte@latest init`) sebelum membuat UI.
