/** Kunci petugas di perangkat: dari tautan `#p=…`, lalu diingat. Hanya untuk klien. */
import { read, write } from "./client";

const store = (slug: string) => `alifatimah-petugas-${slug}`;
export const saveStaffKey = (slug: string, key: string) => write(store(slug), key);
export function loadStaffKey(slug: string) {
  const fromHash = location.hash.startsWith("#p=") ? location.hash.slice(3) : "";
  if (fromHash) saveStaffKey(slug, fromHash);
  return fromHash || (read(store(slug)) as string | null) || "";
}

export type StaffData = {
  title: string;
  invitees: { name: string; pax: number; vip: boolean; vvip?: boolean; table: string }[];
  present: import("@/lib/undangan/details").Present[];
  /** Google Sheet tersambung atau belum. */
  sheet?: boolean;
};
