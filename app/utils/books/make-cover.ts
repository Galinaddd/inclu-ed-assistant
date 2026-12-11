// Обкладинка для полиці: перша сторінка PDF → маленька JPEG-картинка.
// Працює в браузері під час завантаження книги (файл уже в пам'яті).
// JPEG, а не WebP: Safari не вміє зберігати canvas у WebP.
import { generateCoverUploadUrlAction } from "@/app/dashboard/upload/actions";
import { openPdf } from "./structure/read-pdf-text";

const COVER_WIDTH = 360; // px; на полиці картка до ~180 px — з запасом для чітких екранів
const JPEG_QUALITY = 0.8;

export async function makeCover(data: ArrayBuffer): Promise<Blob | null> {
  const pdf = await openPdf(data);
  try {
    const page = await pdf.getPage(1);
    const scale = COVER_WIDTH / page.getViewport({ scale: 1 }).width;
    const viewport = page.getViewport({ scale });

    const canvas = document.createElement("canvas");
    canvas.width = Math.round(viewport.width);
    canvas.height = Math.round(viewport.height);
    await page.render({ canvas, viewport }).promise;

    return await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", JPEG_QUALITY),
    );
  } finally {
    await pdf.destroy();
  }
}

// Обкладинка не обов'язкова: якщо не вийшло — на полиці буде кольоровий прямокутник
export async function uploadCover(file: File, fileHash: string): Promise<boolean> {
  try {
    const cover = await makeCover(await file.arrayBuffer());
    if (!cover) return false;
    const token = await generateCoverUploadUrlAction(fileHash);
    if (!token.success || !token.uploadUrl) return false;
    const put = await fetch(token.uploadUrl, {
      method: "PUT",
      headers: { "Content-Type": "image/jpeg" },
      body: cover,
    });
    return put.ok;
  } catch (error) {
    console.error("Не вдалося зробити обкладинку:", error);
    return false;
  }
}
