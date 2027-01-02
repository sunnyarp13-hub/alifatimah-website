/**
 * WEDDING KIT — materi checklist persiapan nikah. Ubah nama fitur, isi checklist,
 * pos budget, dan referensi cukup di file ini.
 *
 * PENTING: `id` dipakai untuk menyimpan centang di HP pengunjung. Jangan diganti
 * atau dipakai ulang; kalimatnya boleh diubah kapan saja.
 */
export const WEDDING_KIT = {
  name: "Wedding Kit",
  href: "/wedding-kit",
  /** Pesan WhatsApp saat calon klien meminta kode. */
  askCode: "Assalamu’alaikum Alifatimah, saya ingin minta kode akses Wedding Kit. Nama saya: ",
  tagline: "Otw halal? Cek dulu persiapanmu.",
  description:
    "Checklist persiapan nikah dari A sampai Z: persiapan diri, keluarga, KUA, mahar, seserahan, vendor, budget, hitung undangan, sampai setelah akad.",
} as const;

export type Item = { id: string; text: string; hint?: string };
export type Group = { title: string; items: Item[] };
export type Section = { id: string; label: string; title: string; intro: string; groups: Group[] };

export const SECTIONS: Section[] = [
  {
    id: "diri",
    label: "Diri",
    title: "Persiapan pribadi",
    intro: "Diisi masing-masing, calon suami maupun calon istri. Baca materinya berurutan; satu selesai, berikutnya terbuka.",
    groups: [
      {
        title: "Spiritual",
        items: [
          { id: "niat", text: "Meluruskan niat menikah karena Allah", hint: "Bukan karena dikejar umur, gengsi, atau ikut-ikutan." },
          { id: "istikharah", text: "Shalat istikharah dan musyawarah dengan orang tua atau guru" },
          { id: "ibadah", text: "Menjaga shalat lima waktu dan membiasakan baca Al-Qur’an" },
          { id: "thaharah", text: "Paham thaharah: mandi wajib, haid, nifas, dan istihadhah" },
          { id: "taubat", text: "Memperbanyak taubat, doa, dan menjaga batas pergaulan sampai akad" },
        ],
      },
      {
        title: "Ilmu",
        items: [
          { id: "fikih-nikah", text: "Belajar fikih nikah: rukun, syarat, wali, saksi, mahar, ijab kabul" },
          { id: "hak-kewajiban", text: "Memahami hak dan kewajiban suami istri" },
          { id: "talak", text: "Memahami hukum talak, rujuk, dan hal yang bisa merusak akad", hint: "Dipelajari supaya bisa dihindari." },
          { id: "kelas", text: "Ikut kelas atau kuliah pranikah" },
          { id: "buku", text: "Menamatkan minimal satu buku pranikah" },
          { id: "parenting", text: "Bekal awal parenting dan pendidikan anak" },
        ],
      },
      {
        title: "Mental & emosi",
        items: [
          { id: "kenal-diri", text: "Mengenali diri: kelebihan, kekurangan, dan pemicu emosi" },
          { id: "luka-lama", text: "Menyelesaikan urusan masa lalu; cari bantuan psikolog bila perlu" },
          { id: "ekspektasi", text: "Menyusun ekspektasi yang realistis tentang rumah tangga" },
          { id: "konflik", text: "Belajar manajemen konflik: tenang dulu, dengarkan, cari solusi bukan pemenang" },
          { id: "komunikasi", text: "Latihan komunikasi: menyampaikan kebutuhan tanpa menyalahkan" },
        ],
      },
      {
        title: "Sosial",
        items: [
          { id: "mertua", text: "Siap beradaptasi dengan mertua dan keluarga besar" },
          { id: "batas", text: "Siap mengatur pergaulan dan batas dengan lawan jenis setelah menikah" },
          { id: "tetangga", text: "Siap bermasyarakat: tetangga, RT/RW, dan undangan keluarga" },
        ],
      },
      {
        title: "Kesehatan",
        items: [
          { id: "cek-kesehatan", text: "Cek kesehatan pranikah di puskesmas, klinik, atau RS", hint: "Idealnya sekitar 3 bulan sebelum akad." },
          { id: "elsimil", text: "Mengisi skrining Elsimil (BKKBN)" },
          { id: "imunisasi", text: "Menanyakan imunisasi TT/Td ke puskesmas (calon istri)" },
          { id: "gaya-hidup", text: "Memperbaiki pola makan, tidur, olahraga, dan berhenti merokok" },
          { id: "reproduksi", text: "Belajar kesehatan reproduksi dan perencanaan kehamilan" },
        ],
      },
      {
        title: "Finansial & keterampilan",
        items: [
          { id: "penghasilan", text: "Punya sumber penghasilan untuk nafkah, atau rencana yang jelas" },
          { id: "utang", text: "Mendata utang dan cicilan, lalu jujur ke calon pasangan" },
          { id: "dana-darurat", text: "Mulai mengumpulkan dana darurat" },
          { id: "rumah-tangga", text: "Bisa urusan dasar rumah tangga: masak, bersih-bersih, atur belanja" },
        ],
      },
    ],
  },
  {
    id: "pasangan",
    label: "Berdua",
    title: "Obrolan wajib sebelum akad",
    intro: "Bicarakan jujur, idealnya didampingi keluarga atau pembimbing sesuai adab Islam.",
    groups: [
      {
        title: "Sepakati bersama",
        items: [
          { id: "visi", text: "Visi dan misi keluarga" },
          { id: "tinggal", text: "Tinggal di mana setelah menikah" },
          { id: "kerja", text: "Pekerjaan, karier, dan studi masing-masing setelah menikah" },
          { id: "keuangan", text: "Cara mengatur keuangan: nafkah, uang belanja, tabungan" },
          { id: "bantu-ortu", text: "Bantuan untuk orang tua dan adik yang masih ditanggung" },
          { id: "anak", text: "Rencana punya anak dan pola asuh" },
          { id: "peran", text: "Pembagian peran dan pekerjaan rumah" },
          { id: "riwayat", text: "Terbuka soal riwayat kesehatan dan status pernikahan sebelumnya" },
          { id: "aturan-konflik", text: "Aturan saat berselisih dan siapa penengahnya" },
        ],
      },
    ],
  },
  {
    id: "keluarga",
    label: "Keluarga",
    title: "Persiapan keluarga masing-masing",
    intro: "Restu dan peran keluarga dibereskan lebih dulu supaya tidak kaget di tengah jalan.",
    groups: [
      {
        title: "Keluarga inti",
        items: [
          { id: "restu", text: "Minta restu orang tua" },
          { id: "wali", text: "Memastikan wali nikah calon istri", hint: "Bila wali nasab tidak ada atau berhalangan, konsultasikan ke KUA." },
          { id: "saksi", text: "Menentukan dua saksi nikah" },
          { id: "harapan-ortu", text: "Dengar harapan orang tua soal adat, tamu, dan biaya" },
          { id: "kontribusi", text: "Sepakati kontribusi biaya dari keluarga, bila ada" },
        ],
      },
      {
        title: "Keluarga besar",
        items: [
          { id: "kabari", text: "Mengabari sesepuh dan keluarga besar" },
          { id: "panitia", text: "Menunjuk panitia keluarga dan satu juru bicara" },
          { id: "seragam", text: "Seragam keluarga dan panitia" },
          { id: "menginap", text: "Transportasi dan penginapan keluarga dari luar kota" },
        ],
      },
    ],
  },
  {
    id: "dua-keluarga",
    label: "Lamaran",
    title: "Persiapan kedua belah pihak",
    intro: "Urusan yang diputuskan bersama dua keluarga.",
    groups: [
      {
        title: "Ta’aruf & khitbah",
        items: [
          { id: "taaruf", text: "Ta’aruf dan saling mengenal dengan cara yang terjaga" },
          { id: "silaturahmi", text: "Silaturahmi awal kedua keluarga" },
          { id: "khitbah", text: "Menentukan tanggal dan susunan acara lamaran" },
          { id: "cincin-lamaran", text: "Cincin atau tanda lamaran, bila dipakai" },
        ],
      },
      {
        title: "Musyawarah",
        items: [
          { id: "tanggal", text: "Menentukan tanggal, jam, dan tempat akad serta resepsi" },
          { id: "konsep", text: "Menyepakati konsep dan adat yang dipakai", hint: "Pilih adat yang tidak bertentangan dengan syariat." },
          { id: "biaya-bersama", text: "Menyepakati pembagian biaya kedua keluarga" },
          { id: "kuota", text: "Menyepakati kuota undangan tiap keluarga" },
        ],
      },
      {
        title: "Mahar & seserahan",
        items: [
          { id: "mahar", text: "Menyepakati mahar", hint: "Mahar adalah hak calon istri; dianjurkan yang memudahkan." },
          { id: "mahar-siap", text: "Membeli dan mengemas mahar" },
          { id: "cincin-nikah", text: "Cincin nikah", hint: "Dalam fikih, laki-laki tidak memakai emas." },
          { id: "seserahan", text: "Daftar seserahan: perlengkapan shalat, busana, sepatu, tas, perawatan", hint: "Sesuaikan kemampuan dan adat; bukan syarat sah nikah." },
          { id: "hantaran", text: "Kemas hantaran dan tentukan pembawanya" },
          { id: "balasan", text: "Hantaran balasan dari keluarga calon istri" },
        ],
      },
    ],
  },
  {
    id: "kua",
    label: "KUA",
    title: "Administrasi dan KUA",
    intro: "Daftar paling lambat 10 hari kerja sebelum akad. Syarat bisa berbeda per daerah, jadi pastikan lagi ke KUA atau SIMKAH.",
    groups: [
      {
        title: "Berkas kedua calon",
        items: [
          { id: "ktp-kk", text: "Fotokopi KTP, KK, dan akta kelahiran" },
          { id: "ijazah", text: "Ijazah terakhir, bila diminta" },
          { id: "foto", text: "Pas foto ukuran 2×3 dan 4×6", hint: "Tanyakan jumlah dan warna latar ke KUA." },
          { id: "ortu-wali", text: "KTP orang tua, wali, dan saksi" },
          { id: "n1", text: "Surat pengantar nikah dari kelurahan atau desa (N1)" },
          { id: "n4", text: "Persetujuan calon pengantin (N4)" },
          { id: "n5", text: "Izin orang tua (N5), bila usia di bawah 21 tahun", hint: "Usia minimal menikah 19 tahun." },
        ],
      },
      {
        title: "Kondisi khusus (centang bila sudah beres atau tidak berlaku)",
        items: [
          { id: "numpang", text: "Rekomendasi nikah, bila akad di luar KUA domisili" },
          { id: "cerai", text: "Akta cerai atau akta kematian pasangan terdahulu" },
          { id: "izin-atasan", text: "Izin atasan untuk TNI/Polri" },
          { id: "wna", text: "Dokumen tambahan bila salah satu warga negara asing" },
        ],
      },
      {
        title: "Daftar & bimbingan",
        items: [
          { id: "daftar", text: "Daftar nikah di SIMKAH atau langsung ke KUA" },
          { id: "bayar", text: "Bayar biaya resmi bila akad di luar KUA", hint: "Di KUA pada jam kerja Rp0; di luar KUA atau di luar jam kerja Rp600.000, disetor ke kas negara." },
          { id: "bimwin", text: "Ikut Bimbingan Perkawinan (Bimwin) dari KUA" },
          { id: "verifikasi", text: "Pemeriksaan berkas di KUA bersama wali" },
          { id: "perjanjian", text: "Perjanjian perkawinan, bila disepakati" },
        ],
      },
    ],
  },
  {
    id: "acara",
    label: "Acara",
    title: "Vendor dan hari H",
    intro: "Pesan venue dan katering lebih awal karena tanggal baik cepat penuh.",
    groups: [
      {
        title: "Vendor",
        items: [
          { id: "wo", text: "Wedding organizer" },
          { id: "venue", text: "Venue akad dan resepsi" },
          { id: "katering", text: "Katering dan tes rasa" },
          { id: "dekor", text: "Dekorasi dan pelaminan" },
          { id: "busana", text: "Busana pengantin dan orang tua" },
          { id: "mua", text: "Make up (MUA) dan tes make up" },
          { id: "dokumentasi", text: "Foto dan video" },
          { id: "mc", text: "MC, qari, penceramah atau pembaca doa" },
          { id: "sound", text: "Sound system, hiburan, genset, dan tenda" },
          { id: "kontrak", text: "Semua vendor punya kontrak tertulis dan jadwal pelunasan" },
        ],
      },
      {
        title: "Undangan",
        items: [
          { id: "data-tamu", text: "Daftar nama tamu dari kedua keluarga" },
          { id: "undangan", text: "Desain undangan cetak atau digital" },
          { id: "sebar", text: "Sebar undangan 2–4 minggu sebelum acara" },
          { id: "rsvp", text: "Konfirmasi kehadiran tamu" },
          { id: "souvenir", text: "Souvenir dan buku tamu" },
        ],
      },
      {
        title: "Menjelang hari H",
        items: [
          { id: "rundown", text: "Rundown dan technical meeting" },
          { id: "ijab", text: "Latihan ijab kabul" },
          { id: "izin-lingkungan", text: "Izin keramaian, parkir, dan lapor RT/RW" },
          { id: "amplop", text: "Penanggung jawab uang, amplop, kado, dan mahar" },
          { id: "darurat", text: "Kotak darurat: obat, peniti, baju cadangan, uang tunai" },
          { id: "cuti", text: "Ajukan cuti kerja" },
          { id: "istirahat", text: "Istirahat cukup di H-1" },
        ],
      },
    ],
  },
  {
    id: "setelah",
    label: "Setelah Akad",
    title: "Setelah akad",
    intro: "Pestanya sehari, rumah tangganya seumur hidup.",
    groups: [
      {
        title: "Administrasi",
        items: [
          { id: "buku-nikah", text: "Terima dan simpan buku nikah, cek ejaan nama dan tanggal" },
          { id: "kk-baru", text: "Urus KK baru dan ubah status di KTP" },
          { id: "data-lain", text: "Perbarui BPJS, data kantor, dan rekening" },
        ],
      },
      {
        title: "Rumah tangga",
        items: [
          { id: "hunian", text: "Hunian dan perabot dasar" },
          { id: "anggaran-bulanan", text: "Susun anggaran bulanan pertama" },
          { id: "pelunasan", text: "Lunasi vendor dan tutup pembukuan acara" },
          { id: "terima-kasih", text: "Ucapkan terima kasih ke keluarga dan panitia" },
          { id: "quality-time", text: "Jadwalkan obrolan rutin dan ngaji bareng" },
          { id: "pasca-nikah", text: "Lanjut belajar di kelas pasca nikah" },
        ],
      },
    ],
  },
];

