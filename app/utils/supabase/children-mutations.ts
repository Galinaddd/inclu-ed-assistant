import type { SupabaseClient } from "@supabase/supabase-js";

export interface ChildUpdateData {
  childName: string;
  childProfile: string;
  supportLevel: number;
  childAge: number | null;
  schoolClass: number;
  programId: string | null;
  isOwnChild: boolean;
}

// Пояснення, коли база мовчки нічого не змінила (найчастіше — правила RLS)
const NOTHING_CHANGED =
  "Зміни не збережено: дитину не знайдено або немає прав на зміну.";

// Скільки дітей уже є в користувача
export async function countChildren(supabase: SupabaseClient, userId: string) {
  const { count, error } = await supabase
    .from("children_profiles")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId);
  if (error) throw error;
  return count ?? 0;
}

// Створює нову дитину й повертає її id
export async function createChildProfile(
  supabase: SupabaseClient,
  userId: string,
  data: ChildUpdateData,
): Promise<string> {
  const { data: row, error } = await supabase
    .from("children_profiles")
    .insert({
      user_id: userId,
      child_name: data.childName,
      child_profile: data.childProfile,
      support_level: data.supportLevel,
      child_age: data.childAge,
      school_class: data.schoolClass,
      program_id: data.programId,
      is_own_child: data.isOwnChild,
    })
    .select("id")
    .single();

  if (error) throw error;
  return row.id as string;
}

// Оновлює профіль дитини. Фільтр по user_id гарантує, що людина
// змінює лише своїх дітей.
export async function updateChildProfile(
  supabase: SupabaseClient,
  userId: string,
  childId: string,
  data: ChildUpdateData,
) {
  const { data: rows, error } = await supabase
    .from("children_profiles")
    .update({
      child_name: data.childName,
      child_profile: data.childProfile,
      support_level: data.supportLevel,
      child_age: data.childAge,
      school_class: data.schoolClass,
      program_id: data.programId,
      is_own_child: data.isOwnChild,
    })
    .eq("id", childId)
    .eq("user_id", userId)
    .select("id");

  if (error) throw error;
  if (!rows || rows.length === 0) throw new Error(NOTHING_CHANGED);
}

// Видаляє профіль дитини (лише власної)
export async function deleteChildProfile(
  supabase: SupabaseClient,
  userId: string,
  childId: string,
) {
  const { data: rows, error } = await supabase
    .from("children_profiles")
    .delete()
    .eq("id", childId)
    .eq("user_id", userId)
    .select("id");

  if (error) throw error;
  if (!rows || rows.length === 0) throw new Error(NOTHING_CHANGED);
}
