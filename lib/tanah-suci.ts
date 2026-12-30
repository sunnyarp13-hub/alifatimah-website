/**
 * PROGRAM NIKAH DI TANAH SUCI: harga dan isi paket.
 * Harga juga tertulis di gambar public/images/tanah-suci-poster.png: ubah keduanya sekaligus.
 * `verified: false` menampilkan catatan "harga dapat berubah".
 */
export const TANAH_SUCI = {
  href: "/tanah-suci",
  title: "Nikah di Tanah Suci",
  price: "Rp251 jutaan",
  verified: false,
  people: "6 orang: calon pengantin dan 4 orang tua",
} as const;

/** Travel umroh (PPIU) rekanan. Isi nama travel di sini; selama kosong, formulir menampilkan "menyusul". */
export const TRAVELS: readonly string[] = [];
