"use client";

import { useRef, useState } from "react";
import type { SceneConfig } from "@/lib/scene/config";
import { SLOT, type Details, vipLabel } from "@/lib/undangan/details";
import { lookOf, lookVars } from "@/lib/undangan/looks";
import { lookFonts } from "./fonts";
import GuestForm, { type Wish } from "./GuestForm";
import InvitationSheet from "./InvitationSheet";
import { shows } from "@/lib/undangan/sections";
import { useQuiet } from "./quiet";
import { toPhotos, type ServerPhoto } from "./photos";
import { PhotoCover } from "./PhotoTheme";
import Qr, { checkInUrl } from "./Qr";

export type Ticket = { name: string; vip: boolean; vvip?: boolean; table: string; count: number; declined: boolean };

/** Halaman tamu: sampul, lalu isi undangan yang digulir. */
export default function Invitation({ slug, to, pax, ticket, photos, design, details, wishes }: { slug: string; to: string; pax: number; ticket: Ticket | null; photos: ServerPhoto[]; design: SceneConfig; details: Details; wishes: Wish[] }) {
  const [coming, setComing] = useState(ticket?.count ?? 0);
  const [declined, setDeclined] = useState(ticket?.declined ?? false);
  const [opened, setOpened] = useState(false);
  const pictures = toPhotos(slug, photos);
  const look = lookOf(details.look);
  const audio = useRef<HTMLAudioElement>(null);
  const [sound, setSound] = useState(false);
  const uploaded = details.music === "upload";
  useQuiet(audio);

  // Dipanggil dari ketukan tamu: browser hanya mengizinkan suara setelah ada interaksi.
  function toggle(on: boolean) {
    if (on) audio.current?.play().catch(() => setSound(false));
    else audio.current?.pause();
  }

  // Dibuat setelah dibuka saja: alamat QR butuh browser.
  // Bila konfirmasi dimatikan, tamu di daftar tetap mendapat QR-nya.
  const confirm = shows(details, "rsvp");
  const rsvp = opened && (confirm || (ticket && !declined)) && (
    <>
      {ticket && !declined && (
        <div className="grid gap-2 rounded-2xl border-2 border-gold bg-white p-5">
          <h3 className="text-2xl">QR tamu Anda</h3>
          {vipLabel(ticket) && <p className="justify-self-center rounded-full bg-gold px-4 py-1 text-sm font-bold">{vipLabel(ticket)}</p>}
          <Qr value={checkInUrl(location.origin, slug, ticket.name)} label={`QR kehadiran ${ticket.name}`} className="mx-auto w-56" />
          <p className="font-semibold">{ticket.name}</p>
          <p className="text-sm">{[coming > 0 ? `${coming} orang` : pax > 0 && `Undangan untuk ${pax} orang`, ticket.table && `Meja ${ticket.table}`].filter(Boolean).join(" · ")}</p>
          <p className="text-sm text-muted">Tunjukkan di meja penerima tamu. Simpan tangkapan layarnya.</p>
        </div>
      )}
      {confirm && <GuestForm mode="rsvp" slug={slug} to={to} pax={pax} initial={[]} onReply={(name, attendance, count) => {
        if (!ticket || name.toLowerCase() !== ticket.name.toLowerCase()) return;
        setComing(attendance === "hadir" ? count : 0);
        setDeclined(attendance === "tidak");
      }} />}
    </>
  );

  return (
    <div className={lookFonts} style={lookVars(look)}>
      {uploaded && <audio ref={audio} src={`/api/undangan/${slug}/lagu`} loop preload="none" onPlay={() => setSound(true)} onPause={() => setSound(false)} />}
      {!opened ? (
        <div className="fixed inset-0 z-[60] bg-ink">
          <div className="mx-auto h-full max-w-md"><PhotoCover names={design} title={details.title} to={to} photo={pictures[SLOT.cover]} look={look} stickers={details.stickers} live onOpen={() => { setOpened(true); toggle(true); scrollTo(0, 0); }} /></div>
        </div>
      ) : (
        <div className="min-h-screen bg-ink">
          {uploaded && <button type="button" aria-pressed={sound} className="fixed right-3 top-3 z-[70] min-h-11 rounded-full bg-black/60 px-4 text-sm font-semibold text-white" onClick={() => toggle(!sound)}>{sound ? "♪ Matikan lagu" : "♪ Putar lagu"}</button>}
          <div className="mx-auto max-w-md overflow-hidden">
            <InvitationSheet design={design} details={details} photos={pictures} rsvp={rsvp} wishes={<GuestForm mode="ucapan" slug={slug} to={to} initial={wishes} />} />
          </div>
        </div>
      )}
    </div>
  );
}
