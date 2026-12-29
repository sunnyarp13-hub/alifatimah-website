"use client";

import { useEffect, useRef, type CSSProperties } from "react";

/** Jarak pandang; lapisan diperkecil sebanding kedalamannya supaya tata letak saat diam tidak berubah. */
const EYE = 900;
export const layer = (on: boolean, z: number): CSSProperties | undefined => (on ? { transform: `translateZ(${z}px) scale(${(EYE - z) / EYE})` } : undefined);
export const perspective = (on: boolean): CSSProperties => (on ? { perspective: EYE, touchAction: "none" } : {});

/** Memiringkan panggung mengikuti jari, tetikus, atau gerak HP; bergoyang pelan bila dibiarkan. */
export function useTilt(on: boolean) {
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = stage.current, area = el?.parentElement;
    if (!on || !el || !area || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const limit = (n: number) => Math.max(-1, Math.min(1, n));
    let x = 0, y = 0, toX = 0, toY = 0, touched = -1e9, frame = 0;
    let start: { px: number; py: number; x: number; y: number } | null = null;
    const set = (nx: number, ny: number) => { toX = limit(nx); toY = limit(ny); touched = performance.now(); };
    const down = (e: PointerEvent) => { start = { px: e.clientX, py: e.clientY, x: toX, y: toY }; touched = performance.now(); };
    const move = (e: PointerEvent) => {
      const box = area.getBoundingClientRect();
      // Sentuhan: geser dari titik awal. Tetikus tanpa klik: ikuti posisinya.
      if (start) set(start.x + ((e.clientX - start.px) / box.width) * 2.5, start.y + ((e.clientY - start.py) / box.height) * 2.5);
      else if (e.pointerType === "mouse") set(((e.clientX - box.left) / box.width) * 2 - 1, ((e.clientY - box.top) / box.height) * 2 - 1);
    };
    const up = () => (start = null);
    // Android mengirim gerak HP langsung; iPhone memintanya izin dulu, jadi di sana cukup digeser.
    const gyro = (e: DeviceOrientationEvent) => { if (!start && e.gamma != null && e.beta != null) set(e.gamma / 25, (e.beta - 45) / 25); };
    const draw = (now: number) => {
      // Setelah tiga detik tanpa sentuhan, bergoyang sendiri agar terasa hidup.
      const idle = !start && now - touched > 3000;
      const wantX = idle ? Math.sin(now / 1700) * 0.55 : toX, wantY = idle ? Math.sin(now / 2600) * 0.35 : toY;
      x += (wantX - x) * 0.08; y += (wantY - y) * 0.08;
      el.style.transform = `rotateY(${(x * 11).toFixed(2)}deg) rotateX(${(-y * 8).toFixed(2)}deg)`;
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    area.addEventListener("pointerdown", down);
    area.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    window.addEventListener("deviceorientation", gyro);
    return () => {
      cancelAnimationFrame(frame);
      el.style.transform = "";
      area.removeEventListener("pointerdown", down);
      area.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      window.removeEventListener("deviceorientation", gyro);
    };
  }, [on]);
  return stage;
}
