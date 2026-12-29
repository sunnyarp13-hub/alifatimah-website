"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { formatWeddingDate } from "@/lib/undangan/sample";
import { THEMES } from "@/lib/undangan/theme";
import type { InvitationData } from "@/lib/undangan/types";
import type { BookProgress } from "./book/Book";

// Three.js hanya diunduh saat benar-benar dipakai.
const BookScene = dynamic(() => import("./book/BookScene"), { ssr: false });

let webglSupport: boolean | undefined;
function hasWebGL() {
  if (webglSupport === undefined) {
    try {
      const c = document.createElement("canvas");
      webglSupport = Boolean(c.getContext("webgl2"));
    } catch { webglSupport = false; }
  }
  return webglSupport;
}
const noSubscribe = () => () => {};

class Guard extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onError(); }
  render() { return this.state.failed ? null : this.props.children; }
}

type Phase = "closed" | "opening" | "open" | "done";

export default function SacredBook({ data }: { data: InvitationData }) {
  const theme = THEMES[data.templateId];
  const reduced = useReducedMotion();
  const webgl = useSyncExternalStore<boolean | null>(noSubscribe, hasWebGL, () => null);
  const [broken, setBroken] = useState(false);
  const [phase, setPhase] = useState<Phase>("closed");
  const [ready, setReady] = useState(false);
  const progress = useRef<BookProgress>({ personal: 0, cover: 0, page: 0 });
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const content = useRef<HTMLDivElement>(null);

  const flat = reduced === true || webgl === false || broken;
  const showBook = webgl === true && !flat && phase !== "done";

  // Sampul: judul dulu, lalu berganti menjadi nama pasangan.
  useEffect(() => {
    if (!ready || phase !== "closed") return;
    const tween = gsap.to(progress.current, { personal: 1, delay: 2.4, duration: 1.2, ease: "power1.inOut" });
    return () => { tween.kill(); };
  }, [ready, phase]);

  useEffect(() => () => { timeline.current?.kill(); }, []);

  useEffect(() => {
    if (phase === "done") content.current?.focus({ preventScroll: true });
    // Selama intro, halaman di belakang tidak ikut tergulir.
    document.documentElement.style.overflow = phase === "done" ? "" : "hidden";
    return () => { document.documentElement.style.overflow = ""; };
  }, [phase]);

  function open() {
    if (phase !== "closed") return;
    if (flat) return setPhase("done");
    if (!ready) return;
    setPhase("opening");
    const p = progress.current;
    timeline.current = gsap.timeline({ onComplete: () => setPhase("open") })
      .to(p, { personal: 1, duration: 0.3 })
      .to(p, { cover: 1, duration: 1.9, ease: "power2.inOut" }, 0.15)
      .to(p, { page: 1, duration: 2.2, ease: "power1.inOut" }, "+=0.35");
  }

  function finish() {
    timeline.current?.kill();
    window.scrollTo(0, 0);
    setPhase("done");
  }

  function replay() {
    timeline.current?.kill();
    Object.assign(progress.current, { personal: 0, cover: 0, page: 0 });
    window.scrollTo(0, 0);
    setReady(false);
    setPhase("closed");
  }

  const date = formatWeddingDate(data.weddingDate);
  const button = "min-h-11 rounded-full px-7 py-3 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2";
  const solid = { background: theme.coverInk, color: theme.cover };
  const ghost = { border: `1px solid ${theme.foil[1]}`, color: theme.text };

  return (
    <div style={{ background: theme.background, color: theme.text }}>
      {phase !== "done" && (
        <div className="fixed inset-0 z-[60] touch-none overflow-hidden" style={{ background: theme.background }}>
          {showBook && (
            <Guard onError={() => setBroken(true)}>
              <BookScene data={data} progress={progress} onOpen={open} onReady={() => setReady(true)} onLost={() => setBroken(true)} />
            </Guard>
          )}

          {!flat && !ready && (
            <p role="status" className="absolute inset-0 grid animate-pulse place-content-center font-serif text-2xl italic" style={{ background: theme.background }}>Menyiapkan buku…</p>
          )}

          {/* Tanpa animasi / tanpa WebGL: sampul HTML yang sepenuhnya terbaca. */}
          {flat && (
            <div className="flex h-full flex-col items-center justify-center px-8 pb-24 text-center">
              <p className="text-xs uppercase tracking-[.35em]">The Sacred Book</p>
              <h1 className="mt-6 text-5xl">{data.brideName} <span className="block text-3xl italic">&amp;</span> {data.groomName}</h1>
              <p className="mt-5">{date}</p>
              <p className="mt-10 text-xs uppercase tracking-[.35em]">Alifatimah</p>
            </div>
          )}

          <h1 className="sr-only">Undangan pernikahan {data.brideName} dan {data.groomName}, {date}</h1>

          <button type="button" onClick={finish} className="absolute top-4 right-4 min-h-11 rounded-full px-5 text-xs font-semibold uppercase tracking-widest" style={ghost}>
            Lewati
          </button>

          <div className="absolute inset-x-0 bottom-6 flex justify-center px-5" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
            {phase === "closed" && (ready || flat) && <button type="button" onClick={open} className={button} style={solid}>Buka Undangan</button>}
            {phase === "open" && (
              <motion.button initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} type="button" onClick={finish} className={button} style={solid}>
                Lanjut ke Undangan
              </motion.button>
            )}
          </div>
        </div>
      )}

      {/* Isi undangan. Bab lengkap dibangun pada Fase 6. */}
      <div ref={content} tabIndex={-1} inert={phase !== "done"} className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-7 py-20 text-center outline-none">
        <p lang="ar" dir="rtl" className="text-3xl leading-loose" style={{ fontFamily: "var(--font-amiri), serif" }}>بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>
        <span className="my-8 h-px w-20" style={{ background: theme.foil[1] }} />
        <p className="font-serif text-2xl">Assalamu’alaikum Warahmatullahi Wabarakatuh</p>
        <p className="mt-6 leading-8" lang="en">With the blessings of Allah SWT, we invite you to celebrate the wedding of</p>
        <h2 className="mt-6 text-5xl" style={{ color: theme.accent }}>{data.brideName} &amp; {data.groomName}</h2>
        <p className="mt-4 text-sm uppercase tracking-[.3em]">{date}</p>
        <p className="mt-12 text-sm opacity-70">Detail acara, galeri, dan konfirmasi kehadiran sedang disiapkan.</p>
        <button type="button" onClick={replay} className={`${button} mt-8`} style={ghost}>Putar ulang pembukaan</button>
      </div>
    </div>
  );
}
