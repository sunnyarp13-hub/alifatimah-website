"use client";

import { useRef, useState, type PointerEvent, type ReactNode } from "react";
import { MAX_STICKERS, STICKER_GROUPS, STICKERS, stickerUrl, type Sticker } from "@/lib/undangan/stickers";
import { StickerImage } from "./PhotoTheme";

const clamp = (n: number) => Math.min(100, Math.max(0, Math.round(n)));

/** Menghias sampul: ketuk barang untuk menambah, lalu geser sesuka hati. */
export default function StickerStudio({ stickers, cover, onChange, onClose }: { stickers: Sticker[]; cover: ReactNode; onChange: (s: Sticker[]) => void; onClose: () => void }) {
  const [picked, setPicked] = useState(-1);
  const [group, setGroup] = useState<keyof typeof STICKER_GROUPS>("Bunga & daun");
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef<{ i: number; dx: number; dy: number } | null>(null);
  const current = stickers[picked];
  const patch = (p: Partial<Sticker>) => onChange(stickers.map((s, i) => (i === picked ? { ...s, ...p } : s)));
  const at = (e: PointerEvent) => {
    const box = stage.current!.getBoundingClientRect();
    return { x: ((e.clientX - box.left) / box.width) * 100, y: ((e.clientY - box.top) / box.height) * 100 };
  };

  function add(id: string) {
    if (stickers.length >= MAX_STICKERS) return;
    // Bergiliran kiri-kanan di bagian atas supaya tidak saling menumpuk.
    const n = stickers.length;
    onChange([...stickers, { id, x: n % 2 ? 80 : 20, y: 12 + (Math.floor(n / 2) % 6) * 13, size: 22, turn: 0, flip: false }]);
    setPicked(n);
  }

  const small = "min-h-11 rounded-full border border-white/30 px-3 text-sm";

  return (
    <div role="dialog" aria-label="Hias undangan" className="fixed inset-0 z-[80] flex flex-col bg-[#170a1c] text-white">
      <div className="flex items-center gap-3 px-4 py-2">
        <p className="text-sm"><b>Hias undangan</b> · {stickers.length}/{MAX_STICKERS}</p>
        <button type="button" className="ml-auto min-h-11 rounded-full bg-white px-6 text-sm font-semibold text-[#170a1c]" onClick={onClose}>Selesai</button>
      </div>

      <div className="grid min-h-0 flex-1 place-items-center p-2 [container-type:size]" onPointerDown={() => setPicked(-1)}>
        <div ref={stage} className="relative h-[min(100cqh,177.8cqw)] w-[min(100cqw,56.25cqh)] select-none overflow-hidden rounded-2xl">
          <div className="pointer-events-none h-full" inert>{cover}</div>
          {stickers.map((s, i) => (
            <button key={i} type="button" aria-label={`Geser ${STICKERS[s.id]}`} aria-pressed={i === picked}
              className={`absolute z-20 aspect-square touch-none cursor-grab rounded-xl ${i === picked ? "outline-dashed outline-2 outline-white" : ""}`}
              style={{ left: `${s.x}%`, top: `${s.y}%`, width: `${s.size}%`, transform: "translate(-50%, -50%)" }}
              onPointerDown={(e) => {
                e.stopPropagation();
                e.currentTarget.setPointerCapture(e.pointerId);
                const p = at(e);
                drag.current = { i, dx: s.x - p.x, dy: s.y - p.y };
                setPicked(i);
              }}
              onPointerMove={(e) => {
                const d = drag.current;
                if (d?.i !== i) return;
                const p = at(e);
                onChange(stickers.map((v, n) => (n === i ? { ...v, x: clamp(p.x + d.dx), y: clamp(p.y + d.dy) } : v)));
              }}
              onPointerUp={() => (drag.current = null)}
              onPointerCancel={() => (drag.current = null)}>
              <StickerImage sticker={s} />
            </button>
          ))}
        </div>
      </div>

      {current ? (
        <div className="grid gap-2 border-t border-white/15 p-3">
          <label className="flex items-center gap-3 text-sm">Ukuran<input type="range" min={8} max={60} value={current.size} onChange={(e) => patch({ size: Number(e.target.value) })} className="min-h-11 flex-1" /></label>
          <label className="flex items-center gap-3 text-sm">Putar<input type="range" min={-180} max={180} value={current.turn} onChange={(e) => patch({ turn: Number(e.target.value) })} className="min-h-11 flex-1" /></label>
          <div className="grid grid-cols-3 gap-2">
            <button type="button" className={small} onClick={() => patch({ flip: !current.flip })}>Balik arah</button>
            <button type="button" className={small} onClick={() => { onChange(stickers.filter((_, i) => i !== picked)); setPicked(-1); }}>Hapus</button>
            <button type="button" className={small} onClick={() => setPicked(-1)}>+ Tambah lagi</button>
          </div>
        </div>
      ) : (
        <div className="grid gap-2 border-t border-white/15 p-3">
          <div className="flex gap-2 overflow-x-auto" role="group" aria-label="Kelompok barang">
            {(Object.keys(STICKER_GROUPS) as (keyof typeof STICKER_GROUPS)[]).map((g) => <button key={g} type="button" aria-pressed={g === group} className={`${small} shrink-0 ${g === group ? "bg-white font-semibold text-[#170a1c]" : ""}`} onClick={() => setGroup(g)}>{g}</button>)}
          </div>
          <div className="flex gap-2 overflow-x-auto">
            {Object.entries(STICKER_GROUPS[group]).map(([id, name]) => (
              <button key={id} type="button" disabled={stickers.length >= MAX_STICKERS} onClick={() => add(id)} className="grid w-20 shrink-0 justify-items-center gap-1 rounded-xl bg-white/10 p-2 text-[11px] leading-tight disabled:opacity-40">
                {/* eslint-disable-next-line @next/next/no-img-element -- gambar kecil */}
                <img src={stickerUrl(id)} alt="" width={56} height={56} loading="lazy" />
                {name}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
