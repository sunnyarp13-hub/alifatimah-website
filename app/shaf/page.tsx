import type { Metadata } from "next";
import Link from "next/link";
import { button, ghost, Logo, Shell } from "@/components/shaf/Brand";

export const metadata: Metadata = {
  title: { absolute: "1 SHAF — Ta'aruf by Alifatimah" },
  description: "Satu niat, satu arah, satu shaf menuju ridha Allah. Ta'aruf yang terjaga adab dan privasinya.",
};

const PHILOSOPHY = [
  ["١ (Satu)", "Satu niat: menikah karena Allah. Tegak seperti alif, awal langkah dan awal nama Alifatimah."],
  ["Shaf", "Barisan yang lurus, rapat, dan satu kiblat. Dijaga jaraknya sampai halal, disatukan arahnya sejak awal."],
  ["Ta'aruf", "Saling mengenal dengan adab, sebelum melangkah bersama."],
];
const MISSION = ["Menjaga adab dan kehormatan setiap peserta.", "Melindungi privasi dan memverifikasi setiap data.", "Membekali peserta dengan ilmu pranikah.", "Mendampingi dari ta'aruf hingga akad."];
const STEPS = ["Daftar dan isi data diri", "Verifikasi dan wawancara", "Kelas pranikah", "Dicarikan yang sefrekuensi", "Tukar CV bila sama-sama bersedia", "Nadzor didampingi wali", "Istikharah", "Khitbah dan akad"];
const h2 = "mt-14 mb-5 text-center text-3xl tracking-[0.2em] text-gold";

export default function ShafPage() {
  return (
    <Shell>
      <Logo size={300} />
      <h1 className="text-center text-3xl">Satu niat, satu arah, satu shaf menuju ridha Allah.</h1>
      <div className="mt-8 text-center"><Link href="/shaf/daftar" className={button}>Daftar Ta&apos;aruf</Link></div>

      <h2 className={h2}>FILOSOFI</h2>
      <dl className="space-y-4 text-center">{PHILOSOPHY.map(([term, text]) => <div key={term}><dt className="font-semibold text-gold">{term}</dt><dd>{text}</dd></div>)}</dl>

      <h2 className={h2}>VISI</h2>
      <p className="text-center">Menjadi jalan ta&apos;aruf yang amanah bagi generasi muda untuk membangun keluarga sakinah, mawaddah, wa rahmah.</p>

      <h2 className={h2}>MISI</h2>
      <ul className="space-y-2 text-center">{MISSION.map((m) => <li key={m}>{m}</li>)}</ul>

      <h2 className={h2}>ALUR</h2>
      <ol className="mx-auto max-w-sm list-decimal space-y-2 pl-6 marker:text-gold">{STEPS.map((s) => <li key={s}>{s}</li>)}</ol>

      <div className="mt-12 text-center"><Link href="/shaf/daftar" className={ghost}>Mulai isi formulir</Link></div>
    </Shell>
  );
}
