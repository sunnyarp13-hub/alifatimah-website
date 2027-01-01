"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { HALAL_TRIP } from "@/lib/halal-trip";
import { SITE, waLink } from "@/lib/site";

export default function StickyCTA() {
  const halal = usePathname() === HALAL_TRIP.href;
  const chat = halal
    ? `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent("Assalamu’alaikum Alifatimah, saya tertarik dengan program Halal Trip.")}`
    : waLink("general");
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 gap-3 border-t border-gold/25 bg-ink/95 p-3 backdrop-blur md:hidden">
      <a href={chat} target="_blank" rel="noopener noreferrer"
        className="flex items-center justify-center gap-2 rounded-full bg-gradient-to-br from-[#f0cd82] to-gold py-3 text-sm font-semibold text-ink">
        <MessageCircle className="h-4 w-4" /> Chat WhatsApp
      </a>
      <Link href={halal ? "#paket" : "/showcase"} className="flex items-center justify-center rounded-full border border-white/30 py-3 text-sm font-semibold">
        {halal ? "Lihat Paket" : "Daftar Showcase"}
      </Link>
    </div>
  );
}
