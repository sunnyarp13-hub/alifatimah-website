"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";
import { HALAL_TRIP } from "@/lib/halal-trip";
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
            <small className="hidden text-[10px] uppercase tracking-[.18em] text-gold min-[440px]:block">Islamic Wedding Organizer</small>
          </span>
        </Link>

        <nav className="hidden items-center gap-0.5 xl:flex" aria-label="Navigasi utama">
          {NAV.filter((n) => n.href !== HALAL_TRIP.href).map((n) => {
            const active = n.href === "/" ? path === "/" : path.startsWith(n.href);
            const link = (
              <Link key={n.href} href={n.href} aria-current={active ? "page" : undefined} onClick={(e) => e.currentTarget.blur()}
                className={`whitespace-nowrap rounded-full px-1.5 py-2 text-sm transition hover:text-gold ${active ? "text-gold" : "text-white/80"}`}>
                {n.label}
              </Link>
            );
            if (!("children" in n)) return link;
            return (
              <div key={n.href} className="group relative flex items-center">
                {link}
                <span aria-hidden="true" className="text-[10px] text-gold">▾</span>
                <div className="invisible absolute left-0 top-full pt-3 opacity-0 transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                  <ul className="w-64 rounded-2xl border border-gold/30 bg-ink p-2 shadow-xl">
                    {n.children.map((c) => (
                      <li key={c.href}>
                        <Link href={c.href} onClick={(e) => e.currentTarget.blur()}
                          className={`block rounded-xl px-3 py-2.5 text-sm hover:bg-white/10 ${path === c.href ? "text-gold" : "text-white/85"}`}>
                          {c.title}
                          {!c.ready && <small className="ml-2 text-white/50">segera</small>}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </nav>

        <Link href={HALAL_TRIP.href} aria-current={path === HALAL_TRIP.href ? "page" : undefined} onClick={() => setOpen(false)}
          className="ml-auto mr-1 whitespace-nowrap rounded-full bg-gradient-to-br from-[#f0cd82] to-gold px-3 py-2 text-xs font-semibold text-ink hover:brightness-110 sm:text-sm xl:ml-2 xl:mr-0">
          {HALAL_TRIP.title}
        </Link>

        <button className="rounded-lg p-2 xl:hidden" aria-label={open ? "Tutup menu" : "Buka menu"} aria-expanded={open}
          onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
      </div>

      {open && (
        <nav className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-gold/20 bg-ink px-5 pb-6 pt-2 xl:hidden" aria-label="Navigasi seluler">
          {NAV.map((n) => (
            <div key={n.href} className="border-b border-white/10">
              <Link href={n.href} onClick={() => setOpen(false)} className="block py-3 text-lg text-white/90">{n.label}</Link>
              {"children" in n && (
                <ul className="pb-2 pl-4">
                  {n.children.map((c) => (
                    <li key={c.href}>
                      <Link href={c.href} onClick={() => setOpen(false)} className="block py-2 text-white/70">
                        {c.title}
                        {!c.ready && <small className="ml-2 text-white/40">segera</small>}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
          <Link href="/showcase" onClick={() => setOpen(false)} className="mt-5 block rounded-full bg-gradient-to-br from-[#f0cd82] to-gold py-3 text-center font-semibold text-ink">
            Daftar Wedding Showcase
          </Link>
        </nav>
      )}
    </header>
  );
}
