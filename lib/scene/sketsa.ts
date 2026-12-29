// Gaya "sketsa hangat": gradasi lembut bertekstur butiran, daun dan bunga, pasangan berhadapan. Gambar asli buatan sendiri.
import type { Couple, SceneConfig } from "./config";

const rng = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const n = (v: number) => Math.round(v * 10) / 10;

/** Pembungkus SVG dengan butiran halus, pengganti efek cat air. */
export function grainy(body: string, w = 900, h = 1600) {
  const dots = (seed: number, [r, g, b]: number[], gain: number, cut: number, name: string) =>
    `<feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="2" seed="${seed}" result="${name}n"/><feColorMatrix in="${name}n" type="matrix" values="0 0 0 0 ${r} 0 0 0 0 ${g} 0 0 0 0 ${b} ${gain} 0 0 0 ${cut}" result="${name}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs><filter id="gr" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">`
    + `${dots(4, [0.35, 0.18, 0.12], 1.1, -0.45, "d")}<feComposite in="d" in2="SourceGraphic" operator="atop" result="a"/>`
    + `${dots(19, [1, 0.97, 0.9], 1.1, -0.48, "l")}<feComposite in="l" in2="a" operator="atop"/></filter></defs><g filter="url(#gr)">${body}</g></svg>`;
}

const gradient = (id: string, from: string, to: string, x2 = 1, y2 = 1) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient>`;

export function damask(c: SceneConfig) {
  const { sky1, sky2, veil } = c.palette;
  const motif = `<path d="M60 8C74 30 96 34 96 56C96 72 78 74 70 66C76 86 68 100 60 112C52 100 44 86 50 66C42 74 24 72 24 56C24 34 46 30 60 8Z" fill="${veil}" opacity=".13"/><circle cx="60" cy="126" r="6" fill="${veil}" opacity=".13"/><circle cx="0" cy="70" r="10" fill="${veil}" opacity=".09"/><circle cx="120" cy="70" r="10" fill="${veil}" opacity=".09"/>`;
  return grainy(`<defs>${gradient("bg", sky1, sky2, 0, 1)}<pattern id="dm" width="120" height="140" patternUnits="userSpaceOnUse">${motif}</pattern></defs><rect width="900" height="1600" fill="url(#bg)"/><rect width="900" height="1600" fill="url(#dm)"/>`);
}

export function panel(c: SceneConfig) {
  const { wall, far } = c.palette;
  const r = rng(41);
  let out = `<defs>${gradient("pn", wall, far)}</defs><path d="M150 640H716V672H752V1420H722V1452H150V1424H122V668H150Z" fill="url(#pn)"/>`;
  for (let i = 0; i < 26; i++) out += `<circle cx="${n(r() * 900)}" cy="${n(560 + r() * 900)}" r="${n(22 + r() * 70)}" fill="${i % 5 ? "#fff3df" : "#bfe0cf"}" opacity="${n(0.1 + r() * 0.14)}"/>`;
  return grainy(out);
}

/** Ranting berdaun yang melengkung mengikuti titik awal, kendali, dan ujung. */
function branch(x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, size: number, seed: number) {
  const r = rng(seed);
  let out = `<path d="M${x0} ${y0}Q${cx} ${cy} ${x1} ${y1}" stroke="#6b5a35" stroke-width="4" fill="none"/>`;
  for (let i = 1; i <= 9; i++) {
    const t = i / 9.3, u = 1 - t;
    const x = u * u * x0 + 2 * u * t * cx + t * t * x1, y = u * u * y0 + 2 * u * t * cy + t * t * y1;
    const angle = (Math.atan2(2 * u * (cy - y0) + 2 * t * (y1 - cy), 2 * u * (cx - x0) + 2 * t * (x1 - cx)) * 180) / Math.PI;
    for (const side of [-1, 1]) {
      const len = size * (0.7 + r() * 0.5) * (1 - t * 0.35);
      out += `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(angle + side * (38 + r() * 14))})"><path d="M0 0Q${n(len * 0.5)} ${n(-len * 0.34)} ${n(len)} 0Q${n(len * 0.5)} ${n(len * 0.34)} 0 0" fill="url(#${r() > 0.5 ? "leaf" : "leaf2"})"/><path d="M0 0H${n(len * 0.85)}" stroke="#e7d9ae" stroke-width="1.5" opacity=".7"/></g>`;
    }
  }
  return out;
}

