/**
 * KATALOG PAKET WEDDING: isi bawaan halaman /paket, di bawah paket Intimate utama.
 * Disalin dari folder Drive "Pricelist Alifatimah.wo" (price list Mei 2026 dan daftar venue 2026).
 * Setelah disimpan dari /paket/admin, yang tampil adalah data tersimpan, bukan daftar di bawah ini.
 * `show: false` = belum ditampilkan (promo lewat periode atau harga lama); aktifkan lewat admin.
 */
export const CATEGORIES = [
  { id: "intimate", title: "Intimate Package", text: "Paket Habasyi di rumah (non-venue), dengan atau tanpa katering. Berbeda dengan paket Intimate Wedding utama yang sudah termasuk venue." },
  { id: "intimate-venue", title: "Intimate + Venue", text: "Sudah termasuk venue, katering, dekorasi, busana, dokumentasi, dan WO. Isi dan harga mengikuti venue, berbeda dengan paket Intimate utama." },
  { id: "akad", title: "Paket Akad", text: "Khusus akad di tempat sendiri (non-venue), dengan atau tanpa katering. Bukan paket Intimate Wedding." },
  { id: "akad-venue", title: "Akad + Venue", text: "Khusus akad, dengan venue dan katering 100 pax. Bukan paket Intimate Wedding." },
  { id: "rumah", title: "Wedding di Rumah", text: "Pesta di rumah dengan tenda dan dekorasi." },
  { id: "resepsi", title: "Resepsi 1000 Pax", text: "All-in, belum termasuk venue." },
  { id: "wo", title: "Jasa WO & MC", text: "Untuk yang sudah punya vendor sendiri." },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]["id"];

export interface Tier { label: string; price: number }
export interface Package {
  id: string;
  category: CategoryId;
  name: string;
  tiers: Tier[];
  /** Satu baris satu fasilitas. */
  facilities: string;
  /** Catatan singkat, boleh kosong. */
  note: string;
  show: boolean;
}

const lines = (...x: string[]) => x.join("\n");
/** Harga ditulis dalam juta rupiah. */
const jt = (label: string, value: number): Tier => ({ label, price: Math.round(value * 1_000_000) });
const pkg = (id: string, category: CategoryId, name: string, tiers: Tier[], facilities: string, note = "", show = true): Package =>
  ({ id, category, name, tiers, facilities, note, show });

const HABASYI_COMMON = ["MUA untuk pengantin wanita & ibu", "Baju orang tua 4 stel", "Foto (file di Google Drive)", "Video sinematik", "Entertainment", "MC & WO"];
const HABASYI_CATERING = [
  "Katering Kerinci 100 pax: nasi, ayam, ikan, sop, cah, kerupuk udang, air mineral, 3 dessert, 1 stall (tambahan Rp65.000/pax)",
  "Katering Lawu 350 pax: nasi, ayam, ikan, sop/soto, gado-gado/cah, kerupuk udang, air mineral, buah potong, soft drink, es krim",
  "Perlengkapan katering, pramusaji, dan cleaning service",
];
const TENDA = "Di rumah (non-venue), belum termasuk tenda. Tambah tenda Rp3.000.000: tenda 60 m, panggung 4x3 m, kursi tamu + cover 50.";
const habasyi = (id: string, name: string, attire: string[], prices: [number, number, number]) =>
  pkg(id, "intimate", name,
    [jt("Tanpa katering", prices[0]), jt("Katering 100 pax", prices[1]), jt("Katering 350 pax", prices[2])],
    lines("Dekorasi backdrop maks. 4 m", ...attire, ...HABASYI_COMMON, ...HABASYI_CATERING), TENDA);

const BUFFET = "Paket katering: buffet nasi, ayam, ikan, sop, cah, kerupuk, air mineral, 3 dessert, perlengkapan, pramusaji, dan cleaning service (100 pax ditambah 1 stall)";
const akad = (id: string, name: string, items: string[], prices: [number, number, number]) =>
  pkg(id, "akad", name,
    [jt("Tanpa katering", prices[0]), jt("Katering 100 pax", prices[1]), jt("Katering 350 pax", prices[2])],
    lines(...items, BUFFET));

