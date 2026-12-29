"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { Present } from "@/lib/undangan/details";
import { read, write } from "./client";
import { field, primary, secondary } from "./scene/ui";

type Data = { title: string; invitees: { name: string; pax: number }[]; present: Present[] };
const time = (iso: string) => new Date(iso).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });

/** Meja penerima tamu: pindai QR dengan kamera, atau cari nama. */
export default function CheckIn({ slug }: { slug: string }) {
  const store = `alifatimah-petugas-${slug}`;
  const [key, setKey] = useState(() => {
    const fromHash = location.hash.startsWith("#p=") ? location.hash.slice(3) : "";
    if (fromHash) write(store, fromHash);
    return fromHash || (read(store) as string | null) || "";
  });
  const [scanned, setScanned] = useState(() => (new URLSearchParams(location.search).get("t") ?? "").trim().slice(0, 60));
  const [data, setData] = useState<Data | null>(null);
  const [search, setSearch] = useState("");
  const [count, setCount] = useState(0);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [pasted, setPasted] = useState("");

  const call = useCallback(async (method: string, body?: object) => {
    const res = await fetch(`/api/undangan/${slug}/hadir`, { method, cache: "no-store", headers: { "x-kunci": key, "Content-Type": "application/json" }, body: body && JSON.stringify(body) });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.message ?? "Gagal.");
    return json;
  }, [slug, key]);
  const explain = (e: unknown) => setMessage(e instanceof TypeError ? "Tidak ada koneksi. Coba lagi." : (e as Error).message);

  const refresh = useCallback(async () => {
    try { setData(await call("GET")); setMessage(""); }
    catch (e) { explain(e); }
  }, [call]);
  useEffect(() => { const t = setTimeout(refresh, 0); return () => clearTimeout(t); }, [refresh]);

  async function change(method: "POST" | "DELETE", name: string, people = 1) {
    setBusy(true); setMessage("");
    try {
      const { present } = await call(method, { name, count: people });
      setData((d) => d && { ...d, present });
    } catch (e) { explain(e); }
    finally { setBusy(false); }
  }

  // Kamera membuka Safari/Chrome, yang tidak tahu tautan petugas yang dibuka di dalam WhatsApp.
  function applyPasted(e: FormEvent) {
    e.preventDefault();
    const found = /#p=([A-Za-z0-9_-]+)/.exec(pasted)?.[1];
    if (!found) return setMessage("Tautan petugas tidak lengkap. Salin seluruh tautannya.");
    write(store, found);
    setMessage("");
    setKey(found);
  }

  if (!data) return (
    <div className="grid min-h-screen place-content-center gap-4 bg-[#f7f1f9] px-6 text-center text-ink">
      <p role="status">{message || "Memuat…"}</p>
      {message && (
        <form className="mx-auto grid w-full max-w-sm gap-2" onSubmit={applyPasted}>
          <label className="text-sm">Tempel tautan petugas di sini
            <input className={`${field} mt-1`} autoCapitalize="none" autoComplete="off" value={pasted} onChange={(e) => setPasted(e.target.value)} />
          </label>
          <button type="submit" className={primary}>Aktifkan di browser ini</button>
        </form>
      )}
    </div>
  );

  const here = new Map(data.present.map((p) => [p.name.toLowerCase(), p]));
  const invited = data.invitees.find((g) => g.name.toLowerCase() === scanned.toLowerCase());
  const arrived = here.get(scanned.toLowerCase());
  const people = count || invited?.pax || 1;
  const query = search.trim().toLowerCase();
  const matches = query ? data.invitees.filter((g) => g.name.toLowerCase().includes(query)).slice(0, 30) : [];

  return (
    <div className="min-h-screen bg-[#f7f1f9] px-4 pb-16 pt-6 text-ink">
      <div className="mx-auto grid max-w-md gap-4">
        <div className="text-center">
          <p className="text-xs uppercase tracking-[.3em] text-muted">Absensi tamu</p>
          <h1 className="text-3xl">{data.title}</h1>
          <p className="mt-1 text-sm">{data.present.length} dari {data.invitees.length} undangan · {data.present.reduce((n, p) => n + p.count, 0)} orang</p>
        </div>
        {message && <p role="alert" className="rounded-xl bg-amber-100 px-3 py-2 text-sm">{message}</p>}

        {scanned && (
          <div className={`grid gap-3 rounded-2xl border-2 bg-white p-5 text-center ${arrived ? "border-emerald-600" : invited ? "border-violet" : "border-amber-500"}`}>
            <p className="break-words font-serif text-3xl">{scanned}</p>
            {!invited && <p className="text-sm font-semibold text-amber-700">Tidak ada di daftar undangan</p>}
            {arrived ? (
              <p role="status" className="font-semibold text-emerald-700">✓ Sudah hadir, {arrived.count} orang, pukul {time(arrived.createdAt)}</p>
            ) : (
              <>
                <label className="text-sm">Jumlah orang datang{invited?.pax ? ` (diundang ${invited.pax})` : ""}
                  <select className={`${field} mt-1`} value={people} onChange={(e) => setCount(Number(e.target.value))}>{Array.from({ length: 10 }, (_, i) => <option key={i + 1}>{i + 1}</option>)}</select>
                </label>
                <button type="button" className={primary} disabled={busy} onClick={() => change("POST", scanned, people)}>Tandai hadir</button>
              </>
            )}
            <button type="button" className="text-sm underline" onClick={() => { setScanned(""); setCount(0); history.replaceState(history.state, "", location.pathname); refresh(); }}>Tamu berikutnya</button>
          </div>
        )}

        <div className="grid gap-2">
          <input type="search" aria-label="Cari nama tamu" placeholder="Cari nama tamu…" className={field} value={search} onChange={(e) => setSearch(e.target.value)} />
          {matches.map((g) => (
            <button key={g.name} type="button" className="min-h-11 rounded-xl bg-white px-4 py-2 text-left text-sm" onClick={() => { setScanned(g.name); setCount(0); setSearch(""); }}>
              {g.name}{here.has(g.name.toLowerCase()) && <span className="text-emerald-700"> ✓ hadir</span>}
            </button>
          ))}
          {query && <button type="button" className={secondary} onClick={() => { setScanned(search.trim().slice(0, 60)); setCount(0); setSearch(""); }}>Catat “{search.trim()}” sebagai tamu</button>}
        </div>

        <div className="flex items-center">
          <h2 className="mr-auto text-2xl">Sudah datang</h2>
          <button type="button" className="min-h-11 px-2 text-sm underline" onClick={refresh}>Muat ulang</button>
        </div>
        <ul className="grid gap-2">
          {data.present.map((p) => (
            <li key={p.name} className="flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm">
              <span className="mr-auto break-words">{p.name} · {p.count} orang · {time(p.createdAt)}</span>
              <button type="button" className="min-h-11 px-2 text-red-700 underline" disabled={busy} onClick={() => confirm(`Batalkan kehadiran ${p.name}?`) && change("DELETE", p.name)}>Batal</button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
