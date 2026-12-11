// Кредити користувача (profiles.ai_credits_left). Лише на сервері, адмінським клієнтом.
// Код застосунку кредитів НЕ нараховує — тільки перевіряє й знімає.

import { createAdminServerConnection } from "./server";

async function readCredits(userId: string): Promise<number> {
  const admin = await createAdminServerConnection();
  const { data, error } = await admin
    .from("profiles")
    .select("ai_credits_left")
    .eq("id", userId)
    .single();
  if (error) throw new Error(`Не вдалося прочитати баланс: ${error.message}`);
  return data?.ai_credits_left ?? 0;
}

export async function hasCredits(userId: string): Promise<boolean> {
  return (await readCredits(userId)) > 0;
}

// Знімає 1 кредит. Оновлюємо лише якщо баланс досі той, що ми прочитали:
// так два одночасні запити не знімуть зайвого. Якщо баланс щойно змінився — ще спроба.
export async function spendOneCredit(userId: string): Promise<boolean> {
  const admin = await createAdminServerConnection();
  for (let attempt = 0; attempt < 3; attempt++) {
    const current = await readCredits(userId);
    if (current <= 0) return false;

    const { data, error } = await admin
      .from("profiles")
      .update({ ai_credits_left: current - 1 })
      .eq("id", userId)
      .eq("ai_credits_left", current)
      .select("id");
    if (error) throw new Error(`Не вдалося списати кредит: ${error.message}`);
    if (data?.length) return true;
  }
  return false;
}
