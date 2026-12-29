"use client";

import { useState } from "react";
import { copy } from "./client";
import { field, primary, secondary } from "./scene/ui";

/** Ditempel pengantin ke Google Sheet miliknya (Ekstensi > Apps Script). */
const SCRIPT = `function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var rows = JSON.parse(e.postData.contents).rows;
    var book = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = book.getSheetByName("Undangan Digital") || book.insertSheet("Undangan Digital");
    sheet.clearContents();
    sheet.getRange(1, 1, rows.length, rows[0].length).setValues(rows);
    sheet.setFrozenRows(1);
    return ContentService.createTextOutput("ok");
  } finally {
    lock.releaseLock();
  }
}`;

const RESULT = { ok: "Tersambung. Google Sheet sudah diperbarui.", off: "Sambungan diputus.", failed: "Tersimpan, tetapi Google Sheet tidak menerima. Pastikan akses deployment diatur ke \"Siapa saja\"." } as const;

export default function SheetSync({ slug, ownerKey, initial }: { slug: string; ownerKey: string; initial: string }) {
  const [url, setUrl] = useState(initial);
  const [connected, setConnected] = useState(Boolean(initial));
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function save(next: string) {
    setBusy(true); setMessage("");
    try {
      const res = await fetch(`/api/undangan/${slug}/sheet`, { method: "PUT", headers: { "Content-Type": "application/json", "x-kunci": ownerKey }, body: JSON.stringify({ url: next }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message ?? "Gagal menyimpan.");
      setUrl(data.url); setConnected(Boolean(data.url)); setMessage(RESULT[data.status as keyof typeof RESULT]);
    } catch (e) { setMessage(e instanceof TypeError ? "Tidak ada koneksi. Coba lagi." : (e as Error).message); }
    finally { setBusy(false); }
  }

  return (
    <div className="grid gap-3 rounded-2xl bg-white p-4">
      <div>
        <h2 className="text-2xl">Google Sheet otomatis</h2>
        <p className="text-xs text-muted">{connected ? "Tersambung. Nama yang Anda impor, link undangannya, dan konfirmasi tamu masuk sendiri ke tab \"Undangan Digital\"." : "Sekali pasang: setiap nama yang diimpor langsung masuk ke spreadsheet Anda, lengkap dengan kolom link undangan."}</p>
      </div>
      <details>
        <summary className="min-h-11 cursor-pointer py-2 text-sm underline">Cara memasang (sekali saja, lebih mudah di komputer)</summary>
        <ol className="grid list-decimal gap-1 pl-5 text-sm">
          <li>Buka Google Sheet baru, lalu menu <b>Ekstensi → Apps Script</b>.</li>
          <li>Hapus isinya, tempel kode di bawah, lalu simpan.</li>
          <li>Tekan <b>Deploy → Deployment baru → Aplikasi web</b>. Jalankan sebagai <b>Saya</b>, akses <b>Siapa saja</b>.</li>
          <li>Izinkan akses, salin <b>URL aplikasi web</b>, tempel di kolom di bawah.</li>
        </ol>
        <button type="button" className={`${secondary} mt-2`} onClick={async () => (await copy(SCRIPT)) && setMessage("Kode disalin.")}>Salin kode</button>
      </details>
      <label className="text-sm font-medium">URL aplikasi web
        <input type="url" className={`${field} mt-1 font-normal`} placeholder="https://script.google.com/macros/s/…/exec" value={url} onChange={(e) => setUrl(e.target.value)} />
      </label>
      {message && <p role="status" className="rounded-xl bg-amber-100 px-3 py-2 text-sm">{message}</p>}
      <button type="button" className={primary} disabled={busy || !url.trim()} onClick={() => save(url)}>{busy ? "Mengirim…" : connected ? "Kirim ulang sekarang" : "Sambungkan"}</button>
      {connected && <button type="button" className="text-sm underline" disabled={busy} onClick={() => confirm("Putuskan sambungan Google Sheet?") && save("")}>Putuskan</button>}
      <p className="text-xs text-muted">Tab &quot;Undangan Digital&quot; ditulis ulang setiap ada perubahan, jadi buat catatan sendiri di tab lain. Jangan bagikan URL aplikasi web.</p>
    </div>
  );
}
