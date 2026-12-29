// Menggambar adegan ke canvas: dipakai untuk pratinjau, studio, thumbnail, dan rekaman video.
import * as art from "./art";
import type { Head, SceneConfig } from "./config";

const { w: W, h: H } = art.WORLD;
export const DURATION = 16; // detik
const VANISH = { x: 450, y: 930 };

export interface Fonts { script: string; serif: string; sans: string }
export type Target = { type: "couple" } | { type: "prop"; id: string };

type Img = HTMLImageElement;
type Layer = HTMLCanvasElement;
export interface Assets { sky: Layer; backdrop: Layer; ground: Layer; archFar: Layer; archNear: Layer; fore: Layer; couple: Layer; photo: Img | null; photoHasAlpha: boolean; custom: Img | null; props: Map<string, Layer> }

const cache = new Map<string, Promise<Img>>();
function load(src: string): Promise<Img> {
  let p = cache.get(src);
  if (!p) {
    p = new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => { cache.delete(src); reject(new Error("Gambar tidak bisa dibaca.")); };
      img.src = src;
    });
    cache.set(src, p);
    if (cache.size > 120) cache.delete(cache.keys().next().value!);
  }
  return p;
}
const rasters = new Map<string, Promise<Layer>>();
export function raster(source: string, k: number): Promise<Layer> {
  const key = `${k}|${source}`;
  let p = rasters.get(key);
  if (!p) {
    p = load(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(source)}`).then((img) => {
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      return c;
    });
    p.catch(() => rasters.delete(key));
    rasters.set(key, p);
    // Batasi memori HP: tiap lapisan penuh beberapa MB.
    if (rasters.size > 40) rasters.delete(rasters.keys().next().value!);
  }
  return p;
}

function hasAlpha(img: Img) {
  const c = document.createElement("canvas");
  c.width = c.height = 32;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(img, 0, 0, 32, 32);
  const d = g.getImageData(0, 0, 32, 32).data;
  for (let i = 3; i < d.length; i += 4) if (d[i] < 200) return true;
  return false;
}

/**
 * Mengubah foto wajah menjadi lukisan cat air: warna diratakan (Kuwahara), garis penting
 * dipertegas seperti sapuan pensil, lalu diberi terang-gelap pigmen dan warna kertas.
 */
function paint(g: CanvasRenderingContext2D, w: number, h: number, r: number) {
  const image = g.getImageData(0, 0, w, h);
  const src = Uint8ClampedArray.from(image.data);
  const out = image.data;
  const lum = (i: number, j: number) => { const p = (Math.max(0, Math.min(h - 1, j)) * w + Math.max(0, Math.min(w - 1, i))) * 4; return (src[p] + src[p + 1] + src[p + 2]) / 3; };
  // Noise halus berfrekuensi rendah untuk gumpalan pigmen.
  const hash = (i: number, j: number) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };
  const blot = (x: number, y: number, cell: number) => {
    const i = Math.floor(x / cell), j = Math.floor(y / cell), fx = x / cell - i, fy = y / cell - j;
    const top = hash(i, j) + (hash(i + 1, j) - hash(i, j)) * fx, bottom = hash(i, j + 1) + (hash(i + 1, j + 1) - hash(i, j + 1)) * fx;
    return top + (bottom - top) * fy - 0.5;
  };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let best = Infinity, red = 0, green = 0, blue = 0;
    for (const [ox, oy] of [[-r, -r], [0, -r], [-r, 0], [0, 0]]) {
      let n = 0, sr = 0, sg = 0, sb = 0, sl = 0, sq = 0;
      for (let j = Math.max(0, y + oy); j <= Math.min(h - 1, y + oy + r); j++) for (let i = Math.max(0, x + ox); i <= Math.min(w - 1, x + ox + r); i++) {
        const p = (j * w + i) * 4;
        const l = (src[p] + src[p + 1] + src[p + 2]) / 3;
        sr += src[p]; sg += src[p + 1]; sb += src[p + 2]; sl += l; sq += l * l; n++;
      }
      const spread = sq / n - (sl / n) ** 2;
      if (spread < best) { best = spread; red = sr / n; green = sg / n; blue = sb / n; }
    }
    const edge = Math.abs(lum(x + 2, y) - lum(x - 2, y)) + Math.abs(lum(x, y + 2) - lum(x, y - 2));
    const line = 1 - Math.min(0.34, Math.max(0, edge - 28) / 260);
    const wash = blot(x, y, 26) * 30 + blot(x, y, 7) * 12 + (hash(x, y) - 0.5) * 9;
    const grey = (red + green + blue) / 3;
    const p = (y * w + x) * 4;
    // Warna dicampur ke kertas krem agar ringan seperti cat air.
    [red, green, blue].forEach((v, i) => { out[p + i] = ((grey + (v - grey) * 1.12) * 0.86 + [255, 244, 232][i] * 0.14) * line + wash; });
  }
  g.putImageData(image, 0, 0);
}

/** Buang latar polos (mis. pas foto biru/merah) dengan isian dari tepi atas dan samping. */
const keyed = new Map<string, HTMLCanvasElement>();
function removeBackdrop(img: Img) {
  let c = keyed.get(img.src);
  if (c) return c;
  c = document.createElement("canvas");
  c.width = img.width;
  c.height = img.height;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(img, 0, 0);
  keyed.set(img.src, c);
  if (keyed.size > 4) keyed.delete(keyed.keys().next().value!);
  const { width: w, height: h } = c;
  const image = g.getImageData(0, 0, w, h);
  const d = image.data;
  const dist = (p: number, q: number[]) => Math.abs(d[p] - q[0]) + Math.abs(d[p + 1] - q[1]) + Math.abs(d[p + 2] - q[2]);
  const at = (x: number, y: number) => { const p = (y * w + x) * 4; return [d[p], d[p + 1], d[p + 2]]; };
  const bg = at(2, 2);
  // Latar hanya dibuang bila kedua sudut atas masih senada (gradasi studio boleh).
  if (dist((2 * w + w - 3) * 4, bg) > 140) return c;
  // Latar studio bergradasi: warna acuan tiap baris diambil dari tepi kiri dan kanan.
  const rows = Array.from({ length: h }, (_, y) => [at(2, y), at(w - 3, y)]);
  const seen = new Uint8Array(w * h);
  const stack: number[] = [];
  for (let x = 0; x < w; x++) stack.push(x);
  for (let y = 0; y < h; y++) stack.push(y * w, y * w + w - 1);
  while (stack.length) {
    const i = stack.pop()!;
    if (seen[i]) continue;
    seen[i] = 1;
    const [left, right] = rows[Math.floor(i / w)], t = (i % w) / w;
    if (dist(i * 4, left.map((v, n) => v + (right[n] - v) * t)) > 80) continue;
    d[i * 4 + 3] = 0;
    if (i % w > 0) stack.push(i - 1);
    if (i % w < w - 1) stack.push(i + 1);
    if (i >= w) stack.push(i - w);
    if (i < w * (h - 1)) stack.push(i + w);
  }
  g.putImageData(image, 0, 0);
  return c;
}

/** Potong kepala dari foto menjadi oval bertepi lembut. */
async function cutHead(head: Head, ratio: number) {
  const img = await load(head.photo);
  const c = document.createElement("canvas");
  c.width = 240;
  c.height = Math.round(240 * ratio);
  const g = c.getContext("2d", { willReadFrequently: true })!;
  const w = img.width / head.zoom, h = w * ratio;
  g.drawImage(removeBackdrop(img), head.x * img.width - w / 2, head.y * img.height - h / 2, w, h, 0, 0, c.width, c.height);
  // Sisa latar atau kain ungu di sekitar wajah dibuang; warna kulit tidak terkena.
  const cut = g.getImageData(0, 0, c.width, c.height);
  for (let i = 0; i < cut.data.length; i += 4) {
    const [r, green, b] = [cut.data[i], cut.data[i + 1], cut.data[i + 2]];
    if (b - green > 32 && r - green > 8) cut.data[i + 3] = 0;
  }
  g.putImageData(cut, 0, 0);
  paint(g, c.width, c.height, 4);
  g.globalCompositeOperation = "destination-in";
  g.translate(c.width / 2, c.height / 2);
  g.scale(c.width / 2, c.height / 2);
  const mask = g.createRadialGradient(0, 0, 0.9, 0, 0, 1);
  mask.addColorStop(0, "#000");
  mask.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = mask;
  g.fillRect(-1, -1, 2, 2);
  return c;
}

/** Warna kulit dari wajah hasil potongan (dahi sampai pipi), agar leher dan tangan senada. */
function skinTone(face: Layer) {
  const g = face.getContext("2d", { willReadFrequently: true })!;
  const d = g.getImageData(face.width * 0.3, face.height * 0.35, face.width * 0.4, face.height * 0.35).data;
  const pixels: number[][] = [];
  for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 250) pixels.push([d[i], d[i + 1], d[i + 2]]);
  if (!pixels.length) return null;
  // Nilai tengah tidak terganggu alis, mata, gigi, atau kilap.
  pixels.sort((a, b) => a[0] + a[1] + a[2] - b[0] - b[1] - b[2]);
  return `#${pixels[pixels.length >> 1].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

/** Ilustrasi pasangan, dengan foto kepala bila ada. */
async function coupleLayer(c: SceneConfig, k: number): Promise<Layer> {
  const { groomHead, brideHead } = c.couple;
  // Kepala pria mencakup rambut, jadi ovalnya lebih besar; wanita cukup wajah di dalam hijab.
  const heads = await Promise.all(([[groomHead, art.headsFor(c.couple).groom, 1.02, 1.12, 1], [brideHead, art.headsFor(c.couple).bride, 1.02, 1.06, 0]] as const)
    .filter(([head]) => head.photo)
    .map(async ([head, spot, sx, sy, up]) => {
      const w = spot.rx * 2 * sx, h = spot.ry * 2 * sy;
      return { spot, w, h, up, face: await cutHead(head, h / w) };
    }));
  const skin = heads.length ? skinTone(heads[0].face) : null;
  // Wajah butuh ketajaman lebih.
  const body = await raster(art.couple(skin ? { ...c.couple, skin } : c.couple), heads.length ? k * 1.8 : k);
  if (!heads.length) return body;
  const hats = await raster(art.headwear(c.couple), k * 1.8);
  const out = document.createElement("canvas");
  out.width = body.width;
  out.height = body.height;
  const g = out.getContext("2d")!;
  g.drawImage(body, 0, 0);
  const scale = body.width / art.COUPLE_BOX.w;
  for (const { spot, w, h, up, face } of heads) {
    g.save();
    g.scale(scale, scale);
    g.translate(spot.x, spot.y - up);
    g.rotate((spot.rot * Math.PI) / 180);
    g.drawImage(face, -w / 2, -h / 2, w, h);
    g.restore();
  }
  // Penutup kepala hanya untuk pihak yang memakai foto; yang lain sudah tergambar di badan.
  for (const [has, x, w] of [[groomHead.photo, 0, 236], [brideHead.photo, 236, 264]] as const) {
    if (has) g.drawImage(hats, x * scale, 0, w * scale, 260 * scale, x * scale, 0, w * scale, 260 * scale);
  }
  return out;
}

/** `k` = ketajaman lapisan; thumbnail memakai nilai kecil. */
export async function loadAssets(c: SceneConfig, k = 1.2): Promise<Assets> {
  const svg = (s: string) => raster(s, k);
  const [sky, backdrop, ground, archFar, archNear, fore, couple, photo, custom, props] = await Promise.all([
    svg(art.sky(c)), svg(art.backdrop(c)), svg(art.ground(c)), svg(art.arch(c, 101)), svg(art.arch(c, 202)), svg(art.foreground(c)), coupleLayer(c, k),
    c.couple.photo ? load(c.couple.photo) : null,
    c.customBackground ? load(c.customBackground) : null,
    Promise.all([...new Set(c.props.map((p) => p.kind))].map(async (kind) => [kind, await svg(art.prop(kind, c))] as const)),
  ]);
  return { sky, backdrop, ground, archFar, archNear, fore, couple, photo, photoHasAlpha: photo ? hasAlpha(photo) : false, custom, props: new Map(props) };
}

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t); };
export const span = (t: number, a: number, b: number) => ease((t - a) / (b - a));