const flower = (x: number, y: number, s: number) => `<g transform="translate(${x} ${y})">${[-70, -35, 0, 35, 70].map((a) => `<path transform="rotate(${a}) scale(${s})" d="M0 20C-46 0 -44 -66 0 -74C44 -66 46 0 0 20Z" fill="url(#petal)" stroke="#f4cdb4" stroke-width="1.5"/>`).join("")}<ellipse cy="${n(14 * s)}" rx="${n(26 * s)}" ry="${n(14 * s)}" fill="#a9503a"/></g>`;
const bud = (x: number, y: number, a: number) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 40V0" stroke="#6b5a35" stroke-width="3"/><path d="M-16 0C-18 -30 18 -30 16 0Q0 16 -16 0Z" fill="url(#petal)"/><path d="M-16 0Q0 -8 16 0Q0 20 -16 0Z" fill="#7d8a55"/></g>`;
const botanicalDefs = (c: SceneConfig) => `<defs>${gradient("leaf", c.palette.leaf, "#c9a86a")}${gradient("leaf2", "#5f6e48", c.palette.leaf)}${gradient("petal", c.palette.flower2, c.palette.flower, 0, 1)}</defs>`;

/** Bingkai daun kiri dan kanan; tengahnya kosong. */
export function wreath(c: SceneConfig, seed: number) {
  let out = botanicalDefs(c);
  out += branch(150, 1180, -30, 920, 150, 640, 84, seed) + branch(110, 1330, 0, 1120, 30, 930, 70, seed + 1) + branch(130, 900, 100, 700, 250, 560, 66, seed + 2);
  out += branch(750, 1420, 960, 1180, 780, 900, 82, seed + 3) + branch(780, 1100, 900, 900, 830, 700, 70, seed + 4);
  out += bud(92, 1010, -25) + bud(70, 1185, -50) + bud(120, 1240, -10) + bud(820, 1010, 30) + bud(795, 870, 15);
  // Rumpun bunga juga menempel di bingkai agar tetap terlihat di adegan penutup.
  out += bloomShapes();
  return grainy(out);
}

export function blooms(c: SceneConfig) {
  return grainy(botanicalDefs(c) + bloomShapes());
}

function bloomShapes() {
  let out = "";
  out += branch(560, 1500, 380, 1560, 250, 1400, 70, 81) + branch(640, 1500, 800, 1580, 880, 1380, 66, 82) + branch(600, 1480, 470, 1420, 420, 1320, 52, 83);
  out += bud(430, 1400, -30) + bud(470, 1360, 5) + bud(820, 1420, 40) + flower(720, 1430, 1.5) + flower(610, 1500, 1.15) + flower(830, 1540, 1);
  return out;
}

type Spot = { x: number; y: number; rot: number };
type Mix = (a: string, b: string, t: number) => string;
const gold = "#d9a748";

