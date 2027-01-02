/**
 * Penyimpanan undangan. HANYA untuk server.
 * - Online: Supabase (SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY), skema di supabase/schema.sql.
 * - Komputer lokal tanpa Supabase: file .data/undangan.json.
 */
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { adminReady } from "./codes";
import { sanitize, type SceneConfig } from "@/lib/scene/config";
import { cleanName, sanitizeDetails, sanitizeInvitees, type Details, type Guest, type Invitee, type Present } from "./details";

export interface Invitation { slug: string; design: SceneConfig; details: Details }
interface Row { slug: string; key_hash: string; design: unknown; details: unknown; invitees?: unknown; sheet?: string; song?: string }
interface GuestRow { slug: string; name: string; attendance: Guest["attendance"]; count: number; message: string; reason?: string; created_at: string }

const SUPABASE = process.env.SUPABASE_URL?.replace(/\/$/, "");
const SECRET = process.env.SUPABASE_SERVICE_ROLE_KEY;
const FILE = path.join(process.cwd(), ".data", "undangan.json");

export class StoreOff extends Error {}

async function rest(query: string, init: RequestInit = {}, prefer = "return=minimal") {
  const res = await fetch(`${SUPABASE}/rest/v1/${query}`, {
    ...init,
    cache: "no-store",
    headers: { apikey: SECRET!, ...(SECRET!.startsWith("eyJ") ? { Authorization: `Bearer ${SECRET}` } : {}), "Content-Type": "application/json", Prefer: prefer },
  });
  if (!res.ok) throw new Error(`Supabase ${res.status}: ${await res.text()}`);
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

interface PresentRow { slug: string; name_key: string; name: string; count: number; created_at: string; gate?: string; staff?: string; souvenir?: boolean; manual?: boolean }
interface PhotoRow { slug: string; n: number; data: string; version: number; x?: number; y?: number }
export interface AccessCode { code: string; client: string; slug: string | null; created_at: string }
type Db = { pengaturan?: Record<string, string>; undangan: Row[]; tamu: GuestRow[]; kode?: AccessCode[]; hadir?: PresentRow[]; foto?: PhotoRow[] };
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

const same = (a: string, b: string) => timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());
/**
 * Turunan memakai rahasia server juga, bukan kata sandi admin saja: pemegang satu kunci
 * tidak boleh bisa menebak-nebak kata sandi admin dari kunci itu.
 */
const derive = (data: string) => (adminReady() ? createHmac("sha256", `${SECRET ?? ""}\n${process.env.ADMIN_PASSWORD}`).update(data).digest("base64url") : "");
/** Kunci admin Alifatimah per undangan; tautan kelola klien tetap berlaku. Ganti ADMIN_PASSWORD untuk mencabutnya. */
const adminOf = (keyHash: string) => derive(`${keyHash}:admin`);
const owns = (r: Row, key: string) => Boolean(key) && (same(hash(key), r.key_hash) || (adminReady() && same(key, adminOf(r.key_hash))));
/** Kunci dari pintu klien. Mencabut kode mematikan kunci ini. */
const clientOf = (keyHash: string, code: string) => derive(`${keyHash}:klien:${code}`);
export async function clientKey(slug: string, code: string) {
  const r = await row(slug);
  return r ? clientOf(r.key_hash, code) : "";
}
async function canManage(r: Row, key: string) {
  if (owns(r, key)) return true;
  if (!key || !adminReady()) return false;
  const codes: AccessCode[] = online() ? await rest(`kode?slug=eq.${r.slug}&select=*`) : ((await load()).kode ?? []).filter((k) => k.slug === r.slug);
  return codes.some((k) => same(key, clientOf(r.key_hash, k.code)));
}
export async function isOwner(slug: string, key: string) {
  const r = await row(slug);
  return r ? canManage(r, key) : false;
}
export async function adminKey(slug: string) {
  const r = await row(slug);
  return r ? adminOf(r.key_hash) : "";
}

/** Alamat spreadsheet CRM Alifatimah. Kosong bila belum diatur atau supabase/crm.sql belum dijalankan. */
export async function getCrm(): Promise<string> {
  if (!online()) return (await load()).pengaturan?.crm ?? "";
  return (await rest("pengaturan?kunci=eq.crm&select=nilai").catch(() => []))[0]?.nilai ?? "";
}
export async function saveCrm(url: string) {
  if (online()) await rest("pengaturan", { method: "POST", body: JSON.stringify({ kunci: "crm", nilai: url }) }, "return=minimal,resolution=merge-duplicates");
  else await mutate((db) => { (db.pengaturan ??= {}).crm = url; });
}
export async function listSlugs(): Promise<string[]> {
  const rows: { slug: string }[] = online() ? await rest("undangan?select=slug&limit=2000") : (await load()).undangan;
  return rows.map((r) => r.slug);
}
/** Nama klien pemilik undangan, dari daftar kode akses. */
export async function clientName(slug: string): Promise<string> {
  return (await listCodes()).find((k) => k.slug === slug)?.client ?? "";
}

