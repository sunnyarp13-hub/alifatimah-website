"use client";

import { useEffect, useState } from "react";
import { Button, Check, Container, MessageCircle } from "@/components/ui";
import { PRICING, SITE } from "@/lib/site";
import { VENDORS, type Vendors } from "@/lib/vendors";

const BASE = 21_000_000;
const MIN = 100;
const MAX = 300;

const SERVICES: { id: keyof Vendors; name: string; detail: string }[] = [
  { id: "venue", name: "Venue & fasilitas", detail: "Ruang rias, sound system, area akad & resepsi" },
  { id: "katering", name: "Katering", detail: "Menu nasi, ayam/sapi, ikan, sayur & sup, pembuka, air mineral, buah" },
  { id: "dekorasi", name: "Dekorasi pelaminan 3 meter", detail: "Backdrop, bunga artificial, karpet, lampu hias, meja akad" },
  { id: "mua", name: "MUA & busana pengantin", detail: "MUA muslimah, busana syar’i, aksesori, hijab styling, hand bouquet" },
  { id: "ortu", name: "Make up ibu & busana orang tua", detail: "Make up kedua ibu, busana ibu dan bapak" },
  { id: "foto", name: "Fotografi", detail: "1 fotografer, 4 jam, 30 foto edit, semua file asli" },
  { id: "wcc", name: "Wedding content creator", detail: "Konten untuk media sosial" },
  { id: "mc", name: "MC", detail: "MC profesional" },
  { id: "wo", name: "Wedding Organizer", detail: "Rundown, technical meeting, 2 crew pendamping" },
];

const rp = (n: number) => "Rp" + n.toLocaleString("id-ID");
const signed = (n: number) => (n > 0 ? "+" : "−") + rp(Math.abs(n));
/** Baris dari admin: "Nama vendor | harga". Tanpa angka berarti harganya belum ditentukan. */
function parse(line: string) {
  const [name, raw = ""] = line.split("|");
  const digits = raw.replace(/[^0-9]/g, "");
  return { name: name.trim(), price: digits ? Number(digits) : null };
}
const field = "w-full rounded-xl border border-gold/30 bg-night px-4 py-3 text-white";

export default function Kalkulator() {
  const [paxText, setPax] = useState("");
  // Baris vendor yang dipilih per layanan; kosong berarti vendor bawaan paket.
  const [chosen, setChosen] = useState<Record<string, string>>({});
  const [vendors, setVendors] = useState<Vendors>(VENDORS);

  // Daftar yang disimpan lewat /kalkulator/admin; bila tidak terbaca, pakai daftar bawaan.
  useEffect(() => {
    fetch("/api/kalkulator", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => data?.vendors && setVendors(data.vendors))
      .catch(() => {});
  }, []);

  const pax = Math.min(MAX, Math.max(MIN, Math.floor(Number(paxText) || MIN)));
  const rows = SERVICES.map((item) => {
    const list = vendors[item.id];
    const base = parse(list[0]);
    const picked = parse(chosen[item.id] && list.includes(chosen[item.id]) ? chosen[item.id] : list[0]);
    const changed = picked.name !== base.name;
    // Ganti vendor = harga vendor bawaan dikeluarkan, harga vendor pilihan dimasukkan.
    const known = !changed || (picked.price !== null && base.price !== null);
    const diff = changed && known ? (picked.price! - base.price!) * (item.id === "katering" ? MIN : 1) : 0;
    return { item, list, picked, changed, known, diff };
  });
  const catering = rows.find((r) => r.item.id === "katering")!;
  // Tamu di atas 100 dihitung memakai harga per pax katering yang dipilih.
  const perPax = (catering.known ? catering.picked.price : parse(catering.list[0]).price) ?? 75_000;
  const total = BASE + (pax - MIN) * perPax + rows.reduce((a, r) => a + r.diff, 0);
  const unpriced = rows.filter((r) => !r.known).length;
  const wa = `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(
    `Assalamualaikum Alifatimah, saya sudah hitung Intimate Wedding.\nJumlah: ${pax} pax\n${rows.map((r) => `- ${r.item.name}: ${r.picked.name}`).join("\n")}\nEstimasi: ${rp(total)}${unpriced ? ` (${unpriced} vendor pengganti belum ada harganya)` : ""}`,
  )}`;

  return (
    <section className="bg-ink py-12 pb-28 sm:py-16">
      <Container narrow>
        <label className="text-sm text-lav/80">Jumlah tamu ({MIN}–{MAX} pax)
          <input className={`${field} mt-1`} type="number" inputMode="numeric" min={MIN} max={MAX} placeholder={String(MIN)}
            value={paxText} onChange={(e) => setPax(e.target.value)} onBlur={() => paxText && setPax(String(pax))} />
          <span className="mt-1 block text-xs text-lav/60">Tambahan katering {rp(perPax)} per pax. Lebih dari {MAX} tamu, hubungi kami.</span>
        </label>

        <div className="sticky top-16 z-10 mt-6 rounded-3xl border border-gold/40 bg-night p-5 text-center" aria-live="polite">
          <small className="text-xs uppercase tracking-[.2em] text-lav/60">Estimasi {pax} pax, all in</small>
          <strong className="gold-text block font-serif text-4xl">{rp(total)}</strong>
          {unpriced > 0 && <p className="mt-1 text-xs text-lav/70">{unpriced} vendor pengganti belum ada harganya.</p>}
        </div>

        <ul className="mt-6 space-y-3">
          {rows.map(({ item, list, picked, changed, known, diff }) => (
            <li key={item.id} className="rounded-2xl border border-gold/20 bg-night p-4">
              <div className="flex items-start gap-3">
                <Check className="mt-1 h-5 w-5 shrink-0 text-gold" />
                <div className="min-w-0 flex-1">
                  <b>{item.name}</b>
                  <p className="text-sm text-lav/70">{item.detail}</p>
                  {list.length > 1 ? (
                    <select className={`${field} mt-3 text-sm`} aria-label={`Vendor ${item.name}`} value={chosen[item.id] ?? list[0]}
                      onChange={(e) => setChosen({ ...chosen, [item.id]: e.target.value })}>
                      {list.map((line, i) => <option key={line} value={line}>{parse(line).name}{i === 0 ? " (bawaan paket)" : ""}</option>)}
                    </select>
                  ) : <p className="mt-2 text-sm text-gold">{picked.name}</p>}
                  {changed && (
                    <p className="mt-2 text-sm text-gold">
                      {!known ? "Harga vendor ini dikonfirmasi tim." : diff === 0 ? "Harga tetap." : `Harga berubah ${signed(diff)}.`}
                    </p>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>

        <p className="mt-6 text-xs text-lav/60">{PRICING.verified ? "" : PRICING.note}</p>
        <div className="mt-6 text-center">
          <Button href={wa} external size="lg"><MessageCircle className="h-5 w-5" /> Kirim ke WhatsApp</Button>
        </div>
      </Container>
    </section>
  );
}
