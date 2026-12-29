"use client";

import { shows, visible } from "@/lib/undangan/sections";
import type { SceneConfig } from "@/lib/scene/config";
import { SLOT, type Details } from "@/lib/undangan/details";
import { lookOf, lookVars } from "@/lib/undangan/looks";
import { lookFonts } from "./fonts";
import InvitationSheet from "./InvitationSheet";
import type { Photos } from "./photos";
import { PhotoCover } from "./PhotoTheme";

/** Pratinjau dalam bingkai seukuran HP; gulir untuk melihat semua bagian. */
export default function PhonePreview({ design, details, photos, onClose }: { design: SceneConfig; details: Details; photos: Photos; onClose: () => void }) {
  const look = lookOf(details.look);
  const note = (text: string) => <p className="rounded-2xl bg-white p-4 text-sm text-muted">{text}</p>;
  return (
    <div role="dialog" aria-label="Pratinjau tampilan HP" className="fixed inset-0 z-[80] flex flex-col items-center justify-center gap-3 bg-black/85 p-3">
      <button type="button" className="min-h-11 rounded-full bg-white px-6 text-sm font-semibold text-ink" onClick={onClose}>← Kembali</button>
      <div style={lookVars(look)} className={`${lookFonts} h-[min(700px,calc(100dvh-6rem))] w-full max-w-[360px] overflow-y-auto rounded-[2rem] border-4 border-[#2b1830] bg-[#170a1c]`}>
        <div className="h-full"><PhotoCover names={design} title={details.title} to="Nama Tamu" photo={photos[SLOT.cover]} look={look} stickers={visible(details).stickers} live /></div>
        <InvitationSheet preview design={design} details={details} photos={photos} rsvp={shows(details, "rsvp") && note("Formulir konfirmasi dan tiket QR tampil di sini.")} wishes={note("Ucapan dari tamu tampil di sini.")} />
      </div>
    </div>
  );
}
