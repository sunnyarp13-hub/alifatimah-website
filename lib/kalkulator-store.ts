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

/** Hanya layanan yang dikenal; yang kosong memakai isi bawaan. */
export function cleanVendors(input: unknown): Vendors {
  const source = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  return Object.fromEntries(Object.entries(VENDORS).map(([key, fallback]) => {
    const list = cleanList(source[key]);
    return [key, list.length ? list : fallback];
  })) as Vendors;
}

/** Membuang harga vendor sebelum dikirim ke klien. */
export const publicVendors = (all: Vendors) =>
  Object.fromEntries(Object.entries(all).map(([key, list]) => [key, list.map(({ name, price }) => ({ name, price }))])) as Vendors;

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
