import { guestTemplate } from "@/lib/undangan/template";

/** `?undangan=slug` mengisi kolom Link Undangan dengan alamat undangan itu. */
export function GET(request: Request) {
  const url = new URL(request.url);
  const slug = url.searchParams.get("undangan") ?? "";
  // Slug masuk ke rumus Excel: hanya huruf, angka, dan tanda hubung.
  const link = /^[a-z0-9-]{1,80}$/.test(slug) ? `${url.origin}/undangan/${slug}` : "";
  return new Response(new Uint8Array(guestTemplate(link)), {
    headers: { "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "Content-Disposition": 'attachment; filename="template-daftar-tamu.xlsx"' },
  });
}
