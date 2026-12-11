// Тимчасове посилання на PDF книги для читалки (бакет R2 закритий). Лише на сервері.
// Браузер (pdf.js) бере з файлу лише потрібні шматки (Range), а не всю книгу —
// для цього в R2 потрібне правило CORS (GET, HEAD, заголовок Range).
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { r2Client, R2_BUCKET_NAME } from "./r2";
import { getBookSourcePdfKey } from "./naming";

const HOUR_MS = 60 * 60 * 1000;

export async function signBookPdfUrl(
  fileHash: string | null | undefined,
): Promise<string | null> {
  if (!fileHash || !/^[a-f0-9]{64}$/i.test(fileHash)) return null;
  try {
    // Підпис від початку години: посилання однакове годину — браузер кешує шматки
    const signingDate = new Date(Math.floor(Date.now() / HOUR_MS) * HOUR_MS);
    const command = new GetObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: getBookSourcePdfKey(fileHash),
      ResponseCacheControl: "private, max-age=3600",
    });
    return await getSignedUrl(r2Client, command, {
      expiresIn: 3 * 60 * 60, // година «від початку години» + запас на довге читання
      signingDate,
    });
  } catch (error) {
    console.error("Не вдалося підписати PDF книги:", (error as Error).message);
    return null;
  }
}
