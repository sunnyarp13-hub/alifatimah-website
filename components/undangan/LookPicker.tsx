"use client";

import { backdrop, LOOKS, lookVars } from "@/lib/undangan/looks";
import { lookFonts } from "./fonts";

/** Pilihan tema bergambar kecil; tiap kotak memakai foto dan huruf temanya. */
export default function LookPicker({ value, name, onPick }: { value: string; name: string; onPick: (id: string) => void }) {
  return (
    <div className={`grid grid-cols-2 gap-3 ${lookFonts}`} role="group" aria-label="Pilihan tema">
      {LOOKS.map((look) => (
        <button key={look.id} type="button" aria-pressed={value === look.id} style={lookVars(look)} onClick={() => onPick(look.id)}
          className={`overflow-hidden rounded-2xl border-2 bg-white text-left ${value === look.id ? "border-[#8a1fb5] ring-2 ring-[#8a1fb5]" : "border-[#e5d6ea]"}`}>
          <span className="relative grid h-44 place-items-end justify-items-center overflow-hidden bg-cover bg-center px-2 pb-3 text-[#fff1c8] [text-shadow:0_2px_8px_rgb(0_0_0/.9)]" style={{ backgroundImage: `linear-gradient(to bottom, transparent 40%, rgb(0 0 0 / .75)), url(${backdrop(look)})` }}>
            <span className="pointer-events-none absolute inset-2 rounded-b-lg rounded-t-[999px] border border-[#e2c275]/80" />
            <span className="relative max-w-full truncate px-1 text-4xl leading-snug" style={{ fontFamily: "var(--look-script)" }}>{name}</span>
          </span>
          <span className="block px-3 py-2 text-[#0d0610]">
            <span className="block text-sm font-semibold">{value === look.id && "✓ "}{look.name}</span>
            <span className="block text-xs text-[#6c5873]">{look.note}</span>
          </span>
        </button>
      ))}
    </div>
  );
}
