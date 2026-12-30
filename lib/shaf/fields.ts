/** Satu daftar isian untuk formulir, pemeriksaan server, dan CV ta'aruf. */
export interface Field {
  name: string;
  label: string;
  type?: "text" | "email" | "tel" | "date" | "number" | "long";
  options?: string[];
  optional?: boolean;
  /** Identitas dan kontak: tidak tampil di CV yang ditukar. */
  secret?: boolean;
}

export const SECTIONS: { title: string; fields: Field[] }[] = [
  { title: "Data Diri", fields: [
    { name: "nama", label: "Nama lengkap", secret: true },
    { name: "panggilan", label: "Nama panggilan", secret: true },
    { name: "gender", label: "Saya seorang", options: ["Ikhwan (laki-laki)", "Akhwat (perempuan)"] },
    { name: "lahir", label: "Tanggal lahir", type: "date", secret: true },
    { name: "whatsapp", label: "Nomor WhatsApp", type: "tel", secret: true },
    { name: "email", label: "Email", type: "email", optional: true, secret: true },
    { name: "domisili", label: "Kota domisili" },
    { name: "suku", label: "Suku", optional: true },
    { name: "tinggi", label: "Tinggi badan (cm)", type: "number" },
    { name: "berat", label: "Berat badan (kg)", type: "number", optional: true },
    { name: "status", label: "Status pernikahan", options: ["Belum pernah menikah", "Cerai hidup", "Cerai mati"] },
    { name: "anak", label: "Jumlah anak (isi 0 jika belum ada)", type: "number" },
    { name: "pendidikan", label: "Pendidikan terakhir", options: ["SMP", "SMA/SMK", "Diploma", "S1", "S2/S3", "Pesantren"] },
    { name: "pekerjaan", label: "Pekerjaan" },
  ] },
  { title: "Ibadah dan Keseharian", fields: [
    { name: "shalat", label: "Shalat lima waktu", options: ["Terjaga, sering berjamaah", "Terjaga", "Masih berusaha menjaga"] },
    { name: "tilawah", label: "Membaca Al-Qur'an", options: ["Setiap hari", "Beberapa kali sepekan", "Masih belajar"] },
    { name: "kajian", label: "Mengikuti kajian", options: ["Rutin", "Kadang-kadang", "Belum"] },
    { name: "penampilan", label: "Penampilan sehari-hari (hijab/pakaian)" },
    { name: "rokok", label: "Merokok", options: ["Tidak", "Ya", "Sedang berhenti"] },
    { name: "karakter", label: "Kelebihan diri", type: "long" },
    { name: "kekurangan", label: "Kekurangan diri", type: "long" },
    { name: "hobi", label: "Hobi dan kegiatan", optional: true },
  ] },
  { title: "Visi Pernikahan", fields: [
    { name: "visi", label: "Rumah tangga seperti apa yang ingin dibangun?", type: "long" },
    { name: "target", label: "Target menikah", options: ["Secepatnya", "Dalam 6 bulan", "Dalam 1 tahun", "Lebih dari 1 tahun"] },
    { name: "peran", label: "Pandangan tentang istri bekerja", options: ["Mendukung istri bekerja", "Istri fokus di rumah", "Dimusyawarahkan"] },
    { name: "tinggal", label: "Rencana tempat tinggal", options: ["Mandiri", "Bersama orang tua", "Dimusyawarahkan"] },
    { name: "penghasilan", label: "Kisaran penghasilan per bulan", options: ["Belum berpenghasilan", "Di bawah Rp3 juta", "Rp3–7 juta", "Rp7–15 juta", "Di atas Rp15 juta"] },
    { name: "poligami", label: "Sikap tentang poligami", options: ["Tidak bersedia", "Bisa didiskusikan", "Bersedia"] },
  ] },
  { title: "Keluarga dan Wali", fields: [
    { name: "keluarga", label: "Gambaran keluarga (anak ke berapa, orang tua)", type: "long" },
    { name: "wali", label: "Nama wali atau keluarga pendamping", secret: true },
    { name: "waliKontak", label: "WhatsApp wali atau pendamping", type: "tel", secret: true },
  ] },
  { title: "Pasangan yang Diharapkan", fields: [
    { name: "usiaMin", label: "Usia paling muda", type: "number" },
    { name: "usiaMax", label: "Usia paling tua", type: "number" },
    { name: "cariDomisili", label: "Domisili yang diharapkan" },
    { name: "kriteria", label: "Kriteria utama", type: "long" },
    { name: "tolak", label: "Hal yang tidak bisa ditoleransi", type: "long" },
  ] },
];

export const STATUSES = ["baru", "terverifikasi", "pranikah", "siap", "proses", "selesai"] as const;
export type Status = (typeof STATUSES)[number];
export type Answers = Record<string, string>;
export interface Participant { code: string; status: Status; data: Answers; created_at: string }

export function age(birth: string, now = new Date()) {
  const [y, m, d] = birth.split("-").map(Number);
  return now.getFullYear() - y - (now.getMonth() + 1 < m || (now.getMonth() + 1 === m && now.getDate() < d) ? 1 : 0);
}

/** Mengembalikan jawaban yang bersih, atau pesan kesalahan. */
export function checkAnswers(input: unknown): { data: Answers } | { error: string } {
  const raw = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const data: Answers = {};
  for (const { fields } of SECTIONS) for (const f of fields) {
    const v = typeof raw[f.name] === "string" ? (raw[f.name] as string).trim().slice(0, f.type === "long" ? 600 : 80) : "";
    if (!v && !f.optional) return { error: `Mohon isi: ${f.label}.` };
    if (v && f.options && !f.options.includes(v)) return { error: `Pilihan tidak dikenal: ${f.label}.` };
    data[f.name] = v;
  }
  const years = /^\d{4}-\d{2}-\d{2}$/.test(data.lahir) ? age(data.lahir) : NaN;
  if (!(years >= 19 && years <= 80)) return { error: "Pendaftar harus berusia minimal 19 tahun." };
  if (!/^\+?[\d\s-]{9,18}$/.test(data.whatsapp)) return { error: "Nomor WhatsApp belum benar." };
  return { data };
}
