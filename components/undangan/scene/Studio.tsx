"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { ARCHES, BACKDROPS, FLORAS, GROUNDS, PARTICLES, PROPS, THEMES, BRIDE_HEAD, BRIDE_LOOKS, BRIDE_STYLES, GROOM_HEAD, GROOM_LOOKS, GROOM_STYLES, POSES, decodeDesign, encodeDesign, sanitize, themeConfig, type Palette, type PropKind, type SceneConfig } from "@/lib/scene/config";
import { coupleRect, drawScene, propRect, type Target } from "@/lib/scene/renderer";
import ScenePlayer from "./ScenePlayer";
import { Choice, chip, field } from "./ui";
import { loadOwned } from "../client";
import { useScene } from "./useScene";

const STORAGE = "alifatimah-studio";
const TABS = ["Tema", "Bangunan", "Benda", "Pengantin", "Teks", "Simpan"] as const;
const COLORS: [keyof Palette, string][] = [["sky1", "Langit atas"], ["sky2", "Langit bawah"], ["wall", "Bangunan"], ["drape", "Tirai"], ["flower", "Bunga 1"], ["flower2", "Bunga 2"], ["leaf", "Daun"], ["ground", "Tanah"], ["accent", "Aksen"], ["ink", "Teks"]];

function initial(): SceneConfig {
  const wanted = new URLSearchParams(location.search).get("tema");
  const shared = location.hash.startsWith("#d=") ? decodeDesign(location.hash.slice(3)) : null;
  let saved: SceneConfig | null = null;
  try {
    const raw = localStorage.getItem(STORAGE);
    if (raw) saved = sanitize(JSON.parse(raw));
  } catch {}
  if (shared) return shared;
  if (wanted && wanted !== saved?.theme) {
    const next = themeConfig(wanted);
    // Ganti tema tidak boleh menghapus nama, tanggal, dan foto yang sudah diisi.
    return saved ? { ...next, bride: saved.bride, groom: saved.groom, date: saved.date, couple: { ...saved.couple, pose: next.couple.pose, ...(next.couple.pose === saved.couple.pose ? {} : { suit: next.couple.suit, dress: next.couple.dress, hijab: next.couple.hijab }) } } : next;
  }
  return saved ?? themeConfig(THEMES[0].id);
}

