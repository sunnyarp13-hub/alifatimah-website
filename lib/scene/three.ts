// Pemutar 3D: tiap lapisan diletakkan pada kedalamannya sendiri dan kamera terbang menembusnya.
import * as THREE from "three";
import * as art from "./art";
import type { SceneConfig } from "./config";
import { clamp, coupleRect, drawCouple, drawTitle, lerp, propRect, raster, span, type Assets, type Fonts } from "./renderer";

const FOV = 45;
/** Jarak kamera saat bingkai 900x1600 rancangan studio pas memenuhi layar (1 unit = 100 px). */
const D = 8 / Math.tan(THREE.MathUtils.degToRad(FOV / 2));
const FLOOR = -5.7;

export interface Stage3D {
  render(t: number, pointer: { x: number; y: number }): void;
  dispose(): void;
}

function floorCanvas(c: SceneConfig) {
  const { ground, wall, accent, far, sky2 } = c.palette;
  const el = document.createElement("canvas");
  el.width = 512;
  el.height = 1536;
  const g = el.getContext("2d")!;
  const base = g.createLinearGradient(0, 0, 0, 1536);
  base.addColorStop(0, art.mix(ground, sky2, 0.4));
  base.addColorStop(1, art.mix(ground, "#000000", 0.1));
  g.fillStyle = base;
  g.fillRect(0, 0, 512, 1536);
  for (let i = 0; i < 2600; i++) {
    const r = (n: number) => { const v = Math.sin(i * n) * 43758.5; return v - Math.floor(v); };
    g.fillStyle = c.ground === "water" || r(3.1) > 0.5 ? "rgba(255,255,255,.22)" : "rgba(0,0,0,.10)";
    g.fillRect(r(12.9) * 512, r(78.2) * 1536, c.ground === "water" ? 10 + r(5.3) * 40 : 3, c.ground === "grass" ? 12 : 3);
  }
  // Jalan setapak di tengah menuju pengantin.
  g.fillStyle = art.mix(wall, "#ffffff", 0.3);
  g.globalAlpha = c.ground === "aisle" ? 0.95 : 0.7;
  g.fillRect(196, 0, 120, 1536);
  g.globalAlpha = 0.7;
  g.fillStyle = accent;
  g.fillRect(192, 0, 5, 1536);
  g.fillRect(315, 0, 5, 1536);
  g.globalAlpha = 0.3;
  g.fillStyle = far;
  for (let y = 0; y < 1536; y += 48) g.fillRect(196, y, 120, 3);
  // Ujung jauh dan tepi samping memudar agar menyatu dengan latar.
  g.globalAlpha = 1;
  g.globalCompositeOperation = "destination-in";
  const fade = g.createLinearGradient(0, 0, 0, 1536);
  fade.addColorStop(0, "rgba(0,0,0,0)");
  fade.addColorStop(0.3, "#000");
  g.fillStyle = fade;
  g.fillRect(0, 0, 512, 1536);
  return el;
}

/** Tepi atas dipudarkan supaya tidak tampak sebagai garis saat kamera menengadah. */
function fadeTop(source: HTMLCanvasElement | HTMLImageElement) {
  const el = document.createElement("canvas");
  el.width = source.width;
  el.height = source.height;
  const g = el.getContext("2d")!;
  g.drawImage(source, 0, 0);
  g.globalCompositeOperation = "destination-in";
  const fade = g.createLinearGradient(0, 0, 0, el.height * 0.24);
  fade.addColorStop(0, "rgba(0,0,0,0)");
  fade.addColorStop(1, "#000");
  g.fillStyle = fade;
  g.fillRect(0, 0, el.width, el.height);
  return el;
}

function overlay(draw: (g: CanvasRenderingContext2D) => void) {
  const el = document.createElement("canvas");
  el.width = 900;
  el.height = 1600;
  draw(el.getContext("2d")!);
  return el;
}

