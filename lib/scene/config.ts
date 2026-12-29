export const BACKDROPS = { castle: "Istana", mosque: "Masjid", mountain: "Pegunungan", beach: "Pantai", city: "Kota malam", forest: "Hutan", desert: "Gurun", gazebo: "Gazebo", bingkai: "Bingkai sketsa" } as const;
export const ARCHES = { lancet: "Runcing", round: "Lengkung", moorish: "Moorish", wood: "Kayu", floral: "Rangkaian bunga", taman: "Taman pita", daun: "Rangkaian daun", none: "Tanpa gapura" } as const;
export const FLORAS = { peony: "Peony", rose: "Mawar", sakura: "Sakura", tropical: "Tropis", leaves: "Dedaunan" } as const;
export const GROUNDS = { aisle: "Lorong taman", water: "Air", sand: "Pasir", grass: "Rumput", polos: "Polos" } as const;
export const PARTICLES = { petals: "Kelopak", stars: "Cahaya", snow: "Salju", leaves: "Daun", none: "Tanpa" } as const;
export const PROPS = { fountain: "Air mancur", lantern: "Lentera", candles: "Lilin", tree: "Pohon", bench: "Bangku", vase: "Vas bunga", birds: "Burung", moon: "Bulan sabit", cat: "Kucing", easel: "Papan nama" } as const;

export type Backdrop = keyof typeof BACKDROPS;
export type Arch = keyof typeof ARCHES;
export type Flora = keyof typeof FLORAS;
export type Ground = keyof typeof GROUNDS;
export type Particle = keyof typeof PARTICLES;
export type PropKind = keyof typeof PROPS;

export interface Palette { sky1: string; sky2: string; far: string; wall: string; flower: string; flower2: string; leaf: string; drape: string; ground: string; accent: string; ink: string; veil: string }
export interface PlacedProp { id: string; kind: PropKind; x: number; y: number; scale: number; flip: boolean }
/** Foto kepala: zoom dan titik tengah (0..1) menentukan bagian yang dipotong. */
export interface Head { photo: string; zoom: number; x: number; y: number }
// Nilai awal pas untuk pas foto setengah badan; pria menyertakan rambut, wanita wajah di dalam hijab.
export const GROOM_HEAD: Head = { photo: "", zoom: 2.3, x: 0.5, y: 0.29 };
export const BRIDE_HEAD: Head = { photo: "", zoom: 3, x: 0.47, y: 0.37 };
export const GROOM_STYLES = { jas: "Jas", tuxedo: "Tuxedo", beskap: "Beskap Jawa", sunda: "Adat Sunda", koko: "Koko panjang" } as const;
export const BRIDE_STYLES = { gaun: "Gaun", syari: "Syar'i", sunda: "Kebaya Sunda", jawa: "Kebaya Jawa" } as const;
export type GroomStyle = keyof typeof GROOM_STYLES;
export type BrideStyle = keyof typeof BRIDE_STYLES;
/** Warna awal tiap baju; pengguna tetap bisa menggantinya. */
export const GROOM_LOOKS: Record<GroomStyle, { suit: string; peci: boolean }> = {
  jas: { suit: "#1f1d24", peci: false }, tuxedo: { suit: "#1d2546", peci: false }, beskap: { suit: "#33233a", peci: false },
  sunda: { suit: "#f3ecdb", peci: false }, koko: { suit: "#e9e2d0", peci: true },
};
export const BRIDE_LOOKS: Record<BrideStyle, { dress: string; hijab: string }> = {
  gaun: { dress: "#fffaf3", hijab: "#f6efe4" }, syari: { dress: "#f6e3e6", hijab: "#fbeff0" },
  sunda: { dress: "#fbf6ea", hijab: "#f7f0df" }, jawa: { dress: "#2d1c33", hijab: "#2d1c33" },
};
export const POSES = { berdiri: "Berdiri", hadap: "Sketsa hangat" } as const;
export type Pose = keyof typeof POSES;
export interface Couple { x: number; y: number; scale: number; skin: string; suit: string; peci: boolean; dress: string; hijab: string; photo: string; groomHead: Head; brideHead: Head; groomStyle: GroomStyle; brideStyle: BrideStyle; pose: Pose; niqab: boolean }

