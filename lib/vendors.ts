/**
 * Isi bawaan Kalkulator Wedding. Bisa diganti dari /kalkulator/admin.
 * Tiap baris "Nama vendor | harga publish". Baris PERTAMA = vendor bawaan paket Rp21 juta (100 pax),
 * baris berikutnya = pilihan pengganti. Katering diisi harga per pax, lainnya per paket.
 * Repo ini publik: JANGAN masukkan telepon, harga modal, atau margin.
 */
export const VENDORS = {
  venue: ["Venue pilihan | 0"],
  katering: ["Sesuai paket | 75000"],
  dekorasi: ["White Clover | 4000000"],
  mua: ["Adel Bandung | 4000000", "Desivilla | 5000000"],
  ortu: ["Sesuai paket | 1500000"],
  foto: ["Sesuai paket | 1500000"],
  wcc: ["Sesuai paket | 500000"],
  mc: ["Sesuai paket | 1000000"],
  wo: ["Alifatimah | 1000000"],
};

export type Vendors = Record<keyof typeof VENDORS, string[]>;
