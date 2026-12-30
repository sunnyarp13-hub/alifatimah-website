/**
 * Penyimpanan peserta 1 SHAF. HANYA untuk server.
 * Online: tabel shaf_peserta di Supabase (supabase/shaf.sql). Lokal: .data/shaf.json.
 */
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { online, rest } from "@/lib/undangan/store";
import type { Answers, Participant, Status } from "./fields";

interface Row extends Participant { key_hash: string }
const FILE = path.join(process.cwd(), ".data", "shaf.json");
const hash = (key: string) => createHash("sha256").update(key).digest("hex");
const validCode = (code: string) => /^SHF-[A-F0-9]{8}$/.test(code);
const open = ({ code, status, data, created_at }: Row): Participant => ({ code, status, data, created_at });

async function load(): Promise<Row[]> {
  try { return JSON.parse(await readFile(FILE, "utf8")); }
  catch (e) { if ((e as NodeJS.ErrnoException).code === "ENOENT") return []; throw e; }
}
let queue: Promise<unknown> = Promise.resolve();
function mutate(change: (rows: Row[]) => Row[]) {
  const run = queue.then(async () => {
    const next = change(await load());
    await mkdir(path.dirname(FILE), { recursive: true });
    await writeFile(FILE, JSON.stringify(next));
  });
  queue = run.catch(() => {});
  return run;
}

export async function register(data: Answers) {
  const code = `SHF-${randomBytes(4).toString("hex").toUpperCase()}`;
  const key = randomBytes(18).toString("base64url");
  const row: Row = { code, key_hash: hash(key), status: "baru", data, created_at: new Date().toISOString() };
  if (online()) await rest("shaf_peserta", { method: "POST", body: JSON.stringify(row) });
  else await mutate((rows) => [...rows, row]);
  return { code, key };
}

/** Data peserta hanya untuk pemegang kunci pribadinya. */
export async function own(code: string, key: string): Promise<Participant | null> {
  if (!validCode(code) || !key) return null;
  const row: Row | undefined = online() ? (await rest(`shaf_peserta?code=eq.${code}&select=*`))[0] : (await load()).find((r) => r.code === code);
  return row && timingSafeEqual(Buffer.from(hash(key)), Buffer.from(row.key_hash)) ? open(row) : null;
}

export async function listAll(): Promise<Participant[]> {
  const rows: Row[] = online() ? await rest("shaf_peserta?select=*&order=created_at.desc&limit=1000") : (await load()).reverse();
  return rows.map(open);
}

export async function setStatus(code: string, status: Status) {
  if (!validCode(code)) return;
  if (online()) await rest(`shaf_peserta?code=eq.${code}`, { method: "PATCH", body: JSON.stringify({ status }) });
  else await mutate((rows) => rows.map((r) => (r.code === code ? { ...r, status } : r)));
}

export async function remove(code: string) {
  if (!validCode(code)) return;
  if (online()) await rest(`shaf_peserta?code=eq.${code}`, { method: "DELETE" });
  else await mutate((rows) => rows.filter((r) => r.code !== code));
}
