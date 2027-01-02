import { WEDDING_KIT } from "./wedding-kit";
import { HALAL_TRIP } from "./halal-trip";
import { PROGRAMS } from "./programs";
import { TANAH_SUCI } from "./tanah-suci";

/**
 * HARGA — SATU-SATUNYA TEMPAT untuk mengubah harga di seluruh website.
 * Semua teks harga (hero, paket, FAQ, WhatsApp, SEO, marquee) membaca dari sini.
 *
 * `verified: false` = harga belum dikonfirmasi tim. Selama false, website
 * menampilkan catatan "harga dapat berubah" di bawah harga.
 * Setelah dikonfirmasi, ubah angka di bawah lalu set `verified: true`.
 * Set `show: false` untuk menyembunyikan harga di hero dan marquee sekaligus.
 */
export const PRICING = {
  verified: false,
  show: true,
  amount: "Rp21.000.000", // format penuh
  short: "Rp21 juta", // format ringkas untuk kalimat
  headline: "21 Juta", // dipakai pada judul paket
  approx: "20 jutaan", // dipakai pada teks promosi
  note: "Harga dapat berubah. Hubungi kami untuk penawaran terbaru.",
} as const;

/**
 * ALAMAT WEBSITE. Belum ada domain sendiri, jadi:
 * - Isi NEXT_PUBLIC_SITE_URL (mis. https://alifatimah.id) di .env.local atau di
 *   pengaturan Environment Variables Vercel begitu domain tersedia.
 * - Tanpa itu, di Vercel dipakai alamat produksi *.vercel.app otomatis; di komputer lokal
 *   dipakai http://localhost:3000.
 * Baris "Website" di footer dan halaman Kontak hanya tampil bila domain sendiri diisi.
 */
const customDomain = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const siteUrl = customDomain ?? (vercelHost ? `https://${vercelHost}` : "http://localhost:3000");

