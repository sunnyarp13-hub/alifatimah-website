"use client";

import { useEffect, useState } from "react";
import type { Participant } from "@/lib/shaf/fields";
import { button, ghost } from "./Brand";
import Cv from "./Cv";

export default function MyCv() {
  const [person, setPerson] = useState<Participant | null>(null);
  const [message, setMessage] = useState("Memuat CV…");
  const [hidden, setHidden] = useState(false);

  // Kunci ada di bagian # tautan, jadi tidak ikut tercatat di server.
  const headers = () => {
    const [code = "", key = ""] = location.hash.slice(1).split(".");
    return { "x-code": code, "x-key": key };
  };

  useEffect(() => {
    fetch("/api/shaf", { headers: headers(), cache: "no-store" })
      .then(async (res) => {
        const out = await res.json();
        if (res.ok) setPerson(out);
        else setMessage(out.message);
      })
      .catch(() => setMessage("Gagal memuat. Coba lagi."));
  }, []);

  async function erase() {
    if (!confirm("Hapus seluruh data ta'arufmu? Ini tidak bisa dibatalkan.")) return;
    const res = await fetch("/api/shaf", { method: "DELETE", headers: headers() }).catch(() => null);
    if (!res?.ok) return alert("Gagal menghapus. Coba lagi.");
    setPerson(null);
    setMessage("Datamu sudah dihapus.");
  }

  if (!person) return <p className="text-center">{message}</p>;
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-center gap-3 print:hidden">
        <button type="button" className={ghost} onClick={() => setHidden(!hidden)}>{hidden ? "Tampilkan versi lengkap" : "Lihat versi tukar (identitas disembunyikan)"}</button>
        <button type="button" className={button} onClick={() => print()}>Cetak / simpan PDF</button>
      </div>
      <p className="text-center text-sm print:hidden">Status: <b className="text-gold">{person.status}</b></p>
      <Cv person={person} hidden={hidden} />
      <p className="text-center print:hidden"><button type="button" className="text-sm text-red-300 underline" onClick={erase}>Hapus data saya</button></p>
    </div>
  );
}
