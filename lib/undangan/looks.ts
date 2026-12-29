/** Tema halaman undangan bertema foto: warna, huruf, dan hiasan. */
export interface Look {
  id: string; name: string; note: string;
  /** Warna bagian terang (kertas), teks, judul, aksen, dan emas. */
  paper: string; ink: string; deep: string; accent: string; gold: string; muted: string; soft: string;
  /** Selubung bagian gelap di atas foto latar; teks di atasnya putih. */
  dark: [string, string];
  /** Huruf nama di sampul dan huruf judul (variabel dari `fonts.ts`). */
  script: string; serif: string;
}

export const LOOKS: Look[] = [
  { id: "", name: "Mihrab Ungu", note: "Masjid senja", paper: "#fbf7f1", ink: "#0d0610", deep: "#351039", accent: "#8a1fb5", gold: "#d6a84f", muted: "#6c5873", soft: "#e9dcef", dark: ["#4a1a52", "#170a1c"], script: "--f-greatvibes", serif: "--font-cormorant-asli" },
  { id: "putih", name: "Putih Bersih", note: "Mawar putih", paper: "#faf9f6", ink: "#1c1c1a", deep: "#262624", accent: "#55605a", gold: "#c9bfa8", muted: "#6d6c66", soft: "#ecebe4", dark: ["#3a3a36", "#1c1c1a"], script: "--f-italiana", serif: "--f-marcellus" },
  { id: "sage", name: "Sage Garden", note: "Bunga putih segar", paper: "#f4f5ee", ink: "#22291f", deep: "#3d4f37", accent: "#587048", gold: "#d5c08a", muted: "#66705f", soft: "#e0e6d5", dark: ["#4c6144", "#27331f"], script: "--f-parisienne", serif: "--font-cormorant-asli" },
  { id: "rustic", name: "Rustic Cokelat", note: "Pampas keemasan", paper: "#f5ecdd", ink: "#2e2016", deep: "#5a3a22", accent: "#8b5a2b", gold: "#dbb06a", muted: "#7a6452", soft: "#eadcc4", dark: ["#6b472b", "#2e1d11"], script: "--f-sacramento", serif: "--f-playfair" },
  { id: "boho", name: "Terracotta Boho", note: "Bunga kering hangat", paper: "#fbf0e6", ink: "#3a2018", deep: "#9a4a31", accent: "#b4573a", gold: "#f0bf82", muted: "#86655a", soft: "#f4dccb", dark: ["#a8553a", "#5a2619"], script: "--f-dmserif", serif: "--f-dmserif" },
  { id: "pantai", name: "Pantai Senja", note: "Matahari di pantai", paper: "#fdf6ee", ink: "#14303a", deep: "#14566a", accent: "#0f7c8f", gold: "#ffcf8a", muted: "#5b7178", soft: "#d8ecec", dark: ["#17667a", "#0b2a38"], script: "--f-allura", serif: "--f-fraunces" },
  { id: "gunung", name: "Pegunungan", note: "Fajar di atas awan", paper: "#f1f4f6", ink: "#1b2731", deep: "#2c4457", accent: "#3f6580", gold: "#e3c79a", muted: "#5f6f7b", soft: "#d9e3ea", dark: ["#35536a", "#15222d"], script: "--f-allura", serif: "--f-marcellus" },
  { id: "rose", name: "Dusty Rose", note: "Mawar merah muda", paper: "#fcf4f3", ink: "#38222a", deep: "#8c4a5a", accent: "#a5556a", gold: "#eec3a8", muted: "#86686f", soft: "#f5dde0", dark: ["#96566a", "#4a2531"], script: "--f-greatvibes", serif: "--f-playfair" },
  { id: "langit", name: "Biru Langit", note: "Bulan sabit dan gunung", paper: "#f5f9fd", ink: "#1d2b40", deep: "#3b5b8c", accent: "#4a70ab", gold: "#f3dca0", muted: "#667791", soft: "#dbe8f7", dark: ["#4d70a3", "#22344f"], script: "--f-bodoni", serif: "--f-bodoni" },
  { id: "emerald", name: "Emerald Mewah", note: "Daun hijau dan emas", paper: "#f8f4e9", ink: "#0d2018", deep: "#0f4434", accent: "#146349", gold: "#e0b65c", muted: "#5a6b60", soft: "#e2e7d6", dark: ["#12503d", "#051a13"], script: "--f-pinyon", serif: "--f-cinzel" },
  { id: "noir", name: "Hitam Emas", note: "Mawar di latar gelap", paper: "#f6f1e6", ink: "#14120d", deep: "#1d1a14", accent: "#86661f", gold: "#d9b25f", muted: "#6b6455", soft: "#e9dfc8", dark: ["#26221a", "#080706"], script: "--f-pinyon", serif: "--f-cinzel" },
];

/** Foto latar asli tiap tema (public/undangan/latar, Unsplash). */
export const backdrop = (look: Look) => `/undangan/latar/${look.id || "ungu"}.jpg`;

export const lookOf = (id: string | undefined) => LOOKS.find((l) => l.id === id) ?? LOOKS[0];

/** Variabel CSS yang dipasang di pembungkus undangan; kelas Tailwind mengikutinya. */
export function lookVars(look: Look): Record<string, string> {
  return {
    "--color-ink": look.ink, "--color-deep": look.deep, "--color-violet": look.accent, "--color-gold": look.gold, "--color-muted": look.muted, "--color-lav": look.soft,
    "--font-serif": `var(${look.serif}), Georgia, serif`, "--font-cormorant": `var(${look.serif})`,
    "--look-paper": look.paper, "--look-photo": `url(${backdrop(look)})`, "--look-script": `var(${look.script}), cursive`,
    "--look-dark": `linear-gradient(${look.dark[1]}e6, ${look.dark[0]}bf 50%, ${look.dark[1]}f2), url(${backdrop(look)})`,
  };
}
