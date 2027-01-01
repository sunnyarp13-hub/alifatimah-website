"use client";

import { useState, type FormEvent } from "react";
import type { Addons, Vendor, Vendors } from "@/lib/vendors";

const LABELS: Record<keyof Vendors, string> = {
  venue: "Venue", katering: "Katering (harga per pax)", dekorasi: "Dekorasi", mua: "MUA & busana pengantin",
  ortu: "Make up ibu & busana orang tua", foto: "Fotografi", wcc: "Wedding Content Creator", mc: "MC", wo: "Wedding Organizer",
};
const field = "w-full rounded-xl border border-deep/20 bg-white px-4 py-3 text-ink";
const button = "rounded-full bg-deep px-5 py-3 font-semibold text-white disabled:opacity-50";
const rp = (n: number) => "Rp" + n.toLocaleString("id-ID");

function Money({ label, value, onChange }: { label: string; value?: number | null; onChange: (n: number | null) => void }) {
  return (
    <label className="text-sm font-medium">{label}
      <input className={`${field} mt-1`} inputMode="numeric" placeholder="Rp" value={value == null ? "" : value.toLocaleString("id-ID")}
        onChange={(e) => { const d = e.target.value.replace(/[^0-9]/g, ""); onChange(d ? Number(d) : null); }} />
    </label>
  );
}

