"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import type { SceneConfig } from "@/lib/scene/config";
import { formatDate } from "@/lib/scene/renderer";
import { eventStart } from "@/lib/undangan/calendar";
import { MAX_PHOTOS, SLOT, type Details } from "@/lib/undangan/details";
import { lookOf } from "@/lib/undangan/looks";
import { shows, visible } from "@/lib/undangan/sections";
import { copy } from "./client";
import { CalendarButtons, Countdown, Gifts } from "./Extras";
import type { Photos } from "./photos";
import { PhotoGrid, Picture, PLUM, Section } from "./PhotoTheme";

const button = "inline-flex min-h-12 items-center justify-center rounded-full border border-current px-5 text-sm font-semibold";

/** Isi undangan setelah sampul. Dipakai halaman tamu dan pratinjau HP; bagian kosong tidak ditampilkan. */
export default function InvitationSheet({ design, details: saved, photos, rsvp, wishes, preview = false }: { design: SceneConfig; details: Details; photos: Photos; rsvp: ReactNode; wishes: ReactNode; preview?: boolean }) {
  const [shared, setShared] = useState("");
  const details = visible(saved);
  const names = `${design.bride} & ${design.groom}`;
  const gallery = shows(saved, "galeri") && Array.from({ length: MAX_PHOTOS }, (_, n) => photos[n]).some(Boolean);
  const stories = details.stories.filter((s) => s.title || s.text || photos[s.slot]);
  const agenda = details.agenda.filter((a) => a.name || a.time || a.place || a.address);
  const starts = (agenda.length ? agenda : [{ date: "", time: "" }]).map((a) => eventStart(a.date || design.date, a.time)).filter((d): d is Date => d !== null).sort((a, b) => a.getTime() - b.getTime());
  const gifts = details.gifts.filter((g) => g.bank.trim() && g.number.trim());
  // Peta hanya ditampilkan bila alamatnya diisi, supaya tidak menunjuk tempat yang salah.
  const places = [...new Set(agenda.filter((a) => shows(saved, "peta") && a.address).map((a) => `${a.place} ${a.address}`.trim()))];

  const { decor } = lookOf(details.look);

  async function share() {
    // Tanpa "?to=", agar nama tamu tidak ikut terkirim.
    const url = `${location.origin}${location.pathname}`;
    if (navigator.share) return navigator.share({ title: `Undangan ${names}`, url }).catch(() => {});
    if (await copy(url)) setShared("Tautan undangan disalin.");
  }

  const person = (slot: number, name: string, full: string, parents: string, ig: string) => (
    <figure className="grid justify-items-center gap-2">
      <div className="w-52 rounded-t-full border-2 border-gold p-1.5">
        {photos[slot]
          ? <Picture photo={photos[slot]} alt={`Foto ${name}`} className="aspect-[3/4] w-full rounded-t-full" />
          : <div className={`grid aspect-[3/4] w-full place-content-center rounded-t-full font-serif text-7xl text-gold ${PLUM}`}>{name.charAt(0)}</div>}
      </div>
      <figcaption className="grid gap-1">
        <p className="text-5xl leading-tight text-deep" style={{ fontFamily: "var(--look-script)" }}>{name}</p>
        {full && <p className="font-semibold">{full}</p>}
        {parents && <p className="whitespace-pre-line text-sm text-muted">{parents}</p>}
        {ig && <a className="mx-auto inline-flex min-h-11 items-center text-sm font-semibold text-violet underline" href={`https://www.instagram.com/${ig}/`} target="_blank" rel="noopener noreferrer">Instagram @{ig}</a>}
      </figcaption>
    </figure>
  );

  return (
    <>
      <Section dark>
        <p dir="rtl" lang="ar" className="font-serif text-3xl text-gold">بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ</p>
        {details.quote && <p className="whitespace-pre-line break-words font-serif text-xl italic leading-relaxed">{details.quote}</p>}
        <p className="text-sm text-white/80">Dengan memohon rahmat Allah, kami mengundang Anda ke pernikahan kami.</p>
      </Section>

      <Section title="Mempelai" decor={decor}>
        {person(SLOT.bride, design.bride, details.brideFull, details.brideParents, details.brideIg)}
        <p className="font-serif text-4xl text-gold">&amp;</p>
        {person(SLOT.groom, design.groom, details.groomFull, details.groomParents, details.groomIg)}
      </Section>

      {stories.length > 0 && (
        <Section title="Cerita Kami" decor={decor}>
          <ol className="ml-2 grid gap-8 border-l border-gold pl-6 text-left">
            {stories.map((s) => (
              <li key={s.slot} className="relative grid gap-2">
                <span className="absolute -left-[31px] top-1 size-3 rotate-45 bg-gold" aria-hidden="true" />
                {photos[s.slot] && <Picture photo={photos[s.slot]} alt={s.title || "Foto cerita"} className="aspect-[4/3] w-full rounded-xl" />}
                {s.title && <h3 className="text-2xl text-deep">{s.title}</h3>}
                {s.text && <p className="whitespace-pre-line break-words text-sm">{s.text}</p>}
              </li>
            ))}
          </ol>
        </Section>
      )}

      {gallery && <Section title="Galeri" dark><PhotoGrid photos={photos} names={design} /></Section>}

      <Section title="Agenda Acara" decor={decor}>
        {shows(saved, "hitung") && starts[0] && <Countdown start={starts[0]} />}
        {agenda.length === 0 && <p className="font-semibold">{formatDate(design.date)}</p>}
        {agenda.map((a, i) => {
          const start = eventStart(a.date || design.date, a.time);
          return (
            <div key={i} className="grid gap-2 rounded-b-2xl rounded-t-[5rem] border border-gold bg-white px-5 pb-5 pt-10">
              {a.name && <h3 className="text-3xl text-deep">{a.name}</h3>}
              <p className="font-semibold">{formatDate(a.date || design.date)}</p>
              {a.time && <p>{a.time}</p>}
              {a.place && <p className="font-serif text-2xl">{a.place}</p>}
              {a.address && <p className="text-sm text-muted">{a.address}</p>}
              {a.maps && <a className={`${button} text-deep`} href={a.maps} target="_blank" rel="noopener noreferrer">Buka peta</a>}
              {start && <CalendarButtons title={`${a.name || "Pernikahan"} ${names}`} start={start} place={[a.place, a.address].filter(Boolean).join(", ")} />}
            </div>
          );
        })}
        {places.map((q) => preview
          ? <p key={q} className="rounded-xl bg-lav p-4 text-sm">Peta: {q}</p>
          : <iframe key={q} title={`Peta ${q}`} loading="lazy" className="h-64 w-full rounded-xl border-0" referrerPolicy="no-referrer" src={`https://maps.google.com/maps?q=${encodeURIComponent(q)}&output=embed`} />)}
        {details.note && <p className="whitespace-pre-line break-words">{details.note}</p>}
      </Section>

      {(gifts.length > 0 || details.giftAddress) && (
        <Section title="Amplop Digital" dark>
          <p className="text-sm text-white/80">Doa restu Anda sudah sangat berarti. Bila ingin memberi hadiah:</p>
          <div className="grid gap-3 text-ink">
            {gifts.length > 0 && <Gifts gifts={gifts} />}
            {details.giftAddress && (
              <div className="grid gap-2 rounded-2xl bg-white p-5">
                <p className="text-xs uppercase tracking-widest text-muted">Kirim hadiah ke</p>
                <p className="whitespace-pre-line break-words">{details.giftAddress}</p>
                <button type="button" className={`${button} text-deep`} onClick={async () => (await copy(details.giftAddress)) && setShared("Alamat disalin.")}>Salin alamat</button>
              </div>
            )}
          </div>
        </Section>
      )}

      {rsvp && <Section title={shows(saved, "rsvp") ? "Konfirmasi Hadir" : "QR Tamu"} decor={decor}>{rsvp}</Section>}
      {shows(saved, "ucapan") && <Section title="Ucapan & Doa">{wishes}</Section>}

      <Section dark>
        {details.family && <div><p className="text-xs uppercase tracking-[.3em] text-gold">Kami yang mengundang</p><p className="mt-2 whitespace-pre-line font-serif text-2xl">{details.family}</p></div>}
        <p className="text-5xl leading-tight text-gold" style={{ fontFamily: "var(--look-script)" }}>{names}</p>
        <button type="button" className={button} onClick={share}>Bagikan undangan</button>
        {shared && <p role="status" className="text-sm">{shared}</p>}
        <p className="text-xs text-white/60">Undangan digital oleh <Link className="underline" href="/">Alifatimah</Link></p>
      </Section>
    </>
  );
}
