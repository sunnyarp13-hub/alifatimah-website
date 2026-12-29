/** Bentuk data undangan. Fase 7 akan mengisinya dari Supabase tanpa mengubah tampilan. */
export type TemplateId = "sacred-book" | "sacred-book-noir";

export interface InvitationData {
  slug: string;
  templateId: TemplateId;
  brideName: string;
  groomName: string;
  /** Format YYYY-MM-DD */
  weddingDate: string;
}
