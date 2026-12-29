// Seluruh ilustrasi dibuat dari kode (SVG), jadi warnanya bisa diganti bebas.
import type { Couple, Flora, PropKind, SceneConfig } from "./config";
import { blooms, damask, grainy, panel, sketsaCouple, sketsaCrown, wreath } from "./sketsa";

export const WORLD = { w: 900, h: 1600 } as const;

/** Efek cat air: tepi bergelombang, sapuan terang-gelap, dan serat kertas. `warp` = kekuatan gelombang. */
function watercolor(warp: number) {
  const noise = (freq: string, seed: number, name: string) => `<feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="4" seed="${seed}" result="${name}"/>`;
  const tint = (from: string, rgb: string, gain: number, cut: number, name: string) => `<feColorMatrix in="${from}" type="matrix" values="0 0 0 0 ${rgb.split(" ")[0]} 0 0 0 0 ${rgb.split(" ")[1]} 0 0 0 0 ${rgb.split(" ")[2]} ${gain} 0 0 0 ${cut}" result="${name}"/>`;
  return `<filter id="wc" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">${noise("0.03", 3, "w")}<feDisplacementMap in="SourceGraphic" in2="w" scale="${warp}" xChannelSelector="R" yChannelSelector="G" result="d"/>`
    + noise("0.008 0.014", 8, "a") + tint("a", "1 0.97 0.9", 0.4, -0.18, "light") + `<feComposite in="light" in2="d" operator="atop" result="l"/>`
    + noise("0.018 0.011", 21, "b") + tint("b", "0.45 0.28 0.3", 0.45, -0.21, "shade") + `<feComposite in="shade" in2="l" operator="atop" result="s"/>`
    + noise("0.45", 5, "c") + tint("c", "0.35 0.25 0.18", 0.28, -0.12, "grain") + `<feComposite in="grain" in2="s" operator="atop"/></filter>`;
}

export const wrap = (body: string, w: number = WORLD.w, h: number = WORLD.h, warp = 9) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>${watercolor(warp)}</defs><g filter="url(#wc)">${body}</g></svg>`;

const rng = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const r1 = (n: number) => Math.round(n * 10) / 10;

export function mix(a: string, b: string, t: number) {
  const p = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const x = p(a), y = p(b);
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("")}`;
}

function bloom(x: number, y: number, s: number, flora: Flora, color: string, r: () => number) {
  const rot = Math.floor(r() * 360);
  const at = `transform="translate(${r1(x)} ${r1(y)}) rotate(${rot})"`;
  const light = mix(color, "#ffffff", 0.35), deep = mix(color, "#5a2030", 0.22);
  if (flora === "leaves") return `<g ${at}><ellipse rx="${r1(s)}" ry="${r1(s * 0.42)}" fill="${color}"/><path d="M${r1(-s)} 0H${r1(s)}" stroke="${light}" stroke-width="1.5"/></g>`;
  if (flora === "rose") return `<g ${at}><circle r="${r1(s)}" fill="${color}"/><circle cx="${r1(s * 0.12)}" r="${r1(s * 0.66)}" fill="${deep}" opacity=".55"/><circle cx="${r1(-s * 0.1)}" r="${r1(s * 0.42)}" fill="${light}"/><path d="M${r1(-s * 0.22)} 0a${r1(s * 0.22)} ${r1(s * 0.22)} 0 1 0 ${r1(s * 0.3)} -${r1(s * 0.12)}" fill="none" stroke="${deep}" stroke-width="2"/></g>`;
  const petals = flora === "peony" ? 8 : 5;
  const petal = Array.from({ length: petals }, (_, i) => flora === "tropical"
    ? `<path transform="rotate(${(360 / petals) * i})" d="M0 0Q${r1(s * 0.75)} ${r1(-s * 0.55)} 0 ${r1(-s * 1.2)}Q${r1(-s * 0.75)} ${r1(-s * 0.55)} 0 0" fill="${color}"/>`
    : `<circle transform="rotate(${(360 / petals) * i})" cy="${r1(-s * 0.55)}" r="${r1(s * 0.48)}" fill="${color}"/>`).join("");
  const heart = flora === "peony" ? `<circle r="${r1(s * 0.55)}" fill="${light}"/><circle r="${r1(s * 0.22)}" fill="${deep}" opacity=".5"/>` : `<circle r="${r1(s * 0.22)}" fill="#f4cf6a"/>`;
  return `<g ${at}>${petal}${heart}</g>`;
}

/** Gerumbul bunga dan daun di sekitar satu titik. */
function cluster(cx: number, cy: number, rx: number, ry: number, n: number, size: number, c: SceneConfig, seed: number) {
  const r = rng(seed);
  const pos = () => { const a = r() * 6.283, d = Math.sqrt(r()); return [cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d] as const; };
  let out = "";
  for (let i = 0; i < n * 1.4; i++) {
    const [x, y] = pos();
    out += bloom(x, y, size * (0.8 + r() * 0.9), "leaves", mix(c.palette.leaf, i % 2 ? "#ffffff" : "#1c2a18", r() * 0.3), r);
  }
  for (let i = 0; i < n; i++) {
    const [x, y] = pos();
    out += bloom(x, y, size * (0.55 + r() * 0.65), c.flora === "leaves" ? "peony" : c.flora, r() > 0.45 ? c.palette.flower : c.palette.flower2, r);
  }
  return out;
}

export function sky(c: SceneConfig) {
  if (c.backdrop === "bingkai") return damask(c);
  const p = c.palette;
  const r = rng(5);
  const night = parseInt(p.sky1.slice(1, 3), 16) < 70;
  let out = `<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.sky1}"/><stop offset=".7" stop-color="${p.sky2}"/></linearGradient><radialGradient id="c"><stop offset="0" stop-color="#fff" stop-opacity="${night ? 0.14 : 0.85}"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><rect width="900" height="1600" fill="url(#s)"/>`;
  for (let i = 0; i < 22; i++) out += `<ellipse cx="${r1(r() * 900)}" cy="${r1(120 + r() * 620)}" rx="${r1(90 + r() * 180)}" ry="${r1(30 + r() * 60)}" fill="url(#c)"/>`;
  if (night) for (let i = 0; i < 110; i++) out += `<circle cx="${r1(r() * 900)}" cy="${r1(r() * 800)}" r="${r1(0.8 + r() * 2)}" fill="#fff6d8" opacity="${r1(0.3 + r() * 0.7)}"/>`;
  return wrap(out, WORLD.w, WORLD.h, 0);
}

