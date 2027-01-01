# Alifatimah Islamic Wedding Organizer — Website

Next.js (App Router) + Tailwind CSS + Framer Motion. Konsep: Modern Islamic Luxury Wedding (ungu, hitam, putih, aksen emas).

## Menjalankan

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # build produksi
```

## Mengubah konten

Semua teks, harga, kontak, dan link ada di `lib/site.ts`
(harga, nomor WhatsApp, Google Form, fasilitas paket, FAQ).

## Struktur

- `app/halal-trip` — paket honeymoon; diubah dari `/halal-trip/admin` (kata sandi `ADMIN_PASSWORD`, tabel `supabase/kalkulator.sql`)
- `app/` — halaman: `/`, `/tentang`, `/paket`, `/showcase`, `/faq`, `/kontak`, plus `sitemap.ts` dan `robots.ts`
- `components/` — Header, Footer, StickyCTA, sections, Accordion, Reveal
- `public/images`, `public/videos` — logo, poster, video showcase

## Catatan

- Alamat website dibaca dari variabel `NEXT_PUBLIC_SITE_URL` (mis. `https://alifatimah.id`), diisi di `.env.local`
  atau di Environment Variables Vercel. Selama kosong, di Vercel dipakai alamat `*.vercel.app` dan baris "Website"
  di footer dan Kontak disembunyikan. Dipakai untuk sitemap, robots, dan metadata.
- Video showcase (±10 MB) sebaiknya dipindah ke YouTube/hosting video untuk produksi.
