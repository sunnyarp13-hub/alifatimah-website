"use client";

import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Check, Lock } from "lucide-react";
import { useKit, write } from "./WeddingKit";
import { isUnlocked, lessonHref, LESSONS, WEDDING_KIT } from "@/lib/wedding-kit";
import type { Chapter } from "@/lib/wedding-kit-materi";

const rich = (text: string): ReactNode =>
  text.split("**").map((part, i) => (i % 2 ? <strong key={i} className="font-semibold">{part}</strong> : part));

const primary = "flex items-center justify-center gap-2 rounded-full bg-deep px-6 py-3 text-sm font-semibold text-white";
const secondary = "flex items-center justify-center gap-2 rounded-full border border-deep/30 px-6 py-3 text-sm font-semibold text-deep";

export function Lesson({ id, chapters }: { id: string; chapters: Chapter[] }) {
  const done = new Set(useKit().done);
  const [page, setPage] = useState(0);
  const top = useRef<HTMLDivElement>(null);
  const index = LESSONS.findIndex((l) => l.id === id);
  const next = LESSONS[index + 1];
  const finished = done.has(id);

  const go = (n: number) => {
    setPage(n);
    top.current?.scrollIntoView();
  };

  if (!isUnlocked(id, done)) {
    const current = LESSONS.find((l) => !done.has(l.id))!;
    return (
      <div className="rounded-3xl bg-white p-8 text-center">
        <Lock className="mx-auto h-8 w-8 text-violet" />
        <p className="mt-4 text-deep">Materi ini masih terkunci. Selesaikan dulu <b>“{current.text}”</b>.</p>
        <Link href={lessonHref(current.id)} className={`mx-auto mt-6 w-fit ${primary}`}>Buka materinya <ArrowRight className="h-4 w-4" /></Link>
      </div>
    );
  }

  const chapter = chapters[page];
  const last = page === chapters.length - 1;

  return (
    <div ref={top} className="scroll-mt-24">
      <p className="text-xs font-semibold uppercase tracking-[.2em] text-violet">Bab {page + 1} dari {chapters.length}</p>
      <div className="mt-2 flex gap-1.5" aria-hidden="true">
        {chapters.map((c, i) => <span key={c.title} className={`h-1.5 flex-1 rounded-full ${i <= page ? "bg-violet" : "bg-deep/10"}`} />)}
      </div>

      <article className="mt-6 rounded-3xl bg-white p-6 leading-relaxed text-deep shadow-sm sm:p-8">
        <h2 className="text-3xl text-deep">{chapter.title}</h2>
        {chapter.blocks.map((b, i) => {
          if ("items" in b) {
            const List = b.type;
            return <List key={i} className={`mt-4 grid gap-1.5 pl-5 ${List === "ul" ? "list-disc" : "list-decimal"}`}>{b.items.map((x) => <li key={x}>{rich(x)}</li>)}</List>;
          }
          if (b.type === "quote") return <blockquote key={i} className="mt-4 rounded-r-2xl border-l-4 border-gold bg-[#faf6fc] p-4 italic">{rich(b.text)}</blockquote>;
          return <p key={i} className="mt-4">{rich(b.text)}</p>;
        })}
      </article>

      <div className="mt-6 grid gap-3 sm:flex sm:justify-between">
        {page > 0 ? (
          <button type="button" onClick={() => go(page - 1)} className={secondary}><ArrowLeft className="h-4 w-4" /> Bab sebelumnya</button>
        ) : <span />}
        {!last && (
          <button type="button" onClick={() => go(page + 1)} className={primary}>Lanjut bab {page + 2} <ArrowRight className="h-4 w-4" /></button>
        )}
        {last && !finished && (
          <button type="button" className={primary} onClick={() => write((p) => ({ ...p, done: [...p.done, id] }))}>
            <Check className="h-4 w-4" /> Sudah paham, tandai selesai
          </button>
        )}
        {last && finished && (
          <Link href={next ? lessonHref(next.id) : `${WEDDING_KIT.href}/saya#checklist`} className={primary}>
            {next ? "Materi berikutnya" : "Kembali ke checklist"} <ArrowRight className="h-4 w-4" />
          </Link>
        )}
      </div>

      {finished && (
        <p className="mt-4 text-center text-sm text-muted">
          Sudah ditandai selesai.{" "}
          <button type="button" className="font-semibold text-violet underline"
            onClick={() => write((p) => ({ ...p, done: p.done.filter((x) => x !== id) }))}>Batalkan</button>
        </p>
      )}
    </div>
  );
}
