"use client";

import type { CSSProperties, ReactNode } from "react";
import type { SceneConfig } from "@/lib/scene/config";
import { formatDate } from "@/lib/scene/renderer";
import { MAX_PHOTOS } from "@/lib/undangan/details";
import type { Decor, Look } from "@/lib/undangan/looks";
import { stickerUrl, type Sticker } from "@/lib/undangan/stickers";
import { Corners, Scenery } from "./Decor";
import { layer, perspective, useDeck, useTilt } from "./tilt";
import type { Photo, Photos } from "./photos";

/** Tampilan undangan: foto asli dan hiasan sesuai tema. */
type Names = Pick<SceneConfig, "bride" | "groom" | "date">;

export const PLUM = "bg-[image:var(--look-dark,radial-gradient(circle_at_50%_0%,#4a1a52,#170a1c_75%))]";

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

/** Gambar hiasan mengisi kotaknya; kotaknya yang diatur posisi dan ukurannya. */
export function StickerImage({ sticker }: { sticker: Sticker }) {
  // eslint-disable-next-line @next/next/no-img-element -- gambar kecil
  return <img src={stickerUrl(sticker.id)} alt="" draggable={false} className="h-full w-full drop-shadow-[0_6px_8px_rgb(0_0_0/.3)]" style={{ transform: `rotate(${sticker.turn}deg)${sticker.flip ? " scaleX(-1)" : ""}` }} />;
}

export function PhotoCover({ names, title, to, photo, look, stickers = [], live = false, onOpen }: { names: Names; title: string; to: string; photo?: Photo; look: Look; stickers?: Sticker[]; live?: boolean; onOpen?: () => void }) {
  const stage = useTilt(live);
  // Di atas foto selalu tulisan terang; tanpa foto mengikuti latar tema.
  const light = Boolean(photo) || look.coverText.toLowerCase() > "#c";
  const color = photo ? "#ffffff" : look.coverText;
  // Di atas foto atau langit berwarna: dasar putih dengan kilau emas, supaya tetap terbaca.
  const bright = Boolean(photo) || look.decor === "pantai" || look.decor === "gunung";
  const shine = bright ? look.gold : light ? "#fffdf6" : look.accent;
  const tone = bright ? "#ffffff" : light ? look.gold : look.deep;
  // Ukuran nama mengikuti panjangnya, supaya tidak terpotong di HP kecil.
  const em = ["garis", "boho", "awan"].includes(look.decor) ? 0.6 : 0.48;
  const size = `min(4.5rem, ${(100 / (Math.max(names.bride.length, names.groom.length, 1) * em)).toFixed(1)}cqw)`;
  const foil: CSSProperties = { backgroundImage: `linear-gradient(105deg, ${tone} 0%, ${shine} 30%, ${tone} 55%, ${shine} 80%, ${tone} 100%)`, filter: light ? "drop-shadow(0 2px 6px rgb(0 0 0 / .55))" : "drop-shadow(0 1px 0 rgb(255 255 255 / .7))" };
  const shadow = light ? "[text-shadow:0_1px_8px_rgb(0_0_0/.6)]" : "";
  return (
    <div className="relative h-full w-full select-none overflow-hidden" style={{ color, background: look.dark[1], ...perspective(live) }}>
      {/* Panggung 3D: tiap lapisan punya kedalaman sendiri. */}
      <div ref={stage} className={`absolute inset-0 ${live ? "[transform-style:preserve-3d]" : ""}`}>
        <div className={`absolute ${live ? "-inset-[14%]" : "inset-0"}`} style={layer(live, -90)}>
          {photo ? <Picture photo={photo} className="absolute inset-0 h-full w-full" /> : <div className="absolute inset-0" style={{ backgroundImage: `linear-gradient(to bottom, ${look.sky[0]}, ${look.sky[1]})` }} />}
        </div>
        {/* Lapisan gelap tipis agar tulisan terbaca. */}
        {photo && <div className={`absolute ${live ? "-inset-[14%]" : "inset-0"}`} style={{ ...layer(live, -60), backgroundImage: `linear-gradient(to bottom, rgb(0 0 0 / .25), transparent 28%, rgb(0 0 0 / .5) 55%, ${look.dark[1]}f2 88%)` }} />}
        {!photo && <div className="pointer-events-none absolute inset-0" style={layer(live, -30)}><Scenery decor={look.decor} className="opacity-90" /></div>}
        <div className="pointer-events-none absolute inset-0" style={layer(live, 15)}>
          {["mihrab", "garis", "kisi"].includes(look.decor) && <div className={`absolute inset-3 rounded-b-2xl border border-gold/70 ${look.decor === "garis" ? "rounded-t-2xl" : "rounded-t-[999px]"}`} />}
          {look.decor === "deco" && <div className="absolute inset-3 border border-gold/70 outline outline-1 -outline-offset-8 outline-gold/40" />}
        </div>
        <div className="pointer-events-none absolute inset-0" style={layer(live, 45)}><Corners decor={look.decor} /></div>
        {live && <Motes />}
        <div className={`relative flex h-full flex-col items-center gap-3 overflow-y-auto px-8 pb-10 pt-6 text-center ${photo ? "justify-end" : "justify-center"} ${shadow}`} style={layer(live, 40)}>
          <p className="text-[11px] uppercase tracking-[.45em]">Undangan Pernikahan</p>
          {title ? <h1 className="foil break-words py-1 text-6xl leading-[1.15]" style={{ ...foil, fontFamily: "var(--look-script)" }}>{title}</h1> : (
            <h1 className="grid w-full justify-items-center break-words [container-type:inline-size]" style={{ fontFamily: "var(--look-script)" }}>
              <span className="foil max-w-full px-2 pb-1 leading-[1.15]" style={{ ...foil, fontSize: size }}>{names.bride}</span>
              <span className="text-3xl leading-none">&amp;</span>
              <span className="foil max-w-full px-2 pb-1 leading-[1.15]" style={{ ...foil, fontSize: size }}>{names.groom}</span>
            </h1>
          )}
          <p className="border-y border-current/40 px-5 py-1 text-sm tracking-[.2em]">{formatDate(names.date)}</p>
          <div className="mt-2">
            <p className="text-sm opacity-80">Kepada Yth.</p>
            <p className="font-serif text-2xl">{to || "Bapak/Ibu/Saudara/i"}</p>
          </div>
          <button type="button" className={`relative z-20 mt-2 min-h-12 shrink-0 rounded-full px-8 font-semibold shadow-lg [text-shadow:none] ${light ? "bg-gold text-ink" : "bg-deep text-white"}`} onClick={onOpen}>Buka Undangan</button>
        </div>
        {/* Hiasan pilihan klien; paling depan dan tidak menghalangi ketukan. */}
        <div className="pointer-events-none absolute inset-0 z-10" style={layer(live, 90)}>
          {stickers.map((s, i) => <div key={i} aria-hidden="true" className="absolute aspect-square" style={{ left: `${s.x}%`, top: `${s.y}%`, width: `${s.size}%`, transform: "translate(-50%, -50%)" }}><StickerImage sticker={s} /></div>)}
        </div>
      </div>
    </div>
  );
}

