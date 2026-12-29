// Semua tekstur dibuat prosedural di canvas: tidak ada file aset yang bisa "hilang".
import * as THREE from "three";
import type { Theme } from "@/lib/undangan/theme";
import { formatWeddingDate } from "@/lib/undangan/sample";
import type { InvitationData } from "@/lib/undangan/types";

const W = 1024;
const H = 1414;

export interface Fonts { serif: string; sans: string; arabic: string }

function canvas(w = W, h = H) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
}

function toTexture(c: HTMLCanvasElement, color = true) {
  const t = new THREE.CanvasTexture(c);
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// Angka acak berbenih agar serat selalu sama.
function random(seed: number) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

function fibres(g: CanvasRenderingContext2D, w: number, h: number, weave: boolean) {
  const r = random(7);
  if (weave) {
    for (let y = 0; y < h; y += 4) { g.fillStyle = `rgba(90,70,45,${r() * 0.07})`; g.fillRect(0, y, w, 1.5); }
    for (let x = 0; x < w; x += 4) { g.fillStyle = `rgba(255,255,255,${r() * 0.09})`; g.fillRect(x, 0, 1.5, h); }
  }
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = r() > 0.5 ? "rgba(255,255,255,.10)" : "rgba(90,70,45,.06)";
    g.fillRect(r() * w, r() * h, 1 + r() * 3, 1);
  }
}

function text(g: CanvasRenderingContext2D, value: string, y: number, font: string, color: string | CanvasGradient, spacing = 0, maxWidth = W - 190) {
  g.font = font;
  g.fillStyle = color;
  g.textAlign = "center";
  g.letterSpacing = `${spacing}px`;
  g.fillText(value, W / 2 + spacing / 2, y, maxWidth);
  g.letterSpacing = "0px";
}

function ornament(g: CanvasRenderingContext2D, y: number, color: string | CanvasGradient) {
  g.strokeStyle = color;
  g.fillStyle = color;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(W / 2 - 150, y); g.lineTo(W / 2 - 34, y);
  g.moveTo(W / 2 + 34, y); g.lineTo(W / 2 + 150, y);
  g.stroke();
  for (const turn of [0, Math.PI / 4]) {
    g.save();
    g.translate(W / 2, y);
    g.rotate(turn);
    g.strokeRect(-13, -13, 26, 26);
    g.restore();
  }
}

function frame(g: CanvasRenderingContext2D, color: string | CanvasGradient) {
  g.strokeStyle = color;
  g.lineWidth = 4;
  g.strokeRect(56, 56, W - 112, H - 112);
  g.lineWidth = 1.5;
  g.strokeRect(74, 74, W - 148, H - 148);
}

type Stage = "title" | "personal";

function coverArt(g: CanvasRenderingContext2D, data: InvitationData, fonts: Fonts, ink: string | CanvasGradient, foil: string | CanvasGradient, stage: Stage) {
  frame(g, foil);
  ornament(g, 250, foil);
  if (stage === "title") {
    text(g, "THE SACRED", 560, `500 104px ${fonts.serif}`, foil, 12);
    text(g, "BOOK", 690, `500 128px ${fonts.serif}`, foil, 26);
    ornament(g, 790, foil);
    text(g, "A Story of Two Hearts", 900, `italic 500 58px ${fonts.serif}`, ink);
  } else {
    text(g, data.brideName, 540, `500 136px ${fonts.serif}`, foil);
    text(g, "&", 680, `italic 500 94px ${fonts.serif}`, ink);
    text(g, data.groomName, 830, `500 136px ${fonts.serif}`, foil);
    ornament(g, 930, foil);
    text(g, formatWeddingDate(data.weddingDate).toUpperCase(), 1035, `500 34px ${fonts.sans}`, ink, 8);
  }
  text(g, "ALIFATIMAH", 1250, `600 36px ${fonts.sans}`, foil, 16);
}

