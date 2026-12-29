"use client";

import { useState, type FormEvent } from "react";
import { ATTENDANCE, REASONS, type Attendance } from "@/lib/undangan/details";
import { chip, field, primary } from "./scene/ui";

export type Wish = { name: string; message: string };

/** Buku tamu: konfirmasi kehadiran sekaligus ucapan. */
/** `mode`: "rsvp" hanya kehadiran, "ucapan" hanya ucapan dan doa. */
export default function GuestForm({ slug, to = "", pax = 0, initial, onReply, mode = "semua" }: { mode?: "semua" | "rsvp" | "ucapan"; slug: string; to?: string; pax?: number; initial: Wish[]; onReply?: (name: string, attendance: Attendance, count: number) => void }) {
  const [name, setName] = useState(to);
  const [attendance, setAttendance] = useState<Attendance>("hadir");
  const [count, setCount] = useState(pax || 1);
  const [text, setText] = useState("");
  const [why, setWhy] = useState("");
  const [note, setNote] = useState("");
  const [wishes, setWishes] = useState(initial);
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    setState("busy"); setError("");
    try {
      const res = await fetch(`/api/undangan/${slug}/tamu`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(mode === "ucapan" ? { name, message: text, wish: true } : { name, attendance, count, message: text, reason: [why, note.trim()].filter(Boolean).join(" — ") }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message ?? "Gagal mengirim.");
      if (data.guest.message) setWishes((w) => [{ name: data.guest.name, message: data.guest.message }, ...w]);
      onReply?.(data.guest.name, data.guest.attendance, data.guest.count);
      setText(""); setWhy(""); setNote("");
      setState("done");
    } catch (err) { setState("idle"); setError(err instanceof TypeError ? "Tidak ada koneksi. Coba lagi." : (err as Error).message); }
  }

  return (
    <div className="grid gap-5 text-left text-ink">
      {state === "done" ? (
        <div role="status" className="rounded-2xl bg-white p-5 text-center">
          <p className="font-serif text-2xl">Jazakumullahu khairan</p>
          <p className="mt-1 text-sm text-muted">{mode === "ucapan" ? "Ucapan Anda sudah terkirim." : "Konfirmasi Anda sudah tercatat di buku tamu."}</p>
          <button type="button" className="mt-3 text-sm underline" onClick={() => { setName(""); setText(""); setCount(1); setState("idle"); }}>Isi untuk tamu lain</button>
        </div>
      ) : (
        <form onSubmit={submit} className="grid gap-3 rounded-2xl bg-white p-5">
          <label className="text-sm font-medium">Nama
            <input required maxLength={60} autoComplete="name" className={`${field} mt-1`} value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          {mode !== "ucapan" && (<>
          {pax > 0 && <p className="text-sm text-muted">Undangan ini untuk {pax} orang.</p>}
          <div className="flex flex-wrap gap-2" role="group" aria-label="Kehadiran">
            {(Object.entries(ATTENDANCE) as [Attendance, string][]).map(([k, label]) => <button key={k} type="button" aria-pressed={attendance === k} className={chip(attendance === k)} onClick={() => setAttendance(k)}>{label}</button>)}
          </div>
          {attendance !== "tidak" && (
            <label className="text-sm font-medium">Jumlah orang
              <select className={`${field} mt-1`} value={count} onChange={(e) => setCount(Number(e.target.value))}>{Array.from({ length: pax || 5 }, (_, i) => i + 1).map((n) => <option key={n}>{n}</option>)}</select>
            </label>
          )}
          {attendance === "tidak" && (
            <fieldset className="grid gap-2 text-sm">
              <legend className="mb-2 font-medium">Alasan (boleh dikosongkan, hanya dibaca pengantin)</legend>
              <div className="flex flex-wrap gap-2">
                {REASONS.map((r) => <button key={r} type="button" aria-pressed={why === r} className={chip(why === r)} onClick={() => setWhy((v) => (v === r ? "" : r))}>{r}</button>)}
              </div>
              <input aria-label="Keterangan alasan" maxLength={150} placeholder="Keterangan singkat (opsional)" className={field} value={note} onChange={(e) => setNote(e.target.value)} />
            </fieldset>
          )}
          </>)}
          {mode !== "rsvp" && (
          <label className="text-sm font-medium">Ucapan &amp; doa
            <textarea rows={3} required={mode === "ucapan"} maxLength={300} className={`${field} mt-1 py-2`} value={text} onChange={(e) => setText(e.target.value)} />
          </label>
          )}
          {error && <p role="alert" className="rounded-xl bg-amber-100 px-3 py-2 text-sm">{error}</p>}
          <button type="submit" className={primary} disabled={state === "busy"}>{state === "busy" ? "Mengirim…" : mode === "rsvp" ? "Kirim konfirmasi" : mode === "ucapan" ? "Kirim ucapan" : "Kirim"}</button>
        </form>
      )}
      {wishes.length > 0 && (
        <ul className="grid max-h-96 gap-2 overflow-y-auto">
          {wishes.map((w, i) => <li key={i} className="rounded-2xl bg-white/80 p-4"><p className="font-semibold">{w.name}</p><p className="whitespace-pre-line break-words text-sm">{w.message}</p></li>)}
        </ul>
      )}
    </div>
  );
}
