/**
 * Penyimpanan undangan. HANYA untuk server.
 * - Online: Supabase (SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY), skema di supabase/schema.sql.
 * - Komputer lokal tanpa Supabase: file .data/undangan.json.
 */
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { sanitize, type SceneConfig } from "@/lib/scene/config";
import { sanitizeDetails, sanitizeInvitees, type Details, type Guest, type Invitee } from "./details";

export interface Invitation { slug: string; design: SceneConfig; details: Details }
interface Row { slug: string; key_hash: string; design: unknown; details: unknown; invitees?: unknown; sheet?: string; song?: string }
interface GuestRow { slug: string; name: string; attendance: Guest["attendance"]; count: number; message: string; created_at: string }

const SUPABASE = process.env.SUPABASE_URL?.replace(/\/$/, "");
const SECRET = process.env.SUPABASE_SERVICE_ROLE_KEY;
const FILE = path.join(process.cwd(), ".data", "undangan.json");

export class StoreOff extends Error {}

async function rest(query: string, init: RequestInit = {}) {
  const res = await fetch(`${SUPABASE}/rest/v1/${query}`, {
    ...init,
    cache: "no-store",
    headers: { apikey: SECRET!, ...(SECRET!.startsWith("eyJ") ? { Authorization: `Bearer ${SECRET}` } : {}), "Content-Type": "application/json", Prefer: "return=minimal" },
  });
  if (!res.ok) throw new Error(`Supabase ${res.status}: ${await res.text()}`);
  return init.method && init.method !== "GET" ? null : res.json();
}

type Db = { undangan: Row[]; tamu: GuestRow[] };
const online = () => {
  if (SUPABASE && SECRET) return true;
  // Di Vercel sistem file tidak menetap, jadi tanpa database fitur ini dimatikan.
  if (process.env.VERCEL) throw new StoreOff();
  return false;
};
async function load(): Promise<Db> {
  try { return JSON.parse(await readFile(FILE, "utf8")); }
  catch (e) { if ((e as NodeJS.ErrnoException).code === "ENOENT") return { undangan: [], tamu: [] }; throw e; }
}
// Antrean agar dua kiriman bersamaan tidak saling menimpa file.
let queue: Promise<unknown> = Promise.resolve();
function mutate(change: (db: Db) => void) {
  const run = queue.then(async () => {
    const db = await load();
    change(db);
    await mkdir(path.dirname(FILE), { recursive: true });
    await writeFile(FILE, JSON.stringify(db));
  });
  queue = run.catch(() => {});
  return run;
}

const hash = (key: string) => createHash("sha256").update(key).digest("hex");
export const validSlug = (s: string) => /^[a-z0-9-]{3,60}$/.test(s);

async function row(slug: string): Promise<Row | undefined> {
  if (!validSlug(slug)) return undefined;
  if (online()) return (await rest(`undangan?slug=eq.${slug}&select=slug,key_hash,design,details`))[0];
  return (await load()).undangan.find((u) => u.slug === slug);
}

export async function getInvitation(slug: string): Promise<Invitation | null> {
  const r = await row(slug);
  return r ? { slug: r.slug, design: sanitize(r.design), details: sanitizeDetails(r.details) } : null;
}

export async function isOwner(slug: string, key: string) {
  const r = await row(slug);
  return Boolean(r && key && timingSafeEqual(Buffer.from(hash(key)), Buffer.from(r.key_hash)));
}

export async function createInvitation(design: SceneConfig, details: Details) {
  const base = `${design.bride} ${design.groom}`.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "undangan";
  // Akhiran acak agar tautan tamu tidak mudah ditebak.
  const slug = `${base}-${randomBytes(3).toString("hex")}`;
  const key = randomBytes(18).toString("base64url");
  const next: Row = { slug, key_hash: hash(key), design, details };
  if (online()) await rest("undangan", { method: "POST", body: JSON.stringify(next) });
  else await mutate((db) => db.undangan.push(next));
  return { slug, key };
}

export async function updateInvitation(slug: string, design: SceneConfig, details: Details) {
  if (online()) await rest(`undangan?slug=eq.${slug}`, { method: "PATCH", body: JSON.stringify({ design, details }) });
  else await mutate((db) => { Object.assign(db.undangan.find((u) => u.slug === slug) ?? {}, { design, details }); });
}

/** Terpisah dari getInvitation agar nomor tamu tidak pernah ikut ke halaman publik. */
export async function getInvitees(slug: string): Promise<Invitee[]> {
  if (!validSlug(slug)) return [];
  const r = online() ? (await rest(`undangan?slug=eq.${slug}&select=invitees`))[0] : (await load()).undangan.find((u) => u.slug === slug);
  return sanitizeInvitees(r?.invitees);
}

export async function saveInvitees(slug: string, invitees: Invitee[]) {
  if (online()) await rest(`undangan?slug=eq.${slug}`, { method: "PATCH", body: JSON.stringify({ invitees }) });
  else await mutate((db) => { Object.assign(db.undangan.find((u) => u.slug === slug) ?? {}, { invitees }); });
}

export async function getSheet(slug: string): Promise<string> {
  if (!validSlug(slug)) return "";
  const r = online() ? (await rest(`undangan?slug=eq.${slug}&select=sheet`))[0] : (await load()).undangan.find((u) => u.slug === slug);
  return r?.sheet ?? "";
}

export async function saveSheet(slug: string, sheet: string) {
  if (online()) await rest(`undangan?slug=eq.${slug}`, { method: "PATCH", body: JSON.stringify({ sheet }) });
  else await mutate((db) => { Object.assign(db.undangan.find((u) => u.slug === slug) ?? {}, { sheet }); });
}

export async function getSong(slug: string): Promise<Buffer | null> {
  if (!validSlug(slug)) return null;
  const r = online() ? (await rest(`undangan?slug=eq.${slug}&select=song`))[0] : (await load()).undangan.find((u) => u.slug === slug);
  return r?.song ? Buffer.from(r.song, "base64") : null;
}

export async function saveSong(slug: string, data: Buffer) {
  const song = data.toString("base64");
  if (online()) await rest(`undangan?slug=eq.${slug}`, { method: "PATCH", body: JSON.stringify({ song }) });
  else await mutate((db) => { Object.assign(db.undangan.find((u) => u.slug === slug) ?? {}, { song }); });
}

export async function addGuest(slug: string, guest: Omit<Guest, "createdAt">) {
  const next: GuestRow = { slug, ...guest, created_at: new Date().toISOString() };
  if (online()) await rest("tamu", { method: "POST", body: JSON.stringify(next) });
  else await mutate((db) => db.tamu.push(next));
}

export async function listGuests(slug: string): Promise<Guest[]> {
  if (!validSlug(slug)) return [];
  const rows: GuestRow[] = online()
    ? await rest(`tamu?slug=eq.${slug}&select=*&order=created_at.desc&limit=2000`)
    : (await load()).tamu.filter((t) => t.slug === slug).reverse();
  return rows.map((t) => ({ name: t.name, attendance: t.attendance, count: t.count, message: t.message, createdAt: t.created_at }));
}
