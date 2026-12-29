"use client";

// Studio dan pemutar memakai canvas serta penyimpanan browser, jadi hanya dirender di klien.
import dynamic from "next/dynamic";
import { useSyncExternalStore } from "react";
import { decodeDesign, themeConfig } from "@/lib/scene/config";

const loading = () => <p role="status" className="grid min-h-screen place-content-center font-serif text-2xl italic">Menyiapkan…</p>;
export const Studio = dynamic(() => import("./Studio"), { ssr: false, loading });
const Player = dynamic(() => import("./ScenePlayer"), { ssr: false, loading });
export const Gallery = dynamic(() => import("./Gallery"), { ssr: false, loading });

export function ThemePlayer({ id }: { id: string }) {
  return <Player config={themeConfig(id)} editHref={`/undangan/studio?tema=${id}`} />;
}

const subscribe = (fn: () => void) => { window.addEventListener("hashchange", fn); return () => window.removeEventListener("hashchange", fn); };

export function SharedPlayer() {
  const hash = useSyncExternalStore(subscribe, () => location.hash, () => null);
  if (hash === null) return loading();
  const config = hash.startsWith("#d=") ? decodeDesign(hash.slice(3)) : null;
  if (!config) return <p className="grid min-h-screen place-content-center px-6 text-center">Tautan undangan tidak lengkap atau rusak.</p>;
  return <Player key={hash} config={config} editHref={`/undangan/studio${hash}`} />;
}
