import type { SupabaseClient } from "@supabase/supabase-js";
import type { BookData } from "@/app/dashboard/types";
import {
  isBookStructure,
  type BookStructure,
} from "@/app/utils/books/structure/types";

// Запити про книги та їхній зміст. Викликаються лише з серверних компонентів.

export const BOOK_COLUMNS =
  "id, title, publisher, publishing_year, book_structure, cover_url, subject_id, parent_book_id, file_hash";

// Книга-посилання (parent_book_id) бере зміст батьківської книги.
// Старі записи не того формату вважаємо «змісту ще немає».
export async function resolveBookStructures(
  supabase: SupabaseClient,
  books: BookData[],
): Promise<BookData[]> {
  const parentIds = [
    ...new Set(
      books
        .filter((b) => b.parent_book_id && !isBookStructure(b.book_structure))
        .map((b) => b.parent_book_id as string),
    ),
  ];

  const parentStructures = new Map<string, unknown>();
  if (parentIds.length > 0) {
    const { data, error } = await supabase
      .from("books")
      .select("id, book_structure")
      .in("id", parentIds);
    if (error) console.error("Помилка завантаження змісту:", error.message);
    for (const row of data ?? []) {
      parentStructures.set(row.id, row.book_structure);
    }
  }

  return books.map((book) => {
    const own: unknown = book.book_structure;
    const fromParent = book.parent_book_id
      ? parentStructures.get(book.parent_book_id)
      : null;
    const structure: BookStructure | null = isBookStructure(own)
      ? own
      : isBookStructure(fromParent)
        ? fromParent
        : null;
    return { ...book, book_structure: structure };
  });
}

// Одна книга для читалки (зі змістом)
export async function getBookWithStructure(
  supabase: SupabaseClient,
  bookId: string,
): Promise<BookData | null> {
  const { data, error } = await supabase
    .from("books")
    .select(BOOK_COLUMNS)
    .eq("id", bookId)
    .maybeSingle();

  if (error) {
    console.error("Помилка завантаження книги:", error.message);
    return null;
  }
  if (!data) return null;
  const [book] = await resolveBookStructures(supabase, [data as BookData]);
  return book;
}
