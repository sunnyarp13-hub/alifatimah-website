"use client";

import { useRef, useState, type PointerEvent } from "react";
import { MAX_PHOTOS, SLOT, STORY_SLOTS } from "@/lib/undangan/details";
import { compress, type Photo, type PhotoSource, type Photos } from "./photos";
import { secondary } from "./scene/ui";

type Props = { source: PhotoSource; photos: Photos; onChange: (p: Photos) => void };

// Bentuk bingkai pratinjau mengikuti tampilannya di HP.
export const SHAPE = { cover: "aspect-[9/16]", person: "aspect-[3/4] rounded-t-full", story: "aspect-[4/3]", square: "aspect-square" };

function useWork() {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function work(task: () => Promise<void>) {
    setBusy(true); setMessage("");
    try { await task(); }
    catch (e) { setMessage(e instanceof TypeError ? "Tidak ada koneksi. Coba lagi." : (e as Error).message); }
    finally { setBusy(false); }
  }
  const status = (
    <>
      {message && <p role="status" className="rounded-xl bg-amber-100 px-3 py-2 text-sm">{message}</p>}
      {busy && <p role="status" className="text-sm text-muted">Menyimpan…</p>}
    </>
  );
  return { busy, work, status, setMessage };
}

async function shrink(file: File, n: number) {
  try { return await compress(file, n); }
  catch { throw new Error(`${file.name} tidak bisa dibaca. Gunakan foto JPG atau PNG.`); }
}

function Picker({ label, busy, multiple = false, onPick }: { label: string; busy: boolean; multiple?: boolean; onPick: (files: File[]) => void }) {
  return (
    <label className={`${secondary} cursor-pointer text-center ${busy ? "opacity-50" : ""}`}>
      {label}
      <input type="file" accept="image/*" multiple={multiple} aria-label={label} className="sr-only" disabled={busy} onChange={(e) => { const files = [...(e.target.files ?? [])]; e.target.value = ""; if (files.length) onPick(files); }} />
    </label>
  );
}

/** Satu tempat foto: unggah, geser, ganti, hapus. */
export function PhotoSlot({ source, photos, onChange, n, label, shape }: Props & { n: number; label: string; shape: string }) {
  const { busy, work, status } = useWork();
  const photo = photos[n];
  const set = (next: Photo) => onChange({ ...photos, [n]: next });
  const commit = (p: Photo) => work(() => source.move(n, p.x, p.y));
  const upload = ([file]: File[]) => work(async () => {
    const portrait = n === SLOT.groom || n === SLOT.bride;
    onChange(await source.put(n, await shrink(file, n), 50, portrait ? 30 : 50));
  });
  return (
    <div className="grid content-start gap-2">
      <p className="text-sm font-semibold">{label}</p>
      {status}
      {photo ? (
        <>
          <Frame photo={photo} shape={shape} label={label} onMove={set} onEnd={commit} />
          {(["x", "y"] as const).map((axis) => (
            <label key={axis} className="grid text-xs text-muted">{axis === "x" ? "Geser kiri ↔ kanan" : "Geser atas ↕ bawah"}
              <input type="range" min={0} max={100} value={photo[axis]} className="min-h-8 w-full accent-violet" aria-label={`${label}: ${axis === "x" ? "kiri kanan" : "atas bawah"}`}
                onChange={(e) => set({ ...photo, [axis]: Number(e.target.value) })} onPointerUp={(e) => commit({ ...photo, [axis]: Number(e.currentTarget.value) })} onKeyUp={(e) => commit({ ...photo, [axis]: Number(e.currentTarget.value) })} />
            </label>
          ))}
          <Picker label={`Ganti ${label.toLowerCase()}`} busy={busy} onPick={upload} />
          <button type="button" className="min-h-11 text-sm text-red-700 underline" disabled={busy} onClick={() => confirm(`Hapus ${label.toLowerCase()}?`) && work(async () => onChange(await source.remove(n)))}>Hapus foto</button>
        </>
      ) : <Picker label={`Unggah ${label.toLowerCase()}`} busy={busy} onPick={upload} />}
    </div>
  );
}

