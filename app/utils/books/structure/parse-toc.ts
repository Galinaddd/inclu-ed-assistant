// Пошук сторінок змісту і читання рядків «Назва ……… 45».
import type { PageLines, RawTocLine, TocLevel } from "./types";

// Рядок змісту: назва з літерами, далі крапки/пробіли і номер сторінки в кінці
const ENTRY = /^(.*\p{L}.*?)[\s.…·_-]+(\d{1,3})$/u;
// «Розділ 6» без номера сторінки — початок назви, що продовжується нижче
const HEADING_ONLY = /^(розділ|частина|модуль|тема)\s+\d+\.?$/iu;
// (?!\p{L}) замість \b: у JavaScript \b не розуміє кирилиці
const SECTION_WORD = /^(розділ|частина|модуль|тема)(?!\p{L})/iu;
const TOC_TITLE = /^(зміст|змiст)(?!\p{L})/iu;
// Слово з літерами на кшталт «ÇÌ²ÑÒ» — текст зі зламаним шрифтом, не назва
const BROKEN_WORD = /[À-ÿ]/u;
const CYRILLIC = /\p{Script=Cyrillic}/u;

function dropBrokenWords(text: string): string {
  return text
    .split(" ")
    .filter((word) => !BROKEN_WORD.test(word) || CYRILLIC.test(word))
    .join(" ")
    .trim();
}

// Сторінка змісту — та, де багато рядків закінчуються номером
const MIN_ENTRIES_FIRST_PAGE = 5;
const MIN_ENTRIES_NEXT_PAGE = 3;

function countEntries(page: PageLines): number {
  return page.lines.filter(
    (line) => ENTRY.test(line) && !HEADING_ONLY.test(line),
  ).length;
}

// Сторінки змісту йдуть підряд; pages — по порядку сторінок PDF
export function findTocPages(pages: PageLines[]): PageLines[] {
  const start = pages.findIndex(
    (p) => countEntries(p) >= MIN_ENTRIES_FIRST_PAGE,
  );
  if (start === -1) return [];

  const toc = [pages[start]];
  for (let i = start + 1; i < pages.length; i++) {
    const page = pages[i];
    const isNext = page.pdfPage === toc[toc.length - 1].pdfPage + 1;
    if (!isNext || countEntries(page) < MIN_ENTRIES_NEXT_PAGE) break;
    toc.push(page);
  }
  return toc;
}

function levelOf(title: string): TocLevel {
  return SECTION_WORD.test(title) ? 1 : 2;
}

export function parseTocLines(tocPages: PageLines[]): RawTocLine[] {
  const result: RawTocLine[] = [];
  // Рядки без номера — перенесена назва; додаємо їх до наступного рядка з номером
  let pending: string[] = [];

  for (const rawLine of tocPages.flatMap((p) => p.lines)) {
    // Заголовок «Зміст» буває на одному рядку з першим пунктом — прибираємо лише його
    const line = dropBrokenWords(rawLine)
      .replace(TOC_TITLE, "")
      // Знак наголосу розриває слово: «на́ зви» → «на́зви»
      .replace(/́\s+(?=\p{Ll})/gu, "́")
      .trim();
    if (!line) continue;

    const match = HEADING_ONLY.test(line) ? null : line.match(ENTRY);
    if (!match) {
      if (/\p{L}/u.test(line)) pending.push(line);
      // Більше двох рядків без номера — це не перенос, а сторонній текст
      if (pending.length > 2) pending = pending.slice(-1);
      continue;
    }

    const title = [...pending, match[1]]
      .join(" ")
      .replace(/[\s.…·_-]+$/u, "")
      .trim();
    pending = [];
    const bookPage = Number(match[2]);
    // Зміст іде за зростанням. Номер пішов назад — зміст скінчився, далі
    // сторонній текст (вихідні дані «…2025. — 112 с.», «Тираж 2500» тощо)
    const last = result[result.length - 1];
    if (last && bookPage < last.bookPage) break;
    result.push({ level: levelOf(title), title, bookPage });
  }
  return result;
}
