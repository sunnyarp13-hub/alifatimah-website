"use client";

import { useEffect, useState } from "react";
import { Button, Check, Container, MessageCircle } from "@/components/ui";
import { PRICING, SITE } from "@/lib/site";
import type { Vendors } from "@/lib/vendors";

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
const field = "w-full rounded-xl border border-gold/30 bg-night px-4 py-3 text-white";

export default function Kalkulator() {
  const [paxText, setPax] = useState("");
  // Nama vendor yang dipilih per layanan; kosong berarti vendor bawaan paket.
  const [chosen, setChosen] = useState<Record<string, string>>({});
  const [vendors, setVendors] = useState<Record<keyof Vendors, string[]> | null>(null);
  const [addons, setAddons] = useState<Record<string, string[]>>({});
  // Layanan tambahan yang dicentang: bagian → nama → jumlah (teks dari kotak isian).
  const [extras, setExtras] = useState<Record<string, Record<string, string>>>({});
  const [result, setResult] = useState<{ query: string; total: number; unpriced: string[]; unpricedExtras: string[] } | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    fetch("/api/kalkulator", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => { setVendors(data.vendors); setAddons(data.addons ?? {}); })
      .catch(() => setFailed(true));
  }, []);

  const pax = Math.min(MAX, Math.max(MIN, Math.floor(Number(paxText) || MIN)));
  const query = JSON.stringify({ pax, chosen, extras });
  const changed = Object.keys(chosen).length > 0 || Object.values(extras).some((e) => Object.keys(e).length > 0);
  const setExtra = (key: string, name: string, qty: string | null) => {
    const next = { ...extras[key] };
    if (qty === null) delete next[name];
    else next[name] = qty;
    setExtras({ ...extras, [key]: next });
  };

  // Total dihitung di server; jeda singkat agar tidak mengirim tiap ketikan.
  useEffect(() => {
    const stop = new AbortController();
    const timer = setTimeout(() => {
      fetch("/api/kalkulator/hitung", { method: "POST", headers: { "Content-Type": "application/json" }, body: query, signal: stop.signal })
        .then((res) => (res.ok ? res.json() : Promise.reject()))
        .then((data) => { setResult({ query, ...data }); setFailed(false); })
        .catch(() => { if (!stop.signal.aborted) setFailed(true); });
    }, 250);
    return () => { clearTimeout(timer); stop.abort(); };
  }, [query]);

  const fresh = result?.query === query ? result : null;
  // Tanpa ganti vendor, total paket bisa ditampilkan langsung.
  const total = fresh?.total ?? (changed ? result?.total : 21_000_000 + (pax - MIN) * 75_000);
  const unpriced = fresh?.unpriced ?? [];
  const unpricedCount = unpriced.length + (fresh?.unpricedExtras.length ?? 0);
  const added = SERVICES.flatMap((s) => Object.entries(extras[s.id] ?? {}).map(([name, qty]) => `- Tambahan ${s.name}: ${name} x${Math.max(1, Number(qty) || 1)}`));
  const wa = `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(
    `Assalamualaikum Alifatimah, saya sudah hitung Intimate Wedding.\nJumlah: ${pax} pax\n${SERVICES.map((s) => `- ${s.name}: ${chosen[s.id] ?? vendors?.[s.id][0] ?? "sesuai paket"}`).join("\n")}${added.length ? `\n${added.join("\n")}` : ""}${fresh ? `\nEstimasi: ${rp(fresh.total)}` : ""}${unpricedCount ? ` (${unpricedCount} pilihan dikonfirmasi tim)` : ""}`,
  )}`;

  return (
    <section className="bg-ink py-12 pb-28 sm:py-16">
      <Container narrow>
        <label className="text-sm text-lav/80">Jumlah tamu ({MIN}–{MAX} pax)
          <input className={`${field} mt-1`} type="number" inputMode="numeric" min={MIN} max={MAX} placeholder={String(MIN)}
            value={paxText} onChange={(e) => setPax(e.target.value)} onBlur={() => paxText && setPax(String(pax))} />
          <span className="mt-1 block text-xs text-lav/60">Lebih dari {MAX} tamu, hubungi kami.</span>
        </label>

        <div className="sticky top-16 z-10 mt-6 rounded-3xl border border-gold/40 bg-night p-5 text-center" aria-live="polite">
          <small className="text-xs uppercase tracking-[.2em] text-lav/60">Estimasi {pax} pax, all in</small>
          <strong className="gold-text block font-serif text-4xl">{total === undefined ? "Menghitung…" : rp(total)}</strong>
          {failed && <p className="mt-1 text-xs text-lav/70">Gagal menghitung. Periksa koneksi lalu muat ulang.</p>}
          {unpricedCount > 0 && <p className="mt-1 text-xs text-lav/70">{unpricedCount} pilihan harganya dikonfirmasi tim.</p>}
        </div>

        <ul className="mt-6 space-y-3">
          {SERVICES.map((item) => {
            const list = vendors?.[item.id] ?? [];
            return (
              <li key={item.id} className="rounded-2xl border border-gold/20 bg-night p-4">
                <div className="flex items-start gap-3">
                  <Check className="mt-1 h-5 w-5 shrink-0 text-gold" />
                  <div className="min-w-0 flex-1">
                    <b>{item.name}</b>
                    <p className="text-sm text-lav/70">{item.detail}</p>
                    {list.length > 1 ? (
                      <select className={`${field} mt-3 text-sm`} aria-label={`Vendor ${item.name}`} value={chosen[item.id] ?? list[0]}
                        onChange={(e) => {
                          const next = { ...chosen, [item.id]: e.target.value };
                          if (e.target.value === list[0]) delete next[item.id];
                          setChosen(next);
                        }}>
                        {list.map((name, i) => <option key={name} value={name}>{name}{i === 0 ? " (bawaan paket)" : ""}</option>)}
                      </select>
                    ) : list[0] && <p className="mt-2 text-sm text-gold">{list[0]}</p>}
                    {unpriced.includes(item.id) && <p className="mt-2 text-sm text-gold">Harga vendor ini dikonfirmasi tim.</p>}
                    {(addons[item.id]?.length ?? 0) > 0 && (
                      <fieldset className="mt-3 border-t border-gold/20 pt-3">
                        <legend className="sr-only">Layanan tambahan {item.name}</legend>
                        <p className="text-xs uppercase tracking-[.15em] text-lav/60">Layanan tambahan</p>
                        {addons[item.id].map((name) => {
                          const qty = extras[item.id]?.[name];
                          return (
                            <div key={name} className="mt-2">
                              <div className="flex min-h-11 items-center gap-3">
                                <label className="flex flex-1 items-center gap-3 text-sm">
                                  <input type="checkbox" className="h-5 w-5 shrink-0 accent-[#d6a84f]" checked={qty !== undefined}
                                    onChange={(e) => setExtra(item.id, name, e.target.checked ? "1" : null)} />
                                  {name}
                                </label>
                                {qty !== undefined && (
                                  <input type="number" inputMode="numeric" min={1} max={2000} aria-label={`Jumlah ${name}`} value={qty}
                                    className="w-20 rounded-xl border border-gold/30 bg-ink px-3 py-2 text-white"
                                    onChange={(e) => setExtra(item.id, name, e.target.value)} />
                                )}
                              </div>
                              {fresh?.unpricedExtras.includes(`${item.id}:${name}`) && <p className="text-xs text-gold">Harga dikonfirmasi tim.</p>}
                            </div>
                          );
                        })}
                      </fieldset>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <p className="mt-6 text-xs text-lav/60">{PRICING.verified ? "" : PRICING.note}</p>
        <div className="mt-6 text-center">
          <Button href={wa} external size="lg"><MessageCircle className="h-5 w-5" /> Kirim ke WhatsApp</Button>
        </div>
      </Container>
    </section>
  );
}
