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

- `app/` — halaman: `/`, `/tentang`, `/paket`, `/showcase`, `/faq`, `/kontak`, plus `sitemap.ts` dan `robots.ts`
- `components/` — Header, Footer, StickyCTA, sections, Accordion, Reveal
- `public/images`, `public/videos` — logo, poster, video showcase

## Catatan

- `SITE.url` di `lib/site.ts` dipakai untuk sitemap dan metadata. Ganti ke domain final saat deploy.
- Video showcase (±10 MB) sebaiknya dipindah ke YouTube/hosting video untuk produksi.
