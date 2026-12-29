"use client";

import type { CSSProperties, ReactNode } from "react";
import type { SceneConfig } from "@/lib/scene/config";
import { formatDate } from "@/lib/scene/renderer";
import { MAX_PHOTOS } from "@/lib/undangan/details";
import type { Photo, Photos } from "./photos";

/** Gaya khas Alifatimah: foto asli, lengkung mihrab, bintang delapan, ungu dan emas. */
type Names = Pick<SceneConfig, "bride" | "groom" | "date">;

export const PLUM = "bg-[radial-gradient(circle_at_50%_0%,#4a1a52,#170a1c_75%)]";

export function Picture({ photo, alt = "", className = "" }: { photo: Photo; alt?: string; className?: string }) {
  const style: CSSProperties = { objectPosition: `${photo.x}% ${photo.y}%` };
  // eslint-disable-next-line @next/next/no-img-element -- sudah dikecilkan di perangkat
  return <img src={photo.url} alt={alt} style={style} className={`object-cover ${className}`} />;
}

/** Bintang delapan penjuru sebagai pemisah. */
export const Star = () => (
  <svg viewBox="0 0 120 20" className="mx-auto h-5 w-32 text-gold" fill="currentColor" aria-hidden="true">
    <path d="M0 10h44v.8H0zM76 10h44v.8H76z" />
    <path d="M55 5h10v10H55z" />
    <path d="M55 5h10v10H55z" transform="rotate(45 60 10)" />
  </svg>
);

export function PhotoCover({ names, title, to, photo, onOpen }: { names: Names; title: string; to: string; photo?: Photo; onOpen?: () => void }) {
  return (
    <div className="relative h-full w-full overflow-hidden text-white">
      {photo ? (
        <>
          <Picture photo={photo} className="absolute inset-0 h-full w-full" />
          {/* Lapisan gelap tipis agar tulisan terbaca. */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/25 to-black/75" />
        </>
      ) : <div className={`absolute inset-0 ${PLUM}`} />}
      <div className="pointer-events-none absolute inset-3 rounded-b-2xl rounded-t-[999px] border border-gold/70" />
      <div className="relative flex h-full flex-col items-center justify-end gap-3 px-8 pb-12 text-center [text-shadow:0_1px_8px_rgb(0_0_0/.6)]">
        <p className="text-xs uppercase tracking-[.3em] text-gold">Undangan Pernikahan</p>
        <h1 className="break-words text-5xl leading-tight">{title || `${names.bride} & ${names.groom}`}</h1>
        <p>{formatDate(names.date)}</p>
        <Star />
        <div>
          <p className="text-sm text-white/80">Kepada Yth.</p>
          <p className="font-serif text-2xl">{to || "Bapak/Ibu/Saudara/i"}</p>
        </div>
        <button type="button" className="mt-2 min-h-12 rounded-full bg-gold px-8 font-semibold text-ink [text-shadow:none]" onClick={onOpen}>Buka Undangan</button>
      </div>
    </div>
  );
}

/** Satu bagian halaman; terang dan ungu bergantian agar jelas terpisah. */
export function Section({ title, dark = false, children }: { title?: string; dark?: boolean; children: ReactNode }) {
  return (
    <section className={`grid gap-5 px-6 py-12 text-center ${dark ? `${PLUM} text-white` : "bg-[#fbf7f1] text-ink"}`}>
      {title && <div><h2 className={`mb-2 text-3xl ${dark ? "text-gold" : "text-deep"}`}>{title}</h2><Star /></div>}
      {children}
    </section>
  );
}

export function PhotoGrid({ photos, names }: { photos: Photos; names: Names }) {
  const list = Array.from({ length: MAX_PHOTOS }, (_, n) => photos[n]).filter(Boolean);
  return (
    <div className="grid grid-cols-2 gap-2">
      {list.map((p, i) => <Picture key={p.url} photo={p} alt={`Foto ${names.bride} & ${names.groom} ${i + 1}`} className={`w-full rounded-xl ${list.length % 2 && i === 0 ? "col-span-2 aspect-[4/5] rounded-t-[999px]" : "aspect-square"}`} />)}
    </div>
  );
}
