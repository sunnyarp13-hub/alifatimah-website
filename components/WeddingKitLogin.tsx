"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { WEDDING_KIT } from "@/lib/wedding-kit";

/** Satu isian untuk klien: kode akses dari admin. */
export default function WeddingKitLogin({ askCode }: { askCode: string }) {
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setMessage("");
    try {
      const res = await fetch("/api/wedding-kit/masuk", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message ?? "Gagal masuk.");
      // Navigasi penuh agar halaman isi dimuat ulang dengan sesi yang baru.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      location.assign(`${WEDDING_KIT.href}/saya`);
    } catch (err) { setMessage(err instanceof TypeError ? "Tidak ada koneksi. Coba lagi." : (err as Error).message); setBusy(false); }
  }

  return (
    <div className="on-light min-h-[70vh] bg-[#faf6fc] px-4 py-12 text-ink">
      <div className="mx-auto grid max-w-sm gap-4">
        <h1 className="text-center text-4xl text-deep">Masuk Klien</h1>
        {message && <p role="alert" className="rounded-xl bg-amber-100 px-3 py-2 text-sm">{message}</p>}
        <form onSubmit={submit} className="grid gap-3 rounded-2xl bg-white p-5 shadow-sm">
          <label className="text-sm font-medium text-deep">Kode akses
            <input required autoCapitalize="characters" autoComplete="off" maxLength={20} placeholder="ALF-XXXX-XXXX" value={code} onChange={(e) => setCode(e.target.value)}
              className="mt-1 w-full rounded-xl border border-deep/20 px-4 py-3 font-mono uppercase outline-none focus:border-violet" />
          </label>
          <button type="submit" disabled={busy} className="rounded-full bg-deep px-5 py-3 font-semibold text-white disabled:opacity-50">{busy ? "Memeriksa…" : "Masuk"}</button>
        </form>
        <p className="text-center text-sm text-muted">Belum punya kode? <a className="font-semibold text-violet underline" href={askCode} target="_blank" rel="noopener noreferrer">Minta ke admin lewat WhatsApp</a></p>
        <Link className="text-center text-sm text-muted underline" href={WEDDING_KIT.href}>← Kembali</Link>
      </div>
    </div>
  );
}