export interface SceneConfig {
  theme: string;
  bride: string; groom: string; date: string; headline: string; subline: string;
  backdrop: Backdrop; arch: Arch; flora: Flora; ground: Ground; particle: Particle;
  curtains: boolean; palette: Palette; props: PlacedProp[]; couple: Couple;
  /** Gambar latar milik sendiri (data URL); menggantikan langit dan latar bawaan. */
  customBackground: string;
}

type Spec = [id: string, name: string, backdrop: Backdrop, arch: Arch, flora: Flora, ground: Ground, particle: Particle, curtains: boolean, colors: string, props: PropKind[]];
// colors: sky1 sky2 far wall flower flower2 leaf drape ground accent ink veil
const SPECS: Spec[] = [
  ["sketsa-hangat", "Sketsa Hangat", "bingkai", "daun", "peony", "polos", "stars", false, "cfa18a c4937d b98352 8a5a33 c8583c f0a47c 8a9560 f2c9b0 c4937d 8a5a33 4a2a1a f6e3d0", []],
  ["istana-blush", "Istana Blush", "castle", "taman", "peony", "aisle", "petals", true, "f3ead8 fdfaf2 b9bda4 efe7d6 e8a9b4 f7d8da 8a9a6b f2c4ce d9d2bc a8834a 3f342c fdf8ee", ["fountain"]],
  ["istana-sage", "Istana Sage", "castle", "taman", "rose", "aisle", "petals", true, "e8eee0 fbfbf4 a3b095 eef0e4 ffffff f3ecd2 6f8a62 cfdcc4 cfd5c0 8d7a45 33402f f8faf2", ["fountain"]],
  ["masjid-fajar", "Masjid Fajar", "mosque", "moorish", "rose", "water", "stars", false, "f6d3b8 fdf0e0 c49a8a f4e6d6 e79a86 fbe0cc 7e8b6a f0c8b0 b9c9cc a9773f 4a332b fff4e8", ["lantern", "lantern"]],
  ["malam-zamrud", "Malam Zamrud", "mosque", "moorish", "leaves", "water", "stars", false, "062a26 17574c 0d3d35 1f5a4f f4ead0 d9b96e 2f6b4f 0f4a40 0c3833 e2c275 fbf3dc 0a302b", ["moon", "lantern", "lantern"]],
  ["ungu-alifatimah", "Ungu Alifatimah", "mosque", "lancet", "peony", "aisle", "stars", true, "1c0b24 5a2467 35103f 4a1a52 c886d6 f1d5f4 5d6b55 6e2a7d 2a1232 e0b35c fbf0ff 170a1c", ["lantern", "candles", "candles"]],
  ["sakura-pagi", "Sakura Pagi", "mountain", "wood", "sakura", "grass", "petals", false, "cfe4f2 fdf4f4 a9bfd0 b08a6e f4b6c8 fde3ea 8aa67a f6ccd6 b5c99a b0566f 46323a fdf6f7", ["tree", "bench"]],
  ["pantai-senja", "Pantai Senja", "beach", "floral", "tropical", "sand", "none", true, "f49a6c fde3b0 d9736a b98a62 ff8f70 ffe1a8 3f7d62 fff2e2 ecd3a8 9a4f2c 4a2618 fff0d8", ["birds", "candles"]],
  ["pantai-biru", "Pantai Biru", "beach", "wood", "tropical", "sand", "none", true, "8fd0ee e8f8ff 6fb0cf c9a680 ffffff ffd3dd 4f9a78 ffffff f1e2c2 2f6f8f 17384a f2fbff", ["birds", "bench"]],
  ["hutan-rustic", "Hutan Rustic", "forest", "wood", "leaves", "grass", "leaves", false, "d8dcc4 f6f1de 6d7f58 8a6644 f5efe0 d98e5a 56703f d9c6a0 8f9c66 7a4e24 33291b f4f0dc", ["lantern", "bench"]],
  ["salju-putih", "Salju Putih", "castle", "round", "rose", "aisle", "snow", true, "c9d8ea f7fbff 9fb4cc eef4fb ffffff dbe8f7 8fa8a0 dce9f8 dfe8f1 5f7ea8 243650 f6faff", ["candles", "candles"]],
  ["gurun-emas", "Gurun Emas", "desert", "moorish", "leaves", "sand", "stars", false, "f0b86a fbe4b8 c9844a d9a66b fff1d0 c8643c 6b7a45 b4523a e0b070 8a4a1e 41240f fde9c4", ["lantern", "tree"]],
  ["kota-cahaya", "Kota Cahaya", "city", "round", "rose", "aisle", "stars", false, "0b1430 3a3f78 141b40 2a3158 e86a8a ffd1dc 41604f 7a2948 1b2142 f0c46c fff6e6 0b1026", ["candles", "vase", "candles"]],
  ["gazebo-mawar", "Gazebo Mawar", "gazebo", "taman", "rose", "grass", "petals", true, "fbe0e0 fff7f2 d8b3b0 fdf8f4 c94f68 f2a9b6 6f8b5d f7c9d0 bfcf9f a33a55 49222c fff5f2", ["vase", "vase", "easel"]],
  ["lavender-senja", "Lavender Senja", "mountain", "floral", "peony", "grass", "petals", false, "b9a7e0 fbe6e0 8d7fb8 e9e0f2 b79be0 eadcfa 7d8f6c d8c8f0 a7a8c8 6b4a9a 2f2348 f8f1fb", ["tree", "cat"]],
  ["marun-megah", "Marun Megah", "castle", "lancet", "rose", "aisle", "petals", true, "2a070d 7a1f2b 4a1018 5c1822 b3263a f0c9a0 4f5c3a 8a1c2c 2b0c10 d9ae62 fff0dd 1f060a", ["candles", "candles", "vase"]],
  ["putih-minimal", "Putih Minimal", "gazebo", "round", "leaves", "aisle", "none", false, "f2f1ee ffffff c9c7c0 fbfaf7 ffffff e8e4da 8d9a80 efece4 e4e1d8 8c7444 2c2a26 ffffff", ["vase", "vase"]],
];

