"use client";

import { LOOKS, lookVars } from "@/lib/undangan/looks";
import { Corners, Scenery } from "./Decor";
import { lookFonts } from "./fonts";

/** Pilihan tema bergambar kecil; tiap kotak memakai warna, huruf, dan hiasan temanya. */
export default function LookPicker({ value, name, onPick }: { value: string; name: string; onPick: (id: string) => void }) {
  return (
    <div className={`grid grid-cols-2 gap-3 ${lookFonts}`} role="group" aria-label="Pilihan tema">
      {LOOKS.map((look) => (
        <button key={look.id} type="button" aria-pressed={value === look.id} style={lookVars(look)} onClick={() => onPick(look.id)}
          className={`overflow-hidden rounded-2xl border-2 bg-white text-left ${value === look.id ? "border-[#8a1fb5] ring-2 ring-[#8a1fb5]" : "border-[#e5d6ea]"}`}>
          <span className="relative grid h-36 place-items-center overflow-hidden px-2" style={{ backgroundImage: `linear-gradient(to bottom, ${look.sky[0]}, ${look.sky[1]})`, color: look.coverText }}>
            <Scenery decor={look.decor} />
            <Corners decor={look.decor} className="origin-top scale-[.55]" />
            <span className="relative max-w-full truncate px-1 pb-1 text-4xl leading-snug" style={{ fontFamily: "var(--look-script)" }}>{name}</span>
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
