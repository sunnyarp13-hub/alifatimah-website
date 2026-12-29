"use client";

import type { CSSProperties, ReactNode } from "react";
import type { SceneConfig } from "@/lib/scene/config";
import { formatDate } from "@/lib/scene/renderer";
import { MAX_PHOTOS, SLOT } from "@/lib/undangan/details";
import type { Photo, Photos } from "./photos";

/** Tema "Foto" khas Alifatimah: foto asli, lengkung mihrab, bintang delapan, ungu dan emas. */
type Names = Pick<SceneConfig, "bride" | "groom" | "date">;

const PLUM = "bg-[radial-gradient(circle_at_50%_20%,#4a1a52,#170a1c_75%)]";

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

/** Foto latar dengan lapisan gelap tipis agar tulisan terbaca. */
function Backdrop({ photo }: { photo?: Photo }) {
  return photo ? (
    <>
      <Picture photo={photo} className="absolute inset-0 h-full w-full" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/35 to-black/70" />
    </>
  ) : <div className={`absolute inset-0 ${PLUM}`} />;
}

export function PhotoCover({ names, subline, to, photo, onOpen }: { names: Names; subline: string; to: string; photo?: Photo; onOpen?: () => void }) {
  return (
    <div className="relative h-full w-full overflow-hidden text-white">
      <Backdrop photo={photo} />
      <div className="pointer-events-none absolute inset-3 rounded-b-2xl rounded-t-[999px] border border-gold/70" />
      <div className="relative flex h-full flex-col items-center justify-end gap-3 px-8 pb-12 text-center [text-shadow:0_1px_8px_rgb(0_0_0/.6)]">
        <p className="text-xs uppercase tracking-[.3em] text-gold">{subline}</p>
        <h1 className="break-words text-5xl leading-tight">{names.bride} & {names.groom}</h1>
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

/** Satu bagian dengan latar fotonya; isinya di dalam panel berlengkung mihrab. */
export function PhotoSection({ photo, title, children }: { photo?: Photo; title: string; children: ReactNode }) {
  return (
    <section className="relative overflow-hidden px-4 pb-10 pt-40">
      <Backdrop photo={photo} />
      <div className="relative mx-auto grid max-w-md gap-4 rounded-b-3xl rounded-t-[10rem] border border-gold/60 bg-[#f7f1f9]/95 px-5 pb-8 pt-16 text-center text-ink">
        <div><h2 className="mb-2 text-3xl text-deep">{title}</h2><Star /></div>
        {children}
      </div>
    </section>
  );
}

export function Couple({ names, photos }: { names: Names; photos: Photos }) {
  return (
    <div className="grid gap-6">
      {([[SLOT.bride, names.bride, "Mempelai wanita"], [SLOT.groom, names.groom, "Mempelai pria"]] as const).map(([n, name, role]) => (
        <figure key={n} className="grid justify-items-center gap-2">
          <div className="size-44 rounded-full border-2 border-gold p-1.5">
            {photos[n]
              ? <Picture photo={photos[n]} alt={`Foto ${name}`} className="h-full w-full rounded-full" />
              : <div className={`grid h-full w-full place-content-center rounded-full font-serif text-6xl text-gold ${PLUM}`}>{name.charAt(0)}</div>}
          </div>
          <figcaption><p className="font-serif text-3xl">{name}</p><p className="text-xs uppercase tracking-widest text-muted">{role}</p></figcaption>
        </figure>
      ))}
    </div>
  );
}

export function PhotoGrid({ photos, names }: { photos: Photos; names: Names }) {
  const list = Array.from({ length: MAX_PHOTOS }, (_, n) => photos[n]).filter(Boolean);
  if (!list.length) return null;
  return (
    <div className="grid grid-cols-2 gap-2">
      {list.map((p, i) => <Picture key={p.url} photo={p} alt={`Foto ${names.bride} & ${names.groom} ${i + 1}`} className={`w-full rounded-2xl ${list.length % 2 && i === 0 ? "col-span-2 aspect-[4/3]" : "aspect-square"}`} />)}
    </div>
  );
}
