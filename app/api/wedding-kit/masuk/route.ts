import { broken } from "@/app/api/halal-trip/guard";
import { ADMIN_PASS, endSession, findKitCode, startSession } from "@/lib/wedding-kit-access";
import { adminReady, cleanCode, isAdmin } from "@/lib/undangan/codes";
import { fail, limited, readBody } from "@/lib/undangan/http";

/** Klien masuk dengan kode; admin (header x-admin) masuk untuk melihat isinya. */
export async function POST(request: Request) {
  if (limited(request, "kit-masuk", 20)) return fail(429, "Terlalu banyak percobaan. Coba lagi beberapa menit lagi.");
  if (!adminReady()) return fail(503, "ADMIN_PASSWORD (minimal 8 karakter) belum diisi di server.");
  try {
    if (request.headers.has("x-admin")) {
      if (!isAdmin(request)) return fail(403, "Kata sandi admin salah.");
      await startSession(ADMIN_PASS);
      return Response.json({ ok: true });
    }
    const code = cleanCode((await readBody(request, 500))?.code);
    if (!code || !(await findKitCode(code))) return fail(403, "Kode akses tidak dikenal. Periksa lagi atau minta ke admin Alifatimah.");
    await startSession(code);
    return Response.json({ ok: true });
  } catch (e) { return broken(e); }
}

export async function DELETE() {
  await endSession();
  return Response.json({ ok: true });
}