export function Gallery(props: Props) {
  const { source, photos, onChange } = props;
  const { busy, work, status, setMessage } = useWork();
  const all = Array.from({ length: MAX_PHOTOS }, (_, n) => n);
  const free = all.filter((n) => !photos[n]);
  const add = (files: File[]) => work(async () => {
    for (const [i, file] of files.slice(0, free.length).entries()) onChange(await source.put(free[i], await shrink(file, free[i]), 50, 50));
    if (files.length > free.length) setMessage(`Maksimal ${MAX_PHOTOS} foto galeri.`);
  });
  return (
    <div className="grid gap-3">
      <p className="text-xs text-muted">{MAX_PHOTOS - free.length} dari {MAX_PHOTOS} foto. Dikecilkan otomatis.</p>
      {status}
      <div className="grid grid-cols-2 items-start gap-3">{all.filter((n) => photos[n]).map((n) => <PhotoSlot key={n} {...props} n={n} label={`Galeri ${n + 1}`} shape={SHAPE.square} />)}</div>
      {free.length > 0 && <Picker label="Tambah foto galeri" busy={busy} multiple onPick={add} />}
    </div>
  );
}

export const Card = ({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) => (
  <section className="grid gap-3 rounded-2xl border border-[#d9c7e0] bg-white p-4">
    <div><h2 className="text-xl">{title}</h2>{hint && <p className="text-xs text-muted">{hint}</p>}</div>
    {children}
  </section>
);

/** Semua foto sekaligus, untuk halaman kelola dan admin. */
export default function PhotoEditor(props: Props) {
  const slot = (n: number, label: string, shape: string) => <PhotoSlot key={n} {...props} n={n} label={label} shape={shape} />;
  return (
    <div className="grid gap-4">
      <Card title="Foto sampul" hint="Layar pertama, dan gambar pratinjau di WhatsApp."><div className="grid grid-cols-2 items-start gap-3">{slot(SLOT.cover, "Sampul", SHAPE.cover)}</div></Card>
      <Card title="Foto mempelai" hint="Geser sampai wajah berada di tengah."><div className="grid grid-cols-2 items-start gap-3">{slot(SLOT.bride, "Mempelai wanita", SHAPE.person)}{slot(SLOT.groom, "Mempelai pria", SHAPE.person)}</div></Card>
      <Card title="Foto love story" hint="Urutannya mengikuti cerita di langkah Cerita & foto."><div className="grid grid-cols-2 items-start gap-3">{STORY_SLOTS.map((n, i) => slot(n, `Cerita ${i + 1}`, SHAPE.story))}</div></Card>
      <Card title="Galeri foto"><Gallery {...props} /></Card>
    </div>
  );
}

/** Pratinjau yang bisa diseret untuk menggeser posisi foto. */
function Frame({ photo, shape, label, onMove, onEnd }: { photo: Photo; shape: string; label: string; onMove: (p: Photo) => void; onEnd: (p: Photo) => void }) {
  const drag = useRef<{ px: number; py: number; from: Photo; last: Photo } | null>(null);
  const clamp = (v: number) => Math.min(100, Math.max(0, Math.round(v)));
  function move(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d) return;
    const box = e.currentTarget.getBoundingClientRect();
    d.last = { ...d.from, x: clamp(d.from.x - ((e.clientX - d.px) / box.width) * 100), y: clamp(d.from.y - ((e.clientY - d.py) / box.height) * 100) };
    onMove(d.last);
  }
  function stop() {
    const d = drag.current;
    drag.current = null;
    if (d && d.last !== d.from) onEnd(d.last);
  }
  return (
    <div className={`w-full cursor-move touch-none select-none overflow-hidden rounded-xl bg-lav ${shape}`}
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); drag.current = { px: e.clientX, py: e.clientY, from: photo, last: photo }; }}
      onPointerMove={move} onPointerUp={stop} onPointerCancel={stop}>
      {/* eslint-disable-next-line @next/next/no-img-element -- pratinjau foto pengguna */}
      <img src={photo.url} alt={`Pratinjau ${label.toLowerCase()}`} draggable={false} className="h-full w-full object-cover" style={{ objectPosition: `${photo.x}% ${photo.y}%` }} />
    </div>
  );
}
