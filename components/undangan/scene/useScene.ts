"use client";

import { useEffect, useState } from "react";
import type { SceneConfig } from "@/lib/scene/config";
import { loadAssets, type Assets, type Fonts } from "@/lib/scene/renderer";
import { loadFonts } from "./fonts";

/** Menyiapkan gambar dan font. Aset lama tetap dipakai selagi yang baru dimuat. */
export function useScene(config: SceneConfig) {
  const [state, setState] = useState<{ assets: Assets; fonts: Fonts } | null>(null);
  const [error, setError] = useState("");
  // Posisi benda tidak memengaruhi gambar, jadi tidak perlu memuat ulang saat digeser.
  const key = JSON.stringify({ ...config, props: config.props.map((p) => p.kind), couple: { ...config.couple, x: 0, y: 0, scale: 0 }, bride: "", groom: "", date: "", headline: "", subline: "" });

  useEffect(() => {
    let alive = true;
    Promise.all([loadAssets(config), loadFonts()])
      .then(([assets, fonts]) => { if (alive) { setState({ assets, fonts }); setError(""); } })
      .catch((e: Error) => alive && setError(e.message));
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return { ...state, error };
}
