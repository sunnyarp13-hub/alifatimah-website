import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Lesson } from "@/components/WeddingKitLesson";
import { Container } from "@/components/ui";
import { LESSONS, WEDDING_KIT } from "@/lib/wedding-kit";
import { readLesson } from "@/lib/wedding-kit-materi";

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return LESSONS.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const lesson = LESSONS.find((l) => l.id === id);
  return { title: lesson ? `${lesson.text} — ${WEDDING_KIT.name}` : WEDDING_KIT.name };
}

export default async function LessonPage({ params }: Props) {
  const { id } = await params;
  const index = LESSONS.findIndex((l) => l.id === id);
  if (index < 0) notFound();

  return (
    <div className="on-light min-h-screen bg-[#faf6fc] py-10">
      <Container narrow>
        <Link href={`${WEDDING_KIT.href}#checklist`} className="text-sm font-semibold text-violet">← Checklist</Link>
        <p className="mt-6 text-sm text-muted">Materi {index + 1} dari {LESSONS.length}</p>
        <h1 className="mb-6 mt-1 text-4xl text-deep">{LESSONS[index].text}</h1>
        <Lesson key={id} id={id} chapters={readLesson(id)} />
        <p className="mt-8 text-center text-xs leading-relaxed text-muted">
          Materi ini bekal awal, bukan fatwa atau nasihat medis. Untuk kondisimu, tanyakan ke ustadz, tenaga kesehatan, atau petugas terkait.
        </p>
      </Container>
    </div>
  );
}
