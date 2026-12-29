"use client";

import { useEffect, useRef } from "react";

const COLORS = ["#f3dfa6", "#d6a94f", "#ffffff", "#e9a6c4", "#b98ad6", "#8fd3c8"];
// Dari foto setangkai mawar hanya bagian bunganya yang dipakai: [kiri, atas, lebar, tinggi] sebagai pecahan gambar.
const HEAD = [0.27, 0, 0.56, 0.44] as const;

type Bit = { x: number; y: number; vx: number; vy: number; size: number; turn: number; spin: number; flip: number; speed: number; color: string; image?: boolean; life: number };

const rand = (min: number, max: number) => min + Math.random() * (max - min);

/** Pesta di belakang tulisan: kilau, bunga berjatuhan, dan party popper tiap `burst` berganti (dan diulang berkala). */
export default function Party({ burst }: { burst: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const fire = useRef<() => void>(() => {});

  useEffect(() => {
    const el = canvas.current!, ctx = el.getContext("2d")!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rose = Object.assign(new Image(), { src: "/undangan/stiker/rose.png" });
    let width = 0, height = 0, bits: Bit[] = [], popped = -1e4, frame = 0, last = performance.now();
    const resize = () => {
      const ratio = Math.min(devicePixelRatio || 1, 2);
      width = el.clientWidth; height = el.clientHeight;
      el.width = width * ratio; el.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    resize();
    addEventListener("resize", resize);

    const unit = () => Math.min(width, height) / 100;
    // Bunga jatuh pelan terus-menerus; `y` acak di awal supaya layar langsung terisi.
    const flower = (y: number): Bit => ({ x: rand(0, width), y, vx: rand(-20, 20), vy: rand(35, 75), size: rand(6, 12) * unit(), turn: rand(0, 6.3), spin: rand(-0.6, 0.6), flip: rand(0, 6.3), speed: rand(0.6, 1.6), color: "", image: true, life: Infinity });
    const petals = Array.from({ length: 22 }, () => flower(rand(-height, height)));
    const stars = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), size: rand(0.25, 0.9), speed: rand(1.2, 3.5), phase: rand(0, 6.3) }));

    fire.current = () => {
      popped = performance.now();
      // Dua party popper di sudut bawah menyembur ke tengah atas.
      for (const side of [0, 1]) for (let i = 0; i < 110; i++) {
        const angle = rand(0.95, 1.45), power = rand(0.5, 1.25) * height * 1.7;
        bits.push({ x: side ? width - 6 * unit() : 6 * unit(), y: height - 11 * unit(), vx: Math.cos(angle) * power * (side ? -1 : 1) * (width / height) * 0.7, vy: -Math.sin(angle) * power, size: rand(0.9, 2.2) * unit(), turn: rand(0, 6.3), spin: rand(-6, 6), flip: rand(0, 6.3), speed: rand(5, 12), color: COLORS[Math.floor(rand(0, COLORS.length))], life: rand(3.5, 6) });
      }
    };

    function popper(side: number, since: number) {
      const u = unit(), kick = since < 0.35 ? Math.sin((since / 0.35) * Math.PI) * 2.5 * u : 0;
      ctx.save();
      ctx.translate(side ? width - 8 * u + kick : 8 * u - kick, height - 11 * u + kick);
      ctx.rotate(side ? -0.7 : 0.7);
      const gold = ctx.createLinearGradient(-4 * u, 0, 4 * u, 0);
      gold.addColorStop(0, "#8a6420"); gold.addColorStop(0.45, "#f7e3a8"); gold.addColorStop(1, "#a9792a");
      ctx.fillStyle = gold;
      ctx.beginPath(); ctx.moveTo(-4 * u, -3 * u); ctx.lineTo(4 * u, -3 * u); ctx.lineTo(0, 9 * u); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#4b2354";
      ctx.beginPath(); ctx.ellipse(0, -3 * u, 4 * u, 1.2 * u, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    function draw(b: Bit) {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.turn);
      // Lebar menyempit dan melebar: kertas dan bunga terlihat berputar di ruang 3D.
      ctx.scale(b.image ? 0.35 + 0.65 * Math.abs(Math.cos(b.flip)) : Math.cos(b.flip), 1);
      ctx.globalAlpha = Math.min(1, b.life);
      if (b.image) {
        const [x, y, w, h] = HEAD, nw = rose.naturalWidth, nh = rose.naturalHeight;
        if (rose.complete && nw) ctx.drawImage(rose, x * nw, y * nh, w * nw, h * nh, -b.size / 2, -b.size / 2, b.size, b.size * ((h * nh) / (w * nw)));
      }
      else { ctx.fillStyle = b.color; ctx.fillRect(-b.size / 2, -b.size / 4, b.size, b.size / 2); }
      ctx.restore();
    }

    function tick(now: number) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (now - popped > 9000) fire.current();
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = "#ffe9ad";
      for (const s of stars) {
        const glow = Math.max(0, Math.sin((now / 1000) * s.speed + s.phase)) ** 3, r = s.size * unit() * (0.4 + glow);
        ctx.globalAlpha = glow;
        const x = s.x * width, y = s.y * height;
        ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r / 4, y - r / 4); ctx.lineTo(x + r, y); ctx.lineTo(x + r / 4, y + r / 4); ctx.lineTo(x, y + r); ctx.lineTo(x - r / 4, y + r / 4); ctx.lineTo(x - r, y); ctx.lineTo(x - r / 4, y - r / 4); ctx.fill();
      }
      ctx.globalAlpha = 1;
      petals.forEach((p, i) => {
        p.x += (p.vx + Math.sin(p.flip) * 25) * dt; p.y += p.vy * dt; p.turn += p.spin * dt; p.flip += p.speed * dt;
        if (p.y > height + p.size) petals[i] = flower(-p.size);
        draw(p);
      });
      for (const b of bits) {
        // Hambatan udara: semburan cepat lalu melayang turun.
        const drag = Math.exp(-1.6 * dt);
        b.vx *= drag; b.vy = b.vy * drag + height * 0.55 * dt;
        b.x += (b.vx + Math.sin(b.flip) * 30) * dt; b.y += b.vy * dt; b.turn += b.spin * dt; b.flip += b.speed * dt; b.life -= dt;
        draw(b);
      }
      bits = bits.filter((b) => b.life > 0 && b.y < height + 40);
      popper(0, (now - popped) / 1000);
      popper(1, (now - popped) / 1000);
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); removeEventListener("resize", resize); fire.current = () => {}; };
  }, []);

  // Tamu baru dicatat: sembur lagi saat itu juga.
  useEffect(() => { if (burst) fire.current(); }, [burst]);

  return <canvas ref={canvas} aria-hidden className="pointer-events-none fixed inset-0 size-full" />;
}
