// Завантаження підручника з браузера, по кроках (викликає useBookUpload):
// 1) хеш → 2) перевірки першими сторінками (upload/route.ts) → дублікат — стоп;
// 3) PDF і обкладинка в R2 → 4) картка в books → 5) Структуризатор → зміст у books.
// Порядок — CLAUDE.md, Крок 3: зміст будуємо лише для нової книги.
import { calculateFileSHA256 } from "@/app/utils/crypto";
import { generatePresignedR2UrlAction } from "@/app/dashboard/upload/actions";
import { saveBookStructureAction } from "@/app/dashboard/upload/structure-actions";
import { uploadCover } from "./make-cover";

export interface UploadBookParams {
  file: File;
  subjectId: string;
  subjectName: string;
  schoolClass: number;
  programId: string | null;
  onStage: (text: string) => void;
  onHash: (hash: string) => void;
}

export type UploadBookResult =
  | { status: "DUPLICATE" }
  | { status: "REGISTERED"; hasToc: boolean };

// Перші 5 сторінок — маленький PDF для перевірки на сервері
async function makePreview(file: File): Promise<File> {
  const { PDFDocument } = await import("pdf-lib");
  const doc = await PDFDocument.load((await file.arrayBuffer()).slice(0));
  for (let i = doc.getPageCount() - 1; i >= 5; i--) doc.removePage(i);
  const bytes = await doc.save();
  return new File([new Uint8Array(bytes)], file.name, {
    type: "application/pdf",
  });
}

async function postUpload(payload: Record<string, string | File | null>) {
  const body = new FormData();
  for (const [key, value] of Object.entries(payload)) {
    if (value !== null) body.append(key, value);
  }
  const response = await fetch("/dashboard/upload", { method: "POST", body });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(
      result.error ||
        "Файл не пройшов перевірку. Переконайтеся, що це підручник для цього класу й предмета.",
    );
  }
  return result;
}

// Зміст — не обов'язковий: якщо не вийшло, книга однаково додана
async function buildToc(file: File, bookId: string): Promise<boolean> {
  try {
    const { structureBook } = await import("./structure");
    const structure = await structureBook(await file.arrayBuffer());
    if (!structure) {
      console.warn("Зміст книги не знайдено (скан або змісту немає в тексті).");
      return false;
    }
    const saved = await saveBookStructureAction(bookId, structure);
    if (!saved.success) console.warn("Сервер не записав зміст книги.");
    return saved.success;
  } catch (error) {
    console.error("Не вдалося скласти зміст книги:", error);
    return false;
  }
}

export async function uploadBook(
  params: UploadBookParams,
): Promise<UploadBookResult> {
  const { file, subjectId, subjectName, schoolClass, programId, onStage } =
    params;
  const common = {
    originalName: file.name,
    subjectId,
    schoolClass: String(schoolClass),
    programId,
  };

  onStage("Читаємо файл...");
  const fileHash = await calculateFileSHA256(file);
  params.onHash(fileHash);

  onStage("Готуємо перші сторінки для перевірки...");
  const preview = await makePreview(file);

  onStage("Перевіряємо клас і предмет та чи немає вже такої книги...");
  const checked = await postUpload({
    ...common,
    file: preview,
    fileHash,
    subjectName,
  });
  if (checked.status === "DUPLICATE") return { status: "DUPLICATE" };

  onStage("Книгу перевірено. Готуємо завантаження...");
  const token = await generatePresignedR2UrlAction(file.name, fileHash);
  if (!token?.success || !token.uploadUrl || !token.fileKey) {
    throw new Error(
      token?.error || "Не вдалося підготувати завантаження. Спробуйте ще раз.",
    );
  }

  onStage("Завантажуємо книгу...");
  const put = await fetch(token.uploadUrl, {
    method: "PUT",
    headers: { "Content-Type": "application/pdf" },
    body: file,
  });
  if (!put.ok) {
    throw new Error(
      "Не вдалося завантажити файл. Перевірте інтернет і спробуйте ще раз.",
    );
  }

  onStage("Готуємо обкладинку...");
  const hasCover = await uploadCover(file, fileHash);

  onStage("Реєструємо підручник у бібліотеці...");
  const registered = await postUpload({
    ...common,
    fileKey: token.fileKey,
    fileHash,
    hasCover: hasCover ? "1" : null,
  });
  if (registered.status !== "REGISTERED" || !registered.bookId) {
    throw new Error("Не вдалося зареєструвати підручник у бібліотеці.");
  }

  onStage("Складаємо зміст книги...");
  const hasToc = await buildToc(file, registered.bookId);
  return { status: "REGISTERED", hasToc };
}
