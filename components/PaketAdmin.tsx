"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { CATEGORIES, MAX_PACKAGES, type CategoryId, type Package, type Tier } from "@/lib/paket";

const field = "mt-1 w-full rounded-xl border border-deep/20 bg-white px-4 py-3 text-ink";
const button = "rounded-full bg-deep px-5 py-3 font-semibold text-white disabled:opacity-50";

export default function PaketAdmin() {
  const [password, setPassword] = useState("");
  const [packages, setPackages] = useState<Package[] | null>(null);
  const [category, setCategory] = useState<CategoryId>(CATEGORIES[0].id);
  const [open, setOpen] = useState("");
  const [dirty, setDirty] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [dirty]);

  async function run(method: "POST" | "PUT", body: object | undefined, done: (list: Package[]) => void) {
    setBusy(true); setMessage("");
    try {
      const res = await fetch("/api/paket", { method, cache: "no-store", headers: { "x-admin": encodeURIComponent(password), "Content-Type": "application/json" }, body: body && JSON.stringify(body) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message ?? "Gagal.");
      done(data.packages);
    } catch (e) { setMessage(e instanceof TypeError ? "Tidak ada koneksi. Coba lagi." : (e as Error).message); }
    finally { setBusy(false); }
  }

  const change = (id: string, patch: Partial<Package>) => {
    setPackages((all) => all && all.map((p) => (p.id === id ? { ...p, ...patch } : p)));
    setDirty(true);
  };
  const changeTier = (p: Package, index: number, patch: Partial<Tier>) =>
    change(p.id, { tiers: p.tiers.map((t, i) => (i === index ? { ...t, ...patch } : t)) });
  const add = () => {
    const id = crypto.randomUUID();
    setPackages((all) => [{ id, category, name: "", tiers: [{ label: "100 pax", price: 0 }], facilities: "", note: "", show: true }, ...all!]);
    setDirty(true);
    setOpen(id);
  };
  const remove = (p: Package) => {
    if (!confirm(`Hapus ${p.name || "paket ini"}?`)) return;
    setPackages((all) => all!.filter((x) => x.id !== p.id));
    setDirty(true);
  };

  const login = (e: FormEvent) => { e.preventDefault(); run("POST", undefined, setPackages); };
  const save = (e: FormEvent) => {
    e.preventDefault();
    const unnamed = packages!.find((p) => !p.name.trim());
    if (unnamed) { setCategory(unnamed.category); setOpen(unnamed.id); setMessage("Ada paket yang belum diberi nama."); return; }
    run("PUT", { packages }, (list) => {
      setPackages(list);
      setDirty(false);
      setMessage("Tersimpan. Halaman Paket sudah memakai data ini.");
    });
  };

  const shown = packages?.filter((p) => p.category === category) ?? [];

  return (
    <div className="min-h-screen bg-[#f7f1f9] px-4 pb-28 pt-8 text-ink">
      <div className="mx-auto grid max-w-xl gap-4">
        <h1 className="text-center text-3xl">Admin Paket Wedding</h1>
        <Link href="/paket" className="text-center text-sm underline">← Lihat halaman Paket</Link>
        {!packages ? (
          <form className="grid gap-3 rounded-2xl bg-white p-4" onSubmit={login}>
            <label className="text-sm font-medium">Kata sandi admin
              <input type="password" required autoComplete="current-password" className={field} value={password} onChange={(e) => setPassword(e.target.value)} />
            </label>
            {message && <p role="status" className="rounded-xl bg-amber-100 px-3 py-2 text-sm">{message}</p>}
            <button type="submit" className={button} disabled={busy}>Masuk</button>
          </form>
        ) : (
          <form className="grid gap-3" onSubmit={save} noValidate>
            <label className="text-sm font-medium">Jenis paket
              <select className={field} value={category} onChange={(e) => { setCategory(e.target.value as CategoryId); setOpen(""); }}>
                {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.title} ({packages.filter((p) => p.category === c.id).length})</option>)}
              </select>
            </label>
            <button type="button" className="rounded-full border border-deep/30 bg-white px-5 py-3 font-semibold" disabled={packages.length >= MAX_PACKAGES} onClick={add}>+ Tambah paket</button>
            {shown.map((p) => (
              <fieldset key={p.id} className="rounded-2xl bg-white p-4">
                <button type="button" aria-expanded={open === p.id} className="flex min-h-11 w-full items-center justify-between gap-3 text-left" onClick={() => setOpen(open === p.id ? "" : p.id)}>
                  <span><b className="block">{p.name || "Paket baru"}</b>
                    <span className="text-sm text-muted">{p.tiers[0]?.price ? `mulai Rp${Math.min(...p.tiers.filter((t) => t.price).map((t) => t.price)).toLocaleString("id-ID")}` : "Belum ada harga"}{!p.show && " · disembunyikan"}</span>
                  </span>
                  <span className="text-sm underline">{open === p.id ? "Tutup" : "Edit"}</span>
                </button>
                {open === p.id && (
                  <div className="mt-4 grid gap-3">
                    <label className="flex min-h-11 items-center gap-3 text-sm font-medium">
                      <input type="checkbox" className="h-5 w-5" checked={p.show} onChange={(e) => change(p.id, { show: e.target.checked })} />
                      Tampilkan di website
                    </label>
                    <label className="text-sm font-medium">Nama paket
                      <input maxLength={80} className={field} value={p.name} onChange={(e) => change(p.id, { name: e.target.value })} />
                    </label>
                    <div className="grid gap-2">
                      <span className="text-sm font-medium">Harga</span>
                      {p.tiers.map((t, i) => (
                        <div key={i} className="grid grid-cols-[1fr_1fr_auto] items-end gap-2">
                          <input aria-label="Keterangan harga" maxLength={60} placeholder="100 pax" className={field} value={t.label} onChange={(e) => changeTier(p, i, { label: e.target.value })} />
                          <input aria-label="Harga" inputMode="numeric" placeholder="Rp" className={field} value={t.price ? t.price.toLocaleString("id-ID") : ""}
                            onChange={(e) => changeTier(p, i, { price: Number(e.target.value.replace(/\D/g, "").slice(0, 10)) })} />
                          <button type="button" aria-label="Hapus harga" className="min-h-12 px-3 text-red-700" onClick={() => change(p.id, { tiers: p.tiers.filter((_, x) => x !== i) })}>✕</button>
                        </div>
                      ))}
                      <button type="button" className="min-h-11 justify-self-start text-sm underline" disabled={p.tiers.length >= 8} onClick={() => change(p.id, { tiers: [...p.tiers, { label: "", price: 0 }] })}>+ Tambah harga</button>
                    </div>
                    <label className="text-sm font-medium">Fasilitas (satu baris satu isi)
                      <textarea maxLength={2000} rows={9} className={field} value={p.facilities} onChange={(e) => change(p.id, { facilities: e.target.value })} />
                    </label>
                    <label className="text-sm font-medium">Catatan / promo (boleh kosong)
                      <input maxLength={200} className={field} value={p.note} onChange={(e) => change(p.id, { note: e.target.value })} />
                    </label>
                    <button type="button" className="min-h-11 justify-self-end text-sm text-red-700 underline" onClick={() => remove(p)}>Hapus paket</button>
                  </div>
                )}
              </fieldset>
            ))}
            <div className="sticky bottom-20 grid gap-2 md:bottom-4">
              {message && <p role="status" className="rounded-xl bg-amber-100 px-3 py-2 text-sm shadow">{message}</p>}
              <button type="submit" className={`${button} shadow-lg`} disabled={busy || !dirty}>Simpan</button>
            </div>
            <p className="text-xs text-muted">Harga dengan angka kosong tidak disimpan. Paket utama Intimate di bagian atas halaman tidak diubah dari sini.</p>
          </form>
        )}
      </div>
    </div>
  );
}
