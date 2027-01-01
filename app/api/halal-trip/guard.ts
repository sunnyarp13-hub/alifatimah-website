import { NoTable } from "@/lib/kalkulator-store";
import { adminReady, isAdmin } from "@/lib/undangan/codes";
import { fail, limited, storeError } from "@/lib/undangan/http";

export function refuse(request: Request) {
  if (limited(request, "halal-trip", 100)) return fail(429, "Terlalu banyak percobaan. Coba lagi nanti.");
  if (!adminReady()) return fail(503, "ADMIN_PASSWORD (minimal 8 karakter) belum diisi di server.");
  return isAdmin(request) ? null : fail(403, "Kata sandi admin salah.");
}
export const broken = (e: unknown) =>
  e instanceof NoTable ? fail(503, "Tabel kalkulator belum dibuat di Supabase (supabase/kalkulator.sql).") : storeError(e);