/** Sampul linen + foil emas, lengkap dengan peta emboss. */
export function coverTextures(data: InvitationData, theme: Theme, fonts: Fonts, stage: Stage) {
  const [c, g] = canvas();
  g.fillStyle = theme.cover;
  g.fillRect(0, 0, W, H);
  fibres(g, W, H, true);
  const foil = g.createLinearGradient(0, 0, W, H);
  foil.addColorStop(0, theme.foil[1]);
  foil.addColorStop(0.45, theme.foil[0]);
  foil.addColorStop(1, theme.foil[1]);
  coverArt(g, data, fonts, theme.coverInk, stage === "title" ? theme.foil[1] : foil, stage);

  const [b, bg] = canvas();
  bg.fillStyle = "#808080";
  bg.fillRect(0, 0, W, H);
  fibres(bg, W, H, true);
  coverArt(bg, data, fonts, "#d0d0d0", "#f0f0f0", stage);
  return { map: toTexture(c), bump: toTexture(b, false) };
}

function paper(theme: Theme) {
  const [c, g] = canvas();
  g.fillStyle = theme.paper;
  g.fillRect(0, 0, W, H);
  fibres(g, W, H, false);
  return [c, g] as const;
}

/** Halaman judul (sisi depan lembar yang dibalik). */
export function halfTitlePage(data: InvitationData, theme: Theme, fonts: Fonts) {
  const [c, g] = paper(theme);
  ornament(g, 430, theme.accent);
  text(g, "A Beautiful Story,", 620, `italic 500 76px ${fonts.serif}`, theme.ink);
  text(g, "Written by Allah.", 720, `italic 500 76px ${fonts.serif}`, theme.ink);
  text(g, `${data.brideName} & ${data.groomName}`, 890, `500 58px ${fonts.serif}`, theme.accent);
  ornament(g, 990, theme.accent);
  return toTexture(c);
}

/** Sisi belakang lembar: pola geometris halus di sisi kiri bentang. */
export function patternPage(theme: Theme) {
  const [c, g] = paper(theme);
  g.strokeStyle = theme.accent;
  g.globalAlpha = 0.16;
  g.lineWidth = 2;
  for (let y = 120; y < H - 60; y += 130) {
    for (let x = 122; x < W - 60; x += 130) {
      for (const turn of [0, Math.PI / 4]) {
        g.save(); g.translate(x, y); g.rotate(turn); g.strokeRect(-42, -42, 84, 84); g.restore();
      }
    }
  }
  return toTexture(c);
}

/** Scene 5: halaman pertama undangan. */
export function firstPage(data: InvitationData, theme: Theme, fonts: Fonts) {
  const [c, g] = paper(theme);
  frame(g, theme.accent);
  g.direction = "rtl";
  text(g, "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ", 270, `400 76px ${fonts.arabic}`, theme.ink);
  g.direction = "ltr";
  ornament(g, 370, theme.accent);
  text(g, "Assalamu’alaikum", 500, `500 66px ${fonts.serif}`, theme.ink);
  text(g, "Warahmatullahi Wabarakatuh", 580, `500 58px ${fonts.serif}`, theme.ink);
  ["With the blessings of Allah SWT,", "we invite you to celebrate", "the wedding of"].forEach((line, i) =>
    text(g, line, 710 + i * 58, `400 36px ${fonts.sans}`, theme.ink));
  text(g, data.brideName, 960, `500 98px ${fonts.serif}`, theme.accent);
  text(g, "&", 1040, `italic 500 60px ${fonts.serif}`, theme.ink);
  text(g, data.groomName, 1145, `500 98px ${fonts.serif}`, theme.accent);
  text(g, formatWeddingDate(data.weddingDate).toUpperCase(), 1265, `500 28px ${fonts.sans}`, theme.ink, 6);
  return toTexture(c);
}

export function linenTexture(color: string) {
  const [c, g] = canvas(256, 256);
  g.fillStyle = color;
  g.fillRect(0, 0, 256, 256);
  fibres(g, 256, 256, true);
  const t = toTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

/** Garis-garis tipis tepi tumpukan kertas. */
export function pageEdgeTexture(theme: Theme) {
  const [c, g] = canvas(64, 256);
  g.fillStyle = theme.paper;
  g.fillRect(0, 0, 64, 256);
  const r = random(11);
  for (let y = 0; y < 256; y += 5) { g.fillStyle = `rgba(120,95,60,${0.12 + r() * 0.2})`; g.fillRect(0, y, 64, 1); }
  return toTexture(c);
}
