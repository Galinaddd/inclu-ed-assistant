import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  BookData,
  ChildProfile,
  DashboardUserRole,
  SubjectData,
} from "@/app/dashboard/types";
import { BOOK_COLUMNS, resolveBookStructures } from "./book-queries";
import { signCoverUrl } from "@/app/utils/r2/cover-urls";

// Запити дашборду. Викликаються лише з серверних компонентів.

export async function getUserRole(
  supabase: SupabaseClient,
  userId: string,
): Promise<DashboardUserRole> {
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", userId)
    .maybeSingle();
  return (profile?.role as DashboardUserRole) || "family";
}

export async function getChildrenProfiles(
  supabase: SupabaseClient,
  userId: string,
): Promise<ChildProfile[]> {
  const { data, error } = await supabase
    .from("children_profiles")
    .select("*, ref_diagnoses(code, title)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Не вдалося підтягнути профілі учнів:", error.message);
    return [];
  }
  return (data as unknown as ChildProfile[]) || [];
}

export async function getSubjectsForChild(
  supabase: SupabaseClient,
  child: ChildProfile,
): Promise<SubjectData[]> {
  if (!child.school_class || !child.program_id) return [];

  const { data, error } = await supabase
    .from("program_subjects")
    .select("id, subject_name, program_id, school_class")
    .eq("school_class", child.school_class)
    .eq("program_id", child.program_id)
    .order("subject_name", { ascending: true });

  if (error) {
    console.error("Помилка завантаження предметів:", error.message);
    return [];
  }
  return (data as SubjectData[]) || [];
}

export async function getBooksForSubject(
  supabase: SupabaseClient,
  subjectId: string,
  schoolClass: number,
): Promise<BookData[]> {
  const { data, error } = await supabase
    .from("books")
    .select(BOOK_COLUMNS)
    .eq("subject_id", subjectId)
    .eq("school_class", schoolClass)
    .order("title", { ascending: true });

  if (error) {
    console.error("Помилка завантаження підручників:", error.message);
    return [];
  }
  const books = await resolveBookStructures(supabase, (data as BookData[]) || []);
  // Обкладинки на полиці — тимчасові посилання на R2
  return Promise.all(
    books.map(async (book) => ({
      ...book,
      cover_src: await signCoverUrl(book.cover_url),
    })),
  );
}

// Коротко про дитину для плашки «Для: …» у читалці (лише дитина цього користувача)
export async function getChildSummary(
  supabase: SupabaseClient,
  userId: string,
  childId: string,
): Promise<Pick<ChildProfile, "id" | "child_name" | "school_class" | "support_level"> | null> {
  const { data, error } = await supabase
    .from("children_profiles")
    .select("id, child_name, school_class, support_level")
    .eq("id", childId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) console.error("Не вдалося завантажити дитину:", error.message);
  return data ?? null;
}
