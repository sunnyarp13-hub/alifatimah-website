import type { InvitationData } from "./types";

// DATA CONTOH (bukan klien sungguhan). Diganti query Supabase pada Fase 7.
export const SAMPLE_INVITATIONS: InvitationData[] = [
  { slug: "aisyah-ahmad", templateId: "sacred-book", brideName: "Aisyah", groomName: "Ahmad", weddingDate: "2027-04-11" },
  { slug: "aisyah-ahmad-noir", templateId: "sacred-book-noir", brideName: "Aisyah", groomName: "Ahmad", weddingDate: "2027-04-11" },
];

export const findInvitation = (slug: string) => SAMPLE_INVITATIONS.find((i) => i.slug === slug) ?? null;

export function formatWeddingDate(iso: string) {
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
}