export function backdrop(c: SceneConfig) {
  if (c.backdrop === "bingkai") return panel(c);
  const { far, wall, accent, sky2, leaf } = c.palette;
  const r = rng(9);
  const base = 1010;
  const shade = mix(far, sky2, 0.35);
  const win = (x: number, y: number, w: number, h: number) => `<path d="M${x} ${y + h}V${y + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${y + h}Z" fill="${mix(far, "#000000", 0.18)}" opacity=".55"/>`;
  const tower = (x: number, w: number, h: number) => `<rect x="${x - w / 2}" y="${base - h}" width="${w}" height="${h}" fill="${wall}"/><rect x="${x}" y="${base - h}" width="${w / 2}" height="${h}" fill="${far}" opacity=".25"/><path d="M${x - w / 2 - 8} ${base - h}L${x} ${base - h - w * 1.7}L${x + w / 2 + 8} ${base - h}Z" fill="${far}"/><circle cx="${x}" cy="${base - h - w * 1.7}" r="5" fill="${accent}"/>${win(x - w * 0.18, base - h + 30, w * 0.36, w * 0.6)}${win(x - w * 0.18, base - h + 120, w * 0.36, w * 0.6)}`;
  const hill = (y: number, amp: number, color: string, seed: number) => {
    const q = rng(seed);
    let d = `M0 1600V${y}`;
    for (let x = 150; x <= 900; x += 150) d += `Q${x - 75} ${r1(y - amp * q())} ${x} ${r1(y - amp * 0.3 * q())}`;
    return `<path d="${d}V1600Z" fill="${color}"/>`;
  };
  let out = "";
  if (c.backdrop === "castle") {
    out += hill(960, 130, shade, 3);
    out += tower(230, 60, 300) + tower(670, 60, 300) + tower(320, 74, 390) + tower(580, 74, 390) + tower(450, 96, 440);
    out += `<rect x="200" y="${base - 210}" width="500" height="210" fill="${wall}"/>`;
    for (let x = 230; x < 680; x += 56) out += win(x, base - 170, 28, 60);
    out += `<path d="M405 ${base}v-90a45 45 0 0 1 90 0v90Z" fill="${mix(far, "#000000", 0.2)}"/>`;
  } else if (c.backdrop === "mosque") {
    const dome = (x: number, y: number, w: number) => `<path d="M${x - w} ${y}C${x - w * 1.25} ${y - w * 0.9} ${x - w * 0.2} ${y - w} ${x} ${y - w * 1.55}C${x + w * 0.2} ${y - w} ${x + w * 1.25} ${y - w * 0.9} ${x + w} ${y}Z" fill="${far}"/><path d="M${x} ${y - w * 1.55}v-28" stroke="${accent}" stroke-width="5"/><circle cx="${x}" cy="${y - w * 1.55 - 34}" r="8" fill="${accent}"/>`;
    const minaret = (x: number) => `<rect x="${x - 17}" y="${base - 440}" width="34" height="440" fill="${wall}"/><rect x="${x - 27}" y="${base - 330}" width="54" height="14" fill="${far}"/>${dome(x, base - 440, 24)}`;
    out += hill(985, 60, shade, 4) + minaret(150) + minaret(750) + dome(300, base - 190, 66) + dome(600, base - 190, 66);
    out += `<rect x="220" y="${base - 200}" width="460" height="200" fill="${wall}"/>` + dome(450, base - 230, 118) + `<rect x="330" y="${base - 232}" width="240" height="40" fill="${wall}"/>`;
    for (let x = 245; x < 660; x += 70) out += `<path d="M${x} ${base}v-90q0-30 23-52q23 22 23 52v90Z" fill="${mix(far, "#000000", 0.2)}" opacity=".6"/>`;
  } else if (c.backdrop === "mountain") {
    const peak = (x: number, y: number, w: number, color: string) => `<path d="M${x - w} ${base}L${x} ${y}L${x + w} ${base}Z" fill="${color}"/><path d="M${x - w * 0.26} ${y + (base - y) * 0.26}L${x} ${y}L${x + w * 0.26} ${y + (base - y) * 0.26}q-${w * 0.13} -20 -${w * 0.26} 6q-${w * 0.13} -30 -${w * 0.26} -6Z" fill="#fff" opacity=".85"/>`;
    out += peak(180, 640, 320, shade) + peak(720, 600, 340, shade) + peak(450, 500, 380, far) + hill(990, 90, mix(leaf, sky2, 0.45), 6);
  } else if (c.backdrop === "beach") {
    out += `<circle cx="450" cy="760" r="130" fill="#fff4d0" opacity=".9"/><rect y="820" width="900" height="780" fill="${far}"/>`;
    for (let i = 0; i < 70; i++) out += `<rect x="${r1(r() * 900)}" y="${r1(835 + r() * 220)}" width="${r1(20 + r() * 80)}" height="3" rx="1.5" fill="#fff" opacity="${r1(0.15 + r() * 0.5)}"/>`;
    for (const [x, d] of [[110, 1], [800, -1]]) {
      out += `<path d="M${x} 1100Q${x + 40 * d} 860 ${x + 90 * d} 650" stroke="${mix(wall, "#000000", 0.3)}" stroke-width="22" fill="none"/>`;
      for (let a = -150; a <= 150; a += 50) out += `<path transform="translate(${x + 90 * d} 650) rotate(${a})" d="M0 0Q40 -90 10 -180Q-30 -90 0 0" fill="${leaf}"/>`;
    }
  } else if (c.backdrop === "city") {
    for (let x = -10; x < 900; x += 62) {
      const h = 140 + r() * 360;
      out += `<rect x="${x}" y="${r1(base - h)}" width="56" height="${r1(h + 80)}" fill="${r() > 0.5 ? far : wall}"/>`;
      for (let y = base - h + 18; y < base - 20; y += 28) for (let k = 0; k < 3; k++) if (r() > 0.55) out += `<rect x="${x + 8 + k * 16}" y="${r1(y)}" width="8" height="12" fill="${accent}" opacity="${r1(0.4 + r() * 0.6)}"/>`;
    }
  } else if (c.backdrop === "forest") {
    for (const [y, color, n] of [[930, shade, 16], [1000, far, 12]] as const) {
      for (let i = 0; i < n; i++) {
        const x = (i + r() * 0.6) * (900 / n), h = 220 + r() * 220;
        out += `<path d="M${r1(x - 60)} ${y}L${r1(x)} ${r1(y - h)}L${r1(x + 60)} ${y}Z" fill="${color}"/><rect x="${r1(x - 6)}" y="${y - 4}" width="12" height="30" fill="${color}"/>`;
      }
      out += `<rect y="${y}" width="900" height="${1600 - y}" fill="${color}"/>`;
    }
  } else if (c.backdrop === "desert") {
    out += `<circle cx="640" cy="620" r="100" fill="#fff0c0" opacity=".9"/>` + hill(900, 200, shade, 11) + hill(960, 150, far, 17) + hill(1020, 100, wall, 23);
  } else {
    out += hill(970, 110, shade, 8);
    out += `<path d="M250 660Q450 420 650 660Z" fill="${far}"/><circle cx="450" cy="505" r="12" fill="${accent}"/><rect x="250" y="655" width="400" height="30" fill="${wall}"/>`;
    for (const x of [270, 370, 530, 630]) out += `<rect x="${x - 13}" y="685" width="26" height="315" fill="${wall}"/><rect x="${x}" y="685" width="13" height="315" fill="${far}" opacity=".2"/>`;
    out += `<rect x="230" y="1000" width="440" height="30" fill="${wall}"/>` + cluster(250, 690, 90, 50, 18, 20, c, 31) + cluster(650, 690, 90, 50, 18, 20, c, 32);
  }
  return wrap(out);
}

