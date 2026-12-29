"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { formatDate } from "@/lib/scene/renderer";
import type { SceneConfig } from "@/lib/scene/config";
import { MAX_AGENDA, MAX_GIFTS, SLOT, STORY_SLOTS, type Agenda, type Details, type Story } from "@/lib/undangan/details";
import { MAX_SONG, MAX_SONG_SECONDS, SONG_PART } from "@/lib/undangan/music";
import { DRAFT, EVENT, OWNED, copy, loadDesign, loadDetails, loadOwned, read, whatsapp, write, CODE, LINK, STEP } from "../client";
import { loadSongDraft, saveSongDraft } from "../songDraft";
import PhonePreview from "../PhonePreview";
import StickerStudio from "../StickerStudio";
import { SECTIONS, shows, visible, type SectionId } from "@/lib/undangan/sections";
import { useQuiet } from "../quiet";
import LookPicker from "../LookPicker";
import { lookFonts } from "../fonts";
import { lookOf, lookVars } from "@/lib/undangan/looks";
import { Card, Gallery, PhotoSlot, SHAPE } from "../PhotoEditor";
import { serverSource, uploadDraft, usePhotos } from "../photos";
import { PhotoCover } from "../PhotoTheme";
import { chip, field, primary, secondary } from "./ui";

const STEPS = ["Mempelai", "Cerita & foto", "Acara", "Terbitkan"] as const;
const AR_RUM = "“Di antara tanda-tanda (kebesaran)-Nya ialah bahwa Dia menciptakan pasangan-pasangan untukmu dari (jenis) dirimu sendiri agar kamu merasa tenteram kepadanya. Dia menjadikan di antaramu rasa cinta dan kasih sayang.” (QS. Ar-Rum: 21)";

/** Baris "Periksa data" yang ikut hilang bila bagiannya dimatikan. */
const REVIEW: Record<string, string> = { Kutipan: "kutipan", Keluarga: "keluarga", Cerita: "cerita", Foto: "", Lagu: "lagu", Hadiah: "hadiah" };

/** Pemutar contoh lagu; ikut diam bila aplikasi ditinggalkan. */
function SongPreview({ src }: { src: string }) {
  const audio = useRef<HTMLAudioElement>(null);
  useQuiet(audio);
  return <audio ref={audio} controls src={src} className="w-full" />;
}

