"use client";

import { useEffect, useState } from "react";
import { Button, Check, Container, MessageCircle } from "@/components/ui";
import { PRICING, SITE } from "@/lib/site";
import { REGIONS, VENDORS, type Vendors } from "@/lib/vendors";

const BASE = 21_000_000;
const PER_PAX = 75_000;
const TIERS = {
  intimate: { label: "Intimate Wedding", range: "100–300 pax", min: 100, max: 300 },
  signature: { label: "Signature Wedding", range: "di atas 300 pax", min: 301, max: 5000 },
} as const;
type Tier = keyof typeof TIERS;

// `cut` = pengurang harga bila layanan dilepas di "Racik sendiri" (pembagian internal dari paket, tidak ditampilkan).
const SERVICES: { id: string; name: string; detail: string; cut?: number; vendor?: keyof typeof VENDORS }[] = [
  { id: "venue", name: "Venue & fasilitas", detail: "Artopia: ruang rias, sound system, area akad & resepsi", vendor: "venue" },
  { id: "katering", name: "Katering", detail: "Menu nasi, ayam/sapi, ikan, sayur & sup, pembuka, air mineral, buah", vendor: "katering" },
  { id: "dekorasi", name: "Dekorasi pelaminan 3 meter", detail: "Backdrop, bunga artificial, karpet, lampu hias, meja akad", cut: 4_000_000, vendor: "dekorasi" },
  { id: "mua", name: "MUA & busana pengantin", detail: "MUA muslimah, busana syar’i, aksesori, hijab styling, hand bouquet", cut: 3_000_000, vendor: "mua" },
  { id: "ortu", name: "MUA & busana orang tua", detail: "Rias dan busana untuk orang tua", cut: 1_500_000 },
  { id: "foto", name: "Fotografi", detail: "1 fotografer, 4 jam, 30 foto edit, semua file asli", cut: 1_500_000, vendor: "foto" },
  { id: "wo", name: "Wedding Organizer Alifatimah", detail: "Rundown, technical meeting, 2 crew pendamping", cut: 2_500_000 },
  { id: "wcc", name: "Wedding content creator", detail: "Konten untuk media sosial", cut: 500_000, vendor: "wcc" },
  { id: "mc", name: "MC", detail: "MC profesional", cut: 500_000, vendor: "mc" },
];
const EXTRAS: { id: keyof typeof VENDORS; name: string }[] = [
  { id: "entertain", name: "Entertain Islami" },
  { id: "hantaran", name: "Hantaran & mahar" },
  { id: "souvenir", name: "Souvenir" },
];

const rp = (n: number) => "Rp" + n.toLocaleString("id-ID");
const priceFor = (pax: number) => BASE + (pax - 100) * PER_PAX;
const field = "w-full rounded-xl border border-gold/30 bg-night px-4 py-3 text-white";
const pill = (on: boolean) =>
  `rounded-2xl border px-4 py-3 text-center transition ${on ? "border-gold bg-gold text-ink" : "border-gold/30 text-white hover:border-gold"}`;