/** Perbesaran sebuah lapisan sejauh `depth` saat kamera sudah maju `cam`. */
const zoom = (depth: number, cam: number) => depth / Math.max(0.05, depth - cam);

function layer(g: CanvasRenderingContext2D, img: CanvasImageSource, scale: number, alpha = 1, dy = 0) {
  if (alpha <= 0.01) return;
  g.save();
  g.globalAlpha = alpha;
  g.translate(VANISH.x, VANISH.y + dy);
  g.scale(scale, scale);
  g.drawImage(img, -VANISH.x, -VANISH.y, W, H);
  g.restore();
}

export function coupleRect(c: SceneConfig, a: Assets) {
  const k = c.couple;
  if (a.photo) {
    const h = 640 * k.scale, w = h * (a.photo.width / a.photo.height);
    return { x: k.x - w / 2, y: k.y - h, w, h };
  }
  const b = art.COUPLE_BOX;
  return { x: k.x - b.ax * k.scale, y: k.y - b.ay * k.scale, w: b.w * k.scale, h: b.h * k.scale };
}
export const propRect = (p: SceneConfig["props"][number]) => {
  const b = art.PROP_BOX;
  return { x: p.x - b.ax * p.scale, y: p.y - b.ay * p.scale, w: b.w * p.scale, h: b.h * p.scale };
};

