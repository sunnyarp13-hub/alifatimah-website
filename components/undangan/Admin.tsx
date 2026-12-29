"use client";

// Navigasi penuh disengaja (lihat catatan Safari di ClientLogin).
/* eslint-disable @next/next/no-location-assign-relative-destination */

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { AccessCode } from "@/lib/undangan/store";
import { ADMIN_SESSION, copy, whatsapp } from "./client";
import { field, primary, secondary } from "./scene/ui";
import { signOut, startNew } from "./session";

const SESSION = ADMIN_SESSION;

/** Membuat dan mencabut kode akses klien, serta membuka undangan mereka. */
export default function Admin() {
  const router = useRouter();
  const [password, setPassword] = useState(() => sessionStorage.getItem(SESSION) ?? "");
  const [codes, setCodes] = useState<AccessCode[] | null>(null);
  const [client, setClient] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [staff, setStaff] = useState<Record<string, string>>({});

  async function call(method: "GET" | "POST" | "DELETE", body?: object, query = "") {
    // Header hanya menerima ASCII, jadi kata sandi dikodekan.
    const res = await fetch(`/api/undangan/admin${query}`, { method, cache: "no-store", headers: { "x-admin": encodeURIComponent(password), "Content-Type": "application/json" }, body: body && JSON.stringify(body) });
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
  const refresh = async () => { setCodes((await call("GET")).codes); sessionStorage.setItem(SESSION, password); };
  const submit = (work: () => Promise<void>) => (e: FormEvent) => { e.preventDefault(); run(work); };
  const invite = (k: AccessCode) => `Assalamu'alaikum ${k.client},\n\nIni kode akses undangan digital Anda: ${k.code}\nBuat dan kelola undangan di: ${location.origin}/undangan/masuk`;

  return (
    <div className="min-h-screen bg-[#f7f1f9] px-4 pb-16 pt-8 text-ink">
      <div className="mx-auto grid max-w-xl gap-4">
        <h1 className="text-center text-3xl">Admin Undangan</h1>
        {message && <p role="status" className="rounded-xl bg-amber-100 px-3 py-2 text-sm">{message}</p>}
        {!codes ? (
          <form className="grid gap-3 rounded-2xl bg-white p-4" onSubmit={submit(refresh)}>
            <label className="text-sm font-medium">Kata sandi admin
              <input type="password" required autoComplete="current-password" className={`${field} mt-1`} value={password} onChange={(e) => setPassword(e.target.value)} />
            </label>
            <button type="submit" className={primary} disabled={busy}>Masuk</button>
          </form>
        ) : (
          <>
            <form className="grid gap-3 rounded-2xl bg-white p-4" onSubmit={submit(async () => { const { code } = await call("POST", { client }); setClient(""); await refresh(); setMessage(`Kode dibuat: ${code}`); })}>
              <label className="text-sm font-medium">Nama klien baru
                <input required maxLength={60} className={`${field} mt-1`} placeholder="Budi & Ani" value={client} onChange={(e) => setClient(e.target.value)} />
              </label>
              <button type="submit" className={primary} disabled={busy}>Buat kode</button>
            </form>
            <button type="button" className={secondary} onClick={async () => { await signOut(); setCodes(null); setPassword(""); setStaff({}); }}>Keluar dari admin</button>
            <p className="text-sm text-muted">{codes.length} kode · {codes.filter((k) => k.slug).length} sudah dipakai</p>
            {codes.map((k) => (
              <div key={k.code} className="grid gap-2 rounded-2xl bg-white p-4">
                <p className="break-words font-semibold">{k.client}</p>
                <p className="font-mono text-lg">{k.code}</p>
                <p className="text-xs text-muted">{k.slug ? "Sudah dipakai" : "Belum dipakai"} · dibuat {new Date(k.created_at).toLocaleDateString("id-ID")}</p>
                <div className="flex flex-wrap items-center gap-2">
                  <a className={secondary} href={whatsapp(invite(k))} target="_blank" rel="noopener noreferrer">Kirim WA</a>
                  <button type="button" className="min-h-11 px-2 text-sm underline" onClick={async () => (await copy(k.code)) && setMessage("Kode disalin.")}>Salin kode</button>
                  {!k.slug && <button type="button" className={primary} disabled={busy} onClick={() => run(async () => { await startNew(k.code); router.push("/undangan/buat"); })}>Buat undangannya</button>}
                  {k.slug && <a className="min-h-11 content-center px-2 text-sm underline" href={`/undangan/${k.slug}`} target="_blank" rel="noopener noreferrer">Lihat undangan</a>}
                  {k.slug && <button type="button" className={primary} disabled={busy} onClick={() => run(async () => { const slug = k.slug!; const { key } = await call("GET", undefined, `?kelola=${encodeURIComponent(slug)}`); location.assign(`/undangan/kelola/${slug}#k=${key}`); })}>Kelola &amp; ubah</button>}
                  {k.slug && <a className="min-h-11 content-center px-2 text-sm underline" href={`/undangan/foto/${k.slug}`}>Atur foto</a>}
                  {k.slug && <button type="button" className="min-h-11 px-2 text-sm underline" disabled={busy} onClick={() => run(async () => { const slug = k.slug!; const { key } = await call("GET", undefined, `?petugas=${encodeURIComponent(slug)}`); setStaff((s) => ({ ...s, [slug]: `${location.origin}/undangan/hadir/${slug}#p=${key}` })); })}>Tautan petugas</button>}
                  <button type="button" className="ml-auto min-h-11 px-2 text-sm text-red-700 underline" disabled={busy}
                    onClick={() => confirm(`Cabut kode ${k.client}?${k.slug ? " Undangannya tetap ada, tetapi klien tidak bisa masuk lagi dengan kode ini." : ""}`) && run(async () => { await call("DELETE", { code: k.code }); await refresh(); })}>Cabut</button>
                </div>
                {k.slug && staff[k.slug] && (
                  <div className="grid gap-2 rounded-xl bg-[#f7f1f9] p-3">
                    <p className="text-xs text-muted">Untuk petugas WO pada hari H. Buka di Safari atau Chrome, lalu isi nama petugas.</p>
                    <p className="break-all text-sm">{staff[k.slug]}</p>
                    <div className="flex flex-wrap items-center gap-2">
                      <a className={secondary} href={whatsapp(`Tautan petugas absensi ${k.client}:\n${staff[k.slug]}\nBuka di Safari (iPhone) atau Chrome (Android).`)} target="_blank" rel="noopener noreferrer">Kirim ke petugas</a>
                      <button type="button" className="min-h-11 px-2 text-sm underline" onClick={async () => (await copy(staff[k.slug!])) && setMessage("Tautan petugas disalin.")}>Salin</button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
