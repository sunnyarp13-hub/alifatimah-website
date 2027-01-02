"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import CopyButton from "./undangan/CopyButton";
import type { KitCode } from "@/lib/wedding-kit-access";
import { WEDDING_KIT } from "@/lib/wedding-kit";

const field = "mt-1 w-full rounded-xl border border-deep/20 bg-white px-4 py-3 text-ink";
const primary = "rounded-full bg-deep px-5 py-3 font-semibold text-white disabled:opacity-50";
const secondary = "rounded-full border border-deep/30 bg-white px-5 py-3 text-sm font-semibold";

/** Membuat, mengirim, dan mencabut kode akses Wedding Kit. */
export default function WeddingKitAdmin() {
  const [password, setPassword] = useState("");
  const [codes, setCodes] = useState<KitCode[] | null>(null);
  const [client, setClient] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function call(path: string, method: "GET" | "POST" | "DELETE", body?: object) {
    // Header hanya menerima ASCII, jadi kata sandi dikodekan.
    const res = await fetch(path, { method, cache: "no-store", headers: { "x-admin": encodeURIComponent(password), "Content-Type": "application/json" }, body: body && JSON.stringify(body) });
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
  const refresh = async () => setCodes((await call("/api/wedding-kit/admin", "GET")).codes);
  const submit = (work: () => Promise<void>) => (e: FormEvent) => { e.preventDefault(); run(work); };

  const invite = (k: KitCode) => {
    const text = `Assalamu’alaikum ${k.client},\n\nIni kode akses ${WEDDING_KIT.name} Anda: ${k.code}\nMasuk di: ${location.origin}${WEDDING_KIT.href}/masuk`;
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  };
  const open = () => run(async () => {
    await call("/api/wedding-kit/masuk", "POST");
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    location.assign(`${WEDDING_KIT.href}/saya`);
  });

  return (
    <div className="min-h-screen bg-[#f7f1f9] px-4 pb-24 pt-8 text-ink">
      <div className="mx-auto grid max-w-xl gap-4">
        <h1 className="text-center text-3xl">Admin {WEDDING_KIT.name}</h1>
        <Link href={WEDDING_KIT.href} className="text-center text-sm underline">← Kembali</Link>
        {message && <p role="status" className="rounded-xl bg-amber-100 px-3 py-2 text-sm">{message}</p>}
        {!codes ? (
          <form className="grid gap-3 rounded-2xl bg-white p-4" onSubmit={submit(refresh)}>
            <label className="text-sm font-medium">Kata sandi admin
              <input type="password" required autoComplete="current-password" className={field} value={password} onChange={(e) => setPassword(e.target.value)} />
            </label>
            <button type="submit" className={primary} disabled={busy}>Masuk</button>
          </form>
        ) : (
          <>
            <form className="grid gap-3 rounded-2xl bg-white p-4" onSubmit={submit(async () => { const { code } = await call("/api/wedding-kit/admin", "POST", { client }); setClient(""); await refresh(); setMessage(`Kode dibuat: ${code}`); })}>
              <label className="text-sm font-medium">Nama klien baru
                <input required maxLength={60} className={field} placeholder="Budi" value={client} onChange={(e) => setClient(e.target.value)} />
              </label>
              <button type="submit" className={primary} disabled={busy}>Buat kode</button>
            </form>
            <button type="button" className={secondary} disabled={busy} onClick={open}>Lihat isi {WEDDING_KIT.name}</button>
            <p className="text-sm text-muted">{codes.length} kode aktif</p>
            {codes.map((k) => (
              <div key={k.id} className="grid gap-2 rounded-2xl bg-white p-4">
                <p className="break-words font-semibold">{k.client}</p>
                <p className="font-mono text-lg">{k.code}</p>
                <p className="text-xs text-muted">dibuat {new Date(k.createdAt).toLocaleDateString("id-ID")}</p>
                <div className="flex flex-wrap items-center gap-2">
                  <a className={secondary} href={invite(k)} target="_blank" rel="noopener noreferrer">Kirim WA</a>
                  <CopyButton text={k.code} label="Salin kode" className="min-h-11 px-2 text-sm underline" />
                  <button type="button" className="ml-auto min-h-11 px-2 text-sm text-red-700 underline" disabled={busy}
                    onClick={() => confirm(`Cabut kode ${k.client}? Klien tidak bisa membuka ${WEDDING_KIT.name} lagi.`) && run(async () => { await call("/api/wedding-kit/admin", "DELETE", { id: k.id }); await refresh(); })}>Cabut</button>
                </div>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
