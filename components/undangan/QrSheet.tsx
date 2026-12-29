"use client";

import Qr, { checkInUrl } from "./Qr";
import { primary, secondary } from "./scene/ui";

/** Lembar cetak QR semua tamu (bisa juga disimpan sebagai PDF dari dialog cetak). */
export default function QrSheet({ slug, names, onClose }: { slug: string; names: string[]; onClose: () => void }) {
  return (
    <div id="lembar-qr" className="fixed inset-0 z-[60] overflow-y-auto bg-white p-4 text-ink">
      <style>{"@media print{body *{visibility:hidden}#lembar-qr,#lembar-qr *{visibility:visible}#lembar-qr{position:absolute;overflow:visible;height:auto}#lembar-qr .no-print{display:none}}"}</style>
      <div className="no-print mb-4 flex justify-center gap-2">
        <button type="button" className={primary} onClick={() => window.print()}>Cetak / simpan PDF</button>
        <button type="button" className={secondary} onClick={onClose}>Tutup</button>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {names.map((name) => (
          <figure key={name} className="break-inside-avoid rounded-xl border border-[#ccc] p-2 text-center">
            <Qr value={checkInUrl(location.origin, slug, name)} label={`QR ${name}`} className="mx-auto w-full max-w-40" />
            <figcaption className="mt-1 break-words text-sm font-semibold">{name}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
