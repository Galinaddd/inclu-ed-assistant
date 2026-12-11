import React from "react";
import Link from "next/link";
import {
  formatBookPages,
  type TocItem,
} from "@/app/utils/books/structure/types";

interface ReaderPagerProps {
  prev: TocItem | null;
  next: TocItem | null;
  pageOffset: number;
  makeHref: (item: TocItem) => string;
}

const LINK =
  "min-h-11 p-3 rounded-xl border-2 border-slate-300 bg-white hover:border-slate-500 transition-colors flex flex-col gap-0.5 focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-sky-700";

// Перехід до сусіднього пункту змісту без повернення до змісту
export default function ReaderPager({
  prev,
  next,
  pageOffset,
  makeHref,
}: ReaderPagerProps) {
  if (!prev && !next) return null;

  return (
    <nav
      aria-label="Сусідні теми підручника"
      className="grid grid-cols-1 sm:grid-cols-2 gap-3"
    >
      {prev ? (
        <Link href={makeHref(prev)} className={`${LINK} text-left`}>
          <span className="text-caption font-medium text-slate-600">
            <span aria-hidden>←</span> Попередня тема
          </span>
          <span className="text-xs font-bold text-slate-900">{prev.title}</span>
          <span className="text-caption font-medium text-slate-600">
            {formatBookPages(prev, pageOffset)}
          </span>
        </Link>
      ) : (
        <span className="hidden sm:block" />
      )}

      {next && (
        <Link href={makeHref(next)} className={`${LINK} text-right items-end`}>
          <span className="text-caption font-medium text-slate-600">
            Наступна тема <span aria-hidden>→</span>
          </span>
          <span className="text-xs font-bold text-slate-900">{next.title}</span>
          <span className="text-caption font-medium text-slate-600">
            {formatBookPages(next, pageOffset)}
          </span>
        </Link>
      )}
    </nav>
  );
}