const PALETTE_KEYS: (keyof Palette)[] = ["sky1", "sky2", "far", "wall", "flower", "flower2", "leaf", "drape", "ground", "accent", "ink", "veil"];
/** Latar lukisan bawaan per tema (public/). Lukisan sudah memuat air mancur, jadi benda bawaan dikosongkan. */
const PAINTINGS: Record<string, string> = {
  "istana-blush": "/undangan/bg/istana-blush.jpg",
  "istana-sage": "/undangan/bg/istana-blush.jpg",
  "gazebo-mawar": "/undangan/bg/istana-blush.jpg",
};

const PROP_SPOTS = [[190, 1360], [710, 1360], [130, 1500], [770, 1500], [450, 1100]];

export const THEMES = SPECS.map((s) => ({ id: s[0], name: s[1] }));

export function themeConfig(id: string): SceneConfig {
  const [theme, , backdrop, arch, flora, ground, particle, curtains, colors, props] = SPECS.find((s) => s[0] === id) ?? SPECS[0];
  const hex = colors.split(" ");
  const palette = Object.fromEntries(PALETTE_KEYS.map((k, i) => [k, `#${hex[i]}`])) as unknown as Palette;
  return {
    theme, backdrop, arch, flora, ground, particle, curtains, palette,
    bride: "Aisyah", groom: "Ahmad", date: "2027-04-11", headline: "Save The Date", subline: "THE WEDDING OF",
    props: (PAINTINGS[theme] ? [] : props).map((kind, i) => {
      const [x, y] = kind === "moon" ? [700, 330] : kind === "birds" ? [620, 520] : PROP_SPOTS[i];
      return { id: `${kind}-${i}`, kind, x, y, scale: 1, flip: i % 2 === 1 };
    }),
    couple: { x: 450, y: 1370, scale: 1, skin: "#e2b495", suit: "#1f1d24", peci: false, dress: "#fffaf3", hijab: "#f6efe4", photo: "", groomHead: GROOM_HEAD, brideHead: BRIDE_HEAD, groomStyle: "jas", brideStyle: "gaun", niqab: false, pose: theme === "sketsa-hangat" ? "hadap" : "berdiri",
      ...(theme === "sketsa-hangat" ? { suit: "#9b9a8e", dress: "#f6f4ea", hijab: "#fbfaf2" } : {}) },
    customBackground: PAINTINGS[theme] ?? "",
  };
}

