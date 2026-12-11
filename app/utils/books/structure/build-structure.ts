// Із надрукованих рядків змісту і зсуву складаємо book_structure.
// ШІ й код нічого не вгадують: якщо щось не сходиться — повертаємо null,
// і книга показує «Зміст цієї книги ще готується».
import type { BookStructure, RawTocLine, TocItem } from "./types";

const MIN_ITEMS = 3;

export function buildBookStructure(params: {
  lines: RawTocLine[];
  pageOffset: number;
  numPages: number;
  // Перша сторінка змісту (PDF): якщо зміст у кінці, книга закінчується перед ним
  tocFirstPdfPage: number;
  source: BookStructure["source"];
}): BookStructure | null {
  const { lines, pageOffset, numPages, tocFirstPdfPage, source } = params;
  if (lines.length < MIN_ITEMS) return null;

  const starts = lines.map((line) => line.bookPage + pageOffset);

  // Перевірки: номери не спадають і не виходять за межі книги
  for (let i = 0; i < starts.length; i++) {
    if (starts[i] < 1 || starts[i] > numPages) return null;
    if (i > 0 && starts[i] < starts[i - 1]) return null;
  }

  const lastFrom = starts[starts.length - 1];
  const lastContentPage =
    tocFirstPdfPage > lastFrom ? tocFirstPdfPage - 1 : numPages;

  const items: TocItem[] = lines.map((line, i) => {
    // Пункт триває до початку наступного пункту того самого або вищого рівня
    let pdfTo = lastContentPage;
    for (let j = i + 1; j < lines.length; j++) {
      if (lines[j].level <= line.level) {
        pdfTo = starts[j] - 1;
        break;
      }
    }
    return {
      level: line.level,
      title: line.title,
      pdf_from: starts[i],
      // Кілька пунктів на одній сторінці — кожен займає щонайменше її
      pdf_to: Math.max(pdfTo, starts[i]),
    };
  });

  return { page_offset: pageOffset, source, items };
}
