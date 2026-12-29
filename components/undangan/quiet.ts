"use client";

import { useEffect, type RefObject } from "react";

/**
 * Lagu tidak boleh terus bunyi setelah tamu meninggalkan undangan: pindah aplikasi, layar mati,
 * tab ditutup, atau pindah halaman. Bila tadi menyala, dilanjutkan saat tamu kembali.
 */
export function useQuiet(audio: RefObject<HTMLAudioElement | null>) {
  useEffect(() => {
    let resume = false;
    const hush = () => {
      const a = audio.current;
      if (a && !a.paused) { resume = true; a.pause(); }
    };
    const change = () => {
      if (document.visibilityState === "hidden") return hush();
      if (resume) audio.current?.play().catch(() => {});
      resume = false;
    };
    document.addEventListener("visibilitychange", change);
    window.addEventListener("pagehide", hush);
    const player = audio.current;
    return () => {
      document.removeEventListener("visibilitychange", change);
      window.removeEventListener("pagehide", hush);
      // Next menyimpan halaman lama secara tersembunyi, jadi lagunya harus dihentikan di sini.
      player?.pause();
    };
  }, [audio]);
}
