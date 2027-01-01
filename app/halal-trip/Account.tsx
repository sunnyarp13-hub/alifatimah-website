import { SEDEKAH_ACCOUNT as ACCOUNT } from "@/lib/programs";

/** Rekening PT Alifatimah yang sama dengan halaman Sedekah Nikah. */
export default function Account() {
  if (!ACCOUNT) return null;
  return (
    <div className="rounded-2xl border border-gold/30 bg-night p-6 text-center text-white">
      <h2 className="text-3xl">Rekening Pembayaran</h2>
      <p className="mt-3 text-lav/80">{ACCOUNT.bank}</p>
      <p className="mt-1 select-all font-serif text-4xl">{ACCOUNT.number}</p>
      <p className="mt-1 text-lav/80">a.n. {ACCOUNT.holder}</p>
      <p className="mt-4 text-sm text-white/60">Transfer hanya setelah tanggal dan harga final dikonfirmasi tertulis oleh admin. Kirim bukti transfer lewat WhatsApp.</p>
    </div>
  );
}
