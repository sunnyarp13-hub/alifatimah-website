"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { BookOpen, Check, Lock, Plus, Trash2, MessageCircle } from "lucide-react";
import { BUDGET_POSTS, isUnlocked, lessonHref, LESSONS, SECTIONS, WEDDING_KIT } from "@/lib/wedding-kit";

/* ---------- Simpanan di HP pengunjung (tanpa akun, tidak dikirim ke server) ---------- */

type State = {
  done: string[];
  custom: { id: string; section: string; text: string }[];
  date: string;
  budget: number;
  plan: Record<string, number>; // rencana per pos yang diubah sendiri
  spent: Record<string, number>;
  guest: { invites: number; each: number; attend: number; crew: number; spare: number };
};

const EMPTY: State = {
  done: [], custom: [], date: "", budget: 0, plan: {}, spent: {},
  guest: { invites: 100, each: 2, attend: 90, crew: 20, spare: 10 },
};
const KEY = "wedding-kit:v1";
const listeners = new Set<() => void>();
let cache: State | null = null;

function read(): State {
  if (cache) return cache;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    cache = { ...EMPTY, ...saved, guest: { ...EMPTY.guest, ...saved?.guest } };
  } catch {
    cache = EMPTY;
  }
  return cache!;
}

export function write(next: (s: State) => State) {
  cache = next(read());
  try {
    localStorage.setItem(KEY, JSON.stringify(cache));
  } catch {
    // Mode privat atau memori penuh: centang tetap jalan selama halaman terbuka.
  }
  listeners.forEach((f) => f());
}

function subscribe(f: () => void) {
  listeners.add(f);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) { cache = null; f(); }
  };
  window.addEventListener("storage", onStorage);
  return () => { listeners.delete(f); window.removeEventListener("storage", onStorage); };
}

export const useKit = () => useSyncExternalStore(subscribe, read, () => EMPTY);

const rupiah = (n: number) => `Rp${Math.round(n).toLocaleString("id-ID")}`;
const digits = (v: string) => Number(v.replace(/\D/g, "").slice(0, 12)) || 0;

const field = "w-full rounded-xl border border-deep/20 bg-white px-3 py-2.5 text-deep outline-none focus:border-violet";

/* ---------- Checklist ---------- */

function daysLeft(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  const now = new Date();
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 86_400_000);
}

