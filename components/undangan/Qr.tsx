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

/** Simpan QR tamu sebagai gambar PNG, lengkap dengan nama, supaya bisa ditunjukkan dari galeri HP. */
export function downloadQr({ value, name, title, lines }: { value: string; name: string; title: string; lines: string[] }) {
  const code = qrcode(0, "M");
  code.addData(value);
  code.make();
  const n = code.getModuleCount(), width = 1080, cell = Math.floor(760 / n), size = cell * n, top = 270;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = top + size + 230 + lines.length * 56;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, width, canvas.height);
  ctx.strokeStyle = "#c9a24b"; ctx.lineWidth = 12; ctx.strokeRect(24, 24, width - 48, canvas.height - 48);
  ctx.textAlign = "center"; ctx.fillStyle = "#14101a";
  const text = (value: string, y: number, font: string) => { ctx.font = font; ctx.fillText(value, width / 2, y, width - 120); };
  text("Undangan Pernikahan", 120, "36px Georgia, serif");
  text(title, 195, "bold 56px Georgia, serif");
  const left = Math.round((width - size) / 2);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (code.isDark(y, x)) ctx.fillRect(left + x * cell, top + y * cell, cell, cell);
  let y = top + size + 100;
  text(name, y, "bold 60px Georgia, serif");
  for (const line of lines) text(line, (y += 56), "36px system-ui, sans-serif");
  text("Tunjukkan di meja penerima tamu", y + 76, "32px system-ui, sans-serif");
  const link = document.createElement("a");
  link.href = canvas.toDataURL("image/png");
  link.download = `QR ${name.replace(/[\\/:*?"<>|]+/g, " ").trim()}.png`;
  document.body.append(link);
  link.click();
  link.remove();
}