export async function createStage(canvas: HTMLCanvasElement, c: SceneConfig, a: Assets, fonts: Fonts): Promise<Stage3D> {
  const bushes = await Promise.all([11, 29].map((seed) => raster(art.bush(c, seed), 1.2)));

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setSize(canvas.width, canvas.height, false);
  renderer.setClearColor(c.palette.sky2);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 9 / 16, 0.5, 600);
  scene.add(camera);

  const owned: { dispose(): void }[] = [];
  const texture = (source: HTMLCanvasElement | HTMLImageElement) => {
    const t = new THREE.CanvasTexture(source);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    owned.push(t);
    return t;
  };
  /** Bidang bergambar. Urutan gambar mengikuti kedalaman (dari jauh ke dekat). */
  const plane = (map: THREE.Texture, w: number, h: number, x: number, y: number, z: number, parent: THREE.Object3D = scene) => {
    const geometry = new THREE.PlaneGeometry(w, h);
    const material = new THREE.MeshBasicMaterial({ map, transparent: true, depthTest: false, depthWrite: false });
    owned.push(geometry, material);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.renderOrder = z;
    parent.add(mesh);
    return mesh;
  };
  const opacity = (mesh: THREE.Mesh, value: number) => {
    (mesh.material as THREE.MeshBasicMaterial).opacity = value;
    mesh.visible = value > 0.01;
  };
  /** Letakkan persegi rancangan studio pada kedalaman z; dari posisi akhir kamera terlihat sama persis. */
  const fit = (map: THREE.Texture, r: { x: number; y: number; w: number; h: number }, z: number) => {
    const k = (D - z) / D / 100;
    return plane(map, r.w * k, r.h * k, (r.x + r.w / 2 - 450) * k, (800 - r.y - r.h / 2) * k, z);
  };
  const full = (map: THREE.Texture, z: number, over = 1) => {
    const k = ((D - z) / D) * over;
    return plane(map, 9 * k, 16 * k, 0, 0, z);
  };

  // Latar jauh
  if (a.custom) {
    const cover = Math.max(9 / a.custom.width, 16 / a.custom.height) * ((D + 120) / D) * 1.2;
    // Langit di atas lukisan memakai warna tepi atas lukisan itu sendiri.
    const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
    probe.drawImage(a.custom, 0, 0, a.custom.width, a.custom.height * 0.05, 0, 0, 1, 1);
    const [red, green, blue] = probe.getImageData(0, 0, 1, 1).data;
    renderer.setClearColor(new THREE.Color().setRGB(red / 255, green / 255, blue / 255, THREE.SRGBColorSpace));
    plane(texture(fadeTop(a.custom)), a.custom.width * cover, a.custom.height * cover, 0, 0, -120);
  } else {
    full(texture(a.sky), -130, 1.7);
    full(texture(fadeTop(a.backdrop)), -90, 1.04);
    if (c.ground !== "polos") {
    const floor = plane(texture(floorCanvas(c)), 34, 90, 0, FLOOR, 15);
    floor.rotation.x = -Math.PI / 2;
    floor.renderOrder = -40;
    }
  }

  // Deretan rumpun bunga di kiri dan kanan jalan: penanda kedalaman utama.
  const bushMaps = bushes.map(texture);
  for (let i = 0; i < 11; i++) {
    const z = -24 + i * 5.6;
    // Latar lukisan sudah penuh bunga: sisakan yang dilewati kamera saja.
    if (c.ground === "polos" || (a.custom && z < 14)) continue;
    for (const side of [-1, 1]) {
      const size = 3.4 + ((i * 7 + side + 3) % 3) * 0.5;
      const mesh = plane(bushMaps[(i + (side + 1) / 2) % 2], size, size, side * (4.6 + (i % 2) * 0.7), FLOOR + size * 0.36, z + side * 0.9);
      if (z > -2 && z < 4) mesh.position.x = side * 5.8;
    }
  }

  // Pengantin dan benda pasangan
  let couple: HTMLCanvasElement = a.couple;
  const rect = coupleRect(c, a);
  if (a.photo) {
    const pad = 16;
    couple = document.createElement("canvas");
    couple.width = Math.ceil(rect.w + pad * 2);
    couple.height = Math.ceil(rect.h + pad * 2);
    const g = couple.getContext("2d")!;
    g.translate(pad - rect.x, pad - rect.y);
    drawCouple(g, c, a);
    Object.assign(rect, { x: rect.x - pad, y: rect.y - pad, w: couple.width, h: couple.height });
  }
  fit(texture(couple), rect, 0);
  for (const p of c.props) {
    const img = a.props.get(p.kind);
    if (!img) continue;
    // Benda di depan/belakang pengantin diberi kedalaman sesuai posisinya.
    const z = Math.max(-2.5, Math.min(4, (p.y - c.couple.y) / 80));
    const mesh = fit(texture(img), propRect(p), p.y > c.couple.y ? Math.max(0.05, z) : Math.min(-0.05, z));
    if (p.flip) mesh.scale.x = -1;
  }

  // Gapura: satu membingkai pengantin, dua lagi ditembus kamera.
  const framing = full(texture(a.archFar), -3);
  const nearMap = texture(a.archNear);
  const gates = [23, 32].map((z, i) => {
    const s = 0.86 - i * 0.06;
    return plane(nearMap, 9 * s, 16 * s, 0, FLOOR + 8 * s - 0.6, z);
  });
  const fore = plane(texture(a.fore), 7.6, 13.5, 0, 0, 36);

  // Kelopak / cahaya / salju di ruang 3D
  const COUNT = c.particle === "none" ? 0 : 260;
  const seeds = Array.from({ length: COUNT }, (_, i) => {
    const r = (n: number) => { const v = Math.sin((i + 1) * n) * 43758.5; return v - Math.floor(v); };
    return { x: (r(12.9) - 0.5) * 22, y: r(78.2) * 20, z: -6 + r(39.4) * 46, s: 0.6 + r(5.1), p: r(9.7) * 6.28 };
  });
  const petal = c.particle === "petals" || c.particle === "leaves";
  const dotGeometry = new THREE.PlaneGeometry(petal ? 0.26 : 0.12, petal ? 0.17 : 0.12);
  const dotCanvas = document.createElement("canvas");
  dotCanvas.width = dotCanvas.height = 64;
  const dg = dotCanvas.getContext("2d")!;
  dg.fillStyle = c.particle === "petals" ? c.palette.flower : c.particle === "leaves" ? c.palette.leaf : c.particle === "snow" ? "#ffffff" : "#ffeaa8";
  dg.beginPath();
  dg.arc(32, 32, 31, 0, Math.PI * 2);
  dg.fill();
  const dotMaterial = new THREE.MeshBasicMaterial({ map: texture(dotCanvas), transparent: true, opacity: 0.85, depthTest: false, depthWrite: false, side: THREE.DoubleSide });
  owned.push(dotGeometry, dotMaterial);
  const dots = new THREE.InstancedMesh(dotGeometry, dotMaterial, Math.max(1, COUNT));
  dots.visible = COUNT > 0;
  dots.frustumCulled = false;
  dots.renderOrder = 100;
  scene.add(dots);
  const dummy = new THREE.Object3D();

  // Cahaya hangat dan judul menempel pada kamera.
  const HUD = 10;
  const hudH = 2 * HUD * Math.tan(THREE.MathUtils.degToRad(FOV / 2));
  const hud = (map: THREE.Texture, order: number) => {
    const mesh = plane(map, (hudH * 9) / 16, hudH, 0, 0, -HUD, camera);
    mesh.renderOrder = order;
    return mesh;
  };
  hud(texture(overlay((g) => {
    const glow = g.createRadialGradient(450, 760, 80, 450, 760, 900);
    glow.addColorStop(0, "rgba(255,244,214,0.10)");
    glow.addColorStop(0.55, "rgba(255,244,214,0.02)");
    glow.addColorStop(1, "rgba(60,30,40,0.18)");
    g.fillStyle = glow;
    g.fillRect(0, 0, 900, 1600);
  })), 200);
  const title = hud(texture(overlay((g) => drawTitle(g, c, fonts, 1, 0))), 300);

  return {
    render(t, pointer) {
      const fly = span(t, 3.6, 11.5);
      const near = span(t, 11, 13.5);
      const tilt = 1 - span(t, 1.8, 4.2);
      const z = lerp(lerp(44, D, fly), D - 1.6, near);
      // Ayunan halus + gerak mengikuti sentuhan/kemiringan HP agar kedalaman terasa.
      const sway = Math.sin(t * 0.55) * 0.45;
      camera.position.set(sway + pointer.x * 1.1, pointer.y * 0.6 - near * 0.25, z);
      camera.lookAt(camera.position.x * 0.25, camera.position.y * 0.25, -4);
      camera.rotateX(tilt * 0.34);

      const appear = span(t, 2.2, 4);
      for (const gate of gates) opacity(gate, appear * clamp((z - gate.position.z - 1.5) / 4));
      opacity(fore, appear * clamp((z - fore.position.z - 1.5) / 5));
      opacity(framing, appear);

      for (let i = 0; i < COUNT; i++) {
        const s = seeds[i];
        const fall = c.particle === "stars" ? 0.12 : 0.55 + s.s * 0.5;
        dummy.position.set(s.x + Math.sin(t * 0.8 + s.p) * 0.6, ((((s.y - t * fall) % 20) + 20) % 20) - 8, s.z);
        dummy.rotation.set(petal ? t * s.s + s.p : 0, petal ? t * 0.7 + s.p : 0, t * 0.4 + s.p);
        dummy.scale.setScalar(c.particle === "stars" ? 0.3 + Math.abs(Math.sin(t * 1.6 + s.p)) : s.s);
        dummy.updateMatrix();
        dots.setMatrixAt(i, dummy.matrix);
      }
      dots.instanceMatrix.needsUpdate = true;

      const opening = span(t, 0.2, 1.4) * (1 - span(t, 4, 5.2));
      const closing = span(t, 12.4, 14);
      opacity(title, Math.max(opening, closing));
      title.position.y = closing > 0 ? (110 / 1600) * hudH : 0;

      renderer.render(scene, camera);
    },
    dispose() {
      owned.forEach((o) => o.dispose());
      dots.dispose();
      renderer.dispose();
    },
  };
}
