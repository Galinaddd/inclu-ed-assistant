"use server";
// Запис змісту книги (books.book_structure), який збудував браузер.
// Записуємо лише якщо змісту ще немає — чужий браузер не перезапише готовий.
// Книга-посилання (parent_book_id) власного змісту не має: бере батьківський.

import { createClient } from "@supabase/supabase-js";
import { createServerConnection } from "@/app/utils/supabase/server";
import { isBookStructure } from "@/app/utils/books/structure/types";

const MAX_ITEMS = 500;
const MAX_TITLE_LENGTH = 300;

export async function saveBookStructureAction(
  bookId: string,
  structure: unknown,
): Promise<{ success: boolean }> {
  const supabase = await createServerConnection();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false };

  if (
    !isBookStructure(structure) ||
    structure.items.length > MAX_ITEMS ||
    structure.items.some((item) => item.title.length > MAX_TITLE_LENGTH)
  ) {
    return { success: false };
  }

  // Лише потрібні поля — нічого зайвого від браузера в базу не потрапить
  const clean = {
    page_offset: structure.page_offset,
    source: structure.source,
    items: structure.items.map(({ level, title, pdf_from, pdf_to }) => ({
      level,
      title: title.trim(),
      pdf_from,
      pdf_to,
    })),
  };

  // Таблиця books змінюється лише з сервера. Саме чистий адмінський клієнт, як в
  // upload/route.ts: createAdminServerConnection бере cookie людини й ходить
  // у базу від її імені — тоді RLS тихо не дає змінити жодного рядка.
  const admin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } },
  );
  const { data, error } = await admin
    .from("books")
    .update({ book_structure: clean })
    .eq("id", bookId)
    .is("book_structure", null)
    .is("parent_book_id", null)
    .select("id");

  if (error) {
    console.error("Не вдалося записати зміст книги:", error.message);
    return { success: false };
  }
  if (!data?.length) {
    console.error(
      `Зміст книги ${bookId} не записано: книги немає, зміст уже є або це книга-посилання.`,
    );
    return { success: false };
  }
  return { success: true };
}
