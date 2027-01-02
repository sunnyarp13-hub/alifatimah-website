/**
 * Penyimpanan Halal Trip. HANYA untuk server.
 * Online: menumpang tabel `kalkulator` di Supabase (supabase/kalkulator.sql), jadi tidak perlu SQL baru:
 * baris id=2 berisi daftar paket, baris id=3 katalog paket wedding (lib/paket-store.ts), baris id>=1000 berisi foto unggahan dan pendaftaran klien
 * (pendaftaran ditandai jenis="daftar"). Lokal: .data/halal-trip.json.
 */
import { randomInt } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Booking } from "@/lib/halal-trip-booking";
import { NoTable } from "@/lib/kalkulator-store";
import { StoreOff } from "@/lib/undangan/store";
import { DEFAULT_TRIPS, cleanTrips, type Trip } from "@/lib/halal-trip";

const SUPABASE = process.env.SUPABASE_URL?.replace(/\/$/, "");
const SECRET = process.env.SUPABASE_SERVICE_ROLE_KEY;
const FILE = path.join(process.cwd(), ".data", "halal-trip.json");
const local = () => !(SUPABASE && SECRET) && !process.env.VERCEL;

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
  const body = await res.text();
  return body ? JSON.parse(body) : null;
}

export async function readRow(id: number): Promise<Record<string, unknown> | undefined> {
  if (!local()) return (await rest(`kalkulator?id=eq.${id}&select=vendors`))[0]?.vendors;
  try { return JSON.parse(await readFile(FILE, "utf8"))[id]; }
  catch (e) { if ((e as NodeJS.ErrnoException).code === "ENOENT") return undefined; throw e; }
}

export async function writeRow(id: number, value: Record<string, unknown>) {
  if (!local()) {
    await rest("kalkulator", { method: "POST", body: JSON.stringify({ id, vendors: value, updated_at: new Date().toISOString() }) });
    return;
  }
  let all: Record<string, unknown> = {};
  try { all = JSON.parse(await readFile(FILE, "utf8")); }
  catch (e) { if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e; }
  await mkdir(path.dirname(FILE), { recursive: true });
  await writeFile(FILE, JSON.stringify({ ...all, [id]: value }));
}

/** Belum pernah disimpan = isi bawaan; daftar yang sengaja dikosongkan tetap kosong. */
export async function getTrips(): Promise<Trip[]> {
  const row = await readRow(2);
  return row ? cleanTrips(row.trips) : DEFAULT_TRIPS;
}
export const saveTrips = (trips: Trip[]) => writeRow(2, { trips });

export async function addPhoto(data: string) {
  const id = randomInt(1000, 2_000_000_000);
  await writeRow(id, { photo: data });
  return `/api/halal-trip/foto/${id}`;
}
export async function getPhoto(id: number) {
  const data = (await readRow(id))?.photo;
  return typeof data === "string" ? Buffer.from(data.slice(data.indexOf(",") + 1), "base64") : null;
}

export async function addBooking(booking: Omit<Booking, "id" | "createdAt">) {
  await writeRow(randomInt(1000, 2_000_000_000), { jenis: "daftar", createdAt: new Date().toISOString(), ...booking });
}

/** Semua baris dengan penanda `jenis` tertentu (pendaftaran, kode Wedding Kit). */
export async function listRows(jenis: string): Promise<[number, Record<string, unknown>][]> {
  if (!local()) {
    const found = (await rest(`kalkulator?vendors->>jenis=eq.${jenis}&select=id,vendors&order=updated_at.desc&limit=500`)) as { id: number; vendors: Record<string, unknown> }[];
    return found.map((r) => [r.id, r.vendors]);
  }
  let all: Record<string, Record<string, unknown>> = {};
  try { all = JSON.parse(await readFile(FILE, "utf8")); }
  catch (e) { if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e; }
  return Object.entries(all).filter(([, v]) => v.jenis === jenis).map(([id, v]) => [Number(id), v]);
}

export async function removeRow(id: number, jenis: string) {
  if (!local()) {
    await rest(`kalkulator?id=eq.${id}&vendors->>jenis=eq.${jenis}`, { method: "DELETE" });
    return;
  }
  const all = JSON.parse(await readFile(FILE, "utf8"));
  if (all[id]?.jenis === jenis) delete all[id];
  await writeFile(FILE, JSON.stringify(all));
}

/** Terbaru di atas. Berisi data pribadi: hanya untuk admin. */
export async function listBookings(): Promise<Booking[]> {
  const rows = await listRows("daftar");
  return rows.map(([id, v]) => ({ ...(v as unknown as Booking), id })).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export const removeBooking = (id: number) => removeRow(id, "daftar");
