"use client";

import { usePathname } from "next/navigation";
import { Suspense, type ReactNode } from "react";

/** Menyembunyikan header/footer/CTA situs pada halaman undangan tamu dan 1 SHAF yang tampil penuh. */
function Chrome({ children }: { children: ReactNode }) {
  return /^\/(undangan\/|shaf)/.test(usePathname()) ? null : children;
}

export default function SiteChrome({ children }: { children: ReactNode }) {
  // usePathname pada rute dinamis wajib di dalam Suspense (cacheComponents).
  return <Suspense fallback={null}><Chrome>{children}</Chrome></Suspense>;
}
