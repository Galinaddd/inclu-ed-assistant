// Тимчасові посилання на обкладинки книг (бакет R2 закритий). Лише на сервері.
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { r2Client, R2_BUCKET_NAME } from "./r2";

const HOUR_MS = 60 * 60 * 1000;

// Підпис рахуємо від початку години: протягом години посилання однакове,
// тож браузер бере обкладинку з кешу, а не завантажує щоразу.
export async function signCoverUrl(
  key: string | null | undefined,
): Promise<string | null> {
  if (!key || !key.startsWith("books/covers/")) return null;
  try {
    const signingDate = new Date(Math.floor(Date.now() / HOUR_MS) * HOUR_MS);
    const command = new GetObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: key,
      ResponseCacheControl: "private, max-age=3600",
    });
    return await getSignedUrl(r2Client, command, {
      expiresIn: 2 * 60 * 60, // з запасом: година «від початку години» + година
      signingDate,
    });
  } catch (error) {
    console.error("Не вдалося підписати обкладинку:", (error as Error).message);
    return null;
  }
}
