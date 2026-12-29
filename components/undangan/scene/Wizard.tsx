"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BRIDE_LOOKS, BRIDE_STYLES, GROOM_LOOKS, GROOM_STYLES, THEMES, themeConfig, type SceneConfig } from "@/lib/scene/config";
import { drawScene, formatDate } from "@/lib/scene/renderer";
import type { Details } from "@/lib/undangan/details";
import { MAX_SONG, youtubeId } from "@/lib/undangan/music";
import { DRAFT, EVENT, OWNED, copy, loadDesign, loadDetails, loadOwned, read, whatsapp, write } from "../client";
import { loadSongDraft, saveSongDraft } from "../songDraft";
import ScenePlayer from "./ScenePlayer";
import { Choice, chip, field, primary, secondary } from "./ui";
import { useScene } from "./useScene";

const STEPS = ["Acara", "Tema & lagu", "Pengantin", "Bagikan"] as const;
const STEP = "alifatimah-langkah";
const CODE = "alifatimah-kode";

/** Form singkat untuk HP: isi data, pilih tema dan baju, lalu dapat tautan. */
export default function Wizard() {
  const [config, setConfig] = useState(loadDesign);
  const [details, setDetails] = useState(loadDetails);
  const [owned, setOwned] = useState(loadOwned);
  const [step, setStep] = useState(() => Math.min(STEPS.length - 1, Math.max(0, Math.floor(Number(read(STEP)) || 0))));
  const [code, setCode] = useState(() => String(read(CODE) ?? ""));
  // Pengguna harus menyatakan data sudah benar sebelum dipublikasikan.
  const [checked, setChecked] = useState(false);
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [message, setMessage] = useState("");
  const [previewing, setPreviewing] = useState(false);
  const { assets, fonts, error } = useScene(config);
  // File MP3 baru diunggah setelah undangan tersimpan.
  const [song, setSong] = useState<{ file: File; url: string } | null>(null);
  const [youtube, setYoutube] = useState(() => (details.music.startsWith("https://") ? details.music : ""));
  const canvas = useRef<HTMLCanvasElement>(null);
  const body = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const g = previewing ? null : canvas.current?.getContext("2d");
    if (g && assets && fonts) drawScene(g, config, assets, fonts, 0, { still: true });
  }, [config, assets, fonts, previewing]);

  useEffect(() => {
    const save = () => { write(DRAFT, config); write(EVENT, details); write(STEP, step); write(CODE, code); };
    const t = setTimeout(save, 300);
    // Simpan juga tepat saat halaman ditutup atau aplikasi diganti, agar ketikan terakhir tidak hilang.
    window.addEventListener("pagehide", save);
    document.addEventListener("visibilitychange", save);
    return () => { clearTimeout(t); window.removeEventListener("pagehide", save); document.removeEventListener("visibilitychange", save); };
  }, [config, details, step, code]);

  useEffect(() => {
    let alive = true;
    loadSongDraft().then((file) => { if (alive && file) setSong((old) => old ?? { file, url: URL.createObjectURL(file) }); });
    return () => { alive = false; };
  }, []);

  const patch = (p: Partial<SceneConfig>) => { setSaved(false); setChecked(false); setConfig((c) => ({ ...c, ...p })); };
  const couple = (p: Partial<SceneConfig["couple"]>) => { setSaved(false); setChecked(false); setConfig((c) => ({ ...c, couple: { ...c.couple, ...p } })); };
  const event = (p: Partial<Details>) => { setSaved(false); setChecked(false); setDetails((d) => ({ ...d, ...p })); };
  const go = (n: number) => { setStep(n); setMessage(""); body.current?.scrollTo(0, 0); };

  function pickTheme(id: string) {
    const next = themeConfig(id);
    const look = next.couple.pose === config.couple.pose ? {} : { pose: next.couple.pose, suit: next.couple.suit, dress: next.couple.dress, hijab: next.couple.hijab };
    patch({ ...next, bride: config.bride, groom: config.groom, date: config.date, headline: config.headline, subline: config.subline, couple: { ...config.couple, ...look } });
  }

  function pickSong(file: File | undefined) {
    if (!file) return;
    if (!/\.mp3$/i.test(file.name)) return setMessage("Pilih file MP3.");
    if (file.size > MAX_SONG) return setMessage("Lagu terlalu besar. Maksimal 4 MB (sekitar 4 menit).");
    setMessage("");
    setSong((old) => { if (old) URL.revokeObjectURL(old.url); return { file, url: URL.createObjectURL(file) }; });
    saveSongDraft(file);
    setYoutube("");
    event({ music: "upload" });
  }

  async function recover() {
    setBusy(true); setMessage("");
    try {
      const res = await fetch("/api/undangan/pulihkan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message ?? "Gagal memulihkan.");
      write(OWNED, { slug: data.slug, key: data.key });
      router.push(`/undangan/kelola/${data.slug}#k=${data.key}`);
    } catch (e) { setMessage(e instanceof TypeError ? "Tidak ada koneksi. Coba lagi." : (e as Error).message); setBusy(false); }
  }

  async function publish() {
    if (!config.bride.trim() || !config.groom.trim()) { go(0); return setMessage("Isi nama kedua pengantin dulu."); }
    const target = owned;
    if (!target && !code.trim()) return setMessage("Masukkan kode akses dari Alifatimah.");
    if (!target && details.music === "upload" && !song) { go(1); return setMessage("Pilih ulang file MP3-nya."); }
    setBusy(true); setMessage("");
    try {
      const res = await fetch(target ? `/api/undangan/${target.slug}` : "/api/undangan", {
        method: target ? "PUT" : "POST",
        headers: { "Content-Type": "application/json", ...(target ? { "x-kunci": target.key } : {}) },
        body: JSON.stringify({ design: config, details, code }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message ?? "Gagal menyimpan.");
      const mine = target ?? { slug: data.slug as string, key: data.key as string };
      if (!target) { write(OWNED, mine); setOwned(mine); }
      if (details.music === "upload" && song) {
        const up = await fetch(`/api/undangan/${mine.slug}/lagu`, { method: "PUT", headers: { "Content-Type": "audio/mpeg", "x-kunci": mine.key }, body: song.file });
        if (!up.ok) throw new Error(`Undangan tersimpan, tetapi lagu gagal diunggah: ${(await up.json().catch(() => ({}))).message ?? "coba lagi."}`);
      }
      setSaved(true);
      saveSongDraft(null);
    } catch (e) { setMessage(e instanceof TypeError ? "Tidak ada koneksi. Coba lagi." : (e as Error).message); }
    finally { setBusy(false); }
  }

  const origin = location.origin;
  const review: [string, string, number][] = [
    ["Pengantin", `${config.bride} & ${config.groom}`, 0], ["Tanggal", formatDate(config.date), 0], ["Akad", details.akad, 0], ["Resepsi", details.resepsi, 0],
    ["Tempat", details.venue, 0], ["Alamat", details.address, 0], ["Peta", details.maps, 0], ["Pesan", details.note, 0],
    ["Tema", THEMES.find((t) => t.id === config.theme)?.name ?? "", 1], ["Lagu", details.music === "upload" ? "File MP3" : details.music, 1],
    ["Baju", `${GROOM_STYLES[config.couple.groomStyle]} & ${BRIDE_STYLES[config.couple.brideStyle]}${config.couple.niqab ? ", bercadar" : ""}`, 2],
  ];
  const guestUrl = owned ? `${origin}/undangan/u/${owned.slug}` : "";
  const manageUrl = owned ? `${origin}/undangan/kelola/${owned.slug}#k=${owned.key}` : "";

  const input = (label: string, value: string, onChange: (v: string) => void, max: number, placeholder = "", type = "text") => (
    <label className="block text-sm font-medium">{label}
      <input type={type} className={`${field} mt-1 font-normal`} maxLength={max} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  );

  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-[#f7f1f9] text-ink md:flex-row">
      <div className="flex h-[36dvh] shrink-0 items-center justify-center bg-[#1b1420] p-2 md:h-auto md:min-w-0 md:flex-1">
        <button type="button" className="relative aspect-[9/16] h-full max-w-full" onClick={() => setPreviewing(true)} aria-label="Putar pratinjau undangan">
          <canvas ref={canvas} width={720} height={1280} className="h-full w-full rounded-lg" />
          <span className="absolute bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-black/60 px-3 py-1 text-xs font-semibold text-white">{error || (assets ? "▶ Putar" : "Menyiapkan…")}</span>
        </button>
      </div>

      <div className="flex min-h-0 flex-1 flex-col md:w-[440px] md:flex-none">
        <div className="flex items-center gap-3 border-b border-[#e5d6ea] px-4 py-2">
          <Link href="/undangan" className="text-sm underline">← Keluar</Link>
          <h1 className="text-lg">Buat Undangan</h1>
          <span className="ml-auto text-xs text-muted">Draf tersimpan otomatis</span>
        </div>
        <ol className="grid grid-cols-4 border-b border-[#e5d6ea] text-center text-xs">
          {STEPS.map((s, i) => (
            <li key={s}><button type="button" aria-current={i === step ? "step" : undefined} onClick={() => go(i)}
              className={`min-h-11 w-full border-b-2 ${i === step ? "border-violet font-bold text-violet" : "border-transparent text-muted"}`}>{i + 1}. {s}</button></li>
          ))}
        </ol>

        <div ref={body} className="grid min-h-0 flex-1 content-start gap-4 overflow-y-auto p-4">
          {message && <p role="alert" className="rounded-xl bg-amber-100 px-3 py-2 text-sm">{message}</p>}
          {step === 0 && (
            <>
              {input("Nama panggilan pengantin wanita", config.bride, (v) => patch({ bride: v }), 24)}
              {input("Nama panggilan pengantin pria", config.groom, (v) => patch({ groom: v }), 24)}
              {input("Tanggal", config.date, (v) => v && patch({ date: v }), 10, "", "date")}
              {input("Jam akad", details.akad, (v) => event({ akad: v }), 40, "08.00 - 09.00 WIB")}
              {input("Jam resepsi", details.resepsi, (v) => event({ resepsi: v }), 40, "11.00 - 13.00 WIB")}
              {input("Nama tempat", details.venue, (v) => event({ venue: v }), 80, "Gedung / rumah")}
              {input("Alamat", details.address, (v) => event({ address: v }), 200)}
              {input("Tautan Google Maps (opsional)", details.maps, (v) => event({ maps: v }), 500, "https://maps.app.goo.gl/…", "url")}
              <label className="block text-sm font-medium">Pesan untuk tamu (opsional)
                <textarea className={`${field} mt-1 py-2 font-normal`} rows={3} maxLength={300} value={details.note} onChange={(e) => event({ note: e.target.value })} />
              </label>
            </>
          )}
          {step === 1 && (
            <div className="grid gap-2 rounded-2xl border border-[#d9c7e0] bg-white p-4">
              <p className="font-semibold">Lagu latar</p>
              <label className={`${secondary} cursor-pointer`}>
                {details.music === "upload" ? "Ganti file MP3" : "Unggah MP3 (maks. 4 MB)"}
                <input type="file" accept=".mp3,audio/mpeg" className="sr-only" onChange={(e) => { pickSong(e.target.files?.[0]); e.target.value = ""; }} />
              </label>
              {details.music === "upload" && (song ? <audio controls src={song.url} className="w-full" /> : <p className="text-xs text-muted">Lagu MP3 sudah terpasang.</p>)}
              {input("Atau tempel tautan YouTube", youtube, (v) => { setYoutube(v); event({ music: youtubeId(v.trim()) ? v.trim() : "" }); }, 300, "https://youtu.be/…", "url")}
              {youtube && <p className="text-xs text-muted">{youtubeId(youtube.trim()) ? "Tautan dikenali. Lagu diputar saat tamu membuka undangan." : "Tautan YouTube belum dikenali."}</p>}
              {details.music && <button type="button" className="text-sm underline" onClick={() => { setYoutube(""); event({ music: "" }); }}>Tanpa lagu</button>}
            </div>
          )}
          {step === 1 && (
            <div className="grid grid-cols-2 gap-2">
              {THEMES.map((t) => <button key={t.id} type="button" aria-pressed={config.theme === t.id} className={chip(config.theme === t.id)} onClick={() => pickTheme(t.id)}>{t.name}</button>)}
            </div>
          )}
          {step === 2 && (
            <>
              <Choice label="Baju pengantin pria" options={GROOM_STYLES} value={config.couple.groomStyle} onPick={(v) => couple({ groomStyle: v, ...GROOM_LOOKS[v] })} />
              <Choice label="Baju pengantin wanita" options={BRIDE_STYLES} value={config.couple.brideStyle} onPick={(v) => couple({ brideStyle: v, ...BRIDE_LOOKS[v] })} />
              <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" className="size-5 accent-violet" checked={config.couple.niqab} onChange={(e) => couple({ niqab: e.target.checked })} />Pengantin wanita memakai cadar</label>
              <div className="grid grid-cols-2 gap-2">
                {([["suit", "Warna baju pria"], ["dress", "Warna baju wanita"], ["hijab", "Warna hijab"], ["skin", "Warna kulit"]] as const).map(([k, label]) => (
                  <label key={k} className="flex items-center gap-2 text-sm"><input type="color" className="size-11 cursor-pointer rounded" value={config.couple[k]} onChange={(e) => couple({ [k]: e.target.value })} />{label}</label>
                ))}
              </div>
              <Link href="/undangan/studio" className="text-sm underline">Atur lebih detail di Studio (gapura, latar, benda)</Link>
            </>
          )}
          {step === 3 && (
            <>
              <div className="rounded-2xl border border-[#d9c7e0] bg-white p-4 text-sm">
                <p className="mb-1 font-serif text-2xl">Periksa data</p>
                <dl>
                  {review.map(([label, value, at]) => (
                    <div key={label} className="flex items-start gap-2 border-t border-[#eee2f1] py-1.5">
                      <dt className="w-20 shrink-0 text-muted">{label}</dt>
                      <dd className={`mr-auto min-w-0 break-words ${value ? "" : "text-amber-700"}`}>{value || "Belum diisi"}</dd>
                      <button type="button" className="underline" aria-label={`Ubah ${label}`} onClick={() => go(at)}>Ubah</button>
                    </div>
                  ))}
                </dl>
              </div>
              <label className="flex min-h-11 items-center gap-2 text-sm font-semibold"><input type="checkbox" className="size-5 accent-violet" checked={checked} onChange={(e) => setChecked(e.target.checked)} />Data sudah saya periksa dan benar</label>
              {!owned && (
                <label className="block text-sm font-medium">Kode akses
                  <input className={`${field} mt-1 font-mono uppercase`} autoCapitalize="characters" autoComplete="off" maxLength={20} placeholder="ALF-XXXX-XXXX" value={code} onChange={(e) => setCode(e.target.value)} />
                  <span className="mt-1 block text-xs font-normal text-muted">Khusus klien Alifatimah. Satu kode untuk satu undangan.</span>
                </label>
              )}
              <button type="button" className={primary} disabled={busy || !checked} onClick={publish}>{busy ? "Menyimpan…" : owned ? "Publikasikan perubahan" : "Publikasikan undangan"}</button>
              {!owned && <button type="button" className="text-sm underline" disabled={busy || !code.trim()} onClick={() => confirm("Terbitkan tautan kelola baru? Tautan kelola yang lama tidak berlaku lagi.") && recover()}>Sudah pernah membuat? Pulihkan tautan kelola</button>}
              {owned && <button type="button" className="text-sm underline" onClick={() => { if (!confirm("Lepas undangan ini dari perangkat? Simpan dulu tautan kelolanya.")) return; localStorage.removeItem(OWNED); setOwned(null); setSaved(false); }}>Pakai kode lain (undangan baru)</button>}
              {owned && (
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
          {step < STEPS.length - 1 && <button type="button" className={`${primary} flex-1`} onClick={() => go(step + 1)}>Lanjut</button>}
        </div>
      </div>
      {previewing && <ScenePlayer config={config} onClose={() => setPreviewing(false)} closeLabel="← Kembali" />}
    </div>
  );
}
