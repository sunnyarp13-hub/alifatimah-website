"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import PhotoEditor from "./PhotoEditor";
import { serverSource, type Photos } from "./photos";

/** Admin Alifatimah mengatur foto klien, memakai kata sandi dari halaman admin. */
export default function AdminPhotos({ slug }: { slug: string }) {
  const [source] = useState(() => serverSource(slug, { "x-admin": encodeURIComponent(sessionStorage.getItem("alifatimah-admin") ?? "") }));
  const [photos, setPhotos] = useState<Photos | null>(null);
  const [message, setMessage] = useState("");
  useEffect(() => {
    let alive = true;
    // Uji akses dulu: daftar foto publik, jadi penolakan baru terlihat saat mengubah.
    if (!sessionStorage.getItem("alifatimah-admin")) queueMicrotask(() => setMessage("Masuk dulu di halaman admin, lalu buka lagi dari daftar kode."));
    else source.load().then((p) => { if (alive) setPhotos(p); }).catch((e) => { if (alive) setMessage((e as Error).message); });
    return () => { alive = false; };
  }, [source]);

  return (
    <div className="min-h-screen bg-[#f7f1f9] px-4 pb-16 pt-6 text-ink">
      <div className="mx-auto grid max-w-xl gap-4">
        <h1 className="text-center text-3xl">Foto undangan</h1>
        <p className="break-all text-center text-sm"><a className="underline" href={`/undangan/u/${slug}`} target="_blank" rel="noopener noreferrer">Lihat undangan {slug}</a></p>
        {message && <p role="status" className="rounded-xl bg-amber-100 px-3 py-2 text-sm">{message} <Link className="underline" href="/undangan/admin">Halaman admin</Link></p>}
        {photos && <PhotoEditor source={source} photos={photos} onChange={setPhotos} />}
      </div>
    </div>
  );
}
