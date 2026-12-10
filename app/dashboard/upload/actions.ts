"use server";
// Завантаження підручника: видача тимчасового посилання для прямого запису PDF у R2.
// Перевірки книги — у маршруті upload/route.ts.
// Старі екшени (verifyBookMetadataAction, Llama) — у _unused/llama/upload-actions-with-llama.ts.

import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { r2Client, R2_BUCKET_NAME } from "@/app/utils/r2/r2";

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
    const fileKey = `books/source-pdf/${fileHash}.pdf`;

    const command = new PutObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: fileKey,
      ContentType: "application/pdf",
    });

    const uploadUrl = await getSignedUrl(r2Client, command, { expiresIn: 900 });

    return { success: true, uploadUrl, fileKey };
  } catch (error: any) {
    console.error("❌ [R2 PRESIGNED GENERATION ERROR]:", error.message);
    return { success: false, error: "Не вдалося згенерувати токен доступу." };
  }
}
