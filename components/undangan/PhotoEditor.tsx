"use client";

import { useRef, useState, type PointerEvent } from "react";
import { MAX_PHOTOS, SLOT } from "@/lib/undangan/details";
import { compress, type Photo, type PhotoSource, type Photos } from "./photos";
import { secondary } from "./scene/ui";

// Bentuk bingkai pratinjau mengikuti tampilannya di HP.
const SECTIONS = [
  { title: "Foto sampul", hint: "Layar pertama yang dilihat tamu.", slots: [[SLOT.cover, "Sampul", "aspect-[9/16]"]] },
  { title: "Foto bulat mempelai", hint: "Geser sampai wajah berada di tengah.", slots: [[SLOT.bride, "Mempelai wanita", "aspect-square rounded-full"], [SLOT.groom, "Mempelai pria", "aspect-square rounded-full"]] },
  { title: "Foto latar tiap bagian", hint: "Foto pengantin atau dekorasi. Bagian tanpa foto memakai warna Alifatimah.", slots: [[SLOT.couple, "Bagian mempelai", "aspect-[9/14]"], [SLOT.event, "Bagian acara", "aspect-[9/14]"], [SLOT.closing, "Bagian doa & buku tamu", "aspect-[9/14]"]] },
] as const;

type Props = { source: PhotoSource; photos: Photos; onChange: (p: Photos) => void };

export default function PhotoEditor({ source, photos, onChange }: Props) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function work(task: () => Promise<void>) {
    setBusy(true); setMessage("");
    try { await task(); }
    catch (e) { setMessage(e instanceof TypeError ? "Tidak ada koneksi. Coba lagi." : (e as Error).message); }
    finally { setBusy(false); }
  }
  async function upload(n: number, file: File) {
    let small: Blob;
    try { small = await compress(file, n); }
    catch { throw new Error(`${file.name} tidak bisa dibaca. Gunakan foto JPG atau PNG.`); }
    onChange(await source.put(n, small, 50, n === SLOT.groom || n === SLOT.bride ? 30 : 50));
  }
  const free = Array.from({ length: MAX_PHOTOS }, (_, n) => n).filter((n) => !photos[n]);

  function picker(label: string, onPick: (files: File[]) => void, multiple = false) {
    return (
      <label className={`${secondary} cursor-pointer text-center ${busy ? "opacity-50" : ""}`}>
        {label}
        <input type="file" accept="image/*" multiple={multiple} aria-label={label} className="sr-only" disabled={busy} onChange={(e) => { const files = [...(e.target.files ?? [])]; e.target.value = ""; if (files.length) onPick(files); }} />
      </label>
    );
  }

  function slot(n: number, label: string, shape: string) {
    const photo = photos[n];
    const set = (next: Photo) => onChange({ ...photos, [n]: next });
    const commit = (p: Photo) => work(() => source.move(n, p.x, p.y));
    return (
      <div key={n} className="grid content-start gap-2">
        <p className="text-sm font-semibold">{label}</p>
        {photo ? (
          <>
            <Frame photo={photo} shape={shape} label={label} onMove={set} onEnd={commit} />
            {(["x", "y"] as const).map((axis) => (
              <label key={axis} className="grid text-xs text-muted">{axis === "x" ? "Geser kiri ↔ kanan" : "Geser atas ↕ bawah"}
                <input type="range" min={0} max={100} value={photo[axis]} className="min-h-8 w-full accent-violet" aria-label={`${label}: ${axis === "x" ? "kiri kanan" : "atas bawah"}`}
                  onChange={(e) => set({ ...photo, [axis]: Number(e.target.value) })} onPointerUp={(e) => commit({ ...photo, [axis]: Number(e.currentTarget.value) })} onKeyUp={(e) => commit({ ...photo, [axis]: Number(e.currentTarget.value) })} />
              </label>
            ))}
            {picker(`Ganti ${label.toLowerCase()}`, ([file]) => work(() => upload(n, file)))}
            <button type="button" className="min-h-11 text-sm text-red-700 underline" disabled={busy} onClick={() => confirm(`Hapus ${label.toLowerCase()}?`) && work(async () => onChange(await source.remove(n)))}>Hapus</button>
          </>
        ) : picker(`Unggah ${label.toLowerCase()}`, ([file]) => work(() => upload(n, file)))}
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      {message && <p role="status" className="rounded-xl bg-amber-100 px-3 py-2 text-sm">{message}</p>}
      {busy && <p role="status" className="text-sm text-muted">Menyimpan…</p>}
      {SECTIONS.map((s) => (
        <section key={s.title} className="grid gap-3 rounded-2xl border border-[#d9c7e0] bg-white p-4">
          <div><h2 className="text-xl">{s.title}</h2><p className="text-xs text-muted">{s.hint}</p></div>
          <div className="grid grid-cols-2 items-start gap-3">{s.slots.map(([n, label, shape]) => slot(n, label, shape))}</div>
        </section>
      ))}
      <section className="grid gap-3 rounded-2xl border border-[#d9c7e0] bg-white p-4">
        <div><h2 className="text-xl">Galeri foto</h2><p className="text-xs text-muted">{MAX_PHOTOS - free.length} dari {MAX_PHOTOS} foto. Dikecilkan otomatis.</p></div>
        <div className="grid grid-cols-2 items-start gap-3">{Array.from({ length: MAX_PHOTOS }, (_, n) => n).filter((n) => photos[n]).map((n) => slot(n, `Galeri ${n + 1}`, "aspect-square"))}</div>
        {free.length > 0 && picker("Tambah foto galeri", (files) => work(async () => {
          let latest = photos;
          for (const [i, file] of files.slice(0, free.length).entries()) {
            let small: Blob;
            try { small = await compress(file, free[i]); }
            catch { throw new Error(`${file.name} tidak bisa dibaca. Gunakan foto JPG atau PNG.`); }
            latest = await source.put(free[i], small, 50, 50);
            onChange(latest);
          }
          if (files.length > free.length) setMessage(`Maksimal ${MAX_PHOTOS} foto galeri.`);
        }), true)}
      </section>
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