export function ground(c: SceneConfig) {
  if (c.ground === "polos") return wrap("");
  const { ground: g, far, wall, sky2 } = c.palette;
  const r = rng(13);
  let out = `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(g, sky2, 0.4)}"/><stop offset="1" stop-color="${mix(g, "#000000", 0.14)}"/></linearGradient></defs><path d="M0 1030Q450 985 900 1030V1600H0Z" fill="url(#g)"/>`;
  if (c.ground === "aisle") {
    out += `<path d="M405 1015H495L770 1600H130Z" fill="${mix(wall, "#ffffff", 0.3)}" opacity=".92"/><path d="M405 1015L130 1600M495 1015L770 1600" stroke="${c.palette.accent}" stroke-width="5" opacity=".6"/>`;
    for (let i = 1; i < 9; i++) { const t = (i / 9) ** 1.7, y = 1015 + t * 585, half = 45 + t * 275; out += `<path d="M${r1(450 - half)} ${r1(y)}H${r1(450 + half)}" stroke="${far}" stroke-width="2" opacity=".35"/>`; }
  } else if (c.ground === "water") {
    for (let i = 0; i < 120; i++) { const t = r(); out += `<rect x="${r1(r() * 900 - 40)}" y="${r1(1030 + t * 560)}" width="${r1(30 + t * 120)}" height="${r1(2 + t * 4)}" rx="2" fill="#fff" opacity="${r1(0.08 + r() * 0.3)}"/>`; }
    out += `<path d="M420 1020H480L650 1600H250Z" fill="${wall}" opacity=".85"/>`;
  } else {
    const n = c.ground === "sand" ? 500 : 700;
    for (let i = 0; i < n; i++) {
      const t = r(), x = r() * 900, y = 1040 + t * 560;
      out += c.ground === "sand"
        ? `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(1 + t * 3)}" fill="${r() > 0.5 ? "#fff" : mix(g, "#000000", 0.3)}" opacity=".35"/>`
        : `<path d="M${r1(x)} ${r1(y)}q${r1(r() * 8 - 4)} -${r1(8 + t * 18)} ${r1(r() * 14 - 7)} -${r1(14 + t * 24)}" stroke="${mix(g, r() > 0.5 ? "#ffffff" : "#1c2a18", 0.3)}" stroke-width="${r1(1.5 + t * 2)}" fill="none"/>`;
    }
  }
  return wrap(out);
}

/** Pita besar lucu; (x, y) = simpul. */
function bow(x: number, y: number, s: number, color: string) {
  const dark = mix(color, "#8a3f55", 0.28), light = mix(color, "#ffffff", 0.45);
  const loop = `<path d="M0 0C-30 -60 -125 -78 -128 -22C-132 34 -50 34 0 8Z" fill="${color}"/><path d="M-14 -4C-42 -40 -96 -50 -98 -18C-92 4 -46 8 -14 4Z" fill="${dark}" opacity=".45"/><path d="M-40 -46C-76 -58 -112 -46 -116 -22" stroke="${light}" stroke-width="9" fill="none" stroke-linecap="round"/>`;
  const tail = `<path d="M-6 6C-30 60 -70 96 -66 190L-38 168L-16 196C-20 110 6 60 12 12Z" fill="${color}"/><path d="M-4 16C-28 70 -44 104 -44 162" stroke="${dark}" stroke-width="4" fill="none" opacity=".5"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">${tail}<g transform="scale(-1 1)">${tail}</g>${loop}<g transform="scale(-1 1)">${loop}</g><ellipse rx="27" ry="24" fill="${color}"/><ellipse cy="-6" rx="17" ry="10" fill="${light}" opacity=".7"/></g>`;
}

/** Gerbang taman: lengkung mawar, tirai menjuntai, dan pita. */
function gardenGate(c: SceneConfig, seed: number) {
  const { wall, drape, leaf, accent } = c.palette;
  const r = rng(seed * 3 + 1);
  const post = mix(wall, "#ffffff", 0.55), shade = mix(drape, "#8a3f55", 0.2), light = mix(drape, "#ffffff", 0.55);
  let out = `<defs><linearGradient id="k" x1="0" x2="1"><stop offset="0" stop-color="${shade}"/><stop offset=".3" stop-color="${light}"/><stop offset=".55" stop-color="${drape}"/><stop offset=".78" stop-color="${light}"/><stop offset="1" stop-color="${drape}"/></linearGradient></defs>`;
  out += `<g fill="none" stroke-linecap="round"><path d="M112 1600V560A338 348 0 0 1 788 560V1600" stroke="${post}" stroke-width="34"/><path d="M112 1600V560A338 348 0 0 1 788 560V1600" stroke="${accent}" stroke-width="3" opacity=".55"/><path d="M164 1600V570A286 296 0 0 1 736 570V1600" stroke="${post}" stroke-width="12"/></g>`;
  if (c.curtains) {
    const side = `<path d="M128 470C200 430 270 400 330 330C300 560 230 800 156 990C206 1150 232 1360 262 1570Q190 1610 66 1590C112 1360 120 1150 120 990Z" fill="url(#k)" opacity=".92"/><path d="M150 490C170 660 150 840 134 975M205 440C222 620 180 830 144 975M262 390C262 600 204 830 152 975M134 1010C160 1200 150 1420 130 1570M146 1006C192 1180 208 1400 214 1575" stroke="${shade}" stroke-width="3" fill="none" opacity=".55"/><path d="M450 270C380 420 250 470 128 430C150 560 330 520 450 270Z" fill="url(#k)" opacity=".94"/><path d="M430 292C340 440 240 470 150 455M410 300C340 460 230 510 160 505" stroke="${shade}" stroke-width="3" fill="none" opacity=".5"/>${bow(138, 990, 0.5, mix(drape, accent, 0.25))}`;
    out += side + `<g transform="translate(900 0) scale(-1 1)">${side}</g>`;
  }
  const green = mix(leaf, "#ffffff", 0.12);
  const along: [number, number][] = [];
  for (let i = 0; i <= 30; i++) { const a = Math.PI * (i / 30); along.push([450 - Math.cos(a) * 340, 560 - Math.sin(a) * 350]); }
  for (let y = 620; y < 1580; y += 74) along.push([108, y], [792, y]);
  for (const [x, y] of along) {
    for (let j = 0; j < 4; j++) out += `<ellipse cx="${r1(x + r() * 90 - 45)}" cy="${r1(y + r() * 90 - 45)}" rx="${r1(16 + r() * 12)}" ry="${r1(7 + r() * 5)}" transform="rotate(${r1(r() * 180)} ${r1(x)} ${r1(y)})" fill="${green}"/>`;
  }
  // Mawar mengumpul di bahu lengkung dan kaki gerbang; di tiang hanya sebagian.
  along.forEach(([x, y], i) => { if (i % 3 !== 1) out += cluster(x, y, 30, 30, 3, y < 600 ? 25 : 20, c, seed + 200 + i); });
  out += cluster(178, 350, 96, 82, 24, 30, c, seed) + cluster(722, 350, 96, 82, 24, 30, c, seed + 3);
  out += cluster(92, 1490, 120, 170, 34, 33, c, seed + 5) + cluster(808, 1490, 120, 170, 34, 33, c, seed + 7);
  out += bow(450, 232, 1.05, mix(drape, accent, 0.16));
  return wrap(out, WORLD.w, WORLD.h, 4);
}

