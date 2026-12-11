import type { TocItem } from "./types";

// Пункти змісту, які можна відкрити в читалці: найдрібніші (без вкладених).
// Те саме правило, що й у змісті на дашборді (book-toc/group-toc.ts).
export function getOpenableItems(items: TocItem[]): TocItem[] {
  return items.filter((item, i) => {
    const next = items[i + 1];
    return !next || next.level <= item.level;
  });
}

// Пункт за сторінками PDF і його сусіди — для «← Попередній / Наступний →»
export function findItemWithNeighbours(
  items: TocItem[],
  pages: { from: number; to: number },
) {
  const openable = getOpenableItems(items);
  const index = openable.findIndex(
    (i) => i.pdf_from === pages.from && i.pdf_to === pages.to,
  );
  return {
    item: index === -1 ? null : openable[index],
    prev: index > 0 ? openable[index - 1] : null,
    next: index !== -1 && index < openable.length - 1 ? openable[index + 1] : null,
  };
}
