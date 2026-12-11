import React from "react";
import { redirect } from "next/navigation";
import {
  createAdminServerConnection,
  createServerConnection,
} from "@/app/utils/supabase/server";
import { getBookWithStructure } from "@/app/utils/supabase/book-queries";
import { getChildSummary } from "@/app/utils/supabase/dashboard-queries";
import { signCoverUrl } from "@/app/utils/r2/cover-urls";
import { signBookPdfUrl } from "@/app/utils/r2/book-pdf-url";
import {
  formatBookPages,
  type TocItem,
} from "@/app/utils/books/structure/types";
import { findItemWithNeighbours } from "@/app/utils/books/structure/openable-items";
import {
  parsePages,
  readParam,
  readerHref,
} from "@/app/utils/books/reader-params";
import ReaderHeader from "./_components/ReaderHeader";
import ReaderPager from "./_components/ReaderPager";
import PdfPages from "./_components/PdfPages";

// Читалка: /dashboard/reader?child=…&book=…&pages=9-12 (сторінки PDF).
// Книга зі змістом — сторінки пункту змісту одна під одною.
// Книга без змісту — гортаємо по одній сторінці (pages=N-N).

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

const NOTE =
  "p-4 rounded-2xl bg-white border-2 border-slate-300 text-xs font-medium text-slate-800 leading-normal";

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
  const [coverSrc, pdfUrl] = book
    ? await Promise.all([signCoverUrl(book.cover_url), signBookPdfUrl(book.file_hash)])
    : [null, null];
  if (book) book.cover_src = coverSrc;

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
    readerHref(child?.id ?? null, book?.id ?? "", `${target.pdf_from}-${target.pdf_to}`);

  const found = book && pages;
  // Без змісту — по одній сторінці
  const browsing = Boolean(found && !structure);

  let title = "Ці сторінки не знайдено";
  let pagesLabel: string | null = null;
  if (found && browsing) {
    title = "Сторінки підручника";
    pagesLabel = `Сторінка ${pages.from}`;
  } else if (found) {
    title = item?.title ?? "Сторінки підручника";
    pagesLabel = formatBookPages({ pdf_from: pages.from, pdf_to: pages.to }, pageOffset);
  }

  return (
    <main className="max-w-3xl mx-auto px-4 md:px-6 py-6 w-full space-y-6">
      <ReaderHeader
        backHref={backHref}
        book={book}
        title={title}
        pagesLabel={pagesLabel}
        child={child}
      />

      {!found && (
        <p className={NOTE}>
          Можливо, посилання застаріло. Поверніться до змісту й оберіть тему ще раз.
        </p>
      )}
      {found && !pdfUrl && (
        <p className={NOTE}>
          Сторінки цієї книги зараз недоступні. Спробуйте пізніше або напишіть
          нам через форму внизу сайту.
        </p>
      )}
      {found && pdfUrl && (
        <PdfPages
          pdfUrl={pdfUrl}
          from={pages.from}
          to={browsing ? pages.from : pages.to}
          pageOffset={browsing ? null : pageOffset}
          browseHref={browsing ? readerHref(child?.id ?? null, book.id) : null}
        />
      )}

      <ReaderPager
        prev={prev}
        next={next}
        pageOffset={pageOffset}
        makeHref={makeHref}
      />
    </main>
  );
}