/** Satu gapura penuh; bagian tengahnya transparan agar kamera bisa menembus. */
export function arch(c: SceneConfig, seed: number) {
  if (c.arch === "daun") return wreath(c, seed);
  if (c.arch === "taman") return gardenGate(c, seed);
  if (c.arch === "none") return wrap(cluster(70, 1350, 110, 260, 26, 30, c, seed) + cluster(830, 1350, 110, 260, 26, 30, c, seed + 1));
  const { wall, far, accent, drape } = c.palette;
  const column = c.arch === "wood" ? mix(wall, "#000000", 0.12) : wall;
  const inner = {
    lancet: "M150 1600V640Q150 330 450 190Q750 330 750 640V1600",
    round: "M150 1600V520A300 300 0 0 1 750 520V1600",
    moorish: "M160 1600V700C60 560 130 400 260 390C270 260 390 250 450 170C510 250 630 260 640 390C770 400 840 560 740 700V1600",
    wood: "M145 1600V330H755V1600",
    floral: "M150 1600V540A300 320 0 0 1 750 540V1600",
  }[c.arch];
  let out = `<defs><linearGradient id="d" x1="0" x2="1"><stop offset="0" stop-color="${mix(drape, "#000000", 0.14)}"/><stop offset=".35" stop-color="${mix(drape, "#ffffff", 0.35)}"/><stop offset=".6" stop-color="${drape}"/><stop offset=".8" stop-color="${mix(drape, "#ffffff", 0.45)}"/><stop offset="1" stop-color="${mix(drape, "#000000", 0.1)}"/></linearGradient></defs>`;
  if (c.arch === "wood") {
    out += `<g stroke="${column}" stroke-width="46" fill="none" stroke-linecap="round"><path d="M120 1600V300M780 1600V300M80 320H820M120 440L240 320M780 440L660 320"/></g><g stroke="${far}" stroke-width="3" opacity=".5" fill="none"><path d="M108 1590V330M132 1590V340M768 1590V330M792 1590V340M100 310H800"/></g>`;
  } else if (c.arch !== "floral") {
    out += `<path d="M0 0H900V1600H750L${inner.slice(1)}H0Z" fill="${column}" opacity="0"/>`;
    out += `<path d="${inner}" fill="none" stroke="${column}" stroke-width="86"/><path d="${inner}" fill="none" stroke="${far}" stroke-width="3" opacity=".6"/><path d="${inner}" fill="none" stroke="${accent}" stroke-width="10" transform="translate(450 900) scale(.9 .93) translate(-450 -900)" opacity=".75"/>`;
    for (const x of [150, 750]) out += `<rect x="${x - 62}" y="900" width="124" height="26" fill="${column}"/><rect x="${x - 70}" y="1520" width="140" height="80" fill="${column}"/><path d="M${x - 18} 940V1500M${x + 18} 940V1500" stroke="${far}" stroke-width="3" opacity=".4"/>`;
  } else {
    out += `<path d="${inner}" fill="none" stroke="${mix(c.palette.leaf, "#000000", 0.1)}" stroke-width="26"/>`;
    for (let i = 0; i <= 22; i++) {
      const t = i / 22, a = Math.PI * (1 - t);
      out += cluster(450 + Math.cos(a) * 300, 540 - Math.sin(a) * 320, 52, 52, 6, 24, c, seed + 40 + i);
    }
    for (let y = 640; y < 1560; y += 110) out += cluster(150, y, 44, 70, 5, 22, c, seed + y) + cluster(750, y, 44, 70, 5, 22, c, seed + y + 1);
  }
  if (c.curtains) {
    const top = c.arch === "wood" ? 330 : 280;
    const side = `<path d="M160 ${top}Q330 ${top + 40} 440 ${top - 30}Q380 ${top + 250} 240 830Q300 1100 215 1600H150Q180 1150 160 830Z" fill="url(#d)" opacity=".94"/><path d="M160 ${top}Q300 ${top + 250} 222 830M230 ${top + 20}Q330 ${top + 180} 232 830" stroke="${mix(drape, "#000000", 0.2)}" stroke-width="2" fill="none" opacity=".5"/><path d="M165 820q50 22 82 0l-4 30q-40 20-78 0Z" fill="${accent}"/>`;
    out += side + `<g transform="translate(900 0) scale(-1 1)">${side}</g>`;
  }
  out += cluster(170, c.arch === "wood" ? 320 : 420, 130, 100, 22, 30, c, seed) + cluster(730, c.arch === "wood" ? 320 : 420, 130, 100, 22, 30, c, seed + 3);
  out += cluster(95, 1500, 130, 150, 24, 34, c, seed + 5) + cluster(805, 1500, 130, 150, 24, 34, c, seed + 7);
  return wrap(out);
}

export function foreground(c: SceneConfig) {
  if (c.arch === "daun") return blooms(c);
  return wrap(cluster(40, 1590, 260, 130, 40, 44, c, 71) + cluster(860, 1590, 260, 130, 40, 44, c, 72) + cluster(0, 40, 200, 90, 16, 34, c, 73) + cluster(900, 40, 200, 90, 16, 34, c, 74));
}

