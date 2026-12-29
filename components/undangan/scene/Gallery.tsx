"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { THEMES, themeConfig } from "@/lib/scene/config";
import { drawScene, loadAssets } from "@/lib/scene/renderer";
import { loadFonts } from "./fonts";

export default function Gallery() {
  const canvases = useRef(new Map<string, HTMLCanvasElement>());

  // Digambar satu per satu agar HP tidak tersendat.
  useEffect(() => {
    let alive = true;
    (async () => {
      const fonts = await loadFonts();
      for (const { id } of THEMES) {
        const config = themeConfig(id);
        const assets = await loadAssets(config, 0.34);
        const g = canvases.current.get(id)?.getContext("2d");
        if (!alive) return;
        if (g) drawScene(g, config, assets, fonts, 0, { still: true });
      }
    })().catch(() => {});
    return () => { alive = false; };
  }, []);

  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {THEMES.map((t) => (
        <li key={t.id} className="overflow-hidden rounded-2xl border border-gold/30">
          <Link href={`/undangan/tema/${t.id}`} aria-label={`Putar tema ${t.name}`}>
            <canvas ref={(el) => { if (el) canvases.current.set(t.id, el); }} width={270} height={480} className="aspect-[9/16] w-full bg-night" />
          </Link>
          <div className="flex flex-wrap items-center justify-between gap-2 p-3">
            <span className="font-serif text-lg">{t.name}</span>
            <Link href={`/undangan/studio?tema=${t.id}`} className="rounded-full border border-gold px-3 py-1.5 text-xs text-gold">Ubah</Link>
          </div>
        </li>
      ))}
    </ul>
  );
}