/** Pembagian awal budget (persen dari total). Ini contoh titik mulai, bukan patokan baku. */
export const BUDGET_POSTS = [
  { id: "katering", label: "Katering", pct: 38 },
  { id: "venue", label: "Venue", pct: 15 },
  { id: "dekor", label: "Dekorasi", pct: 12 },
  { id: "busana", label: "Busana & make up", pct: 10 },
  { id: "dokumentasi", label: "Foto & video", pct: 8 },
  { id: "seserahan", label: "Seserahan & cincin", pct: 7 },
  { id: "undangan", label: "Undangan & souvenir", pct: 4 },
  { id: "lain", label: "MC, KUA, lain-lain", pct: 1 },
  { id: "cadangan", label: "Dana cadangan", pct: 5 },
] as const;

export const TIMELINE = [
  { when: "12–6 bulan", what: "Luruskan niat, belajar, ta’aruf/khitbah, sepakati tanggal dan budget, pesan venue dan katering." },
  { when: "6–3 bulan", what: "Lengkapi vendor, siapkan mahar dan seserahan, cek kesehatan, ikut kelas pranikah." },
  { when: "3–1 bulan", what: "Urus berkas dan daftar KUA, ikut Bimwin, data tamu, cetak atau buat undangan." },
  { when: "1 bulan – H-7", what: "Sebar undangan, fitting, technical meeting, pastikan jumlah porsi." },
  { when: "H-7 – hari H", what: "Konfirmasi vendor, latihan ijab kabul, istirahat, dan perbanyak doa." },
] as const;