export const SITE = {
  name: "Alifatimah",
  fullName: "Alifatimah Islamic Wedding Organizer",
  tagline: "Mau Nikah??? Ingat Alifatimah!",
  url: siteUrl,
  hasDomain: Boolean(customDomain),
  domainLabel: customDomain ? customDomain.replace(/^https?:\/\//, "") : "",
  instagram: "https://www.instagram.com/alifatimah.wo/",
  instagramHandle: "@alifatimah.wo",
  whatsappNumber: "6281111118886",
  whatsappDisplay: "081111118886",
  price: PRICING.amount,
  pax: 100,
  showcaseSeats: 5,
  partners: ["Sakinah Hive"],
} as const;

/**
 * ALIFATIMAH AFFILIATE — gratis, satu tingkat, diproses manual oleh admin.
 * Besaran komisi tidak ditampilkan di website; dikonfirmasi admin.
 */
export const AFFILIATE = {
  packageLabel: `paket Intimate Wedding ${PRICING.short}`,
} as const;

export const WA_MESSAGES = {
  package:
    PRICING.verified
      ? `Halo Alifatimah, saya tertarik dengan paket intimate wedding ${PRICING.short}. Saya ingin konsultasi lebih lanjut.`
      : "Halo Alifatimah, saya tertarik dengan paket intimate wedding. Mohon info harga dan detail terbarunya.",
  general:
    "Halo Alifatimah, saya ingin konsultasi mengenai paket intimate wedding dan Wedding Showcase.",
  shaf:
    "Halo Alifatimah, saya ingin dikabari saat Satu Shaf sudah dibuka.",
  showcase:
    "Halo Alifatimah, saya ingin daftar Wedding Showcase. Mohon info jadwal dan konfirmasinya.",
} as const;

export function waLink(key: keyof typeof WA_MESSAGES = "general") {
  return `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(WA_MESSAGES[key])}`;
}

export const NAV = [
  { href: "/", label: "Beranda" },
  { href: "/tentang", label: "Tentang" },
  { href: "/paket", label: "Paket" },
  { href: WEDDING_KIT.href, label: WEDDING_KIT.name },
  { href: "/kalkulator", label: "Kalkulator" },
  { href: "/showcase", label: "Showcase" },
  { href: "/program", label: "5 Program Solusi", children: PROGRAMS },
  { href: TANAH_SUCI.href, label: TANAH_SUCI.title },
  { href: "/undangan", label: "Undangan Digital" },
  { href: HALAL_TRIP.href, label: HALAL_TRIP.title },
  { href: "/faq", label: "FAQ" },
  { href: "/kontak", label: "Kontak" },
  { href: "/sakinah-hive", label: "Sakinah Hive" },
] as const;

export const WHY = [
  { icon: "package", title: "Paket Wedding Terintegrasi", text: "Venue, katering, dekorasi, busana, fotografi, dan MC dalam satu paket yang rapi." },
  { icon: "moon", title: "Konsep Pernikahan Islami", text: "Acara yang menjaga nilai syar’i, dari busana hingga alur akad dan resepsi." },
  { icon: "users", title: "Tim Profesional", text: "Didampingi MC, fotografer, MUA muslimah, dan crew wedding organizer." },
  { icon: "link", title: "Vendor Terkoordinasi", text: "Semua vendor dikoordinasikan oleh tim kami, kamu tidak perlu mengurus satu per satu." },
  { icon: "pin", title: "Pilihan Venue Eksklusif", text: "Venue pilihan, lengkap dengan ruang rias dan area akad & resepsi." },
  { icon: "clip", title: "Perencanaan Praktis & Transparan", text: "Isi paket jelas sejak awal, dengan rundown dan technical meeting sebelum hari H." },
] as const;

export const FACILITIES = [
  { letter: "A", title: "Venue & Fasilitas", items: ["Venue pilihan", "Ruang rias", "Sound system", "Area akad & resepsi"] },
  { letter: "B", title: "Katering", items: ["Menu nasi", "Pilihan ayam/sapi", "Pilihan ikan", "Aneka sayuran dan sup", "Aneka hidangan pembuka", "Air mineral dan buah"] },
  { letter: "C", title: "Dekorasi", items: ["Backdrop kain 3 meter", "Bunga artificial", "Ring backdrop", "Dekorasi pelaminan", "Karpet", "Lampu hias", "Kursi dan meja akad"] },
  { letter: "D", title: "Busana & Make Up", items: ["MUA muslimah (CPW)", "Busana pengantin syar’i", "Aksesori lengkap", "Hijab styling", "Hand bouquet", "Mahar box", "Make up kedua ibu", "Busana ibu dan bapak"] },
  { letter: "E", title: "Fotografi & Konten", items: ["Unlimited photo sessions", "30 foto edit untuk media sosial", "All original files via Google Drive", "1 fotografer profesional", "4 jam pelayanan", "Wedding content creator"] },
  { letter: "F", title: "MC & Wedding Organizer", items: ["MC profesional", "Rundown acara", "Technical meeting", "2 crew WO", "Pendamping acara", "Kursi dan meja penerima tamu", "Sofa tamu/crossback chairs", "1 meja akad"] },
] as const;

export const SHOWCASE_BENEFITS = [
  "Melihat langsung inspirasi dekorasi wedding",
  "Mengenal venue dan fasilitas",
  "Konsultasi paket wedding",
  "Mengenal pilihan layanan dan vendor",
  "Mendapatkan pengalaman wedding planning secara langsung",
] as const;

export const FAQS = [
  { q: `Apakah harga ${PRICING.short} sudah termasuk venue?`, a: `Ya. Paket Intimate Wedding ${PRICING.amount} sudah mencakup venue pilihan, lengkap dengan ruang rias, sound system, serta area akad & resepsi.${PRICING.verified ? "" : ` ${PRICING.note}`}` },
  { q: "Paket ini untuk berapa orang?", a: "Paket ini untuk kapasitas 100 pax." },
  { q: "Apakah bisa konsultasi sebelum booking?", a: "Bisa. Kamu dapat berkonsultasi lewat WhatsApp di 081111118886, atau bertemu langsung dengan tim kami melalui program Wedding Showcase." },
  { q: "Apakah bisa request konsep dekorasi?", a: "Paket sudah mencakup dekorasi sesuai rincian di bagian Dekorasi. Jika kamu punya referensi konsep, sampaikan saat konsultasi; tim kami akan menjelaskan apa saja yang dapat disesuaikan." },
  { q: "Bagaimana cara mengikuti Wedding Showcase?", a: "Klik tombol “Daftar Wedding Showcase” untuk daftar lewat WhatsApp. Jadwal dan konfirmasi kehadiran disampaikan oleh admin di sana. Kapasitas maksimal hanya 5 pasangan." },
  { q: "Bagaimana cara melakukan booking wedding?", a: "Mulailah dengan konsultasi via WhatsApp atau Wedding Showcase. Tim kami akan menjelaskan paket serta prosedur pemesanan secara rinci sebelum kamu memutuskan." },
] as const;