/** Rumpun bunga lepas untuk deretan 3D di sisi jalan. */
export function bush(c: SceneConfig, seed: number) {
  return wrap(cluster(160, 190, 130, 110, 38, 30, c, seed), 320, 320);
}

/** Motif batik parang sederhana untuk kain adat. */
const batik = (base: string) => `<defs><pattern id="batik" width="34" height="34" patternUnits="userSpaceOnUse" patternTransform="rotate(-40)"><rect width="34" height="34" fill="${base}"/><path d="M0 9q8-10 17 0t17 0M0 26q8-10 17 0t17 0" stroke="#e8cf9a" stroke-width="3.5" fill="none"/><circle cx="8" cy="17" r="2.6" fill="#f3e3bd"/><circle cx="25" cy="17" r="2.6" fill="#f3e3bd"/></pattern></defs>`;

/** Untaian melati. */
const melati = (points: [number, number][]) => points.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#fffef8" stroke="#d9cfae" stroke-width="1.2"/>`).join("");

/** Penutup kepala digambar terpisah agar tetap berada di atas foto kepala. */
function groomHat(k: Couple) {
  if (k.groomStyle === "beskap") return `<path d="M170 92Q166 46 210 44Q254 46 249 94Q228 78 209 78Q190 78 170 92Z" fill="#3b2418"/><path d="M171 86Q208 66 249 88" stroke="#d8b56a" stroke-width="4" fill="none"/><path d="M178 68q14 10 28-8M214 58q10 16 28 12M188 56q22-14 44 0" stroke="#b9854a" stroke-width="2.5" fill="none"/><ellipse cx="246" cy="88" rx="11" ry="14" fill="#3b2418"/>`;
  if (k.groomStyle === "sunda") return `<path d="M170 90L176 52Q209 38 244 54L249 92Q209 72 170 90Z" fill="${k.suit}"/><path d="M176 52Q209 66 244 54M171 84Q209 66 248 86" stroke="#c9a24e" stroke-width="3.5" fill="none"/><path d="M200 74l9-18 9 18-9 8Z" fill="#d9ab55"/><circle cx="209" cy="68" r="3.5" fill="#b8423f"/>`;
  return k.peci ? `<path d="M173 92Q172 48 209 47Q246 49 244 94Q210 74 173 92Z" fill="#17151c"/>` : "";
}
/** Cerminkan separuh gambar terhadap sumbu tegak x=0. */
const both = (half: string) => half + `<g transform="scale(-1 1)">${half}</g>`;

function brideCrown(k: Couple) {
  const { x, y } = HEADS.bride;
  const at = (art: string) => `<g transform="translate(${x} ${y})">${art}</g>`;
  if (k.brideStyle === "sunda") return at(`<path d="M-42 -30Q-38 -54 -20 -52L-22 -70L-8 -58L0 -88L8 -58L22 -70L20 -52Q38 -54 42 -30Q20 -48 0 -48Q-20 -48 -42 -30Z" fill="#e0b450" stroke="#a87c22" stroke-width="2"/><circle cy="-62" r="5" fill="#c8414b"/>${both(`<circle cx="21" cy="-47" r="3.5" fill="#fff"/>${melati([[41, -18], [43, -5], [44, 8], [45, 21], [45, 34], [44, 47], [42, 60], [39, 72]])}`)}`);
  if (k.brideStyle === "jawa") return at(`<path d="M-36 -34Q0 -62 36 -34" stroke="#d9ab55" stroke-width="7" fill="none"/>${[[-32, -58], [-17, -72], [0, -78], [17, -72], [32, -58]].map(([cx, cy]) => `<path d="M${cx} ${cy + 24}V${cy}" stroke="#c99a3c" stroke-width="2.5"/><circle cx="${cx}" cy="${cy}" r="8" fill="#f0c860" stroke="#a87c22" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="2.5" fill="#c8414b"/>`).join("")}${both(melati([[40, -16], [42, -3], [43, 10], [44, 23], [44, 36], [43, 49], [42, 62]]))}`);
  return at(`<path d="M-24 -42Q0 -56 24 -42" stroke="#d9ab55" stroke-width="4" fill="none"/><circle cy="-49" r="6" fill="#fff" stroke="#d9ab55" stroke-width="2.5"/>`);
}
/** Cadar: menutup wajah dari bawah mata sampai dada, sewarna hijab. */
function niqab(k: Couple) {
  if (!k.niqab) return "";
  const shade = mix(k.hijab, "#7d8f88", 0.3), light = mix(k.hijab, "#ffffff", 0.5);
  const { x, y, rot } = headsFor(k).bride;
  return `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M-31 3Q-2 10 31 3C36 30 40 56 24 88Q10 112 -2 122Q-24 96 -34 66C-40 44 -36 20 -31 3Z" fill="${k.hijab}"/><path d="M-31 3Q-2 10 31 3" stroke="${shade}" stroke-width="2.5" fill="none"/><path d="M-12 16Q-18 60 -6 108M12 18Q18 50 6 100" stroke="${shade}" stroke-width="2.5" fill="none" opacity=".55"/><path d="M0 14Q-2 62 4 104" stroke="${light}" stroke-width="5" fill="none" opacity=".6"/></g>`;
}
/** Lapisan penutup kepala untuk ditempel setelah foto. */
export function headwear(k: Couple) {
  if (k.pose === "hadap") return grainy(niqab(k) + sketsaCrown(SKETSA_HEADS.bride), COUPLE_BOX.w, COUPLE_BOX.h);
  return wrap(shifted(groomHat(k)) + niqab(k) + brideCrown(k), COUPLE_BOX.w, COUPLE_BOX.h, 2);
}

