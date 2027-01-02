"use client";

import { WEDDING_KIT } from "@/lib/wedding-kit";

export default function WeddingKitLogout() {
  return (
    <button type="button" className="text-sm text-lav/60 underline" onClick={async () => {
      await fetch("/api/wedding-kit/masuk", { method: "DELETE" });
      location.assign(WEDDING_KIT.href);
    }}>Keluar</button>
  );
}
