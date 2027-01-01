"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { PHOTOS, type Trip } from "@/lib/halal-trip";
import { priceText, type Booking } from "@/lib/halal-trip-booking";

const field = "mt-1 w-full rounded-xl border border-deep/20 bg-white px-4 py-3 text-ink";
const button = "rounded-full bg-deep px-5 py-3 font-semibold text-white disabled:opacity-50";

/** Perkecil foto di HP/komputer sebelum diunggah. */
async function shrink(file: File) {
  const image = await createImageBitmap(file).catch(() => { throw new Error("File ini bukan foto yang bisa dibaca."); });
  const scale = Math.min(1, 1200 / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.78);
}

export default function HalalTripAdmin() {
  const [password, setPassword] = useState("");
  const [trips, setTrips] = useState<Trip[] | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [tab, setTab] = useState<"paket" | "daftar">("paket");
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

  async function call(method: "GET" | "POST" | "PUT" | "DELETE", url: string, body?: object) {
    const res = await fetch(url, { method, cache: "no-store", headers: { "x-admin": encodeURIComponent(password), "Content-Type": "application/json" }, body: body && JSON.stringify(body) });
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

  const edit = (next: Trip[]) => { setTrips(next); setDirty(true); };
  const change = (id: string, patch: Partial<Trip>) => {
    setTrips((all) => all && all.map((t) => (t.id === id ? { ...t, ...patch } : t)));
    setDirty(true);
  };
  const add = () => {
    const id = crypto.randomUUID();
    edit([{ id, name: "", area: "", duration: "2 Hari 1 Malam", price: null, offer: "", highlights: "", image: PHOTOS[0].src }, ...trips!]);
    setOpen(id);
  };
  const upload = (id: string, file?: File) => file && run(async () => {
    const { url } = await call("POST", "/api/halal-trip/foto", { data: await shrink(file) });
    change(id, { image: url });
    setMessage("Foto terunggah. Jangan lupa tekan Simpan.");
  });

  const login = (e: FormEvent) => {
    e.preventDefault();
    run(async () => {
      const list = (await call("POST", "/api/halal-trip")).trips;
      setBookings((await call("GET", "/api/halal-trip/daftar")).bookings);
      setTrips(list);
    });
  };
  const reload = () => run(async () => setBookings((await call("GET", "/api/halal-trip/daftar")).bookings));
  const remove = (b: Booking) => confirm(`Hapus pendaftaran ${b.husband} & ${b.wife}?`) && run(async () => {
    await call("DELETE", "/api/halal-trip/daftar", { id: b.id });
    setBookings((all) => all.filter((x) => x.id !== b.id));
  });
  const save = (e: FormEvent) => {
    e.preventDefault();
    const unnamed = trips!.find((t) => !t.name.trim());
    if (unnamed) { setOpen(unnamed.id); setMessage("Ada paket yang belum diberi nama tempat."); return; }
    run(async () => {
      setTrips((await call("PUT", "/api/halal-trip", { trips })).trips);
      setDirty(false);
      setMessage("Tersimpan. Halaman Halal Trip sudah memakai data ini.");
    });
  };

  return (
    <div className="min-h-screen bg-[#f7f1f9] px-4 pb-28 pt-8 text-ink">
      <div className="mx-auto grid max-w-xl gap-4">
        <h1 className="text-center text-3xl">Admin Halal Trip</h1>
        <Link href="/halal-trip" className="text-center text-sm underline">← Lihat halaman Halal Trip</Link>
        {!trips ? (
          <form className="grid gap-3 rounded-2xl bg-white p-4" onSubmit={login}>
            <label className="text-sm font-medium">Kata sandi admin
              <input type="password" required autoComplete="current-password" className={field} value={password} onChange={(e) => setPassword(e.target.value)} />
            </label>
            {message && <p role="status" className="rounded-xl bg-amber-100 px-3 py-2 text-sm">{message}</p>}
            <button type="submit" className={button} disabled={busy}>Masuk</button>
          </form>
        ) : (
          <>
          <div className="grid grid-cols-2 gap-2" role="tablist">
            {([["paket", "Paket & harga"], ["daftar", `Pendaftar (${bookings.length})`]] as const).map(([key, label]) => (
              <button key={key} type="button" role="tab" aria-selected={tab === key} onClick={() => { setTab(key); setMessage(""); }}
                className={tab === key ? button : "rounded-full border border-deep/30 bg-white px-5 py-3 font-semibold"}>{label}</button>
            ))}
          </div>
          {tab === "daftar" ? (
            <div className="grid gap-3">
              {message && <p role="status" className="rounded-xl bg-amber-100 px-3 py-2 text-sm">{message}</p>}
              <button type="button" className="min-h-11 text-sm underline" disabled={busy} onClick={reload}>Muat ulang</button>
              {!bookings.length && <p className="rounded-2xl bg-white p-4 text-sm text-muted">Belum ada pendaftar.</p>}
              {bookings.map((b) => (
                <article key={b.id} className="grid gap-1 rounded-2xl bg-white p-4 text-sm">
                  <b className="text-base">{b.husband} & {b.wife}</b>
                  <span>{b.trip}{b.duration && ` · ${b.duration}`} · {priceText(b.price)}</span>
                  <span>Berangkat: {b.date} · dari {b.city}</span>
                  {b.note && <span className="text-muted">Catatan: {b.note}</span>}
                  <span className="text-muted">Daftar: {new Date(b.createdAt).toLocaleString("id-ID")}</span>
                  <div className="mt-2 flex items-center justify-between">
                    <a className="inline-flex min-h-11 items-center font-semibold underline" target="_blank" rel="noopener noreferrer"
                      href={`https://wa.me/${b.phone.replace(/\D/g, "").replace(/^0/, "62")}`}>WhatsApp {b.phone}</a>
                    <button type="button" className="min-h-11 text-red-700 underline" disabled={busy} onClick={() => remove(b)}>Hapus</button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
          <form className="grid gap-3" onSubmit={save} noValidate>
            <button type="button" className="rounded-full border border-deep/30 bg-white px-5 py-3 font-semibold" disabled={trips.length >= 60} onClick={add}>+ Tambah tempat wisata</button>
            {trips.map((t) => (
              <fieldset key={t.id} className="rounded-2xl bg-white p-4">
                <button type="button" aria-expanded={open === t.id} className="flex min-h-11 w-full items-center justify-between gap-3 text-left" onClick={() => setOpen(open === t.id ? "" : t.id)}>
                  <span><b className="block">{t.name || "Tempat baru"}</b>
                    <span className="text-sm text-muted">{t.price ? `Rp${t.price.toLocaleString("id-ID")} · ${t.duration}` : "Belum ada harga"}</span>
                  </span>
                  <span className="text-sm underline">{open === t.id ? "Tutup" : "Edit"}</span>
                </button>
                {open === t.id && (
                  <div className="mt-4 grid gap-3">
                    <label className="text-sm font-medium">Nama tempat / paket
                      <input maxLength={80} className={field} value={t.name} onChange={(e) => change(t.id, { name: e.target.value })} />
                    </label>
                    <label className="text-sm font-medium">Daerah / provinsi
                      <input maxLength={60} className={field} value={t.area} onChange={(e) => change(t.id, { area: e.target.value })} />
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <label className="text-sm font-medium">Lama
                        <input maxLength={40} className={field} placeholder="2 Hari 1 Malam" value={t.duration} onChange={(e) => change(t.id, { duration: e.target.value })} />
                      </label>
                      <label className="text-sm font-medium">Harga per pasangan
                        <input inputMode="numeric" className={field} placeholder="Rp" value={t.price?.toLocaleString("id-ID") ?? ""}
                          onChange={(e) => change(t.id, { price: Number(e.target.value.replace(/\D/g, "").slice(0, 10)) || null })} />
                      </label>
                    </div>
                    <label className="text-sm font-medium">Penawaran (boleh kosong)
                      <input maxLength={160} className={field} placeholder="Contoh: Gratis dekorasi kamar" value={t.offer} onChange={(e) => change(t.id, { offer: e.target.value })} />
                    </label>
                    <label className="text-sm font-medium">Wisata & fasilitas (satu baris satu isi)
                      <textarea maxLength={800} rows={6} className={field} value={t.highlights} onChange={(e) => change(t.id, { highlights: e.target.value })} />
                    </label>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={t.image} alt="Foto saat ini" className="aspect-[4/3] w-full rounded-xl object-cover" />
                    <label className="text-sm font-medium">Pakai foto bawaan
                      <select className={field} value={PHOTOS.some((p) => p.src === t.image) ? t.image : ""} onChange={(e) => e.target.value && change(t.id, { image: e.target.value })}>
                        <option value="">Foto unggahan sendiri</option>
                        {PHOTOS.map((p) => <option key={p.name} value={p.src}>{p.name}</option>)}
                      </select>
                    </label>
                    <label className="text-sm font-medium">Atau unggah foto sendiri
                      <input type="file" accept="image/*" disabled={busy} className={field} onChange={(e) => { upload(t.id, e.target.files?.[0]); e.target.value = ""; }} />
                    </label>
                    <button type="button" className="min-h-11 justify-self-end text-sm text-red-700 underline" onClick={() => confirm(`Hapus ${t.name || "tempat ini"}?`) && edit(trips.filter((x) => x.id !== t.id))}>Hapus</button>
                  </div>
                )}
              </fieldset>
            ))}
            <div className="sticky bottom-20 grid gap-2 md:bottom-4">
              {message && <p role="status" className="rounded-xl bg-amber-100 px-3 py-2 text-sm shadow">{message}</p>}
              <button type="submit" className={`${button} shadow-lg`} disabled={busy || !dirty}>Simpan</button>
            </div>
            <p className="text-xs text-muted">Tempat yang harganya diisi tampil sebagai paket (termurah di atas). Yang tanpa harga tampil di daftar destinasi.</p>
          </form>
          )}
          </>
        )}
      </div>
    </div>
  );
}
