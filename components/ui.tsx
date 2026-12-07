import Link from "next/link";
import {
  Package, Moon, Users, Link2, MapPin, ClipboardCheck, ArrowRight, MessageCircle,
  Check, Eye, MessageSquare, Heart, Star, Globe,
} from "lucide-react";

export function Instagram({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37Z" /><path d="M17.5 6.5h.01" />
    </svg>
  );
}
import type { ReactNode } from "react";

export const ICONS = {
  package: Package, moon: Moon, users: Users, link: Link2, pin: MapPin, clip: ClipboardCheck,
  eye: Eye, msg: MessageSquare,
} as const;

export { ArrowRight, MessageCircle, Check, Heart, Star, Globe, Moon, MapPin, Eye, MessageSquare, Users, ClipboardCheck };

type BtnProps = {
  href: string;
  children: ReactNode;
  variant?: "gold" | "ghost" | "ghostDark";
  size?: "md" | "lg";
  external?: boolean;
  block?: boolean;
  className?: string;
};

export function Button({ href, children, variant = "gold", size = "md", external, block, className = "" }: BtnProps) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";
  const sizes = size === "lg" ? "px-7 py-4 text-base" : "px-5 py-3 text-sm";
  const variants = {
    gold: "bg-gradient-to-br from-[#f0cd82] via-gold to-[#a67a25] text-ink shadow-[0_8px_24px_-8px_rgba(214,168,79,.6)] hover:brightness-110",
    ghost: "border border-white/30 text-white hover:bg-white/10",
    ghostDark: "border border-deep/30 text-deep hover:bg-deep/5",
  }[variant];
  const cls = `${base} ${sizes} ${variants} ${block ? "w-full" : ""} ${className}`;
  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>{children}</a>
  ) : (
    <Link href={href} className={cls}>{children}</Link>
  );
}

export function SectionHead({
  eyebrow, title, text, light, as: Tag = "h2",
}: { eyebrow: string; title: ReactNode; text?: string; light?: boolean; as?: "h1" | "h2" }) {
  return (
    <div className="mx-auto mb-12 max-w-3xl text-center">
      <span className={`mb-4 inline-block text-xs font-semibold uppercase tracking-[.2em] ${light ? "text-violet" : "text-gold"}`}>
        {eyebrow}
      </span>
      <Tag className={`text-4xl sm:text-5xl ${light ? "text-deep" : "text-white"}`}>{title}</Tag>
      {text && <p className={`mt-5 text-lg leading-relaxed ${light ? "text-muted" : "text-lav/80"}`}>{text}</p>}
    </div>
  );
}

export function Container({ children, className = "", narrow }: { children: ReactNode; className?: string; narrow?: boolean }) {
  return <div className={`mx-auto w-full px-5 sm:px-8 ${narrow ? "max-w-3xl" : "max-w-6xl"} ${className}`}>{children}</div>;
}
