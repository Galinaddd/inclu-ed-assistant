import type { TocItem } from "@/app/utils/books/structure/types";

// Розділ змісту (рівень 1) з усім, що в ньому, або пункти без розділу (section = null)
export interface TocGroup {
  section: TocItem | null;
  entries: TocEntry[];
}

// Пункт усередині розділу: натискаються лише найдрібніші (без вкладених)
export interface TocEntry {
  item: TocItem;
  isLeaf: boolean;
}

export function groupToc(items: TocItem[]): TocGroup[] {
  const groups: TocGroup[] = [];
  items.forEach((item, i) => {
    const next = items[i + 1];
    const isLeaf = !next || next.level <= item.level;

    if (item.level === 1) {
      groups.push({ section: item, entries: [] });
      return;
    }
    let current = groups[groups.length - 1];
    if (!current) {
      current = { section: null, entries: [] };
      groups.push(current);
    }
    current.entries.push({ item, isLeaf });
  });
  return groups;
}

// «9-12» — сторінки PDF пункту; так вони стоять в адресі читалки
export function pagesParam(item: Pick<TocItem, "pdf_from" | "pdf_to">) {
  return `${item.pdf_from}-${item.pdf_to}`;
}
