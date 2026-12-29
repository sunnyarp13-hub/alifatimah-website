import * as THREE from "three";

export const BOOK = { width: 2.1, height: 2.9, pages: 0.3, cover: 0.07 } as const;
export const PAGE_TOP = BOOK.cover + BOOK.pages;
export const SEGMENTS = 48;

const smooth = (t: number) => t * t * (3 - 2 * t);

/** Lembar halaman tersegmen: x = jarak dari punggung, z = tinggi buku. */
export function createPageGeometry() {
  const g = new THREE.PlaneGeometry(BOOK.width, BOOK.height, SEGMENTS, 1);
  g.rotateX(-Math.PI / 2);
  g.translate(BOOK.width / 2, 0, 0);
  return g;
}

/**
 * Membengkokkan halaman. progress 0 = rata di kanan, 1 = rebah di kiri.
 * Ujung bebas tertinggal di belakang pangkal sehingga kertas melengkung.
 */
export function bendPage(geometry: THREE.BufferGeometry, progress: number) {
  const pos = geometry.attributes.position as THREE.BufferAttribute;
  const ds = BOOK.width / SEGMENTS;
  const xs = [0];
  const ys = [0];
  for (let i = 1; i <= SEGMENTS; i++) {
    const s = (i - 0.5) / SEGMENTS;
    const angle = Math.PI * progress - 1.15 * Math.sin(Math.PI * progress) * s;
    xs[i] = xs[i - 1] + Math.cos(angle) * ds;
    ys[i] = ys[i - 1] + Math.sin(angle) * ds;
  }
  // Saat rebah di kiri, halaman turun dari puncak tumpukan ke sampul (lengkung selokan).
  const settle = smooth(progress) * progress;
  for (let v = 0; v < pos.count; v++) {
    const i = v % (SEGMENTS + 1);
    const drop = BOOK.pages * settle * smooth(Math.min(1, i / SEGMENTS / 0.4));
    pos.setX(v, xs[i]);
    pos.setY(v, ys[i] - drop);
  }
  pos.needsUpdate = true;
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
}
