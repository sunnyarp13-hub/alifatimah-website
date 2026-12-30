"use client";

import { useEffect, useState } from "react";
import { Button, Check, Container, MessageCircle } from "@/components/ui";
import { PRICING, SITE } from "@/lib/site";
import { REGIONS, VENDORS, type Vendors } from "@/lib/vendors";

const BASE = 21_000_000;
const PER_PAX = 75_000;
const MIN = 100;
const MAX = 300;

type Item = { id: keyof typeof VENDORS | "ortu" | "wo"; name: string; detail: string; fixed?: boolean };
const SERVICES: Item[] = [
  { id: "venue", name: "Venue & fasilitas", detail: "Artopia: ruang rias, sound system, area akad & resepsi" },
  { id: "katering", name: "Katering", detail: "Menu nasi, ayam/sapi, ikan, sayur & sup, pembuka, air mineral, buah" },
  { id: "dekorasi", name: "Dekorasi pelaminan 3 meter", detail: "Backdrop, bunga artificial, karpet, lampu hias, meja akad" },
  { id: "mua", name: "MUA & busana pengantin", detail: "MUA muslimah, busana syar’i, aksesori, hijab styling, hand bouquet" },
  { id: "ortu", name: "MUA & busana orang tua", detail: "Rias dan busana untuk orang tua", fixed: true },
  { id: "foto", name: "Fotografi", detail: "1 fotografer, 4 jam, 30 foto edit, semua file asli" },
  { id: "wo", name: "Wedding Organizer Alifatimah", detail: "Rundown, technical meeting, 2 crew pendamping", fixed: true },
  { id: "wcc", name: "Wedding content creator", detail: "Konten untuk media sosial" },
  { id: "mc", name: "MC", detail: "MC profesional" },
];
const EXTRAS: Item[] = [
  { id: "entertain", name: "Entertain Islami", detail: "" },
  { id: "hantaran", name: "Hantaran & mahar", detail: "" },
  { id: "souvenir", name: "Souvenir", detail: "" },
];

const rp = (n: number) => "Rp" + n.toLocaleString("id-ID");
const signed = (n: number) => (n > 0 ? "+" : "−") + rp(Math.abs(n));
/** Baris dari admin: "Nama vendor" atau "Nama vendor | selisih harga". */
function parse(line: string) {
  const [name, raw = ""] = line.split("|");
  const digits = raw.replace(/[^0-9]/g, "");
  return { name: name.trim(), diff: digits ? (raw.includes("-") ? -1 : 1) * Number(digits) : null };
}
const field = "w-full rounded-xl border border-gold/30 bg-night px-4 py-3 text-white";

export default function Kalkulator() {
  const [paxText, setPax] = useState("");
  // Nilai pilihan: "indeksWilayah:baris", kosong berarti sesuai paket.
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
  const picked = [...SERVICES, ...EXTRAS].flatMap((item) => {
    const value = chosen[item.id];
    if (!value) return [];
    const at = value.indexOf(":");
    const v = parse(value.slice(at + 1));
    // Selisih katering dihitung per pax, lainnya per paket.
    const cost = v.diff === null ? null : item.id === "katering" ? v.diff * pax : v.diff;
    return [{ item, ...v, region: REGIONS[Number(value.slice(0, at))], cost }];
  });
  const total = BASE + (pax - MIN) * PER_PAX + picked.reduce((a, p) => a + (p.cost ?? 0), 0);
  const unpriced = picked.filter((p) => p.cost === null).length;
  const wa = `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(
    `Assalamualaikum Alifatimah, saya sudah hitung Intimate Wedding.\nJumlah: ${pax} pax\n${picked.map((p) => `- ${p.item.name}: ${p.name} (${p.region})`).join("\n") || "Vendor sesuai paket"}\nEstimasi: ${rp(total)}${unpriced ? ` (${unpriced} pilihan vendor belum termasuk harganya)` : ""}`,
  )}`;

  const picker = (item: Item, empty: string) => {
    const key = item.id as keyof typeof VENDORS;
    const current = picked.find((p) => p.item.id === item.id);
    return (
      <>
        <select className={`${field} mt-3 text-sm`} aria-label={`Vendor ${item.name}`} value={chosen[item.id] ?? ""}
          onChange={(e) => setChosen({ ...chosen, [item.id]: e.target.value })}>
          <option value="">{empty}</option>
          {REGIONS.map((r, i) => (
            <optgroup key={r} label={r}>
              {vendors[key][i].map((line) => {
                const v = parse(line);
                return <option key={line} value={`${i}:${line}`}>{v.name}{v.diff ? ` (${signed(v.diff)}${key === "katering" ? "/pax" : ""})` : ""}</option>;
              })}
            </optgroup>
          ))}
        </select>
        {current && (
          <p className="mt-2 text-sm text-gold">
            {current.cost === null ? "Harga vendor ini dikonfirmasi tim." : current.cost === 0 ? "Harga tetap." : `Harga berubah ${signed(current.cost)}.`}
          </p>
        )}
      </>
    );
  };

  return (
    <section className="bg-ink py-12 pb-28 sm:py-16">
      <Container narrow>
        <label className="text-sm text-lav/80">Jumlah tamu ({MIN}–{MAX} pax)
          <input className={`${field} mt-1`} type="number" inputMode="numeric" min={MIN} max={MAX} placeholder={String(MIN)}
            value={paxText} onChange={(e) => setPax(e.target.value)} onBlur={() => paxText && setPax(String(pax))} />
          <span className="mt-1 block text-xs text-lav/60">Tambahan katering {rp(PER_PAX)} per pax. Lebih dari {MAX} tamu, hubungi kami.</span>
        </label>

        <div className="sticky top-16 z-10 mt-6 rounded-3xl border border-gold/40 bg-night p-5 text-center" aria-live="polite">
          <small className="text-xs uppercase tracking-[.2em] text-lav/60">Estimasi {pax} pax</small>
          <strong className="gold-text block font-serif text-4xl">{rp(total)}</strong>
          {unpriced > 0 && <p className="mt-1 text-xs text-lav/70">{unpriced} pilihan vendor belum termasuk harganya.</p>}
        </div>

        <ul className="mt-6 space-y-3">
          {SERVICES.map((s) => (
            <li key={s.id} className="rounded-2xl border border-gold/20 bg-night p-4">
              <div className="flex items-start gap-3">
                <Check className="mt-1 h-5 w-5 shrink-0 text-gold" />
                <div className="min-w-0 flex-1">
                  <b>{s.name}</b>
                  <p className="text-sm text-lav/70">{s.detail}</p>
                  {!s.fixed && picker(s, s.id === "venue" ? "Artopia (sesuai paket)" : "Sesuai paket")}
                </div>
              </div>
            </li>
          ))}
        </ul>

        <h2 className="mt-10 text-3xl">Tambahan</h2>
        <p className="mt-1 text-sm text-lav/70">Di luar paket, boleh dikosongkan.</p>
        <ul className="mt-4 space-y-3">
          {EXTRAS.map((x) => (
            <li key={x.id} className="rounded-2xl border border-gold/20 bg-night p-4"><b>{x.name}</b>{picker(x, "Tidak pakai")}</li>
          ))}
        </ul>

        <p className="mt-6 text-xs text-lav/60">
          Vendor di luar paket adalah referensi, belum tentu mitra Alifatimah. {PRICING.verified ? "" : PRICING.note}
        </p>
        <div className="mt-6 text-center">
          <Button href={wa} external size="lg"><MessageCircle className="h-5 w-5" /> Kirim ke WhatsApp</Button>
        </div>
      </Container>
    </section>
  );
}
