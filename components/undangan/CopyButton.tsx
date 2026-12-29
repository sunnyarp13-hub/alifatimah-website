"use client";

import { useState } from "react";
import { copy } from "./client";

/** Tombol salin yang memberi tanda di tombolnya sendiri, supaya terlihat di posisi mana pun halaman digulir. */
export default function CopyButton({ text, label, className }: { text: string; label: string; className: string }) {
  const [done, setDone] = useState(false);
  return (
    <button type="button" className={className} onClick={async () => {
      if (!(await copy(text))) return;
      setDone(true);
      setTimeout(() => setDone(false), 2500);
    }}>
      <span aria-live="polite">{done ? "Tersalin ✓" : label}</span>
    </button>
  );
}
