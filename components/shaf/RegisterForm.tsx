"use client";

import { useState, type FormEvent } from "react";
import { SECTIONS, type Answers, type Field } from "@/lib/shaf/fields";
import { button, ghost } from "./Brand";

const input = "mt-1 w-full rounded-lg border border-gold/30 bg-white/5 px-3 py-2.5 text-white outline-none focus:border-gold";

function Control({ field, value, set }: { field: Field; value: string; set: (v: string) => void }) {
  const common = { id: field.name, value, required: !field.optional, className: input };
  return (
    <label className="block text-sm">
      {field.label}{field.optional && " (boleh kosong)"}
      {field.options ? (
        <select {...common} onChange={(e) => set(e.target.value)}>
          <option value="" className="text-black">Pilih…</option>
          {field.options.map((o) => <option key={o} className="text-black">{o}</option>)}
        </select>
      ) : field.type === "long" ? (
        <textarea {...common} rows={3} maxLength={600} onChange={(e) => set(e.target.value)} />
      ) : (
        <input {...common} type={field.type ?? "text"} maxLength={80} min={field.type === "number" ? 0 : undefined} onChange={(e) => set(e.target.value)} />
      )}
    </label>
  );
}

/** Formulir bertahap; isian hanya ada di halaman ini sampai dikirim. */
export default function RegisterForm() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<Answers>({});
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [link, setLink] = useState("");
  const section = SECTIONS[step];
  const last = step === SECTIONS.length - 1;
  const go = (to: number) => { setStep(to); setError(""); window.scrollTo({ top: 0 }); };

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!last) return go(step + 1);
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/shaf", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ data, setuju: agree }) });
      const out = await res.json();
      if (!res.ok) throw new Error(out.message);
      setLink(`${location.origin}/shaf/cv#${out.code}.${out.key}`);
      window.scrollTo({ top: 0 });
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : "Gagal mengirim. Coba lagi.");
    }
    setBusy(false);
  }

  if (link) return (
    <div className="space-y-5 text-center">
      <h1 className="text-3xl">Alhamdulillah, pendaftaran terkirim</h1>
      <p>Simpan tautan pribadi ini. Hanya dengan tautan ini CV ta&apos;arufmu bisa dibuka, dan tautan ini tidak bisa dikirim ulang. Jangan dibagikan.</p>
      <p className="break-all rounded-lg border border-gold/30 bg-white/5 p-3 text-sm">{link}</p>
      <div className="flex flex-wrap justify-center gap-3">
        <button type="button" className={ghost} onClick={() => navigator.clipboard.writeText(link)}>Salin tautan</button>
        <a href={link} className={button}>Lihat CV Ta&apos;aruf</a>
      </div>
    </div>
  );

  return (
    <form onSubmit={submit} className="space-y-4">
      <p className="text-center text-sm text-gold">Langkah {step + 1} dari {SECTIONS.length}</p>
      <h1 className="text-center text-3xl">{section.title}</h1>
      {section.fields.map((f) => <Control key={`${step}-${f.name}`} field={f} value={data[f.name] ?? ""} set={(v) => setData((d) => ({ ...d, [f.name]: v }))} />)}
      {last && (
        <label className="flex gap-3 text-sm">
          <input type="checkbox" required checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-1 accent-[#d6a84f]" />
          <span>Data saya benar dan saya berniat serius menikah. Saya bersedia menjaga adab ta&apos;aruf, dan setuju data ini disimpan serta dibaca pengelola 1 SHAF untuk proses ta&apos;aruf. Data bisa saya hapus kapan saja dari halaman CV.</span>
        </label>
      )}
      {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
      <div className="flex justify-between gap-3 pt-2">
        {step > 0 ? <button type="button" className={ghost} onClick={() => go(step - 1)}>Kembali</button> : <span />}
        <button type="submit" className={button} disabled={busy}>{last ? (busy ? "Mengirim…" : "Kirim pendaftaran") : "Lanjut"}</button>
      </div>
    </form>
  );
}
