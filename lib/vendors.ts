/**
 * Isi bawaan Kalkulator Wedding. Diubah dari /kalkulator/admin.
 * Vendor PERTAMA tiap layanan = bawaan paket Rp21 juta (100 pax). `price` = harga publish
 * (katering per pax, lainnya per paket). Harga vendor (`cost`) hanya disimpan di database.
 * Repo ini publik: JANGAN tulis telepon, harga vendor, atau margin di file ini.
 */
export type Vendor = { name: string; price: number | null; cost?: number | null };

const one = (name: string, price: number): Vendor[] => [{ name, price }];

export const VENDORS = {
  venue: one("Venue pilihan", 0),
  katering: one("Sesuai paket", 75_000),
  dekorasi: one("White Clover", 4_000_000),
  mua: [...one("Adel Bandung", 4_000_000), ...one("Desivilla", 5_000_000)],
  ortu: one("Sesuai paket", 1_500_000),
  foto: one("Sesuai paket", 1_500_000),
  wcc: one("Sesuai paket", 500_000),
  mc: one("Sesuai paket", 1_000_000),
  wo: one("Alifatimah", 1_000_000),
};

export type Vendors = Record<keyof typeof VENDORS, Vendor[]>;
