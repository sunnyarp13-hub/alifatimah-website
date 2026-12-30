import Image from "next/image";
import Link from "next/link";

export const button = "inline-block rounded-full bg-gold px-7 py-3 font-semibold text-ink transition hover:brightness-110 disabled:opacity-50";
export const ghost = "inline-block rounded-full border border-gold/60 px-6 py-2.5 text-gold transition hover:bg-gold/10";

export function Shell({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-[#0b0a09] px-5 pb-20 pt-8 text-[#efe3bf]"><div className="mx-auto max-w-2xl">{children}</div></div>;
}

export function Logo({ size = 220 }: { size?: number }) {
  return (
    <Link href="/shaf" className="mx-auto block w-fit print:hidden">
      <Image src="/shaf/logo.png" alt="1 SHAF — Ta'aruf by Alifatimah" width={size} height={size} priority />
    </Link>
  );
}
