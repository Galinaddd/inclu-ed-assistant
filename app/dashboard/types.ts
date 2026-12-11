// Спільні типи дашборду (винесені з page.tsx без змін)
import type { BookStructure } from "@/app/utils/books/structure/types";

export type DashboardUserRole = "teacher" | "family";

// Звідки береться матеріал: з підручника чи свій (фото, документ, текст)
export type MaterialSource = "book" | "own";

// Скільки дітей можуть додати батьки (у вчителя ліміту немає)
export const PARENT_CHILDREN_LIMIT = 3;

export interface ChildProfile {
  id: string;
  user_id: string;
  child_name: string;
  child_profile: string;
  support_level: number;
  child_age: number | null;
  school_class: number | null;
  program_id: string | null;
  is_own_child?: boolean; // «рідна дитина вчителя» (у батьків завжди false)
  ref_diagnoses?: {
    code: string;
    title: string;
  } | null;
}

export interface SubjectData {
  id: string;
  subject_name: string;
  program_id: string;
  school_class: number;
}

export interface BookData {
  id: string;
  title: string;
  publisher: string | null;
  publishing_year: number | null;
  subject_id?: string | null;
  parent_book_id?: string | null;
  cover_url?: string | null; // ключ обкладинки в R2 (books/covers/…)
  cover_src?: string | null; // тимчасове посилання для <img>; null — обкладинки немає
  file_hash?: string | null; // SHA-256 файлу = ім'я PDF у R2 (books/source-pdf/{hash}.pdf)
  // Зміст (у книги-посилання — зміст батьківської); null — ще не побудовано
  book_structure: BookStructure | null;
}

export interface AdaptationFormData {
  text: string;
  tab: string;
}
