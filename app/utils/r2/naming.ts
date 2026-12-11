// 📂 Шлях до файлу: app/utils/r2/naming.ts
// Єдине місце, де складаються імена файлів у Cloudflare R2.
// Схема й строки зберігання — CLAUDE.md, розділ 5 (і документ «Р2 та таймінг»).
//
// books/    — спільна бібліотека, зберігається ЗАВЖДИ:
//   books/source-pdf/{hash}.pdf                                   — ціла книга
//   books/covers/{hash}.jpg                                       — обкладинка для полиці
//   books/content/{hash}/pages/p047-050.pdf                       — шматок (пункт змісту)
//   books/content/{hash}/adapted/p047-050_level_3_{діагноз}_teacher.txt — кеш адаптації
// personal/ — приватне:
//   personal/images/{userId}/{childId}/{uuid}.png   — фото, видаляється одразу після ШІ
//   personal/adapted/{userId}/{childId}/{uuid}.txt  — до 1 липня поточного навчального року

// Формат результату: вчитель (конспект, вправи, ІПР) чи батьки (для дому)
export type AdaptationFormat = "teacher" | "parent";

// Діапазон сторінок PDF (не номери з книги!), напр. { from: 47, to: 50 }
export interface PdfPageRange {
  from: number;
  to: number;
}

// Безпечна частина імені файлу: латиниця/кирилиця, цифри, «_»
export function slugify(text: string): string {
  if (!text) return "unnamed";
  return text
    .toLowerCase()
    .trim()
    .replace(/[§.№]/g, "")
    .replace(/[^a-z0-9а-яєіїґ]/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, "");
}

// «p047-050»: номери з нулями, щоб файли в R2 стояли по порядку
function pageRangeLabel(range: PdfPageRange): string {
  const pad = (n: number) => String(n).padStart(3, "0");
  return `p${pad(range.from)}-${pad(range.to)}`;
}

// ── books/ ──────────────────────────────────────────────────────────────

export function getBookSourcePdfKey(fileHash: string): string {
  return `books/source-pdf/${fileHash}.pdf`;
}

// Обкладинка для полиці: перша сторінка PDF, маленька картинка
export function getBookCoverKey(fileHash: string): string {
  return `books/covers/${fileHash}.jpg`;
}

export function getPagesPdfKey(fileHash: string, range: PdfPageRange): string {
  return `books/content/${fileHash}/pages/${pageRangeLabel(range)}.pdf`;
}

// Ключ кешу: однакова книга + сторінки + діагноз + рівень + формат = та сама адаптація
export function getAdaptedPagesKey(params: {
  fileHash: string;
  range: PdfPageRange;
  supportLevel: number;
  diagnosisCode: string;
  format: AdaptationFormat;
}): string {
  const name = [
    pageRangeLabel(params.range),
    `level_${params.supportLevel}`,
    slugify(params.diagnosisCode),
    params.format,
  ].join("_");
  return `books/content/${params.fileHash}/adapted/${name}.txt`;
}

// ── personal/ ───────────────────────────────────────────────────────────

interface PersonalKeyParams {
  userId: string;
  childId: string;
  adaptationUuid: string;
}

export function getPersonalImageKey(p: PersonalKeyParams): string {
  return `personal/images/${p.userId}/${p.childId}/${p.adaptationUuid}.png`;
}

export function getPersonalAdaptedKey(p: PersonalKeyParams): string {
  return `personal/adapted/${p.userId}/${p.childId}/${p.adaptationUuid}.txt`;
}
