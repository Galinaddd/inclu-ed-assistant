"use server";

import { createServerConnection } from "@/app/utils/supabase/server";
import {
  FEEDBACK_MAX_LENGTH,
  FEEDBACK_MIN_LENGTH,
  insertFeedback,
} from "@/app/utils/supabase/feedback";

// Відгук «Якої функції вам не вистачає?». Автор береться із серверної сесії.
export async function sendFeedbackAction(rawMessage: string) {
  try {
    const message = (rawMessage ?? "").trim();
    if (message.length < FEEDBACK_MIN_LENGTH) {
      throw new Error("Напишіть, будь ласка, трохи докладніше.");
    }
    if (message.length > FEEDBACK_MAX_LENGTH) {
      throw new Error(`Не більше ${FEEDBACK_MAX_LENGTH} символів.`);
    }

    const supabase = await createServerConnection();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error("Сесія завершилась. Увійдіть знову.");

    await insertFeedback(supabase, {
      userId: user.id,
      userEmail: user.email ?? null,
      message,
    });

    return { success: true as const };
  } catch (err) {
    console.error("❌ Помилка збереження відгуку:", err);
    return { success: false as const, error: (err as Error).message };
  }
}
