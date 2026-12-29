"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { waLink } from "@/lib/site";
import { ADMIN_SESSION, CODE, read } from "./client";
import { field, primary } from "./scene/ui";
import { openExisting, startNew } from "./session";

/** Satu isian untuk klien: kode akses. Membuat baru atau membuka yang sudah ada. */
export default function ClientLogin() {
  const router = useRouter();
  const [code, setCode] = useState(() => String(read(CODE) ?? ""));
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setMessage("");
    // HP yang dipakai bergantian: sisa masuk admin tidak boleh ikut terpakai klien.
    sessionStorage.removeItem(ADMIN_SESSION);
    try {
      const res = await fetch("/api/undangan/masuk", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message ?? "Gagal masuk.");
      if (data.slug) {
        await openExisting(data.slug);
        // Navigasi penuh: di Safari, router.push bisa membuka halaman sebelum "#k=" masuk ke alamat.
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- lihat catatan Safari di ClientLogin
        location.assign(`/undangan/kelola/${data.slug}#k=${data.key}`);
      } else {
        await startNew(data.code);
        router.push("/undangan/buat");
      }
    } catch (err) { setMessage(err instanceof TypeError ? "Tidak ada koneksi. Coba lagi." : (err as Error).message); setBusy(false); }
  }

  return (
    <div className="min-h-screen bg-[#f7f1f9] px-4 pb-16 pt-10 text-ink">
      <div className="mx-auto grid max-w-sm gap-4">
        <h1 className="text-center text-3xl">Masuk Klien</h1>
        {message && <p role="alert" className="rounded-xl bg-amber-100 px-3 py-2 text-sm">{message}</p>}
        <form onSubmit={submit} className="grid gap-3 rounded-2xl bg-white p-4">
          <label className="text-sm font-medium">Kode akses
            <input required autoCapitalize="characters" autoComplete="off" maxLength={20} placeholder="ALF-XXXX-XXXX" className={`${field} mt-1 font-mono uppercase`} value={code} onChange={(e) => setCode(e.target.value)} />
          </label>
          <button type="submit" className={primary} disabled={busy}>{busy ? "Memeriksa…" : "Masuk"}</button>
          <p className="text-xs text-muted">Kode yang sama dipakai untuk membuat undangan, dan untuk membukanya lagi kapan saja.</p>
        </form>
        <p className="text-center text-sm">Belum punya kode? <a className="underline" href={waLink("general")} target="_blank" rel="noopener noreferrer">Minta lewat WhatsApp</a></p>
        <Link className="text-center text-sm underline" href="/undangan">← Kembali</Link>
      </div>
    </div>
  );
}