/** Perkecil gambar unggahan agar ringan; PNG transparan tetap transparan. */
async function readImage(file: File) {
  const bitmap = await createImageBitmap(file).catch(() => { throw new Error("File bukan gambar JPG, PNG, atau WEBP."); });
  const k = Math.min(1, 1400 / Math.max(bitmap.width, bitmap.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bitmap.width * k);
  c.height = Math.round(bitmap.height * k);
  c.getContext("2d")!.drawImage(bitmap, 0, 0, c.width, c.height);
  return c.toDataURL(file.type === "image/jpeg" ? "image/jpeg" : "image/webp", 0.86);
}

const Range = ({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (v: number) => void }) => (
  <label className="block text-sm">{label}<input type="range" className="w-full accent-violet" min={min} max={max} step={0.05} value={value} onChange={(e) => onChange(Number(e.target.value))} /></label>
);

export default function Studio() {
  const [config, setConfig] = useState(initial);
  const [tab, setTab] = useState<(typeof TABS)[number]>("Tema");
  const [selected, setSelected] = useState<Target | null>(null);
  const [message, setMessage] = useState("");
  const [previewing, setPreviewing] = useState(false);
  const { assets, fonts, error } = useScene(config);
  const canvas = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ dx: number; dy: number; target: Target } | null>(null);

  useEffect(() => {
    if (previewing) return;
    const g = canvas.current?.getContext("2d");
    if (g && assets && fonts) drawScene(g, config, assets, fonts, 0, { still: true, selected });
  }, [config, assets, fonts, selected, previewing]);

  // Parameter awal sudah dipakai; memuat ulang harus membuka hasil editan terakhir.
  useEffect(() => { history.replaceState(history.state, "", location.pathname); }, []);

  // Simpan otomatis di browser ini.
  useEffect(() => {
    const t = setTimeout(() => {
      try { localStorage.setItem(STORAGE, JSON.stringify(config)); }
      catch { setMessage("Gambar terlalu besar untuk disimpan otomatis. Unduh file desain."); }
    }, 400);
    return () => clearTimeout(t);
  }, [config]);

  const patch = (p: Partial<SceneConfig>) => setConfig((c) => ({ ...c, ...p }));
  const couple = (p: Partial<SceneConfig["couple"]>) => setConfig((c) => ({ ...c, couple: { ...c.couple, ...p } }));
  const prop = (id: string, p: Partial<SceneConfig["props"][number]>) => setConfig((c) => ({ ...c, props: c.props.map((x) => (x.id === id ? { ...x, ...p } : x)) }));
  const active = selected?.type === "prop" ? config.props.find((p) => p.id === selected.id) : null;

  function point(e: ReactPointerEvent) {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 900, y: ((e.clientY - r.top) / r.height) * 1600 };
  }
  // Transformasi panggung pada mode diam: skala 1, jadi koordinat layar = koordinat adegan.
  function hit(x: number, y: number): { target: Target; ox: number; oy: number } | null {
    if (!assets) return null;
    const inside = (r: { x: number; y: number; w: number; h: number }) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
    const byDepth = [...config.props].sort((a, b) => b.y - a.y);
    const front = byDepth.find((p) => p.y > config.couple.y && inside(propRect(p)));
    if (front) return { target: { type: "prop", id: front.id }, ox: front.x, oy: front.y };
    if (inside(coupleRect(config, assets))) return { target: { type: "couple" }, ox: config.couple.x, oy: config.couple.y };
    const back = byDepth.find((p) => inside(propRect(p)));
    return back ? { target: { type: "prop", id: back.id }, ox: back.x, oy: back.y } : null;
  }
  function down(e: ReactPointerEvent<HTMLCanvasElement>) {
    const { x, y } = point(e);
    const found = hit(x, y);
    setSelected(found?.target ?? null);
    if (!found) return;
    drag.current = { dx: found.ox - x, dy: found.oy - y, target: found.target };
    e.currentTarget.setPointerCapture(e.pointerId);
    setTab(found.target.type === "couple" ? "Pengantin" : "Benda");
  }
  function move(e: ReactPointerEvent) {
    const d = drag.current;
    if (!d) return;
    const { x, y } = point(e);
    const next = { x: Math.round(Math.min(900, Math.max(0, x + d.dx))), y: Math.round(Math.min(1600, Math.max(100, y + d.dy))) };
    if (d.target.type === "couple") couple({ x: next.x, y: Math.max(500, next.y) });
    else prop(d.target.id, next);
  }

  function addProp(kind: PropKind) {
    if (config.props.length >= 30) return setMessage("Maksimal 30 benda.");
    let i = config.props.length;
    while (config.props.some((p) => p.id === `${kind}-${i}`)) i++;
    const id = `${kind}-${i}`;
    const n = config.props.length;
    patch({ props: [...config.props, { id, kind, x: 250 + (n % 3) * 200, y: kind === "moon" || kind === "birds" ? 480 : 1420, scale: 1, flip: false }] });
    setSelected({ type: "prop", id });
  }

  async function upload(file: File | undefined, apply: (url: string) => void) {
    if (!file) return;
    try { apply(await readImage(file)); setMessage(""); }
    catch (e) { setMessage((e as Error).message); }
  }

  async function share() {
    const url = `${location.origin}/undangan/lihat#d=${encodeDesign(config)}`;
    const note = config.couple.photo || config.couple.groomHead.photo || config.couple.brideHead.photo || config.customBackground.startsWith("data:") ? " Gambar unggahan tidak ikut di tautan." : "";
    try { await navigator.clipboard.writeText(url); setMessage(`Tautan disalin.${note}`); }
    catch { window.prompt("Salin tautan ini:", url); }
  }
  function exportFile() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(config)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "desain-undangan.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  }
  async function importFile(file: File | undefined) {
    if (!file) return;
    try { setConfig(sanitize(JSON.parse(await file.text()))); setSelected(null); setMessage("Desain dimuat."); }
    catch { setMessage("File desain tidak valid."); }
  }

  const fileInput = (label: string, accept: string, onFile: (f: File | undefined) => void) => (
    <label className={`${chip(false)} inline-flex cursor-pointer items-center justify-center`}>
      {label}
      <input type="file" accept={accept} className="sr-only" onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ""; }} />
    </label>
  );

  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-[#f7f1f9] text-ink md:flex-row">
      <div className="flex h-[52dvh] shrink-0 items-center justify-center bg-[#1b1420] p-2 md:h-auto md:min-w-0 md:flex-1">
        <div className="relative aspect-[9/16] h-full max-w-full">
          <canvas ref={canvas} width={720} height={1280} className="h-full w-full cursor-grab touch-none rounded-lg active:cursor-grabbing"
            onPointerDown={down} onPointerMove={move} onPointerUp={() => (drag.current = null)} onPointerCancel={() => (drag.current = null)}
            aria-label="Pratinjau desain. Geser pengantin atau benda untuk memindahkannya." />
          {(!assets || error) && <p role="status" className="absolute inset-0 grid place-content-center text-center text-white">{error || "Menyiapkan studio…"}</p>}
        </div>
      </div>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col md:w-[420px] md:flex-none">
        <div className="flex items-center gap-2 border-b border-[#e5d6ea] px-3 py-2">
          <Link href="/undangan/tema" className="text-sm underline">← Tema</Link>
          <h1 className="mr-auto pl-2 text-xl">Studio Undangan</h1>
          <button type="button" className="rounded-full bg-deep px-4 py-2 text-sm font-semibold text-white" onClick={() => setPreviewing(true)}>▶ Putar</button>
        </div>
        <div role="tablist" className="flex gap-1 overflow-x-auto border-b border-[#e5d6ea] px-2 py-2">
          {TABS.map((t) => <button key={t} type="button" role="tab" aria-selected={tab === t} className={`${chip(tab === t)} whitespace-nowrap`} onClick={() => setTab(t)}>{t}</button>)}
        </div>
        {message && <p role="status" className="bg-amber-100 px-3 py-1.5 text-xs">{message}</p>}

        <div className="grid min-h-0 flex-1 content-start gap-5 overflow-y-auto p-4">
          {tab === "Tema" && (
            <>
              <div className="grid grid-cols-2 gap-2">
                {THEMES.map((t) => (
                  <button key={t.id} type="button" aria-pressed={config.theme === t.id} className={chip(config.theme === t.id)}
                    onClick={() => { const next = themeConfig(t.id); patch({ ...next, bride: config.bride, groom: config.groom, date: config.date, headline: config.headline, subline: config.subline, couple: { ...config.couple, pose: next.couple.pose, ...(next.couple.pose === config.couple.pose ? {} : { suit: next.couple.suit, dress: next.couple.dress, hijab: next.couple.hijab }) } }); setSelected(null); }}>{t.name}</button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2">
                {COLORS.map(([k, label]) => (
                  <label key={k} className="flex items-center gap-2 text-sm"><input type="color" className="size-11 cursor-pointer rounded" value={config.palette[k]} onChange={(e) => patch({ palette: { ...config.palette, [k]: e.target.value, ...(k === "sky2" ? { veil: e.target.value } : {}) } })} />{label}</label>
                ))}
              </div>
            </>
          )}
          {tab === "Bangunan" && (
            <>
              <Choice label="Latar" options={BACKDROPS} value={config.backdrop} onPick={(v) => patch({ backdrop: v, customBackground: "" })} />
              <div className="flex flex-wrap gap-2">
                {fileInput("Unggah latar sendiri", "image/png,image/jpeg,image/webp", (f) => upload(f, (url) => patch({ customBackground: url })))}
                {config.customBackground && <button type="button" className={chip(false)} onClick={() => patch({ customBackground: "" })}>Hapus latar lukisan</button>}
              </div>
              <Choice label="Gapura" options={ARCHES} value={config.arch} onPick={(v) => patch({ arch: v })} />
              <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" className="size-5 accent-violet" checked={config.curtains} onChange={(e) => patch({ curtains: e.target.checked })} />Pakai tirai</label>
              <Choice label="Bunga" options={FLORAS} value={config.flora} onPick={(v) => patch({ flora: v })} />
              <Choice label="Alas" options={GROUNDS} value={config.ground} onPick={(v) => patch({ ground: v })} />
              <Choice label="Efek" options={PARTICLES} value={config.particle} onPick={(v) => patch({ particle: v })} />
            </>
          )}
          {tab === "Benda" && (
            <>
              <p className="text-sm text-muted">Tekan untuk menambah, lalu geser di gambar. Makin ke bawah, benda tampak di depan pengantin.</p>
              <div className="flex flex-wrap gap-2">{(Object.entries(PROPS) as [PropKind, string][]).map(([k, name]) => <button key={k} type="button" className={chip(false)} onClick={() => addProp(k)}>+ {name}</button>)}</div>
              {active ? (
                <div className="grid gap-3 rounded-2xl border border-violet p-3">
                  <p className="font-semibold">Terpilih: {PROPS[active.kind]}</p>
                  <Range label="Ukuran" min={0.4} max={2.5} value={active.scale} onChange={(v) => prop(active.id, { scale: v })} />
                  <div className="flex gap-2">
                    <button type="button" className={chip(false)} onClick={() => prop(active.id, { flip: !active.flip })}>Balik arah</button>
                    <button type="button" className={chip(false)} onClick={() => { patch({ props: config.props.filter((p) => p.id !== active.id) }); setSelected(null); }}>Buang</button>
                  </div>
                </div>
              ) : <p className="text-sm">Belum ada benda terpilih.</p>}
              {config.props.length > 0 && <button type="button" className={`${chip(false)} justify-self-start`} onClick={() => { patch({ props: [] }); setSelected(null); }}>Kosongkan semua benda</button>}
            </>
          )}
          {tab === "Pengantin" && (
            <>
              {!config.couple.photo && (
                <>
                  <Choice label="Pose" options={POSES} value={config.couple.pose} onPick={(v) => couple({ pose: v })} />
                  {config.couple.pose === "hadap" && <p className="text-xs text-muted">Pose sketsa punya baju sendiri (warnanya bisa diganti).</p>}
                  <Choice label="Baju pengantin pria" options={GROOM_STYLES} value={config.couple.groomStyle} onPick={(v) => couple({ groomStyle: v, ...GROOM_LOOKS[v] })} />
                  <Choice label="Baju pengantin wanita" options={BRIDE_STYLES} value={config.couple.brideStyle} onPick={(v) => couple({ brideStyle: v, ...BRIDE_LOOKS[v] })} />
                </>
              )}
              {!config.couple.photo && <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" className="size-5 accent-violet" checked={config.couple.niqab} onChange={(e) => couple({ niqab: e.target.checked })} />Pengantin wanita memakai cadar</label>}
              {!config.couple.photo && ([["groomHead", "Kepala pengantin pria", GROOM_HEAD], ["brideHead", "Kepala pengantin wanita", BRIDE_HEAD]] as const).map(([key, label, start]) => {
                const head = config.couple[key];
                return (
                  <div key={key} className="grid gap-2 rounded-2xl border border-[#d9c7e0] p-3">
                    <p className="font-semibold">{label}</p>
                    <div className="flex flex-wrap gap-2">
                      {fileInput(head.photo ? "Ganti foto" : "Unggah foto wajah", "image/png,image/jpeg,image/webp", (f) => upload(f, (url) => couple({ [key]: { ...start, photo: url } })))}
                      {head.photo && <button type="button" className={chip(false)} onClick={() => couple({ [key]: start })}>Hapus foto</button>}
                    </div>
                    {head.photo && (
                      <>
                        <Range label="Perbesar wajah" min={1} max={14} value={head.zoom} onChange={(v) => couple({ [key]: { ...head, zoom: v } })} />
                        <Range label="Geser kiri - kanan" min={0} max={1} value={head.x} onChange={(v) => couple({ [key]: { ...head, x: v } })} />
                        <Range label="Geser atas - bawah" min={0} max={1} value={head.y} onChange={(v) => couple({ [key]: { ...head, y: v } })} />
                      </>
                    )}
                  </div>
                );
              })}
              <div className="flex flex-wrap gap-2">
                {fileInput("Ganti seluruh badan dengan foto", "image/png,image/jpeg,image/webp", (f) => upload(f, (url) => couple({ photo: url })))}
                {config.couple.photo && <button type="button" className={chip(false)} onClick={() => couple({ photo: "" })}>Kembali ke karakter</button>}
              </div>
              <p className="text-xs text-muted">PNG tanpa latar akan menyatu dengan adegan. Foto biasa diberi bingkai lengkung.</p>
              <Range label="Ukuran" min={0.4} max={2} value={config.couple.scale} onChange={(v) => couple({ scale: v })} />
              {!config.couple.photo && (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    {([["suit", "Baju pria"], ["dress", "Baju wanita"], ["hijab", "Hijab"], ["skin", "Warna kulit"]] as const).map(([k, label]) => (
                      <label key={k} className="flex items-center gap-2 text-sm"><input type="color" className="size-11 cursor-pointer rounded" value={config.couple[k]} onChange={(e) => couple({ [k]: e.target.value })} />{label}</label>
                    ))}
                  </div>
                  {["jas", "tuxedo", "koko"].includes(config.couple.groomStyle) && <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" className="size-5 accent-violet" checked={config.couple.peci} onChange={(e) => couple({ peci: e.target.checked })} />Pengantin pria memakai peci</label>}
                </>
              )}
            </>
          )}
          {tab === "Teks" && (
            <>
              {([["bride", "Nama pengantin wanita", 24], ["groom", "Nama pengantin pria", 24], ["headline", "Judul", 30], ["subline", "Sub judul", 40]] as const).map(([k, label, max]) => (
                <label key={k} className="text-sm">{label}<input className={field} maxLength={max} value={config[k]} onChange={(e) => patch({ [k]: e.target.value })} /></label>
              ))}
              <label className="text-sm">Tanggal<input type="date" className={field} value={config.date} onChange={(e) => e.target.value && patch({ date: e.target.value })} /></label>
            </>
          )}
          {tab === "Simpan" && (
            <>
              <p className="text-sm text-muted">Desain tersimpan otomatis di browser ini. Klien yang sudah membuat undangan bisa mengunduh video dari tombol Putar.</p>
              <Link href="/undangan/buat" className="grid min-h-12 place-content-center rounded-full bg-deep px-5 text-sm font-semibold text-white">Buat tautan tamu &amp; buku tamu</Link>
              {loadOwned() && <button type="button" className={chip(false)} onClick={share}>Salin tautan pratinjau (tanpa buku tamu)</button>}
              <button type="button" className={chip(false)} onClick={exportFile}>Unduh file desain</button>
              {fileInput("Buka file desain", "application/json", importFile)}
              <button type="button" className={chip(false)} onClick={() => { if (confirm("Kembalikan tema ini ke awal? Perubahan akan hilang.")) { setConfig(themeConfig(config.theme)); setSelected(null); } }}>Mulai ulang tema ini</button>
            </>
          )}
        </div>
      </div>
      {previewing && <ScenePlayer config={config} onClose={() => setPreviewing(false)} />}
    </div>
  );
}
