"use client";

import { useEffect, useState } from "react";
import { copy } from "./client";
import { field, primary, secondary } from "./scene/ui";

/** Ditempel admin ke spreadsheet CRM Alifatimah. Tiap kiriman hanya mengganti baris undangan itu. */
const SCRIPT = `function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var data = JSON.parse(e.postData.contents);
    var book = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = book.getSheetByName("CRM Tamu") || book.insertSheet("CRM Tamu");
    var width = data.header.length;
    var old = sheet.getLastRow() > 1 ? sheet.getRange(2, 1, sheet.getLastRow() - 1, width).getValues() : [];
    var rows = old.filter(function (r) { return r[0] !== "" && String(r[0]) !== data.id; }).concat(data.rows);
    // Nomor WA tetap teks, dan isian tamu tidak dibaca sebagai rumus.
    var safe = function (v) { return typeof v === "string" && /^[=+\\-@0]/.test(v) ? "'" + v : v; };
    var all = [data.header].concat(rows).map(function (r) { return r.map(safe); });
    sheet.clearContents();
    sheet.getRange(1, 1, all.length, width).setValues(all);
    sheet.setFrozenRows(1);
    return ContentService.createTextOutput("ok");
  } finally {
    lock.releaseLock();
  }
}`;

type Call = (method: "GET" | "PUT" | "PATCH", body?: object, query?: string) => Promise<{ url: string; slugs: string[]; status: string }>;

export default function CrmSheet({ call }: { call: Call }) {
  const [url, setUrl] = useState("");
  const [connected, setConnected] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    call("GET", undefined, "?crm=1").then((d) => { if (alive) { setUrl(d.url); setConnected(Boolean(d.url)); } }).catch(() => {});
    return () => { alive = false; };
    // Cukup sekali saat dibuka.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function run(work: () => Promise<void>) {
    setBusy(true); setMessage("");
    try { await work(); }
    catch (e) { setMessage(e instanceof TypeError ? "Tidak ada koneksi. Coba lagi." : (e as Error).message); }
    finally { setBusy(false); }
  }
  /** Satu per satu, agar tiap permintaan ke server tetap singkat. */
  async function sendAll() {
    const { slugs } = await call("GET", undefined, "?crm=1");
    let failed = 0;
    for (const [i, slug] of slugs.entries()) {
      setMessage(`Mengirim ${i + 1} dari ${slugs.length} undangan…`);
      if ((await call("PATCH", { slug })).status !== "ok") failed++;
    }
    setMessage(failed ? `${failed} dari ${slugs.length} undangan gagal terkirim. Pastikan akses deployment "Siapa saja", lalu kirim ulang.` : `Selesai: tamu dari ${slugs.length} undangan sudah ada di tab "CRM Tamu".`);
  }

  return (
    <div className="grid gap-3 rounded-2xl border-2 border-gold bg-white p-4">
      <div>
        <h2 className="text-2xl">CRM Alifatimah</h2>
        <p className="text-xs text-muted">{connected ? "Tersambung. Tamu dari semua klien masuk sendiri ke tab \"CRM Tamu\"." : "Belum tersambung. Tempel alamat Apps Script spreadsheet CRM Anda."}</p>
      </div>
      <details>
        <summary className="min-h-11 cursor-pointer py-2 text-sm underline">Cara memasang (sekali saja, di komputer)</summary>
        <ol className="grid list-decimal gap-1 pl-5 text-sm">
          <li>Buka spreadsheet CRM Anda, lalu menu <b>Ekstensi → Apps Script</b>.</li>
          <li>Tempel kode di bawah, lalu simpan.</li>
          <li>Tekan <b>Deploy → Deployment baru → Aplikasi web</b>. Jalankan sebagai <b>Saya</b>, akses <b>Siapa saja</b>.</li>
          <li>Salin <b>URL aplikasi web</b>, tempel di kolom di bawah.</li>
        </ol>
        <button type="button" className={`${secondary} mt-2`} onClick={async () => (await copy(SCRIPT)) && setMessage("Kode disalin.")}>Salin kode</button>
      </details>
      <label className="text-sm font-medium">URL aplikasi web
        <input type="url" className={`${field} mt-1 font-normal`} placeholder="https://script.google.com/macros/s/…/exec" value={url} onChange={(e) => setUrl(e.target.value)} />
      </label>
      {message && <p role="status" className="rounded-xl bg-amber-100 px-3 py-2 text-sm">{message}</p>}
      <button type="button" className={primary} disabled={busy || !url.trim()} onClick={() => run(async () => { await call("PUT", { url: url.trim() }); setConnected(true); await sendAll(); })}>{busy ? "Mengirim…" : connected ? "Kirim ulang semua data" : "Sambungkan dan kirim semua"}</button>
      {connected && <button type="button" className="text-sm underline" disabled={busy} onClick={() => confirm("Putuskan spreadsheet CRM?") && run(async () => { await call("PUT", { url: "" }); setUrl(""); setConnected(false); })}>Putuskan</button>}
      <p className="text-xs text-muted">Tab &quot;CRM Tamu&quot; ditulis ulang setiap ada perubahan, jadi catatan follow-up ditaruh di tab lain. Jangan bagikan URL aplikasi web.</p>
    </div>
  );
}
