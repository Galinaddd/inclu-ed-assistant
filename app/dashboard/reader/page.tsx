import React from "react";
import { redirect } from "next/navigation";
import {
  createAdminServerConnection,
  createServerConnection,
} from "@/app/utils/supabase/server";
import { getBookWithStructure } from "@/app/utils/supabase/book-queries";
import { getChildSummary } from "@/app/utils/supabase/dashboard-queries";
import { signCoverUrl } from "@/app/utils/r2/cover-urls";
import {
  formatBookPages,
  type TocItem,
} from "@/app/utils/books/structure/types";
import { findItemWithNeighbours } from "@/app/utils/books/structure/openable-items";
import ReaderHeader from "./_components/ReaderHeader";
import ReaderPager from "./_components/ReaderPager";

// Читалка одного пункту змісту: /dashboard/reader?child=…&book=…&pages=9-12
// (сторінки PDF). Поки рамка; сторінки книги — Крок 3, етап 2.

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

function readParam(value: string | string[] | undefined) {
  return typeof value === "string" && value.length > 0 ? value : null;
}

// «9-12» → { from: 9, to: 12 }; усе інше — null
function parsePages(value: string | null) {
  const match = value?.match(/^(\d+)-(\d+)$/);
  if (!match) return null;
  const from = Number(match[1]);
  const to = Number(match[2]);
  return from >= 1 && to >= from ? { from, to } : null;
}

export default async function ReaderPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const supabase = await createServerConnection();
  // getClaims — перевірка входу на місці, без зайвого запиту (див. proxy.ts)
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (!userId) redirect("/");

  const childId = readParam(params.child);
  const bookId = readParam(params.book);
  const pages = parsePages(readParam(params.pages));

  // Книги читаються адмінським клієнтом, як на дашборді; дитина — лише своя
  const admin = await createAdminServerConnection();
  const [book, child] = await Promise.all([
    bookId ? getBookWithStructure(admin, bookId) : null,
    childId ? getChildSummary(supabase, userId, childId) : null,
  ]);
  if (book) book.cover_src = await signCoverUrl(book.cover_url);

  // Назад — на дашборд до змісту цієї книги, з позначкою «✓ Ви тут»
  const back = new URLSearchParams();
  if (child) back.set("child", child.id);
  if (child && book?.subject_id) {
    back.set("source", "book");
    back.set("subject", book.subject_id);
    back.set("book", book.id);
    if (pages) back.set("at", `${pages.from}-${pages.to}`);
  }
  const backHref = `/dashboard?${back}`;

  const structure = book?.book_structure ?? null;
  const pageOffset = structure?.page_offset ?? 0;
  const { item, prev, next } =
    structure && pages
      ? findItemWithNeighbours(structure.items, pages)
      : { item: null, prev: null, next: null };
  const makeHref = (target: TocItem) =>
    `/dashboard/reader?${new URLSearchParams({
      ...(child ? { child: child.id } : {}),
      book: book?.id ?? "",
      pages: `${target.pdf_from}-${target.pdf_to}`,
    })}`;

  const found = book && pages;

  return (
    <main className="max-w-3xl mx-auto px-4 md:px-6 py-6 w-full space-y-6">
      <ReaderHeader
        backHref={backHref}
        book={book}
        title={found ? (item?.title ?? "Сторінки підручника") : "Ці сторінки не знайдено"}
        pagesLabel={
          found ? formatBookPages({ pdf_from: pages.from, pdf_to: pages.to }, pageOffset) : null
        }
        child={child}
      />

      <p className="p-4 rounded-2xl bg-white border-2 border-slate-200 text-xs font-medium text-slate-700 leading-normal">
        {found
          ? "Незабаром тут з'являться сторінки цієї теми одна під одною, а під ними — кнопка, щоб адаптувати їх для дитини."
          : "Можливо, посилання застаріло. Поверніться до змісту й оберіть тему ще раз."}
      </p>

      <ReaderPager
        prev={prev}
        next={next}
        pageOffset={pageOffset}
        makeHref={makeHref}
      />
    </main>
  );
}
