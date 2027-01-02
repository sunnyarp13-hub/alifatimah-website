import fs from "node:fs";
import path from "node:path";

/**
 * Membaca materi dari content/wedding-kit/<id>.md (hanya di server).
 * Format yang didukung: "## Judul bab", paragraf, "- " daftar, "1. " daftar bernomor,
 * "> " kutipan, dan **tebal**. Tiap blok dipisah satu baris kosong.
 */
export type Block = { type: "p" | "quote"; text: string } | { type: "ul" | "ol"; items: string[] };
export type Chapter = { title: string; blocks: Block[] };

function toBlock(raw: string): Block {
  const lines = raw.split("\n");
  if (lines.every((l) => l.startsWith("- "))) return { type: "ul", items: lines.map((l) => l.slice(2)) };
  if (lines.every((l) => /^\d+\. /.test(l))) return { type: "ol", items: lines.map((l) => l.replace(/^\d+\. /, "")) };
  if (lines[0].startsWith("> ")) return { type: "quote", text: lines.map((l) => l.replace(/^> /, "")).join(" ") };
  return { type: "p", text: lines.join(" ") };
}

export function readLesson(id: string): Chapter[] {
  const source = fs.readFileSync(path.join(process.cwd(), "content", "wedding-kit", `${id}.md`), "utf8");
  return source.split(/^## /m).slice(1).map((part) => {
    const [title, ...rest] = part.split("\n");
    return { title: title.trim(), blocks: rest.join("\n").trim().split(/\n{2,}/).map(toBlock) };
  });
}