/** Butiran cahaya melayang di berbagai kedalaman, supaya kesan ruangnya terasa. */
const Motes = () => (
  <>
    {Array.from({ length: 14 }, (_, i) => (
      <span key={i} aria-hidden="true" className="mote pointer-events-none absolute rounded-full bg-gold"
        style={{ left: `${(i * 37 + 9) % 96}%`, top: `${(i * 53 + 7) % 92}%`, width: 3 + (i % 4) * 2, height: 3 + (i % 4) * 2, translate: `0 0 ${-60 + (i % 5) * 40}px`, animationDelay: `${-i * 0.9}s` }} />
    ))}
  </>
);

/** Satu bagian halaman; terang dan gelap bergantian agar jelas terpisah. */
export function Section({ title, dark = false, decor, children }: { title?: string; dark?: boolean; decor?: Decor; children: ReactNode }) {
  const deck = useDeck();
  return (
    <section ref={deck} className={`relative touch-pan-y select-none overflow-hidden px-6 py-12 text-center ${dark ? `${PLUM} text-white` : "bg-[var(--look-paper,#fbf7f1)] text-ink"}`}>
      {title && decor && <div className="pointer-events-none absolute inset-0 [translate:var(--shift,0px)]"><Corners decor={decor} className="scale-[.8] opacity-30 [transform-origin:top]" /></div>}
      {dark && <Motes />}
      {/* Anak langsung di sini berputar 3D satu per satu. */}
      <div data-deck className="relative grid grid-cols-[minmax(0,1fr)] gap-5 [&>*]:will-change-transform">
        {title && <div><h2 className={`mb-2 text-3xl ${dark ? "text-gold" : "text-deep"}`}>{title}</h2><Star /></div>}
        {children}
      </div>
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
