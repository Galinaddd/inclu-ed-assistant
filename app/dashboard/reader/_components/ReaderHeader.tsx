import React from "react";
import Link from "next/link";
import BookCover from "../../_components/BookCover";
import type { BookData } from "../../types";

export interface ReaderChild {
  child_name: string;
  school_class: number | null;
  support_level: number;
}

interface ReaderHeaderProps {
  backHref: string;
  book: BookData | null;
  title: string; // назва пункту змісту
  pagesLabel: string | null; // «с. 6–9»
  child: ReaderChild | null;
}

// Шапка читалки: «← До змісту», для кого працюємо, книга й пункт змісту
export default function ReaderHeader({
  backHref,
  book,
  title,
  pagesLabel,
  child,
}: ReaderHeaderProps) {
  return (
    <header className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={backHref}
          className="min-h-11 px-4 inline-flex items-center gap-2 rounded-xl border-2 border-slate-500 bg-white text-xs font-bold text-slate-800 hover:bg-slate-50 transition-colors focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-sky-700"
        >
          <span aria-hidden>←</span> До змісту
        </Link>

        {/* Для кого адаптуємо: на дашборді дитину видно ліворуч, тут — плашкою */}
        {child && (
          <p className="px-3 py-1.5 rounded-xl bg-sky-50 border-2 border-sky-200 text-caption font-medium text-sky-950">
            Для: <span className="font-bold">{child.child_name}</span>
            {child.school_class && <> · {child.school_class} клас</>} · рівень{" "}
            {child.support_level}
          </p>
        )}
      </div>

      <div className="flex items-center gap-4">
        {book && <BookCover book={book} />}
        <div className="min-w-0">
          <p className="text-caption font-medium text-slate-600">
            {book?.title ?? "Підручник"}
          </p>
          <h1 className="text-base font-bold text-slate-900 leading-normal">
            {title}
          </h1>
          {pagesLabel && (
            <p className="text-xs font-medium text-slate-700">{pagesLabel}</p>
          )}
        </div>
      </div>
    </header>
  );
}
