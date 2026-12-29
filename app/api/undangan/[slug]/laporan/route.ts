import { fail, limited, storeError } from "@/lib/undangan/http";
import { attendancePdf } from "@/lib/undangan/pdf";
import { attendanceReport } from "@/lib/undangan/report";
import { getInvitation, getInvitees, isOwner, listGuests, listPresent } from "@/lib/undangan/store";

// Laporan berisi alasan tamu, jadi hanya untuk pemilik undangan.
export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (limited(request, "laporan", 60)) return fail(429, "Terlalu banyak permintaan. Coba lagi sebentar.");
  try {
    if (!(await isOwner(slug, request.headers.get("x-kunci") ?? ""))) return fail(403, "Tautan kelola tidak cocok.");
    const { design } = (await getInvitation(slug))!;
    const pdf = new URL(request.url).searchParams.get("format") === "pdf";
    const file = (pdf ? attendancePdf : attendanceReport)(`${design.bride} & ${design.groom}`, await getInvitees(slug), await listGuests(slug), await listPresent(slug).catch(() => []));
    return new Response(new Uint8Array(file), {
      headers: { "Content-Type": pdf ? "application/pdf" : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "Content-Disposition": `attachment; filename="laporan-${slug}.${pdf ? "pdf" : "xlsx"}"`, "Cache-Control": "no-store" },
    });
  } catch (e) { return storeError(e); }
}
