"use client";

import { useState, useId } from "react";
import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";

export type AccItem = { key: string; label: ReactNode; sub?: string; body: ReactNode };

export default function Accordion({
  items, tone = "dark", defaultOpen = 0,
}: { items: AccItem[]; tone?: "dark" | "light"; defaultOpen?: number | null }) {
  const [open, setOpen] = useState<number | null>(defaultOpen);
  const uid = useId();
  const dark = tone === "dark";
  return (
    <div className="grid gap-4">
      {items.map((it, i) => {
        const isOpen = open === i;
        return (
          <div
            key={it.key}
            className={`overflow-hidden rounded-2xl border transition ${
              dark ? "border-gold/25 bg-white/[.04]" : "border-deep/10 bg-white"
            } ${isOpen ? (dark ? "border-gold/60" : "border-violet/40 shadow-lg shadow-deep/5") : ""}`}
          >
            <h3 className="font-sans text-base">
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`${uid}-${i}`}
                onClick={() => setOpen(isOpen ? null : i)}
                className={`flex w-full items-center gap-4 px-5 py-4 text-left font-semibold ${dark ? "text-white" : "text-deep"}`}
              >
                <span className="flex-1">
                  {it.label}
                  {it.sub && <small className={`block text-xs font-normal ${dark ? "text-lav/60" : "text-muted"}`}>{it.sub}</small>}
                </span>
                <ChevronDown className={`h-5 w-5 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""} ${dark ? "text-gold" : "text-violet"}`} />
              </button>
            </h3>
            <div
              id={`${uid}-${i}`}
              role="region"
              className={`grid transition-all duration-300 ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
            >
              <div className="overflow-hidden">
                <div className={`px-5 pb-5 ${dark ? "text-lav/85" : "text-muted"}`}>{it.body}</div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