/** Wajah menghadap depan, mata terpejam tersenyum. */
function face({ x, y, rot }: Spot, k: Couple, mix: Mix, woman: boolean) {
  const lo = mix(k.skin, "#9c4a34", 0.3), line = "#4a2a1e";
  const shape = woman
    ? "M-29 -8C-29 -48 29 -48 29 -8C28 18 14 37 0 39C-14 37 -28 18 -29 -8Z"
    : "M-33 -10C-33 -52 33 -52 33 -10C33 14 24 34 9 43Q0 47 -9 43C-24 34 -33 14 -33 -10Z";
  let out = `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="${shape}" fill="url(#sk)"/>`;
  if (!woman) out += `<ellipse cx="-34" cy="2" rx="6" ry="11" fill="url(#sk)"/><ellipse cx="34" cy="2" rx="6" ry="11" fill="url(#sk)"/>`;
  for (const s of [-1, 1]) {
    out += `<path d="M${s * 5} -12Q${s * 15} -${woman ? 20 : 19} ${s * 25} -13" stroke="${line}" stroke-width="${woman ? 2.5 : 4}" fill="none" stroke-linecap="round"/>`;
    out += `<path d="M${s * 6} -1Q${s * 14} 6 ${s * 22} -1" stroke="${line}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    if (woman) out += `<path d="M${s * 20} 1l${s * 5} 3M${s * 16} 3l${s * 3} 4" stroke="${line}" stroke-width="1.8" stroke-linecap="round"/>`;
    out += `<ellipse cx="${s * 18}" cy="12" rx="10" ry="7" fill="#e8705f" opacity=".35"/>`;
  }
  out += `<path d="M1 -2Q-1 9 -5 13Q0 17 6 13" stroke="${lo}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
  out += woman
    ? `<path d="M-11 23Q-4 19 0 22Q4 19 11 23Q0 34 -11 23Z" fill="#bd4f45"/>`
    : `<path d="M-12 24Q0 33 12 24" stroke="#a8493f" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
  return out + "</g>";
}

/** Rambut sisir samping bervolume dengan jambul bergelombang. */
function hair({ x, y, rot }: Spot) {
  let out = `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M-36 6C-48 -32 -40 -62 -14 -70C2 -86 40 -80 50 -58C58 -48 50 -40 44 -40C46 -26 40 -8 35 2C34 -20 26 -30 20 -34C4 -24 -16 -26 -24 -36C-30 -24 -34 -10 -36 6Z" fill="url(#hr)"/>`;
  out += `<path d="M-24 -38C-14 -66 18 -78 46 -56C24 -66 2 -58 -8 -36Z" fill="#8a4630" opacity=".8"/>`;
  for (const [d, c] of [["M-22 -44C-8 -68 22 -74 40 -60", "#c97e58"], ["M-14 -40C0 -60 22 -66 44 -52", "#b86a46"], ["M-2 -36C10 -50 28 -54 42 -46", "#c97e58"], ["M-30 -30C-30 -48 -20 -60 -8 -66", "#a85c3e"], ["M6 -74C24 -78 38 -70 46 -60", "#3a1d12"], ["M-34 -12C-36 -26 -32 -36 -28 -42", "#3a1d12"]]) out += `<path d="${d}" stroke="${c}" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".85"/>`;
  return out + "</g>";
}

/** Hiasan kepala wanita: rantai dahi, rumpun bunga merah, dan untaian manik. */
export function sketsaCrown({ x, y, rot }: Spot) {
  let out = `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M-30 -30Q0 -46 30 -30" stroke="${gold}" stroke-width="3" fill="none"/>`;
  for (let i = -2; i <= 2; i++) out += `<circle cx="${i * 9}" cy="${n(-34 + Math.abs(i) * 1.6 - (i ? 0 : 3))}" r="${i ? 2.6 : 5}" fill="${gold}"/>`;
  for (const [dx, len] of [[34, 8], [44, 10], [53, 8]]) for (let i = 0; i < len; i++) out += `<circle cx="${n(dx + i * 1.6)}" cy="${-30 + i * 12}" r="${i === len - 1 ? 4.5 : 3}" fill="${gold}"/>`;
  for (const [a, b] of [[10, -62], [52, -30], [46, -58]]) out += `<path transform="translate(${a} ${b}) rotate(${a - 20})" d="M0 0Q12 -12 30 -2Q14 10 0 0" fill="#7d8a55"/>`;
  for (const [dx, dy, s] of [[24, -46, 1.15], [42, -34, 0.95], [8, -52, 0.75]]) out += `<g transform="translate(${dx} ${dy}) scale(${s})">${[0, 72, 144, 216, 288].map((a) => `<ellipse transform="rotate(${a})" cy="-10" rx="10" ry="12" fill="#c4503c"/>`).join("")}${[36, 108, 180, 252, 324].map((a) => `<ellipse transform="rotate(${a})" cy="-6" rx="6" ry="8" fill="#e27a5c"/>`).join("")}<circle r="5" fill="#f2c46a"/></g>`;
  return out + "</g>";
}

/** Pasangan menghadap depan. Kanvas 500x720; letak wajah sama dengan pose berdiri agar foto kepala pas. */
export function sketsaCouple(k: Couple, mix: Mix, heads: { groom: Spot; bride: Spot }, veil = "") {
  const hasGroom = !!k.groomHead.photo, hasBride = !!k.brideHead.photo;
  const { groom: g, bride: b } = heads;
  const skinLo = mix(k.skin, "#9c4a34", 0.22), suitHi = mix(k.suit, "#ffffff", 0.32), suitLo = mix(k.suit, "#2a2018", 0.34);
  const dressLo = mix(k.dress, "#6f9a8c", 0.32), hijabLo = mix(k.hijab, "#7d8f88", 0.3);
  let out = `<defs>${gradient("sk", k.skin, skinLo)}${gradient("su", suitHi, suitLo)}${gradient("dr", k.dress, dressLo, 0, 1)}${gradient("hj", k.hijab, hijabLo)}${gradient("hr", "#a0563a", "#3f2016")}</defs>`;
  out += `<ellipse cx="270" cy="696" rx="200" ry="14" fill="#5a3a20" opacity=".22"/>`;
  // Cadar panjang menjuntai di belakang
  out += `<g transform="translate(304 0) scale(.84 1) translate(-304 0)">`;
  out += `<path d="M300 112C400 130 384 280 424 390C452 470 470 540 448 650C410 560 380 500 344 420C320 340 290 250 290 180Z" fill="url(#hj)" opacity=".88"/><path d="M338 190C368 300 420 420 444 600M322 240C340 330 390 440 430 560" stroke="${hijabLo}" stroke-width="3" fill="none" opacity=".6"/>`;
  out += "</g>";
  // Pengantin pria
  out += `<path d="M122 440L116 690H160L178 520L192 690H236L232 440Z" fill="url(#su)"/><path d="M178 470V520" stroke="${suitLo}" stroke-width="3"/><ellipse cx="138" cy="693" rx="28" ry="9" fill="#33241c"/><ellipse cx="216" cy="693" rx="28" ry="9" fill="#33241c"/>`;
  out += `<rect x="164" y="136" width="28" height="48" fill="url(#sk)"/><path d="M164 168C132 178 104 188 100 224C94 300 112 400 116 466Q178 492 250 466C254 390 272 310 260 232C254 190 222 176 192 168Q178 182 164 168Z" fill="url(#su)"/>`;
  out += `<path d="M162 166Q178 184 194 166L198 190Q178 204 158 190Z" fill="${suitHi}" stroke="${suitLo}" stroke-width="2.5"/><path d="M178 196V466" stroke="${suitLo}" stroke-width="3"/>${[220, 252, 284, 316, 348].map((y) => `<circle cx="186" cy="${y}" r="4" fill="${gold}"/>`).join("")}<path d="M132 250h30" stroke="${suitLo}" stroke-width="3"/>`;
  out += `<path d="M108 214C86 290 92 380 100 450L132 454C132 380 134 320 150 264" fill="url(#su)" stroke="${suitLo}" stroke-width="2"/><path d="M100 448q16-6 32 4q2 26-14 32q-20 0-18-36Z" fill="url(#sk)"/>`;
  if (!hasGroom) out += face(g, k, mix, false) + hair(g);
  // Pengantin wanita: rok berlipit, badan, hijab, wajah
  out += `<g transform="translate(304 0) scale(.84 1) translate(-304 0)">`;
  out += `<path d="M268 372C246 480 200 590 146 686Q300 734 462 682C414 580 370 480 340 372Z" fill="url(#dr)"/>`;
  for (const [x1, x2] of [[278, 188], [290, 244], [304, 304], [318, 364], [328, 420]]) out += `<path d="M${x1} 376Q${n((x1 + x2) / 2 - 6)} 540 ${x2} 702" stroke="${dressLo}" stroke-width="7" fill="none" opacity=".55"/><path d="M${x1 + 7} 380Q${n((x1 + x2) / 2 + 8)} 540 ${x2 + 24} 704" stroke="#ffffff" stroke-width="5" fill="none" opacity=".6"/>`;
  out += "</g>";
  out += `<path d="M262 228Q292 206 340 222Q372 252 356 318L344 378Q306 396 268 374Q270 340 258 304Q248 252 262 228Z" fill="url(#dr)"/><path d="M268 372q38 18 76 0" stroke="${gold}" stroke-width="5" fill="none"/>`;
  out += `<path d="M274 98C236 104 224 140 232 178C236 210 224 244 206 270Q254 276 284 240Q316 282 374 270C350 232 348 196 344 152C338 110 312 92 274 98Z" fill="url(#hj)"/><path d="M240 196Q250 232 232 262M326 200Q334 238 360 262" stroke="${hijabLo}" stroke-width="3" fill="none"/>`;
  out += hasBride ? `<g transform="rotate(${b.rot} ${b.x} ${b.y})"><ellipse cx="${b.x}" cy="${b.y}" rx="33" ry="42" fill="${hijabLo}"/></g>` : face(b, k, mix, true);
  out += `<g transform="translate(${b.x} ${b.y}) rotate(${b.rot})"><path d="M-32 -14C-28 -46 28 -48 33 -12C20 -28 6 -34 -4 -34C-18 -32 -26 -26 -32 -14Z" fill="url(#hj)"/></g>`;
  if (!hasBride) out += veil + sketsaCrown(b);
  // Lengan pria di pinggang, tangan wanita di dada pria
  out += `<path d="M250 250C262 330 290 356 350 340L356 366Q286 396 248 356Q226 320 226 270Z" fill="url(#su)" stroke="${suitLo}" stroke-width="2"/><path d="M350 338q24-4 30 12q-14 18-28 14Z" fill="url(#sk)"/>`;
  out += `<path d="M350 250C360 310 322 348 270 330L212 290L226 264L278 296Q316 304 320 248Z" fill="url(#dr)" stroke="${dressLo}" stroke-width="2.5"/><path d="M216 292C200 284 188 268 186 250Q194 246 200 262L200 244Q209 242 210 262L217 250Q226 252 219 270L228 266Q232 276 220 284Z" fill="url(#sk)"/>`;
  for (const [x, y] of [[232, 279], [243, 286], [255, 293]]) out += `<circle cx="${x}" cy="${y}" r="3.5" fill="${gold}"/>`;
  return grainy(out, 500, 720);
}
