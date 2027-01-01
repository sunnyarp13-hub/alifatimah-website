/** Data pendaftaran (booking) Halal Trip. */
export interface Booking {
  id: number;
  createdAt: string;
  husband: string;
  wife: string;
  phone: string;
  city: string;
  date: string;
  note: string;
  /** Disalin dari paket saat mendaftar, agar tetap benar walau paket diubah. */
  trip: string;
  duration: string;
  price: number | null;
}

export const priceText = (price: number | null) => (price === null ? "harga menyusul" : "Rp" + price.toLocaleString("id-ID"));