function groomBody(k: Couple) {
  const hi = mix(k.suit, "#ffffff", 0.2), lo = mix(k.suit, "#000000", 0.35), gold = "#c9a24e";
  const neck = `<rect x="194" y="135" width="28" height="42" fill="${mix(k.skin, "#8a4a30", 0.1)}"/>`;
  const shoes = `<ellipse cx="184" cy="692" rx="26" ry="9" fill="#141116"/><ellipse cx="240" cy="692" rx="26" ry="9" fill="#141116"/>`;
  const trousers = (color: string) => `<path d="M158 430Q200 440 262 430L256 560L250 690H220L213 540L204 690H170L164 556Z" fill="${color}"/><path d="M212 450L212 540" stroke="#fff" stroke-width="2" opacity=".18"/>`;
  const torso = (fill: string, hem = 474) => `<path d="M192 162C160 172 134 182 130 215C122 275 134 345 140 420Q146 ${hem - 6} 160 ${hem}L264 ${hem}Q282 420 284 330C290 270 290 210 270 190Q250 172 224 162Z" fill="${fill}"/>`;
  const arm = (cuff: string) => {
    const left = `<path d="M146 220C128 290 122 370 126 448L156 452C160 380 166 320 180 270" fill="${k.suit}" stroke="${lo}" stroke-width="2.5"/><path d="M128 436l28 4v10l-28-3Z" fill="${cuff}"/><path d="M128 448q14-6 27 3q2 24-10 30q-18 0-17-33Z" fill="${k.skin}"/>`;
    return left + `<g transform="translate(416 0) scale(-1 1)">${left}</g>`;
  };
  const boutonniere = `<circle cx="162" cy="246" r="11" fill="#fff"/><circle cx="162" cy="246" r="4" fill="#e9c98a"/><path d="M158 254l-4 18" stroke="#6f8a5a" stroke-width="3"/>`;
  const kain = `${batik("#5a3522")}<path d="M160 440Q212 452 262 440L256 668Q210 682 166 668Z" fill="url(#batik)"/><path d="M212 450L204 672M224 450L220 674" stroke="#2c180e" stroke-width="3" fill="none" opacity=".6"/>`;
  const collar = `<path d="M188 158Q208 172 228 158L232 184Q208 200 184 184Z" fill="${k.suit}" stroke="${gold}" stroke-width="3"/>`;

  if (k.groomStyle === "beskap") return trousers(lo) + kain + shoes + neck + torso(k.suit, 468) + collar + `<path d="M222 194Q196 250 236 300L236 466" stroke="${gold}" stroke-width="3.5" fill="none"/>${[[215, 214], [209, 240], [215, 268], [232, 296], [236, 330], [236, 364]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="${gold}"/>`).join("")}<path d="M136 420h144v16H140Z" fill="#7a2230"/><path d="M262 432l16-62q14 2 10 18l-12 48Z" fill="#8a5a2a"/>` + arm(k.suit) + boutonniere;

  if (k.groomStyle === "sunda") return trousers(lo) + kain + shoes + neck + torso(k.suit, 466) + collar + `<path d="M208 190L208 464" stroke="${gold}" stroke-width="3"/>${[220, 258, 296, 334, 372].map((y) => `<circle cx="208" cy="${y}" r="5" fill="${gold}"/>`).join("")}<path d="M180 194q-18 40-2 78M236 194q18 40 2 78M146 452q60 14 126 0" stroke="${gold}" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round" fill="none"/>${melati([[186, 186], [180, 200], [176, 216], [176, 232], [180, 248], [188, 262], [198, 272], [208, 278], [218, 272], [228, 262], [236, 248], [240, 232], [240, 216], [236, 200], [230, 186]])}` + arm(k.suit);

  if (k.groomStyle === "koko") return trousers(mix(k.suit, "#000000", 0.22)) + shoes + neck + `<path d="M192 162C160 172 134 182 130 215C122 300 134 420 128 568Q200 590 290 566C280 430 284 340 284 330C290 270 290 210 270 190Q250 172 224 162Z" fill="${k.suit}" stroke="${mix(k.suit, "#000000", 0.14)}" stroke-width="2"/>` + collar + `<path d="M208 192V330" stroke="${gold}" stroke-width="16" opacity=".55"/><path d="M208 192V330" stroke="#fff" stroke-width="3" stroke-dasharray="4 8"/>${[214, 244, 274, 304].map((y) => `<circle cx="208" cy="${y}" r="3.5" fill="${gold}"/>`).join("")}<path d="M132 552q80 22 156 0" stroke="${gold}" stroke-width="3" fill="none"/>` + arm(gold);

  const shirt = `<path d="M190 164L208 300L228 164Q208 180 190 164Z" fill="#fdfaf5"/>`;
  const tie = `<path d="M190 174l18 10 18-10v22l-18-9-18 9Z" fill="#121016"/><circle cx="208" cy="185" r="5" fill="#26222c"/>`;
  const lapel = k.groomStyle === "tuxedo"
    ? `<path d="M190 164C172 190 164 240 206 318C190 270 190 220 190 164ZM228 164C248 190 256 240 212 318C230 270 230 220 228 164Z" fill="#0d0c11"/><path d="M186 172C172 204 174 244 196 290M232 172C246 204 244 244 222 290" stroke="#fff" stroke-width="3" fill="none" opacity=".28"/>${[216, 238, 260].map((y) => `<circle cx="208" cy="${y}" r="3" fill="#1b1a20"/>`).join("")}<path d="M142 372q68 16 140 0v30q-70 18-138 0Z" fill="#0d0c11"/>`
    : `<path d="M190 164L206 300L160 214L176 204L166 190ZM228 164L212 300L260 214L244 204L254 190Z" fill="${hi}"/><circle cx="208" cy="330" r="4" fill="${hi}"/><circle cx="208" cy="362" r="4" fill="${hi}"/>`;
  return trousers(lo) + shoes + neck + torso(k.suit) + shirt + lapel + tie + arm("#fdfaf5") + boutonniere;
}

