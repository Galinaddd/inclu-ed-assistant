// Зсув між номерами з книги і сторінками PDF: pdf = номер з книги + зсув.
// Буквар Вашуленка 2 ч. = +3, Інформатика 6 кл. Ривкінд = −1 (CLAUDE.md, Крок 3).
import type { PageLines } from "./types";

// Мінімум сторінок, які мають «проголосувати» за той самий зсув
const MIN_VOTES = 3;

export function findPageOffset(pages: PageLines[]): number | null {
  const votes = new Map<number, number>();
  let pagesWithNumbers = 0;

  for (const page of pages) {
    // Одна сторінка — один голос за кожен можливий зсув (без повторів)
    const offsets = new Set(page.edgeNumbers.map((n) => page.pdfPage - n));
    if (offsets.size > 0) pagesWithNumbers++;
    for (const offset of offsets) {
      votes.set(offset, (votes.get(offset) ?? 0) + 1);
    }
  }

  let best: number | null = null;
  let bestVotes = 0;
  for (const [offset, count] of votes) {
    if (count > bestVotes) {
      best = offset;
      bestVotes = count;
    }
  }

  // Номери мають збігтися на кількох сторінках і на більшості з тих, де вони є
  if (best === null || bestVotes < MIN_VOTES) return null;
  if (bestVotes * 2 < pagesWithNumbers) return null;
  return best;
}
