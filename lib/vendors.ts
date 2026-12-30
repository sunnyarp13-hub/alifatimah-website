/**
 * Isi bawaan Kalkulator Wedding. Diubah dari /kalkulator/admin.
 * Vendor PERTAMA tiap layanan = bawaan paket Rp21 juta (100 pax). `price` = harga publish
 * (katering per pax, lainnya per paket). Harga vendor (`cost`) hanya disimpan di database.
 * Repo ini publik: JANGAN tulis telepon, harga vendor, atau margin di file ini.
 */
export type Vendor = { name: string; price: number | null; cost?: number | null };

// File ini hanya dipakai server, supaya harga tidak ikut terkirim ke halaman klien.
const list = (name: string, price: number, ...others: (string | [string, number])[]): Vendor[] => [
  { name, price },
  ...others.map((o) => (typeof o === "string" ? { name: o, price: null } : { name: o[0], price: o[1] })),
];
const MUA = ["Syar’i Wedding Bandung", "Yuyun Make Up", "ERN Wedding"];

export const VENDORS = {
  venue: list("Venue pilihan", 0),
  katering: list("Sesuai paket", 75_000, "Heni Catering", "Sino Catering Bandung", "Destiny Catering", "Minity Catering", "Resep Bunda Catering", "Dapur Kartika"),
  dekorasi: list("White Clover", 4_000_000, "Glowing Art Decoration", "Annisa Wedding & Dekorasi", "Spechelle Decoration", "Ani Zainuddin Decoration", "Resep Bunda Decoration"),
  mua: list("Adel Bandung", 4_000_000, ["Desivilla", 5_000_000], ...MUA, "Riasti Salon"),
  ortu: list("Sesuai paket", 1_500_000, "Adel Bandung", "Desivilla", ...MUA),
  foto: list("Sesuai paket", 1_500_000, "Lemia Project", "MATEHA Production", "Serasa Studio", "Lankah Photography", "Tokofoto.co", "Global Pesta"),
  wcc: list("Sesuai paket", 500_000, "Tillwemet", "Kupunyastory", "The Vow Press", "Mimorylens", "Wedco Creator", "Framed Chapters"),
  mc: list("Sesuai paket", 1_000_000, "Rizal Sastra", "Agung Wibisono", "Andri M. Baihaqi", "Luqman Oktaviana", "Fanny Naftalena", "Mia Audina"),
  wo: list("Alifatimah", 1_000_000),
};

// Layanan tambahan per bagian. Harga per satuan; diisi lewat admin.
const extra = (...names: string[]): Vendor[] => names.map((name) => ({ name, price: null }));

export const ADDONS: Partial<Record<keyof typeof VENDORS, Vendor[]>> = {
  dekorasi: extra("Tambahan kursi", "Tambahan meja"),
  mua: extra("Baju orang tua tambahan", "Baju pagar ayu", "Baju pagar bagus"),
  foto: extra("Cetak foto"),
};

export type Addons = Record<keyof typeof VENDORS, Vendor[]>;
export type Vendors = Record<keyof typeof VENDORS, Vendor[]>;