const VENUE_INTIMATE = [
  "6 kursi akad (2 berdekor), meja akad + dekorasi, 6 frame peserta akad",
  "2 stand flower lamp, gentong angpau, cutting name, hand bouquet, permadani, lighting",
  "MUA pengantin wanita, ibu & besan, aksesoris",
  "Baju orang tua 4 stel",
  "1 fotografer & videografer, video sinematik, foto tanpa batas, semua file di Google Drive",
  "MC & WO, rundown acara",
];
const venue = (id: string, name: string, tiers: Tier[], extra: string[], note = "", show = true) =>
  pkg(id, "intimate-venue", name, tiers, lines(...extra, ...VENUE_INTIMATE), note, show);
const AREA = "Venue 4 jam, ruang makeup, sound system";
const BUFFET_STD = "Katering buffet: nasi putih, sapi, ikan, sop, cah, kerupuk, air cup, buah potong";
const ONE_CREW = "1 crew di hari H";
const THREE_CREW = "3 crew di hari H, technical meeting semua vendor";

const AKAD_VENUE = [
  "Sewa venue, ruang makeup, sound system",
  "MUA & busana pengantin, crown/headpiece (tanpa siger), hand bouquet, mahar box",
  "Dekorasi backdrop 3 m, bunga artificial, karpet, uplighting, kursi, kotak angpau, meja akad",
  "Foto tanpa batas, 30 foto edit, semua file di Google Drive, 1 fotografer (4 jam)",
  "Wedding content creator: recap sinematik 30 detik (3 jam)",
  "MC, rundown, technical meeting, 1 personal wedding coordinator",
  "Gratis softlens, nail art, white henna, pasang & bongkar dekorasi",
];
const akadVenue = (id: string, name: string, price: number, menu = "sesuai pilihan (custom), tanyakan ke admin") =>
  pkg(id, "akad-venue", name, [jt("100 pax", price)], lines(`Menu: ${menu}`, ...AKAD_VENUE));

const RESEPSI = [
  "Busana akad & resepsi pengantin, busana orang tua kedua pihak, crown & aksesoris",
  "Makeup & hijab do pengantin wanita dan kedua ibu",
  "1 fotografer & 1 videografer, video sinematik, semua file di Google Drive",
  "Entertainment akustik/nasyid, kirab, sound system",
  "MC & WO, 5 crew di hari H, 1x technical meeting",
];

const wo = (id: string, name: string, price: number, ...items: string[]) =>
  pkg(id, "wo", name, [jt("Jasa", price)], lines(...items), "Pricing guide 2023", false);
const PLAN = ["Rundown dan konsep sejak H-30", "Koordinasi vendor & konsultasi", "1x family meeting dan 1x technical meeting"];