/** Digambar di sekitar x=0, simetris kiri-kanan; wajah di y = HEADS.bride.y. */
function brideBody(k: Couple, faceArt: string) {
  const fold = mix(k.dress, "#8f7f86", 0.3), veil = mix(k.hijab, "#8f7560", 0.18), gold = "#d0a94f";
  const hy = HEADS.bride.y;
  const head = (hem: number) => `<path d="M0 ${hy - 70}C-44 ${hy - 70} -50 ${hy - 30} -46 ${hy + 4}C-46 ${hy + 40} -62 ${hy + 66} -76 ${hem}Q-38 ${hem + 16} 0 ${hem}Q38 ${hem + 16} 76 ${hem}C62 ${hy + 66} 46 ${hy + 40} 46 ${hy + 4}C50 ${hy - 30} 44 ${hy - 70} 0 ${hy - 70}Z" fill="${k.hijab}"/>${both(`<path d="M34 ${hy + 40}Q42 ${hy + 70} 58 ${hem - 6}" stroke="${veil}" stroke-width="3" fill="none"/>`)}${faceArt}<g transform="translate(0 ${hy})">${both(`<path d="M0 -42C22 -42 34 -28 34 -8C24 -26 12 -32 0 -32Z" fill="${veil}"/>`)}</g>`;
  const sleeves = (color: string) => both(`<path d="M34 ${hy + 66}C60 ${hy + 100} 62 ${hy + 160} 40 ${hy + 196}L4 ${hy + 204}L4 ${hy + 180}L34 ${hy + 170}C40 ${hy + 140} 36 ${hy + 116} 26 ${hy + 100}Z" fill="${color}" stroke="${fold}" stroke-width="2"/>`);
  const hands = `<ellipse cx="0" cy="${hy + 192}" rx="15" ry="11" fill="${k.skin}"/>`;

  if (k.brideStyle === "syari") return `<path d="M-46 300C-64 440 -90 580 -106 690Q0 716 106 690C90 580 64 440 46 300Z" fill="${k.dress}"/>${both(`<path d="M18 440C34 540 46 620 56 696" stroke="${fold}" stroke-width="4" fill="none" opacity=".5"/>`)}<path d="M-96 674Q0 700 96 674" stroke="${gold}" stroke-width="4" fill="none" stroke-dasharray="3 9" stroke-linecap="round"/>${sleeves(k.dress)}` + head(430) + `<path d="M-74 424Q-38 440 0 424Q38 440 74 424" stroke="${gold}" stroke-width="4" fill="none"/>` + hands;

  if (k.brideStyle === "sunda" || k.brideStyle === "jawa") {
    const jawa = k.brideStyle === "jawa";
    return `${batik(jawa ? "#3d2416" : "#8a5a34")}<path d="M-46 420C-52 520 -56 620 -60 692Q0 704 60 692C56 620 52 520 46 420Z" fill="url(#batik)"/><path d="M0 500V696" stroke="#2c180e" stroke-width="3" opacity=".55"/>${both(`<ellipse cx="26" cy="698" rx="20" ry="7" fill="${gold}"/>`)}` + head(262) + `<path d="M-42 232Q0 214 42 232L38 340Q56 420 66 500Q0 530 -66 500Q-56 420 -38 340Z" fill="${k.dress}"/><path d="M-20 222L0 330L20 222" stroke="${gold}" stroke-width="${jawa ? 13 : 6}" fill="none"/><path d="M0 330V514" stroke="${gold}" stroke-width="${jawa ? 9 : 4}"/><path d="M-66 498Q0 530 66 498" stroke="${gold}" stroke-width="${jawa ? 10 : 6}" fill="none"/>${both(Array.from({ length: 11 }, (_, n) => `<circle cx="${10 + ((n * 17) % 34)}" cy="${356 + ((n * 29) % 130)}" r="3" fill="${jawa ? gold : "#fff"}" stroke="${fold}" stroke-width=".7"/>`).join(""))}<circle cy="262" r="9" fill="${gold}" stroke="#a87c22" stroke-width="2"/>` + sleeves(k.dress) + hands;
  }

  const lace = both(Array.from({ length: 24 }, (_, n) => `<circle cx="${6 + ((n * 23) % 84)}" cy="${566 + ((n * 37) % 118)}" r="${n % 3 ? 2.5 : 4}" fill="#fff" stroke="${fold}" stroke-width=".8" opacity=".85"/>`).join(""));
  return `<path d="M-36 330C-46 460 -86 600 -118 690Q0 724 118 690C86 600 46 460 36 330Z" fill="${k.dress}"/>${both(`<path d="M14 370C24 480 40 600 52 704M28 370C44 480 70 590 92 694" stroke="${fold}" stroke-width="4" fill="none" opacity=".5"/>`)}${lace}` + head(286) + `<path d="M-40 248Q0 226 40 248L36 336Q0 352 -36 336Z" fill="${k.dress}"/><path d="M-36 334Q0 350 36 334" stroke="${fold}" stroke-width="5" fill="none" opacity=".6"/>` + sleeves(k.dress) + hands;
}

/** Pasangan ilustrasi. Titik tumpu: tengah bawah (250, 700) pada kanvas 500x720. */
export const COUPLE_BOX = { w: 500, h: 720, ax: 250, ay: 700 } as const;
/** Pria dan wanita berdiri sejajar, sama jauh dari tengah kanvas. */
const GROOM_SHIFT = -40;
const shifted = (art: string) => `<g transform="translate(${GROOM_SHIFT} 0)">${art}</g>`;
/** Letak wajah pada ilustrasi; foto kepala ditempel di sini. */
export const HEADS = {
  groom: { x: 208 + GROOM_SHIFT, y: 108, rx: 34, ry: 43, rot: 0 },
  bride: { x: 332, y: 150, rx: 30, ry: 38, rot: 0 },
} as const;
/** Letak wajah pada pose sketsa (bersandar). */
const SKETSA_HEADS = { groom: { x: 178, y: 108, rx: 34, ry: 43, rot: 3 }, bride: { x: 276, y: 163, rx: 29, ry: 37, rot: -15 } } as const;
export const headsFor = (k: Couple) => (k.pose === "hadap" ? SKETSA_HEADS : HEADS);
export function couple(k: Couple) {
  const hasGroom = !!k.groomHead.photo, hasBride = !!k.brideHead.photo;
  if (k.pose === "hadap") return sketsaCouple(k, mix, SKETSA_HEADS, hasBride ? "" : niqab(k));
  const line = "#6b4438";
  const face = ({ x, y, rx, ry, rot }: { x: number; y: number; rx: number; ry: number; rot: number }) => `<g transform="rotate(${rot} ${x} ${y})"><path d="M${x - rx} ${y - 6}C${x - rx} ${y - ry * 1.25} ${x + rx} ${y - ry * 1.25} ${x + rx} ${y - 6}C${x + rx - 2} ${y + ry * 0.55} ${x + 12} ${y + ry} ${x} ${y + ry}C${x - 12} ${y + ry} ${x - rx + 2} ${y + ry * 0.55} ${x - rx} ${y - 6}Z" fill="${k.skin}"/><path d="M${x - 23} ${y - 11}q10-6 18-1M${x + 5} ${y - 12}q9-5 18 1" stroke="${line}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M${x - 21} ${y - 1}q8-6 16 0M${x + 5} ${y - 1}q8-6 16 0" stroke="#2b1a15" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M${x + 1} ${y + 2}q-2 10-5 13q4 3 8 1" stroke="${line}" stroke-width="1.8" fill="none" opacity=".55"/><path d="M${x - 11} ${y + 24}q11 9 22 0q-11 3-22 0" fill="#c4676a" stroke="#b5565b" stroke-width="2"/><ellipse cx="${x - 20}" cy="${y + 12}" rx="9" ry="6" fill="#ee8a86" opacity=".32"/><ellipse cx="${x + 20}" cy="${y + 12}" rx="9" ry="6" fill="#ee8a86" opacity=".32"/></g>`;

  const veil = mix(k.hijab, "#8f7560", 0.18);
  const hair = hasGroom || k.peci ? "" : `<path d="M173 112C160 52 206 52 226 58C252 66 250 90 243 114C236 86 224 78 205 82C190 92 180 90 173 112Z" fill="#231815"/><path d="M186 70q22-12 44 2" stroke="#4a362c" stroke-width="3" fill="none"/>`;
  const groom = shifted(groomBody(k) + (hasGroom ? "" : hair + face({ ...HEADS.groom, x: HEADS.groom.x - GROOM_SHIFT }) + groomHat(k)));
  const { x, y } = HEADS.bride;
  // Wajah dan badan wanita digambar relatif terhadap sumbu tubuhnya.
  const brideFace = hasBride ? `<ellipse cx="0" cy="${y}" rx="34" ry="42" fill="${veil}"/>` : face({ ...HEADS.bride, x: 0 });
  const bride = `<g transform="translate(${x} 0)">${brideBody(k, brideFace)}</g>` + (hasBride ? "" : niqab(k) + brideCrown(k));
  const bouquet = `<g transform="translate(${x} ${y + 196})">${[[-22, 0, 20], [22, 0, 20], [-11, -17, 19], [11, -17, 19], [0, 6, 22], [0, -26, 15]].map(([px, py, r], n) => `<circle cx="${px}" cy="${py}" r="${r}" fill="${n < 2 ? "#dbe9f8" : n < 4 ? "#fffdf8" : "#f2c3cd"}"/><circle cx="${px}" cy="${py}" r="6" fill="#e9c98a"/>`).join("")}</g>`;
  return wrap(`<ellipse cx="250" cy="696" rx="210" ry="16" fill="#6b5a40" opacity=".18"/>${groom}${bride}${bouquet}`, COUPLE_BOX.w, COUPLE_BOX.h, 2);
}