export async function listCodes(): Promise<AccessCode[]> {
  if (online()) return rest("kode?select=*&order=created_at.desc&limit=1000");
  return [...((await load()).kode ?? [])].reverse();
}
export async function getCode(code: string): Promise<AccessCode | null> {
  const found = online() ? (await rest(`kode?code=eq.${code}&select=*`))[0] : (await load()).kode?.find((k) => k.code === code);
  return found ?? null;
}
export async function addCode(code: string, client: string) {
  const next: AccessCode = { code, client, slug: null, created_at: new Date().toISOString() };
  if (online()) await rest("kode", { method: "POST", body: JSON.stringify(next) });
  else await mutate((db) => (db.kode ??= []).push(next));
}
export async function removeCode(code: string) {
  if (online()) await rest(`kode?code=eq.${code}`, { method: "DELETE" });
  else await mutate((db) => { db.kode = db.kode?.filter((k) => k.code !== code); });
}

/** Menandai kode terpakai hanya bila masih kosong, agar dua permintaan bersamaan tidak lolos keduanya. */
async function claim(code: string, slug: string) {
  if (online()) return (await rest(`kode?code=eq.${code}&slug=is.null`, { method: "PATCH", body: JSON.stringify({ slug }) }, "return=representation")).length === 1;
  let won = false;
  await mutate((db) => {
    const k = db.kode?.find((x) => x.code === code && !x.slug);
    if (k) { k.slug = slug; won = true; }
  });
  return won;
}

/** Nama yang dipakai halaman tetap di bawah /undangan. */
const RESERVED = ["admin", "buat", "masuk", "foto", "hadir", "kelola", "lihat", "sapa", "studio", "tema", "u", "aisyah-ahmad", "aisyah-ahmad-noir"];
export const slugTaken = async (slug: string) => RESERVED.includes(slug) || Boolean(await row(slug));

