"use client";

import type { SceneConfig } from "@/lib/scene/config";
import { formatDate } from "@/lib/scene/renderer";
import { SLOT } from "@/lib/undangan/details";
import type { Details } from "@/lib/undangan/details";
import type { Photos } from "./photos";
import { Couple, PhotoCover, PhotoGrid, PhotoSection } from "./PhotoTheme";

/** Pratinjau tema Foto dalam bingkai seukuran HP; gulir untuk melihat semua bagian. */
export default function PhonePreview({ design, details, photos, onClose }: { design: SceneConfig; details: Details; photos: Photos; onClose: () => void }) {
  return (
    <div role="dialog" aria-label="Pratinjau tampilan HP" className="fixed inset-0 z-[80] flex flex-col items-center justify-center gap-3 bg-black/85 p-3">
      <button type="button" className="min-h-11 rounded-full bg-white px-6 text-sm font-semibold text-ink" onClick={onClose}>← Kembali</button>
      <div className="h-[min(700px,calc(100dvh-6rem))] w-full max-w-[360px] overflow-y-auto rounded-[2rem] border-4 border-[#2b1830] bg-[#170a1c]">
        <div className="h-full"><PhotoCover names={design} subline={design.subline} to="Nama Tamu" photo={photos[SLOT.cover]} /></div>
        <PhotoSection title="Mempelai" photo={photos[SLOT.couple]}><Couple names={design} photos={photos} /></PhotoSection>
        <PhotoSection title="Acara" photo={photos[SLOT.event]}>
          <p className="font-semibold">{formatDate(design.date)}</p>
          <p className="text-sm">{[details.akad, details.venue, details.address].filter(Boolean).join(" · ") || "Jam dan tempat acara"}</p>
          <PhotoGrid photos={photos} names={design} />
        </PhotoSection>
        <PhotoSection title="Doa & Restu" photo={photos[SLOT.closing]}><p className="text-sm text-muted">Tiket, buku tamu, dan amplop digital tampil di sini.</p></PhotoSection>
      </div>
    </div>
  );
}
