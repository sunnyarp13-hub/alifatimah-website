/**
 * Daftar vendor Kalkulator Wedding yang bisa diubah dari /kalkulator/admin. HANYA untuk server.
 * Online: tabel `kalkulator` di Supabase (supabase/kalkulator.sql). Lokal: .data/kalkulator.json.
 * Halaman klien hanya menerima nama dan harga publish (lihat publicVendors).
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { StoreOff } from "@/lib/undangan/store";
import { VENDORS, type Vendor, type Vendors } from "@/lib/vendors";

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

/** Halaman klien hanya menerima nama vendor, tanpa harga apa pun. */
export const vendorNames = (all: Vendors) =>
  Object.fromEntries(Object.entries(all).map(([key, list]) => [key, list.map((v) => v.name)])) as Record<keyof Vendors, string[]>;

/** Ganti vendor = harga vendor bawaan dikeluarkan, harga vendor pilihan dimasukkan. Dihitung di server. */
export function estimate(all: Vendors, pax: number, chosen: Record<string, unknown>) {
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
  return { total: 21_000_000 + (pax - 100) * perPax + diffs, unpriced };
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

export async function getVendors(): Promise<Vendors> {
  if (local()) {
    try { return cleanVendors(JSON.parse(await readFile(FILE, "utf8"))); }
    catch (e) { if ((e as NodeJS.ErrnoException).code === "ENOENT") return VENDORS; throw e; }
  }
  return cleanVendors((await rest("kalkulator?id=eq.1&select=vendors"))[0]?.vendors);
}

export async function saveVendors(vendors: Vendors) {
  if (local()) {
    await mkdir(path.dirname(FILE), { recursive: true });
    await writeFile(FILE, JSON.stringify(vendors));
    return;
  }
  await rest("kalkulator", { method: "POST", body: JSON.stringify({ id: 1, vendors, updated_at: new Date().toISOString() }) });
}
