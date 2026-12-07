import Link from "next/link";
import Image from "next/image";
import { Globe, MessageCircle } from "lucide-react";
import { Instagram } from "./ui";
import { NAV, SITE, waLink } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="border-t border-gold/20 bg-night pb-20 md:pb-0">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-3">
        <div>
          <Link href="/" className="flex items-center gap-3">
            <Image src="/images/logo.jpg" alt="" width={44} height={44} className="h-11 w-11 rounded-lg object-cover" />
            <span className="leading-tight">
              <b className="block font-serif text-2xl">Alifatimah</b>
              <small className="text-[10px] uppercase tracking-[.18em] text-gold">Islamic Wedding Organizer</small>
            </span>
          </Link>
          <p className="mt-5 font-serif text-xl italic text-lav/80">“{SITE.tagline}”</p>
        </div>
        <nav aria-label="Navigasi footer">
          <h2 className="mb-4 font-sans text-xs font-semibold uppercase tracking-[.2em] text-gold">Jelajahi</h2>
          <ul className="grid gap-2 text-white/80">
            {NAV.map((n) => <li key={n.href}><Link href={n.href} className="hover:text-gold">{n.label}</Link></li>)}
          </ul>
        </nav>
        <div>
          <h2 className="mb-4 font-sans text-xs font-semibold uppercase tracking-[.2em] text-gold">Hubungi Kami</h2>
          <ul className="grid gap-3 text-white/80">
            {SITE.hasDomain && (
              <li className="flex items-center gap-2"><Globe className="h-4 w-4 text-gold" /><a href={SITE.url} target="_blank" rel="noopener noreferrer" className="hover:text-gold">{SITE.domainLabel}</a></li>
            )}
            <li className="flex items-center gap-2"><Instagram className="h-4 w-4 text-gold" /><a href={SITE.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-gold">{SITE.instagramHandle}</a></li>
            <li className="flex items-center gap-2"><MessageCircle className="h-4 w-4 text-gold" /><a href={waLink("general")} target="_blank" rel="noopener noreferrer" className="hover:text-gold">{SITE.whatsappDisplay}</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 px-5 py-6 text-center text-xs text-white/50">
        © 2026 {SITE.fullName} · Berkolaborasi dengan {SITE.partners.join(" & ")}
      </div>
    </footer>
  );
}
