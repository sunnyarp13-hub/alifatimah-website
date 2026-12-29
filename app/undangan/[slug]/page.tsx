import type { Metadata } from "next";
import { Amiri } from "next/font/google";
import { notFound } from "next/navigation";
import SacredBook from "@/components/undangan/SacredBook";
import { SAMPLE_INVITATIONS, findInvitation } from "@/lib/undangan/sample";

const arabic = Amiri({ subsets: ["arabic"], weight: "400", variable: "--font-amiri" });

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return SAMPLE_INVITATIONS.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = findInvitation((await params).slug);
  return {
    title: data ? `Undangan ${data.brideName} & ${data.groomName}` : "Undangan tidak ditemukan",
    description: "A Beautiful Story, Written by Allah.",
    robots: { index: false, follow: false },
  };
}

export default async function InvitationPage({ params }: Props) {
  const data = findInvitation((await params).slug);
  if (!data) notFound();
  return (
    <div className={arabic.variable}>
      {/* Font juga dipasang di body agar dapat dibaca saat membuat tekstur canvas. */}
      <style>{`body{--font-amiri:${arabic.style.fontFamily}}`}</style>
      <SacredBook data={data} />
    </div>
  );
}
