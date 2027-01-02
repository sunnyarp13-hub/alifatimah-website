"use client";

import { cleanName, recordedBy, vipLabel } from "@/lib/undangan/details";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { read, write } from "./client";
import { loadStaffKey, saveStaffKey, type StaffData as Data } from "./staff";
import { field, primary, secondary } from "./scene/ui";

const GATE = "alifatimah-pintu";
const STAFF = "alifatimah-nama-petugas";
const time = (iso: string) => new Date(iso).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });

/** Meja penerima tamu: pindai QR dengan kamera, atau cari nama. */
export default function CheckIn({ slug }: { slug: string }) {
  const [key, setKey] = useState(() => loadStaffKey(slug));
  const [gate, setGate] = useState(() => String(read(GATE) ?? ""));
  const [staff, setStaff] = useState(() => String(read(STAFF) ?? ""));
  const [scanned, setScanned] = useState(() => cleanName((new URLSearchParams(location.search).get("t") ?? "").slice(0, 60)));
  const [data, setData] = useState<Data | null>(null);
  // Nama yang datang dari alamat berarti hasil pindai kamera; selain itu diketik petugas.
  const [manual, setManual] = useState(false);
  const [adding, setAdding] = useState(false);
  const [typed, setTyped] = useState("");
  const [search, setSearch] = useState("");
  const [count, setCount] = useState(0);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [pasted, setPasted] = useState("");
  // Hasil pengiriman ke Google Sheet untuk input manual terakhir.
  const [synced, setSynced] = useState<{ name: string; status: "ok" | "off" | "failed" } | null>(null);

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
  // Muat ulang berkala agar catatan dari pintu lain ikut terlihat.
  useEffect(() => {
    const first = setTimeout(refresh, 0);
    const again = setInterval(() => document.visibilityState === "visible" && refresh(), 10_000);
    return () => { clearTimeout(first); clearInterval(again); };
  }, [refresh]);

  async function change(method: "POST" | "DELETE" | "PATCH", name: string, extra: object = {}) {
    setBusy(true); setMessage("");
    try {
      const { present, sync } = await call(method, { name, ...extra });
      if (sync) setSynced({ name, status: sync });
      setData((d) => d && { ...d, present });
      return true;
    } catch (e) { explain(e); return false; }
    finally { setBusy(false); }
  }
  const pick = (name: string) => { setScanned(name); setManual(true); setCount(0); setSearch(""); setAdding(false); };
  function openForm(name = "") { setTyped(name); setCount(0); setScanned(""); setSearch(""); setAdding(true); }

  // Kamera membuka Safari/Chrome, yang tidak tahu tautan petugas yang dibuka di dalam WhatsApp.
  function applyPasted(e: FormEvent) {
    e.preventDefault();
    const found = /#p=([A-Za-z0-9_-]+)/.exec(pasted)?.[1];
    if (!found) return setMessage("Tautan petugas tidak lengkap. Salin seluruh tautannya.");
    saveStaffKey(slug, found);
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
  const typedName = cleanName(typed);
  const listed = data.invitees.find((g) => g.name.toLowerCase() === typedName.toLowerCase());
  const already = here.get(typedName.toLowerCase());
  const max = (adding ? listed?.pax : invited?.pax) || 10;
  const people = Math.min(count || (adding ? listed?.pax : invited?.pax) || 1, max);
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
        {data.sheet === true && <p className="rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800">✓ Google Sheet tersambung: setiap catatan di sini masuk sendiri, tidak perlu disalin.</p>}
        {data.sheet === false && <p className="rounded-xl bg-amber-100 px-3 py-2 text-sm">Google Sheet belum tersambung. Catatan tetap tersimpan. Agar otomatis masuk spreadsheet, pemilik undangan menyambungkannya sekali di halaman kelola (Google Sheet otomatis).</p>}
        <label className="text-sm">Nama petugas
          <input className={`${field} mt-1`} maxLength={30} autoComplete="name" placeholder="Nama Anda" value={staff} onChange={(e) => { setStaff(e.target.value); write(STAFF, e.target.value); }} />
        </label>
        <div className="flex items-end gap-2">
          <label className="flex-1 text-sm">Nama pintu (opsional)
            <input className={`${field} mt-1`} maxLength={30} placeholder="Pintu utama" value={gate} onChange={(e) => { setGate(e.target.value); write(GATE, e.target.value); }} />
          </label>
          <a className={secondary} href={`/undangan/sapa/${slug}`} target="_blank" rel="noopener">Layar sapa</a>
        </div>

        {!adding && <button type="button" className={primary} onClick={() => openForm()}>✍️ Tambah tamu manual</button>}
        {adding && (
          <form className="grid gap-3 rounded-2xl border-2 border-violet bg-white p-5" onSubmit={async (e) => {
            e.preventDefault();
            const name = listed?.name ?? typedName.slice(0, 60);
            if (!name || already || !staff.trim()) return;
            if (await change("POST", name, { count: people, gate, staff, manual: true })) { setScanned(name); setManual(true); setAdding(false); scrollTo(0, 0); }
          }}>
            <h2 className="text-2xl">Tambah tamu manual</h2>
            <p className="text-sm text-muted">Untuk tamu tanpa HP, tanpa kuota, atau QR-nya tidak terbaca.</p>
            <label className="text-sm">Nama tamu
              <input className={`${field} mt-1`} list="daftar-undangan" maxLength={60} autoFocus autoComplete="off" placeholder="Ketik nama tamu" value={typed} onChange={(e) => { setTyped(e.target.value); setCount(0); }} />
              <datalist id="daftar-undangan">{data.invitees.map((g) => <option key={g.name} value={g.name} />)}</datalist>
            </label>
            {typedName && (already
              ? <p role="status" className="text-sm font-semibold text-emerald-700">✓ {already.name} sudah tercatat hadir pukul {time(already.createdAt)}.</p>
              : <p className="text-sm font-semibold">{listed ? `Ada di daftar undangan${vipLabel(listed) ? ` · ${vipLabel(listed)}` : ""}${listed.table ? ` · Meja ${listed.table}` : ""}` : "Belum ada di daftar. Tetap bisa dicatat."}</p>)}
            <label className="text-sm">Jumlah orang datang{listed?.pax ? ` (diundang ${listed.pax})` : ""}
              <select className={`${field} mt-1`} value={people} onChange={(e) => setCount(Number(e.target.value))}>{Array.from({ length: max }, (_, i) => <option key={i + 1}>{i + 1}</option>)}</select>
            </label>
            <button type="submit" className={primary} disabled={busy || !typedName || Boolean(already) || !staff.trim()}>Catat hadir</button>
            {!staff.trim() && <p className="text-sm text-amber-700">Isi nama petugas di atas dulu.</p>}
            <button type="button" className="text-sm underline" onClick={() => setAdding(false)}>Tutup</button>
          </form>
        )}

        {scanned && (
          <div className={`grid gap-3 rounded-2xl border-2 bg-white p-5 text-center ${arrived ? "border-emerald-600" : invited ? "border-violet" : "border-amber-500"}`}>
            <p className="break-words font-serif text-3xl">{scanned}</p>
            {vipLabel(invited) && <p className="justify-self-center rounded-full bg-gold px-4 py-1 text-sm font-bold text-ink">{vipLabel(invited)}</p>}
            {invited?.table && <p className="text-lg font-semibold">Meja {invited.table}</p>}
            {!invited && <p className="text-sm font-semibold text-amber-700">Tidak ada di daftar undangan</p>}
            {arrived ? (
              <>
                {synced?.name.toLowerCase() === scanned.toLowerCase() && synced.status !== "off" && <p role="status" className="text-sm font-semibold">{synced.status === "ok" ? "✓ Sudah masuk ke Google Sheet" : "Tersimpan, tetapi Google Sheet belum menerima. Akan ikut terkirim pada catatan berikutnya."}</p>}
                <p role="status" className="font-semibold text-emerald-700">✓ Sudah hadir, {arrived.count} orang, pukul {time(arrived.createdAt)}{arrived.gate && `, ${arrived.gate}`}{arrived.staff && ` · oleh ${arrived.staff}`}{arrived.manual && " · input manual"}</p>
                <label className="flex min-h-11 items-center justify-center gap-2 text-sm font-semibold">
                  <input type="checkbox" className="size-5 accent-violet" checked={arrived.souvenir} disabled={busy} onChange={(e) => change("PATCH", arrived.name, { souvenir: e.target.checked })} />Suvenir sudah diambil
                </label>
              </>
            ) : (
              <>
                <label className="text-sm">Jumlah orang datang{invited?.pax ? ` (diundang ${invited.pax})` : ""}
                  <select className={`${field} mt-1`} value={people} onChange={(e) => setCount(Number(e.target.value))}>{Array.from({ length: max }, (_, i) => <option key={i + 1}>{i + 1}</option>)}</select>
                </label>
                <button type="button" className={primary} disabled={busy || !staff.trim()} onClick={() => change("POST", scanned, { count: people, gate, staff, manual })}>Tandai hadir</button>
                {!staff.trim() && <p className="text-sm text-amber-700">Isi nama petugas di atas dulu.</p>}
              </>
            )}
            <button type="button" className="text-sm underline" onClick={() => { setScanned(""); setCount(0); history.replaceState(history.state, "", location.pathname); refresh(); }}>Tamu berikutnya</button>
          </div>
        )}

        <div className="grid gap-2">
          <input type="search" aria-label="Cari nama tamu" placeholder="Cari nama tamu…" className={field} value={search} onChange={(e) => setSearch(e.target.value)} />
          {matches.map((g) => (
            <button key={g.name} type="button" className="min-h-11 rounded-xl bg-white px-4 py-2 text-left text-sm" onClick={() => pick(g.name)}>
              {g.name}{here.has(g.name.toLowerCase()) && <span className="text-emerald-700"> ✓ hadir</span>}
            </button>
          ))}
          {query && <button type="button" className={secondary} onClick={() => openForm(search.trim().slice(0, 60))}>Tambah “{search.trim()}” secara manual</button>}
        </div>

        <div className="flex items-center">
          <h2 className="mr-auto text-2xl">Sudah datang</h2>
          <button type="button" className="min-h-11 px-2 text-sm underline" onClick={refresh}>Muat ulang</button>
        </div>
        <ul className="grid gap-2">
          {data.present.map((p) => (
            <li key={p.name} className="flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm">
              <button type="button" className="mr-auto min-h-11 break-words text-left" onClick={() => { setScanned(p.name); setAdding(false); scrollTo(0, 0); }}>{p.name} · {p.count} orang · {time(p.createdAt)}{p.gate && ` · ${p.gate}`}{p.staff && ` · ${p.staff}`}{recordedBy(p) && ` · ${p.manual ? "✍️ manual" : "📷 scan"}`}{p.souvenir && " · 🎁"}</button>
              <button type="button" className="min-h-11 px-2 text-red-700 underline" disabled={busy} onClick={() => confirm(`Batalkan kehadiran ${p.name}?`) && change("DELETE", p.name)}>Batal</button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