export const REFERENCES = [
  { type: "Kelas", title: "Bimbingan Perkawinan (Bimwin) KUA", note: "Daftar lewat KUA tempat akad." },
  { type: "Kelas", title: "Kelas & Kuliah Pranikah Sakinah Hive", note: "Niat, fikih nikah, komunikasi, dan keuangan keluarga." },
  { type: "Buku", title: "Fondasi Keluarga Sakinah — Kementerian Agama RI", note: "Bacaan mandiri calon pengantin yang dipakai di Bimwin." },
  { type: "Buku", title: "Keluarga Kita — Lirboyo Press", note: "Fondasi keluarga dari sisi fikih dan hukum positif." },
  { type: "Buku", title: "Fikih Munakahat — Muhammad Zuhaily", note: "Fikih pernikahan mazhab Syafi’i, untuk yang mau mendalami." },
  { type: "Buku", title: "Bahagianya Merayakan Cinta — Salim A. Fillah", note: "Bahasa ringan, cocok untuk bacaan awal." },
  { type: "Skrining", title: "Elsimil (BKKBN) dan puskesmas", note: "Skrining siap nikah dan cek kesehatan." },
] as const;

/** Checklist yang punya materi (content/wedding-kit/<id>.md). Harus dibuka berurutan. */
export const LESSONS: Item[] = SECTIONS[0].groups.flatMap((g) => g.items);

export const lessonHref = (id: string) => `${WEDDING_KIT.href}/materi/${id}`;

/** Terbuka bila sudah selesai, atau semua materi sebelumnya sudah selesai. */
export function isUnlocked(id: string, done: Set<string>) {
  const i = LESSONS.findIndex((l) => l.id === id);
  return done.has(id) || LESSONS.slice(0, i).every((l) => done.has(l.id));
}
