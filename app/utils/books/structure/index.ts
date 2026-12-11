// Структуризатор: будує зміст книги з текстовим шаром (Крок 3, етап 1).
// Працює в браузері того, хто завантажує книгу, — файл уже в пам'яті.
// Скан без тексту → null (зміст для сканів через Vision — етап 3).
import { openPdf, readPageLines } from "./read-pdf-text";
import { findPageOffset } from "./find-page-offset";
import { findTocPages, parseTocLines } from "./parse-toc";
import { buildBookStructure } from "./build-structure";
import type { BookStructure, PageLines } from "./types";

export * from "./types";

// Зміст зазвичай у кінці книги, інакше на початку
const TOC_SEARCH_PAGES = 15;
// Скільки сторінок з усієї книги перевіряємо для зсуву
const OFFSET_SAMPLE_PAGES = 20;

export async function structureBook(
  data: ArrayBuffer,
): Promise<BookStructure | null> {
  const pdf = await openPdf(data);
  try {
    const numPages = pdf.numPages;
    const cache = new Map<number, PageLines>();
    const read = async (n: number) => {
      if (!cache.has(n)) cache.set(n, await readPageLines(pdf, n));
      return cache.get(n)!;
    };
    const readAll = async (numbers: number[]) => {
      const pages: PageLines[] = [];
      for (const n of numbers) pages.push(await read(n));
      return pages;
    };

    const range = (from: number, to: number) =>
      Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);

    // 1. Зміст: спершу кінець книги, потім початок
    const tail = range(Math.max(1, numPages - TOC_SEARCH_PAGES + 1), numPages);
    const head = range(1, Math.min(TOC_SEARCH_PAGES, numPages));
    let tocPages = findTocPages(await readAll(tail));
    if (tocPages.length === 0) tocPages = findTocPages(await readAll(head));
    if (tocPages.length === 0) return null;

    // 2. Зсув: сторінки рівномірно по всій книзі
    const step = Math.max(1, Math.floor(numPages / OFFSET_SAMPLE_PAGES));
    const sample = range(1, numPages).filter((n) => n % step === 0);
    const pageOffset = findPageOffset(await readAll(sample));
    if (pageOffset === null) return null;

    // 3. Зміст + зсув → book_structure (з перевірками)
    return buildBookStructure({
      lines: parseTocLines(tocPages),
      pageOffset,
      numPages,
      tocFirstPdfPage: tocPages[0].pdfPage,
      source: "text",
    });
  } finally {
    await pdf.destroy();
  }
}
