// Параметри адреси читалки: /dashboard/reader?child=…&book=…&pages=9-12
// (pages — сторінки PDF, не з книги).

export function readParam(value: string | string[] | undefined) {
  return typeof value === "string" && value.length > 0 ? value : null;
}

// «9-12» → { from: 9, to: 12 }; усе інше — null
export function parsePages(value: string | null) {
  const match = value?.match(/^(\d+)-(\d+)$/);
  if (!match) return null;
  const from = Number(match[1]);
  const to = Number(match[2]);
  return from >= 1 && to >= from ? { from, to } : null;
}

// Адреса читалки; без pages — основа для гортання книги без змісту
export function readerHref(childId: string | null, bookId: string, pages?: string) {
  return `/dashboard/reader?${new URLSearchParams({
    ...(childId ? { child: childId } : {}),
    book: bookId,
    ...(pages ? { pages } : {}),
  })}`;
}
