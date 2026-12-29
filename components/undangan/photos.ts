/** Foto undangan: draf di perangkat (sebelum publikasi) atau langsung di server. Hanya untuk klien. */
"use client";

import { useEffect, useMemo, useState } from "react";
import { MAX_PHOTO, SLOT, SLOT_COUNT } from "@/lib/undangan/details";
import { run } from "./songDraft";

export type Photo = { url: string; x: number; y: number };
export type Photos = Record<number, Photo>;
export type ServerPhoto = { n: number; version: number; x: number; y: number };
export interface PhotoSource {
  load(): Promise<Photos>;
  put(n: number, blob: Blob, x: number, y: number): Promise<Photos>;
  move(n: number, x: number, y: number): Promise<void>;
  remove(n: number): Promise<Photos>;
}

export const toPhotos = (slug: string, list: ServerPhoto[]): Photos =>
  Object.fromEntries(list.map((p) => [p.n, { url: `/api/undangan/${slug}/foto?n=${p.n}&v=${p.version}`, x: p.x, y: p.y }]));

/** Kecilkan foto di HP sebelum diunggah agar muat di paket gratis. */
export async function compress(file: File, n: number) {
  const portrait = n === SLOT.groom || n === SLOT.bride;
  const limit = portrait ? 90_000 : Math.min(220_000, MAX_PHOTO);
  const image = await createImageBitmap(file);
  for (const [side, quality] of [[1280, 0.8], [1280, 0.65], [1024, 0.65], [800, 0.6], [640, 0.55]]) {
    const scale = Math.min(1, (portrait ? Math.min(side, 720) : side) / Math.max(image.width, image.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(image.width * scale);
    canvas.height = Math.round(image.height * scale);
    canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", quality));
    if (blob && blob.size <= limit) return blob;
  }
  throw new Error("Foto terlalu besar. Pilih foto lain.");
}

export function serverSource(slug: string, headers: Record<string, string>): PhotoSource {
  async function send(method: string, query: string, body?: Blob) {
    const res = await fetch(`/api/undangan/${slug}/foto${query}`, { method, cache: "no-store", headers: { ...headers, ...(body && { "Content-Type": "image/jpeg" }) }, body });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message ?? "Gagal menyimpan foto.");
    return toPhotos(slug, data.photos);
  }
  return {
    load: () => send("GET", ""),
    put: (n, blob, x, y) => send("PUT", `?n=${n}&x=${x}&y=${y}`, blob),
    move: async (n, x, y) => { await send("PATCH", `?n=${n}&x=${x}&y=${y}`); },
    remove: (n) => send("DELETE", `?n=${n}`),
  };
}

// Disimpan sebagai byte: sebagian versi Safari gagal menyimpan Blob di IndexedDB.
type Saved = { data: ArrayBuffer; x: number; y: number };
const key = (n: number) => `foto-${n}`;
const read = (n: number) => run<Saved | undefined>("readonly", (s) => s.get(key(n)));
const write = (n: number, v: Saved) => run<unknown>("readwrite", (s) => s.put(v, key(n)));
const urls = new Map<ArrayBuffer | string, string>();

async function loadDraft() {
  const out: Photos = {};
  for (let n = 0; n < SLOT_COUNT; n++) {
    const saved = await read(n).catch(() => undefined);
    if (!saved) continue;
    const id = `${n}:${saved.data.byteLength}`;
    if (!urls.has(id)) urls.set(id, URL.createObjectURL(new Blob([saved.data], { type: "image/jpeg" })));
    out[n] = { url: urls.get(id)!, x: saved.x, y: saved.y };
  }
  return out;
}
export const draftSource: PhotoSource = {
  load: loadDraft,
  put: async (n, blob, x, y) => {
    urls.forEach((url, id) => { if (String(id).startsWith(`${n}:`)) { URL.revokeObjectURL(url); urls.delete(id); } });
    await write(n, { data: await blob.arrayBuffer(), x, y });
    return loadDraft();
  },
  move: async (n, x, y) => { const saved = await read(n); if (saved) await write(n, { ...saved, x, y }); },
  remove: async (n) => { await run<unknown>("readwrite", (s) => s.delete(key(n))); return loadDraft(); },
};

/** Pindahkan foto draf ke undangan yang baru dipublikasikan. */
export async function uploadDraft(source: PhotoSource) {
  for (let n = 0; n < SLOT_COUNT; n++) {
    const saved = await read(n).catch(() => undefined);
    if (!saved) continue;
    await source.put(n, new Blob([saved.data], { type: "image/jpeg" }), saved.x, saved.y);
    await draftSource.remove(n);
  }
}

/** Foto dari draf, atau dari server bila undangan sudah ada. */
export function usePhotos(owned: { slug: string; key: string } | null) {
  const source = useMemo(() => (owned ? serverSource(owned.slug, { "x-kunci": owned.key }) : draftSource), [owned]);
  const [photos, setPhotos] = useState<Photos>({});
  const [error, setError] = useState("");
  useEffect(() => {
    let alive = true;
    source.load().then((p) => { if (alive) { setPhotos(p); setError(""); } }).catch((e) => { if (alive) setError((e as Error).message); });
    return () => { alive = false; };
  }, [source]);
  return { source, photos, setPhotos, error };
}
