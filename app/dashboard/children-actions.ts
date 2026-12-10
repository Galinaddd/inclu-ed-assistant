"use server";

import { revalidatePath } from "next/cache";
import { createServerConnection } from "@/app/utils/supabase/server";
import {
  countChildren,
  createChildProfile,
  deleteChildProfile,
  updateChildProfile,
  type ChildUpdateData,
} from "@/app/utils/supabase/children-mutations";
import { PARENT_CHILDREN_LIMIT } from "./types";

// Тонкі контролери: перевірка сесії ➔ виклик утиліти ➔ оновлення дашборду

async function getSessionContext() {
  const supabase = await createServerConnection();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Сесія завершилась. Увійдіть знову.");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  return { supabase, userId: user.id, role: profile?.role as string | null };
}

export async function createChildAction(data: ChildUpdateData) {
  try {
    const { supabase, userId, role } = await getSessionContext();

    // Ліміт лише для батьків; перевіряє сервер, тож з браузера не обійти
    if (role !== "teacher") {
      const existing = await countChildren(supabase, userId);
      if (existing >= PARENT_CHILDREN_LIMIT) {
        throw new Error(
          `Можна додати до ${PARENT_CHILDREN_LIMIT} дітей. Видаліть одну з карток, щоб додати нову.`,
        );
      }
    }

    const childId = await createChildProfile(supabase, userId, {
      ...data,
      isOwnChild: role === "teacher" ? data.isOwnChild : false,
    });
    revalidatePath("/dashboard");
    return { success: true as const, childId };
  } catch (err) {
    console.error("❌ Помилка додавання дитини:", err);
    return { success: false as const, error: (err as Error).message };
  }
}

export async function updateChildAction(
  childId: string,
  data: ChildUpdateData,
) {
  try {
    const { supabase, userId, role } = await getSessionContext();
    await updateChildProfile(supabase, userId, childId, {
      ...data,
      // «Рідна дитина» має сенс лише для вчителя
      isOwnChild: role === "teacher" ? data.isOwnChild : false,
    });
    revalidatePath("/dashboard");
    return { success: true as const };
  } catch (err) {
    console.error("❌ Помилка редагування дитини:", err);
    return { success: false as const, error: (err as Error).message };
  }
}

export async function deleteChildAction(childId: string) {
  try {
    const { supabase, userId } = await getSessionContext();
    await deleteChildProfile(supabase, userId, childId);
    revalidatePath("/dashboard");
    return { success: true as const };
  } catch (err) {
    console.error("❌ Помилка видалення дитини:", err);
    return { success: false as const, error: (err as Error).message };
  }
}
