import { addBooking, getTrips, listBookings, removeBooking } from "@/lib/halal-trip-store";
import { fail, limited, readBody } from "@/lib/undangan/http";
import { broken, refuse } from "../guard";

/** Terbuka untuk klien: simpan pendaftaran. */
export async function POST(request: Request) {
  if (limited(request, "halal-trip-daftar", 5)) return fail(429, "Terlalu banyak percobaan. Coba lagi nanti atau hubungi WhatsApp.");
  const body = await readBody(request, 4000);
  const text = (key: string, max: number) => { const v = body?.[key]; return typeof v === "string" ? v.trim().slice(0, max) : ""; };
  const husband = text("husband", 60), wife = text("wife", 60), phone = text("phone", 20), city = text("city", 60), date = text("date", 10);
  if (!husband || !wife || !city) return fail(400, "Isi nama suami, nama istri, dan kota.");
  if (!/^\+?[0-9 -]{9,18}$/.test(phone)) return fail(400, "Nomor WhatsApp belum benar.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return fail(400, "Isi rencana tanggal berangkat.");
  try {
    // Nama paket dan harga diambil dari server, bukan dari kiriman klien.
    const trip = (await getTrips()).find((t) => t.id === body?.trip);
    if (!trip) return fail(400, "Paket sudah tidak tersedia. Muat ulang halaman lalu pilih lagi.");
    const booking = { husband, wife, phone, city, date, note: text("note", 500), trip: trip.name, duration: trip.duration, price: trip.price };
    await addBooking(booking);
    return Response.json(booking, { status: 201 });
  } catch (e) { return broken(e); }
}

/** Hanya admin. */
export async function GET(request: Request) {
  const no = refuse(request);
  if (no) return no;
  try { return Response.json({ bookings: await listBookings() }, { headers: { "Cache-Control": "no-store" } }); }
  catch (e) { return broken(e); }
}

export async function DELETE(request: Request) {
  const no = refuse(request);
  if (no) return no;
  const id = (await readBody(request, 100))?.id;
  if (typeof id !== "number" || !Number.isInteger(id) || id < 1000) return fail(400, "Data tidak valid.");
  try { await removeBooking(id); return Response.json({ ok: true }); }
  catch (e) { return broken(e); }
}