export default function Kalkulator() {
  const [tier, setTier] = useState<Tier>("intimate");
  const [mode, setMode] = useState<"budget" | "racik">("budget");
  const [budget, setBudget] = useState("");
  const [paxText, setPax] = useState("");
  const [region, setRegion] = useState(0);
  const [off, setOff] = useState<string[]>([]);
  const [extras, setExtras] = useState<string[]>([]);
  const [chosen, setChosen] = useState<Record<string, string>>({});
  const [vendors, setVendors] = useState<Vendors>(VENDORS);

  // Daftar yang disimpan lewat /kalkulator/admin; bila tidak terbaca, pakai daftar bawaan.
  useEffect(() => {
    fetch("/api/kalkulator", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => data?.vendors && setVendors(data.vendors))
      .catch(() => {});
  }, []);

  const t = TIERS[tier];
  const floor = priceFor(t.min);
  const money = budget === "" ? 0 : Math.max(0, Number(budget) * 1_000_000);
  const clamp = (n: number) => Math.min(t.max, Math.max(t.min, Math.floor(n)));
  const budgetPax = money >= floor ? clamp(100 + (money - BASE) / PER_PAX) : t.min;
  const pax = mode === "budget" ? budgetPax : clamp(Number(paxText) || t.min);
  const active = SERVICES.filter((s) => mode === "budget" || !off.includes(s.id));
  const total = priceFor(pax) - SERVICES.filter((s) => !active.includes(s)).reduce((a, s) => a + (s.cut ?? 0), 0);
  const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  const tooBig = tier === "intimate" && money > priceFor(t.max);

  const lines = [
    ...active.map((s) => `- ${s.name}${s.id === "katering" ? ` ${pax} pax` : ""}${chosen[s.id] ? ` (pilihan vendor: ${chosen[s.id]})` : ""}`),
    ...EXTRAS.filter((e) => extras.includes(e.id)).map((e) => `- Tambahan ${e.name}${chosen[e.id] ? ` (pilihan vendor: ${chosen[e.id]})` : ""}`),
  ];
  const wa = `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(
    `Assalamualaikum Alifatimah, saya sudah coba Kalkulator Wedding.\n${t.label}, ${pax} pax, wilayah ${REGIONS[region]}.\n${lines.join("\n")}\nEstimasi total: ${rp(total)}${extras.length ? " (belum termasuk tambahan)" : ""}`,
  )}`;

  const picker = (id: string, key: keyof typeof VENDORS) => (
    <select className={`${field} mt-3 text-sm`} aria-label={`Pilihan vendor ${key}`} value={chosen[id] ?? ""}
      onChange={(e) => setChosen({ ...chosen, [id]: e.target.value })}>
      <option value="">{key === "venue" ? "Artopia (sesuai paket)" : "Dipilihkan tim Alifatimah"}</option>
      {chosen[id] && !vendors[key][region].includes(chosen[id]) && <option>{chosen[id]}</option>}
      {vendors[key][region].map((v) => <option key={v}>{v}</option>)}
    </select>
  );

  return (
    <section className="bg-ink py-12 pb-28 sm:py-16">
      <Container narrow>
        <div className="grid grid-cols-2 gap-3" role="group" aria-label="Jenis paket">
          {(Object.keys(TIERS) as Tier[]).map((k) => (
            <button key={k} type="button" aria-pressed={tier === k} className={pill(tier === k)} onClick={() => setTier(k)}>
              <b className="block font-serif text-xl">{TIERS[k].label}</b>
              <small>{TIERS[k].range}</small>
            </button>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3" role="group" aria-label="Cara menghitung">
          <button type="button" aria-pressed={mode === "budget"} className={pill(mode === "budget")} onClick={() => setMode("budget")}>Budget saya</button>
          <button type="button" aria-pressed={mode === "racik"} className={pill(mode === "racik")} onClick={() => setMode("racik")}>Racik sendiri</button>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {mode === "budget" ? (
            <label className="text-sm text-lav/80">Budget kamu (juta rupiah)
              <input className={`${field} mt-1`} type="number" inputMode="numeric" min={0} placeholder={tier === "intimate" ? "Contoh: 30" : "Contoh: 50"}
                value={budget} onChange={(e) => setBudget(e.target.value)} />
            </label>
          ) : (
            <label className="text-sm text-lav/80">Jumlah pax ({t.range})
              <input className={`${field} mt-1`} type="number" inputMode="numeric" min={t.min} placeholder={String(t.min)}
                value={paxText} onChange={(e) => setPax(e.target.value)} />
              <span className="mt-1 block text-xs text-lav/60">Tambahan katering {rp(PER_PAX)} per pax.</span>
            </label>
          )}
          <label className="text-sm text-lav/80">Wilayah vendor
            <select className={`${field} mt-1`} value={region} onChange={(e) => setRegion(Number(e.target.value))}>
              {REGIONS.map((r, i) => <option key={r} value={i}>{r}</option>)}
            </select>
          </label>
        </div>

        <div className="mt-6 rounded-3xl border border-gold/40 bg-white/[.04] p-6 text-center" aria-live="polite">
          <small className="text-xs uppercase tracking-[.2em] text-lav/60">Estimasi {pax} pax</small>
          <strong className="gold-text block font-serif text-4xl">{rp(total)}</strong>
          {mode === "budget" && money > 0 && (
            <p className="mt-2 text-sm text-lav/80">
              {money < floor ? `${t.label} mulai ${rp(floor)} untuk ${t.min} pax. Kurang ${rp(floor - money)}.` : `Sisa budget ${rp(money - total)}.`}
            </p>
          )}
          {mode === "budget" && tooBig && (
            <button type="button" className="mt-2 text-sm text-gold underline" onClick={() => setTier("signature")}>
              Budgetmu cukup untuk lebih dari 300 pax. Lihat Signature.
            </button>
          )}
          {tier === "signature" && <p className="mt-2 text-xs text-lav/60">Estimasi awal Signature dengan isi paket yang sama; detailnya dikonfirmasi tim.</p>}
        </div>

        <ul className="mt-6 space-y-3">
          {SERVICES.map((s) => (
            <li key={s.id} className={`rounded-2xl border border-gold/20 bg-night p-4 ${active.includes(s) ? "" : "opacity-50"}`}>
              <div className="flex items-start gap-3">
                {mode === "racik" && s.cut ? (
                  <input type="checkbox" className="mt-1 h-5 w-5 accent-[#d6a84f]" aria-label={s.name}
                    checked={!off.includes(s.id)} onChange={() => setOff(toggle(off, s.id))} />
                ) : <Check className="mt-1 h-5 w-5 shrink-0 text-gold" />}
                <div className="min-w-0 flex-1">
                  <b>{s.name}</b>
                  <p className="text-sm text-lav/70">{s.detail}</p>
                  {s.vendor && active.includes(s) && picker(s.id, s.vendor)}
                </div>
              </div>
            </li>
          ))}
        </ul>

        <h2 className="mt-10 text-3xl">Tambahan</h2>
        <p className="mt-1 text-sm text-lav/70">Belum termasuk paket, harganya dikonfirmasi tim.</p>
        <ul className="mt-4 space-y-3">
          {EXTRAS.map((x) => (
            <li key={x.id} className="rounded-2xl border border-gold/20 bg-night p-4">
              <label className="flex items-center gap-3">
                <input type="checkbox" className="h-5 w-5 accent-[#d6a84f]" checked={extras.includes(x.id)} onChange={() => setExtras(toggle(extras, x.id))} />
                <b>{x.name}</b>
              </label>
              {extras.includes(x.id) && picker(x.id, x.id)}
            </li>
          ))}
        </ul>

        <p className="mt-6 text-xs text-lav/60">
          Vendor di luar paket adalah referensi, belum tentu mitra Alifatimah, dan bisa mengubah harga. {PRICING.verified ? "" : PRICING.note}
        </p>
        <div className="mt-6 text-center">
          <Button href={wa} external size="lg"><MessageCircle className="h-5 w-5" /> Kirim Pilihan ke WhatsApp</Button>
        </div>
      </Container>
    </section>
  );
}
