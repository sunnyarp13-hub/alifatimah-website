"use client";

import { useEffect, useState } from "react";
import type { Invitee } from "@/lib/undangan/details";
import { copy, guestLink, inviteText, loadOwned, whatsapp } from "./client";
import { chip, field, secondary } from "./scene/ui";

/** Satu halaman berisi semua tamu (A–Z), masing-masing dengan tautan pribadinya. Hanya untuk klien. */
export default function SendList({ slug }: { slug: string }) {
  const [key] = useState(() => {
    const fromHash = location.hash.startsWith("#k=") ? location.hash.slice(3) : "";
    const saved = loadOwned();
    return fromHash || (saved?.slug === slug ? saved.key : "");
  });
  const [data, setData] = useState<{ title: string; list: Invitee[] } | null>(null);
  const [search, setSearch] = useState("");
  const [unsent, setUnsent] = useState(false);
  const [copied, setCopied] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`/api/undangan/${slug}`, { headers: { "x-kunci": key }, cache: "no-store" });
        const body = await res.json().catch(() => ({}));
        if (!res.ok) return setMessage(body.message ?? "Gagal memuat.");
        setData({ title: `${body.invitation.design.bride} & ${body.invitation.design.groom}`, list: body.invitees });
      } catch { setMessage("Tidak ada koneksi. Muat ulang halaman."); }
    })();
  }, [slug, key]);

  if (!data) return <p role="status" className="grid min-h-screen place-content-center bg-[#f7f1f9] px-6 text-center text-ink">{message || "Memuat…"}</p>;

  const { title, list } = data;
  const base = `${location.origin}/undangan/${slug}`;
  const shown = list
    .filter((g) => (!unsent || !g.sent) && g.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => a.name.localeCompare(b.name, "id", { sensitivity: "base", numeric: true }));

  async function take(id: string, text: string) {
    if (await copy(text)) setCopied(id);
  }

  async function mark(name: string) {
    // Daftar terbaru diambil dulu supaya perubahan dari halaman lain tidak tertimpa.
    try {
      const headers = { "x-kunci": key };
      const res = await fetch(`/api/undangan/${slug}`, { headers, cache: "no-store" });
      if (!res.ok) throw new Error();
      const next = ((await res.json()).invitees as Invitee[]).map((g) => (g.name === name ? { ...g, sent: true } : g));
      const saved = await fetch(`/api/undangan/${slug}/daftar`, { method: "PUT", headers: { ...headers, "Content-Type": "application/json" }, body: JSON.stringify({ invitees: next }), keepalive: next.length < 400 });
      if (!saved.ok) throw new Error();
      setData({ title, list: next });
      setMessage("");
    } catch { setMessage(`Tanda "sudah dikirim" untuk ${name} belum tersimpan.`); }
  }

  return (
    <div className="min-h-screen bg-[#f7f1f9] px-4 pb-16 pt-6 text-ink">
      <div className="mx-auto grid max-w-xl gap-3">
        <a className="min-h-11 py-2 text-sm underline" href={`/undangan/kelola/${slug}#k=${key}`}>← Kembali ke kelola undangan</a>
        <h1 className="text-center text-3xl">Kirim Undangan</h1>
        <p className="text-center text-sm">{title} · {list.filter((g) => g.sent).length} dari {list.length} sudah dikirim</p>
        <p className="rounded-xl bg-white px-3 py-2 text-xs text-muted">Halaman ini khusus untuk Anda. Jangan bagikan alamat halaman ini; yang dikirim ke tamu hanya tautan di bawah namanya. Nomor HP tidak wajib: tekan Kirim WA, lalu pilih kontaknya di WhatsApp.</p>
        <div className="sticky top-0 z-10 flex gap-2 bg-[#f7f1f9] py-2">
          <input type="search" aria-label="Cari tamu" placeholder="Cari nama…" className={field} value={search} onChange={(e) => setSearch(e.target.value)} />
          <button type="button" aria-pressed={unsent} className={`${chip(unsent)} whitespace-nowrap`} onClick={() => setUnsent((v) => !v)}>Belum dikirim</button>
        </div>
        {message && <p role="status" className="rounded-xl bg-amber-100 px-3 py-2 text-sm">{message}</p>}
        {!list.length && <p className="rounded-2xl bg-white p-4 text-sm">Belum ada tamu. Impor daftar tamu dulu di halaman kelola.</p>}
        <ol className="grid gap-2">
          {shown.map((g, i) => {
            const url = guestLink(base, g.name);
            const letter = g.name[0].toUpperCase();
            return (
              <li key={g.name} className="grid gap-2">
                {letter !== shown[i - 1]?.name[0].toUpperCase() && <h2 className="pt-2 text-2xl">{letter}</h2>}
                <div className="grid gap-2 rounded-2xl bg-white p-4">
                  <p className="break-words font-semibold">{g.name}{g.sent && <span className="ml-2 rounded-full bg-emerald-100 px-2 text-xs font-bold text-emerald-800">✓ sudah dikirim</span>}</p>
                  {g.phone && <p className="text-xs text-muted">{g.phone}</p>}
                  <a className="break-all text-sm text-violet underline" href={url} target="_blank" rel="noopener noreferrer">{url}</a>
                  <div className="grid grid-cols-3 gap-2">
                    <button type="button" className={`${secondary} !px-2`} onClick={() => take(`l:${g.name}`, url)}>{copied === `l:${g.name}` ? "Tersalin ✓" : "Salin link"}</button>
                    <button type="button" className={`${secondary} !px-2`} onClick={() => take(`p:${g.name}`, inviteText(g.name, title, url))}>{copied === `p:${g.name}` ? "Tersalin ✓" : "Salin pesan"}</button>
                    <a className={`${secondary} !border-deep !bg-deep !px-2 !text-white`} href={whatsapp(inviteText(g.name, title, url), g.phone)} target="_blank" rel="noopener noreferrer" onClick={() => mark(g.name)}>Kirim WA</a>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
