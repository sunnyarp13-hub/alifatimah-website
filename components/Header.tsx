"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";
import { NAV, SITE } from "@/lib/site";

export default function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <header className={`sticky top-0 z-50 border-b transition ${scrolled || open ? "border-gold/20 bg-ink/90 backdrop-blur-md" : "border-transparent bg-transparent"}`}>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
        <Link href="/" className="flex items-center gap-3" aria-label={SITE.fullName}>
          <Image src="/images/logo.jpg" alt="" width={40} height={40} className="h-10 w-10 rounded-lg object-cover" priority />
          <span className="whitespace-nowrap leading-tight">
            <b className="block font-serif text-xl">Alifatimah</b>
            <small className="block text-[10px] uppercase tracking-[.18em] text-gold">Islamic Wedding Organizer</small>
          </span>
        </Link>

        <nav className="hidden items-center gap-0.5 xl:flex" aria-label="Navigasi utama">
          {NAV.map((n) => {
            const active = n.href === "/" ? path === "/" : path.startsWith(n.href);
            return (
              <Link key={n.href} href={n.href} aria-current={active ? "page" : undefined}
                className={`whitespace-nowrap rounded-full px-2 py-2 text-sm transition hover:text-gold ${active ? "text-gold" : "text-white/80"}`}>
                {n.label}
              </Link>
            );
          })}
          <Link href="/showcase" className="ml-2 whitespace-nowrap rounded-full bg-gradient-to-br from-[#f0cd82] to-gold px-5 py-2.5 text-sm font-semibold text-ink hover:brightness-110">
            Daftar Showcase
          </Link>
        </nav>

        <button className="rounded-lg p-2 xl:hidden" aria-label={open ? "Tutup menu" : "Buka menu"} aria-expanded={open}
          onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
      </div>

      {open && (
        <nav className="border-t border-gold/20 bg-ink px-5 pb-6 pt-2 xl:hidden" aria-label="Navigasi seluler">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className="block border-b border-white/10 py-3 text-lg text-white/90">{n.label}</Link>
          ))}
          <Link href="/showcase" onClick={() => setOpen(false)} className="mt-5 block rounded-full bg-gradient-to-br from-[#f0cd82] to-gold py-3 text-center font-semibold text-ink">
            Daftar Wedding Showcase
          </Link>
        </nav>
      )}
    </header>
  );
}
