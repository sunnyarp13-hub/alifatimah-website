"use client";

import { useEffect, useState } from "react";
import { googleCalendar, ics } from "@/lib/undangan/calendar";
import type { Gift } from "@/lib/undangan/details";
import { copy } from "./client";
import { secondary } from "./scene/ui";

export function Countdown({ start }: { start: Date }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const left = Math.floor((start.getTime() - now) / 1000);
  if (left <= 0) return null;
  const parts = [["Hari", Math.floor(left / 86400)], ["Jam", Math.floor(left / 3600) % 24], ["Menit", Math.floor(left / 60) % 60], ["Detik", left % 60]];
  return (
    <div className="grid grid-cols-4 gap-2" role="timer" aria-label="Hitung mundur acara">
      {parts.map(([label, n]) => <div key={label} className="rounded-2xl bg-white p-3"><p className="font-serif text-3xl tabular-nums">{n}</p><p className="text-xs text-muted">{label}</p></div>)}
    </div>
  );
}

export function CalendarButtons({ title, start, place }: { title: string; start: Date; place: string }) {
  const event = { title, start, place, url: location.href };
  function download() {
    const url = URL.createObjectURL(new Blob([ics(event)], { type: "text/calendar" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "undangan.ics";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  }
  return (
    <div className="grid grid-cols-2 gap-2">
      <button type="button" className={secondary} onClick={download}>Simpan ke kalender</button>
      <a className={secondary} href={googleCalendar(event)} target="_blank" rel="noopener noreferrer">Google Calendar</a>
    </div>
  );
}

export function Gifts({ gifts }: { gifts: Gift[] }) {
  const [copied, setCopied] = useState("");
  return (
    <div className="grid gap-3 rounded-2xl bg-white p-5">
      <h2 className="text-2xl">Amplop Digital</h2>
      <p className="text-sm text-muted">Doa restu Anda sudah sangat berarti. Bila ingin memberi hadiah:</p>
      {gifts.map((g) => (
        <div key={g.number} className="grid gap-1 border-t border-[#eee2f1] pt-3">
          <p className="text-xs uppercase tracking-widest text-muted">{g.bank}</p>
          <p className="break-all font-mono text-xl">{g.number}</p>
          {g.holder && <p className="text-sm">a.n. {g.holder}</p>}
          <button type="button" className={secondary} onClick={async () => (await copy(g.number)) && setCopied(g.number)}>{copied === g.number ? "✓ Nomor disalin" : "Salin nomor"}</button>
        </div>
      ))}
    </div>
  );
}
