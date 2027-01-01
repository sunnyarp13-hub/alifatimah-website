/** Pergantian undangan di satu HP: draf milik undangan lain tidak boleh terbawa. */
import { ADMIN_SESSION, CODE, DRAFT, EVENT, LINK, loadOwned, MANAGED, OWNED, read, STEP, write } from "./client";
import { draftSource } from "./photos";
import { saveSongDraft } from "./songDraft";
import { SLOT_COUNT } from "@/lib/undangan/details";

async function clearDraft() {
  for (const key of [DRAFT, EVENT, OWNED, STEP, LINK, CODE, MANAGED]) localStorage.removeItem(key);
  for (let n = 0; n < SLOT_COUNT; n++) await draftSource.remove(n).catch(() => {});
  await saveSongDraft(null);
}

/** Menyiapkan form untuk undangan baru dengan kode ini. Draf dengan kode yang sama dipertahankan. */
export async function startNew(code: string) {
  const before = String(read(CODE) ?? "");
  if (loadOwned() || (before && before !== code)) await clearDraft();
  write(CODE, code);
}

/** Admin keluar: kata sandi dan sisa undangan klien di HP ini dihapus. */
export async function signOut() {
  sessionStorage.removeItem(ADMIN_SESSION);
  await clearDraft();
}

/** Sebelum membuka undangan yang sudah ada. */
export async function openExisting(slug: string) {
  if (loadOwned()?.slug !== slug) await clearDraft();
}