export function drawCouple(g: CanvasRenderingContext2D, c: SceneConfig, a: Assets) {
  const r = coupleRect(c, a);
  if (!a.photo) return g.drawImage(a.couple, r.x, r.y, r.w, r.h);
  g.save();
  if (!a.photoHasAlpha) {
    // Foto biasa (berlatar) ditampilkan dalam bingkai lengkung.
    g.beginPath();
    g.moveTo(r.x, r.y + r.h);
    g.lineTo(r.x, r.y + r.w / 2);
    g.arc(r.x + r.w / 2, r.y + r.w / 2, r.w / 2, Math.PI, 0);
    g.lineTo(r.x + r.w, r.y + r.h);
    g.closePath();
    g.lineWidth = 16;
    g.strokeStyle = c.palette.accent;
    g.stroke();
    g.clip();
  }
  g.drawImage(a.photo, r.x, r.y, r.w, r.h);
  g.restore();
}

function drawProps(g: CanvasRenderingContext2D, c: SceneConfig, a: Assets, front: boolean) {
  for (const p of [...c.props].sort((m, n) => m.y - n.y)) {
    if (p.y > c.couple.y !== front) continue;
    const img = a.props.get(p.kind);
    if (!img) continue;
    const r = propRect(p);
    g.save();
    if (p.flip) { g.translate(p.x * 2, 0); g.scale(-1, 1); }
    g.drawImage(img, r.x, r.y, r.w, r.h);
    g.restore();
  }
}