export const DEFAULT_PACKAGES: Package[] = [
  habasyi("habasyi-azalea", "Habasyi Azalea", ["Baju akad sepasang"], [14.5, 21.5, 27.5]),
  habasyi("habasyi-hazel", "Habasyi Hazel", ["Baju akad sepasang", "Baju resepsi sepasang"], [16.5, 23, 29]),

  venue("v-saung-injuk", "Saung Injuk", [jt("100 pax", 21.5), jt("200 pax", 27), jt("300 pax", 32.5)],
    [AREA, "Katering buffet: nasi putih, ayam suwir, gurame asam manis, sop/cah, kentang mustofa, sambal, kerupuk, air cup, buah potong, agar-agar, zupa soup/bakso tahu", "Dekorasi backdrop maks. 4 m, kursi tamu, welcome sign", "Busana akad sepasang", "Entertainment player keyboard", ONE_CREW]),
  venue("v-ganesha", "Ganesha Cafe", [jt("100 pax", 23.6), jt("200 pax", 30.6), jt("300 pax", 37.6)],
    [AREA, BUFFET_STD, "Dekorasi backdrop maks. 5 m, bunga artificial & fresh, welcome gate, mini garden", "Busana akad sepasang", "Entertainment saxophone & keyboard", ONE_CREW]),
  venue("v-riung", "Riung Panyaungan", [jt("100 pax", 24.5), jt("200 pax", 34.5), jt("300 pax", 44.5)],
    [AREA, BUFFET_STD, "Dekorasi backdrop maks. 4 m, kursi tamu, welcome sign", "Busana akad sepasang", "Entertainment saxophone & keyboard", ONE_CREW]),
  venue("v-saung-soreang", "Saung Soreang", [jt("100 pax", 26), jt("200 pax", 36), jt("300 pax", 46)],
    [AREA, "Katering buffet: nasi putih, sop, ayam, cah, mie, kerupuk udang, air cup, buah potong, puding lumut, banana split, zuppa soup", "Dekorasi backdrop maks. 4 m, kursi tamu, welcome sign", "Busana akad sepasang", "Entertainment saxophone & keyboard", ONE_CREW]),
  venue("v-saung-anggur", "Saung Anggur", [jt("100 pax", 26), jt("200 pax", 31), jt("300 pax", 36)],
    ["Venue 5 jam, ruang makeup, sound system", "Katering buffet: nasi putih, ayam teriyaki, kakap asam manis, sop bakso sosis, salad Bangkok, kerupuk, air cup, es krim", "Tenda pelaminan, backdrop maks. 4 m, welcome gate, mini garden", "Busana akad sepasang", "Entertainment saxophone & keyboard", ONE_CREW]),
  venue("v-tjendana", "Tjendana Bistro", [jt("100 pax", 32.5)],
    ["Venue 4 jam (indoor/outdoor), ruang makeup, sound system", "Katering buffet 100 pax dari Tjendana", "Dekorasi backdrop maks. 5 m, sofa pengantin, welcome gate", "Busana pengantin sepasang", "Entertainment saxophone & keyboard", ONE_CREW]),
  venue("v-brandweer", "Brandweer Cafe", [jt("350 pax", 33.5)],
    ["Venue, sound system, meja & kursi tamu", "Katering buffet 350 pax", "Dekorasi backdrop maks. 4 m, sofa stool", "Busana pengantin sepasang", "Entertainment saxophone/biola & keyboard", ONE_CREW]),
  venue("v-ibis", "Hotel Ibis", [jt("100 pax", 35.5), jt("300 pax", 78.5)],
    ["Venue 4 jam, akad di masjid Trans, ruang makeup, sound system", "Katering buffet dari Ibis", "Dekorasi full gate, welcome gate (ballroom untuk 300 pax)", "Busana pengantin sepasang", "Entertainment saxophone & keyboard", THREE_CREW]),
  venue("v-selasih", "Kedai Selasih", [jt("300 pax", 38.5)],
    ["Venue 4 jam (indoor/outdoor), ruang makeup, sound system", "Katering buffet 300 pax dari Selasih", "Dekorasi backdrop maks. 5 m, welcome gate", "Busana pengantin sepasang", "Entertainment saxophone & keyboard", ONE_CREW]),
  venue("v-hotel88", "Hotel 88 Kopo", [jt("350 pax", 45)],
    ["Venue 4 jam (indoor), ruang makeup, sound system", "Katering buffet 350 pax", "Dekorasi backdrop 5–6 m, sofa pengantin", "Dua pasang busana pengantin", "Entertainment saxophone & keyboard", THREE_CREW], "Promo Syawal, hanya 3 pengantin", false),
  venue("v-grhana", "Graha Nanang Masoem (Grhana)", [jt("350 pax", 50)],
    ["Venue 4 jam (indoor), ruang makeup, sound system", "Katering buffet 350 pax", "Dekorasi backdrop 5–6 m, sofa pengantin", "Dua pasang busana pengantin", "Entertainment saxophone & keyboard", THREE_CREW], "Promo Syawal, hanya 3 pengantin", false),
  pkg("v-cordella", "intimate-venue", "Grand Cordella", [jt("200 pax", 37.5), jt("300 pax", 47.9), jt("400 pax", 57.9), jt("500 pax", 67.9)],
    lines("Venue 5 jam, ruang makeup, round table, kursi tamu", "Wedding buffet dari Cordella", "Backdrop pelaminan 5–6 m, taman pelaminan, sofa pengantin", "Makeup & busana pengantin dan orang tua", "1 fotografer & 1 videografer", "Entertainment saxophone/biola dan singer", "MC & WO"),
    "Periode booking sampai 30 Juli 2026", false),

  akad("akad-silver", "Akad Silver", ["Dekorasi backdrop maks. 3 m", "MUA & busana akad pengantin", "Foto (file di Google Drive)", "MC"], [7, 13.5, 19.5]),
  akad("akad-gold", "Akad Gold", ["Dekorasi backdrop maks. 3 m", "MUA pengantin wanita & ibu", "Busana akad sepasang", "Baju orang tua 4 stel", "Foto (file di Google Drive)", "MC"], [9, 15.5, 21.5]),
  akad("akad-platinum", "Akad Platinum", ["Dekorasi backdrop maks. 4 m", "MUA pengantin wanita & ibu", "Busana akad sepasang", "Baju orang tua 4 stel", "Foto (file di Google Drive)", "Video sinematik", "MC & WO"], [12, 18.5, 24.5]),

  akadVenue("av-injuk", "Saung Injuk", 15, "nasi, sapi/ayam, ikan, cah, sop, kerupuk, air mineral, buah potong"),
  akadVenue("av-ganesha", "Ganesha Cafe & Eatery", 15.6, "nasi, sapi/ayam, ikan, cah, sop, kerupuk, air mineral, buah potong"),
  akadVenue("av-haloa", "Haloa Cafe", 15.6),
  akadVenue("av-brandweer", "Brandweer Cafe", 16.5),
  akadVenue("av-kabayan", "Mang Kabayan", 16.5),
  akadVenue("av-friend", "Friend Cafe", 16.6),
  akadVenue("av-selasih", "Kedai Selasih", 17.8, "nasi, sapi, ayam, sayur, sop, kerupuk, air mineral, buah potong/puding, es krim"),
  akadVenue("av-ponyo", "Ponyo Malabar / Cinunuk", 18, "nasi, sapi, ayam, tumis, sop, salad, kerupuk, air mineral, buah potong"),
  akadVenue("av-anggur", "Saung Anggur", 18.6, "nasi putih, ayam teriyaki, kakap asam manis, sop bakso sosis, salad Bangkok, kerupuk, air cup, dessert"),
  akadVenue("av-kanaya", "Kanaya Resto", 19, "nasi, ayam/ikan, salad tradisional, pepes tahu, tempe, kerupuk, sambal & lalap, air mineral, buah/rujak"),
  akadVenue("av-paragraph", "Paragraph Cafe", 19, "nasi, sapi, ayam, sayur, sop, kerupuk, air mineral, buah potong/puding, es krim"),
  akadVenue("av-hotel88", "Hotel 88 Kopo", 19, "nasi, ayam/ikan, sop, cah, mie, salad, kerupuk, air mineral, 1 dessert, 1 stall"),
  akadVenue("av-soreang", "Saung Soreang", 19.6, "nasi, ayam, sambal goreng ati, cah, air teh, kerupuk & sambal"),
  akadVenue("av-riung", "Riung Panyaungan", 20.6),
  akadVenue("av-sindang-bdg", "Sindang Reret Bandung", 21.6, "nasi, ayam, ikan, sop, cah, pendamping, sambal & acar, kerupuk, air mineral, 1 stall, 2 dessert"),
  akadVenue("av-sakti", "Sakti Hotel", 21.6, "nasi, ayam, cah, mie, kerupuk, air mineral, 1 dessert"),
  akadVenue("av-cikole", "Sindang Reret Cikole", 22),
  akadVenue("av-atmosphere", "Atmosphere", 23.6),
  akadVenue("av-tjendana", "Tjendana", 25.6),
  akadVenue("av-noor", "Noor Hotel", 29.6),

  pkg("rumah-500", "rumah", "Wedding di Rumah Rasa Hotel (Silver)", [jt("500 pax", 45)],
    lines("Katering 7 menu buffet, 3 dessert, dekorasi katering, pramusaji", "Tenda serut 6x18 m, panggung & dekorasi pelaminan 6 m, gazebo, meja & kursi tamu", "Busana akad & resepsi, busana orang tua & besan, makeup", "1 fotografer & 1 videografer, video sinematik", "Entertainment, sound system", "MC & WO, 3 crew di hari H", "Gratis 8 dinar ukiran, balon gas, guestbook"),
    "Periode booking Mei–Juli 2026", false),

  pkg("resepsi-simply", "resepsi", "Paket Simply", [jt("1000 pax", 57)],
    lines("Katering buffet 7 menu, 2 dessert", "Dekorasi pelaminan 6 m, taman pelaminan, welcome gate", ...RESEPSI)),
  pkg("resepsi-mawa", "resepsi", "Paket Mawa", [jt("1000 pax", 65)],
    lines("Katering buffet 7 menu, 3 dessert, 1 stall", "Dekorasi pelaminan 6–8 m, 2 taman pelaminan, gazebo, photobooth", ...RESEPSI)),
  pkg("resepsi-naim", "resepsi", "Paket Na’im", [jt("1000 pax", 78)],
    lines("Katering buffet 7 menu, 3 dessert, 2 stall", "Dekorasi pelaminan 6–8 m, 2 taman pelaminan, gazebo, photobooth 360", ...RESEPSI)),

  wo("wo-ruby", "Ruby", 1.5, "MC, rundown, technical meeting H-14", "1 crew leader, 5 jam di hari H"),
  wo("wo-lazuardi", "Lazuardi", 2.5, ...PLAN, "MC", "1 crew leader, 5 jam di hari H"),
  wo("wo-turquoise", "Turquoise", 3.5, ...PLAN, "MC", "3 orang tim, 5 jam di hari H"),
  wo("wo-sapphire", "Sapphire (100–200 undangan)", 5.5, ...PLAN, "Buku panduan acara", "5 orang tim, 8 jam di hari H"),
  wo("wo-emerald", "Emerald (250–350 undangan)", 7.5, ...PLAN, "Buku panduan acara", "7 orang tim, 8 jam di hari H"),
  wo("wo-beryl", "Beryl (400–500 undangan)", 10.5, ...PLAN, "Buku panduan acara", "11 orang tim, 8 jam di hari H"),
  wo("wo-amethyst", "Amethyst (500–700 undangan)", 14.5, ...PLAN, "Buku panduan acara", "MC", "13 orang tim, 8 jam di hari H, wedding car"),
];

const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
export const MAX_PACKAGES = 120;

export function cleanPackages(input: unknown): Package[] {
  if (!Array.isArray(input)) return [];
  const seen = new Set<string>();
  return input.slice(0, MAX_PACKAGES).flatMap((item) => {
    const v = (item && typeof item === "object" ? item : {}) as Record<string, unknown>;
    const id = text(v.id, 60);
    const name = text(v.name, 80);
    const category = CATEGORIES.find((c) => c.id === v.category)?.id;
    if (!id || !name || !category || seen.has(id)) return [];
    seen.add(id);
    const tiers = (Array.isArray(v.tiers) ? v.tiers : []).slice(0, 8).flatMap((t) => {
      const price = Number((t as Tier | null)?.price);
      return Number.isFinite(price) && price > 0 ? [{ label: text((t as Tier).label, 60), price: Math.round(price) }] : [];
    });
    return [{ id, category, name, tiers, facilities: text(v.facilities, 2000), note: text(v.note, 200), show: v.show !== false }];
  });
}
