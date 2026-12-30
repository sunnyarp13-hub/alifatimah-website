"use client";

import { useState, type FormEvent } from "react";
import type { Vendors } from "@/lib/vendors";

const LABELS: Record<keyof Vendors, string> = {
  venue: "Venue", katering: "Katering (harga per pax)", dekorasi: "Dekorasi", mua: "MUA & busana pengantin",
  ortu: "Make up ibu & busana orang tua", foto: "Fotografi", wcc: "Wedding Content Creator", mc: "MC", wo: "Wedding Organizer",
};
const field = "w-full rounded-xl border border-deep/20 bg-white px-4 py-3 text-ink";
const button = "rounded-full bg-deep px-5 py-3 font-semibold text-white disabled:opacity-50";

export default function KalkulatorAdmin() {
  const [password, setPassword] = useState("");
  const [vendors, setVendors] = useState<Vendors | null>(null);
  const [cat, setCat] = useState<keyof Vendors>("venue");
  const [text, setText] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function call(method: "GET" | "POST" | "PUT", body?: object) {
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
  const show = (data: Vendors, c: keyof Vendors) => { setCat(c); setText(data[c].join("\n")); };
  const dirty = vendors !== null && text !== vendors[cat].join("\n");
  const move = (c: keyof Vendors) => {
    if (vendors && (!dirty || confirm("Perubahan belum disimpan. Pindah saja?"))) { setMessage(""); show(vendors, c); }
  };

  const login = (e: FormEvent) => {
    e.preventDefault();
    run(async () => { await call("POST"); const { vendors } = await call("GET"); setVendors(vendors); show(vendors, cat); });
  };
  const save = (e: FormEvent) => {
    e.preventDefault();
    run(async () => {
      // Ambil daftar terbaru dulu, supaya kategori lain yang diubah orang lain tidak tertimpa.
      const latest: Vendors = (await call("GET")).vendors;
      latest[cat] = text.split("\n");
      const { vendors } = await call("PUT", { vendors: latest });
      setVendors(vendors); show(vendors, cat); setMessage("Tersimpan. Halaman kalkulator sudah memakai daftar ini.");
    });
  };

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
          <form className="grid gap-3 rounded-2xl bg-white p-4" onSubmit={save}>
            <label className="text-sm font-medium">Kategori
              <select className={`${field} mt-1`} value={cat} onChange={(e) => move(e.target.value as keyof Vendors)}>
                {Object.entries(LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </label>
            <label className="text-sm font-medium">Vendor, satu per baris
              <textarea rows={12} className={`${field} mt-1`} value={text} onChange={(e) => setText(e.target.value)} />
            </label>
            <p className="text-xs text-muted">Format: <b>Nama Vendor | harga</b>, contoh <b>Desivilla | 5000000</b>. Baris pertama adalah vendor bawaan paket Rp21 juta; baris berikutnya pilihan pengganti (sebaiknya 3–5).</p>
            <p className="text-xs text-muted">Isi harga publish, bukan harga modal. Daftar ini bisa dilihat klien.</p>
            <button type="submit" className={button} disabled={busy || !dirty}>Simpan</button>
          </form>
        )}
      </div>
    </div>
  );
}