function particles(g: CanvasRenderingContext2D, c: SceneConfig, t: number) {
  if (c.particle === "none") return;
  for (let i = 0; i < 38; i++) {
    const seed = Math.sin(i * 91.7) * 43758.5;
    const r = seed - Math.floor(seed);
    const speed = c.particle === "stars" ? 8 : 55 + r * 70;
    const x = ((r * 1900 + Math.sin(t * 0.8 + i) * 40) % W + W) % W;
    const y = (i * 137 + t * speed) % (H + 40) - 20;
    g.save();
    g.translate(x, y);
    g.rotate(t * (0.6 + r) + i);
    if (c.particle === "petals" || c.particle === "leaves") {
      g.fillStyle = c.particle === "petals" ? c.palette.flower : c.palette.leaf;
      g.globalAlpha = 0.8;
      g.beginPath();
      g.ellipse(0, 0, 7 + r * 7, 4 + r * 3, 0, 0, Math.PI * 2);
      g.fill();
    } else {
      g.fillStyle = c.particle === "snow" ? "#ffffff" : "#ffeaa8";
      g.globalAlpha = c.particle === "stars" ? 0.35 + 0.65 * Math.abs(Math.sin(t * 1.6 + i)) : 0.85;
      g.shadowColor = g.fillStyle;
      g.shadowBlur = 12;
      g.beginPath();
      g.arc(0, 0, 2.5 + r * 3.5, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  }
}

export function formatDate(iso: string) {
  return new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
}

export function drawTitle(g: CanvasRenderingContext2D, c: SceneConfig, fonts: Fonts, alpha: number, lift: number) {
  if (alpha <= 0.01) return;
  g.save();
  g.globalAlpha = alpha;
  const halo = g.createRadialGradient(450, 400 + lift, 40, 450, 400 + lift, 430);
  halo.addColorStop(0, `${c.palette.veil}f2`);
  halo.addColorStop(0.6, `${c.palette.veil}b0`);
  halo.addColorStop(1, `${c.palette.veil}00`);
  g.fillStyle = halo;
  g.fillRect(0, lift, W, 850);
  g.textAlign = "center";
  g.fillStyle = c.palette.ink;
  const line = (text: string, y: number, font: string, spacing = 0) => {
    g.font = font;
    g.letterSpacing = `${spacing}px`;
    g.fillText(text, 450 + spacing / 2, y + lift, 800);
  };
  line(c.headline, 300, `400 112px ${fonts.script}`);
  line(c.subline, 385, `500 36px ${fonts.serif}`, 8);
  line(`${c.bride} & ${c.groom}`, 500, `400 98px ${fonts.script}`);
  line(formatDate(c.date).toUpperCase(), 575, `500 24px ${fonts.sans}`, 5);
  g.letterSpacing = "0px";
  g.restore();
}

/**
 * Menggambar satu frame pada waktu t (detik). `still` dipakai studio dan thumbnail:
 * kamera diam sehingga posisi benda sama persis dengan yang digeser pengguna.
 */
export function drawScene(g: CanvasRenderingContext2D, c: SceneConfig, a: Assets, fonts: Fonts, t: number, opts: { still?: boolean; selected?: Target | null } = {}) {
  const scale = g.canvas.width / W;
  g.setTransform(scale, 0, 0, scale, 0, 0);
  g.clearRect(0, 0, W, H);
  const still = !!opts.still;

  // Alur: judul di langit -> turun -> menembus gapura -> mendekati pengantin -> judul lagi.
  const tilt = still ? 0 : (1 - span(t, 1.8, 4.2)) * 520;
  const cam = still ? 0 : span(t, 3.6, 11.5);
  const near = still ? 0 : span(t, 11, 13.5);

  if (a.custom) {
    const s = Math.max(W / a.custom.width, H / a.custom.height);
    const w = a.custom.width * s, h = a.custom.height * s;
    // Lukisan ikut turun dan mendekat pelan supaya kamera terasa bergerak.
    g.save();
    g.translate(VANISH.x, VANISH.y);
    const drop = tilt * 0.3;
    // Zoom minimal agar tepi atas tidak kosong saat lukisan digeser turun.
    const k = Math.max(1 + 0.16 * cam + 0.04 * near, VANISH.y / (VANISH.y - drop));
    g.scale(k, k);
    g.translate(-VANISH.x, -VANISH.y);
    g.drawImage(a.custom, (W - w) / 2, (H - h) / 2 + drop, w, h);
    g.restore();
  } else {
    layer(g, a.sky, zoom(9, cam), 1, tilt * 0.2);
    layer(g, a.backdrop, zoom(5, cam), 1, tilt * 0.55);
    layer(g, a.ground, zoom(4, cam), 1, tilt * 0.75);
  }

  // Panggung: benda dan pengantin satu lapisan.
  // Pengantin mulai kecil di ujung lorong, lalu pas di ukuran rancangan studio.
  const stage = still ? 1 : (0.46 + 0.54 * cam) * (1 + near * 0.12);
  g.save();
  g.translate(VANISH.x, VANISH.y + tilt * 0.9);
  g.scale(stage, stage);
  g.translate(-VANISH.x, -VANISH.y - near * 30);
  drawProps(g, c, a, false);
  drawCouple(g, c, a);
  drawProps(g, c, a, true);
  if (opts.selected) {
    const sel = opts.selected;
    const p = sel.type === "prop" ? c.props.find((x) => x.id === sel.id) : null;
    const r = sel.type === "couple" ? coupleRect(c, a) : p ? propRect(p) : null;
    if (r) {
      g.setLineDash([16, 12]);
      g.lineWidth = 6;
      g.strokeStyle = "#8a1fb5";
      g.strokeRect(r.x, r.y, r.w, r.h);
    }
  }
  g.restore();

  // Dua gapura dilewati kamera, memudar sebelum menutupi layar.
  if (still) {
    layer(g, a.archFar, 1);
  } else {
    const gate = (img: CanvasImageSource, depth: number) => {
      const s = zoom(depth, cam);
      // Muncul pelan saat kamera turun, agar tepi atas lapisan tidak terlihat sebagai garis.
      layer(g, img, s, (1 - clamp((s - 1.7) / 1.4)) * span(t, 2.2, 4), tilt);
    };
    // Gapura jauh berakhir sebagai bingkai pengantin.
    layer(g, a.archFar, 0.56 + 0.44 * span(t, 5, 11.5), span(t, 2, 4), tilt);
    gate(a.archNear, 1.15);
    layer(g, a.fore, zoom(0.9, cam), (1 - clamp(cam * 2.2)) * span(t, 2.2, 4), tilt);
  }

  // Cahaya hangat lembut seperti sapuan kuas basah.
  const glow = g.createRadialGradient(450, 760, 80, 450, 760, 900);
  glow.addColorStop(0, "rgba(255,244,214,0.10)");
  glow.addColorStop(0.55, "rgba(255,244,214,0.02)");
  glow.addColorStop(1, "rgba(60,30,40,0.14)");
  g.fillStyle = glow;
  g.fillRect(0, 0, 900, 1600);

  particles(g, c, still ? 3 : t);

  if (still) drawTitle(g, c, fonts, 1, -120);
  else {
    drawTitle(g, c, fonts, span(t, 0.2, 1.4) * (1 - span(t, 4, 5.2)), tilt * 0.1);
    drawTitle(g, c, fonts, span(t, 12.4, 14), -110);
  }
}
