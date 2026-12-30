/**
 * Daftar vendor Kalkulator Wedding yang bisa diubah dari /kalkulator/admin. HANYA untuk server.
 * Online: tabel `kalkulator` di Supabase (supabase/kalkulator.sql). Lokal: .data/kalkulator.json.
 * Halaman klien hanya menerima nama dan harga publish (lihat publicVendors).
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { StoreOff } from "@/lib/undangan/store";
import { ADDONS, VENDORS, type Addons, type Vendor, type Vendors } from "@/lib/vendors";

const SUPABASE = process.env.SUPABASE_URL?.replace(/\/$/, "");
const SECRET = process.env.SUPABASE_SERVICE_ROLE_KEY;
const FILE = path.join(process.cwd(), ".data", "kalkulator.json");

export class NoTable extends Error {}

const amount = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? Math.round(v) : null);

export function cleanList(input: unknown): Vendor[] {
  if (!Array.isArray(input)) return [];
  const seen = new Set<string>();
  return input.flatMap((item) => {
    const v = (item && typeof item === "object" ? item : {}) as Record<string, unknown>;
    const name = typeof v.name === "string" ? v.name.trim().slice(0, 80) : "";
    if (!name || seen.has(name)) return [];
    seen.add(name);
    return [{ name, price: amount(v.price), cost: amount(v.cost) }];
  }).slice(0, 20);
}

// Isi bawaan versi pertama. Bila yang tersimpan masih sama persis (belum pernah diubah), pakai bawaan terbaru.
const FIRST: Record<string, string> = {
  venue: "Venue pilihan:0", katering: "Sesuai paket:75000", dekorasi: "White Clover:4000000",
  mua: "Adel Bandung:4000000,Desivilla:5000000", ortu: "Sesuai paket:1500000", foto: "Sesuai paket:1500000",
  wcc: "Sesuai paket:500000", mc: "Sesuai paket:1000000", wo: "Alifatimah:1000000",
};
const untouched = (key: string, list: Vendor[]) =>
  list.every((v) => v.cost == null) && list.map((v) => `${v.name}:${v.price}`).join() === FIRST[key];

/** Hanya layanan yang dikenal; yang kosong memakai isi bawaan. */
export function cleanVendors(input: unknown): Vendors {
  const source = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  return Object.fromEntries(Object.entries(VENDORS).map(([key, fallback]) => {
    const list = cleanList(source[key]);
    return [key, list.length && !untouched(key, list) ? list : fallback];
  })) as Vendors;
}

/** Bagian yang belum pernah disimpan memakai bawaan; daftar kosong tetap kosong. */
export function cleanAddons(input: unknown): Addons {
  const source = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  return Object.fromEntries((Object.keys(VENDORS) as (keyof Vendors)[]).map((key) =>
    [key, source[key] === undefined ? (ADDONS[key] ?? []) : cleanList(source[key])])) as Addons;
}

export interface Data { vendors: Vendors; addons: Addons }
/** Tersimpan sebagai satu objek: daftar vendor per bagian, ditambah kunci `addons`. */
const cleanData = (raw: unknown): Data => ({ vendors: cleanVendors(raw), addons: cleanAddons((raw as { addons?: unknown } | null | undefined)?.addons) });

/** Halaman klien hanya menerima nama vendor, tanpa harga apa pun. */
export const vendorNames = (all: Vendors | Addons) =>
  Object.fromEntries(Object.entries(all).map(([key, list]) => [key, list.map((v) => v.name)])) as Record<keyof Vendors, string[]>;

/** Ganti vendor = harga vendor bawaan dikeluarkan, harga vendor pilihan dimasukkan. Dihitung di server. */
export function estimate({ vendors: all, addons }: Data, pax: number, chosen: Record<string, unknown>, extras: Record<string, unknown>) {
  let diffs = 0;
  let perPax = 75_000;
  const unpriced: string[] = [];
  for (const [key, list] of Object.entries(all)) {
    const base = list[0];
    const picked = list.find((v) => v.name === chosen[key]) ?? base;
    const known = picked === base || (picked.price !== null && base.price !== null);
    if (!known) unpriced.push(key);
    else if (picked !== base) diffs += (picked.price! - base.price!) * (key === "katering" ? 100 : 1);
    if (key === "katering") perPax = (known ? picked.price : base.price) ?? perPax;
  }
  const unpricedExtras: string[] = [];
  for (const [key, list] of Object.entries(addons)) {
    const picked = (extras[key] ?? {}) as Record<string, unknown>;
    for (const item of list) {
      if (!Object.hasOwn(picked, item.name)) continue;
      const qty = Math.min(2000, Math.max(1, Math.floor(Number(picked[item.name]) || 1)));
      if (item.price === null) unpricedExtras.push(`${key}:${item.name}`);
      else diffs += item.price * qty;
    }
  }
  return { total: 21_000_000 + (pax - 100) * perPax + diffs, unpriced, unpricedExtras };
}

/** Paket bawaan dengan tamu terbanyak (kelipatan 5, 100–300) yang masih masuk budget. */
export function packageFor(data: Data, budget: number) {
  const base = estimate(data, 100, {}, {}).total;
  const perPax = estimate(data, 101, {}, {}).total - base;
  const extra = perPax > 0 ? Math.floor((budget - base) / perPax / 5) * 5 : 0;
  const pax = 100 + Math.min(200, Math.max(0, extra));
  return { pax, ...estimate(data, pax, {}, {}) };
}

async function rest(query: string, init: RequestInit = {}) {
  if (!SUPABASE || !SECRET) throw new StoreOff();
  const res = await fetch(`${SUPABASE}/rest/v1/${query}`, {
    ...init,
    cache: "no-store",
    headers: { apikey: SECRET, ...(SECRET.startsWith("eyJ") ? { Authorization: `Bearer ${SECRET}` } : {}), "Content-Type": "application/json", Prefer: "resolution=merge-duplicates,return=minimal" },
  });
  if (!res.ok) {
    const detail = await res.text();
    if (/PGRST205|42P01/.test(detail)) throw new NoTable();
    throw new Error(`Supabase ${res.status}: ${detail}`);
  }
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}
const local = () => !(SUPABASE && SECRET) && !process.env.VERCEL;

export async function getData(): Promise<Data> {
  if (local()) {
    try { return cleanData(JSON.parse(await readFile(FILE, "utf8"))); }
    catch (e) { if ((e as NodeJS.ErrnoException).code === "ENOENT") return cleanData({}); throw e; }
  }
  return cleanData((await rest("kalkulator?id=eq.1&select=vendors"))[0]?.vendors);
}

export async function saveData({ vendors, addons }: Data) {
  const stored = { ...vendors, addons };
  if (local()) {
    await mkdir(path.dirname(FILE), { recursive: true });
    await writeFile(FILE, JSON.stringify(stored));
    return;
  }
  await rest("kalkulator", { method: "POST", body: JSON.stringify({ id: 1, vendors: stored, updated_at: new Date().toISOString() }) });
}
