// Формат змісту книги (books.book_structure). Опис — CLAUDE.md, Крок 3.
// Номери pdf_from / pdf_to — сторінки PDF (рахуються з 1), не з книги.
// Номер з книги = сторінка PDF − page_offset.

export type TocLevel = 1 | 2 | 3; // 1 — розділ, 2 — тема, 3 — параграф

export interface TocItem {
  level: TocLevel;
  title: string;
  pdf_from: number;
  pdf_to: number;
}

export interface BookStructure {
  page_offset: number;
  source: "text" | "vision";
  items: TocItem[];
}

// Рядок змісту, як він надрукований: назва і номер сторінки з книги
export interface RawTocLine {
  level: TocLevel;
  title: string;
  bookPage: number;
}

// Текст однієї сторінки PDF, розкладений на рядки
export interface PageLines {
  pdfPage: number;
  lines: string[];
  // Окремі числа біля верхнього чи нижнього краю (кандидати в номер сторінки)
  edgeNumbers: number[];
}

// Перевірка, що в базі лежить саме новий формат (старі записи часів Llama — ні)
export function isBookStructure(value: unknown): value is BookStructure {
  if (!value || typeof value !== "object") return false;
  const v = value as Partial<BookStructure>;
  return (
    typeof v.page_offset === "number" &&
    (v.source === "text" || v.source === "vision") &&
    Array.isArray(v.items) &&
    v.items.length > 0 &&
    v.items.every(
      (item) =>
        typeof item?.title === "string" &&
        [1, 2, 3].includes(item.level) &&
        Number.isInteger(item.pdf_from) &&
        Number.isInteger(item.pdf_to) &&
        item.pdf_from >= 1 &&
        item.pdf_to >= item.pdf_from,
    )
  );
}

// Номери сторінок з книги для показу людині: «с. 6–9» або «с. 6»
export function formatBookPages(
  item: Pick<TocItem, "pdf_from" | "pdf_to">,
  pageOffset: number,
): string {
  const from = item.pdf_from - pageOffset;
  const to = item.pdf_to - pageOffset;
  return from === to ? `с. ${from}` : `с. ${from}–${to}`;
}
