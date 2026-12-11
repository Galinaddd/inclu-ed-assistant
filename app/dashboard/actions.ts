"use server";
// Генерація ШІ-адаптації. Ім'я дитини сюди не передається (не потрібне ШІ).

import {
  createAdminServerConnection,
  createServerConnection,
} from "@/app/utils/supabase/server";
import { hasCredits, spendOneCredit } from "@/app/utils/supabase/credits";
import { uploadTextToR2, downloadTextFromR2 } from "@/app/utils/r2/r2-helpers";
import { runTextAdaptationPipeline } from "@/app/utils/ai/adaptation-service";

const NO_CREDITS_MESSAGE =
  "Кредити закінчилися. Поповнити їх можна в розділі «Тарифи та кредити».";

interface AdaptTextParams {
  text: string;
  userRole: "teacher" | "family";
  subjectName: string;
  contentType: "text" | "attachment" | "test";
  clientChildData: {
    // ✨ Додаємо жорстку типізацію під наш швидкий флоу
    id: string;
    school_class: number;
    support_level: number;
    child_age: number;
    diagnosis_code: string;
    diagnosis_title: string;
  };
}

export async function adaptMaterialAction(params: AdaptTextParams) {
  try {
    // Хто генерує — лише із серверної сесії, не з браузера
    const userClient = await createServerConnection();
    const { data: claimsData } = await userClient.auth.getClaims();
    const userId = claimsData?.claims?.sub;
    if (!userId) throw new Error("Сесія завершилася. Увійдіть ще раз.");

    if (!(await hasCredits(userId))) throw new Error(NO_CREDITS_MESSAGE);

    const supabase = await createAdminServerConnection();

    const realOriginalText = params.text.startsWith("sources/")
      ? await downloadTextFromR2(params.text)
      : params.text;

    if (!realOriginalText || realOriginalText.trim().length < 5) {
      throw new Error("Вхідний текст параграфа порожній.");
    }

    const aiResult = await runTextAdaptationPipeline({
      text: realOriginalText,
      userId,
      userRole: params.userRole,
      subjectName: params.subjectName,
      contentType: params.contentType,
      clientChildData: params.clientChildData,
    });
    const aiText = aiResult.aiText;

    // Кредит знімаємо лише після успішної відповіді ШІ (збій ШІ — без списання).
    // Відповідь показуємо навіть якщо списання не вдалося — вона вже готова.
    try {
      if (!(await spendOneCredit(userId))) {
        console.error(`Кредит не списано: баланс уже 0 (користувач ${userId}).`);
      }
    } catch (creditError: any) {
      console.error("⚠️ Кредит не списано:", creditError.message);
    }

    // Збереження в R2 та журнал — не критичні: якщо вони впадуть,
    // користувач однаково має побачити вже згенеровану (і оплачену) відповідь
    let logRecord = null;
    try {
      const adaptedR2Key = `adapted-materials/${params.clientChildData.id}/${Date.now()}-${params.contentType}.md`;
      await uploadTextToR2(adaptedR2Key, aiText);

      const { data, error: dbErr } = await supabase
        .from("adaptation_logs")
        .insert({
          child_id: params.clientChildData.id,
          user_id: userId,
          subject_name: params.subjectName,
          content_type: params.contentType,
          original_text_pointer: params.text.startsWith("sources/")
            ? params.text
            : null,
          adapted_text_pointer: adaptedR2Key,
          tokens_used: 0,
          adaptation_strategy_applied: "default",
        })
        .select()
        .single();

      if (dbErr) throw dbErr;
      logRecord = data;
    } catch (saveError: any) {
      console.error(
        "⚠️ Відповідь ШІ отримано, але не збережено в історію:",
        saveError.message,
      );
    }

    return { success: true, aiText, data: logRecord };
  } catch (error: any) {
    console.error("❌ КРИТИЧНИЙ ЗБІЙ ШІ-АДАПТАЦІЇ В ЕКШЕНІ:", error.message);
    return {
      success: false,
      error: error.message,
      aiText: "",
      data: null,
    };
  }
}