export default function KalkulatorAdmin() {
  const [password, setPassword] = useState("");
  const [vendors, setVendors] = useState<Vendors | null>(null);
  const [cat, setCat] = useState<keyof Vendors>("mua");
  const [rows, setRows] = useState<Vendor[]>([]);
  const [addons, setAddons] = useState<Addons | null>(null);
  const [services, setServices] = useState<Vendor[]>([]);
  const [dirty, setDirty] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function call(method: "POST" | "PUT", body?: object) {
    const res = await fetch("/api/kalkulator", { method, cache: "no-store", headers: { "x-admin": encodeURIComponent(password), "Content-Type": "application/json" }, body: body && JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message ?? "Gagal.");
    return data;
  }
  async function run(work: () => Promise<void>) {
    setBusy(true); setMessage("");
    try { await work(); }
    catch (e) { setMessage(e instanceof TypeError ? "Tidak ada koneksi. Coba lagi." : (e as Error).message); }
    finally { setBusy(false); }
  }
  const show = (data: { vendors: Vendors; addons: Addons }, c: keyof Vendors) => {
    setVendors(data.vendors); setAddons(data.addons); setCat(c); setRows(data.vendors[c]); setServices(data.addons[c]); setDirty(false);
  };
  const move = (c: keyof Vendors) => {
    if (vendors && addons && (!dirty || confirm("Perubahan belum disimpan. Pindah saja?"))) { setMessage(""); show({ vendors, addons }, c); }
  };
  const edit = (next: Vendor[]) => { setRows(next); setDirty(true); };
  const change = (i: number, patch: Partial<Vendor>) => edit(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)));

  const editServices = (next: Vendor[]) => { setServices(next); setDirty(true); };
  const changeService = (i: number, patch: Partial<Vendor>) => editServices(services.map((r, j) => (j === i ? { ...r, ...patch } : r)));

  const login = (e: FormEvent) => {
    e.preventDefault();
    run(async () => show(await call("POST"), cat));
  };
  const save = (e: FormEvent) => {
    e.preventDefault();
    run(async () => {
      show(await call("PUT", { key: cat, list: rows, addons: services }), cat);
      setMessage("Tersimpan. Halaman kalkulator sudah memakai data ini.");
    });
  };

  // Jumlah harga publish vendor bawaan untuk 100 pax; seharusnya sama dengan harga paket.
  const packageTotal = vendors
    ? (Object.keys(LABELS) as (keyof Vendors)[]).reduce((a, k) => a + (vendors[k][0].price ?? 0) * (k === "katering" ? 100 : 1), 0)
    : 0;

  return (
    <div className="min-h-screen bg-[#f7f1f9] px-4 pb-28 pt-8 text-ink">
      <div className="mx-auto grid max-w-xl gap-4">
        <h1 className="text-center text-3xl">Admin Vendor Kalkulator</h1>
        {message && <p role="status" className="rounded-xl bg-amber-100 px-3 py-2 text-sm">{message}</p>}
        {!vendors ? (
          <form className="grid gap-3 rounded-2xl bg-white p-4" onSubmit={login}>
            <label className="text-sm font-medium">Kata sandi admin
              <input type="password" required autoComplete="current-password" className={`${field} mt-1`} value={password} onChange={(e) => setPassword(e.target.value)} />
            </label>
            <button type="submit" className={button} disabled={busy}>Masuk</button>
          </form>
        ) : (
          <form className="grid gap-4" onSubmit={save}>
            <p className="rounded-xl bg-white px-4 py-3 text-sm">
              Jumlah vendor bawaan (100 pax): <b>{rp(packageTotal)}</b>
              {packageTotal !== 21_000_000 && <span className="block text-red-700">Belum pas dengan paket Rp21.000.000.</span>}
            </p>
            <label className="text-sm font-medium">Kategori
              <select className={`${field} mt-1`} value={cat} onChange={(e) => move(e.target.value as keyof Vendors)}>
                {Object.entries(LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </label>
            {rows.map((r, i) => (
              <fieldset key={i} className="grid gap-3 rounded-2xl bg-white p-4">
                <p className="text-xs font-semibold uppercase tracking-[.15em] text-violet">{i === 0 ? "Bawaan paket" : `Pilihan pengganti ${i}`}</p>
                <label className="text-sm font-medium">Nama vendor
                  <input required maxLength={80} className={`${field} mt-1`} value={r.name} onChange={(e) => change(i, { name: e.target.value })} />
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <Money label="Harga vendor" value={r.cost} onChange={(cost) => change(i, { cost })} />
                  <Money label="Harga publish" value={r.price} onChange={(price) => change(i, { price })} />
                </div>
                <p className="text-sm text-muted">Margin: {r.price != null && r.cost != null ? <b>{rp(r.price - r.cost)}</b> : "isi kedua harga"}</p>
                <div className="flex flex-wrap gap-4 text-sm">
                  {i > 0 && <button type="button" className="min-h-11 underline" onClick={() => edit([r, ...rows.filter((_, j) => j !== i)])}>Jadikan bawaan paket</button>}
                  {rows.length > 1 && <button type="button" className="ml-auto min-h-11 text-red-700 underline" onClick={() => confirm(`Hapus ${r.name || "vendor ini"}?`) && edit(rows.filter((_, j) => j !== i))}>Hapus</button>}
                </div>
              </fieldset>
            ))}
            <button type="button" className="rounded-full border border-deep/30 bg-white px-5 py-3 font-semibold" disabled={rows.length >= 20}
              onClick={() => edit([...rows, { name: "", price: null, cost: null }])}>+ Tambah vendor</button>

            <h2 className="mt-4 text-2xl">Layanan tambahan</h2>
            <p className="-mt-2 text-sm text-muted">Untuk kategori ini. Isi harga per satuan (per orang, per lembar, per buah).</p>
            {services.map((r, i) => (
              <fieldset key={i} className="grid gap-3 rounded-2xl bg-white p-4">
                <label className="text-sm font-medium">Nama layanan
                  <input required maxLength={80} className={`${field} mt-1`} value={r.name} onChange={(e) => changeService(i, { name: e.target.value })} />
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <Money label="Harga vendor" value={r.cost} onChange={(cost) => changeService(i, { cost })} />
                  <Money label="Harga publish" value={r.price} onChange={(price) => changeService(i, { price })} />
                </div>
                <p className="text-sm text-muted">Margin: {r.price != null && r.cost != null ? <b>{rp(r.price - r.cost)}</b> : "isi kedua harga"}</p>
                <button type="button" className="min-h-11 justify-self-end text-sm text-red-700 underline" onClick={() => confirm(`Hapus ${r.name || "layanan ini"}?`) && editServices(services.filter((_, j) => j !== i))}>Hapus</button>
              </fieldset>
            ))}
            <button type="button" className="rounded-full border border-deep/30 bg-white px-5 py-3 font-semibold" disabled={services.length >= 20}
              onClick={() => editServices([...services, { name: "", price: null, cost: null }])}>+ Tambah layanan</button>

            <button type="submit" className={button} disabled={busy || !dirty}>Simpan</button>
            <p className="text-xs text-muted">Klien hanya melihat nama vendor dan harga publish. Harga vendor hanya terbuka dengan kata sandi admin.</p>
          </form>
        )}
      </div>
    </div>
  );
}
