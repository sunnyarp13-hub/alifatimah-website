/**
 * Daftar vendor Kalkulator Wedding yang bisa diubah dari /kalkulator/admin. HANYA untuk server.
 * Online: tabel `kalkulator` di Supabase (supabase/kalkulator.sql). Lokal: .data/kalkulator.json.
 * Daftar ini terlihat oleh publik, jadi hanya berisi nama vendor.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { StoreOff } from "@/lib/undangan/store";
import { VENDORS, type Vendors } from "@/lib/vendors";

const SUPABASE = process.env.SUPABASE_URL?.replace(/\/$/, "");
const SECRET = process.env.SUPABASE_SERVICE_ROLE_KEY;
const FILE = path.join(process.cwd(), ".data", "kalkulator.json");

/** Hanya kategori dan 4 wilayah yang dikenal; yang tidak lengkap memakai daftar bawaan. */
export function cleanVendors(input: unknown): Vendors {
  const source = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  return Object.fromEntries(Object.entries(VENDORS).map(([key, fallback]) => {
    const lists = source[key];
    return [key, fallback.map((list, i) => {
      const next = Array.isArray(lists) ? lists[i] : undefined;
      if (!Array.isArray(next)) return list;
      const names = next.filter((n): n is string => typeof n === "string").map((n) => n.trim().slice(0, 80)).filter(Boolean);
      return [...new Set(names)].slice(0, 100);
    })];
  })) as Vendors;
}

async function rest(query: string, init: RequestInit = {}) {
  if (!SUPABASE || !SECRET) throw new StoreOff();
  const res = await fetch(`${SUPABASE}/rest/v1/${query}`, {
    ...init,
    cache: "no-store",
    headers: { apikey: SECRET, ...(SECRET.startsWith("eyJ") ? { Authorization: `Bearer ${SECRET}` } : {}), "Content-Type": "application/json", Prefer: "resolution=merge-duplicates,return=minimal" },
  });
  if (!res.ok) throw new Error(`Supabase ${res.status}: ${await res.text()}`);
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
