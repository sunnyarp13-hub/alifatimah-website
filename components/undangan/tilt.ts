"use client";

import { useEffect, useRef, type CSSProperties } from "react";

/** Jarak pandang; lapisan diperkecil sebanding kedalamannya supaya tata letak saat diam tidak berubah. */
const EYE = 800;
export const layer = (on: boolean, z: number): CSSProperties | undefined => (on ? { transform: `translateZ(${z}px) scale(${(EYE - z) / EYE})` } : undefined);
export const perspective = (on: boolean): CSSProperties => (on ? { perspective: EYE, touchAction: "none" } : {});

const limit = (n: number) => Math.max(-1, Math.min(1, n));
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Arah miring (-1..1) dari jari, tetikus, atau gerak HP; bergoyang sendiri bila dibiarkan. Sama untuk semua halaman. */
function steer(area: HTMLElement) {
  let x = 0, y = 0, toX = 0, toY = 0, touched = -1e9;
  let start: { px: number; py: number; x: number; y: number } | null = null;
  const set = (nx: number, ny: number) => { toX = limit(nx); toY = limit(ny); touched = performance.now(); };
  const down = (e: PointerEvent) => { start = { px: e.clientX, py: e.clientY, x: toX, y: toY }; touched = performance.now(); };
  const move = (e: PointerEvent) => {
    const box = area.getBoundingClientRect();
    // Sentuhan: geser dari titik awal. Tetikus tanpa klik: ikuti posisinya.
    if (start) set(start.x + ((e.clientX - start.px) / box.width) * 3, start.y + ((e.clientY - start.py) / box.height) * 3);
    else if (e.pointerType === "mouse") set(((e.clientX - box.left) / box.width) * 2 - 1, ((e.clientY - box.top) / box.height) * 2 - 1);
  };
  const up = () => (start = null);
  // Android mengirim gerak HP langsung; iPhone memintanya izin dulu, jadi di sana cukup digeser.
  const gyro = (e: DeviceOrientationEvent) => { if (!start && e.gamma != null && e.beta != null) set(e.gamma / 18, (e.beta - 45) / 18); };
  area.addEventListener("pointerdown", down);
  area.addEventListener("pointermove", move);
  window.addEventListener("pointerup", up);
  window.addEventListener("pointercancel", up);
  window.addEventListener("deviceorientation", gyro);
  return {
    next(now: number) {
      // Setelah dua detik tanpa sentuhan, bergoyang sendiri agar terasa hidup.
      const idle = !start && now - touched > 2000;
      const wantX = idle ? Math.sin(now / 1300) * 0.7 : toX, wantY = idle ? Math.sin(now / 1900) * 0.5 : toY;
      x += (wantX - x) * 0.1; y += (wantY - y) * 0.1;
      return { x, y };
    },
    stop() {
      area.removeEventListener("pointerdown", down);
      area.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      window.removeEventListener("deviceorientation", gyro);
    },
  };
}

/** Sampul: seluruh panggung dimiringkan, lapisannya punya kedalaman sendiri. */
export function useTilt(on: boolean) {
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = stage.current, area = el?.parentElement;
    if (!on || !el || !area || still()) return;
    const input = steer(area);
    let frame = 0;
    const draw = (now: number) => {
      const { x, y } = input.next(now);
      el.style.transform = `rotateY(${(x * 20).toFixed(2)}deg) rotateX(${(-y * 14).toFixed(2)}deg)`;
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(frame); el.style.transform = ""; input.stop(); };
  }, [on]);
  return stage;
}

/**
 * Halaman isi: tiap kartu dan foto berputar sendiri dengan gerak yang sama seperti sampul,
 * dan menegak saat digulir ke tengah layar. Menggulir naik-turun tetap seperti biasa.
 */
export function useDeck() {
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = section.current;
    if (!el || still()) return;
    const input = steer(el);
    let frame = 0;
    const draw = (now: number) => {
      const { x, y } = input.next(now);
      const middle = innerHeight / 2;
      for (const child of el.querySelectorAll<HTMLElement>(":scope > [data-deck] > *, :scope > [data-deck] > ol > li")) {
        if (child.tagName === "OL") continue;
        // Formulir dan peta tetap diam: target yang bergerak susah ditekan dan diketik.
        if (child.matches("form, iframe") || child.querySelector("form, iframe")) continue;
        const box = child.getBoundingClientRect();
        // Kartu yang tinggi diputar lebih kecil agar tidak meleset jauh.
        const scroll = limit((box.top + box.height / 2 - middle) / innerHeight);
        const tall = Math.min(1, 320 / Math.max(box.height, 1));
        child.style.transform = `perspective(${EYE}px) rotateY(${(x * 18).toFixed(2)}deg) rotateX(${((-y * 12 + scroll * 32) * tall).toFixed(2)}deg) translateZ(${(14 - Math.abs(scroll) * 60).toFixed(1)}px)`;
      }
      // Hiasan di sudut bergerak berlawanan, memberi kesan jauh.
      el.style.setProperty("--shift", `${(-x * 22).toFixed(1)}px`);
      frame = requestAnimationFrame(draw);
    };
    // Hanya bagian yang terlihat yang dihitung, supaya hemat baterai.
    const watch = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(draw);
    });
    watch.observe(el);
    return () => { watch.disconnect(); cancelAnimationFrame(frame); input.stop(); };
  }, []);
  return section;
}