export function Checklist() {
  const s = useKit();
  const [tab, setTab] = useState(SECTIONS[0].id);
  const [onlyTodo, setOnlyTodo] = useState(false);
  const [draft, setDraft] = useState("");

  const done = new Set(s.done);
  const section = SECTIONS.find((x) => x.id === tab)!;
  const itemsOf = (id: string) => [
    ...SECTIONS.find((x) => x.id === id)!.groups.flatMap((g) => g.items),
    ...s.custom.filter((c) => c.section === id),
  ];
  const all = SECTIONS.flatMap((x) => itemsOf(x.id));
  const total = all.filter((i) => done.has(i.id)).length;
  const percent = Math.round((total / all.length) * 100);
  const left = s.date ? daysLeft(s.date) : null;

  const toggle = (id: string) =>
    write((p) => ({ ...p, done: p.done.includes(id) ? p.done.filter((x) => x !== id) : [...p.done, id] }));

  const add = () => {
    const text = draft.trim();
    if (!text) return;
    write((p) => ({ ...p, custom: [...p.custom, { id: `c-${Date.now()}`, section: tab, text }] }));
    setDraft("");
  };

  const share = () => {
    const todo = itemsOf(tab).filter((i) => !done.has(i.id));
    const body = todo.length ? todo.map((i) => `☐ ${i.text}`).join("\n") : "Alhamdulillah, sudah beres semua.";
    const text = `${WEDDING_KIT.name} — ${section.title} (sisa ${todo.length})\n\n${body}\n\n${window.location.origin}${WEDDING_KIT.href}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  };

  const custom = s.custom.filter((c) => c.section === tab);
  const groups = [...section.groups, ...(custom.length ? [{ title: "Tambahanku", items: custom }] : [])];

  return (
    <div>
      <div className="rounded-3xl bg-deep p-6 text-white shadow-lg">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[.2em] text-gold">Progres persiapanmu</p>
            <p className="mt-1 font-serif text-5xl font-semibold">{percent}%</p>
            <p className="text-sm text-lav/80">{total} dari {all.length} sudah siap</p>
          </div>
          <label className="text-sm text-lav/80">
            Tanggal akad (opsional)
            <input type="date" value={s.date} onChange={(e) => write((p) => ({ ...p, date: e.target.value }))}
              className="mt-1 block rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-white [color-scheme:dark]" />
            {left !== null && (
              <span className="mt-1 block font-semibold text-gold">
                {left > 0 ? `${left} hari lagi, bismillah` : left === 0 ? "Hari ini! Barakallahu lakuma" : "Barakallahu lakuma"}
              </span>
            )}
          </label>
        </div>
        <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-white/15" role="progressbar" aria-label="Progres checklist" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full rounded-full bg-gradient-to-r from-[#f0cd82] to-gold transition-all" style={{ width: `${percent}%` }} />
        </div>
      </div>

      <div className="mt-6 flex gap-2 overflow-x-auto pb-2" role="group" aria-label="Kategori checklist">
        {SECTIONS.map((x) => {
          const items = itemsOf(x.id);
          return (
            <button key={x.id} type="button" aria-pressed={tab === x.id} onClick={() => setTab(x.id)}
              className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition ${tab === x.id ? "border-deep bg-deep text-white" : "border-deep/20 bg-white text-deep hover:border-violet"}`}>
              {x.label} <span className="opacity-60">{items.filter((i) => done.has(i.id)).length}/{items.length}</span>
            </button>
          );
        })}
      </div>

      <h3 className="mt-6 text-3xl text-deep">{section.title}</h3>
      <p className="mt-1 text-muted">{section.intro}</p>

      <label className="mt-4 flex w-fit items-center gap-2 text-sm text-deep">
        <input type="checkbox" checked={onlyTodo} onChange={(e) => setOnlyTodo(e.target.checked)} className="h-4 w-4 accent-violet" />
        Tampilkan yang belum saja
      </label>

      {groups.map((g) => {
        const items = onlyTodo ? g.items.filter((i) => !done.has(i.id)) : g.items;
        if (!items.length) return null;
        return (
          <div key={g.title} className="mt-6">
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-[.2em] text-violet">{g.title}</h4>
            <ul className="overflow-hidden rounded-2xl border border-deep/10 bg-white">
              {items.map((i) => {
                const checked = done.has(i.id);
                if (LESSONS.some((l) => l.id === i.id)) {
                  return <LessonRow key={i.id} id={i.id} text={i.text} done={done} />;
                }
                return (
                  <li key={i.id} className="flex items-start border-b border-deep/10 last:border-0">
                    <label className="flex flex-1 cursor-pointer items-start gap-3 px-4 py-3">
                      <input type="checkbox" checked={checked} onChange={() => toggle(i.id)} className="peer sr-only" />
                      <span aria-hidden="true" className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-lg border-2 peer-focus-visible:outline-2 peer-focus-visible:outline-gold ${checked ? "border-violet bg-violet text-white" : "border-deep/25"}`}>
                        {checked && <Check className="h-4 w-4" />}
                      </span>
                      <span className="min-w-0">
                        <span className={checked ? "text-muted line-through" : "text-deep"}>{i.text}</span>
                        {"hint" in i && i.hint && <small className="mt-0.5 block text-muted">{i.hint}</small>}
                      </span>
                    </label>
                    {i.id.startsWith("c-") && (
                      <button type="button" aria-label={`Hapus ${i.text}`} className="p-3 text-muted hover:text-violet"
                        onClick={() => write((p) => ({ ...p, custom: p.custom.filter((c) => c.id !== i.id), done: p.done.filter((x) => x !== i.id) }))}>
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}

      {onlyTodo && itemsOf(tab).every((i) => done.has(i.id)) && (
        <p className="mt-6 rounded-2xl bg-white p-6 text-center text-deep">Alhamdulillah, bagian ini sudah beres semua.</p>
      )}

      <form className="mt-6 flex gap-2" onSubmit={(e) => { e.preventDefault(); add(); }}>
        <input value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={120} className={field}
          placeholder="Tambah persiapanmu sendiri" aria-label="Tambah persiapan sendiri" />
        <button type="submit" className="flex shrink-0 items-center gap-1 rounded-xl bg-deep px-4 text-sm font-semibold text-white">
          <Plus className="h-4 w-4" /> Tambah
        </button>
      </form>

      <button type="button" onClick={share} className="mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-deep/30 py-3 text-sm font-semibold text-deep hover:bg-deep/5">
        <MessageCircle className="h-4 w-4" /> Kirim yang belum siap ke WhatsApp
      </button>
    </div>
  );
}

/** Baris checklist yang punya materi: centangnya hanya bisa dari halaman materi. */
function LessonRow({ id, text, done }: { id: string; text: string; done: Set<string> }) {
  const checked = done.has(id);
  const open = isUnlocked(id, done);
  const body = (
    <>
      <span aria-hidden="true" className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-lg border-2 ${checked ? "border-violet bg-violet text-white" : open ? "border-violet text-violet" : "border-deep/15 text-deep/30"}`}>
        {checked ? <Check className="h-4 w-4" /> : open ? <BookOpen className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
      </span>
      <span className="min-w-0">
        <span className={checked ? "text-muted line-through" : open ? "text-deep" : "text-deep/40"}>{text}</span>
        <small className="mt-0.5 block text-muted">
          {checked ? "Selesai · baca lagi" : open ? "Baca materinya →" : "Terkunci, selesaikan materi sebelumnya"}
        </small>
      </span>
    </>
  );
  return (
    <li className="border-b border-deep/10 last:border-0">
      {open ? (
        <Link href={lessonHref(id)} className="flex items-start gap-3 px-4 py-3 hover:bg-[#faf6fc]">{body}</Link>
      ) : (
        <div className="flex items-start gap-3 px-4 py-3">{body}</div>
      )}
    </li>
  );
}

/* ---------- Hitung tamu ---------- */

const GUEST_FIELDS = [
  { key: "invites", label: "Jumlah undangan", max: 100000 },
  { key: "each", label: "Orang per undangan", max: 10 },
  { key: "attend", label: "Perkiraan hadir (%)", max: 100 },
  { key: "crew", label: "Keluarga inti & panitia", max: 10000 },
  { key: "spare", label: "Cadangan porsi (%)", max: 100 },
] as const;

export function GuestCalc() {
  const { guest: g } = useKit();
  const people = Math.ceil((g.invites * g.each * g.attend) / 100) + g.crew;
  const portions = Math.ceil((people * (100 + g.spare)) / 100);

  return (
    <div className="rounded-3xl border border-deep/10 bg-white p-6 shadow-sm">
      <h3 className="text-3xl text-deep">Hitung tamu & porsi</h3>
      <div className="mt-5 grid grid-cols-2 gap-4">
        {GUEST_FIELDS.map((f) => (
          <label key={f.key} className="text-sm text-muted">
            {f.label}
            <input inputMode="numeric" value={g[f.key] || ""} placeholder="0" className={`mt-1 ${field}`}
              onChange={(e) => write((p) => ({ ...p, guest: { ...p.guest, [f.key]: Math.min(digits(e.target.value), f.max) } }))} />
          </label>
        ))}
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3 text-center" aria-live="polite">
        <div className="rounded-2xl bg-[#faf6fc] p-4">
          <p className="font-serif text-4xl font-semibold text-deep">{people.toLocaleString("id-ID")}</p>
          <p className="text-xs text-muted">perkiraan orang hadir</p>
        </div>
        <div className="rounded-2xl bg-deep p-4 text-white">
          <p className="font-serif text-4xl font-semibold text-gold">{portions.toLocaleString("id-ID")}</p>
          <p className="text-xs text-lav/80">porsi yang disiapkan</p>
        </div>
      </div>
      <p className="mt-4 text-xs leading-relaxed text-muted">
        Rumus: (undangan × orang × % hadir) + panitia, lalu ditambah cadangan. Ini perkiraan; cocokkan lagi dengan katering dan kapasitas venue.
      </p>
    </div>
  );
}

/* ---------- Budget ---------- */

export function BudgetPlanner() {
  const s = useKit();
  const rows = BUDGET_POSTS.map((p) => ({
    ...p,
    plan: s.plan[p.id] ?? Math.round((s.budget * p.pct) / 100),
    spent: s.spent[p.id] ?? 0,
  }));
  const planned = rows.reduce((a, r) => a + r.plan, 0);
  const spent = rows.reduce((a, r) => a + r.spent, 0);
  const money = (n: number) => (n ? n.toLocaleString("id-ID") : "");

  return (
    <div className="rounded-3xl border border-deep/10 bg-white p-6 shadow-sm">
      <h3 className="text-3xl text-deep">Atur budget</h3>
      <label className="mt-5 block text-sm text-muted">
        Total dana nikah (Rp), di luar mahar
        <input inputMode="numeric" value={money(s.budget)} placeholder="Contoh: 30.000.000" className={`mt-1 ${field} text-lg font-semibold`}
          onChange={(e) => write((p) => ({ ...p, budget: digits(e.target.value) }))} />
      </label>

      <div className="mt-5 grid grid-cols-[1fr_1fr] gap-x-3 gap-y-1 text-sm">
        <span className="text-xs text-muted">Rencana</span>
        <span className="text-xs text-muted">Sudah dibayar</span>
        {rows.map((r) => (
          <div key={r.id} className="col-span-2 grid grid-cols-subgrid pt-2">
            <span className="col-span-2 mb-1 font-semibold text-deep">{r.label} <small className="font-normal text-muted">saran {r.pct}%</small></span>
            <input inputMode="numeric" aria-label={`Rencana ${r.label}`} value={money(r.plan)} placeholder="0" className={field}
              onChange={(e) => write((p) => ({ ...p, plan: { ...p.plan, [r.id]: digits(e.target.value) } }))} />
            <input inputMode="numeric" aria-label={`Sudah dibayar ${r.label}`} value={money(r.spent)} placeholder="0" className={field}
              onChange={(e) => write((p) => ({ ...p, spent: { ...p.spent, [r.id]: digits(e.target.value) } }))} />
          </div>
        ))}
      </div>

      <dl className="mt-5 grid gap-1 rounded-2xl bg-deep p-4 text-sm text-white" aria-live="polite">
        <div className="flex justify-between gap-3"><dt>Total rencana</dt><dd>{rupiah(planned)}</dd></div>
        <div className="flex justify-between gap-3"><dt>Sudah dibayar</dt><dd>{rupiah(spent)}</dd></div>
        <div className="flex justify-between gap-3 font-semibold text-gold">
          <dt>{s.budget - spent < 0 ? "Lebih dari budget" : "Sisa dana"}</dt><dd>{rupiah(Math.abs(s.budget - spent))}</dd>
        </div>
      </dl>
      {s.budget > 0 && planned > s.budget && (
        <p className="mt-3 text-sm font-semibold text-violet">Rencana melebihi budget {rupiah(planned - s.budget)}.</p>
      )}
      {Object.keys(s.plan).length > 0 && (
        <button type="button" onClick={() => write((p) => ({ ...p, plan: {} }))} className="mt-3 text-sm font-semibold text-violet">
          Kembalikan ke saran pembagian
        </button>
      )}
    </div>
  );
}