/** `null` bila kode sudah dipakai. */
export async function createInvitation(code: string, design: SceneConfig, details: Details, custom = "") {
  const base = `${design.bride} ${design.groom}`.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "undangan";
  // Cukup nama pengantin; akhiran acak hanya bila sudah dipakai.
  const slug = custom || (base.length >= 3 && !(await slugTaken(base)) ? base : `${base}-${randomBytes(3).toString("hex")}`);
  const key = randomBytes(18).toString("base64url");
  const next: Row = { slug, key_hash: hash(key), design, details };
  if (online()) await rest("undangan", { method: "POST", body: JSON.stringify(next) });
  else await mutate((db) => db.undangan.push(next));
  if (await claim(code, slug)) return { slug, key };
  // Kalah cepat dengan permintaan lain: batalkan.
  if (online()) await rest(`undangan?slug=eq.${slug}`, { method: "DELETE" });
  else await mutate((db) => { db.undangan = db.undangan.filter((u) => u.slug !== slug); });
  return null;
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

/** Kunci petugas penerima tamu: diturunkan dari kunci pemilik, hanya untuk absensi. */
const staffOf = (keyHash: string) => createHash("sha256").update(`${keyHash}:petugas`).digest("base64url").slice(0, 32);
export async function staffKey(slug: string) {
  const r = await row(slug);
  return r ? staffOf(r.key_hash) : "";
}
export async function isStaff(slug: string, key: string) {
  const r = await row(slug);
  if (!r || !key) return false;
  return same(key, staffOf(r.key_hash)) || canManage(r, key);
}

/** Nama tersimpan tanpa nomor urut; bila isinya hanya angka, dibiarkan apa adanya. */
const shown = (name: string) => cleanName(name) || name;

/** Kunci baris absensi milik satu tamu, termasuk yang tersimpan dengan nomor urut. */
async function presentKeys(slug: string, name: string) {
  const rows: PresentRow[] = online()
    ? await rest(`hadir?slug=eq.${slug}&select=name_key&limit=2000`)
    : ((await load()).hadir ?? []).filter((h) => h.slug === slug);
  const wanted = shown(name).toLowerCase();
  return rows.map((h) => h.name_key).filter((key) => shown(key).toLowerCase() === wanted);
}

export async function listPresent(slug: string): Promise<Present[]> {
  if (!validSlug(slug)) return [];
  const rows: PresentRow[] = online()
    ? await rest(`hadir?slug=eq.${slug}&select=*&order=created_at.desc&limit=2000`)
    : ((await load()).hadir ?? []).filter((h) => h.slug === slug).reverse();
  // Catatan lama yang bernomor dan yang tidak, untuk nama sama, dihitung sekali: kedatangan pertama.
  const first = new Map(rows.map((h) => [shown(h.name).toLowerCase(), h]));
  return rows.filter((h) => first.get(shown(h.name).toLowerCase()) === h).map((h) => ({ name: shown(h.name), count: h.count, createdAt: h.created_at, gate: h.gate ?? "", staff: h.staff ?? "", souvenir: h.souvenir === true, manual: h.manual }));
}

/** Nama yang sama tidak dicatat dua kali: waktu kedatangan pertama yang dipakai. */
export async function addPresent(slug: string, name: string, count: number, gate: string, staff: string, manual: boolean) {
  const next: PresentRow = { slug, name_key: name.toLowerCase(), name, count, gate, staff, manual, souvenir: false, created_at: new Date().toISOString() };
  if ((await presentKeys(slug, name)).length) return;
  if (online()) {
    const base: PresentRow = { ...next };
    delete base.manual;
    const insert = (row: object) => rest("hadir", { method: "POST", body: JSON.stringify(row) }, "return=minimal,resolution=ignore-duplicates");
    // Kolom manual baru ada setelah supabase/manual.sql dijalankan; absensi tidak boleh gagal karenanya.
    await insert(next).catch(() => insert(base));
  }
  else await mutate((db) => { if (!(db.hadir ??= []).some((h) => h.slug === slug && h.name_key === next.name_key)) db.hadir.push(next); });
}

export async function setSouvenir(slug: string, name: string, souvenir: boolean) {
  const keys = await presentKeys(slug, name);
  if (online()) for (const key of keys) await rest(`hadir?slug=eq.${slug}&name_key=eq.${encodeURIComponent(key)}`, { method: "PATCH", body: JSON.stringify({ souvenir }) });
  else await mutate((db) => { for (const h of db.hadir ?? []) if (h.slug === slug && keys.includes(h.name_key)) h.souvenir = souvenir; });
}

export async function listPhotos(slug: string): Promise<{ n: number; version: number; x: number; y: number }[]> {
  if (!validSlug(slug)) return [];
  const rows: PhotoRow[] = online() ? await rest(`foto?slug=eq.${slug}&select=n,version,x,y&order=n`) : ((await load()).foto ?? []).filter((f) => f.slug === slug);
  return rows.map(({ n, version, x = 50, y = 50 }) => ({ n, version, x, y })).sort((a, b) => a.n - b.n);
}
export async function getPhoto(slug: string, n: number): Promise<Buffer | null> {
  if (!validSlug(slug)) return null;
  const r: PhotoRow | undefined = online() ? (await rest(`foto?slug=eq.${slug}&n=eq.${n}&select=data`))[0] : (await load()).foto?.find((f) => f.slug === slug && f.n === n);
  return r ? Buffer.from(r.data, "base64") : null;
}
export async function savePhoto(slug: string, n: number, data: Buffer, x: number, y: number) {
  const next: PhotoRow = { slug, n, data: data.toString("base64"), version: Date.now(), x, y };
  if (online()) await rest("foto", { method: "POST", body: JSON.stringify(next) }, "return=minimal,resolution=merge-duplicates");
  else await mutate((db) => { db.foto = [...(db.foto ?? []).filter((f) => f.slug !== slug || f.n !== n), next]; });
}
export async function movePhoto(slug: string, n: number, x: number, y: number) {
  if (online()) await rest(`foto?slug=eq.${slug}&n=eq.${n}`, { method: "PATCH", body: JSON.stringify({ x, y }) });
  else await mutate((db) => { Object.assign(db.foto?.find((f) => f.slug === slug && f.n === n) ?? {}, { x, y }); });
}
export async function removePhoto(slug: string, n: number) {
  if (online()) await rest(`foto?slug=eq.${slug}&n=eq.${n}`, { method: "DELETE" });
  else await mutate((db) => { db.foto = db.foto?.filter((f) => f.slug !== slug || f.n !== n); });
}

export async function removePresent(slug: string, name: string) {
  const keys = await presentKeys(slug, name);
  if (online()) for (const key of keys) await rest(`hadir?slug=eq.${slug}&name_key=eq.${encodeURIComponent(key)}`, { method: "DELETE" });
  else await mutate((db) => { db.hadir = db.hadir?.filter((h) => h.slug !== slug || !keys.includes(h.name_key)); });
}

export async function addGuest(slug: string, guest: Omit<Guest, "createdAt">) {
  const next: GuestRow = { slug, ...guest, created_at: new Date().toISOString() };
  if (online()) {
    const { reason, ...base } = next;
    const insert = (row: object) => rest("tamu", { method: "POST", body: JSON.stringify(row) });
    // Kolom alasan baru ada setelah supabase/alasan.sql dijalankan; konfirmasi tamu tidak boleh gagal karenanya.
    await (reason ? insert(next).catch(() => insert(base)) : insert(base));
  }
  else await mutate((db) => db.tamu.push(next));
}

export async function listGuests(slug: string): Promise<Guest[]> {
  if (!validSlug(slug)) return [];
  const rows: GuestRow[] = online()
    ? await rest(`tamu?slug=eq.${slug}&select=*&order=created_at.desc&limit=2000`)
    : (await load()).tamu.filter((t) => t.slug === slug).reverse();
  return rows.map((t) => ({ name: shown(t.name), attendance: t.attendance, count: t.count, message: t.message, reason: t.reason ?? "", createdAt: t.created_at }));
}
