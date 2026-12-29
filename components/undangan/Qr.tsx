import qrcode from "qrcode-generator";

/** Kode QR sebagai SVG hitam di atas putih, dengan tepi kosong agar mudah dipindai. */
export default function Qr({ value, label, className }: { value: string; label: string; className?: string }) {
  const code = qrcode(0, "M");
  code.addData(value);
  code.make();
  const n = code.getModuleCount();
  let path = "";
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (code.isDark(y, x)) path += `M${x + 4} ${y + 4}h1v1h-1z`;
  return (
    <svg viewBox={`0 0 ${n + 8} ${n + 8}`} className={className} role="img" aria-label={label} shapeRendering="crispEdges">
      <rect width="100%" height="100%" fill="#fff" />
      <path d={path} fill="#000" />
    </svg>
  );
}

/** Isi QR tamu: dipindai petugas dengan kamera HP biasa. */
export const checkInUrl = (origin: string, slug: string, name: string) => `${origin}/undangan/hadir/${slug}?t=${encodeURIComponent(name)}`;