/** Benda bebas pasang. Kanvas 240x320, titik tumpu tengah bawah (120, 300). */
export const PROP_BOX = { w: 240, h: 320, ax: 120, ay: 300 } as const;
export function prop(kind: PropKind, c: SceneConfig) {
  const { wall, accent, leaf, far, flower, flower2 } = c.palette;
  const dark = mix(far, "#000000", 0.25);
  const art: Record<PropKind, () => string> = {
    fountain: () => `<ellipse cx="120" cy="286" rx="104" ry="18" fill="${far}"/><path d="M20 262h200l-18 30H38Z" fill="${wall}"/><rect x="108" y="150" width="24" height="112" fill="${wall}"/><path d="M62 150h116q-14 30-58 30t-58-30Z" fill="${wall}"/><path d="M120 148V70M120 70q-40 6-52 78M120 70q40 6 52 78M120 82q-22 4-26 66M120 82q22 4 26 66" stroke="#eaf8ff" stroke-width="4" fill="none" opacity=".9"/>`,
    lantern: () => `<path d="M120 40v34" stroke="${dark}" stroke-width="5"/><path d="M84 100l36-34 36 34Z" fill="${accent}"/><circle cx="120" cy="170" r="90" fill="#ffd87a" opacity=".18"/><path d="M84 100h72l14 70-22 72h-56l-22-72Z" fill="#ffd98a" stroke="${accent}" stroke-width="8"/><path d="M120 100v142M98 100l-8 70 16 72M142 100l8 70-16 72M72 170h96" stroke="${accent}" stroke-width="4" fill="none"/><rect x="94" y="242" width="52" height="18" fill="${accent}"/><path d="M120 260v40" stroke="${accent}" stroke-width="5"/>`,
    candles: () => [[66, 190], [118, 130], [170, 220]].map(([x, y]) => `<circle cx="${x}" cy="${y - 26}" r="30" fill="#ffd87a" opacity=".25"/><path d="M${x} ${y - 44}q18 24 0 36q-18-12 0-36" fill="#ffb347"/><rect x="${x - 17}" y="${y}" width="34" height="${290 - y}" rx="4" fill="#fff6e4"/><rect x="${x - 26}" y="286" width="52" height="14" rx="6" fill="${accent}"/>`).join(""),
    tree: () => `<path d="M112 300Q124 220 108 160M118 210Q150 180 166 140" stroke="${mix(wall, "#3a2410", 0.6)}" stroke-width="18" fill="none" stroke-linecap="round"/>${cluster(122, 118, 100, 96, 40, 20, c, 91)}`,
    bench: () => `<path d="M26 170q94-40 188 0v50H26Z" fill="none" stroke="${wall}" stroke-width="12"/><path d="M60 162v66M100 152v76M140 152v76M180 162v66" stroke="${wall}" stroke-width="8"/><rect x="16" y="228" width="208" height="22" rx="8" fill="${wall}"/><path d="M36 250v50M204 250v50" stroke="${dark}" stroke-width="12"/>`,
    vase: () => `${cluster(120, 130, 70, 80, 20, 24, c, 57)}<path d="M92 190h56l20 60q-6 50-48 50t-48-50Z" fill="${wall}" stroke="${accent}" stroke-width="5"/>`,
    birds: () => [[60, 120, 1], [140, 80, 0.8], [180, 180, 0.65], [90, 220, 0.5]].map(([x, y, s]) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-44 0Q-20-30 0 0Q20-30 44 0Q20-14 0 12Q-20-14-44 0Z" fill="${dark}"/>`).join(""),
    moon: () => `<circle cx="120" cy="150" r="110" fill="#fff2b8" opacity=".12"/><path d="M150 76a82 82 0 1 0 30 134a66 66 0 1 1-30-134Z" fill="#ffe7a6"/>`,
    cat: () => `<path d="M158 290q50-6 34-70" stroke="#e8b06a" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M76 300q-8-90 44-96q52 6 44 96Z" fill="#f2c27e"/><path d="M82 160l6-52 30 28ZM158 160l-6-52-30 28Z" fill="#e8b06a"/><circle cx="120" cy="174" r="46" fill="#f2c27e"/><path d="M98 170q8-10 16 0M126 170q8-10 16 0M112 192q8 8 16 0" stroke="#4a2e18" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M94 222q26 16 52 0" stroke="${flower}" stroke-width="9" fill="none"/>`,
    easel: () => `<path d="M70 300L104 70M170 300L136 70M120 90v200" stroke="#8a6a45" stroke-width="9" fill="none"/><rect x="52" y="90" width="136" height="150" rx="6" fill="#fffdf6" stroke="${accent}" stroke-width="7"/><g font-family="Georgia,serif" font-style="italic" text-anchor="middle" fill="#4a3a2a"><text x="120" y="132" font-size="24">Welcome</text><text x="120" y="172" font-size="22">to our</text><text x="120" y="206" font-size="24">Wedding</text></g>${cluster(62, 96, 30, 22, 6, 14, c, 61)}<circle cx="182" cy="236" r="12" fill="${flower2}"/><circle cx="168" cy="244" r="10" fill="${leaf}"/>`,
  };
  return wrap(art[kind](), PROP_BOX.w, PROP_BOX.h, 4);
}
