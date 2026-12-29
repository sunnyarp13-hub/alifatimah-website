"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRef, useState } from "react";
import type { SceneConfig } from "@/lib/scene/config";
import { formatDate } from "@/lib/scene/renderer";
import type { Details } from "@/lib/undangan/details";
import { youtubeId } from "@/lib/undangan/music";
import GuestForm, { type Wish } from "./GuestForm";
import Qr, { checkInUrl } from "./Qr";
import { primary, secondary } from "./scene/ui";

const Player = dynamic(() => import("./scene/ScenePlayer"), { ssr: false });

/** Halaman tamu: sampul, animasi, lalu detail acara dan buku tamu. */
export default function Invitation({ slug, to, pax, qrName, design, details, wishes }: { slug: string; to: string; pax: number; qrName: string; design: SceneConfig; details: Details; wishes: Wish[] }) {
  const [view, setView] = useState<"cover" | "play" | "detail">("cover");
  const names = `${design.bride} & ${design.groom}`;
  const audio = useRef<HTMLAudioElement>(null);
  const [sound, setSound] = useState(false);
  const video = youtubeId(details.music);
  const uploaded = details.music === "upload";
  // Pemutar resmi YouTube harus tetap terlihat (minimal 200px), jadi diberi tempat di bawah.
  const space = video && sound ? 232 : 0;

  // Dipanggil dari ketukan tamu: browser hanya mengizinkan suara setelah ada interaksi.
  function toggle(on: boolean) {
    setSound(on);
    if (on) audio.current?.play().catch(() => setSound(false));
    else audio.current?.pause();
  }
  const music = (
    <>
      {uploaded && <audio ref={audio} src={`/api/undangan/${slug}/lagu`} loop preload="auto" />}
      {view !== "cover" && (uploaded || video) && (
        <button type="button" aria-pressed={sound} className="fixed right-3 top-3 z-[70] min-h-11 rounded-full bg-black/60 px-4 text-sm font-semibold text-white" onClick={() => toggle(!sound)}>{sound ? "♪ Matikan lagu" : "♪ Putar lagu"}</button>
      )}
      {view !== "cover" && video && sound && (<>
        <p className="fixed bottom-[208px] left-1/2 z-[70] -translate-x-1/2 whitespace-nowrap rounded-full bg-black/70 px-3 text-xs leading-5 text-white">Belum terdengar? Ketuk ▶ di pemutar</p>
        <iframe title="Lagu latar dari YouTube" className="fixed bottom-1 left-1/2 z-[70] h-[200px] w-[min(356px,100vw)] -translate-x-1/2 rounded-xl border-0 bg-black"
          src={`https://www.youtube.com/embed/${video}?autoplay=1&loop=1&playlist=${video}&playsinline=1`} allow="autoplay; encrypted-media" referrerPolicy="strict-origin-when-cross-origin" />
      </>)}
    </>
  );

  let screen;
  if (view === "cover") {
    screen = (
      <div className="fixed inset-0 z-[60] grid place-content-center justify-items-center gap-4 overflow-y-auto bg-[radial-gradient(circle_at_50%_30%,#4a1f5c,#14101a_70%)] px-8 py-10 text-center text-white">
        <p className="text-xs uppercase tracking-[.3em] text-gold">{design.subline}</p>
        <h1 className="text-5xl leading-tight">{names}</h1>
        <p className="text-white/70">{formatDate(design.date)}</p>
        <div className="mt-4">
          <p className="text-sm text-white/60">Kepada Yth.</p>
          <p className="font-serif text-2xl">{to || "Bapak/Ibu/Saudara/i"}</p>
        </div>
        <button type="button" className="mt-4 min-h-12 rounded-full bg-gold px-8 font-semibold text-ink" onClick={() => { setView("play"); toggle(true); }}>Buka Undangan</button>
      </div>
    );
  } else if (view === "play") screen = <Player config={design} onClose={() => setView("detail")} closeLabel="Acara & buku tamu →" guest bottomSpace={space} />;
  else screen = detail();
  return <>{screen}{music}</>;

  function detail() {

  const schedule = [["Akad", details.akad], ["Resepsi", details.resepsi]].filter(([, time]) => time);
  return (
    <div className="min-h-screen bg-[#f7f1f9] px-5 pt-16 text-center text-ink" style={{ paddingBottom: space + 64 }}>
      <div className="mx-auto grid max-w-md gap-6">
        <p dir="rtl" lang="ar" className="font-serif text-2xl">بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ</p>
        <div>
          <h1 className="text-4xl">{names}</h1>
          <p className="mt-2 font-semibold">{formatDate(design.date)}</p>
        </div>
        {(schedule.length > 0 || details.venue || details.address) && (
          <div className="grid gap-3 rounded-2xl bg-white p-5">
            {schedule.map(([label, time]) => <p key={label}><span className="block text-xs uppercase tracking-widest text-muted">{label}</span>{time}</p>)}
            {details.venue && <p className="font-serif text-2xl">{details.venue}</p>}
            {details.address && <p className="text-sm">{details.address}</p>}
            {details.maps && <a className={secondary} href={details.maps} target="_blank" rel="noopener noreferrer">Buka peta</a>}
          </div>
        )}
        {details.note && <p className="whitespace-pre-line">{details.note}</p>}
        <button type="button" className={primary} onClick={() => setView("play")}>▶ Putar undangan lagi</button>
        {qrName && (
          <div className="grid gap-2 rounded-2xl bg-white p-5">
            <h2 className="text-2xl">QR kehadiran Anda</h2>
            <Qr value={checkInUrl(location.origin, slug, qrName)} label={`QR kehadiran ${qrName}`} className="mx-auto w-56" />
            <p className="font-semibold">{qrName}</p>
            <p className="text-sm text-muted">Tunjukkan di meja penerima tamu. Simpan tangkapan layarnya.</p>
          </div>
        )}
        <div id="buku-tamu">
          <h2 className="mb-3 text-2xl">Buku Tamu</h2>
          <GuestForm slug={slug} to={to} pax={pax} initial={wishes} />
        </div>
        <p className="text-xs text-muted">Undangan digital oleh <Link className="underline" href="/">Alifatimah</Link></p>
      </div>
    </div>
  );
  }
}
