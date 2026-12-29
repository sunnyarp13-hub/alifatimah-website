"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { SceneConfig } from "@/lib/scene/config";
import { DURATION, drawScene, formatDate } from "@/lib/scene/renderer";
import { createStage, type Stage3D } from "@/lib/scene/three";
import { useScene } from "./useScene";
import { loadOwned } from "../client";

const button = "min-h-11 rounded-full px-5 text-sm font-semibold backdrop-blur disabled:opacity-50";

function videoType() {
  if (typeof MediaRecorder === "undefined") return null;
  // MP4 lebih mudah dibagikan lewat WhatsApp; WebM sebagai cadangan.
  return ["video/mp4;codecs=avc1", "video/mp4", "video/webm;codecs=vp9", "video/webm"].find((t) => MediaRecorder.isTypeSupported(t)) ?? null;
}

/** `onClose` dipakai studio: diputar di tempat agar foto unggahan tetap ikut. */
export default function ScenePlayer({ config, editHref, onClose, closeLabel = "← Kembali ke Studio", guest = false, bottomSpace = 0 }: { config: SceneConfig; editHref?: string; onClose?: () => void; closeLabel?: string; guest?: boolean; bottomSpace?: number }) {
  const { assets, fonts, error } = useScene(config);
  const [client] = useState(() => Boolean(loadOwned()));
  const canvas = useRef<HTMLCanvasElement>(null);
  const time = useRef(0);
  const recorder = useRef<MediaRecorder | null>(null);
  const [playing, setPlaying] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [recording, setRecording] = useState(false);
  const [message, setMessage] = useState("");
  // Tanpa WebGL, pemutar kembali ke gambar 2D (butuh canvas baru).
  const [flat, setFlat] = useState(false);
  const stage = useRef<Stage3D | null>(null);
  const pointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (flat || !assets || !fonts || !canvas.current) return;
    let alive = true;
    let made: Stage3D | null = null;
    createStage(canvas.current, config, assets, fonts)
      .then((s) => { if (alive) stage.current = made = s; else s.dispose(); })
      .catch(() => alive && setFlat(true));
    return () => { alive = false; stage.current = null; made?.dispose(); };
  }, [assets, fonts, config, flat]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const clamp = (v: number) => Math.max(-1, Math.min(1, v));
    const move = (e: PointerEvent) => { pointer.current = { x: (e.clientX / window.innerWidth) * 2 - 1, y: 1 - (e.clientY / window.innerHeight) * 2 }; };
    const tilt = (e: DeviceOrientationEvent) => { if (e.gamma !== null && e.beta !== null) pointer.current = { x: clamp(e.gamma / 25), y: clamp((e.beta - 55) / -30) }; };
    window.addEventListener("pointermove", move);
    window.addEventListener("deviceorientation", tilt);
    return () => { window.removeEventListener("pointermove", move); window.removeEventListener("deviceorientation", tilt); };
  }, []);

  useEffect(() => {
    if (!assets || !fonts) return;
    const g = flat ? canvas.current?.getContext("2d") : null;
    let frame = 0, last = 0;
    const eased = { x: 0, y: 0 };
    const tick = (now: number) => {
      if (last && playing) time.current = Math.min(DURATION, time.current + Math.min(0.1, (now - last) / 1000));
      last = now;
      // Tanpa animasi, tampilkan komposisi akhir.
      const t = !playing && time.current === 0 ? DURATION : time.current;
      eased.x += (pointer.current.x - eased.x) * 0.06;
      eased.y += (pointer.current.y - eased.y) * 0.06;
      if (g) drawScene(g, config, assets, fonts, t);
      else stage.current?.render(t, eased);
      // Di 3D adegan tetap hidup setelah selesai agar bisa digoyang.
      if (time.current >= DURATION && playing) {
        if (recorder.current?.state === "recording") recorder.current.stop();
        setPlaying(false);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [assets, fonts, config, playing, flat]);

  useEffect(() => () => { if (recorder.current) { recorder.current.onstop = null; if (recorder.current.state !== "inactive") recorder.current.stop(); } }, []);

  function replay() {
    time.current = 0;
    setPlaying(false);
    requestAnimationFrame(() => setPlaying(true));
  }

  function record() {
    const type = videoType();
    if (!type || !canvas.current?.captureStream) return setMessage("Browser ini belum mendukung rekam video. Coba Chrome terbaru.");
    const chunks: Blob[] = [];
    const rec = new MediaRecorder(canvas.current.captureStream(30), { mimeType: type, videoBitsPerSecond: 6_000_000 });
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    rec.onstop = () => {
      const ext = type.startsWith("video/mp4") ? "mp4" : "webm";
      const url = URL.createObjectURL(new Blob(chunks, { type }));
      const a = document.createElement("a");
      a.href = url;
      a.download = `undangan-${config.bride}-${config.groom}.${ext}`.toLowerCase().replace(/[^a-z0-9.]+/g, "-");
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
      setRecording(false);
      setMessage(`Video ${ext.toUpperCase()} diunduh (tanpa musik).`);
    };
    recorder.current = rec;
    setRecording(true);
    setMessage("Merekam 16 detik… jangan tutup halaman ini.");
    replay();
    rec.start();
  }

  return (
    <div className="fixed inset-x-0 top-0 z-[60] flex items-center justify-center bg-[#14101a] text-white" style={{ bottom: bottomSpace }}>
      <div className="relative aspect-[9/16] max-h-full w-full" style={{ maxWidth: `min(100vw, calc((100dvh - ${bottomSpace}px) * 0.5625))` }}>
        <canvas key={flat ? "2d" : "3d"} ref={canvas} width={720} height={1280} className="h-full w-full" role="img"
          aria-label={`Undangan pernikahan ${config.bride} dan ${config.groom}, ${formatDate(config.date)}`} />
        {(!assets || error) && <p role="status" className="absolute inset-0 grid place-content-center px-8 text-center font-serif text-2xl italic">{error || "Menyiapkan undangan…"}</p>}
      </div>
      <div className="absolute inset-x-0 top-0 flex justify-between gap-2 p-3">
        {onClose ? (
          <button type="button" className={`${button} bg-black/45`} onClick={onClose}>{closeLabel}</button>
        ) : (
          <>
            <Link href="/undangan/tema" className={`${button} flex items-center bg-black/45`}>← Tema</Link>
            {editHref && <Link href={editHref} className={`${button} flex items-center bg-black/45`}>Ubah desain</Link>}
          </>
        )}
      </div>
      <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-2 p-4">
        {message && <p role="status" className="rounded-full bg-black/60 px-4 py-1.5 text-xs">{message}</p>}
        <div className="flex gap-2">
          <button type="button" className={`${button} bg-black/55`} disabled={recording || !assets}
            onClick={() => (time.current >= DURATION ? replay() : setPlaying((p) => !p))}>{playing ? "Jeda" : "Putar"}</button>
          <button type="button" className={`${button} bg-black/55`} disabled={recording || !assets} onClick={replay}>Ulang</button>
          {guest ? <button type="button" className={`${button} bg-white text-black`} onClick={onClose}>Acara &amp; RSVP</button>
            : client && <button type="button" className={`${button} bg-white text-black`} disabled={recording || !assets} onClick={record}>{recording ? "Merekam…" : "Unduh video"}</button>}
        </div>
      </div>
    </div>
  );
}
