"use server";

import { revalidatePath } from "next/cache";
import { createServerConnection } from "@/app/utils/supabase/server";

export type AccountRole = "teacher" | "parent";

// Зміна ролі акаунта. Користувач береться із серверної сесії, а не з браузера.
// Діти, кредити й історія не змінюються.
export async function changeRoleAction(newRole: AccountRole) {
  try {
    if (newRole !== "teacher" && newRole !== "parent") {
      throw new Error("Невідома роль.");
    }

    const supabase = await createServerConnection();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error("Сесія завершилась. Увійдіть знову.");

    const { data: rows, error } = await supabase
      .from("profiles")
      .update({ role: newRole })
      .eq("id", user.id)
      .select("id");

    if (error) throw error;
    if (!rows || rows.length === 0) {
      throw new Error("Роль не збережено: немає прав на зміну профілю.");
    }

    // Роль впливає на дашборд (формат результату, ліміт дітей) і на профіль
    revalidatePath("/profile");
    revalidatePath("/dashboard");
    return { success: true as const };
  } catch (err) {
    console.error("❌ Помилка зміни ролі:", err);
    return { success: false as const, error: (err as Error).message };
  }
}
