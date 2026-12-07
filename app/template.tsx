"use client";

import { motion } from "framer-motion";
import { MotionProvider } from "@/components/HeroMotion";

/** Transisi halus saat berpindah halaman. */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <MotionProvider>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
      >
        {children}
      </motion.div>
    </MotionProvider>
  );
}
