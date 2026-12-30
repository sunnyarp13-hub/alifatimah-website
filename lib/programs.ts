/**
 * 5 PROGRAM SOLUSI — dipakai menu, halaman /program, dan halaman tiap program.
 * Ubah `ready` menjadi true hanya bila programnya sudah fix. Selama belum,
 * cukup tampil "Segera hadir" tanpa rincian.
 */
export const PROGRAMS = [
  { href: "/program/tunai", title: "Tunai", when: "Dananya sudah siap", ready: true,
    summary: "Pilih paket, bayar, lalu fokus mempersiapkan hari bahagiamu." },
  { href: "/program/tabungan-berjangka", title: "Tabungan Berjangka", when: "Nikahnya masih lama", ready: true,
    summary: "Tabungan nikah atas nama sendiri di Bank Syariah Indonesia (BSI)." },
  { href: "/program/affiliate", title: "Mitra Syiar / Affiliate", when: "Ingin menambah dana nikah", ready: true,
    summary: "Rekomendasikan Alifatimah dan dapatkan komisi." },
  { href: "/program/ndbk", title: "Nikah Dulu Bayar Kemudian", when: "Ingin menikah dulu", ready: true,
    summary: "Bayar minimal 80% sebelum acara, sisanya dicicil." },
  { href: "/program/sedekah-nikah", title: "Sedekah Nikah", when: "Untuk penghafal Al-Qur’an dan aktivis dakwah", ready: true,
    summary: "Bantuan nikah bersama BAZNAS dan DT Peduli." },
] as const;

/**
 * Rekening donasi Sedekah Nikah. Periksa ulang dengan data resmi sebelum mengubah.
 */
export const SEDEKAH_ACCOUNT: { bank: string; number: string; holder: string } | null = {
  bank: "Bank Syariah Indonesia (BSI)",
  number: "7840000448",
  holder: "PT Alifatimah Perdana Grup",
};

export type Program = (typeof PROGRAMS)[number];
