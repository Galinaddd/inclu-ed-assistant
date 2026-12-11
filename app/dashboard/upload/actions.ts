"use server";
// Завантаження підручника: тимчасові посилання для прямого запису PDF і обкладинки в R2.
// Перевірки книги — у маршруті upload/route.ts.

import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { r2Client, R2_BUCKET_NAME } from "@/app/utils/r2/r2";
import { getBookCoverKey, getBookSourcePdfKey } from "@/app/utils/r2/naming";
import { createServerConnection } from "@/app/utils/supabase/server";

export async function generatePresignedR2UrlAction(
  originalName: string,
  fileHash: string, // 🔥 Використовуємо готовий хеш книги
): Promise<{
  success: boolean;
  uploadUrl?: string;
  fileKey?: string;
  error?: string;
}> {
  try {
    console.log(
      `[ФЛОУ R2 🔗] Створення фіксованого лінку для хешу: ${fileHash}`,
    );

    // 🔥 ЗАМІСТЬ DATE.NOW ТА RANDOM: називаємо файл його унікальним SHA-256 відбитком
    // Завдяки цьому посилання на той самий підручник ЗАВЖДИ буде ідентичним!
    const fileKey = getBookSourcePdfKey(fileHash);

    const command = new PutObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: fileKey,
      ContentType: "application/pdf",
    });

    const uploadUrl = await getSignedUrl(r2Client, command, { expiresIn: 900 });

    return { success: true, uploadUrl, fileKey };
  } catch (error) {
    console.error("❌ [R2 PRESIGNED GENERATION ERROR]:", (error as Error).message);
    return { success: false, error: "Не вдалося згенерувати токен доступу." };
  }
}

// Посилання для запису обкладинки (books/covers/{hash}.jpg) — лише для тих, хто увійшов
export async function generateCoverUploadUrlAction(
  fileHash: string,
): Promise<{ success: boolean; uploadUrl?: string }> {
  const supabase = await createServerConnection();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || !/^[a-f0-9]{64}$/.test(fileHash)) return { success: false };

  try {
    const command = new PutObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: getBookCoverKey(fileHash),
      ContentType: "image/jpeg",
    });
    const uploadUrl = await getSignedUrl(r2Client, command, { expiresIn: 900 });
    return { success: true, uploadUrl };
  } catch (error) {
    console.error("Не вдалося підготувати запис обкладинки:", (error as Error).message);
    return { success: false };
  }
}
