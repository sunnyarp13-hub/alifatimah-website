"use client";

import { useState, type FormEvent } from "react";
import { age, STATUSES, type Participant } from "@/lib/shaf/fields";
import { button, ghost } from "./Brand";
import Cv from "./Cv";

export default function ShafAdmin() {
  const [password, setPassword] = useState("");
  const [people, setPeople] = useState<Participant[] | null>(null);
  const [openCode, setOpen] = useState("");
  const [hidden, setHidden] = useState(true);
  const [error, setError] = useState("");

  async function call(method = "GET", body?: object) {
    setError("");
    const res = await fetch("/api/shaf/admin", { method, cache: "no-store", headers: { "x-admin": encodeURIComponent(password), "Content-Type": "application/json" }, body: body && JSON.stringify(body) }).catch(() => null);
    const out = await res?.json().catch(() => null);
    if (!res?.ok) setError(out?.message ?? "Gagal terhubung. Coba lagi.");
    return res?.ok ? out : null;
  }
  async function refresh() {
    const out = await call();
    if (out) setPeople(out.participants);
  }
  const change = async (method: string, body: object) => { if (await call(method, body)) await refresh(); };
  const login = (e: FormEvent) => { e.preventDefault(); refresh(); };

  if (!people) return (
    <form onSubmit={login} className="mx-auto max-w-xs space-y-4 text-center">
      <h1 className="text-3xl">Pengelola 1 SHAF</h1>
      <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Kata sandi admin" className="w-full rounded-lg border border-gold/30 bg-white/5 px-3 py-2.5 text-white" />
      <button type="submit" className={button}>Masuk</button>
      {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
    </form>
  );

  const count = (prefix: string) => people.filter((p) => p.data.gender.startsWith(prefix)).length;
  return (
    <div className="space-y-4">
      <h1 className="text-center text-3xl print:hidden">Peserta ({people.length})</h1>
      <p className="text-center text-sm print:hidden">Ikhwan {count("Ikhwan")} · Akhwat {count("Akhwat")}</p>
      {error && <p role="alert" className="text-center text-sm text-red-300">{error}</p>}
      {people.map((p) => (
        <div key={p.code} className={openCode && openCode !== p.code ? "print:hidden" : ""}>
          <div className="flex flex-wrap items-center gap-3 rounded-lg border border-gold/30 p-3 print:hidden">
            <div className="min-w-40 flex-1">
              <p className="font-semibold">{p.data.nama}</p>
              <p className="text-sm opacity-70">{p.data.gender.split(" ")[0]} · {age(p.data.lahir)} th · {p.data.domisili} · {p.data.whatsapp}</p>
            </div>
            <select aria-label={`Status ${p.data.nama}`} value={p.status} onChange={(e) => change("PATCH", { code: p.code, status: e.target.value })} className="rounded-lg border border-gold/30 bg-[#0b0a09] px-2 py-1.5 text-sm">
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
            <button type="button" className="text-sm text-gold underline" onClick={() => setOpen(openCode === p.code ? "" : p.code)}>{openCode === p.code ? "Tutup" : "Lihat CV"}</button>
            <button type="button" className="text-sm text-red-300 underline" onClick={() => { if (confirm(`Hapus data ${p.data.nama}?`)) change("DELETE", { code: p.code }); }}>Hapus</button>
          </div>
          {openCode === p.code && (
            <div className="mt-3 space-y-3">
              <div className="flex justify-center gap-3 print:hidden">
                <button type="button" className={ghost} onClick={() => setHidden(!hidden)}>{hidden ? "Versi lengkap" : "Versi tukar"}</button>
                <button type="button" className={ghost} onClick={() => print()}>Cetak / PDF</button>
              </div>
              <Cv person={p} hidden={hidden} />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
