"use client";

import { motion, MotionConfig, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

/** Elemen yang muncul halus saat halaman dimuat. */
export function FadeUp({
  children, delay = 0, className = "",
}: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

/** Latar hero dengan zoom sangat pelan ala sinematik. */
export function KenBurns({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className="absolute inset-0"
      initial={{ scale: 1.08 }}
      animate={{ scale: reduce ? 1.08 : 1 }}
      transition={{ duration: 14, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}

/** Menghormati pengaturan "kurangi gerakan" milik pengguna di seluruh situs. */
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