const num = (v: unknown, min: number, max: number, d: number) => (typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : d);
const str = (v: unknown, max: number, d: string) => (typeof v === "string" ? v.slice(0, max) : d);
const hexColor = (v: unknown, d: string) => (typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v) ? v : d);
const image = (v: unknown) => (typeof v === "string" && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(v) ? v : "");
const background = (v: unknown) => (typeof v === "string" && Object.values(PAINTINGS).includes(v) ? v : image(v));
const head = (v: unknown, d: Head): Head => {
  const h = obj(v);
  return { photo: image(h.photo), zoom: num(h.zoom, 1, 14, d.zoom), x: num(h.x, 0, 1, d.x), y: num(h.y, 0, 1, d.y) };
};
const pick = <T extends object>(set: T, v: unknown, d: keyof T) => (typeof v === "string" && Object.hasOwn(set, v) ? (v as keyof T) : d);
const obj = (v: unknown) => (v && typeof v === "object" ? (v as Record<string, unknown>) : {});

/** Desain dari tautan, file, atau penyimpanan browser tidak dipercaya: bersihkan semua nilainya (warna masuk ke SVG). */
export function sanitize(input: unknown): SceneConfig {
  const c = obj(input);
  const base = themeConfig(str(c.theme, 40, ""));
  const pal = obj(c.palette);
  const couple = obj(c.couple);
  return {
    theme: base.theme,
    bride: str(c.bride, 24, base.bride), groom: str(c.groom, 24, base.groom),
    date: /^\d{4}-\d{2}-\d{2}$/.test(str(c.date, 10, "")) ? (c.date as string) : base.date,
    headline: str(c.headline, 30, base.headline), subline: str(c.subline, 40, base.subline),
    backdrop: pick(BACKDROPS, c.backdrop, base.backdrop), arch: pick(ARCHES, c.arch, base.arch),
    flora: pick(FLORAS, c.flora, base.flora), ground: pick(GROUNDS, c.ground, base.ground),
    particle: pick(PARTICLES, c.particle, base.particle),
    curtains: typeof c.curtains === "boolean" ? c.curtains : base.curtains,
    palette: Object.fromEntries(PALETTE_KEYS.map((k) => [k, hexColor(pal[k], base.palette[k])])) as unknown as Palette,
    props: (Array.isArray(c.props) ? c.props.slice(0, 30) : base.props).map((p, i) => {
      const o = obj(p);
      return { id: str(o.id, 40, `p${i}`), kind: pick(PROPS, o.kind, "vase"), x: num(o.x, 0, 900, 450), y: num(o.y, 0, 1600, 1300), scale: num(o.scale, 0.4, 2.5, 1), flip: o.flip === true };
    }),
    couple: {
      x: num(couple.x, 0, 900, 450), y: num(couple.y, 500, 1600, 1370), scale: num(couple.scale, 0.4, 2, 1),
      skin: hexColor(couple.skin, base.couple.skin), suit: hexColor(couple.suit, base.couple.suit),
      peci: couple.peci === true, dress: hexColor(couple.dress, base.couple.dress), hijab: hexColor(couple.hijab, base.couple.hijab),
      groomStyle: pick(GROOM_STYLES, couple.groomStyle, "jas"), brideStyle: pick(BRIDE_STYLES, couple.brideStyle, "gaun"),
      pose: pick(POSES, couple.pose, base.couple.pose),
      niqab: couple.niqab === true,
      photo: image(couple.photo), groomHead: head(couple.groomHead, GROOM_HEAD), brideHead: head(couple.brideHead, BRIDE_HEAD),
    },
    customBackground: background(c.customBackground),
  };
}

/** Untuk tautan berbagi. Gambar unggahan tidak ikut karena terlalu besar. */
export function encodeDesign(c: SceneConfig) {
  const json = JSON.stringify({ ...c, customBackground: c.customBackground.startsWith("data:") ? "" : c.customBackground, couple: { ...c.couple, photo: "", groomHead: GROOM_HEAD, brideHead: BRIDE_HEAD } });
  return btoa(String.fromCharCode(...new TextEncoder().encode(json))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
export function decodeDesign(s: string): SceneConfig | null {
  try {
    const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
    return sanitize(JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, (ch) => ch.charCodeAt(0)))));
  } catch { return null; }
}
