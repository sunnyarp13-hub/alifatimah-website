"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { loadOwned, MANAGED, read, type Owned } from "./client";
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
import Qr, { checkInUrl, downloadQr } from "./Qr";

const noWatch = () => () => {};
/** Kunci kelola hanya ada di HP pemilik; tamu tidak punya, jadi tidak melihat apa pun. */
function ownerKey(slug: string) {
  return [read(MANAGED) as Owned | null, loadOwned()].find((o) => o?.slug === slug && typeof o.key === "string")?.key ?? "";
}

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
  const mine = useSyncExternalStore(noWatch, () => ownerKey(slug), () => "");

  const ticketNote = ticket ? [coming > 0 ? `${coming} orang` : pax > 0 && `Undangan untuk ${pax} orang`, ticket.table && `Meja ${ticket.table}`].filter(Boolean).join(" · ") : "";
  function saveQr() {
    if (ticket) downloadQr({ value: checkInUrl(location.origin, slug, ticket.name), name: ticket.name, title: details.title || `${design.bride} & ${design.groom}`, lines: [vipLabel(ticket), ticketNote].filter(Boolean) });
  }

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
          <button type="button" onClick={saveQr} aria-label="Unduh QR" className="mx-auto">
            <Qr value={checkInUrl(location.origin, slug, ticket.name)} label={`QR kehadiran ${ticket.name}`} className="w-56" />
          </button>
          <p className="font-semibold">{ticket.name}</p>
          <p className="text-sm">{ticketNote}</p>
          <button type="button" onClick={saveQr} className="min-h-12 rounded-full bg-gold px-6 font-semibold text-ink">⬇ Unduh QR</button>
          <p className="text-sm text-muted">Simpan gambarnya di HP, lalu tunjukkan di meja penerima tamu. Tidak perlu membuka undangan lagi.</p>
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
      {mine && <a href={`/undangan/kelola/${slug}#k=${mine}`} className="fixed left-3 top-3 z-[70] inline-flex min-h-11 items-center rounded-full bg-gold px-4 text-sm font-semibold text-ink shadow-lg">✏️ Edit undangan</a>}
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