/** Form untuk HP: semua isian opsional kecuali nama panggilan, lalu terbitkan. */
export default function Wizard() {
  const [config, setConfig] = useState(loadDesign);
  const [details, setDetails] = useState(loadDetails);
  const [owned, setOwned] = useState(loadOwned);
  // Tanpa kode dan tanpa undangan: harus lewat pintu klien dulu.
  const [locked] = useState(() => !loadOwned() && !read(CODE));
  const [step, setStep] = useState(() => Math.min(STEPS.length - 1, Math.max(0, Math.floor(Number(read(STEP)) || 0))));
  const [code] = useState(() => String(read(CODE) ?? ""));
  const [link, setLink] = useState(() => String(read(LINK) ?? ""));
  // Pengguna harus menyatakan data sudah benar sebelum dipublikasikan.
  const [checked, setChecked] = useState(false);
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [message, setMessage] = useState("");
  const [previewing, setPreviewing] = useState(false);
  const [decorating, setDecorating] = useState(false);
  // File MP3 baru diunggah setelah undangan tersimpan.
  const [song, setSong] = useState<{ file: File; url: string } | null>(null);
  const { source, photos, setPhotos, error: photoError } = usePhotos(owned);
  const body = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const save = () => { write(DRAFT, config); write(EVENT, details); write(STEP, step); write(CODE, code); write(LINK, link); };
    const t = setTimeout(save, 300);
    // Simpan juga tepat saat halaman ditutup atau aplikasi diganti, agar ketikan terakhir tidak hilang.
    window.addEventListener("pagehide", save);
    document.addEventListener("visibilitychange", save);
    return () => { clearTimeout(t); window.removeEventListener("pagehide", save); document.removeEventListener("visibilitychange", save); };
  }, [config, details, step, code, link]);

  useEffect(() => {
    let alive = true;
    loadSongDraft().then((file) => { if (alive && file) setSong((old) => old ?? { file, url: URL.createObjectURL(file) }); });
    return () => { alive = false; };
  }, []);

  useEffect(() => { if (locked) location.replace("/undangan/masuk"); }, [locked]);

  const patch = (p: Partial<SceneConfig>) => { setSaved(false); setChecked(false); setConfig((c) => ({ ...c, ...p })); };
  const event = (p: Partial<Details>) => { setSaved(false); setChecked(false); setDetails((d) => ({ ...d, ...p })); };
  const go = (n: number) => { setStep(n); setMessage(""); body.current?.scrollTo(0, 0); };
  const saveDraft = () => {
    const ok = [write(DRAFT, config), write(EVENT, details), write(STEP, step), write(CODE, code), write(LINK, link)].every(Boolean);
    setMessage(ok ? `Draft tersimpan di HP ini.${owned ? " Tamu belum melihat perubahan sampai Anda tekan Terbitkan." : ""}` : "Draft gagal disimpan. Matikan mode penyamaran lalu coba lagi.");
  };

  async function pickSong(file: File | undefined) {
    if (!file) return;
    if (!/\.mp3$/i.test(file.name)) return setMessage("Pilih file MP3.");
    if (file.size > MAX_SONG) return setMessage("Lagu terlalu besar. Maksimal 12 MB.");
    // Bila durasi tidak terbaca, batas ukuran tetap berlaku.
    const seconds = await new Promise<number>((done) => {
      const probe = new Audio(URL.createObjectURL(file));
      const end = (n: number) => { URL.revokeObjectURL(probe.src); done(n); };
      probe.onloadedmetadata = () => end(probe.duration);
      probe.onerror = () => end(0);
    });
    if (seconds > MAX_SONG_SECONDS + 5) return setMessage("Lagu terlalu panjang. Maksimal 5 menit.");
    setMessage("");
    setSong((old) => { if (old) URL.revokeObjectURL(old.url); return { file, url: URL.createObjectURL(file) }; });
    saveSongDraft(file);
    event({ music: "upload" });
  }

  async function publish() {
    if (!config.bride.trim() || !config.groom.trim()) { go(0); return setMessage("Isi nama panggilan kedua mempelai dulu."); }
    const target = owned;
    if (!target && !code.trim()) return router.push("/undangan/masuk");
    if (!target && details.music === "upload" && shows(details, "lagu") && !song) { go(1); return setMessage("Pilih ulang file MP3-nya."); }
    setBusy(true); setMessage("");
    try {
      const res = await fetch(target ? `/api/undangan/${target.slug}` : "/api/undangan", {
        method: target ? "PUT" : "POST",
        headers: { "Content-Type": "application/json", ...(target ? { "x-kunci": target.key } : {}) },
        body: JSON.stringify({ design: config, details, code, link: link.replace(/^-+|-+$/g, "") }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message ?? "Gagal menyimpan.");
      const mine = target ?? { slug: data.slug as string, key: data.key as string };
      if (!target) { write(OWNED, mine); setOwned(mine); }
      if (details.music === "upload" && song) {
        setMessage("Mengunggah lagu… jangan tutup halaman ini.");
        for (let part = 0; part * SONG_PART < song.file.size; part++) {
          const up = await fetch(`/api/undangan/${mine.slug}/lagu?part=${part}`, { method: "PUT", headers: { "Content-Type": "audio/mpeg", "x-kunci": mine.key }, body: song.file.slice(part * SONG_PART, (part + 1) * SONG_PART) });
          if (!up.ok) throw new Error(`Undangan tersimpan, tetapi lagu gagal diunggah: ${(await up.json().catch(() => ({}))).message ?? "coba lagi."}`);
        }
      }
      saveSongDraft(null);
      const server = serverSource(mine.slug, { "x-kunci": mine.key });
      setMessage("Mengunggah foto… jangan tutup halaman ini.");
      try { await uploadDraft(server); setPhotos(await server.load()); }
      catch (e) { throw new Error(`Undangan tersimpan, tetapi foto gagal diunggah: ${(e as Error).message}`); }
      setMessage("");
      setSaved(true);
    } catch (e) { setMessage(e instanceof TypeError ? "Tidak ada koneksi. Coba lagi." : (e as Error).message); }
    finally { setBusy(false); }
  }

  if (locked) return null;

  const origin = location.origin;
  const agendaText = details.agenda.map((a) => [a.name, a.time, a.place].filter(Boolean).join(" ")).filter(Boolean).join("; ");
  const review: [string, string, number][] = [
    ["Mempelai", `${config.bride} & ${config.groom}`, 0], ["Orang tua", [details.brideParents, details.groomParents].filter(Boolean).join("; "), 0],
    ["Kutipan", details.quote.slice(0, 60), 0], ["Keluarga", details.family, 0],
    ["Cerita", details.stories.length ? `${details.stories.length} cerita` : "", 1],
    ["Foto", Object.keys(photos).length ? `${Object.keys(photos).length} foto` : "", 1], ["Lagu", details.music === "upload" ? "File MP3" : "", 1],
    ["Tanggal", formatDate(config.date), 2], ["Agenda", agendaText, 2], ["Catatan", details.note, 2],
    ["Hadiah", [...details.gifts.filter((g) => g.bank.trim() && g.number.trim()).map((g) => `${g.bank} ${g.number}`), details.giftAddress].filter(Boolean).join(", "), 2],
  ];
  const on = (id: SectionId) => shows(details, id);
  const toggle = (id: SectionId) => event({ hidden: on(id) ? [...details.hidden, id] : details.hidden.filter((x) => x !== id) });
  const guestUrl = owned ? `${origin}/undangan/${owned.slug}` : "";
  const manageUrl = owned ? `${origin}/undangan/kelola/${owned.slug}#k=${owned.key}` : "";

  const input = (label: string, value: string, onChange: (v: string) => void, max: number, placeholder = "", type = "text") => (
    <label className="block text-sm font-medium">{label}
      <input type={type} className={`${field} mt-1 font-normal`} maxLength={max} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
  const area = (label: string, value: string, onChange: (v: string) => void, max: number, rows = 3, placeholder = "") => (
    <label className="block text-sm font-medium">{label}
      <textarea className={`${field} mt-1 py-2 font-normal`} rows={rows} maxLength={max} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
  const picture = { source, photos, onChange: (p: typeof photos) => { setPhotos(p); setChecked(false); } };
  const slot = (n: number, label: string, shape: string) => (photoError ? <p className="rounded-xl bg-amber-100 px-3 py-2 text-sm">{photoError}</p> : <PhotoSlot {...picture} n={n} label={label} shape={shape} />);

  const person = (who: "bride" | "groom", title: string) => (
    <Card title={title}>
      {slot(SLOT[who], title === "Mempelai wanita" ? "Foto wanita" : "Foto pria", SHAPE.person)}
      {input("Nama panggilan", config[who], (v) => patch({ [who]: v }), 24)}
      {input("Nama lengkap", details[`${who}Full`], (v) => event({ [`${who}Full`]: v }), 60)}
      {input("Nama orang tua", details[`${who}Parents`], (v) => event({ [`${who}Parents`]: v }), 120, who === "bride" ? "Putri dari Bapak … & Ibu …" : "Putra dari Bapak … & Ibu …")}
      {input("Instagram", details[`${who}Ig`], (v) => event({ [`${who}Ig`]: v }), 100, "@namaakun")}
    </Card>
  );

  const story = (s: Story, i: number) => {
    const set = (p: Partial<Story>) => event({ stories: details.stories.map((x) => (x.slot === s.slot ? { ...x, ...p } : x)) });
    return (
      <div key={s.slot} className="grid gap-2 border-t border-[#eee2f1] pt-3">
        {slot(s.slot, `Foto cerita ${i + 1}`, SHAPE.story)}
        {input("Judul cerita", s.title, (title) => set({ title }), 60, "Awal bertemu")}
        {area("Cerita", s.text, (text) => set({ text }), 400)}
        <button type="button" className="min-h-11 text-sm text-red-700 underline" onClick={async () => {
          if (!confirm("Hapus cerita ini beserta fotonya?")) return;
          if (photos[s.slot]) setPhotos(await source.remove(s.slot));
          event({ stories: details.stories.filter((x) => x.slot !== s.slot) });
        }}>Hapus cerita</button>
      </div>
    );
  };
  const freeStory = STORY_SLOTS.find((n) => !details.stories.some((s) => s.slot === n));

  const agenda = (a: Agenda, i: number) => {
    const set = (p: Partial<Agenda>) => event({ agenda: details.agenda.map((x, j) => (j === i ? { ...x, ...p } : x)) });
    return (
      <Card key={i} title={`Agenda ${i + 1}`}>
        {input("Nama agenda", a.name, (name) => set({ name }), 40, "Akad Nikah / Resepsi")}
        {input("Tempat", a.place, (place) => set({ place }), 80, "Gedung / rumah")}
        {input("Alamat", a.address, (address) => set({ address }), 200, "Diisi agar peta tampil")}
        {input("Tautan Google Maps", a.maps, (maps) => set({ maps }), 500, "https://maps.app.goo.gl/…", "url")}
        {input("Tanggal (kosong = tanggal utama)", a.date, (date) => set({ date }), 10, "", "date")}
        {input("Jam", a.time, (time) => set({ time }), 40, "08.00 - 09.00 WIB")}
        <button type="button" className="min-h-11 text-sm text-red-700 underline" onClick={() => confirm(`Hapus agenda ${i + 1}?`) && event({ agenda: details.agenda.filter((_, j) => j !== i) })}>Hapus agenda</button>
      </Card>
    );
  };

  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-[#f7f1f9] text-ink md:flex-row">
      <div className="hidden items-center justify-center bg-[#1b1420] p-4 md:flex md:min-w-0 md:flex-1">
        <div style={lookVars(lookOf(details.look))} className={`${lookFonts} relative aspect-[9/16] h-full max-w-full overflow-hidden rounded-lg`}>
          <PhotoCover names={config} title={details.title} to="Nama Tamu" photo={photos[SLOT.cover]} look={lookOf(details.look)} stickers={visible(details).stickers} onOpen={() => setPreviewing(true)} />
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col md:w-[440px] md:flex-none">
        <div className="flex items-center gap-3 border-b border-[#e5d6ea] px-4 py-2">
          <Link href="/undangan" className="text-sm underline">← Keluar</Link>
          <h1 className="text-lg">Buat Undangan</h1>
          <button type="button" className="ml-auto min-h-10 rounded-full bg-deep px-4 text-xs font-semibold text-white" onClick={() => setPreviewing(true)}>Pratinjau HP</button>
        </div>
        <ol className="grid grid-cols-4 border-b border-[#e5d6ea] text-center text-xs">
          {STEPS.map((s, i) => (
            <li key={s}><button type="button" aria-current={i === step ? "step" : undefined} onClick={() => go(i)}
              className={`min-h-11 w-full border-b-2 ${i === step ? "border-violet font-bold text-violet" : "border-transparent text-muted"}`}>{i + 1}. {s}</button></li>
          ))}
        </ol>

        <div ref={body} className="grid min-h-0 flex-1 content-start gap-4 overflow-y-auto p-4">
          {message && <p role="alert" className="rounded-xl bg-amber-100 px-3 py-2 text-sm">{message}</p>}
          {owned && step < 3 && <p className="text-xs text-muted">Foto langsung tersimpan ke undangan yang sudah terbit. Tulisan berubah setelah Anda tekan Terbitkan.</p>}
          {step === 0 && (
            <>
              <Card title="Bagian undangan" hint="Ketuk untuk memakai atau menghilangkan. Yang dihilangkan tidak tampil di undangan; isiannya tetap tersimpan bila dipakai lagi.">
                <div className="flex flex-wrap gap-2">
                  {SECTIONS.map((s) => <button key={s.id} type="button" aria-pressed={on(s.id)} className={chip(on(s.id))} onClick={() => toggle(s.id)}>{on(s.id) ? "✓ " : "✕ "}{s.label}</button>)}
                </div>
              </Card>
              <Card title="Tema undangan" hint="Warna, huruf, dan hiasan. Bisa diganti kapan saja; lihat hasilnya di Pratinjau HP.">
                <LookPicker value={details.look} name={config.bride} onPick={(look) => event({ look })} />
              </Card>
              {on("hiasan") && <Card title="Hias undangan" hint="Tambah bunga, bulan, kucing, air mancur, headset, dan lainnya ke sampul, lalu geser sesuka hati.">
                <button type="button" className={primary} onClick={() => setDecorating(true)}>✨ Hias undangan{details.stickers.length > 0 && ` (${details.stickers.length})`}</button>
              </Card>}
              <Card title="Judul & kutipan" hint="Semua isian boleh dikosongkan, kecuali nama panggilan.">
                {input("Judul undangan", details.title, (title) => event({ title }), 80, `${config.bride} & ${config.groom}`)}
                {on("kutipan") && area("Kutipan atau doa", details.quote, (quote) => event({ quote }), 1500, 4)}
                {on("kutipan") && !details.quote && <button type="button" className={secondary} onClick={() => event({ quote: AR_RUM })}>Pakai QS. Ar-Rum: 21</button>}
              </Card>
              {person("bride", "Mempelai wanita")}
              {person("groom", "Mempelai pria")}
              {on("keluarga") && <Card title="Keluarga pengundang">{area("Yang mengundang", details.family, (family) => event({ family }), 200, 3, "Bapak … & Ibu … beserta keluarga besar")}</Card>}
            </>
          )}
          {step === 1 && (
            <>
              <Card title="Foto sampul" hint="Layar pertama, dan gambar pratinjau saat tautan dikirim di WhatsApp.">{slot(SLOT.cover, "Sampul", SHAPE.cover)}</Card>
              {on("cerita") && <Card title="Love story" hint="Maksimal 4 cerita.">
                {details.stories.map(story)}
                {freeStory !== undefined && <button type="button" className={secondary} onClick={() => event({ stories: [...details.stories, { slot: freeStory, title: "", text: "" }] })}>Tambah cerita</button>}
              </Card>}
              {on("galeri") && <Card title="Galeri foto">{photoError ? <p className="rounded-xl bg-amber-100 px-3 py-2 text-sm">{photoError}</p> : <Gallery {...picture} />}</Card>}
              {on("lagu") && <Card title="Lagu latar (MP3)">
                <label className={`${secondary} cursor-pointer`}>
                  {details.music === "upload" ? "Ganti file MP3" : "Unggah MP3 (maks. 5 menit)"}
                  <input type="file" accept=".mp3,audio/mpeg" className="sr-only" onChange={(e) => { pickSong(e.target.files?.[0]); e.target.value = ""; }} />
                </label>
                {details.music === "upload" && (song ? <SongPreview src={song.url} /> : <p className="text-xs text-muted">Lagu MP3 sudah terpasang.</p>)}
                {details.music === "upload" && <button type="button" className="min-h-11 text-sm underline" onClick={() => event({ music: "" })}>Tanpa lagu</button>}
              </Card>}
            </>
          )}
          {step === 2 && (
            <>
              <Card title="Tanggal utama" hint="Tampil di sampul dan dipakai untuk agenda tanpa tanggal.">{input("Tanggal", config.date, (v) => v && patch({ date: v }), 10, "", "date")}</Card>
              {details.agenda.map(agenda)}
              {details.agenda.length < MAX_AGENDA && <button type="button" className={secondary} onClick={() => event({ agenda: [...details.agenda, { name: details.agenda.length ? "Resepsi" : "Akad Nikah", date: "", time: "", place: details.agenda[0]?.place ?? "", address: details.agenda[0]?.address ?? "", maps: details.agenda[0]?.maps ?? "" }] })}>Tambah agenda</button>}
              <Card title="Catatan">{area("Catatan untuk tamu", details.note, (note) => event({ note }), 300)}</Card>
              {on("hadiah") && <Card title="Hadiah" hint="Hanya ditampilkan. Tidak ada pembayaran lewat situs ini.">
                {area("Alamat kirim hadiah", details.giftAddress, (giftAddress) => event({ giftAddress }), 200, 2)}
                {details.gifts.map((g, i) => {
                  const set = (patch: Partial<typeof g>) => event({ gifts: details.gifts.map((x, j) => (j === i ? { ...x, ...patch } : x)) });
                  return (
                    <div key={i} className="grid gap-2 border-t border-[#eee2f1] pt-2">
                      <input aria-label="Bank atau dompet digital" placeholder="Bank / dompet digital" maxLength={30} className={field} value={g.bank} onChange={(e) => set({ bank: e.target.value })} />
                      <input aria-label="Nomor rekening" placeholder="Nomor rekening" inputMode="numeric" maxLength={30} className={field} value={g.number} onChange={(e) => set({ number: e.target.value })} />
                      <input aria-label="Nama pemilik rekening" placeholder="Atas nama" maxLength={60} className={field} value={g.holder} onChange={(e) => set({ holder: e.target.value })} />
                      <button type="button" className="min-h-11 text-sm text-red-700 underline" onClick={() => event({ gifts: details.gifts.filter((_, j) => j !== i) })}>Hapus rekening</button>
                    </div>
                  );
                })}
                {details.gifts.length < MAX_GIFTS && <button type="button" className={secondary} onClick={() => event({ gifts: [...details.gifts, { bank: "", number: "", holder: "" }] })}>Tambah rekening</button>}
              </Card>}
            </>
          )}
          {step === 3 && (
            <>
              <div className="rounded-2xl border border-[#d9c7e0] bg-white p-4 text-sm">
                <p className="mb-1 font-serif text-2xl">Periksa data</p>
                <dl>
                  {review.filter(([label]) => !details.hidden.includes(REVIEW[label] ?? "")).map(([label, value, at]) => (
                    <div key={label} className="flex items-start gap-2 border-t border-[#eee2f1] py-1.5">
                      <dt className="w-20 shrink-0 text-muted">{label}</dt>
                      <dd className={`mr-auto min-w-0 break-words ${value ? "" : "text-amber-700"}`}>{value || "Belum diisi"}</dd>
                      <button type="button" className="underline" aria-label={`Ubah ${label}`} onClick={() => go(at)}>Ubah</button>
                    </div>
                  ))}
                </dl>
              </div>
              <label className="flex min-h-11 items-center gap-2 text-sm font-semibold"><input type="checkbox" className="size-5 accent-violet" checked={checked} onChange={(e) => setChecked(e.target.checked)} />Data sudah saya periksa dan benar</label>
              {!owned && <p className="text-sm">Kode akses: <b className="font-mono">{code}</b> · <Link className="underline" href="/undangan/masuk">Ganti kode</Link></p>}
              {!owned && (
                <label className="block text-sm font-medium">Nama tautan sendiri (opsional)
                  <input className={`${field} mt-1`} autoCapitalize="none" autoComplete="off" maxLength={60} placeholder="zahra-hasan" value={link} onChange={(e) => setLink(e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, "-"))} />
                  <span className="mt-1 block break-all text-xs font-normal text-muted">{link ? `${origin}/undangan/${link}` : "Dibuat otomatis dari nama pengantin."} Tidak bisa diubah setelah publikasi.</span>
                </label>
              )}
              <button type="button" className={primary} disabled={busy || !checked} onClick={publish}>{busy ? "Menyimpan…" : owned ? "Terbitkan perubahan" : "Terbitkan undangan"}</button>
              {owned && <button type="button" className="text-sm underline" onClick={() => router.push("/undangan/masuk")}>Pakai kode lain</button>}
              <Card title="Buku Tamu (aktif, gratis)" hint="Unduh template, isi nama tamu, lalu impor. Tiap tamu mendapat tautan undangan dan QR sendiri, lalu dikirim lewat WhatsApp.">
                <div className="grid grid-cols-2 gap-2">
                  <a className={`${secondary} inline-flex items-center justify-center text-center`} href="/undangan/template-daftar-tamu.xlsx" download="template-daftar-tamu.xlsx">Unduh template Excel</a>
                  {owned && <a className={`${primary} inline-flex items-center justify-center text-center`} href={manageUrl}>Impor daftar tamu →</a>}
                </div>
                {!owned && <p className="text-sm text-muted">Impor tersedia setelah undangan diterbitkan. Template sudah bisa diunduh dan diisi sekarang.</p>}
              </Card>
              {owned && !busy && (
                <div className="grid gap-3 rounded-2xl border border-violet bg-white p-4">
                  {saved && <p role="status" className="font-semibold text-violet">Tersimpan. Undangan siap dibagikan.</p>}
                  <p className="text-sm font-semibold">Tautan untuk tamu</p>
                  <p className="break-all text-sm">{guestUrl}</p>
                  <div className="grid grid-cols-2 gap-2">
                    <button type="button" className={secondary} onClick={async () => (await copy(guestUrl)) && setMessage("Tautan tamu disalin.")}>Salin</button>
                    <a className={secondary} href={whatsapp(`Assalamu'alaikum. Kami mengundang Anda ke pernikahan ${config.bride} & ${config.groom}:\n${guestUrl}`)} target="_blank" rel="noopener noreferrer">Kirim WhatsApp</a>
                  </div>
                  <a className={`${primary} inline-flex items-center justify-center`} href={manageUrl}>Lanjut: tamu undangan &amp; QR →</a>
                  <p className="text-xs text-muted">Simpan halaman kelola (bookmark atau kirim ke diri sendiri). Siapa pun yang punya tautannya bisa melihat daftar tamu, jadi jangan dibagikan ke tamu.</p>
                  <button type="button" className="text-sm underline" onClick={async () => (await copy(manageUrl)) && setMessage("Tautan kelola disalin.")}>Salin tautan kelola</button>
                </div>
              )}
            </>
          )}
        </div>

        <div className="flex gap-2 border-t border-[#e5d6ea] p-3 pb-[max(.75rem,env(safe-area-inset-bottom))]">
          {step > 0 && <button type="button" className={`${secondary} flex-1`} onClick={() => go(step - 1)}>Kembali</button>}
          <button type="button" className={`${secondary} flex-1`} onClick={saveDraft}>Simpan Draft</button>
          {step < STEPS.length - 1 && <button type="button" className={`${primary} flex-1`} onClick={() => go(step + 1)}>Lanjut</button>}
        </div>
      </div>
      {decorating && <StickerStudio stickers={details.stickers} onChange={(stickers) => event({ stickers })} onClose={() => setDecorating(false)}
        cover={<div style={lookVars(lookOf(details.look))} className={`${lookFonts} h-full`}><PhotoCover names={config} title={details.title} to="Nama Tamu" photo={photos[SLOT.cover]} look={lookOf(details.look)} /></div>} />}
      {previewing && <PhonePreview design={config} details={details} photos={photos} onClose={() => setPreviewing(false)} />}
    </div>
  );
}
