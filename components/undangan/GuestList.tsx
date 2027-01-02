"use client";

import { useRef, useState } from "react";
import { ATTENDANCE, cleanName, MAX_INVITEES, sanitizeInvitees, type Guest, type Invitee, isWishOnly, type Present, vipLabel, recordedBy } from "@/lib/undangan/details";
import { type Extras, parseText, readGuestFile, toInvitees } from "@/lib/undangan/import";
import { copy, guestLink, inviteText, whatsapp } from "./client";
import CopyButton from "./CopyButton";
import Qr, { checkInUrl } from "./Qr";
import QrSheet from "./QrSheet";
import { chip, field, primary, secondary } from "./scene/ui";

/** Impor daftar undangan; setiap nama mendapat tautan pribadinya sendiri. */
export default function GuestList({ slug, ownerKey, title, guestUrl, initial, guests, present }: { slug: string; ownerKey: string; title: string; guestUrl: string; initial: Invitee[]; guests: Guest[]; present: Present[] }) {
  const [list, setList] = useState(initial);
  const [paste, setPaste] = useState("");
  const [search, setSearch] = useState("");
  const [unsent, setUnsent] = useState(false);
  const [limit, setLimit] = useState(50);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [qr, setQr] = useState("");
  const [editing, setEditing] = useState("");
  const [sheet, setSheet] = useState(false);
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  // Tamu yang baru ditambahkan manual: tautannya langsung ditampilkan.
  const [added, setAdded] = useState("");
  // Pihak, kategori, dan alamat dari file yang diimpor, supaya tidak hilang di Excel berisi link.
  const extras = useRef(new Map<string, Extras>());

  const link = (g: Invitee) => guestLink(guestUrl, g.name);
  const invite = (g: Invitee) => inviteText(g.name, title, link(g));
  // Cocokkan dengan buku tamu lewat nama (nama di tautan terisi otomatis di formulir).
  const replies = new Map([...guests].reverse().filter((g) => !isWishOnly(g)).map((g) => [g.name.toLowerCase(), g.attendance]));
  const shown = list.filter((g) => (!unsent || !g.sent) && g.name.toLowerCase().includes(search.toLowerCase()));

  async function save(next: Invitee[], done = "") {
    const previous = list;
    setList(next); setBusy(true); setMessage("");
    try {
      const res = await fetch(`/api/undangan/${slug}/daftar`, { method: "PUT", headers: { "Content-Type": "application/json", "x-kunci": ownerKey }, body: JSON.stringify({ invitees: next }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message ?? "Gagal menyimpan.");
      setMessage(done);
      return true;
    } catch (e) {
      setList(previous);
      setMessage(e instanceof TypeError ? "Tidak ada koneksi. Perubahan belum tersimpan." : (e as Error).message);
      return false;
    } finally { setBusy(false); }
  }

  async function add(found: Invitee[]) {
    if (!found.length) return setMessage("Tidak ada nama yang terbaca. Pastikan ada kolom Nama.");
    const known = new Map(list.map((g) => [g.name.toLowerCase(), g]));
    // Nama yang sudah ada hanya diperbarui nomornya; tautan dan status kirim tetap.
    for (const g of sanitizeInvitees(found)) {
      const old = known.get(g.name.toLowerCase());
      known.set(g.name.toLowerCase(), old ? { ...old, phone: g.phone || old.phone, pax: g.pax || old.pax, vip: g.vip || old.vip, vvip: g.vvip || old.vvip, table: g.table || old.table } : g);
    }
    const all = [...known.values()];
    const added = Math.min(all.length, MAX_INVITEES) - list.length;
    const next = all.slice(0, MAX_INVITEES);
    return (await save(next, `${added} tamu baru ditambahkan. Total ${Math.min(all.length, MAX_INVITEES)} tautan.${all.length > MAX_INVITEES ? ` Batas ${MAX_INVITEES} tamu.` : ""}`)) && next;
  }

  async function importFile(file: File | undefined) {
    if (!file) return;
    try {
      const found = await readGuestFile(file);
      // Sering terjadi: nama sudah diketik di Excel, tetapi filenya belum disimpan.
      if (!found.length) return setMessage("Tidak ada nama tamu di file itu. Kalau baru diisi di Excel, simpan dulu (Ctrl+S), lalu pilih filenya lagi.");
      // Kunci nama harus sama dengan nama yang tersimpan.
      const order: string[] = [];
      for (const g of found) {
        const [saved] = sanitizeInvitees([g]);
        if (!saved) continue;
        const key = saved.name.toLowerCase();
        order.push(key);
        extras.current.set(key, { side: g.side, category: g.category, address: g.address });
      }
      const next = await add(found);
      if (!next) return;
      // Excel langsung dikembalikan dengan link terisi, urutan baris mengikuti file klien.
      const at = (g: Invitee) => { const i = order.indexOf(g.name.toLowerCase()); return i < 0 ? order.length : i; };
      const base = file.name.replace(/\.[^.]+$/, "").replace(/ \(berisi link\)( \(\d+\))?$/, "");
      await downloadLinks([...next].sort((a, b) => at(a) - at(b)), `${base} (berisi link).xlsx`);
    }
    catch (e) { setMessage((e as Error).message); }
  }
  async function addOne(e: React.FormEvent) {
    e.preventDefault();
    const [guest] = sanitizeInvitees([{ name: newName, phone: newPhone }]);
    if (!guest) return setMessage("Isi nama tamunya dulu.");
    const old = list.find((g) => g.name.toLowerCase() === guest.name.toLowerCase());
    if (old) {
      setAdded(old.name);
      return setMessage(`${old.name} sudah ada di daftar. Kalau orangnya berbeda, beri pembeda pada namanya.`);
    }
    if (list.length >= MAX_INVITEES) return setMessage(`Daftar sudah penuh (${MAX_INVITEES} tamu).`);
    if (await save([...list, guest], `${guest.name} sudah ditambahkan.`)) { setAdded(guest.name); setNewName(""); setNewPhone(""); }
  }
  const change = (name: string, patch: Partial<Invitee>) => save(list.map((g) => (g.name === name ? { ...g, ...patch } : g)));
  /** Dipisah tab, jadi saat ditempel di spreadsheet langsung terbagi ke kolom. */
  async function copyAll() {
    const rows = [["Nama", "Nomor WA", "Link undangan"], ...list.map((g) => [g.name, g.phone && `'${g.phone}`, link(g)])];
    // Nama yang diawali tanda rumus tidak boleh dijalankan oleh spreadsheet.
    const cell = (v: string) => v.replace(/[\t\r\n]+/g, " ").replace(/^[=+\-@]/, "'$&");
    if (await copy(rows.map((r) => r.map(cell).join("\t")).join("\n"))) setMessage(`${list.length} nama dan tautan disalin. Tempel di spreadsheet.`);
  }
  /** Excel dengan susunan template, linknya sudah jadi dan bisa diklik. */
  async function downloadLinks(guestList = list, fileName = `daftar-tamu-${slug}.xlsx`) {
    setBusy(true); setMessage("");
    try {
      const answers = new Map([...guests].reverse().filter((g) => !isWishOnly(g)).map((g) => [g.name.toLowerCase(), g]));
      const rows = guestList.map((g) => {
        const a = answers.get(g.name.toLowerCase());
        return { ...g, ...extras.current.get(g.name.toLowerCase()), reply: !a ? "Belum Konfirmasi" : a.attendance === "tidak" ? "Tidak Hadir" : a.attendance === "hadir" ? "Hadir" : "Masih Ragu", count: a?.attendance === "hadir" ? a.count : "", reason: a?.reason ?? "", arrived: present.find((p) => p.name.toLowerCase() === g.name.toLowerCase())?.count ?? "", how: recordedBy(present.find((p) => p.name.toLowerCase() === g.name.toLowerCase())) };
      });
      const res = await fetch("/undangan/template-daftar-tamu.xlsx", { method: "POST", body: JSON.stringify({ slug, title, guests: rows }) });
      if (!res.ok) throw new Error();
      const url = URL.createObjectURL(await res.blob());
      const a = document.createElement("a");
      a.href = url; a.download = fileName; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
      setMessage(`Excel berisi ${guestList.length} link sudah diunduh: ${fileName}`);
    } catch { setMessage("Gagal membuat file. Coba lagi."); }
    finally { setBusy(false); }
  }
  const mark = (name: string) => save(list.map((g) => (g.name === name ? { ...g, sent: true } : g)));

  const fresh = list.find((g) => g.name === added);

  return (
    <div id="buku-tamu" className="grid scroll-mt-20 gap-3 rounded-2xl border-2 border-gold bg-white p-4">
      <div>
        <h2 className="text-2xl">Buku Tamu <span className="rounded-full bg-gold px-2 align-middle font-sans text-xs font-bold text-ink">Aktif · gratis</span></h2>
        <p className="my-1 text-sm">Unduh template, isi nama tamu (nomor HP tidak wajib), simpan, lalu impor. Excel dengan kolom link terisi otomatis terunduh; tiap nama punya tautan undangan dan QR sendiri.</p>
        <p className="text-xs text-muted">{list.length} tamu = {list.length} tautan pribadi · {list.filter((g) => g.sent).length} sudah dikirim</p>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <label className={`${primary} inline-flex cursor-pointer items-center justify-center text-center ${busy ? "opacity-50" : ""}`}>
          Impor Excel / CSV
          <input type="file" accept=".xlsx,.xls,.csv,.txt" className="sr-only" disabled={busy} onChange={(e) => { importFile(e.target.files?.[0]); e.target.value = ""; }} />
        </label>
        <a className={`${secondary} inline-flex items-center justify-center text-center`} href="/undangan/template-daftar-tamu.xlsx" download="template-daftar-tamu.xlsx">Unduh template Excel</a>
      </div>
      <button type="button" aria-expanded={adding} className={`${primary} border-2 border-deep !bg-gold text-base !font-bold !text-ink shadow-md`} onClick={() => { setAdding((v) => !v); setAdded(""); }}>+ Tambah tamu</button>
      {adding && (
        <form className="grid gap-3 rounded-2xl bg-[#f7f1f9] p-3" onSubmit={addOne}>
          <label className="text-sm font-medium">Nama tamu
            <input required autoFocus maxLength={60} autoComplete="off" placeholder="Bapak Budi & Keluarga" className={`${field} mt-1`} value={newName} onChange={(e) => setNewName(e.target.value)} />
          </label>
          <label className="text-sm font-medium">Nomor WA (boleh dikosongkan)
            <input type="tel" maxLength={30} autoComplete="off" placeholder="08…" className={`${field} mt-1`} value={newPhone} onChange={(e) => setNewPhone(e.target.value)} />
          </label>
          <button type="submit" className={primary} disabled={busy || !cleanName(newName)}>{busy ? "Menyimpan…" : "Simpan dan buat link"}</button>
          {fresh && (
            <div className="grid gap-2 rounded-xl bg-white p-3">
              <p className="break-words text-sm font-semibold">{fresh.name}</p>
              <a className="break-all text-sm text-violet underline" href={link(fresh)} target="_blank" rel="noopener noreferrer">{link(fresh)}</a>
              <div className="flex flex-wrap gap-2">
                <CopyButton text={link(fresh)} label="Salin tautan" className="min-h-11 px-2 text-sm underline" />
                <a className={secondary} href={whatsapp(invite(fresh), fresh.phone)} target="_blank" rel="noopener noreferrer" onClick={() => mark(fresh.name)}>Kirim WA</a>
              </div>
            </div>
          )}
        </form>
      )}
      <details>
        <summary className="min-h-11 cursor-pointer py-2 text-sm underline">Atau tempel banyak nama sekaligus dari spreadsheet</summary>
        <textarea rows={4} aria-label="Daftar nama tamu" className={`${field} py-2`} placeholder={"Cukup nama, satu per baris:\nBapak Budi & Keluarga\nIbu Sari"} value={paste} onChange={(e) => setPaste(e.target.value)} />
        <button type="button" className={`${secondary} mt-2`} disabled={busy || !paste.trim()} onClick={async () => { if (await add(toInvitees(parseText(paste)))) setPaste(""); }}>Tambahkan</button>
      </details>
      {message && <p role="status" className="rounded-xl bg-amber-100 px-3 py-2 text-sm">{message}</p>}

      {list.length > 0 && (
        <>
          <a className={`${primary} inline-flex items-center justify-center text-center`} href={`/undangan/kelola/${slug}/kirim#k=${ownerKey}`}>Kirim undangan satu per satu (A–Z) →</a>
          <button type="button" className={secondary} onClick={copyAll}>Salin semua nama + link</button>
          <button type="button" className={secondary} disabled={busy} onClick={() => downloadLinks()}>Unduh Excel berisi link + kehadiran</button>
          <button type="button" className={secondary} onClick={() => setSheet(true)}>Cetak QR semua tamu</button>
          <div className="flex gap-2">
            <input type="search" aria-label="Cari tamu" placeholder="Cari nama…" className={field} value={search} onChange={(e) => setSearch(e.target.value)} />
            <button type="button" aria-pressed={unsent} className={`${chip(unsent)} whitespace-nowrap`} onClick={() => setUnsent((v) => !v)}>Belum dikirim</button>
          </div>
          <ul>
            {shown.slice(0, limit).map((g) => {
              const reply = replies.get(g.name.toLowerCase());
              return (
                <li key={g.name} className="grid gap-1 border-t border-[#eee2f1] py-2">
                  <p className="break-words text-sm font-semibold">{g.name} <span className="font-normal text-muted">{g.phone}{g.pax > 0 && ` · ${g.pax} orang`}{g.table && ` · meja ${g.table}`}</span>{vipLabel(g) && <span className="ml-1 rounded-full bg-gold px-2 text-xs font-bold text-ink">{vipLabel(g)}</span>}</p>
                  <p className="text-xs text-muted">{reply ? ATTENDANCE[reply] : "Belum konfirmasi"}{g.sent && " · sudah dikirim"}</p>
                  <div className="flex flex-wrap items-center gap-2">
                    <a className={secondary} href={whatsapp(invite(g), g.phone)} target="_blank" rel="noopener noreferrer" onClick={() => mark(g.name)}>Kirim WA</a>
                    <CopyButton text={link(g)} label="Salin tautan" className="min-h-11 px-2 text-sm underline" />
                    <button type="button" aria-expanded={qr === g.name} className="min-h-11 px-2 text-sm underline" onClick={() => setQr((n) => (n === g.name ? "" : g.name))}>QR</button>
                    <button type="button" aria-expanded={editing === g.name} className="min-h-11 px-2 text-sm underline" onClick={() => setEditing((n) => (n === g.name ? "" : g.name))}>VIP / VVIP / meja</button>
                    <button type="button" className="ml-auto min-h-11 px-2 text-sm text-red-700 underline" disabled={busy} onClick={() => confirm(`Hapus ${g.name} dari daftar?`) && save(list.filter((x) => x.name !== g.name))}>Hapus</button>
                  </div>
                  {editing === g.name && (
                    <form className="grid grid-cols-2 gap-2 rounded-xl bg-[#f7f1f9] p-3 text-sm" onSubmit={async (e) => {
                      e.preventDefault();
                      const form = new FormData(e.currentTarget);
                      if (await change(g.name, { vip: form.get("level") !== "", vvip: form.get("level") === "VVIP", table: String(form.get("table")).trim(), pax: Number(form.get("pax")) })) setEditing("");
                    }}>
                      <label>Batas orang
                        <select name="pax" defaultValue={g.pax} className={`${field} mt-1`}><option value={0}>Bebas</option>{Array.from({ length: 10 }, (_, i) => <option key={i + 1}>{i + 1}</option>)}</select>
                      </label>
                      <label>Nomor meja<input name="table" defaultValue={g.table} maxLength={10} className={`${field} mt-1`} /></label>
                      <label>Jenis tamu
                        <select name="level" defaultValue={vipLabel(g)} className={`${field} mt-1`}><option value="">Biasa</option><option>VIP</option><option>VVIP</option></select>
                      </label>
                      <button type="submit" className={primary} disabled={busy}>Simpan</button>
                    </form>
                  )}
                  {qr === g.name && <Qr value={checkInUrl(location.origin, slug, g.name)} label={`QR ${g.name}`} className="mx-auto w-48" />}
                </li>
              );
            })}
          </ul>
          {shown.length > limit && <button type="button" className={secondary} onClick={() => setLimit((n) => n + 100)}>Tampilkan lagi ({shown.length - limit})</button>}
        </>
      )}
      {sheet && <QrSheet slug={slug} names={list.map((g) => g.name)} onClose={() => setSheet(false)} />}
    </div>
  );
}
